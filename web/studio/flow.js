import { getArt } from "./artwork.mjs";
import { summary } from "./motion.mjs";
import { layouts, layoutOf, hasHost } from "./presenter.mjs";
import {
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
} from "./app.js";
export {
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
};
let editDraft, timer;

function modePage() {
  if (["motion", "materials"].includes(page)) return "make";
  return ["style", "detail", "leaders"].includes(page)
    ? "home"
    : ["products", "drafts"].includes(page)
      ? "ideas"
      : page;
}
function sections() {
  if (modePage() === "make") {
    const current = db.drafts.find((t) => t.id === id) || db.drafts[0];
    return (
      '<div class="sections flex">' +
      [
        ["make", "录屏制片"],
        ["materials", "动效广场"],
        ["motion", "视频动效"],
      ]
        .map(([key, label]) =>
          btn(
            "nav:" + key + ":" + (current?.id || ""),
            label,
            "",
            page === key ? "soft" : "ghost",
          ),
        )
        .join("") +
      "</div>"
    );
  }
  const list = {
    home: [
      ["home", "视频收件箱"],
      ["leaders", "博主榜首拆解"],
      ["style", "风格模板"],
    ],
    ideas: [
      ["ideas", "Notion 选题"],
      ["products", "产品库"],
      ["drafts", "拍摄稿"],
    ],
  }[modePage()];
  return list
    ? `<div class="sections flex spread"><div class="flex">${list.map(([k, label]) => btn("nav:" + k, label, "", page === k || (page === "detail" && k === "home") ? "soft" : "ghost")).join("")}</div>${modePage() === "ideas" && page !== "drafts" ? btn("draft", "新建拍摄稿", "plus", "primary") : modePage() === "home" ? btn("nav:ideas", "去选题", "arrow-right", "ghost reverse") : ""}</div>`
    : "";
}
const selectedStyle = () =>
  db.templates.find((t) => t.id === db.activeTemplate) || db.templates[0];
function ideaCard(i) {
  const t = i.topic;
  return `<article class="panel pad idea"><div class="flex spread"><span class="tag">${esc(t?.product || i.product || i.group)}</span><small>${i.product ? "AI 让生活更美好" : esc(i.group)}</small></div>
 <h3>${esc(t?.title || i.body.slice(0, 80))}</h3>
 ${t ? `<blockquote>${esc(t.hook)}</blockquote><p>${esc(t.angle)}</p>${info("怎么拍", t.visual)}${info("拍前确认", t.check)}` : ""}
 <details><summary>原笔记与链接</summary><p>${esc(i.body)}</p><div class="flex">${ext(i.page, "Notion 原页")}${i.links.map((url, j) => ext(url, "来源 " + (j + 1))).join("")}</div></details>
 <div class="flex">${btn("nav:quick:idea-" + i.key, "小煤球制片", "sparkles", "soft")}${t ? btn("fromIdea:" + i.key, "用我的风格写稿", "clapperboard", "primary") : ""}${btn("expand:" + i.key, t ? "重新拆题" : "拆成选题", "sparkles", t ? "ghost" : "soft", db.notion.progress ? "disabled" : "")}</div></article>`;
}
function ideas() {
  const n = db.notion,
    list = db.ideas.filter((i) => !i.archived && i.page === n.page),
    ready = list.filter((i) => i.topic),
    other = list.filter((i) => !i.topic);
  return `<div class="heading"><div><h1>Notion 选题</h1><p>把随手收藏的产品变成能亲手拍出来的故事。</p></div>${btn("sync", n.progress ? "同步中…" : "同步选题", "refresh-cw", "primary", n.progress ? "disabled" : "")}</div>
 <div class="panel pad band"><div class="flex spread"><b>${n.page ? ext(n.page, "打开 Notion 选题页") : "连接你的 Notion 页面"}</b>${btn("config", "同步设置", "settings-2", "ghost")}</div><p>${n.last ? `${date(n.last)} 同步 · ${list.length} 条灵感 · ${ready.length} 条可写稿` : "选择存放产品和链接的清单页，首次同步会优先拆解 AI 生活类条目。"}</p>
 <p>写稿默认使用「${esc(selectedStyle()?.name || "日常发现")}」 · 笔记中的产品信息需实测核对</p>
 ${n.progress ? `<p class="syncProgress">${esc(n.progress)}</p>` : ""}${n.error ? `<p class="warn">${esc(n.error)}</p>` : ""}</div>
 ${ready.length ? `<div class="heading bar"><h2>可以开拍的选题</h2></div><div class="ideaGrid">${ready.map(ideaCard).join("")}</div>` : ""}
 ${other.length ? `<details class="more" ${ready.length ? "" : "open"}><summary>其他灵感 · ${other.length} 条</summary><div class="ideaGrid">${other.map(ideaCard).join("")}</div></details>` : ""}`;
}
function syncDialog() {
  popup(
    head("同步 Notion 灵感") +
      input(
        "page",
        "选题清单页面链接",
        db.notion.page,
        "https://www.notion.so/…",
      ) +
      `<p>通过本机 Codex 只读访问这张页面。支持待办、链接、书签和单行笔记。会忽略已勾选项目，每次最多处理 12 条，优先拆解「工具」组和标注「AI让生活更美好｜产品名」的条目。后续新增、修改的普通笔记也会拆题。同步使用当前账号额度，不回写 Notion。</p><label class="pick"><input type="checkbox" id="syncOpen" ${db.notion.auto ? "checked" : ""}> 打开拾趣时自动同步（每 6 小时最多一次）</label>` +
      footer("runSync", "保存并同步"),
  );
}
async function syncNow(data) {
  if (!data.onOpen) close();
  if (db.notion.progress) return;
  db.notion.progress = "正在读取，请稍候";
  if (page === "ideas") render();
  const poll = setTimeout(() => refresh(false).catch(fail), 2000);
  try {
    await api("sync", data);
    toast("选题已更新");
  } finally {
    clearTimeout(poll);
    await refresh(page === "ideas");
  }
}
function editScript(d) {
  editDraft = d;
  popup(
    head(d.id ? "编辑拍摄稿" : "确认这期怎么拍") +
      `<p>${esc(d.style?.name || "日常发现")} ${esc(d.styleUse || "")}</p>` +
      info("这条值得拍吗", d.pitch) +
      info("参考片怎么用", d.referenceUse) +
      input(
        "promise",
        "观众看完能做什么？",
        d.promise,
        "一句话说清产品用途",
        2,
      ) +
      input(
        "payoff",
        "哪一秒让观众恍然大悟？",
        d.payoff,
        "写出具体动作和肉眼可见的变化",
        2,
      ) +
      `<label class="field">关键揭晓 · 此镜自动隐藏真人并关闭自动放大<select name="reveal">${optionsOf([["-1", "暂不指定"], ...d.shots.map((s, i) => [String(i), `镜头 ${i + 1} · ${s.purpose}`])], String(d.reveal ?? -1))}</select></label>` +
      input("name", "发布标题", d.name) +
      input("alternatives", "备选标题", d.alternatives, "", 2) +
      input(
        "cover",
        "封面短句 · 建议 12 字内，最多显示 22 字",
        d.cover || d.name,
      ) +
      `<div class="flex">${["A", "B"].map((a) => (d["opening" + a] ? btn("switch:" + a, "用开场 " + a, "", "soft") : "")).join("")}</div>${info("A", d.openingA)}${info("B", d.openingB)}${info("B 的首帧", d.hookVisualB)}` +
      d.shots
        .map(
          (s, i) =>
            `<div class="line"><h3>镜头 ${i + 1} ${esc(s.purpose)}</h3><label class="field">出镜方式<select name="layout${i}">${optionsOf(Object.entries(layouts), layoutOf(d, i))}</select></label>${input("direction" + i, "我的视线、动作和停顿", s.direction)}${input("delay" + i, "本镜开口前留白（秒）", s.delay || 0)}${input("sec" + i, "时长（秒）", Math.round((s.end - s.start) * 100) / 100)}${input("voice" + i, "口播与字幕", s.voice, "", 2)}${input("visual" + i, "要录的画面", s.visual, "", 2)}${input("sound" + i, "剪辑与声音提示", s.sound)}</div>`,
        )
        .join("") +
      input("checklist", "录屏与核实清单", d.checklist, "", 3) +
      input("copy", "发布正文", d.copy, "", 4) +
      input("tags", "话题", d.tags) +
      info("查证记录", d.source) +
      input(
        "preference",
        "以后写稿时还要记住什么？",
        db.preference || "",
        "例如，开场先放实拍，别用夸张形容词。",
        2,
      ) +
      `<label class="pick"><input type="checkbox" id="remember"> 保存这段偏好，用于今后的选题和写稿</label>` +
      `<div class="flex end sticky">${btn("close", "取消")}${btn("keep", "保存稿件", "save")}${btn("keep:make", "保存并去制作", "arrow-right", "primary reverse")}</div>`,
  );
}
async function keepScript(make) {
  const x = values("dialog"),
    d = { ...editDraft };
  if (!x.name) throw Error("请填写标题");
  for (const k of [
    "name",
    "cover",
    "alternatives",
    "checklist",
    "copy",
    "tags",
  ])
    d[k] = x[k];
  d.promise = x.promise;
  d.payoff = x.payoff;
  d.reveal = Number(x.reveal);
  let total = 0;
  d.shots = d.shots.map((s, i) => {
    const start = total,
      sec = Number(x["sec" + i]);
    if (!(sec >= 0.5 && sec <= 180))
      throw Error("请填写有效秒数，每镜至少 0.5 秒");
    if (i === d.reveal && sec < 2)
      throw Error("给关键结果至少 2 秒，让观众看清变化。");
    if (!(Number(x["delay" + i]) >= 0 && Number(x["delay" + i]) < sec))
      throw Error("镜头 " + (i + 1) + " 的开口时间超出镜头长度");
    total += sec;
    return {
      ...s,
      start,
      end: total,
      layout: d.reveal === i ? "screen" : x["layout" + i],
      direction: x["direction" + i],
      delay: Number(x["delay" + i]),
      voice: x["voice" + i],
      visual: x["visual" + i],
      sound: x["sound" + i],
    };
  });
  if (total > 180) throw Error("成片最长 180 秒");
  if (
    d.setup &&
    d.shots.some(
      (shot, i) =>
        shot.start !== editDraft.shots[i].start ||
        shot.end !== editDraft.shots[i].end,
    )
  )
    d.setup = { ...d.setup, rows: null };
  const result = await api(d.id ? "saveEdit" : "drafts", {
    id: d.id,
    value: d,
    ...($("#remember").checked ? { preference: x.preference } : {}),
  });
  close();
  await refresh(false);
  go(make ? "make" : "drafts", result.id);
}
const optionsOf = (arr, key) =>
  arr
    .map(
      ([value, title]) =>
        `<option value="${esc(value)}" ${value === key ? "selected" : ""}>${esc(title)}</option>`,
    )
    .join("");
const assetOptions = (kind) =>
  db.assets
    .filter((a) => a.kind === kind)
    .map((a) => [a.id, a.name + " · " + tm(a.duration)]);
function recording(d) {
  return `<div class="shooting">${info("这一期要让人看懂", d.promise)}
 ${info("关键揭晓" + (d.shots[d.reveal] ? " · " + d.shots[d.reveal].start.toFixed(1) + " 秒" : ""), d.payoff)}
 <div class="flex spread"><h3>我的出镜时间表</h3>${btn("shootingPlan:" + d.id, "下载提词单", "download", "ghost")}</div>
 ${d.shots
   .map(
     (
       s,
       i,
     ) => `<div class="beat"><small>${+s.start.toFixed(2)}–${+s.end.toFixed(2)}s</small><div><b class="tag">${layouts[layoutOf(d, i)]}${d.reveal === i ? " · 揭晓" : ""}</b>
 <div>${s.delay ? `<small>等 ${Number(s.delay)} 秒 </small>` : ""}${esc(s.voice || "留白")}</div>
 <p>${esc(s.direction || s.visual)}</p></div></div>`,
   )
   .join("")}</div>`;
}
function currentArt(d) {
  const a = getArt(d.art);
  if (!a) return "";
  return (
    '<div class="fx-saved flex spread"><span>第 ' +
    (a.shot + 1) +
    " 镜 · " +
    (a.hf ? "Higgsfield 拍摄建议" : "广场动效") +
    " · <b>" +
    esc(a.name) +
    "</b> " +
    esc(a.hf?.tip || (["模板", "文字"].includes(a.kind) ? a.title : "")) +
    "</span>" +
    btn("clearArt:" + d.id, "移除", "trash-2", "ghost") +
    "</div>"
  );
}
function production() {
  const d = db.drafts.find((t) => t.id === id) || db.drafts[0],
    setup = d?.setup || {},
    clips =
      setup.clips || (d?.hostDemo ? ["drawing"] : d?.demo ? ["demo"] : []);
  const video = assetOptions("video").filter(([v]) =>
    v === "drawing" ? d?.hostDemo : v !== "demo" || (d?.demo && !d?.hostDemo),
  );
  return `<div class="heading"><div><h1>录屏制片</h1><p>按分镜剪录屏，配上声音和字幕，导出竖版视频。</p></div><div class="flex">${btn("hostDemo", "试做真人样片", "play", "primary")}${btn("practice", "纯录屏示例", "film", "ghost")}</div></div>
 ${
   d
     ? `<div class="panel pad band">
 <label class="field">01 选择拍摄稿<select id="draftChoice">${optionsOf(
   db.drafts.map((t) => [t.id, t.name]),
   d.id,
 )}</select></label>
 <div class="flex">${btn("nav:quick:" + d.id, "小煤球制片", "sparkles", "soft")}${btn("change:" + d.id, "编辑稿件", "pen-line")}${btn("speech:" + d.id, "复制口播", "copy")}${btn("sub:" + d.id, "下载字幕", "download")}</div>
 <div class="fx-saved flex spread"><span><b>本稿动效</b>&ensp;${esc(summary(d.motion))}</span><div class="flex">${btn("nav:motion:" + d.id, "选动效", "wand-sparkles", "soft")}${btn("nav:materials:" + d.id, "动效广场", "film")}</div></div>
 ${currentArt(d)}${recording(d)}<details><summary>录屏清单 · ${d.shots.length} 镜</summary>${d.shots.map((s, i) => info(i + 1 + " · " + s.purpose, s.visual)).join("")}${info("检查", d.checklist)}</details>
 </div>
 <div class="panel pad band"><h3>02 添加自己的素材</h3><p>每份不超过 1 GB、10 分钟。参考视频不会加入制作。请仅使用自己有权使用的素材。</p>
 <div class="flex addFiles">${[
   ["video", "上传录屏"],
   ...(hasHost(d) ? [["host", "上传真人视频"]] : []),
   ["voice", "上传口播"],
   ["music", "上传音乐"],
 ]
   .map(
     ([kind, label]) =>
       `<label>${icon("upload")} ${label}<input type="file" hidden data-kind="${kind}" accept="${["video", "host"].includes(kind) ? "video/*,.mkv" : "audio/*,.m4a"}" ${kind === "video" ? "multiple" : ""}></label>`,
   )
   .join("")}</div>
 ${
   hasHost(d)
     ? `<div class="presenter"><b>真人视频 · 录一条完整的竖屏口播</b><p>全程对准脸部中心，录够 ${+d.shots.at(-1).end.toFixed(2)} 秒。按上方时间表调整表情和手势，选真人原声保持口型同步。无素材时只生成占位样片。</p>
 <label class="field">出镜素材<select id="host">${optionsOf([["", "先留出位置 · 导出走位样片"], ...assetOptions("host")], setup.host || "")}</select></label>
 <label>从第 <input id="hostStart" type="number" min="0" step="0.1" value="${Number(setup.hostStart || 0)}"> 秒开始取用真人视频</label></div>`
     : ""
 }
 <div id="clipList">${video.map(([v, label]) => `<label class="pick"><input type="checkbox" value="${v}" ${clips.includes(v) ? "checked" : ""}>${esc(label)}</label>`).join("") || "<p>可用一条长录屏，或按分镜顺序上传多段。</p>"}</div>
 <div class="ideaGrid"><label class="field">声音<select id="voice">${optionsOf([["silent", "仅字幕"], ...(hasHost(d) ? [["host", "真人视频原声 · 全程保留"]] : []), ["original", "录屏原声"], ["say", "Mac 中文试读 · 婷婷"], ...assetOptions("voice")], setup.voice || (d.demo && !d.hostDemo ? "original" : "silent"))}</select></label>
 <label class="field">背景音乐<select id="music">${optionsOf([["none", "无配乐"], ["builtin", "拾趣 · 轻快拨弦（原创）"], ...assetOptions("music")], setup.music || (d.demo ? "builtin" : "none"))}</select></label></div>
 <label><input id="pop" type="checkbox" ${setup.pop ? "checked" : ""}> 切镜时加入轻提示音</label>
 <p>整条口播会按总时长等比调整分镜。Mac 试读会逐镜生成，适合预演。</p>
 <div class="end">${btn("plan", "自动匹配录屏", "wand-sparkles", "primary")}</div></div>
 <div id="mapping">${setup.rows ? mapping(setup.rows, d) : ""}</div>`
     : `<div class="panel pad band">${empty("还没有拍摄稿", "从 Notion 选题或产品库写一期，也可试做真人样片，看看你什么时候出镜。")}<div class="flex">${btn("nav:ideas", "去选题", "lightbulb", "primary")}${btn("draft", "直接写稿", "plus")}</div></div>`
 }
 <div id="renders">${outputs()}</div>`;
}
function mapping(rows, d) {
  return `<div class="panel pad band"><h3>03 检查剪辑点</h3><p>已按顺序和画面变化选取片段。可调整录屏、起点和截取秒数，短于镜头会停在尾帧。</p>
 ${rows
   .map(
     (
       r,
       i,
     ) => `<div class="line segment"><b>${i + 1} ${esc(d.shots[i].visual)}</b><p>${esc(d.shots[i].voice)}</p>
 <p>${layouts[layoutOf(d, i)]}${i === d.reveal ? " · 关键结果，确认画面连续且有证据" : ""}</p><label class="field">录屏<select class="mapped">${optionsOf(
   assetOptions("video").filter(([v]) =>
     v === "drawing" ? d.hostDemo : v !== "demo" || (d.demo && !d.hostDemo),
   ),
   r.clip,
 )}</select></label>
 <div class="flex"><label>起点 <input type="number" min="0" step=".1" class="offset" value="${r.offset}"></label><label>截取 <input type="number" min=".04" step=".1" class="length" value="${r.length}"></label><label><input type="checkbox" class="zoom" ${i === d.reveal ? "disabled" : r.zoom ? "checked" : ""}> 放大动作</label>${btn("peek:" + i, "看片段", "play", "ghost")}</div></div>`,
   )
   .join("")}
 <div class="flex spread"><p>720 × 1280 · 24 fps · Huashu Motion</p>${btn("render", hasHost(d) && !d.setup?.host ? "合成走位样片" : "合成并打包", "clapperboard", "primary")}</div></div>`;
}
function outputs(draftId) {
  return `<div class="heading bar"><h2>成片与发布包</h2></div>${
    db.renders
      .filter((r) => !draftId || r.draft === draftId)
      .map((r) => {
        const path = "/output/" + r.id + "/";
        return `<article class="panel pad band"><div class="flex spread"><h3>${r.guide ? "走位样片 · 待换真人　" : ""}${esc(r.name)}</h3><small>${date(r.created)}</small></div><p class="${r.status === "failed" ? "warn" : ""}">${esc(r.progress)}</p>
 ${
   r.status === "ready"
     ? `<div class="flex result"><video controls playsinline preload="metadata" poster="${path}cover.jpg" src="${path}film.mp4"></video><div class="downloads">${[
         ["kit.zip", "下载完整发布包"],
         ["film.mp4", "视频 MP4"],
         ["cover.jpg", "封面 JPG"],
         ["captions.srt", "字幕 SRT"],
         ["post.txt", "发布文案"],
         ["treatment.md", "拍摄清单"],
       ]
         .map(
           ([f, t]) =>
             `<a href="${path + f}" download>${icon("download")} ${t}</a>`,
         )
         .join("")}</div></div>`
     : r.status === "failed"
       ? btn("remake:" + r.draft, "返回调整", "refresh-cw")
       : ""
 }</article>`;
      })
      .join("") ||
    empty("成片会保存在这里", "合成时可以切换页面，保留本机服务运行。")
  }`;
}

const choices = () => ({
  id: $("#draftChoice").value,
  clips: $$("#clipList input:checked").map((t) => t.value),
  music: $("#music").value,
  voice: $("#voice").value,
  host: $("#host")?.value || "",
  hostStart: Number($("#hostStart")?.value || 0),
  guide: !!$("#host") && !$("#host").value,
  pop: $("#pop").checked,
});
async function flowAction(a, k) {
  const idea = db.ideas.find((i) => i.key === k),
    d = db.drafts.find((x) => x.id === k);
  if (a === "pin") {
    await api("pin", { id: k });
    await refresh();
    toast("以后的新稿会默认使用这套规则");
    return;
  }
  if (a === "config" || (a === "sync" && !db.notion.page)) return syncDialog();
  if (a === "runSync")
    return syncNow({ ...values("dialog"), auto: $("#syncOpen").checked });
  if (a === "sync") return syncNow({});
  if (a === "onOpen") return syncNow({ onOpen: true });
  if (a === "expand") return syncNow({ keys: [k] });
  if (a === "fromIdea") {
    const t = idea.topic;
    return draftEditor({
      name: t.product,
      site: idea.links.at(-1),
      sourceKey: k,
      note: `选题 ${t.title}\n开场方向 ${t.hook}\n演示 ${t.visual}\n要核实 ${t.check}\nNotion 笔记（未实测） ${idea.body}`,
    });
  }
  if (a === "shootingPlan") {
    const r = await api("shootingPlan", { id: k });
    file(d.name + " · 真人提词单", r.text);
    return;
  }
  if (a === "practice" || a === "hostDemo") {
    const r = await api(a, {});
    await refresh(false);
    go("make", r.id);
    return;
  }
  if (a === "clearArt") {
    await api("art", { id: k, art: null });
    d.art = null;
    document
      .querySelector('[data-a="clearArt:' + k + '"]')
      ?.closest(".fx-saved")
      ?.remove();
    return toast("已移除");
  }
  if (a === "change") return editScript(d);
  if (a === "remake" || a === "make") return go("make", k);
  if (a === "switch") {
    $('[name="voice0"]').value = editDraft["opening" + k];
    const visual = editDraft["hookVisual" + k];
    if (visual) $('[name="visual0"]').value = visual;
    toast(visual ? "已替换首镜口播和画面" : "已替换首镜口播");
    return;
  }
  if (a === "keep") return keepScript(k === "make");
  if (a === "speech") {
    await navigator.clipboard.writeText(d.shots.map((s) => s.voice).join("\n"));
    toast("已复制口播稿");
    return;
  }
  if (a === "sub") {
    const r = await api("subtitle", { id: k });
    file(d.name, r.text, ".srt");
    return;
  }
  if (a === "plan") {
    const x = choices();
    if (!x.clips.length) throw Error("请先选择录屏");
    toast("正在寻找动作较集中的片段…");
    const setup = await api("plan", x);
    const draft = db.drafts.find((t) => t.id === x.id);
    draft.setup = setup;
    if ($("#draftChoice")?.value === x.id) {
      $("#mapping").innerHTML = mapping(setup.rows, draft);
      $("#mapping").scrollIntoView({ block: "start" });
    }
    return;
  }
  if (a === "peek") {
    const row = $$(".segment")[+k],
      start = +row.querySelector(".offset").value;
    popup(
      head("预览原始片段") +
        `<video class="peek" controls playsinline src="/asset/${row.querySelector("select").value}#t=${start},${start + Number(row.querySelector(".length").value)}"></video>`,
    );
    return;
  }
  if (a === "render") {
    const x = choices(),
      draft = db.drafts.find((t) => t.id === x.id);
    x.rows = $$(".segment").map((el, i) => {
      const r = draft.setup.rows[i],
        clip = el.querySelector("select").value;
      return {
        ...r,
        clip,
        x: clip === r.clip ? r.x : 0.5,
        y: clip === r.clip ? r.y : 0.5,
        offset: +el.querySelector(".offset").value,
        length: +el.querySelector(".length").value,
        zoom: el.querySelector(".zoom").checked,
      };
    });
    await api("render", x);
    await refresh();
    $("#renders")?.scrollIntoView({ block: "start" });
    return;
  }
}
document.addEventListener("change", async (e) => {
  const el = e.target;
  if (el.id === "host") {
    const actor = db.assets.find((v) => v.id === el.value);
    $("#voice").value = actor?.audio ? "host" : "silent";
    const button = $('[data-a="render"]');
    if (button) button.textContent = actor ? "合成并打包" : "合成走位样片";
  }
  if (el.id === "draftChoice") return go("make", el.value);
  if (el.closest("#clipList")) $("#mapping").innerHTML = "";
  if (el.matches("select.mapped")) {
    const row = el.closest(".segment");
    row.querySelector(".offset").value = 0;
    row.querySelector(".length").value = Math.min(
      db.assets.find((a) => a.id === el.value).duration,
      +row.querySelector(".length").value,
    ).toFixed(3);
  }
  if (!el.dataset.kind) return;
  const kind = el.dataset.kind,
    x = choices(),
    results = [];
  el.disabled = true;
  try {
    for (const f of el.files) {
      toast("正在导入 " + f.name);
      const result = await api(
        "asset?kind=" + kind + "&name=" + encodeURIComponent(f.name),
        f,
      );
      results.push(result.id);
    }
  } catch (error) {
    fail(error);
  } finally {
    el.disabled = false;
    await refresh(false).catch(fail);
    if ($("#draftChoice")?.value === x.id && results.length) {
      if (kind === "video") {
        x.clips = [...x.clips.filter((c) => c !== "demo"), ...results];
      } else x[kind] = results[0];
      if (kind === "host") {
        x.voice = db.assets.find((v) => v.id === x.host)?.audio
          ? "host"
          : "silent";
        x.hostStart = 0;
        x.guide = false;
      }
      const draft = db.drafts.find((t) => t.id === x.id);
      draft.setup = {
        ...draft.setup,
        ...x,
        ...(kind === "video" ? { rows: null } : {}),
      };
      render();
    }
  }
});
function networkNotice() {
  $("#offline").hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => refresh(false).catch(fail), 3500);
}
function restoreConnection() {
  const notice = $("#offline");
  if (notice.hidden) return;
  notice.hidden = true;
  clearTimeout(timer);
  if (!main.innerHTML) render();
  toast("本机已重新连接，可以继续操作");
}
function heartbeat() {
  return fetch("/health", { signal: AbortSignal.timeout(5000) })
    .then((r) => {
      if (!r.ok) throw Error();
      if (!$("#offline").hidden) return refresh(false);
    })
    .catch(networkNotice);
}
setInterval(heartbeat, 12000);
