import { quickPage, startQuick } from "./quick.mjs";
import { motionPage, startGallery } from "./motion-ui.mjs";
import { materialPage, startMaterials } from "./materials.mjs";
import {
  leaders,
  domestic,
  allLeaders,
  sourceLinks,
  snapshot,
} from "./leaders.mjs";
import {
  networkNotice,
  restoreConnection,
  outputs,
  modePage,
  selectedStyle,
  sections,
  ideas,
  production,
  flowAction,
  editScript,
} from "./flow.js";
export {
  $,
  $$,
  api,
  btn,
  date,
  db,
  draftEditor,
  empty,
  esc,
  ext,
  fail,
  file,
  footer,
  go,
  head,
  icon,
  id,
  info,
  input,
  main,
  page,
  popup,
  refresh,
  render,
  tm,
  toast,
  values,
  close,
};

const $ = (q) => document.querySelector(q);
const $$ = (q) => Array.from(document.querySelectorAll(q));
const esc = (x) =>
  String(x ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
const icon = (i, n = 17) =>
  `<svg aria-hidden="true" width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><use href="#${i}"/></svg>`;
const btn = (a, t, i = "", c = "", attr = "") =>
  `<button type="button" class="${c}" data-a="${a}" ${attr}>${i ? icon(i) : ""}${t}</button>`;
const cl = (a, i, label) =>
  btn(a, "", i, "ghost", `aria-label="${label}" title="${label}"`);
const ext = (url, title) =>
  /^https?:\/\//i.test(url || "")
    ? `<a href="${esc(url)}" target="_blank" rel="noreferrer noopener">${esc(title || url)}${icon("arrow-up-right", 14)}</a>`
    : "";
const tm = (t) =>
  [Math.floor(t / 60), Math.floor(t % 60)]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
const time = (t) =>
  Number.isFinite(t) && t >= 0 ? btn("seek:" + t, tm(t), "", "time") : "";
const date = (t) =>
  new Date(t).toLocaleString("zh-CN", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
const media = (j, file) => "/media/" + j.id + "/" + file;
const thumb = (j) =>
  j.result?.frames[0]
    ? `<img alt="" src="${media(j, j.result.frames[0].file)}">`
    : icon("file-video", 24);
const wait = (j) => ["queued", "active"].includes(j.status);
const item = (id) => db.jobs.find((j) => j.id === id);
const main = $("#app"),
  modal = $("#modal");
let db = { jobs: [], templates: [], drafts: [] },
  page = "home",
  id = "",
  tab = "attention",
  mode = "all",
  text = "",
  adding = "",
  sel = new Set(),
  timer,
  notify,
  processing = false,
  uploading = false,
  editStyle,
  scriptForm = {};
function toast(message) {
  $("#toast").textContent = message;
  $("#toast").classList.add("show");
  clearTimeout(notify);
  notify = setTimeout(() => $("#toast").classList.remove("show"), 4200);
}
async function api(path, body) {
  const r = await fetch(
    "/" + path,
    body === undefined
      ? {}
      : {
          method: "POST",
          headers: {
            "X-Studio": "1",
            "Content-Type":
              body instanceof File
                ? "application/octet-stream"
                : "application/json",
          },
          body: body instanceof File ? body : JSON.stringify(body),
        },
  ).catch(() => {
    networkNotice();
    throw Error("拾趣服务离线，请双击启动拾趣.command，连接恢复后重新提交。");
  });
  const data = await r.json();
  if (!r.ok) throw Error(data.error);
  return data;
}
async function refresh(full = true) {
  clearTimeout(timer);
  const old = db;
  db = await api("state");
  restoreConnection();
  if (
    !full &&
    page === "make" &&
    $("#renders") &&
    JSON.stringify(old.renders) !== JSON.stringify(db.renders)
  )
    $("#renders").innerHTML = outputs();
  if (!full && page === "ideas" && old.notion?.progress !== db.notion.progress)
    render();
  if (
    !full &&
    page === "detail" &&
    old.jobs.find((j) => j.id === id)?.thinking &&
    !item(id)?.thinking
  ) {
    const note = $("#note")?.value;
    render();
    if (note !== undefined && $("#note")) $("#note").value = note;
  }

  if (full) render();
  else if (page === "home" && $("#jobs")) {
    $("#jobs").innerHTML = rows();
    rail();
  }
  if (
    db.notion.progress ||
    (page !== "quick" && db.renders.some((r) => r.status === "active")) ||
    db.jobs.some((j) => wait(j) || j.thinking)
  )
    timer = setTimeout(() => refresh(false).catch(fail), 1800);
}
function fail(e) {
  const msg = e.message || "本地服务连接失败";
  if (!modal.open) return toast(msg);
  let err = modal.querySelector(".err");
  if (!err) {
    err = document.createElement("div");
    err.className = "err";
    err.setAttribute("role", "alert");
    modal.querySelector(".pop").append(err);
  }
  err.textContent = msg;
  err.scrollIntoView({ block: "nearest" });
}
function go(p, newid = "") {
  page = p;
  history.replaceState(null, "", "#" + p + (newid ? "/" + newid : ""));
  id = newid;
  tab = "attention";
  mode = "all";
  text = "";
  render();
  window.scrollTo(0, 0);
}
function popup(html) {
  modal.innerHTML = `<div class="pop">${html}</div>`;
  modal.showModal();
}
function close() {
  modal.close();
  modal.innerHTML = "";
}
const input = (key, label, v = "", ph = "", lines = 0) =>
  `<label class="field">${label}${lines ? `<textarea name="${key}" rows="${lines}" placeholder="${esc(ph)}">${esc(v)}</textarea>` : `<input name="${key}" value="${esc(v)}" placeholder="${esc(ph)}">`}</label>`;
function values(target) {
  return Object.fromEntries(
    $$(target + " [name]").map((el) => [el.name, el.value.trim()]),
  );
}
const nav = [
  ["home", "学习模式", "library"],
  ["ideas", "创作模式", "wand-sparkles"],
  ["make", "制作模式", "clapperboard"],
  ["quick", "小煤球制片", "sparkles"],
];
const products = () =>
  db.jobs.flatMap((j) =>
    (j.result?.products || []).map((p, i) => ({ ...p, j, i })),
  );
function rail() {
  const totals = [
    db.jobs.length,
    db.ideas?.filter((i) => i.topic && !i.archived).length,
    db.renders?.filter((r) => r.status === "ready").length,
  ];
  $("#rail").innerHTML =
    `<div class="brand"><span class="logo"><svg viewBox="0 0 40 40" width="37" height="37" aria-hidden="true"><rect x="3" y="8" rx="10" width="34" height="25" fill="#bcfc79"/><circle cx="14" cy="20" r="4" fill="#193529"/><circle cx="26" cy="20" r="4" fill="#193529"/><path d="M19 9Q16 1 8 4M21 9Q25 0 32 4" fill="none" stroke="#bcfc79" stroke-width="3"/></svg></span><strong>拾趣</strong></div><div class="subtitle">AI 生活发现工作台</div>
 <nav>${nav.map(([p, title, i], n) => btn("nav:" + p, `<span>${title}</span>${totals[n] ? `<small>${totals[n]}</small>` : ""}`, i, modePage() === p ? "active" : "")).join("")}</nav>
 <div class="bottom">${btn("nav:materials", "动效广场", "sparkles", "ghost")} ${btn("settings", "本机与隐私", "settings-2", "ghost")}<div class="local"><i></i> 本机运行</div></div>`;
}
const art = `<svg class="illustration" viewBox="0 0 320 218" fill="none" aria-hidden="true">
 <ellipse cx="165" cy="192" rx="115" ry="11" fill="#abcfae" opacity=".6"/>
 <g stroke="#203e31" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
 <g transform="rotate(14 215 102)"><rect x="166" y="24" width="109" height="140" rx="13" fill="#fffdf6"/><rect x="178" y="35" width="85" height="100" rx="6" fill="#ffc185"/><circle cx="223" cy="62" r="11" fill="#fffae4"/><path d="M180 119l29-36 14 17 14-13 25 30v16h-82z" fill="#77ae89"/><path d="M184 148h41"/></g>
 <g transform="rotate(-10 135 107)"><rect x="53" y="40" width="159" height="121" rx="15" fill="#688aef"/><rect x="62" y="49" width="141" height="103" rx="10" fill="#bcd4ff"/><circle cx="130" cy="99" r="31" fill="#fffcf4"/><path d="M123 84v30l24-15z" fill="#233e32"/><path d="M77 138h112M78 61h8m6 0h8"/><circle cx="111" cy="138" r="4" fill="#f4fbf1"/></g>
 <path d="M162 165q-15-15-24-1t14 18m99-25q17-13 22-2t-19 21" fill="#bffa73"/>
 <path d="M154 180q-4-62 49-62t53 62q-14 19-55 16t-47-16z" fill="#bffa73"/><path d="M197 118q-2-17-15-18m20 18q0-19 15-23"/><circle cx="182" cy="99" r="4" fill="#203e31"/><circle cx="217" cy="94" r="4" fill="#203e31"/>
 <rect x="166" y="139" width="74" height="32" rx="16" fill="#203e31"/><g fill="#efffe5" stroke="none"><ellipse cx="185" cy="154" rx="5" ry="8"/><ellipse cx="219" cy="154" rx="5" ry="8"/></g>
 <path d="M199 158q4 5 8 0" stroke="#efffe5" stroke-width="2"/>
 <path d="M36 54q0 22-18 24 18 1 18 24 3-23 19-24-16-2-19-24zM279 116q0 15-12 17 12 2 12 17 3-15 15-17-12-2-15-17z" fill="#ffe362"/>
 <path d="M114 12l2 9M88 17l7 7m42-11-4 8M53 172l-10 8m19 2-5 10"/></g></svg>`;
function home() {
  return `<div class="heading"><div><h1>视频收件箱</h1><p>发现让生活更好玩的 AI 应用、小游戏和小工具。</p></div><div class="flex">${btn("demo", "查看示例", "square-play")}${btn("nav:quick", "小煤球制片", "sparkles", "primary")}</div></div>
 <div class="hero"><div class="entry"><h2>今天发现了什么好玩的？</h2><div class="box"><textarea aria-label="视频链接" id="urls" placeholder="粘贴一条或多条视频链接，也可以直接粘贴分享文案…" rows="3">${esc(sessionStorage.getItem("pending") || "")}</textarea><div class="flex spread">${btn("upload", "上传视频", "upload", "ghost")}${btn("submit", "开始拆解", "arrow-right", "primary reverse")}</div></div></div>${art}</div>
 <label class="auto"><input id="autoDeep" type="checkbox" ${(localStorage.getItem("autoDeep") ?? sessionStorage.getItem("autoDeep")) !== "0" ? "checked" : ""}> 自动拆解钩子、节奏和产品，核对官网</label><p class="hint">勾选时会把抽帧、文字和口播交给 Codex，检索公开产品信息并使用账号额度。关闭后只在本机处理。</p>
 <div class="hint">${icon("file-video", 15)} 支持拖入 MP4、MOV、WebM · 单条 ≤ 10 分钟 / 300 MB · 仅导入你有权处理的素材</div>
 <div class="heading bar"><h2>最近导入</h2><div class="flex"><label class="search">${icon("search", 15)}<input id="find" placeholder="搜索视频或产品" value="${esc(text)}"></label><select id="mode" aria-label="任务状态">${[
   ["all", "全部状态"],
   ["ready", "已完成"],
   ["wait", "处理中"],
   ["fail", "待补传"],
 ]
   .map(
     ([k, v]) =>
       `<option value="${k}" ${mode === k ? "selected" : ""}>${v}</option>`,
   )
   .join("")}</select></div></div>
 <div id="jobs" class="panel">${rows()}</div>`;
}
const empty = (title, sub = "") =>
  `<div class="empty"><b>${title}</b><p>${sub}</p></div>`;
function rows() {
  const js = db.jobs.filter(
    (j) =>
      (mode === "all" ||
        (mode === "ready" && j.status === "ready") ||
        (mode === "wait" && wait(j)) ||
        (mode === "fail" && ["failed", "partial"].includes(j.status))) &&
      [j.title, j.url, ...(j.result?.products || []).map((x) => x.name)]
        .join(" ")
        .toLowerCase()
        .includes(text.toLowerCase()),
  );
  return (
    js
      .map((j) => {
        const r = j.result;
        const ready = j.status === "ready";
        const label = wait(j)
          ? j.progress
          : ready
            ? j.thinking
              ? "深入解读中"
              : j.aiError
                ? "深度拆解失败"
                : r?.deep
                  ? "已深度拆解"
                  : r?.warnings?.length
                    ? "部分完成"
                    : "本机已分析"
            : j.status === "partial"
              ? "仅简介"
              : "待补传";
        return `<article class="row"><button class="cover" data-a="open:${j.id}">${thumb(j)}${r?.duration ? `<span>${tm(r.duration)}</span>` : ""}</button><div class="info"><button class="title" data-a="open:${j.id}">${esc(j.title.startsWith("XiaoHongShu video #") && r?.deep?.title ? r.deep.title : j.title.split("?")[0])}</button><p>${j.demo ? "演示 · 虚构产品" : j.url ? esc(new URL(j.url).hostname) : "本地视频"} · ${date(j.created)}${r ? " · " + r.products.length + " 条产品线索" : ""}</p>${j.aiError ? `<p class="warn">${esc(j.aiError)}</p>` : ""}${!ready && !wait(j) ? `<p class="warn">${esc(j.progress)}</p>` : ""}</div><span class="tag ${!ready ? "amber" : ""}">${esc(label)}</span><div class="flex actions">${ready || j.status === "partial" ? btn("open:" + j.id, "查看拆解", "chevron-right", "reverse") : ""}${!ready && !wait(j) ? btn("upload:" + j.id, "补传", "upload") + btn("retry:" + j.id, "重试", "refresh-cw") : ""}${!wait(j) && !j.thinking ? cl("delete:" + j.id, "trash-2", "移除视频") : ""}</div></article>`;
      })
      .join("") ||
    empty(
      db.jobs.length ? "没有匹配的视频" : "把第一条视频拖到这里",
      "也可以粘贴分享链接，或先看看示例片。",
    )
  );
}

const tabs = [
  ["attention", "为什么想看"],
  ["product", "产品线索"],
  ["script", "脚本"],
  ["voice", "口播"],
  ["visual", "画面"],
  ["audio", "音乐与声音"],
];
function detail() {
  const j = item(id),
    r = j?.result;
  if (!r)
    return `${btn("nav:home", "视频收件箱", "arrow-left", "ghost")}${empty("这条视频还没有可用结果", esc(j?.progress))}`;
  return `<div class="flex spread">${btn("nav:home", "视频收件箱", "arrow-left", "ghost")}<div class="flex">${btn("nav:quick:job-" + j.id, "用小煤球写稿", "sparkles", "soft")}${btn("export", "导出拆解", "download")}${r.duration ? btn("deep", j.thinking ? "正在读片…" : "Codex 深度拆解", "sparkles", "primary", j.thinking ? "disabled" : "") : ""}</div></div>
 <h1 class="workTitle">${esc(j.title)}</h1><p>${j.demo ? "演示片 · 虚构产品和网址，不代表真实推荐" : ext(j.url, "原视频") || "本地上传"} ${r.duration ? tm(r.duration) + " " + r.frames.length + " 个采样画面 " + r.cuts.length + " 处疑似切镜" : "仅取得简介，补传后可看完整音画"}</p>
 ${j.aiError ? `<p class="warn">${esc(j.aiError)}</p>` : ""}
 ${r.warnings.length ? `<div class="flex"><p class="warn">${esc(r.warnings.join(" "))}</p>${btn("retry:" + id, "重新分析")}</div>` : ""}
 <div class="split"><div class="left">
 ${r.duration ? `<video playsinline controls preload="metadata" poster="${media(j, r.frames[0]?.file)}" src="${media(j, "preview.mp4")}"></video>` : `<div class="panel pad">${esc(r.description)}${btn("upload:" + j.id, "补传原片", "upload")}</div>`}
 <div class="panel pad"><h3>我想学的部分</h3><textarea id="note" rows="3" placeholder="例如，只学开场的反差，结尾语气太夸张。">${esc(j.notes)}</textarea>${input("performance", "表现数据（可选）", j.performance, "播放量、3 秒留存、完播率、哪秒重播多", 2)}<div class="flex spread">${btn("note", "保存批注", "save")}${r.duration ? btn("study:" + id, "选入实验室", "wand-sparkles", "soft") : ""}</div></div></div>
 <div class="panel analysis"><div class="tabs">${tabs.map(([k, v]) => btn("tab:" + k, v, "", tab === k ? "selected" : "")).join("")}</div><div id="content">${content(j)}</div></div></div>`;
}
const human = {
  speech: "人声",
  music: "音乐",
  singing: "歌声",
  silence: "安静",
  typing: "打字",
  applause: "掌声",
  laughter: "笑声",
  click: "点击",
  computer_keyboard: "键盘",
  clapping: "拍手",
  wind: "风声",
  guitar: "吉他",
  piano: "钢琴",
  drum: "鼓声",
  water: "水声",
};
const soundLabel = (s) =>
  s.tags
    .filter((t) => t.score >= 45)
    .map((t) => (human[t.type] || t.type) + " " + t.score + "%")
    .join(" · ") || "没有显著分类";
const info = (k, v) =>
  v ? `<div class="para"><b>${esc(k)}</b><p>${esc(v)}</p></div>` : "";
function shots(list, jump) {
  return list
    .map(
      (x) =>
        `<div class="line"><div class="flex">${jump ? time(x.start) : `<small>${tm(x.start)}–${tm(x.end)}</small>`}<strong>${esc(x.purpose)}</strong></div>${info("画面", x.visual)}${info("口播", x.voice)}${info("声音", x.sound)}</div>`,
    )
    .join("");
}

function attentionLines(a) {
  return !a
    ? []
    : [
        "## 为什么想看",
        a.first,
        a.question,
        ...a.moments.map(
          (m) => `${+m.time.toFixed(2)} 秒 · ${m.seen} · 推测 · ${m.why}`,
        ),
        a.payoffTime >= 0
          ? `约 ${+a.payoffTime.toFixed(2)} 秒看到结果`
          : "没有确认兑现时间",
        a.payoff,
        a.risk,
        a.transfer,
        a.test,
      ];
}
function attentionPanel(j) {
  const r = j.result,
    a = r.attention;
  if (!r.duration)
    return empty(
      "还没拿到原片",
      "仅凭标题不能判断开头和节奏。请补传授权视频。",
    );
  const first = r.frames.filter((f) => f.time < 3).slice(0, 5);
  const frameStrip = `<div class="openFrames">${first.map((f) => `<button data-a="seek:${f.time}"><img src="${media(j, f.file)}" alt="定位开头">${+f.time.toFixed(2)}s</button>`).join("")}</div>`;
  if (!a)
    return (
      frameStrip +
      info("已有的开头分析", r.deep?.hook) +
      (j.thinking
        ? empty("正在分析钩子和节奏", "完成后自动显示")
        : `<p>结合抽帧、口播和批注分析观看动机，使用当前 Codex 额度。</p>${btn("quickRead", "只分析吸引力", "sparkles", "soft")}`)
    );
  return `<h3>第一眼看见什么</h3>${frameStrip}<p>${esc(a.first)}</p><blockquote>${esc(a.question)}</blockquote>
 <h3>为什么可能继续看</h3><p class="muted">点击秒数回看原片。观众动机是推测，无法从播放量反推留存。</p>
 ${a.moments.map((m) => `<div class="line"><div class="flex">${btn("seek:" + m.time, +m.time.toFixed(2) + " 秒", "", "time")}<b>${esc(m.seen)}</b></div><p>${esc(m.why)}</p></div>`).join("")}
 ${info(a.payoffTime >= 0 ? "首次看到结果 · 约 " + +a.payoffTime.toFixed(2) + " 秒" : "还不能确认兑现时间", a.payoff)}
 ${info("哪段可能被划走", a.risk)}${info("换成我的选题怎么拍", a.transfer)}${info("只改一个变量做对照", a.test)}
 <div class="flex">${r.deep ? btn("adapt:" + j.id, "用这个节奏写新选题", "clapperboard", "primary") : btn("deep", "继续拆脚本与产品", "sparkles", "primary")}${btn("quickRead", "用 Codex 重看钩子", "refresh-cw", "ghost", j.thinking ? "disabled" : "")}</div>`;
}
let leaderFilter = "国内";
function leaderPage() {
  const rows =
    leaderFilter === "国内"
      ? domestic
      : leaderFilter === "YouTube"
        ? leaders
        : domestic.filter((r) => r.platform === leaderFilter);
  const filters = ["国内", "小红书", "抖音", "YouTube"];
  const open = `<div class="heading"><div><h1>博主榜首拆解</h1><p>选择一种开头，换成你想推荐的产品。每位作者只收一条。</p></div></div>
 <div class="flex band">${filters.map((name, i) => btn("platform:" + i, name + " · " + [domestic.length, domestic.filter((x) => x.platform === "小红书").length, domestic.filter((x) => x.platform === "抖音").length, leaders.length][i], "", name === leaderFilter ? "primary" : "soft", `aria-pressed="${name === leaderFilter}"`)).join("")}</div>`;
  if (leaderFilter === "YouTube") return open + international();
  return (
    open +
    `<div class="panel pad band"><b>各账号在样本中获赞最多的作品 · 共核对 ${rows.reduce((sum, r) => sum + r.sample, 0).toLocaleString("zh-CN")} 条记录</b>
 <p>依据 BlewUp 2026 年 11 月 25–26 日的账号作品图排名。下方互动数来自 ${snapshot} 原片页面。只抽看关键画面，时间为近似值。未取得后台留存，不能据此判断因果或今天的排名。</p></div>
 <div class="ideaGrid">${rows
   .map(
     (r) => `<article class="panel pad idea">
 <div class="flex spread"><span class="tag">${r.platform} · ${esc(r.creator)}</span><small>样本第 1 / ${r.sample}</small></div>
 <h3>${esc(r.method)}</h3>
 <p>${ext(r.video, r.subject)}</p>
 <div class="scoreline"><b>${r.likes} 赞</b><span>${esc(r.signals)}</span></div>
 ${info("原片里看到了什么", r.seen)}${info("可能吸引人的地方", r.why)}
 <blockquote>${esc(r.example)}</blockquote>
 <details><summary>拍摄建议、对照测试和排名依据</summary>${info("怎么借用", r.transfer)}${info("怎么验证", r.test)}
 <p>${r.rankDate} 的作品图共 ${r.sample} 条，榜首约 ${r.baseline.replace("约", "")} 赞。${ext(r.rank, "查看数据来源")}</p>
 ${r.search ? `<p>原笔记打不开时，用 ${ext(r.search, "小红书站内搜索")} 核对标题与作者。</p>` : ""}</details>
 <div class="flex">${btn("borrow:" + r.id, "用这个钩子写稿", "clapperboard", "primary")}</div></article>`,
   )
   .join("")}</div>`
  );
}
function international() {
  return `
<div class="panel pad band"><b>${snapshot} 采样 · ${leaders.length} 个频道 · 每人一条</b><p>在 vidIQ 的 Top videos 切换到 Shorts 核对名次，播放和点赞取自 YouTube 原片公开页面。预览帧约每秒一张，时间为近似值。点赞占比为点赞数除以播放量。没有后台留存数据，拍法只作待测试的假设。</p></div>
<div class="ideaGrid">${leaders
    .map((l) => {
      const [video, rank] = sourceLinks(l);
      return `<article class="panel pad idea"><div class="flex spread"><span class="tag">${esc(l.creator)}</span><small>${l.day} · ${l.seconds} 秒</small></div>
<h3>${esc(l.method)}</h3><p>${ext(video, l.subject)} · ${ext(rank, "频道排名")}</p>
<div class="scoreline"><b>${l.views.toLocaleString("zh-CN")} 播放</b><span>${l.likes.toLocaleString("zh-CN")} 赞 · ${((l.likes * 100) / l.views).toFixed(2)}%</span></div>
${info("开头画面", l.seen)}${info("可能的吸引力", l.why)}${info("怎么借用", l.transfer)}
<blockquote>${esc(l.example)}</blockquote>${info("怎么验证", l.test)}
<div class="flex">${btn("borrow:" + l.id, "用这个钩子写稿", "clapperboard", "primary")}</div></article>`;
    })
    .join("")}</div>`;
}
function content(j) {
  const r = j.result,
    d = r.deep;
  if (tab === "attention") return attentionPanel(j);
  if (tab === "product")
    return `<div class="flex spread"><h3>视频里提到了什么？</h3>${btn("edit:" + id + ":-1", "补充", "plus")}</div><p class="muted">原片识别与检索候选分别保留，核对后再用于发布。</p>${r.products.map((p, i) => card(p, j, i)).join("") || empty("暂未找到明确的产品线索", "可查看画面、运行深度拆解或手动补充。")}${info("原始简介", r.description)}`;
  if (tab === "script")
    return d
      ? info("内容概括", d.summary) +
          info("开场", d.hook) +
          shots(d.shots, true) +
          info("剪辑与字幕", d.editing) +
          info("收尾", d.ending)
      : empty(
          "尚未反推视频脚本",
          "点击「Codex 深度拆解」，结合关键帧与口播分析镜头、叙事和转场。",
        ) + btn("deep", "深度拆解", "sparkles", "primary");
  if (tab === "voice")
    return `<div class="flex spread"><h3>原声转写</h3>${r.voice.length ? btn("copy", "复制口播", "copy") : ""}</div><p>由本机识别，专有名词和时间点需回听核对。</p>${r.voice.map((v) => `<div class="line flex align">${time(v.time)}<div>${esc(v.text)}</div></div>`).join("") || empty("没有可用口播")}`;
  if (tab === "visual")
    return `<h3>画面与屏幕文字</h3><div class="flex chips">${r.cuts.length ? "疑似切镜 " + r.cuts.map(time).join("") : ""}</div>${r.frames.map((f) => `<div class="line frame"><button data-a="seek:${f.time}"><img loading="lazy" src="${media(j, f.file)}" alt="定位到 ${tm(f.time)}"></button><div>${time(f.time)}<p>${f.lines.map(esc).join("<br>") || "未识别到屏幕文字"}</p></div></div>`).join("")}`;
  if (!r.audio) return empty("没有可用音轨");
  const levels = r.levels || [];
  const chunk = Math.max(1, Math.ceil(levels.length / 105));
  return `<h3>配乐与音效</h3>${info("平台标注", r.track || "无曲目信息，无法确认曲名")}${info("节奏与留白", d?.sound)}<div class="wave">${levels.map((a, i) => (i % chunk ? "" : `<button aria-label="跳至 ${tm(i / 4)}" data-a="seek:${i / 4}" style="height:${Math.max(5, Math.max(...levels.slice(i, i + chunk)))}%"></button>`)).join("")}</div><p>点击音量条定位 · 声音分类为模型置信度，可同时出现多种声音。</p>${r.sounds.map((s) => `<div class="line flex">${time(s.time)}${esc(soundLabel(s))}</div>`).join("")}`;
}
function card(p, j, i) {
  return `<div class="product"><div class="flex spread"><h3>${esc(p.name)}</h3><span class="tag">${esc(p.stage)}</span></div>
 <div class="flex">${page === "detail" ? time(p.time) : btn("open:" + j.id, "查看原片", "square-play", "plain")}<small>${esc(p.source)}${p.role ? " · " + esc(p.role) : ""}</small></div>
 ${info("线索", p.context)}${info("玩法", p.why)}${info("与 AI 的关系", p.ai)}
 ${p.url ? `<p>原片线索 ${ext(p.url)}</p>` : ""}${p.suggested || p.reference ? `<p>官网候选 ${ext(p.suggested || p.reference)} ${p.suggested !== p.reference ? ext(p.reference, "检索来源") : ""}</p>` : ""}
 ${p.site ? `<p>我的入口 ${ext(p.site)}</p>` : ""}${info("试用记录", p.note)}
 <div class="flex">${btn("edit:" + j.id + ":" + i, "核对与记录", "pen-line")}${btn("draft:" + j.id + ":" + i, "写拍摄稿", "clapperboard", "soft")}</div></div>`;
}
function library() {
  const list = products().filter((x) => !x.j.demo && x.stage !== "忽略");
  return `<h1>产品库</h1><p>每条发现保留原片证据，核实官网、记下试用感受后再写稿。演示片不计入产品库。</p>
 <div class="bar flex"><label class="search">${icon("search")}<input id="find" placeholder="搜索应用、来源或笔记"></label></div><div class="grid" id="catalog">${list.map((p) => card(p, p.j, p.i)).join("") || empty("等待第一条真实产品线索", "从视频收件箱导入一条分享链接或视频文件。")}</div>`;
}
const styleFields = {
  name: "模板名称",
  opening: "开场方式",
  voice: "口播风格",
  cuts: "镜头节奏",
  sound: "音乐与音效",
  ending: "收尾方式",
  evidence: "参考依据与适用条件",
};
function style() {
  const done = db.jobs.filter((j) => j.status === "ready");
  return `<h1>风格实验室</h1><p>选 1–6 条参考片，提炼你想保留的讲法和剪法。每次保存都是独立版本。</p>
 <div class="split lab"><div class="panel pad"><h3>参考片</h3>${done.map((j) => `<label class="pick"><input type="checkbox" value="${j.id}" ${sel.has(j.id) ? "checked" : ""}><span class="mini">${thumb(j)}</span><span><b>${esc(j.title)}</b><p>${tm(j.result.duration)} · ${j.result.cuts.length} 处疑似切镜</p><p>${esc(j.notes || "尚未添加偏好批注")}</p></span></label>`).join("") || empty("还没有可分析的参考片")}<div class="stack">${btn("learn", "Codex 提炼风格", "sparkles", "primary")}${btn("stats", "用本机数据起草", "settings-2")}</div></div>
 <div class="panel pad"><h3>我的模板</h3>${db.templates.map((v, i) => `<div class="line"><h3>${esc(v.name)}</h3><p>${date(v.created)} · ${v.ids.length} 条参考</p>${info("开场", v.opening)}<div class="flex">${btn("template:" + i, "查看与修改", "pencil-ruler")}${selectedStyle()?.id === v.id ? `<span class="tag">新稿默认</span>` : btn("pin:" + v.id, "设为默认", "heart")}${btn("use:" + i, "使用模板", "clapperboard", "soft")}${cl("remove:templates:" + v.id, "trash-2", "移除")}</div></div>`).join("") || empty("没有保存的模板", "选择样本，先生成候选规则，再确认保存。")}</div></div>`;
}
function drafts() {
  return `<div class="heading"><div><h1>拍摄稿</h1><p>让观众看到一个具体的生活瞬间。</p></div>${btn("draft", "新建拍摄稿", "plus", "primary")}</div><div class="panel pad">${db.drafts.map((v, i) => `<div class="line"><div class="flex spread"><h3>${esc(v.name)}</h3><small>${date(v.created)}</small></div><p>${esc(v.openingA)}</p><div class="flex">${btn("change:" + v.id, "编辑分镜", "film")}${btn("nav:quick:" + v.id, "小煤球制片", "sparkles", "soft")}${btn("make:" + v.id, "去制作", "clapperboard", "primary")}${btn("download:" + i, "导出 Markdown", "download")}${cl("remove:drafts:" + v.id, "trash-2", "移除")}</div></div>`).join("") || empty("暂无拍摄稿", "从产品线索创建，或者直接输入你想介绍的小工具。")}</div>`;
}
let dispose;
function render() {
  dispose?.();
  dispose = null;
  rail();
  main.innerHTML =
    sections() +
    {
      home,
      leaders: leaderPage,
      products: library,
      style,
      drafts,
      detail,
      ideas,
      make: production,
      quick: () => quickPage(db, id, esc, outputs),
      motion: () => motionPage(db, id, esc),
      materials: () => materialPage(db, id, esc),
    }[page]();
  const ctx = { db, id, go, api, refresh, fail, toast };
  if (page === "quick")
    dispose = startQuick({ ...ctx, esc, outputs, read: () => db });
  if (page === "motion") dispose = startGallery(ctx);
  if (page === "materials") dispose = startMaterials(ctx);
}
function file(name, body, suffix = ".md") {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([body], { type: "text/markdown;charset=utf-8" }),
  );
  a.download = name.replace(/[\\/:*?"<>|]/g, "-").slice(0, 80) + suffix;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function scriptText(d) {
  return [
    d.pitch,
    d.referenceUse,
    d.hookVisualB && "B 的首帧 " + d.hookVisualB,
    d.openingA && "开场 A " + d.openingA,
    d.openingB && "开场 B " + d.openingB,
    ...d.shots.map((s) =>
      [
        "### " + tm(s.start) + "–" + tm(s.end) + " " + s.purpose,
        "画面 " + s.visual,
        "口播 " + s.voice,
        "声音 " + s.sound,
      ].join("\n\n"),
    ),
    d.checklist,
    d.cover,
    d.alternatives,
    d.copy,
    d.tags,
    d.source,
  ]
    .filter(Boolean)
    .join("\n\n");
}
function report(j) {
  const r = j.result,
    d = r.deep;
  return [
    "# " + j.title,
    j.url?.split("?")[0],
    j.notes,
    ...attentionLines(r.attention),
    "## 产品线索",
    ...r.products.map((p) =>
      [
        p.name,
        p.source,
        Number.isFinite(p.time) && tm(p.time),
        p.url,
        p.context,
        p.role,
        p.why,
        p.ai,
        p.suggested && "候选 " + p.suggested,
        p.reference,
        p.site && "我的入口 " + p.site,
        p.note,
      ]
        .filter(Boolean)
        .join(" · "),
    ),
    "## 口播转写",
    ...r.voice.map((v) => tm(v.time) + " " + v.text),
    "## 成片结构",
    d?.summary,
    d && scriptText(d),
    d?.editing,
    "## 音轨分析",
    r.track,
    d?.sound,
    ...r.sounds.map((v) => tm(v.time) + " " + soundLabel(v)),
    "## 画面与文字",
    ...r.frames.map((f) => tm(f.time) + " " + f.lines.join(" / ")),
  ]
    .filter(Boolean)
    .join("\n\n");
}
const head = (t) =>
  `<div class="heading"><h2>${esc(t)}</h2>${cl("close", "x", "关闭")}</div>`;
const footer = (a, t) =>
  `<div class="end">${btn("close", "取消")}${btn(a, t, "check", "primary")}</div>`;
function templateEditor(v) {
  editStyle = v;
  popup(
    head("确认模板规则") +
      Object.entries(styleFields)
        .map(([k, t]) => input(k, t, v[k], "", k === "name" ? 0 : 2))
        .join("") +
      footer("saveStyle", "保存新版本"),
  );
}
function draftEditor(p = {}, template = selectedStyle()?.id || "") {
  p = {
    ...p,
    site: p.site || p.url || p.suggested || p.reference || "",
    note: p.note || (p.why ? "参考线索，未实测　" + p.why : ""),
  };
  scriptForm = {
    name: p.name || "",
    site: p.site || "",
    note: p.note || "",
    template,
    sourceKey: p.sourceKey,
  };
  popup(
    head("准备一期视频") +
      (db.preference ? info("我的长期偏好", db.preference) : "") +
      input("name", "产品名或一句想法", p.name) +
      input("site", "公开产品或参考链接（选填，生成时联网核对）", p.site) +
      input(
        "note",
        "笔记与实际体验",
        p.note,
        "自己的操作、看到的结果、限制和感受。没有体验的部分保留待实测。",
        4,
      ) +
      `<div class="ideaGrid"><label class="field">我的身份<select name="origin"><option value="share">发现好东西 · 推荐他人的作品</option><option value="own">开发者 · 介绍自己的产品</option></select></label>
      <label class="field">节奏<select name="pace"><option value="fast">快节奏 · 首帧给反差</option><option value="natural">跟随模板自然展开</option></select></label></div>
      <label class="field">借用哪种钩子<select name="leaderId"><option value="">按选题和参考片设计</option>${allLeaders.map((l) => `<option value="${l.id}" ${p.leaderId === l.id ? "selected" : ""}>${l.platform || "YouTube"} · ${esc(l.creator)} · ${esc(l.method)}</option>`).join("")}</select></label>
      <label class="field">我怎么出镜<select name="presence"><option value="auto">按讲解内容切换真人全屏、半屏、小窗</option><option value="full">开头或结尾真人全屏，其他留给产品</option><option value="pip">讲解以真人小窗为主</option><option value="split">讲解以上下分屏为主</option><option value="screen">全程画外音，不出镜</option></select></label>
<label class="field">借鉴哪条片的开头和出镜节奏<select name="referenceId"><option value="template">用所选模板关联的参考片</option>${db.jobs
        .filter((r) => r.result?.deep && !r.demo)
        .map(
          (r) =>
            `<option value="${r.id}" ${r.id === p.referenceId ? "selected" : ""}>${esc(r.result.deep.title)}${r.performance ? " · 有表现数据" : ""}</option>`,
        )
        .join(
          "",
        )}<option value="">不带参考片</option></select></label><p>会将关联片的分镜描述、批注和你填写的表现数据交给 Codex。只学习讲法，不使用原片画面。</p>` +
      input(
        "proofNote",
        "你试用时最意外的一刻（可选）",
        "",
        "什么动作让画面发生了什么变化？不确定可以先留空。",
        2,
      ) +
      `<label class="field">平台<select name="platform"><option>小红书</option><option ${domestic.some((l) => l.id === p.leaderId && l.platform === "抖音") ? "selected" : ""}>抖音</option><option>哔哩哔哩</option></select></label><label class="field">目标时长<select name="seconds"><option>15 秒</option><option>30 秒</option><option>45 秒</option><option>60 秒</option></select></label><label class="field">拍摄风格<select name="template"><option value="">日常发现</option>${db.templates.map((t) => `<option value="${t.id}" ${template === t.id ? "selected" : ""}>${esc(t.name)}</option>`).join("")}</select></label><p>生成时将以上文字与所选模板交给 Codex，结果需自行核实。</p>` +
      footer("write", "生成原创拍摄稿"),
  );
}
async function think(endpoint, body, then) {
  if (processing) return;
  processing = true;
  const old = modal.innerHTML;
  const vals = values("dialog");
  popup(
    `<div class="empty"><div class="spin"></div><h3>Codex 正在分析…</h3><p>请保留当前页面，通常需要几十秒。</p></div>`,
  );
  try {
    const value = await api(endpoint, body);
    await refresh(false);
    close();
    then(value.result);
  } catch (e) {
    modal.innerHTML = old;
    $$("dialog [name]").forEach((el) => {
      el.value = vals[el.name] || "";
    });
    fail(e);
  } finally {
    processing = false;
  }
}
async function action(str) {
  const [a, k, v] = str.split(":");
  const j = item(id),
    row = item(k);
  if (
    [
      "config",
      "pin",
      "sync",
      "runSync",
      "expand",
      "fromIdea",
      "practice",
      "hostDemo",
      "shootingPlan",
      "change",
      "clearArt",
      "remake",
      "make",
      "switch",
      "keep",
      "speech",
      "sub",
      "plan",
      "peek",
      "render",
    ].includes(a)
  )
    return flowAction(a, k);
  if (a === "close") return close();
  if (a === "nav") return go(k, v);
  if (a === "open")
    return !row?.result ? toast(row?.progress || "等待分析") : go("detail", k);
  if (a === "resumeAI") {
    await api("resumeAI", { confirm: true });
    close();
    await refresh();
    return toast("已允许后续 AI 任务，本次未发起写稿。");
  }
  if (a === "settings")
    return popup(
      head("本机与隐私") +
        (db.writingLimited
          ? info(
              "AI 请求已暂停",
              "上次请求遇到额度或频率限制。确认额度已恢复后再启用。",
            ) + btn("resumeAI", "额度已恢复，允许后续 AI 请求", "", "soft")
          : "") +
        info(
          "本机分析",
          "口播转写 " +
            (db.speech ? "已就绪" : "未就绪") +
            " · 屏幕文字和声音分类 " +
            (db.vision ? "已就绪" : "未就绪"),
        ) +
        info(
          "素材存储",
          "原片、抽帧、口播和批注保存在项目 web/.workbench/studio 目录。删除视频也会移除对应产品线索，另存的模板和稿件不会跟着删除。",
        ) +
        info(
          "视频链接",
          "仅处理可公开访问的授权视频，不读取浏览器账号。平台限制访问时请补传本地原片。网址和产品名称识别结果需要核对。",
        ) +
        info(
          "Codex",
          "点选或勾选深度拆解才会提交抽样画面、屏幕文字、转写、声音标签、简介与批注。学习风格和写稿只提交对应文字与统计。同步时通过 Codex 只读访问选定的 Notion 页面，选题保存在本机。使用本机已登录的 Codex 额度。",
        ) +
        btn("close", "知道了", "", "primary"),
    );
  if (a === "upload") {
    adding = k || "";
    $("#files").multiple = !k;
    $("#files").click();
    return;
  }
  if (a === "demo") {
    const x = await api("demo", {});
    await refresh();
    if (item(x.id)?.result) go("detail", x.id);
    else toast("演示片正在本机处理");
  }
  if (a === "submit") {
    const data = await api("links", {
      text: $("#urls").value,
      autoDeep: $("#autoDeep").checked,
    });
    sessionStorage.removeItem("pending");
    if ($("#urls")) $("#urls").value = "";
    mode = "all";
    text = "";
    await refresh();
    toast(
      "新增 " +
        data.added +
        " 条 · 重试 " +
        data.retried +
        " 条 · 已有 " +
        (data.ids.length - data.added - data.retried) +
        " 条",
    );
  }
  if (a === "delete" || a === "remove") {
    popup(
      head("确认移除？") +
        `<p>${row ? "将删除此视频的本地副本、拆解和关联产品线索。原始文件不受影响。" : "此记录将从本机移除。"}</p>` +
        footer("confirm:" + k + ":" + (v || ""), "确认移除"),
    );
    return;
  }
  if (a === "confirm") {
    await api(v ? "remove" : "delete", { type: k, id: v || k });
    sel.delete(k);
    close();
    await refresh();
  }
  if (a === "retry") {
    await api("retry", { id: k });
    go("home");
    await refresh();
  }
  if (a === "tab") {
    tab = k;
    $$(".tabs button").forEach((b) =>
      b.classList.toggle("selected", b.dataset.a === "tab:" + k),
    );
    $("#content").innerHTML = content(j);
  }
  if (a === "seek") {
    const video = $("video");
    if (video) {
      video.currentTime = +k;
      video.play().catch(() => {});
      if (innerWidth < 646) video.scrollIntoView({ block: "center" });
    }
  }
  if (a === "copy") {
    await navigator.clipboard.writeText(
      j.result.voice.map((x) => x.text).join("\n"),
    );
    toast("口播已复制");
  }
  if (a === "export") file(j.title, report(j));
  if (a === "edit") {
    const p = row.result.products[v] || {};
    popup(
      head("核对产品") +
        info("原始证据", p.context) +
        input("name", "产品名", p.name) +
        input("site", "核实过的入口", p.site, "https://…") +
        input("note", "我的试用记录", p.note, "有什么意外发现？", 3) +
        `<label class="field">状态<select name="stage">${["待核对", "已核对", "想试试", "已体验", "忽略"].map((t) => `<option ${t === p.stage ? "selected" : ""}>${t}</option>`).join("")}</select></label>` +
        footer("saveProduct:" + k + ":" + v, "保存"),
    );
  }
  if (a === "saveProduct") {
    if ($("#note")) await api("note", { id, notes: $("#note").value });
    const product = values("dialog");
    if (product.site && !/^https?:\/\/[^/]+\.[^/]+/i.test(product.site))
      throw Error("请填写完整的网页地址");
    await api("product", { id: k, index: +v, product });
    close();
    await refresh();
    toast("已保存");
  }
  if (a === "note" || a === "study" || a === "deep") {
    const notes = $("#note").value;
    const performance = $("textarea[name=performance]")?.value;
    await api("note", { id, notes, performance });
    j.performance = performance;
    j.notes = notes;
    if (a === "note") return toast("已保存本片偏好");
    if (a === "study") {
      sel.add(id);
      return go("style");
    }
    popup(
      head("Codex 深度拆解") +
        `<p>将最多 12 张抽帧、识别文字、简介、口播、声音分析和批注交给 Codex，使用当前账号额度。请确认素材可以用于分析。</p>${j.demo ? "" : `<label class="pick"><input type="checkbox" id="online">联网查找公开产品官网及来源</label>`}` +
        footer("runDeep", "开始分析"),
    );
  }
  if (a === "runDeep")
    return think("deep", { id, search: !!$("#online")?.checked }, () => {
      tab = "attention";
      render();
      toast("拆解完成");
    });
  if (a === "learn" || a === "stats") {
    const jobs = db.jobs.filter((t) => sel.has(t.id) && t.status === "ready");
    if (!jobs.length || jobs.length > 6) throw Error("请选择 1–6 条参考片");
    const ids = jobs.map((t) => t.id);
    if (a === "learn")
      return popup(
        head("提炼个人风格") +
          `<p>交给 Codex 的内容包括选中的 ${jobs.length} 条参考片的文字、节奏数据和批注，不提交视频原片。确认并保存后，规则才会成为模板。</p>` +
          footer("runLearn", "继续提炼"),
      );
    const avg = (fn) =>
      Math.round(jobs.reduce((sum, t) => sum + fn(t.result), 0) / jobs.length);
    const first = jobs
      .map((t) => t.result.voice[0]?.time)
      .filter(Number.isFinite);
    const music = jobs.filter((t) =>
      t.result.sounds.some((x) =>
        x.tags.some((y) => y.type === "music" && y.score >= 40),
      ),
    ).length;
    return templateEditor({
      ids,
      name: "参考片节奏 · " + jobs.length + " 条",
      opening: first.length
        ? "参考片首次口播约在 " +
          (first.reduce((x, y) => x + y, 0) / first.length).toFixed(1) +
          " 秒。"
        : "未检出开场口播。",
      voice:
        "每条平均转写 " +
        avg((r) => r.voice.map((v) => v.text).join("").length) +
        " 字符，结合原片调整语速。",
      cuts:
        "参考时长 " +
        avg((r) => r.duration) +
        " 秒，平均 " +
        avg((r) => r.cuts.length) +
        " 处疑似切镜。",
      sound: music + " 条参考片检测到较明显音乐信号，请回听核对。",
      ending: "",
      evidence: jobs
        .map((t) => t.title + " · " + (t.notes || "未批注"))
        .join("\n"),
    });
  }
  if (a === "runLearn") {
    const ids = Array.from(sel);
    return think("style", { ids }, (r) => templateEditor({ ...r, ids }));
  }
  if (a === "template") templateEditor(db.templates[+k]);
  if (a === "saveStyle") {
    await api("templates", {
      value: { ...values("dialog"), ids: editStyle.ids },
    });
    close();
    await refresh();
    toast("模板已保存");
  }
  if (a === "platform") {
    leaderFilter = ["国内", "小红书", "抖音", "YouTube"][+k] || "国内";
    return render();
  }
  if (a === "borrow") return draftEditor({ leaderId: k });
  if (a === "adapt") return draftEditor({ referenceId: k });
  if (a === "quickRead") {
    await api("note", {
      id,
      notes: $("#note").value,
      performance: $("textarea[name=performance]")?.value,
    });
    return think("attention", { id }, () => {
      tab = "attention";
      render();
      toast("已更新开场分析");
    });
  }
  if (a === "draft") draftEditor(row?.result.products[v]);
  if (a === "use") draftEditor({}, db.templates[+k].id);
  if (a === "write") {
    scriptForm = { ...scriptForm, ...values("dialog") };
    if (!scriptForm.site && /^https?:\/\//i.test(scriptForm.name)) {
      scriptForm.site = scriptForm.name;
      scriptForm.name = "";
    }
    if (!scriptForm.name && !scriptForm.site && !scriptForm.note)
      throw Error("请填写产品名、链接或想法");
    return think(
      "draft",
      {
        ...scriptForm,
        accountPreference: db.preference,
        template:
          db.templates.find((t) => t.id === scriptForm.template) ||
          "先展示结果，演示一个操作，再给体验入口",
      },
      (r) =>
        editScript({
          ...r,
          product: scriptForm,
          style: db.templates.find((t) => t.id === scriptForm.template),
        }),
    );
  }
  if (a === "download") {
    const d = db.drafts[+k];
    file(
      d.name,
      "# " + d.name + "\n\n" + (d.product?.site || "") + "\n\n" + scriptText(d),
    );
  }
}
document.addEventListener("click", async (e) => {
  const b = e.target.closest("button[data-a]");
  if (!b || processing) return;
  b.disabled = true;
  try {
    await action(b.dataset.a);
  } catch (e) {
    fail(e);
  } finally {
    b.disabled = false;
  }
});
modal.addEventListener("cancel", (e) => {
  if (processing) e.preventDefault();
});
document.addEventListener("input", (e) => {
  if (e.target.id === "urls") sessionStorage.setItem("pending", e.target.value);
  if (e.target.id === "autoDeep")
    localStorage.setItem("autoDeep", e.target.checked ? "1" : "0");
  if (e.target.id === "find") {
    text = e.target.value;
    if (page === "home") $("#jobs").innerHTML = rows();
    else
      $$("#catalog .product").forEach(
        (el) =>
          (el.hidden = !el.textContent
            .toLowerCase()
            .includes(text.toLowerCase())),
      );
  }
  if (e.target.id === "mode") {
    mode = e.target.value;
    $("#jobs").innerHTML = rows();
  }
  if (e.target.closest(".lab") && e.target.type === "checkbox") {
    if (e.target.checked) sel.add(e.target.value);
    else sel.delete(e.target.value);
  }
});
async function upload(files) {
  if (uploading) return toast("正在导入，请稍候");
  if (!files.length) return;
  uploading = true;
  const attach = adding;
  adding = "";
  const errors = [];
  let last;
  try {
    for (const f of files) {
      if (
        !/\.(mp4|mov|webm|mkv|m4v|flv|avi)$/i.test(f.name) ||
        f.size > 314572800
      ) {
        errors.push(f.name + " 格式不支持或大于 300 MB");
        continue;
      }
      toast("正在导入 " + f.name);
      try {
        last = await api(
          "upload?deep=" +
            ($("#autoDeep")?.checked ? 1 : 0) +
            "&name=" +
            encodeURIComponent(f.name) +
            (attach ? "&id=" + attach : ""),
          f,
        );
      } catch (e) {
        errors.push(e.message);
      }
    }
    go("home");
    await refresh();
    toast(
      errors.join("，") ||
        (last?.duplicate ? "这条视频已在收件箱" : "已加入本机拆解队列"),
    );
  } finally {
    uploading = false;
    $("#files").value = "";
  }
}
$("#files").onchange = (e) => upload([...e.target.files]).catch(fail);
document.addEventListener("dragover", (e) => e.preventDefault());
document.addEventListener("drop", (e) => {
  e.preventDefault();
  if (!modal.open && page === "home") {
    adding = "";
    upload([...e.dataTransfer.files]).catch(fail);
  }
});

const [landing, key] = location.hash.slice(1).split("/");
if (
  [
    "home",
    "leaders",
    "products",
    "style",
    "detail",
    "drafts",
    "ideas",
    "make",
    "quick",
    "motion",
    "materials",
  ].includes(landing)
) {
  page = landing;
  id = key || "";
}
refresh()
  .then(() => {
    if (
      !db.writingLimited &&
      db.notion.auto &&
      !db.notion.progress &&
      Date.now() - (db.notion.attempt || db.notion.last || 0) > 21600000
    )
      return flowAction("onOpen");
  })
  .catch(fail);
window.addEventListener("hashchange", () => {
  const [p, k] = location.hash.slice(1).split("/");
  if (
    [
      "home",
      "leaders",
      "products",
      "style",
      "detail",
      "drafts",
      "ideas",
      "make",
      "quick",
      "motion",
      "materials",
    ].includes(p)
  )
    go(p, k || "");
});
