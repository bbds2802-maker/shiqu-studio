import { frames } from "./motion-frames.mjs";
export const slots = {
  hook: "开场标题",
  caption: "口播字幕",
  cut: "镜头转场",
  end: "收尾强调",
};
export const sources = {
  animate: "Animate.css",
  magic: "Magic CSS",
  vivify: "Vivify",
  shiqu: "拾趣原创",
};
const diagonal = [
  "polygon(-60% 0, -30% 0, 0% 100%, -30% 100%)",
  "polygon(100% 0, 130% 0, 160% 100%, 130% 100%)",
];
const transitions = [
  [
    "slash",
    "斜切疾速",
    300,
    diagonal,
    "linear-gradient(108deg,#e3ff55 0 42%,#152526 42% 50%,#f9ffe6 50% 100%)",
  ],
  [
    "iris",
    "圆形开场",
    380,
    ["circle(0% at 50% 50%)", "circle(80% at 50% 50%)"],
    "#a0ffee",
  ],
  [
    "lift",
    "向上揭幕",
    310,
    ["inset(100% 0 0 0)", "inset(0% 0 0 0)"],
    "linear-gradient(0deg,#005349,#c8ff83)",
  ],
  ["snap", "快门闭合", 260, ["inset(0% 0)", "inset(50% 0)"], "#10181f"],
  [
    "prism",
    "菱形聚焦",
    370,
    [
      "polygon(50% 50%,50% 50%,50% 50%,50% 50%)",
      "polygon(50% -60%,160% 50%,50% 160%,-60% 50%)",
    ],
    "#ffc74e",
  ],
  [
    "scan",
    "横向扫光",
    320,
    ["inset(0 100% 0 -35%)", "inset(0 -35% 0 100%)"],
    "linear-gradient(90deg,#96efff,#fcfff5,#6edffc)",
  ],
  ["gate", "对开门", 330, ["inset(0 50%)", "inset(0 0%)"], "#ff7957"],
  [
    "wave",
    "弧形漫入",
    420,
    ["circle(0% at 0 100%)", "circle(145% at 0 100%)"],
    "#bbadff",
  ],
];
export const catalog = {
  ...frames,
  ...Object.fromEntries(
    transitions.map(([key, name, ms, [a, b], paint]) => [
      "shiqu." + key,
      {
        name,
        ms,
        category: "cut",
        paint,
        frames: [
          { clipPath: a, opacity: key === "snap" ? 1 : 0 },
          { opacity: 1, offset: 0.34 },
          { clipPath: b, opacity: 0 },
        ],
      },
    ]),
  ),
};
export const packs = [
  {
    name: "游戏快剪",
    hint: "撞击与斜切",
    hook: "animate.lightSpeedIn",
    caption: "vivify.popInBottom",
    cut: "shiqu.slash",
    end: "animate.tada",
    speed: 1.25,
  },
  {
    name: "产品演示",
    hint: "柔和与清晰",
    hook: "magic.puffIn",
    caption: "animate.fadeInUp",
    cut: "shiqu.scan",
    end: "animate.pulse",
    speed: 1,
  },
  {
    name: "生活小趣",
    hint: "轻盈与弹跳",
    hook: "vivify.popIn",
    caption: "animate.fadeIn",
    cut: "shiqu.iris",
    end: "vivify.ball",
    speed: 0.8,
  },
];
export function normalizeMotion(value = {}) {
  const clean = {
    speed: [0.8, 1, 1.25].includes(value?.speed) ? value.speed : 1,
  };
  for (const slot of Object.keys(slots)) {
    const k = value?.[slot];
    if (
      typeof k === "string" &&
      Object.hasOwn(catalog, k) &&
      catalog[k].category === slot
    )
      clean[slot] = k;
  }
  return clean;
}
export function openingText(d) {
  return Array.from(
    d.openingA || d.cover || d.product?.name || d.name || "拾趣",
  )
    .slice(0, 22)
    .join("");
}
export const hookStyle =
  "background:none;top:135px;left:48px;width:624px;max-width:624px;text-align:center;padding:0;line-height:1.19;font-weight:950;color:#e4ff73;letter-spacing:-1px;overflow-wrap:anywhere;-webkit-text-stroke:9px #102029;paint-order:stroke fill;text-shadow:0 7px #102029;";
export function summary(value) {
  const p = normalizeMotion(value);
  const names = Object.keys(slots)
    .filter((k) => p[k])
    .map((k) => catalog[p[k]].name);
  return names.length ? names.join(" · ") + "   " + p.speed + "×" : "原始样式";
}
// Work in absolute seconds, with the same function in the preview and in a seekable OM export.
export function motionPlan(value, shots, cues, reveal) {
  const p = normalizeMotion(value),
    events = [],
    assets = {};
  function add(slot, target, start, limit) {
    const id = p[slot],
      fx = catalog[id];
    if (!fx || limit <= 0) return;
    assets[id] = fx;
    events.push({
      id,
      target,
      start,
      duration: Math.min(limit, fx.ms / 1000 / p.speed),
    });
  }
  shots.forEach((s, i) => {
    if (i === reveal) return;
    if (!i) add("hook", "title", s.start, (s.end - s.start) * 0.7);
    if (i && s.layout !== "full")
      add("cut", "cut", s.start, (s.end - s.start) * 0.6);
  });
  cues.forEach((q, j) => {
    const i = shots.findIndex(
      (s) => q.start >= s.start - 1e-6 && q.start < s.end - 1e-6,
    );
    if (i < 0 || i === reveal) return;
    const final = j === cues.length - 1 && i === shots.length - 1 && p.end;
    add(
      final ? "end" : "caption",
      "line" + j,
      q.start,
      (q.end - q.start) * (final ? 0.75 : 0.45),
    );
  });
  return { events, assets };
}
// Stand-alone function. No page globals or untrusted text are interpolated into the render script.
export function bindMotion(root, plan) {
  const stage = root.querySelector("#product,#stage,.fx-stage");
  const title = root.querySelector(".badge,h1,.fx-title");
  const captions = root.querySelectorAll(".caption,.cue,.fx-line");
  const jobs = plan.events
    .map((e) => {
      const fx = plan.assets[e.id];
      let target;
      if (e.target === "cut") {
        target = document.createElement("div");
        target.style.cssText =
          "position:absolute;inset:0;pointer-events:none;overflow:hidden;visibility:hidden";
        target.style.background = fx.paint;
        stage.append(target);
      } else {
        const outer =
          e.target === "title" ? title : captions[Number(e.target.slice(4))];
        if (!outer) return null;
        target = outer.matches(".badge,.fx-title")
          ? outer
          : outer.querySelector("span");
        if (!target) {
          target = document.createElement("span");
          target.textContent = outer.textContent;
          outer.replaceChildren(target);
        }
        target.style.display = "inline-block";
      }
      const anim = target.animate(fx.frames, {
        duration: e.duration * 1000,
        fill: "both",
        easing: fx.paint ? "ease-in-out" : "ease-out",
      });
      anim.pause();
      return { ...e, target, anim };
    })
    .filter(Boolean);
  return (t) => {
    for (const job of jobs) {
      const local = t - job.start;
      if (job.id.startsWith("shiqu."))
        job.target.style.visibility =
          local >= 0 && local < job.duration ? "visible" : "hidden";
      job.anim.currentTime = Math.max(0, Math.min(local, job.duration)) * 1000;
    }
  };
}
export function withMotion(html, d, shots, cues, duration) {
  const plan = motionPlan(d.motion, shots, cues, d.reveal);
  if (!plan.events.length) return html;
  const script =
    "<script>{const seek=(" +
    bindMotion.toString() +
    ')(document.getElementById("film"),' +
    JSON.stringify(plan) +
    ");const timer={n:0};window.__timelines.film.fromTo(timer,{n:0},{n:" +
    Number(duration) +
    ",duration:" +
    Number(duration) +
    ',ease:"none",onUpdate:()=>seek(timer.n)},0);seek(0)}</script>';
  return html.replace("</html>", () => script + "</html>");
}
