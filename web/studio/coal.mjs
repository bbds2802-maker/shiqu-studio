// Shared decisions for template selection, on-camera rehearsal and frame rendering.
// The upstream actor registers globalThis.Coal (loaded once in the browser and server).
import { packs, normalizeMotion } from "./motion.mjs";
const base = {
  layout: "solo",
  music: "none",
  sound: "保留真人原声，关键展示时不插话。",
  voice: "像分享给朋友，多用短句。推荐别人的作品时保留作者。",
  ending: "用一个观众想亲自试的问题收尾。",
  cuts: "先给出最有趣的一幕，再讲操作和用途，揭晓留出一拍。",
  seconds: 20,
};
export const builtins = [
  {
    ...base,
    id: "surprise",
    name: "反差试玩",
    opening: "开场直接说出反常的结果，让人想知道怎么做到的。",
    seconds: 15,
    cast: [6, 37, 11],
    motion: packs[0],
  },
  {
    ...base,
    id: "smallwin",
    name: "生活小发现",
    opening: "从一个具体、熟悉的生活小麻烦开场。",
    ending: "讲一个明天就能用的场景，交代去哪里找。",
    cast: [15, 11, 44],
    motion: packs[2],
  },
  {
    ...base,
    id: "explain",
    name: "一步一演示",
    opening: "先亮出能做什么，再报名字。",
    cuts: "两步讲清楚。用自己的录屏验证前后区别，留一句限制。",
    layout: "mixed",
    seconds: 30,
    cast: [37, 6, 11],
    motion: packs[1],
  },
];
const bound = (n, min, max, init) =>
  Number.isFinite(n) ? Math.max(min, Math.min(n, max)) : init;
export function reaction(x) {
  const o = Number.isInteger(x) ? { action: x } : x || {};
  const action =
    Number.isInteger(o.action) && o.action >= 0 && o.action < 45
      ? o.action
      : -1;
  return {
    action,
    side: o.side === "right" ? "right" : "left",
    scale: bound(o.scale, 0.75, 1.25, 1),
    align: bound(o.align, 0.15, 0.85, 0.5),
    speech: action >= 18 && o.speech === true,
    words: String(o.words ?? "").slice(0, 18),
    flip: o.flip === true,
    numbers: ["5", "22"].map(
      (v, i) =>
        String(o.numbers?.[i] ?? v)
          .replace(/\D/g, "")
          .slice(0, 3) || v,
    ),
  };
}
export function styleFor(db, show) {
  if (show.styleId === "none") return;
  if (show.styleId) return db.templates.find((t) => t.id === show.styleId);
  return (
    db.templates.find((t) => t.id === db.activeTemplate) || db.templates[0]
  );
}
export function cleanShow(input = {}) {
  const show = {};
  for (const k of [
    "name",
    "opening",
    "voice",
    "cuts",
    "sound",
    "ending",
    "styleId",
  ])
    show[k] = String(input[k] ?? base[k] ?? "")
      .trim()
      .slice(0, k === "name" ? 50 : 500);
  if (!show.name) throw Error("给你的模板起个名字");
  show.seconds = Math.round(bound(input.seconds, 10, 90, 20));
  show.layout = input.layout === "mixed" ? "mixed" : "solo";
  show.music = input.music === "builtin" ? "builtin" : "none";
  show.motion = normalizeMotion(input.motion || packs[1]);
  show.cast = builtins[0].cast.map((v, i) => reaction(input.cast?.[i] ?? v));
  if (Array.isArray(input.pattern))
    show.pattern = input.pattern.slice(0, 32).map(reaction);
  return show;
}
export function revealOf(d) {
  return Number.isInteger(d.reveal) && d.reveal >= 0
    ? d.reveal
    : Number.isInteger(d.beatIndex)
      ? d.beatIndex
      : -1;
}
export function castFor(d, template = builtins[0]) {
  const n = d.shots.length,
    proof = revealOf(d);
  const mid = Math.max(1, Math.min(n - 2, Math.floor((n - 1) / 2)));
  return d.shots.map((shot, i) => {
    if (i === proof) return reaction(-1);
    if (template.pattern?.length) {
      // Map each saved reaction once, even when the next script has more beats.
      const source = template.pattern.findIndex(
        (_, k) =>
          Math.round(
            (k * (n - 1)) / Math.max(1, template.pattern.length - 1),
          ) === i,
      );
      return reaction(template.pattern[source]);
    }
    let key =
      i === 0
        ? 0
        : i === n - 1
          ? 2
          : i === (mid === proof ? Math.max(1, mid - 1) : mid)
            ? 1
            : -1;
    const option = template.cast?.[key];
    if (key < 0 || option === undefined) return reaction(-1);
    if (typeof option !== "number") return reaction(option);
    const line = String(shot.voice || "");
    let action = option;
    if (key === 1 && /价格|块钱|元钱|付费|预算/.test(line)) action = 35;
    else if (key !== 2 && /离谱|没想到|居然|竟然/.test(line)) action = 12;
    else if (key === 1 && /加载|等了|卡住/.test(line)) action = 39;
    else if (key !== 2 && /[?？]/.test(line)) action = 6;
    return reaction({ action, side: i % 2 ? "right" : "left" });
  });
}
export function coalTimeline(d, shots = d.shots) {
  const events = [];
  shots.forEach((s, i) => {
    const opt = reaction(d.coal?.[i]);
    if (opt.action < 0 || i === revealOf(d)) return;
    const [, , , peak, len, reply] = globalThis.Coal.cues[opt.action];
    const dur = s.end - s.start;
    if (!(dur >= 0.44)) return;
    const hit = s.start + dur * opt.align;
    const start = Math.max(s.start, hit - peak),
      end = Math.min(s.end, hit + len - peak);
    events.push({
      ...opt,
      words: opt.words || reply,
      hit,
      peak,
      len,
      start,
      end,
      i,
    });
  });
  return events;
}
export function coalFrame(canvas, events, t) {
  const e = events.find((q) => t >= q.start && t < q.end);
  canvas.style.visibility = e ? "visible" : "hidden";
  if (!e) return;
  const local =
    t < e.hit
      ? (e.peak * (t - e.start)) / (e.hit - e.start)
      : e.peak + ((e.len - e.peak) * (t - e.hit)) / (e.end - e.hit);
  const width = 36 * e.scale;
  Object.assign(canvas.style, {
    width: width + "%",
    height: "auto",
    left: e.side === "left" ? "1%" : 99 - width + "%",
    opacity: String(Math.min(1, (t - e.start) * 10, (e.end - t) * 10)),
  });
  globalThis.Coal.draw(canvas, e.action, local, e);
}
export function coalNotes(d, shots = d.shots) {
  return coalTimeline(d, shots)
    .map((e) => {
      const [, name, , , , , , , tip] = globalThis.Coal.cues[e.action];
      return `第 ${e.i + 1} 镜 · ${e.hit.toFixed(2)} 秒 · ${e.side === "left" ? "左" : "右"}侧 · ${name}${e.speech ? "「" + e.words + "」" : ""}${tip ? "\n" + tip : ""}`;
    })
    .join("\n");
}
