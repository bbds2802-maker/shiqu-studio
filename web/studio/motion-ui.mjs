import {
  catalog,
  slots,
  packs,
  normalizeMotion,
  summary,
  bindMotion,
  motionPlan,
  sources,
  openingText,
  hookStyle,
} from "./motion.mjs";
const groups = Object.keys(slots);
const label = (id) => catalog[id]?.name || "无动效";
const brand = (id) => sources[id.split(".")[0]];
const savedKey = "shiqu.fx.pins.v1";
const start = { hook: 0, caption: 1, cut: 2.05, end: 3.15 };
const span = 4.75;
const texts = {
  hook: "用开场问句抓住注意力",
  caption: "口播出现时带入每行字幕",
  cut: "只切产品画面，保留真人位置",
  end: "最后一镜有口播时，强调最后一句",
};
const safePins = () => {
  try {
    return new Set(JSON.parse(localStorage.getItem(savedKey) || "[]"));
  } catch {
    return new Set();
  }
};
const miniText = {
  hook: "看这里！",
  caption: "试试看",
  end: "到你了",
  cut: "✦",
};
export function motionPage(db, id, esc) {
  const d = db.drafts.find((t) => t.id === id) || db.drafts[0];
  return `<div id="fx" class="fx"><div class="heading">
 <div><h1>动效库</h1><p>${Object.keys(catalog).length} 款本地动效 · 选一套组合，或单独调整每个位置。</p></div>
 <select aria-label="使用拍摄稿" id="fxDraft">${db.drafts.map((t) => `<option value="${esc(t.id)}" ${t === d ? "selected" : ""}>${esc(t.name)}</option>`).join("") || "<option>半岛环线 · 示例</option>"}</select>
 </div>
 <div class="fx-grid">
 <section class="fx-screen panel">
 <div class="flex spread"><b>竖屏试映</b><small>9:16 · ${span} 秒</small></div>
 <div class="fx-window"><div class="fx-scene"></div></div>
 <div class="fx-controls"><button class="ghost" data-fx="play">暂停</button><input aria-label="预览进度" type="range" min="0" max="${span}" step=".01" value="0"><button class="ghost" data-fx="again">重播</button></div>
 <p class="fx-source"></p>
 </section>
 <div class="fx-work">
 <div class="fx-packs">${packs.map((p, i) => `<button data-fx="pack" data-id="${i}"><span class="fx-mark">${["↗", "◉", "✿"][i]}</span><span>${p.name}<small>${p.hint}</small></span></button>`).join("")}</div>
 <section class="panel fx-lib">
 <div class="fx-tabs"></div>
 <div class="flex spread fx-tools"><input type="search" placeholder="搜索动效或来源" aria-label="搜索动效或来源"><button data-fx="pins" aria-pressed="false">☆ 收藏</button>
 <label>节奏 <select aria-label="动效速度" id="fxTempo"><option value="0.8">舒缓 0.8×</option><option value="1">标准 1×</option><option value="1.25">明快 1.25×</option></select></label></div>
 <div class="fx-gallery"></div>
 <div class="flex spread fx-tips"><small></small><button class="ghost" data-fx="off">关闭此项</button></div>
 </section>
 <div class="fx-apply"><div class="fx-note" aria-live="polite"></div><button data-fx="reset">重置</button><button class="primary" data-fx="apply">${d ? "应用并去制作" : "先建示例稿"}</button></div>
 <p class="hint">关键揭晓镜头自动留白。效果仅在应用后保存到本稿，原始素材保持不变。</p><p class="hint">动效来源&ensp;<a href="https://animate.style/" target="_blank" rel="noreferrer">Animate.css ↗</a>&ensp;<a href="https://www.minimamente.com/project/magic/" target="_blank" rel="noreferrer">Magic CSS ↗</a>&ensp;<a href="https://github.com/Martz90/vivify" target="_blank" rel="noreferrer">Vivify ↗</a></p>
 </div></div></div>`;
}
export function startGallery({ db, id, go, api, refresh, fail, toast }) {
  const root = document.querySelector("#fx");
  if (!root) return () => {};
  const q = (s) => root.querySelector(s),
    all = (s) => Array.from(root.querySelectorAll(s));
  const draft = db.drafts.find((x) => x.id === id) || db.drafts[0];
  const d = draft || {
    openingA: "这是小红书？",
    shots: [{ voice: "这弯，能不撞吗？" }, { voice: "换你开，能过吗？" }],
  };
  const saved = normalizeMotion(d.motion);
  let current = d.motion ? { ...saved } : normalizeMotion(packs[0]),
    slot = "hook",
    pins = false;
  let time = 0,
    playing = !matchMedia("(prefers-reduced-motion: reduce)").matches,
    prev,
    raf,
    seek,
    thumbs = [];
  const favorites = safePins(),
    scene = q(".fx-scene"),
    track = q("[type=range]"),
    play = q("[data-fx=play]"),
    search = q("[type=search]");
  const videoId =
    d.setup?.clips?.[0] || (d.hostDemo ? "drawing" : d.demo ? "demo" : null);
  const video = db.assets.find((v) => v.id === videoId && v.kind === "video");
  scene.innerHTML = `<div class="fx-stage"><div class="fx-art"></div></div><div class="fx-title"></div><div class="fx-line"><span></span></div><div class="fx-line"><span></span></div>`;
  const art = q(".fx-art"),
    title = q(".fx-title"),
    lines = all(".fx-line");
  const movie = video ? document.createElement("video") : null;
  q(".fx-source").textContent = video
    ? "首段素材 · 动效示意"
    : "原创赛车背景 · 动效示意";
  if (movie) {
    movie.loop = true;
    movie.muted = true;
    movie.playsInline = true;
    movie.src = "/asset/" + encodeURIComponent(video.id);
    movie.onerror = () => {
      movie.remove();
      q(".fx-source").textContent = "素材无法预览，已用赛车背景示意";
    };
    art.append(movie);
  }
  title.textContent = openingText(d);
  const voice = d.shots
    .map((s) => String(s.voice || "").trim())
    .filter(Boolean);
  lines[0].firstChild.textContent = Array.from(
    voice[1] || voice[0] || "字幕从这里出现",
  )
    .slice(0, 15)
    .join("");
  lines[1].firstChild.textContent = Array.from(voice.at(-1) || "换你来试试")
    .slice(-15)
    .join("");
  const resize = new ResizeObserver(
    () =>
      (scene.style.transform =
        "scale(" + q(".fx-window").clientWidth / 720 + ")"),
  );
  resize.observe(q(".fx-window"));
  function paint() {
    seek(time);
    title.hidden = time >= 1.48;
    lines[0].hidden = time < start.caption || time >= 3.1;
    lines[1].hidden = time < start.end;
    art.style.transform =
      time < start.cut ? "scale(1.02)" : "scale(1.16) translate(-4%,-3%)";
    track.value = time;
  }
  function frame(now) {
    if (!root.isConnected) return;
    time = (time + Math.min((now - (prev || now)) / 1000, 0.1)) % span;
    prev = now;
    paint();
    raf = requestAnimationFrame(frame);
  }
  function playback(on) {
    cancelAnimationFrame(raf);
    prev = 0;
    playing = on;
    play.textContent = on ? "暂停" : "播放";
    if (on) {
      movie?.play().catch(() => {});
      raf = requestAnimationFrame(frame);
    } else movie?.pause();
  }
  function jump(t) {
    time = t;
    paint();
    playback(true);
  }
  function preview() {
    scene.getAnimations({ subtree: true }).forEach((a) => a.cancel());
    all(".fx-stage > div:not(.fx-art)").forEach((e) => e.remove());
    title.style.cssText = current.hook
      ? hookStyle +
        "font-size:" +
        (Array.from(title.textContent).length > 15 ? 52 : 76) +
        "px;"
      : "";
    seek = bindMotion(
      scene,
      motionPlan(
        current,
        [
          { start: 0, end: start.cut },
          { start: start.cut, end: span },
        ],
        [
          { start: start.caption, end: 2 },
          { start: start.end, end: span },
        ],
        -1,
      ),
    );
    paint();
  }
  function drawTiles() {
    thumbs.forEach((a) => a.cancel());
    thumbs = [];
    const term = search.value.trim().toLowerCase();
    const entries = Object.entries(catalog).filter(
      ([id, fx]) =>
        (pins ? favorites.has(id) : term || fx.category === slot) &&
        (!term ||
          [id, brand(id), fx.name, slots[fx.category]]
            .join(" ")
            .toLowerCase()
            .includes(term)),
    );
    const grid = q(".fx-gallery");
    grid.innerHTML =
      entries
        .map(
          ([id, fx]) => `<div class="fx-tile" data-type="${fx.category}">
    <button class="fx-select" aria-pressed="${current[fx.category] === id}" data-fx="choose" data-id="${id}">
    <span class="fx-swatch"><span>${miniText[fx.category]}</span></span>
    <span class="fx-meta">${fx.name}<small>${pins || term ? slots[fx.category] : brand(id)} · ${Math.round(fx.ms / current.speed)} ms</small></span>
    </button>
    <button class="fx-pin" aria-label="收藏${fx.name}" aria-pressed="${favorites.has(id)}" data-fx="pin" data-id="${id}">${favorites.has(id) ? "★" : "☆"}</button>
    </div>`,
        )
        .join("") ||
      `<p>${pins ? "点卡片右上角的星标收藏动效。" : "没有匹配的动效，请换个关键词。"}</p>`;
    for (const el of all(".fx-select")) {
      const fx = catalog[el.dataset.id],
        box = el.querySelector(".fx-swatch");
      let target = box.firstChild;
      if (fx.paint) {
        target = document.createElement("i");
        target.style.background = fx.paint;
        box.append(target);
      }
      const run = () => {
        target.getAnimations().forEach((a) => a.cancel());
        thumbs = thumbs.filter((a) => a.playState === "running");
        thumbs.push(
          target.animate(fx.frames, {
            duration: fx.ms / current.speed,
            easing: fx.paint ? "ease-in-out" : "ease-out",
          }),
        );
      };
      el.onmouseenter = el.onfocus = run;
    }
  }
  function controls() {
    all("[data-fx=pack]").forEach((el, n) =>
      el.setAttribute(
        "aria-pressed",
        groups.every((k) => current[k] === packs[n][k]),
      ),
    );
    q(".fx-tabs").innerHTML = groups
      .map(
        (k) =>
          `<button data-fx="slot" data-id="${k}" aria-pressed="${k === slot}">${slots[k]}<small>${label(current[k])}</small></button>`,
      )
      .join("");
    q("[data-fx=pins]").setAttribute("aria-pressed", pins);
    q(".fx-tips small").textContent = texts[slot];
    q("#fxTempo").value = current.speed;
    q(".fx-note").textContent =
      (summary(current) === summary(saved) ? "已应用 · " : "待应用 · ") +
      summary(current);
    drawTiles();
  }
  function update(t) {
    controls();
    preview();
    jump(t);
  }
  function focus(k) {
    slot = k;
    pins = false;
    search.value = "";
    q(".fx-gallery").scrollTop = 0;
  }
  root.onclick = async (e) => {
    const b = e.target.closest("[data-fx]");
    if (!b) return;
    const { fx, id: key } = b.dataset;
    if (fx === "play") return playback(!playing);
    if (fx === "again") return jump(0);
    if (fx === "slot") {
      focus(key);
      controls();
      return jump(start[slot]);
    }
    if (fx === "pack") {
      current = normalizeMotion(packs[key]);
      focus("hook");
      return update(0);
    }
    if (fx === "choose") {
      slot = catalog[key].category;
      current[slot] = key;
      return update(start[slot]);
    }
    if (fx === "off") {
      delete current[slot];
      return update(start[slot]);
    }
    if (fx === "reset") {
      current = normalizeMotion();
      focus("hook");
      return update(0);
    }
    if (fx === "pins") {
      pins = !pins;
      search.value = "";
      return controls();
    }
    if (fx === "pin") {
      if (favorites.has(key)) favorites.delete(key);
      else favorites.add(key);
      localStorage.setItem(savedKey, JSON.stringify([...favorites]));
      drawTiles();
      return;
    }
    if (fx === "apply") {
      b.disabled = true;
      try {
        const key = draft?.id || (await api("hostDemo", {})).id;
        const value = await api("motion", { id: key, motion: current });
        if (draft) draft.motion = value;
        if (!draft) await refresh(false);
        go("make", key);
        toast("动效已保存，合成时自动应用");
      } catch (err) {
        fail(err);
      } finally {
        b.disabled = false;
      }
    }
  };
  search.oninput = drawTiles;
  track.oninput = () => {
    playback(false);
    time = Number(track.value);
    paint();
  };
  q("#fxTempo").onchange = (e) => {
    current.speed = Number(e.target.value);
    update(start[slot]);
  };
  q("#fxDraft").onchange = (e) => go("motion", e.target.value);
  controls();
  preview();
  playback(playing);
  return () => {
    cancelAnimationFrame(raf);
    resize.disconnect();
    movie?.pause();
  };
}
