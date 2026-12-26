import { items, sites, getArt, mountArt } from "./artwork.mjs";
const favKey = "shiqu.art.likes";
const featured = [
  "social",
  "aurora",
  "scramble",
  "icon-heart",
  "light",
  "spin-bars-scale",
  "perspective",
  "flurry",
  "kinetic",
  "icon-thumbUp",
  "chrome",
  "lower",
  "waves",
  "marquee",
  "loop",
  "spin-blocks-wave",
  "ripple",
  "stars",
  "chroma",
  "focus",
  "gradient",
  "bokeh",
  "type",
  "snow",
];
const ordered = [...items].sort(
  (a, b) =>
    (featured.includes(a.id) ? featured.indexOf(a.id) : 100) -
    (featured.includes(b.id) ? featured.indexOf(b.id) : 100),
);
const groups = [
  "精选",
  "文字",
  "模板",
  "背景",
  "粒子",
  "图标",
  "加载",
  "Higgsfield",
  "收藏",
];
let loading;
function loadPlayer() {
  if (window.lottie) return Promise.resolve();
  return (loading ??= new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "/lottie.min.js";
    s.onload = resolve;
    s.onerror = () => reject(Error("动效播放器没有加载，请刷新页面"));
    document.head.append(s);
  }));
}
const readLikes = () => {
  try {
    return new Set(JSON.parse(localStorage.getItem(favKey) || "[]"));
  } catch {
    return new Set();
  }
};
export function materialPage(db, id, esc) {
  const d = db.drafts.find((x) => x.id === id) || db.drafts[0];
  return `<section id="art">
 <div class="heading"><div><h1>动效广场</h1><p>${items.filter((x) => !x.hf).length} 个本地动效 · ${items.filter((x) => x.hf).length} 个 Higgsfield 参考 · 点击卡片试用</p></div><div class="flex">
 <input id="artSearch" type="search" aria-label="搜索动效" placeholder="搜索名称、网站或场景">
 <select id="artSite" aria-label="来源网站"><option value="">全部来源</option>${Object.entries(
   sites,
 )
   .map(([k, [name]]) => `<option value="${k}">${name}</option>`)
   .join("")}</select></div></div>
 <div class="art-filters"></div>
 <div class="art-columns"><div><div id="artList"></div><button id="artMore">显示更多</button></div>
 <div class="panel art-inspect">
 <div id="artMain"></div><div id="artDesc"></div>
 <div id="artOptions"><label>示例文字<input id="artText" maxlength="14" value="${esc(d?.art?.title || d?.product?.name || "半岛环线")}" placeholder="输入标题"></label><label>主色<input type="color" id="artColor" value="${esc(getArt(d?.art)?.tint || "#cbff61")}"></label></div>
 <label>用到哪份拍摄稿<select id="artDraft">${db.drafts.map((t) => `<option value="${esc(t.id)}" ${t === d ? "selected" : ""}>${esc(t.name)}</option>`).join("") || "<option>先创建一个示例稿</option>"}</select></label>
 <label>目标镜头<select id="artShot"></select></label>
 <div class="flex"><button class="primary" id="artApply"></button><button id="artPause">暂停</button></div><small id="artStatus"></small>
 </div></div></section>`;
}
export function startMaterials({ db, id, api, go, toast, fail, refresh }) {
  const root = document.querySelector("#art"),
    q = (s) => root.querySelector(s);
  const d = db.drafts.find((x) => x.id === id) || db.drafts[0];
  const text = q("#artText"),
    tint = q("#artColor"),
    site = q("#artSite"),
    search = q("#artSearch"),
    shot = q("#artShot");
  const pins = readLikes(),
    list = q("#artList"),
    main = q("#artMain");
  let selected =
      id === "higgsfield"
        ? items.find((a) => a.hf)
        : getArt(d?.art) || ordered[0],
    category = selected.hf ? "Higgsfield" : "精选",
    count = d?.art
      ? Math.max(12, ordered.findIndex((a) => a.id === selected.id) + 1)
      : 12,
    paused = !!matchMedia("(prefers-reduced-motion: reduce)").matches,
    mainView,
    tiles = [],
    raf,
    last = 0,
    clock = 1,
    version = 0;
  const observer = new IntersectionObserver((entries) => {
    for (const e of entries) e.target.inView = e.isIntersecting;
  });
  function destroyTiles() {
    observer.disconnect();
    for (const v of tiles) v.view.destroy();
    tiles = [];
  }
  function frame(now) {
    if (!root.isConnected) return;
    if (!paused && now - last > 42) {
      clock = (clock + Math.min(now - last, 100) / 1000) % 4;
      last = now;
      mainView?.draw(clock);
      for (const v of tiles) if (v.el.inView) v.view.draw(clock);
    }
    raf = requestAnimationFrame(frame);
  }
  function renderSelected(reset = true) {
    mainView?.destroy();
    mainView = null;
    main.replaceChildren();
    if (reset) clock = paused ? 1 : 0;
    const { id: key, source, name, hf, kind } = selected;
    const [brand, url, repo] = sites[source];
    const floating = kind === "文字" || kind === "模板";
    q("#artOptions").hidden = !!hf;
    text.closest("label").hidden = !floating;
    q("#artPause").hidden = !!hf;
    q("#artPause").textContent = paused ? "播放" : "暂停";
    if (hf) {
      const video = document.createElement("video");
      video.controls = true;
      video.playsInline = true;
      video.muted = true;
      video.loop = true;
      video.preload = "metadata";
      video.poster = hf.poster;
      video.src = hf.preview;
      main.append(video);
      video.onerror = () => {
        if (video.isConnected)
          q("#artStatus").textContent = "在线预览暂不可用，仍可加入拍摄建议。";
      };
      if (!paused) video.play().catch(() => {});
    } else {
      if (source === "lottie" && !window.lottie) {
        loadPlayer()
          .then(() => {
            if (root.isConnected && selected.id === key) renderSelected();
          })
          .catch(fail);
        return;
      }
      mainView = mountArt(
        main,
        getArt({ id: key, title: text.value, tint: tint.value }),
      );
      mainView.draw(clock);
    }
    q("#artDesc").innerHTML =
      `<div class="flex spread"><h2>${name}</h2><small>${kind}</small></div>
    <div class="art-links"><a target="_blank" rel="noopener noreferrer" href="${url}">${brand} ↗</a>
    ${repo ? `<a target="_blank" rel="noopener noreferrer" href="https://github.com/${repo}">开源项目 ↗</a>` : `<a target="_blank" rel="noopener noreferrer" href="${hf.preview}">官方预览 ↗</a>`}</div>
    <p>${hf ? hf.name + " · " + hf.tip : kind === "背景" ? "沿录屏上下边缘铺开，给中间的操作留空间。" : kind === "粒子" ? "粒子叠在产品画面上方，适合挑战成功的瞬间。" : floating ? "修改文案与颜色，预览会实时更新。" : "作为提示动效叠在产品画面左下方。"}</p>`;
    const keep = shot.value;
    shot.replaceChildren();
    for (const [i, s] of (d?.shots || [{ purpose: "开场" }]).entries()) {
      const op = new Option(
        i +
          1 +
          " · " +
          (s.purpose || "镜头") +
          (i === d?.reveal ? "（揭晓）" : ""),
        i,
      );
      op.disabled = !hf && (i === d?.reveal || s.layout === "full");
      shot.add(op);
    }
    const match =
      [...shot.options].find(
        (o) => !o.disabled && o.value === (keep || String(d?.art?.shot ?? 0)),
      ) || [...shot.options].find((o) => !o.disabled);
    shot.selectedIndex = match?.index ?? -1;
    q("#artApply").disabled = !match;
    q("#artApply").textContent = hf ? "加入拍摄建议" : "应用到本稿";
    q("#artStatus").textContent = !match
      ? "没有可用的产品镜头。"
      : hf
        ? "仅用于拍摄建议，会替换本稿上次的广场选择。"
        : "本稿保留一项广场选择，再次应用会替换上一项。";
  }
  async function redraw() {
    const v = ++version;
    destroyTiles();
    q(".art-filters").innerHTML = groups
      .map(
        (g) =>
          `<button data-g="${g}" aria-pressed="${category === g}">${g}${g === "收藏" ? " " + pins.size : ""}</button>`,
      )
      .join("");
    const term = search.value.trim().toLowerCase();
    const filtered = ordered.filter(
      (a) =>
        (!site.value || a.source === site.value) &&
        (category === "收藏"
          ? pins.has(a.id)
          : category === "Higgsfield"
            ? a.hf
            : category === "精选"
              ? term || !a.hf
              : a.kind === category) &&
        [a.id, a.name, sites[a.source][0], a.kind, a.hf?.tip, a.hf?.name]
          .join(" ")
          .toLowerCase()
          .includes(term),
    );
    const visible = filtered.slice(0, category === "Higgsfield" ? 14 : count);
    q("#artMore").hidden = filtered.length <= visible.length;
    list.innerHTML =
      visible
        .map(
          (a) =>
            `<article class="art-card" data-src="${a.source}"><button class="art-choose" data-art="${a.id}" aria-pressed="${a.id === selected.id}"><span class="art-thumb">${a.hf ? `<img src="${a.hf.poster}" alt="" loading="lazy"><i>▶</i>` : ""}</span><span class="fx-meta">${a.name}<small>${sites[a.source][0]}</small></span></button><button class="art-pin" data-pin="${a.id}" aria-label="收藏${a.name}" aria-pressed="${pins.has(a.id)}">${pins.has(a.id) ? "★" : "☆"}</button></article>`,
        )
        .join("") || "<p>没有符合的动效。试试更换分类，或点星标加入收藏。</p>";
    list.querySelectorAll("img").forEach((el) => {
      el.onerror = () => {
        el.hidden = true;
      };
    });
    if (visible.length && !visible.some((a) => a.id === selected.id)) {
      selected = visible[0];
      list.querySelector(".art-choose").setAttribute("aria-pressed", "true");
      renderSelected();
    }
    if (visible.some((a) => a.source === "lottie")) await loadPlayer();
    if (v !== version || !root.isConnected) return;
    const colors = [
      "#c7fc75",
      "#8af4ea",
      "#ff996b",
      "#bca3ff",
      "#ffd661",
      "#ff86b5",
    ];
    list.querySelectorAll(".art-thumb").forEach((el, i) => {
      const item = visible[i];
      if (item.hf) return;
      const art = getArt({
        id: item.id,
        title:
          item.id === "social"
            ? "半岛环线"
            : item.id === "lower"
              ? "拾趣主理人"
              : item.name,
        tint: colors[i % 6],
      });
      const view = mountArt(el, art);
      view.draw(1);
      observer.observe(el);
      tiles.push({ el, view });
    });
  }
  const draw = () => redraw().catch(fail);
  root.onclick = async (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const { g, pin, art } = b.dataset;
    if (g) {
      category = g;
      site.value = "";
      search.value = "";
      count = 12;
      draw();
    }
    if (pin) {
      if (pins.has(pin)) pins.delete(pin);
      else pins.add(pin);
      localStorage.setItem(favKey, JSON.stringify([...pins]));
      draw();
    }
    if (art) {
      selected = items.find((a) => a.id === art);
      list
        .querySelectorAll("[data-art]")
        .forEach((el) => el.setAttribute("aria-pressed", el === b));
      renderSelected();
      if (window.innerWidth < 830)
        q(".art-inspect").scrollIntoView({ block: "start" });
    }
    if (b.id === "artPause") {
      paused = !paused;
      b.textContent = paused ? "播放" : "暂停";
    }
    if (b.id === "artMore") {
      count += 12;
      draw();
    }
    if (b.id === "artApply") {
      b.disabled = true;
      try {
        const target = d?.id || (await api("hostDemo", {})).id;
        const result = await api("art", {
          id: target,
          art: {
            id: selected.id,
            shot: +shot.value,
            title: text.value,
            tint: tint.value,
          },
        });
        if (d) d.art = result.art;
        else await refresh(false);
        go("make", target);
        toast(selected.hf ? "已添加到拍摄建议" : "合成时将叠加所选动效");
      } catch (err) {
        fail(err);
      } finally {
        b.disabled = false;
      }
    }
  };
  q("#artDraft").onchange = (e) => go("materials", e.target.value);
  site.onchange = () => {
    category = site.value === "hf" ? "Higgsfield" : "精选";
    count = 12;
    search.value = "";
    draw();
  };
  search.oninput = () => {
    count = 12;
    category = site.value === "hf" ? "Higgsfield" : "精选";
    draw();
  };
  text.oninput = tint.oninput = () => renderSelected(false);
  renderSelected();
  draw();
  raf = requestAnimationFrame(frame);
  return () => {
    version++;
    cancelAnimationFrame(raf);
    mainView?.destroy();
    main.querySelector("video")?.pause();
    destroyTiles();
  };
}
