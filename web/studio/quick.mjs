import { recorder } from "./record.mjs";
import {
  builtins,
  styleFor,
  reaction,
  revealOf,
  castFor,
  coalTimeline,
  coalFrame,
} from "./coal.mjs";
import { packs } from "./motion.mjs";
import { pickCoal } from "./coal-picker.mjs";

const button = (id, label, style = "") =>
  `<button type="button" data-q="${id}" class="${style}">${label}</button>`;
const options = (items, v, esc) =>
  items
    .map(
      (a) =>
        `<option value="${esc(a.id)}" ${a.id === v ? "selected" : ""}>${esc(a.name)}</option>`,
    )
    .join("");
const shows = (db) => [...db.shows, ...builtins];
const current = (db, id) => db.drafts.find((d) => d.id === id) || db.drafts[0];
const f = (t) => Number(t.toFixed(1));
const checked = (v) => (v ? "checked" : "");
const safeLink = (url, name, esc) =>
  /^https?:\/\//i.test(url)
    ? `<a target="_blank" rel="noopener noreferrer" href="${esc(url)}">${esc(name)} ↗</a>`
    : "";
const tag = (n, t) => `<h2><span class="qn">${n}</span>${t}</h2>`;
const modes = [
  { id: "none", name: "保留原声" },
  { id: "builtin", name: "原声 + 内置轻节拍" },
];
function script(db, d, esc) {
  const proof = revealOf(d);
  return `<div class="qbody">
 <div class="panel pad qscript">
 <div class="flex spread">${tag("02", "我的拍摄稿")}<select aria-label="切换拍摄稿" id="qdraft">${options(db.drafts, d.id, esc)}</select></div>
 <div class="flex qtags"><span class="tag">${esc(d.show?.name || "已有拍摄稿")}</span>${d.postOrigin ? `<small>${esc(d.postOrigin)} · ${d.generation === "ai" ? "AI 编排" : "本地规则稿，请核对"}</small>` : ""}${safeLink(d.source, "原帖", esc)}${safeLink(d.product?.site, d.product.name || "产品入口", esc)}</div>
 <p>${esc(d.postSummary || d.promise || d.pitch)}</p>
 <div class="flex qtools">${button("read", "打开提词器", "primary")}${button("copy", "复制口播")}${button("save", "保存修改")}${button("reuse", "存为我的模板", "soft")}</div>
 ${d.shots
   .map(
     (s, i) => `<div class="qline">
 <div><label for="qv${i}"><small>${f(s.start)}–${f(s.end)}s</small><b>${esc(s.purpose || "镜头 " + (i + 1))}</b></label>
 <textarea id="qv${i}" rows="2" maxlength="500">${esc(s.voice)}</textarea>
 <p>${esc([...new Set([s.visual, s.direction].filter(Boolean))].join(" "))}</p><small id="tip${i}"></small></div>
 ${proof === i ? `<div class="qproof">关键揭晓<br><small>小煤球退场</small></div>` : button("pick-" + i, `<canvas width="180" height="180"></canvas><span></span>`, "qpose")}</div>`,
   )
   .join("")}
 <div class="flex spread qfoot">${button("save", "保存口播与动作", "primary")}${button("advanced", "加入录屏 / 分屏制作 →", "ghost")}</div>
 </div>
 <div class="panel pad qrecord">
 ${tag("03", "录好就能合成")}
 <p>竖屏录一条带声音的视频。尽量居中，给两侧的小煤球和底部字幕留白。</p>
 ${button("read", "边看提词边录制", "soft")}
 <label class="qfile">＋ 选择我的口播视频<input type="file" id="qfile" accept="video/*,.mov,.mp4,.m4v,.webm"><small id="qfilename">2–180 秒 · 1 GB 以内</small></label>
 <select aria-label="复用已导入口播" id="qhost">${options([{ id: "", name: "或选择已导入的口播" }, ...db.assets.filter((a) => a.kind === "host" && a.audio)], d.talkHost || "", esc)}</select>
 <div id="qstage" hidden><video controls playsinline preload="metadata"></video><canvas width="480" height="480"></canvas></div>
 <a id="qtake" hidden download>保存口播原片</a><small id="qpreview" hidden>预演按视频长度估时，合成时优先对齐原声。</small>
 <select aria-label="合成音轨" id="qmusic">${options(modes, d.talkMusic || d.show?.music, esc)}</select>
 ${button("film", "合成竖屏视频", "primary")}
 <p id="qstatus" role="status"></p>
 <small>本机转写、字幕、运镜与小煤球动效，输出 MP4、封面、文案和字幕。仅使用这一条视频，不会自动发布。</small>
 </div>
 </div>`;
}
export function quickPage(db, id, esc, outputs) {
  const d = current(db, id);
  const prior = [
    ...db.jobs
      .filter((j) => j.result)
      .map((j) => ({ id: "job-" + j.id, name: "视频 · " + j.title })),
    ...db.ideas
      .filter((i) => !i.archived)
      .map((i) => ({
        id: "idea-" + i.key,
        name: "Notion · " + (i.product || i.body).slice(0, 55),
      })),
  ];
  const selected = prior.some((t) => t.id === id);
  const last = (key) => esc(sessionStorage.getItem(key) || "");
  const local = db.writingLimited || localStorage.getItem("qLocal") === "1";
  return `<div class="quick">
 <div class="heading"><div><h1>小煤球制片</h1><p>贴一条链接，照着稿子录一遍，让小煤球和你一起讲。</p></div>${button("template", "管理我的模板")}</div>
 <div class="qbanner"><div>
 ${tag("01", "今天想分享什么？")}
 <div class="qbox">
 <select id="qref" aria-label="从已有素材生成" ${prior.length ? "" : "hidden"}>${options([{ id: "", name: "新链接 / 选已有拆解或 Notion 灵感" }, ...prior], id, esc)}</select>
 <div id="qraw" ${selected ? "hidden" : ""}><textarea aria-label="帖子链接或分享文案" id="qtext" rows="2" placeholder="粘贴小红书、抖音、B 站等帖子链接，或直接放正文…">${last("qtext") || last("pending")}</textarea>
 <details id="qextra" ${last("qcontent") ? "open" : ""}><summary>补充原帖正文或口播</summary>
 <textarea aria-label="补充原帖正文" id="qcontent" rows="4" placeholder="遇到登录限制时粘贴在这里，优先以这里的文字写稿。">${last("qcontent")}</textarea></details>
 <label class="qvideo"><input id="qvideo" type="checkbox"> 视频帖优先拆口播和画面 <small>仅限有权使用的公开视频</small></label></div>
 <p id="qchosen" ${selected ? "" : "hidden"}>使用这条已有资料写稿。只引用文字线索，保留来源。</p>
 <div class="flex spread qsubmit"><div class="flex"><select id="qshow" aria-label="选择视频模板"></select>${button("pin", "设为默认", "ghost")}</div>${button("write", "拆解并生成脚本 →", "primary")}</div></div>
 <div class="flex spread qnote"><span id="qhint"></span><label><input type="checkbox" id="qlocal" ${checked(local)} ${db.writingLimited ? "disabled" : ""}>${db.writingLimited ? "额度受限，已停用 AI" : "仅本地规则写稿"}</label></div>
 <small id="qcost">${local ? "不调用 AI，按原文与所选时长编排初稿。" : "生成脚本会使用当前 Codex 额度，视频合成在本机完成。"}</small>
 <p id="qprogress" role="status"></p></div>
 <div class="qactor"><canvas width="460" height="460" aria-label="小煤球试演"></canvas>${button("library", "45 个动作  ↗")}</div>
 </div>
 ${d?.shots?.length ? script(db, d, esc) : `<div class="panel pad qempty">${tag("02", "照着提词器录口播")}<p>生成脚本后，在每一镜里挑动作，保存为你的专属模板。</p>${tag("03", "导入口播，自动合成")}<p>上传一条真人视频，自动加字幕、动效，打包成片与发布文案。</p></div>`}
 <div id="renders">${db.renders.some((r) => r.draft === d?.id) ? outputs(d.id) : ""}</div>
 <dialog id="qeditor" aria-label="编辑视频模板"></dialog><dialog id="qreader" aria-label="口播提词器"><div class="flex spread"><span id="qtime"></span><button id="qenable">开启摄像头和麦克风</button><button id="qcapture" hidden>开始录制</button>${button("closeRead", "退出")}</div><p id="qmessage" role="status"></p><div class="qtwin"><canvas id="qcamera" width="720" height="1280" hidden></canvas><div class="qpaper"><small></small><h2></h2><p></p><canvas width="500" height="500"></canvas></div></div><input type="range" id="qscrub" step=".05" min="0" aria-label="口播进度"><div class="flex spread">${button("restart", "从头开始")}${button("play", "开始提词", "soft")}<select id="qrate" aria-label="提词速度"><option value=".75">0.75 倍速</option><option value="1" selected>正常语速</option><option value="1.25">1.25 倍速</option></select></div></dialog>
 </div>`;
}

function editor(db, s, d, reuse, esc) {
  const style = [
    { id: "", name: "跟随学习模式默认模板" },
    { id: "none", name: "仅用下面的风格" },
    ...db.templates,
  ];
  const pack = [
    { id: "", name: "沿用当前动效" },
    ...packs.map((p, i) => ({ id: String(i), name: p.name })),
  ];
  const own = db.shows.some((t) => t.id === s.id);
  return `<div class="pad"><div class="flex spread"><h2>${reuse ? "把这期存成模板" : "我的视频模板"}</h2>${button("closeEdit", "关闭", "ghost")}</div>
 <p>保存后下次贴链接直接套用。模板只记写法和动作，不保存本期正文或视频。</p>
 <div class="qfields">
 <label>模板名<input maxlength="50" name="name" value="${esc((reuse || !own ? "我的 · " : "") + s.name)}"></label>
 <label>目标秒数<input name="seconds" type="number" min="10" max="90" value="${s.seconds}"></label>
 <label>拍法<select name="layout">${options(
   [
     { id: "solo", name: "单条真人口播" },
     { id: "mixed", name: "真人 + 产品演示" },
   ],
   s.layout,
   esc,
 )}</select></label>
 <label>参考风格<select name="styleId">${options(style, s.styleId, esc)}</select></label>
 <label>标题与转场<select name="motion">${options(pack, "", esc)}</select></label>
 <label>音轨<select name="music">${options(modes, s.music, esc)}</select></label>
 ${[
   ["opening", "开场钩子"],
   ["voice", "说话习惯"],
   ["cuts", "分镜与节奏"],
   ["ending", "结尾互动"],
   ["sound", "声音提示"],
 ]
   .map(
     ([key, title]) =>
       `<label>${title}<textarea rows="2" maxlength="500" name="${key}">${esc(s[key])}</textarea></label>`,
   )
   .join("")}
 </div>
 <h3>小煤球出场</h3>
 ${(reuse && d) || s.pattern?.length ? `<label><input type="checkbox" id="qpattern" checked> 保留逐镜动作和气泡，按新镜头数适配</label>` : ""}
 <div class="qcast">${["开场", "中段", "收尾"].map((t, i) => `<div>${t}${button("cast-" + i, "")}</div>`).join("")}</div>
 <p class="warn" role="alert"></p><div class="flex qfoot">${own && !reuse ? button("overwrite", "更新并设为默认") : ""}${button("new", "另存并设为默认", "primary")}</div></div>`;
}

export function startQuick({
  db,
  id,
  api,
  go,
  refresh,
  read,
  outputs,
  esc,
  toast,
}) {
  const root = document.querySelector(".quick"),
    q = (s) => root.querySelector(s),
    act = (k) => q("[data-q='" + k + "']");
  const actor = globalThis.Coal;
  const d = current(db, id);
  const optionsList = q("#qshow");
  const chosen = () =>
    shows(read()).find((t) => t.id === optionsList.value) || builtins[0];
  const enabled = !!d?.shots?.length;
  const reactions = enabled
    ? (d.coal || castFor(d, d.show || builtins[0])).map(reaction)
    : [];
  const voice = (i) => q("#qv" + i).value.trim();
  const edits = () =>
    d.shots.map((s, i) => ({ voice: voice(i), coal: reactions[i] }));
  const stage = q("#qstage video");
  const editorEl = q("#qeditor"),
    reader = q("#qreader");
  let editing,
    cast,
    reuse,
    events = [],
    preview = [],
    url,
    picker,
    stopped = false,
    timer,
    raf,
    last = 0,
    running = false,
    t = 0,
    previous,
    busy = false,
    dirty = false;
  const changeShow = () => {
    const s = chosen(),
      style = styleFor(read(), s);
    act("pin").hidden = s.id === (read().showId || builtins[0].id);
    q("#qhint").textContent =
      (s.layout === "mixed" ? "真人 + 产品演示" : "单条真人口播") +
      " · " +
      s.seconds +
      " 秒" +
      (style && !q("#qlocal").checked
        ? " · 参考风格「" + style.name + "」"
        : "");
  };
  function listShows(key) {
    optionsList.innerHTML = options(
      shows(read()).map((s) => ({
        ...s,
        name: s.name + " · " + s.seconds + "s",
      })),
      key || read().showId || builtins[0].id,
      esc,
    );
    changeShow();
  }
  listShows();
  optionsList.onchange = changeShow;
  q("#qref").onchange = (e) => {
    q("#qraw").hidden = !!e.target.value;
    q("#qchosen").hidden = !e.target.value;
  };
  for (const k of ["qtext", "qcontent"])
    q("#" + k).oninput = (e) => sessionStorage.setItem(k, e.target.value);
  q("#qlocal").onchange = (e) => {
    changeShow();
    localStorage.setItem("qLocal", e.target.checked ? "1" : "0");
    q("#qcost").textContent = e.target.checked
      ? "不调用 AI，按原文与所选时长编排初稿。"
      : "生成脚本会使用当前 Codex 额度，视频合成在本机完成。";
  };
  function pose(i) {
    const b = act("pick-" + i);
    if (!b) return;
    const r = reactions[i] || reaction(-1),
      cue = actor.cues[r.action],
      canvas = b.querySelector("canvas");
    canvas.hidden = !cue;
    if (cue) actor.draw(canvas, r.action, cue[3], r);
    b.querySelector("span").textContent = cue
      ? (r.side === "left" ? "左 · " : "右 · ") + cue[1]
      : "＋ 选动作";
    q("#tip" + i).textContent = cue?.[8] ? "配合动作 · " + cue[8] : "";
  }
  function previewTimes() {
    if (!enabled) return;
    events = coalTimeline({ ...d, coal: reactions });
    const ratio =
      (Number.isFinite(stage.duration) ? stage.duration : take?.seconds) /
      d.shots.at(-1).end;
    if (!Number.isFinite(ratio)) return;
    preview = coalTimeline(
      { ...d, coal: reactions },
      d.shots.map((s) => ({
        ...s,
        start: s.start * ratio,
        end: s.end * ratio,
      })),
    );
    paintStage();
  }
  function paintStage() {
    coalFrame(q("#qstage canvas"), preview, stage.currentTime);
  }
  let take = null;
  function setFile() {
    if (url) URL.revokeObjectURL(url);
    const file = take?.file || q("#qfile").files[0],
      asset = q("#qhost").value;
    url = file ? URL.createObjectURL(file) : null;
    const src = url || (asset ? "/asset/" + encodeURIComponent(asset) : "");
    q("#qfilename").textContent = file?.name || "2–180 秒 · 1 GB 以内";
    q("#qstage").hidden = q("#qpreview").hidden = !src;
    q("#qstatus").textContent = "";
    q("#qtake").hidden = !take;
    if (take) {
      q("#qtake").href = url;
      q("#qtake").download = file.name;
    }
    q("#qpreview").textContent = "预演按视频长度估时，合成时优先对齐原声。";
    if (src) stage.src = src;
    else stage.removeAttribute("src");
  }
  if (enabled) {
    d.shots.forEach((_, i) => {
      pose(i);
      q("#qv" + i).oninput = () => (dirty = true);
    });
    stage.onloadedmetadata = previewTimes;
    stage.onseeked = paintStage;
    stage.onerror = () =>
      (q("#qpreview").textContent = "浏览器无法预览此格式，可尝试本机合成。");
    q("#qfile").onchange = () => {
      take = null;
      q("#qhost").value = "";
      setFile();
    };
    q("#qhost").onchange = () => {
      take = null;
      q("#qfile").value = "";
      setFile();
    };
    q("#qmusic").onchange = () => (dirty = true);
    q("#qdraft").onchange = async (e) => {
      const next = e.target.value;
      try {
        if (dirty) await save();
        go("quick", next);
      } catch (err) {
        e.target.value = d.id;
        toast(err.message);
      }
    };
    setFile();
    previewTimes();
  }
  async function save() {
    await api("coal", { id: d.id, rows: edits(), music: q("#qmusic").value });
    dirty = false;
    await refresh(false);
  }
  function showEditor(fromDraft) {
    reuse = fromDraft;
    editing = structuredClone(fromDraft ? d.show || chosen() : chosen());
    if (reuse) {
      editing.music = q("#qmusic").value;
      editing.motion = d.motion || editing.motion;
      editing.seconds = Math.max(
        10,
        Math.min(90, Math.round(d.shots.at(-1).end)),
      );
      editing.pattern = reactions;
    }
    cast = editing.cast.map(reaction);
    editorEl.innerHTML = editor(read(), editing, d, reuse, esc);
    if (q("#qpattern")) q("#qpattern").onchange = updateCast;
    updateCast();
    editorEl.showModal();
  }
  function updateCast() {
    q(".qcast").hidden = !!q("#qpattern")?.checked;
    cast.forEach(
      (c, i) =>
        (act("cast-" + i).textContent = actor.cues[c.action]?.[1] || "不出场"),
    );
  }
  function select(target, i) {
    picker = pickCoal({
      title:
        target === "cast"
          ? ["开场", "中段", "收尾"][i]
          : "第 " + (i + 1) + " 镜",
      initial: target === "cast" ? cast[i] : reactions[i],
      onApply: (value) => {
        if (target === "cast") {
          cast[i] = reaction(value);
          updateCast();
        } else {
          reactions[i] = reaction(value);
          dirty = true;
          pose(i);
          previewTimes();
        }
      },
    });
  }
  function print() {
    const end = d.shots.at(-1).end;
    t = Math.min(end, t);
    if (t === end) running = false;
    const i = d.shots.findIndex((s) => s.end > t);
    const n = i === -1 ? d.shots.length - 1 : i;
    q("#qscrub").value = t;
    act("play").textContent = running ? "暂停" : "开始提词";
    q("#qtime").textContent = t.toFixed(1) + " / " + end + " 秒";
    q(".qpaper small").textContent =
      n + 1 + " · " + (d.shots[n].purpose || "口播");
    q(".qpaper h2").textContent = voice(n) || "（停顿）";
    q(".qpaper p").textContent =
      n + 1 < d.shots.length ? "下一句  " + (voice(n + 1) || "（停顿）") : "";
    coalFrame(q(".qpaper canvas"), events, t);
  }
  const disposeRecorder = recorder(reader, {
    begin() {
      t = 0;
      running = true;
      print();
    },
    done(file, seconds) {
      if (stopped) return;
      take = { file, seconds };
      q("#qfile").value = q("#qhost").value = "";
      setFile();
      reader.close();
      q("#qstatus").textContent =
        "已录好，原片暂存在此页。请先合成或保存原片，再离开。";
      q(".qrecord").scrollIntoView({ block: "nearest" });
    },
  });
  reader.onclose = () => (running = false);
  q("#qscrub").oninput = (e) => {
    t = Number(e.target.value);
    print();
  };
  reader.onkeydown = (e) => {
    if (e.code === "Space" && !e.repeat) {
      e.preventDefault();
      act("play").click();
    }
  };
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function tick(ms) {
    if (stopped) return;
    raf = requestAnimationFrame(tick);
    const delta = previous === undefined ? 0 : (ms - previous) / 1000;
    previous = ms;
    if (reader.open && running) {
      t += delta * Number(q("#qrate").value);
      print();
    }
    if (stage && !stage.paused) paintStage();
    if (ms - last < 50 || reader.open || picker?.open || editorEl.open) return;
    last = ms;
    const a = q(".qactor canvas");
    if (a.getBoundingClientRect().bottom < 0) return;
    const action = reduce ? 6 : [6, 37, 11][Math.floor(ms / 3400) % 3];
    actor.draw(
      a,
      action,
      reduce
        ? actor.cues[action][3]
        : ((ms % 3400) / 3400) * actor.cues[action][4],
      { speech: false },
    );
  }
  raf = requestAnimationFrame(tick);
  const progress = q("#qprogress");
  async function poll() {
    clearTimeout(timer);
    if (stopped) return;
    await refresh(false);
    if (stopped) return;
    const fresh = read(),
      job = fresh.writing;
    const active = job?.status === "active",
      rendering = fresh.renders.some((r) => r.status === "active");
    if (active || (job?.id && job.id === sessionStorage.getItem("qjob"))) {
      progress.textContent = job.progress;
      act("write").disabled = active;
      if (!active) {
        sessionStorage.removeItem("qjob");
        if (job.status === "ready") {
          if (!q("#qref").value)
            for (const k of ["qtext", "qcontent"]) sessionStorage.removeItem(k);
          if (sessionStorage.getItem("pending") === q("#qtext").value)
            sessionStorage.removeItem("pending");
          if (dirty) await save();
          go("quick", job.draft);
          document
            .querySelector(".qscript")
            ?.scrollIntoView({ block: "start" });
          return;
        }
        q("#qextra").open = true;
      }
    }
    if (fresh.renders.some((r) => r.draft === d?.id))
      q("#renders").innerHTML = outputs(d.id);
    if (enabled) act("film").disabled = rendering;
    if (active || rendering)
      timer = setTimeout(() => poll().catch((e) => toast(e.message)), 1600);
  }
  if (
    db.writing?.status === "active" ||
    sessionStorage.getItem("qjob") ||
    db.renders.some((r) => r.status === "active")
  )
    poll().catch((e) => toast(e.message));
  async function action(k) {
    if (k === "template" || k === "reuse") return showEditor(k === "reuse");
    if (k === "closeEdit") return editorEl.close();
    if (k === "library") {
      if (enabled) {
        const index = d.shots.findIndex((s, i) => i !== revealOf(d));
        if (index >= 0) return select("pick", index);
      }
      showEditor(false);
      if (q("#qpattern")) {
        q("#qpattern").checked = false;
        updateCast();
      }
      return select("cast", 0);
    }
    if (k.startsWith("cast-") || k.startsWith("pick-"))
      return select(k.split("-")[0], Number(k.split("-")[1]));
    if (k === "new" || k === "overwrite") {
      const v = Object.fromEntries(
        [...editorEl.querySelectorAll("[name]")].map((el) => [
          el.name,
          el.value.trim(),
        ]),
      );
      const value = {
        ...v,
        seconds: Number(v.seconds),
        cast,
        motion: v.motion === "" ? editing.motion : packs[Number(v.motion)],
        pattern: q("#qpattern")?.checked ? editing.pattern : undefined,
      };
      const res = await api("show", {
        id: k === "overwrite" ? editing.id : undefined,
        value,
      });
      await refresh(false);
      listShows(res.id);
      editorEl.close();
      return toast("模板已存为默认，下次生成脚本时使用");
    }
    if (k === "pin") {
      await api("pinShow", { id: chosen().id });
      await refresh(false);
      changeShow();
      return toast("已设为默认模板");
    }
    if (k === "write") {
      if (dirty) await save();
      const job = await api("fromPost", {
        showId: chosen().id,
        refId: q("#qref").value.startsWith("job-")
          ? q("#qref").value.slice(4)
          : "",
        ideaKey: q("#qref").value.startsWith("idea-")
          ? q("#qref").value.slice(5)
          : "",
        video: q("#qvideo").checked,
        text: q("#qref").value ? "" : q("#qtext").value,
        body: q("#qref").value ? "" : q("#qcontent").value,
        localOnly: q("#qlocal").checked,
      });
      sessionStorage.setItem("qjob", job.id);
      return poll();
    }
    if (k === "save") {
      await save();
      return toast("口播与动作已保存");
    }
    if (k === "copy") {
      await navigator.clipboard.writeText(
        edits()
          .map((row) => row.voice)
          .filter(Boolean)
          .join("\n"),
      );
      return toast("口播已复制");
    }
    if (k === "advanced") {
      await save();
      return go("make", d.id);
    }
    if (k === "read") {
      if (read().writing?.status === "active")
        return toast("请等新稿完成后再录制");
      stage?.pause();
      q("#qmessage").textContent =
        "可以只用提词器。开启设备后，点击开始录制才会录入画面和声音。";
      t = 0;
      running = false;
      q("#qscrub").max = d.shots.at(-1).end;
      print();
      return reader.showModal();
    }
    if (k === "closeRead") return reader.close();
    if (k === "play") {
      if (t >= d.shots.at(-1).end) t = 0;
      running = !running;
      return print();
    }
    if (k === "restart") {
      t = 0;
      return print();
    }
    if (k === "film") {
      let host = q("#qhost").value;
      const file = take?.file || q("#qfile").files[0];
      if (!host && !file) throw Error("请先选择一条带原声的口播视频");
      if (file?.size > 1024 ** 3) throw Error("请导入 1 GB 以内的口播视频");
      await save();
      if (file) {
        q("#qstatus").textContent = "正在导入口播到本机…";
        host = (
          await api(
            "asset?kind=host&name=" + encodeURIComponent(file.name),
            file,
          )
        ).id;
        q("#qhost").add(new Option(file.name, host, true, true));
        q("#qfile").value = "";
        take = null;
      }
      await api("talk", { id: d.id, host });
      q("#qstatus").textContent = "进度和下载见下方成片区。";
      await poll();
      q("#renders").scrollIntoView({ block: "start" });
    }
  }
  root.onclick = async (e) => {
    const btn = e.target.closest("button[data-q]");
    if (!btn || busy) return;
    const k = btn.dataset.q;
    busy = true;
    btn.disabled = true;
    try {
      await action(k);
    } catch (e) {
      const field = editorEl.open
        ? q("#qeditor .warn")
        : k === "film"
          ? q("#qstatus")
          : k === "write"
            ? progress
            : null;
      if (field) field.textContent = e.message;
      else toast(e.message);
    } finally {
      busy = false;
      btn.disabled =
        k === "write"
          ? read().writing?.status === "active"
          : k === "film"
            ? read().renders.some((r) => r.status === "active")
            : false;
    }
  };
  return () => {
    stopped = true;
    disposeRecorder();
    clearTimeout(timer);
    cancelAnimationFrame(raf);
    picker?.close();
    stage?.pause();
    if (url) URL.revokeObjectURL(url);
  };
}
