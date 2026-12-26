const groups = [
  ["全部", 0, 45],
  ["表情", 0, 18],
  ["接话", 18, 26],
  ["手势", 26, 31],
  ["剧情", 31, 36],
  ["经典", 36, 45],
];

const two = (n) => String(n).padStart(2, "0");
const limit = (n, lo, hi, defaultValue) =>
  Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : defaultValue;
const snippet = (s, n) =>
  Array.from(String(s ?? "").trim())
    .slice(0, n)
    .join("");
function pickerMarkup() {
  return `<header class="cp-head">
    <span class="cp-eyes" aria-hidden="true"><i></i><i></i></span>
    <h2 id="cp-heading">小煤球动作库</h2><span class="cp-context"></span>
    <button class="ghost cp-close" aria-label="关闭动作库" type="button">×</button>
  </header>
  <div class="cp-body">
    <section class="cp-browser" aria-label="选择一个动作">
      <div class="cp-search">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15l7 7"/></svg>
        <input type="search" aria-label="搜索小煤球动作" placeholder="搜名称、台词或编号">
        <small aria-live="polite"></small>
      </div>
      <div class="cp-groups" role="group" aria-label="筛选动作"></div>
      <div class="cp-grid" role="group" aria-label="动作列表，使用方向键切换"></div>
    </section>
    <section class="cp-info" aria-label="试演与设置">
      <div class="cp-stage">
        <span class="cp-id"></span>
        <canvas width="480" height="480" aria-label="动作预览"></canvas>
        <label class="cp-guide"><input type="checkbox" checked>手势示意</label>
      </div>
      <div class="cp-transport">
        <button type="button" class="ghost cp-pause"></button>
        <div class="cp-track"><i></i><input type="range" min="0" max="2.5" step="0.01" aria-label="预览进度"></div>
        <button type="button" class="ghost cp-peak" title="暂停在关键帧"></button>
      </div>
      <div class="cp-name"><h3 aria-live="polite"></h3><small></small></div>
      <p class="cp-tip"></p>
      <div class="cp-settings">
        <div class="cp-place">
          <div role="group" aria-label="小煤球位置"><button type="button" data-side="left">左侧</button><button type="button" data-side="right">右侧</button></div>
          <label><input type="checkbox" class="cp-flip"> 镜像</label>
          <label class="cp-speech-label"><input type="checkbox" class="cp-speech"> 气泡</label>
        </div>
        <label class="cp-range">大小<input class="cp-scale" type="range" min="75" max="125" step="1"><output></output></label>
        <label class="cp-range" title="把动作的关键帧对齐到本镜的这个时间点">镜内重音<input class="cp-align" type="range" min="15" max="85" step="1"><output></output></label>
        <label class="cp-words-label">接话<input class="cp-words" maxlength="12" placeholder="留空使用原台词"></label>
        <div class="cp-digits">眼珠数字 <input aria-label="大眼数字" maxlength="3" inputmode="numeric"><input aria-label="小眼数字" maxlength="3" inputmode="numeric"></div>
      </div>
    </section>
  </div>
  <footer class="cp-foot"><button class="ghost cp-none" type="button">本镜不出场</button>
  <small role="alert"></small>
  <button type="button" class="cp-cancel">取消</button>
  <button type="button" class="primary cp-apply">应用动作</button></footer>`;
}

export function pickCoal({ initial = {}, onApply, title = "" } = {}) {
  const actor = window.Coal;
  if (!actor?.cues?.length) throw Error("小煤球没有加载，请刷新页面再试。");
  const cues = actor.cues;
  const dialog = document.createElement("dialog");
  dialog.className = "coal-picker";
  dialog.setAttribute("aria-labelledby", "cp-heading");
  dialog.innerHTML = pickerMarkup();
  const q = (selector) => dialog.querySelector(selector);
  const all = (selector) => Array.from(dialog.querySelectorAll(selector));
  q(".cp-context").textContent = String(title);
  const grid = q(".cp-grid"),
    search = q(".cp-search input"),
    stage = q(".cp-stage canvas"),
    slider = q(".cp-track input"),
    pause = q(".cp-pause");
  const flip = q(".cp-flip"),
    guide = q(".cp-guide input"),
    speech = q(".cp-speech"),
    words = q(".cp-words");
  const digits = all(".cp-digits input");
  const scale = q(".cp-scale"),
    align = q(".cp-align");
  let side = initial?.side === "left" ? "left" : "right";
  let cue =
    cues[Number.isInteger(initial?.action) ? initial.action : -1] || cues[6];
  let filter = 0,
    t = cue[3],
    frame,
    started,
    playing = false,
    busy = false;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  scale.value = Math.round(limit(initial?.scale, 0.75, 1.25, 1) * 100);
  align.value = Math.round(limit(initial?.align, 0.15, 0.85, 0.5) * 100);
  flip.checked = !!initial?.flip;
  speech.checked = !!initial?.speech;
  digits.forEach(
    (el, i) => (el.value = snippet(initial?.numbers?.[i], 3) || ["5", "22"][i]),
  );
  const replies = new Map([[cue[0], snippet(initial?.words, 12) || cue[5]]]);
  function value(action) {
    return {
      action,
      side,
      flip: flip.checked,
      scale: Number(scale.value) / 100,
      align: Number(align.value) / 100,
      speech: action >= 18 && speech.checked,
      words: action >= 18 ? snippet(words.value, 12) || cue[5] : "",
      numbers: digits.map((el, i) => snippet(el.value, 3) || ["5", "22"][i]),
    };
  }

  function paint() {
    actor.draw(stage, cue[0], t, {
      ...value(cue[0]),
      guide: guide.checked && cue[0] >= 26 && cue[0] <= 30,
    });
    slider.value = t;
    slider.setAttribute("aria-valuetext", t.toFixed(2) + " 秒");
  }
  function tick(now) {
    if (!dialog.open) return;
    t = ((now - started) / 1000) % cue[4];
    paint();
    frame = requestAnimationFrame(tick);
  }
  function play(on, time = t) {
    cancelAnimationFrame(frame);
    t = time;
    playing = on;
    pause.textContent = playing ? "暂停" : "播放";
    paint();
    if (playing) {
      started = performance.now() - t * 1000;
      frame = requestAnimationFrame(tick);
    }
  }
  function settings() {
    all("[data-side]").forEach((b) =>
      b.setAttribute("aria-pressed", b.dataset.side === side),
    );
    stage.style.setProperty("--cp-side", side === "left" ? "-1" : "1");
    stage.style.setProperty("--cp-size", scale.value / 100);
    q(".cp-speech-label").hidden = cue[0] < 18;
    q(".cp-words-label").hidden = cue[0] < 18 || !speech.checked;
    q(".cp-digits").hidden = cue[0] !== 33;
    q(".cp-guide").hidden = cue[0] < 26 || cue[0] > 30;
    for (const el of [scale, align])
      el.nextElementSibling.textContent = el.value + "%";
  }
  function mark() {
    const buttons = all("[data-coal]");
    const selected = buttons.find((b) => +b.dataset.coal === cue[0]);
    for (const b of buttons) {
      b.setAttribute("aria-pressed", b === selected);
      b.tabIndex = b === (selected || buttons[0]) ? 0 : -1;
    }
  }
  function choose(id, autoplay = true) {
    cue = cues[id];
    const [, name, quote, peak, duration, reply, , , tip] = cue;
    words.value = replies.get(id) ?? reply;
    slider.max = duration;
    q(".cp-track i").style.left = (peak * 100) / duration + "%";
    q(".cp-peak").textContent = "关键帧 " + +peak.toFixed(2) + "s";
    q(".cp-name h3").textContent = name;
    q(".cp-name small").textContent = "原动作 " + duration + " 秒";
    q(".cp-tip").textContent =
      tip || "口播示例 " + quote + " 把反应对准你说话时的重音。";
    q(".cp-id").textContent = "№ " + two(id + 1);
    mark();
    settings();
    play(!reduce && autoplay, reduce || !autoplay ? peak : 0);
  }
  const buttons = cues.map(([id, name, quote, peak, duration]) => {
    const b = document.createElement("button");
    b.type = "button";
    b.dataset.coal = id;
    b.title = quote + " · " + duration + " 秒";
    const image = document.createElement("canvas");
    image.width = image.height = 164;
    image.setAttribute("aria-hidden", "true");
    const badge = document.createElement("small");
    badge.textContent = two(id + 1);
    const label = document.createElement("span");
    label.textContent = name;
    b.append(badge, image, label);
    actor.draw(image, id, peak, { speech: false });
    return b;
  });
  function filterCues() {
    const term = search.value.trim(),
      [, a, b] = groups[filter];
    const tiles = buttons.filter((el, i) => {
      const [, name, quote, , , reply, , , tip] = cues[i];
      return (
        i >= a &&
        i < b &&
        (!term ||
          [name, quote, reply, tip, two(i + 1)].some((s) => s.includes(term)))
      );
    });
    grid.replaceChildren(...tiles);
    if (!tiles.length) {
      const msg = document.createElement("p");
      msg.textContent = "没有匹配动作，试试其它分类或关键词。";
      grid.append(msg);
    }
    grid.scrollTop = 0;
    q(".cp-search small").textContent = tiles.length + " 个动作";
    all("[data-group]").forEach((el) =>
      el.setAttribute("aria-pressed", +el.dataset.group === filter),
    );
    mark();
  }
  groups.forEach(([name], i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = name;
    b.dataset.group = i;
    b.onclick = () => {
      filter = i;
      filterCues();
    };
    q(".cp-groups").append(b);
  });
  grid.onclick = (e) => {
    const b = e.target.closest("[data-coal]");
    if (b) choose(+b.dataset.coal);
  };
  grid.onkeydown = (e) => {
    const active = e.target.closest("[data-coal]");
    if (!active) return;
    const list = all("[data-coal]");
    const cols = getComputedStyle(grid).gridTemplateColumns.split(" ").length;
    const index = list.indexOf(active);
    const next = {
      ArrowRight: index + 1,
      ArrowLeft: index - 1,
      ArrowDown: index + cols,
      ArrowUp: index - cols,
      Home: 0,
      End: list.length - 1,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const b = list[next];
    if (!b) return;
    b.focus();
    choose(+b.dataset.coal);
  };
  search.oninput = filterCues;
  search.onkeydown = (e) => {
    if (e.key === "Enter") {
      const first = q("[data-coal]");
      if (first) {
        first.focus();
        choose(+first.dataset.coal);
      }
    }
  };
  pause.onclick = () => play(!playing);
  q(".cp-peak").onclick = () => play(false, cue[3]);
  slider.oninput = () => play(false, +slider.value);
  for (const b of all("[data-side]"))
    b.onclick = () => {
      side = b.dataset.side;
      settings();
    };
  for (const input of [scale, align, flip, guide, speech, words, ...digits]) {
    input.oninput = () => {
      if (input === words) replies.set(cue[0], words.value);
      settings();
      if ((input === words || input === speech) && speech.checked)
        play(false, (cue[6] + cue[7]) / 2);
      else if (digits.includes(input)) play(false, 1.96);
      else paint();
    };
  }

  async function apply(action) {
    if (busy) return;
    const status = q(".cp-foot small");
    status.textContent = "";
    busy = true;
    const payload = value(action);
    dialog.querySelector(".cp-body").inert = true;
    all(".cp-foot button,.cp-close").forEach((b) => (b.disabled = true));
    try {
      await onApply(payload);
      dialog.close();
    } catch (err) {
      status.textContent = err.message || "保存失败，请重试。";
    } finally {
      busy = false;
      dialog.querySelector(".cp-body").inert = false;
      all(".cp-foot button,.cp-close").forEach((b) => (b.disabled = false));
    }
  }
  q(".cp-apply").onclick = () => apply(cue[0]);
  q(".cp-none").onclick = () => apply(-1);
  q(".cp-cancel").onclick = q(".cp-close").onclick = () => dialog.close();
  dialog.oncancel = (e) => {
    if (busy) e.preventDefault();
  };
  dialog.onclose = () => {
    cancelAnimationFrame(frame);
    dialog.remove();
  };
  document.body.append(dialog);
  filterCues();
  dialog.showModal();
  choose(cue[0]);
  buttons[cue[0]].scrollIntoView({ block: "nearest" });
  return dialog;
}
