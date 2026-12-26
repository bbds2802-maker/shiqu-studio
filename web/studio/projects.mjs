import { coalNotes } from "./coal.mjs";
import { pick, getArt } from "./artwork.mjs";
import { artNote } from "./motion-export.mjs";
import { normalizeMotion } from "./motion.mjs";
import { hostDemo } from "./host-demo.mjs";
import { hasHost, shootingPlan } from "./presenter.mjs";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { pipeline } from "node:stream/promises";
import { createWriteStream, existsSync, mkdirSync, rmSync } from "node:fs";
import {
  probe,
  plan,
  validate,
  produce,
  produceTalk,
  srt,
} from "./production.mjs";
import { studio } from "./analysis.mjs";
const files = {
  "film.mp4": "video/mp4",
  "cover.jpg": "image/jpeg",
  "captions.srt": "text/plain",
  "post.txt": "text/plain",
  "treatment.md": "text/plain",
  "kit.zip": "application/zip",
};
export function projects(root, state, save) {
  state.assets ??= [];
  state.renders ??= [];
  for (const r of state.renders)
    if (r.status === "active") {
      r.status = "failed";
      r.progress = "服务中断，可沿用上次设置重新合成。";
    }
  const assetDir = join(root, "assets");
  mkdirSync(assetDir, { recursive: true, mode: 0o700 });
  const path = (id) =>
    id === "demo"
      ? join(studio, "sample.mp4")
      : id === "drawing"
        ? join(studio, "host-sample.mp4")
        : join(assetDir, id);
  const videoDir = (id) => join(root, "outputs", id);
  const find = (id) => state.assets.find((a) => a.id === id);
  const guard = (check, msg) => {
    if (!check) throw Error(msg);
  };
  async function upload(req, url) {
    const kind = url.searchParams.get("kind"),
      name = url.searchParams.get("name")?.slice(0, 128);
    guard(
      name && ["video", "host", "voice", "music"].includes(kind),
      "请选择素材类型",
    );
    const size = Number(req.headers["content-length"]);
    guard(size > 0 && size <= 1024 ** 3, "请上传 1 GB 以内的素材。");
    const id = randomUUID();
    try {
      await pipeline(req, createWriteStream(path(id), { mode: 0o600 }));
      const meta = await probe(path(id), kind);
      state.assets.push({ id, kind, name, ...meta });
      save();
      return { id };
    } catch (e) {
      rmSync(path(id), { force: true });
      throw e;
    }
  }
  function output(route) {
    const [, id, name] = route.split("/");
    if (route.startsWith("asset/") && find(id))
      return [
        path(id),
        ["video", "host"].includes(find(id).kind)
          ? "video/mp4"
          : "application/octet-stream",
      ];
    if (
      route.startsWith("output/") &&
      Object.hasOwn(files, name) &&
      state.renders.some((r) => r.id === id && r.status === "ready")
    )
      return [join(videoDir(id), name), files[name]];
  }
  async function action(route, data) {
    const d = state.drafts.find((t) => t.id === data.id);
    if (route === "hostDemo") {
      const prior = state.drafts.find((t) => t.hostDemo);
      if (!find("drawing"))
        state.assets.push({
          id: "drawing",
          kind: "video",
          name: "涂鸦接星星 · 示例画面",
          ...(await probe(path("drawing"), "video")),
        });
      if (prior) {
        save();
        return { id: prior.id };
      }
      const draft = { ...hostDemo(), id: randomUUID(), created: Date.now() };
      state.drafts.unshift(draft);
      save();
      return { id: draft.id };
    }
    if (route === "shootingPlan") {
      guard(d, "找不到拍摄稿");
      return {
        text: [shootingPlan(d), artNote(d), coalNotes(d)]
          .filter(Boolean)
          .join("\n\n"),
      };
    }
    if (route === "practice") {
      const prior = state.drafts.find((t) => t.demo && !t.hostDemo);
      if (!find("demo"))
        state.assets.push({
          id: "demo",
          name: "星星画板 · 示例录屏",
          kind: "video",
          ...(await probe(path("demo"), "video")),
        });
      if (prior) {
        save();
        return { id: prior.id };
      }
      const draft = {
        id: randomUUID(),
        created: Date.now(),
        demo: true,
        name: "这几颗星星，能画出一只熊吗？",
        openingA: "你画的星星，会变成什么样？",
        openingB: "看得出来这是一只什么动物吗？",
        cover: "星星连起来像什么？",
        copy: "在夜空里挑几颗星，试着把它们连成一只小熊。你还看到了什么？（虚构产品演示）",
        tags: "#星星画板 #灵感实验",
        checklist: "星点、连线和完成图。片中为虚构产品。",
        shots: [
          "你画的星星，会变成什么样？",
          "打开星星画板，随手点几下，把它们连起来。",
          "看，一只小熊出现了！",
        ].map((voice, i) => ({
          start: i * 5,
          end: (i + 1) * 5,
          purpose: ["猜一猜", "试一下", "看结果"][i],
          visual: ["星空全景", "点选星星", "揭晓连线图"][i],
          voice,
          sound: "保留录屏原声",
        })),
      };
      state.drafts.unshift(draft);
      save();
      return { id: draft.id };
    }
    if (route === "pin") {
      guard(
        state.templates.some((v) => v.id === data.id),
        "模板不存在",
      );
      state.activeTemplate = data.id;
      save();
      return {};
    }
    if (route === "art") {
      guard(d, "找不到拍摄稿");
      const art = pick(data.art);
      if (data.art) {
        guard(art && d.shots[art.shot], "请选择可用的动效和镜头");
        guard(
          getArt(art).hf ||
            (art.shot !== d.reveal && d.shots[art.shot].layout !== "full"),
          "请避开关键揭晓和全屏真人镜头",
        );
      }
      d.art = art;
      save();
      return { art };
    }
    if (route === "motion") {
      guard(d, "找不到拍摄稿");
      d.motion = normalizeMotion(data.motion);
      save();
      return d.motion;
    }
    if (route === "saveEdit") {
      guard(
        d && d.shots.length === data.value?.shots?.length && data.value.name,
        "请保留稿件标题和分镜",
      );
      if (typeof data.preference === "string")
        state.preference = data.preference.trim().slice(0, 1600);
      Object.assign(d, data.value, {
        id: d.id,
        created: d.created,
        updated: Date.now(),
      });
      save();
      return { id: d.id };
    }
    if (route === "subtitle") {
      guard(d, "找不到稿件");
      return { text: srt(d.shots) };
    }
    if (route === "plan") {
      const clips = data.clips.map(find);
      guard(
        d && clips.every((c) => c?.kind === "video"),
        "请选择可用的稿件和录屏。",
      );
      const rows = await plan(d, clips, path);
      rows.forEach((r, i) => {
        if (i === d.reveal || d.hostDemo) r.zoom = false;
      });
      d.setup = { ...data, rows };
      save();
      return d.setup;
    }
    if (route === "render" || route === "talk") {
      const solo = route === "talk";
      guard(d, "找不到拍摄稿");
      guard(
        !state.renders.some((r) => r.status === "active"),
        "已有任务正在合成，请稍后再试",
      );
      guard(
        existsSync(
          process.env.STUDIO_OM ||
            join(process.env.HOME, ".agents/skills/huashu-motion/bin/om"),
        ),
        "本机未找到 Huashu Motion。",
      );
      if (solo) {
        const video = find(data.host);
        guard(
          video?.kind === "host" && video.audio,
          "请选择带有声音的真人视频",
        );
        guard(
          video.duration >= 2 && video.duration <= 180,
          "请录制 2 到 180 秒的真人口播",
        );
        guard(d.shots?.length > 0 && d.shots.length <= 32, "请先确认拍摄稿");
        data = {
          id: d.id,
          host: video.id,
          music: d.talkMusic === "builtin" ? "builtin" : "none",
          voice: "silent",
        };
      } else validate(d, data, state.assets);
      const row = {
        id: randomUUID(),
        draft: d.id,
        name: d.name,
        solo,
        guide: !solo && hasHost(d) && !data.host,
        created: Date.now(),
        status: "active",
        progress: "准备合成",
      };
      state.renders.unshift(row);
      if (solo) d.talkHost = data.host;
      else d.setup = data;
      save();
      const make = solo ? produceTalk : produce;
      make(
        videoDir(row.id),
        structuredClone(d),
        data,
        state.assets,
        path,
        (msg) => {
          row.progress = msg;
          save();
        },
      )
        .then((result) => {
          row.duration = solo ? result.duration : result;
          row.status = "ready";
          row.progress = solo ? "可预览 · " + result.method : "可预览";
        })
        .catch((e) => {
          console.warn("制作失败", row.id, row.progress, e.code || e.name);
          row.status = "failed";
          row.progress +=
            "失败。" +
            (/^[\u4e00-\u9fff]/.test(e.message)
              ? e.message.slice(0, 120)
              : "请检查素材格式、磁盘和本机渲染环境。");
        })
        .finally(save);
      return { id: row.id };
    }
  }
  return { upload, output, action };
}
