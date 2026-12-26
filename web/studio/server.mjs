import { registerQuotaGuard, quotaMessage } from "./quota.mjs";
import { quickActions } from "./quick-actions.mjs";
import { tactic } from "./leaders.mjs";
import { projects } from "./projects.mjs";
import { notionRoutes } from "./notion.mjs";
import { createServer } from "node:http";
import {
  createReadStream,
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
  renameSync,
  copyFileSync,
  rmSync,
  statSync,
  createWriteStream,
} from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import { pipeline } from "node:stream/promises";
import { randomUUID, createHash } from "node:crypto";
import { join, resolve } from "node:path";
import {
  analyze,
  studio,
  engine,
  speakReady,
  urls,
  safeLogUrl,
} from "./analysis.mjs";
import { generate } from "./intelligence.mjs";
const root = resolve(
  process.env.STUDIO_DIR || join(studio, "../.workbench/studio"),
);
const scratch = join(root, "scratch");
mkdirSync(scratch, { recursive: true, mode: 0o700 });
const path = join(root, "index.json");
const state = existsSync(path)
  ? JSON.parse(readFileSync(path, "utf8"))
  : { jobs: [], templates: [], drafts: [] };
const dir = (j) => join(root, j.id);
const port = Number(process.env.STUDIO_PORT || 4389);
const host = "127.0.0.1:" + port;
const save = () => {
  writeFileSync(path + ".new", JSON.stringify(state), { mode: 0o600 });
  renameSync(path + ".new", path);
};
registerQuotaGuard(scratch, state, save);
const project = projects(root, state, save);
async function readVideo(url, progress) {
  const temp = await mkdtemp(join(root, "post-"));
  try {
    return await analyze({ url }, temp, progress);
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
}
const quick = quickActions(state, save, scratch, undefined, readVideo);
const sync = notionRoutes(state, save, scratch);
const trim = (x, n = 3000) =>
  String(x ?? "")
    .trim()
    .slice(0, n);
const get = (id) => state.jobs.find((j) => j.id === id);
const queue = [];
let busy = false;
const guard = (check, error) => {
  if (!check) throw Error(error);
};
async function drain() {
  if (busy) return;
  busy = true;
  while (queue.length) {
    const j = get(queue.shift());
    if (!j) continue;
    j.status = "active";
    j.attempts = (j.attempts || 0) + 1;
    j.started = Date.now();
    try {
      const result = await analyze(j, dir(j), (s) => {
        j.progress = s;
        save();
      });
      if (
        j.url &&
        (!j.title ||
          j.title.startsWith("http") ||
          j.title === new URL(j.url).hostname)
      )
        j.title = result.title || new URL(j.url).hostname;
      if (j.result) {
        // A re-upload or transcription retry must not discard reviewed evidence.
        const prior = j.result;
        result.description ||= prior.description;
        result.track ||= prior.track;
        result.deep ||= prior.deep;
        result.attention ||= prior.attention;
        for (const old of prior.products) {
          const index = result.products.findIndex((p) =>
            old.url ? p.url === old.url : p.name === old.name,
          );
          if (index < 0) result.products.push(old);
          else result.products[index] = { ...result.products[index], ...old };
        }
      }
      j.result = result;
      j.status = result.partial ? "partial" : "ready";
      j.progress = result.partial
        ? result.problem || "仅取得简介，请补传视频"
        : "本机分析完成";
      if (!result.partial && j.autoDeep) {
        j.autoDeep = false;
        action("deep", { id: j.id, search: true }).catch(() => {});
      }
    } catch (e) {
      const stage = j.progress;
      j.status = j.result?.duration ? "ready" : "failed";
      j.progress = /[\u4e00-\u9fa5]/.test(e.message)
        ? e.message.slice(0, 100)
        : "媒体处理失败，请检查视频是否完整，或转换为 MP4。";
      j.progress = stage + " · " + j.progress;
      j.lastFailure = { stage, reason: j.progress, at: Date.now() };
      if (j.status === "ready") j.result.warnings = [j.progress];
      console.warn("处理失败", j.id, e.code || e.name);
    }
    save();
  }
  busy = false;
}
function enqueue(j) {
  j.status = "queued";
  j.progress = "排队中";
  save();
  queue.push(j.id);
  setImmediate(drain);
}
function create(title, url = "", demo = false) {
  const j = {
    id: randomUUID(),
    title,
    url,
    demo,
    notes: "",
    created: Date.now(),
  };
  mkdirSync(dir(j), { mode: 0o700 });
  state.jobs.unshift(j);
  return j;
}
for (const j of state.jobs) {
  if (j.thinking) {
    j.thinking = false;
    j.aiError = "上次深度拆解被中断，本机结果已保留，请重试。";
  }
  if (["active", "queued"].includes(j.status)) enqueue(j);
}
const allowed = new Set([
  "record.mjs",
  "quick.mjs",
  "quick.css",
  "coal.mjs",
  "coal-picker.mjs",
  "coal-picker.css",
  "materials.mjs",
  "artwork.mjs",
  "motion-assets.mjs",
  "hf-examples.mjs",
  "motion.mjs",
  "motion-ui.mjs",
  "motion-frames.mjs",
  "motion-cover.jpg",
  "presenter.mjs",
  "leaders.mjs",
  "domestic.mjs",
  "flow.js",
  "index.html",
  "app.js",
  "style.css",
]);
function serve(req, res, file, type) {
  const size = statSync(file).size;
  let start = 0,
    end = size - 1;
  const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || "");
  if (range) {
    start = Number(range[1]);
    if (range[2]) end = Math.min(end, Number(range[2]));
    if (start > end) {
      res.writeHead(416);
      res.end();
      return;
    }
    res.setHeader("Content-Range", "bytes " + start + "-" + end + "/" + size);
  }
  res.writeHead(range ? 206 : 200, {
    "Content-Type": type,
    "Accept-Ranges": "bytes",
    "Content-Length": end - start + 1,
  });
  const stream = createReadStream(file, { start, end });
  res.on("close", () => stream.destroy());
  stream.on("error", () => res.destroy()).pipe(res);
}
async function upload(req, title, id, autoDeep) {
  const length = Number(req.headers["content-length"]);
  guard(
    length > 0 && length <= 300 * 1024 ** 2,
    "请选择不超过 300 MB 的视频。",
  );
  const temp = join(root, randomUUID() + ".part");
  const hash = createHash("sha256");
  try {
    req.on("data", (chunk) => hash.update(chunk));
    await pipeline(req, createWriteStream(temp, { mode: 0o600 }));
    const digest = hash.digest("hex");
    const duplicate = state.jobs.find((j) => j.hash === digest);
    if (!id && duplicate) {
      if (duplicate.status === "failed") {
        duplicate.autoDeep = autoDeep;
        enqueue(duplicate);
        return { id: duplicate.id, retried: true };
      }
      if (
        autoDeep &&
        duplicate.status === "ready" &&
        !duplicate.thinking &&
        !duplicate.result.attention
      ) {
        action(duplicate.result.deep ? "attention" : "deep", {
          id: duplicate.id,
          search: true,
        }).catch(() => {});
        return { id: duplicate.id, retried: true };
      }
      return { id: duplicate.id, duplicate: true };
    }
    const j = id ? get(id) : create(title || "本地视频");
    guard(
      j && (!id || ["partial", "failed"].includes(j.status)),
      "只能给待补传视频添加文件。",
    );
    renameSync(temp, join(dir(j), "input"));
    j.hash = digest;
    j.autoDeep = autoDeep;
    j.title = title || j.title;
    enqueue(j);
    return { id: j.id };
  } finally {
    rmSync(temp, { force: true });
  }
}
const cleanProduct = (p) => ({
  name: trim(p.name, 90),
  site: safeLogUrl(p.site),
  note: trim(p.note),
  stage: ["待核对", "想试试", "已体验", "已核对", "忽略"].includes(p.stage)
    ? p.stage
    : "待核对",
});
const modelError =
  "Codex 未能完成，请确认登录、网络和模型权限后重试。原始素材已保留。";
async function action(route, data) {
  const j = get(data.id);
  if (route === "resumeAI" && data.confirm === true) {
    state.writingLimited = false;
    save();
    return {};
  }
  if (
    state.writingLimited &&
    ["style", "draft", "attention", "deep", "sync"].includes(route)
  )
    throw Error(quotaMessage);
  if (route === "sync") return sync(data);
  const response =
    (await quick(route, data)) || (await project.action(route, data));
  if (response) return response;
  if (route === "draft") {
    if (data.site && !safeLogUrl(data.site))
      throw Error("请使用公开的产品链接");
    data.site = safeLogUrl(data.site);
    data.tactic = tactic(data.leaderId);
    data.origin = data.origin === "own" ? "own" : "share";
    data.pace = data.pace === "natural" ? "natural" : "fast";
    const refs = state.jobs.filter(
      (r) =>
        r.result?.deep &&
        (data.referenceId === "template"
          ? data.template?.ids?.includes(r.id)
          : data.referenceId === r.id),
    );
    data.references = refs.slice(0, 6).map((r) => ({
      title: r.result.deep.title,
      performance: r.performance || "未提供",
      preference: r.notes,
      attention: r.result.attention,
      hook: r.result.deep.hook,
      shots: r.result.deep.shots
        .slice(0, 30)
        .map((s) => [s.start, s.end, s.purpose, s.visual.slice(0, 110)]),
    }));
  }
  if (route === "links") {
    const links = urls(trim(data.text, 16000));
    guard(
      links.length > 0 && links.length <= 20,
      "请一次提供 1–20 个公开 http(s) 视频链接。",
    );
    const ids = [];
    let added = 0,
      retried = 0;
    for (const url of links) {
      let row = state.jobs.find((v) => v.url === url);
      if (!row) {
        const title =
          links.length === 1
            ? data.text.match(/【([^】|]{2,100})/)?.[1]?.trim()
            : "";
        row = create(title || new URL(url).hostname, url);
        row.autoDeep = data.autoDeep === true;
        enqueue(row);
        added++;
      } else if (!row.thinking && ["failed", "partial"].includes(row.status)) {
        row.autoDeep = data.autoDeep === true;
        enqueue(row);
        retried++;
      } else if (
        data.autoDeep &&
        row.status === "ready" &&
        !row.thinking &&
        !row.result?.attention
      ) {
        action(row.result?.deep ? "attention" : "deep", {
          id: row.id,
          search: true,
        }).catch(() => {});
        retried++;
      }
      ids.push(row.id);
    }
    return { ids, added, retried };
  }
  if (route === "demo") {
    const row = state.jobs.find((v) => v.demo);
    if (row) return { id: row.id };
    const demo = create("星星画板 · 本地测试片", "", true);
    copyFileSync(join(studio, "sample.mp4"), join(dir(demo), "input"));
    enqueue(demo);
    return { id: demo.id };
  }
  if (route === "style" || route === "draft") {
    const jobs = state.jobs.filter(
      (v) => data.ids?.includes(v.id) && v.status === "ready",
    );
    if (route === "style")
      guard(
        jobs.length >= 1 && jobs.length <= 6,
        "请选择 1–6 条已完成的参考片。",
      );
    const result = await generate(route, { jobs, data }, scratch).catch(() => {
      throw Error(state.writingLimited ? quotaMessage : modelError);
    });
    return { result };
  }
  if (route === "templates" || route === "drafts") {
    const value = data.value;
    guard(value && trim(value.name), "请填写名称");
    const item = { ...value, id: randomUUID(), created: Date.now() };
    state[route].unshift(item);
    if (route === "drafts" && typeof data.preference === "string")
      state.preference = trim(data.preference, 1600);
    save();
    return { id: item.id };
  }
  if (route === "remove") {
    guard(["templates", "drafts"].includes(data.type), "无效请求");
    state[data.type] = state[data.type].filter((v) => v.id !== data.id);
    save();
    return {};
  }
  guard(j, "找不到这条视频");
  if (route === "note") {
    j.notes = trim(data.notes);
    if (data.performance !== undefined)
      j.performance = trim(data.performance, 700);
  } else if (route === "retry") {
    guard(
      !j.thinking && ["partial", "failed", "ready"].includes(j.status),
      "任务已在运行",
    );
    guard(
      !j.result?.duration || j.result?.warnings?.length,
      "已完成，无需重试。",
    );
    enqueue(j);
  } else if (route === "delete") {
    guard(
      !j.thinking && !["active", "queued"].includes(j.status),
      "请等待当前任务完成。",
    );
    state.jobs = state.jobs.filter((v) => v !== j);
    save();
    rmSync(dir(j), { recursive: true, force: true });
  } else if (route === "product") {
    guard(j.result, "请先完成拆解");
    const p = cleanProduct(data.product);
    guard(p.name, "请输入产品名");
    guard(!trim(data.product.site) || p.site, "请使用完整的公开网页地址");
    guard(Number.isInteger(data.index), "无效的线索编号");
    const list = j.result.products;
    const prior = list[data.index];
    if (prior) Object.assign(prior, p);
    else list.push({ ...p, url: "", source: "手动", time: null, context: "" });
  } else if (route === "deep" || route === "attention") {
    guard(j.status === "ready" && !j.thinking, "等待视频就绪");
    j.thinking = true;
    delete j.aiError;
    save();
    try {
      const res = await generate(route, { job: j, dir: dir(j), data }, scratch);
      if (route === "attention") {
        j.result.attention = res;
        return {};
      }
      j.result.attention = res.attention;
      delete res.attention;
      j.result.deep = res;
      if (j.title.startsWith("XiaoHongShu video #") && res.title)
        j.title = res.title;
      for (const p of res.products) {
        const item = j.result.products.find(
          (v) => v.name === p.name || (p.site && p.site === v.url),
        );
        const detail = {
          suggested:
            p.site ||
            (/^https:\/\/github\.com\/[^/]+\/[^/]+\/?$/i.test(p.reference)
              ? p.reference
              : ""),
          reference: p.reference,
          role: p.role,
          why: p.why,
          ai: p.ai,
        };
        if (item) Object.assign(item, detail);
        else
          j.result.products.push({
            ...detail,
            name: p.name,
            url: "",
            stage: "待核对",
            time: p.time < 0 ? null : p.time,
            source: "AI 线索",
            context: p.evidence,
          });
      }
    } catch {
      j.aiError = state.writingLimited ? quotaMessage : modelError;
      throw Error(state.writingLimited ? quotaMessage : modelError);
    } finally {
      j.thinking = false;
      save();
    }
  } else throw Error("未知操作");
  save();
  return {};
}
const app = createServer(async (req, res) => {
  const json = (body, status = 200) => {
    res.writeHead(status, { "Content-Type": "application/json;charset=utf-8" });
    res.end(JSON.stringify(body));
  };
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://cdn.higgsfield.ai https://static-public-media.higgsfield.ai https://d29nkk4626dxhc.cloudfront.net; media-src 'self' blob: https://cdn.higgsfield.ai https://static-public-media.higgsfield.ai https://d29nkk4626dxhc.cloudfront.net; frame-ancestors 'none'; base-uri 'none'; object-src 'none'; form-action 'self'",
  );
  try {
    guard(req.headers.host === host, "仅限本机访问");
    const url = new URL(req.url, "http://" + host);
    const route = url.pathname.slice(1);
    if (req.method === "GET") {
      if (route === "health")
        return json({ ok: true, service: "shiqu", pid: process.pid });
      if (route === "actor.js")
        return serve(
          req,
          res,
          join(studio, "coal-vendor", "actor.js"),
          "text/javascript",
        );
      if (route === "lottie.min.js")
        return serve(
          req,
          res,
          join(studio, "motion-vendor", route),
          "text/javascript",
        );
      if (!route || allowed.has(route)) {
        const name = route || "index.html";
        return serve(
          req,
          res,
          join(studio, name),
          {
            "record.mjs": "text/javascript",
            "quick.mjs": "text/javascript",
            "quick.css": "text/css",
            "coal.mjs": "text/javascript",
            "coal-picker.mjs": "text/javascript",
            "coal-picker.css": "text/css",
            "index.html": "text/html",
            "app.js": "text/javascript",
            "flow.js": "text/javascript",
            "materials.mjs": "text/javascript",
            "artwork.mjs": "text/javascript",
            "motion-assets.mjs": "text/javascript",
            "hf-examples.mjs": "text/javascript",
            "motion.mjs": "text/javascript",
            "motion-frames.mjs": "text/javascript",
            "motion-ui.mjs": "text/javascript",
            "motion-cover.jpg": "image/jpeg",
            "presenter.mjs": "text/javascript",
            "leaders.mjs": "text/javascript",
            "domestic.mjs": "text/javascript",
            "style.css": "text/css",
          }[name] + ";charset=utf-8",
        );
      }
      const output = project.output(route);
      if (output) return serve(req, res, ...output);
      if (route === "state")
        return json({
          ...state,
          speech: speakReady(),
          vision: existsSync(join(engine, "inspect")),
        });
      const m = /^media\/([a-f0-9-]+)\/(preview\.mp4|f\d{3}\.jpg)$/.exec(route);
      if (m && get(m[1]))
        return serve(
          req,
          res,
          join(dir(get(m[1])), m[2]),
          m[2].endsWith("mp4") ? "video/mp4" : "image/jpeg",
        );
      return json({}, 404);
    }
    guard(
      req.method === "POST" &&
        req.headers.origin === "http://" + host &&
        req.headers["x-studio"] === "1",
      "请从工作台页面操作",
    );
    if (route === "asset") return json(await project.upload(req, url));
    if (route === "upload")
      return json(
        await upload(
          req,
          trim(url.searchParams.get("name"), 160),
          url.searchParams.get("id"),
          url.searchParams.get("deep") === "1",
        ),
      );
    const buffers = [];
    let n = 0;
    for await (const b of req) {
      n += b.length;
      guard(n < 200000, "输入过长");
      buffers.push(b);
    }
    json(await action(route, JSON.parse(Buffer.concat(buffers).toString())));
  } catch (e) {
    if (!res.headersSent)
      json({ error: e.message?.slice(0, 240) || "操作失败" }, 400);
  }
});
app.listen(port, "127.0.0.1", () => console.log("拾趣 · http://" + host + "/"));
