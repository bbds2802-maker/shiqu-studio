import { icons, spinners } from "./motion-assets.mjs";
import { higgsfield } from "./hf-examples.mjs";
export const sites = {
  magicui: ["Magic UI", "https://magicui.design/", "magicuidesign/magicui"],
  primitive: [
    "Motion Primitives",
    "https://motion-primitives.com/",
    "ibelick/motion-primitives",
  ],
  scenes: [
    "Remotion Scenes",
    "https://github.com/lifeprompt-team/remotion-scenes",
    "lifeprompt-team/remotion-scenes",
  ],
  hyper: [
    "HyperFrames Motion",
    "https://github.com/2boysfromtown/hyperframes-motion",
    "2boysfromtown/hyperframes-motion",
  ],
  titles: [
    "Remotion Video Templates",
    "https://github.com/AleBrito124356/remotion-video-templates",
    "AleBrito124356/remotion-video-templates",
  ],
  lottie: [
    "useAnimations",
    "https://useanimations.com/",
    "useAnimations/react-useanimations",
  ],
  spinner: [
    "SVG Spinners",
    "https://github.com/n3r4zzurr0/svg-spinners",
    "n3r4zzurr0/svg-spinners",
  ],
  hf: ["Higgsfield", "https://higgsfield.ai/"],
};
export const items = [
  ["aurora", "极光流动", "scenes", "背景"],
  ["scramble", "字符解码", "primitive", "文字"],
  ["social", "快闪揭晓", "hyper", "模板"],
  ["ripple", "同心波纹", "magicui", "背景"],
  ["kinetic", "逐字弹跳", "titles", "模板"],
  ["light", "光带扫字", "primitive", "文字"],
  ["perspective", "穿越网格", "scenes", "背景"],
  ["flurry", "彩纸庆祝", "scenes", "粒子"],
  ["chroma", "渐变流光", "magicui", "文字"],
  ["lower", "人物名条", "titles", "模板"],
  ["waves", "潮汐波浪", "scenes", "背景"],
  ["marquee", "双向跑马灯", "magicui", "文字"],
  ["focus", "虚实对焦", "magicui", "文字"],
  ["gradient", "流彩渐变", "scenes", "背景"],
  ["loop", "翻页换词", "primitive", "文字"],
  ["stars", "划过夜空", "scenes", "粒子"],
  ["type", "逐字入场", "primitive", "文字"],
  ["bokeh", "漂浮光斑", "scenes", "背景"],
  ["snow", "漫天飞雪", "scenes", "粒子"],
  ["chrome", "金属扫光", "magicui", "文字"],
  ...Object.entries(icons).map(([id, [name]]) => [
    "icon-" + id,
    name,
    "lottie",
    "图标",
  ]),
  ...Object.entries(spinners).map(([id, [name]]) => [
    "spin-" + id,
    name,
    "spinner",
    "加载",
  ]),
  ...higgsfield.map((h) => ["hf-" + h.id, h.title, "hf", h.mode, h]),
].map(([id, name, source, kind, hf]) => ({ id, name, source, kind, hf }));
export function pick(value) {
  const item = items.find((o) => o.id === value?.id);
  if (!item) return null;
  return {
    id: item.id,
    title: String(value.title || "")
      .trim()
      .slice(0, 44),
    tint: /^#[\da-f]{6}$/i.test(value.tint) ? value.tint : "#cbff61",
    shot: Number.isInteger(value.shot) ? value.shot : 0,
  };
}
export function getArt(value) {
  const cfg = pick(value);
  if (!cfg) return null;
  const item = items.find((o) => o.id === cfg.id);
  return {
    ...item,
    ...cfg,
    data:
      item.source === "lottie"
        ? icons[cfg.id.slice(5)][1]
        : item.source === "spinner"
          ? spinners[cfg.id.slice(5)][1]
          : undefined,
  };
}
// Canvas adaptations of upstream Motion Primitives, Magic UI, HyperFrames and
// Remotion examples. Pure time makes the same asset seekable in preview and export.
export function mountArt(root, art) {
  const { source, id, data, tint } = art;
  const text = Array.from(art.title || "灵感来了")
    .slice(0, 14)
    .join("");
  const el = document.createElement("canvas");
  el.width = 720;
  el.height = 405;
  el.style.cssText = "width:100%;height:100%;display:block";
  root.replaceChildren(el);
  if (source === "spinner") {
    const div = document.createElement("div");
    div.style.cssText =
      "display:grid;place-items:center;width:100%;height:100%;color:" + tint;
    const svg = new DOMParser().parseFromString(
      data,
      "image/svg+xml",
    ).documentElement;
    const uid = "spin" + Math.random().toString(36).slice(2);
    svg.querySelectorAll("[id]").forEach((node) => (node.id = uid + node.id));
    svg
      .querySelectorAll("[begin]")
      .forEach((node) =>
        node.setAttribute(
          "begin",
          node.getAttribute("begin").replaceAll("spinner_", uid + "spinner_"),
        ),
      );
    svg.setAttribute("fill", "currentColor");
    svg.style.cssText = "width:50%;height:60%";
    div.append(svg);
    root.replaceChildren(div);
    svg.pauseAnimations();
    return { draw: (t) => svg.setCurrentTime(t), destroy: () => div.remove() };
  }
  if (source === "lottie") {
    const src = structuredClone(data);
    const fix = (obj) => {
      if (!obj || typeof obj !== "object") return;
      if (["st", "fl"].includes(obj.ty) && obj.c?.a === 0)
        obj.c.k = [
          ...tint
            .slice(1)
            .match(/../g)
            .map((s) => parseInt(s, 16) / 255),
          1,
        ];
      Object.values(obj).forEach(fix);
    };
    fix(src);
    const box = document.createElement("div");
    box.style.cssText =
      "display:grid;width:100%;height:100%;place-items:center";
    root.replaceChildren(box);
    const tile = document.createElement("div");
    tile.style.cssText = "width:52%;height:66%";
    box.append(tile);
    const anim = window.lottie.loadAnimation({
      container: tile,
      renderer: "canvas",
      loop: false,
      autoplay: false,
      animationData: src,
      rendererSettings: { dpr: 2 },
    });
    return {
      draw: (t) =>
        anim.goToAndStop(
          Math.max(0, (anim.totalFrames - 1) * (0.5 - 0.5 * Math.cos(t * 3.3))),
          true,
        ),
      destroy: () => anim.destroy(),
    };
  }
  const c = el.getContext("2d"),
    { sin, cos, PI } = Math,
    tau = PI * 2;
  const ink = "#101621",
    snow = "#fffcf4";
  const box = (x, y, w, h, color) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  const dot = (x, y, r, color) => {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    c.fill();
  };
  const rand = (i) => Math.abs(sin(i * 321.21 + 12.42) * 4123) % 1;
  const glow = (x, y, r, color) => {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, color.slice(0, 7) + "00");
    dot(x, y, r, g);
  };
  const txt = (s, x, y, size, col, max = 606) => {
    c.font = "900 " + size + "px 'PingFang SC',sans-serif";
    c.textBaseline = "middle";
    c.textAlign = "center";
    c.fillStyle = col;
    c.fillText(s, x, y, max);
  };
  const unit = (n) => Math.min(1, Math.max(0, n)),
    out = (n) => 1 - (1 - unit(n)) ** 3;
  function draw(t) {
    const a = (t * tau) / 4;
    c.save();
    c.clearRect(0, 0, 720, 405);
    const particle = art.kind === "粒子";
    if (!particle && id !== "lower") box(0, 0, 720, 405, ink);
    if (id === "aurora") {
      box(0, 0, 720, 405, "#0a0a20");
      c.globalCompositeOperation = "screen";
      for (let i = 0; i < 3; i++) {
        c.save();
        c.translate(355 + 260 * sin(a + i * 2), 190 + 110 * cos(a + i));
        c.rotate(0.55 * sin(a + i));
        c.scale(1.6, 0.67);
        glow(0, 0, 261, [tint, "#3accff", "#9748f9"][i]);
        c.restore();
      }
    } else if (id === "perspective") {
      glow(343, 129, 220, "#7c3fffad");
      c.strokeStyle = tint + "bb";
      c.lineWidth = 1.6;
      c.beginPath();
      for (let i = -12; i <= 12; i++) {
        c.moveTo(360 + i * 10, 144);
        c.lineTo(360 + i * 114, 420);
      }
      for (let i = 0; i < 16; i++) {
        const y = 144 + 270 * ((i + ((t * 3) % 1)) / 16) ** 2.4;
        c.moveTo(0, y);
        c.lineTo(720, y);
      }
      c.stroke();
      glow(356, 144, 87, "#ff945b");
    } else if (id === "bokeh") {
      for (let i = 0; i < 25; i++) {
        let x = rand(i) * 720 + sin(a + i) * 80,
          y = rand(40 + i) * 405 + cos(a + 0.5 * i) * 60;
        glow(
          x,
          y,
          72 + rand(i) * 90,
          [tint, "#3184ff", "#ff6b69", "#ffbb77"][i % 4] + "8d",
        );
      }
    } else if (id === "gradient") {
      const g = c.createLinearGradient(
        360 - 320 * cos(a),
        203 - 310 * sin(a),
        360 + 320 * cos(a),
        203 + 310 * sin(a),
      );
      g.addColorStop(0, tint);
      g.addColorStop(0.54, "hsl(" + (t * 90 + 187) + " 82% 62%)");
      g.addColorStop(1, "hsl(" + (t * 90 + 277) + " 84% 59%)");
      box(0, 0, 720, 405, g);
    } else if (id === "waves") {
      for (let i = 0; i < 6; i++) {
        c.beginPath();
        c.moveTo(0, 410);
        for (let x = 0; x <= 720; x += 5)
          c.lineTo(x, 153 + i * 41 + sin(x * 0.011 + a + i * 0.77) * 42);
        c.lineTo(720, 410);
        c.fillStyle = [
          tint,
          "#b1fbd2",
          "#61ddd9",
          "#24a2bf",
          "#3270a5",
          "#134a84",
        ][i];
        c.fill();
      }
    } else if (id === "ripple") {
      for (let i = 9; i > 0; i--) {
        const r = i * 41 * (1 + 0.075 * sin(a * 2 - i * 0.55));
        dot(360, 203, r, tint + "13");
        c.strokeStyle = tint + "77";
        c.lineWidth = 1.5;
        c.stroke();
      }
      dot(360, 203, 14, tint);
    } else if (particle) {
      for (let i = 0; i < 80; i++) {
        const p = ((t / 4) * (1 + (i % 2)) + rand(i + 87)) % 1,
          x = rand(i) * 780 - 30,
          y = p * 485 - 40,
          col = [tint, "#ff7457", "#ffcb53", "#65deda", "#ba92ff"][i % 5];
        if (id === "snow")
          dot(x + 25 * sin(a + i), y, 2 + rand(i + 7) * 5, i % 3 ? snow : tint);
        if (id === "flurry") {
          c.save();
          c.translate(x + sin(a + i) * 50, y);
          c.rotate(a * 3 + i);
          box(-6, -11, 15 * cos(a * 4 + i), 22, col);
          c.restore();
        }
        if (id === "stars" && i < 24) {
          c.save();
          c.translate(740 - p * 1000, x - 300 + p * 540);
          c.rotate(-0.49);
          const g = c.createLinearGradient(0, 0, 200, 0);
          g.addColorStop(0, tint);
          g.addColorStop(1, tint + "00");
          box(0, 0, 180, 3, g);
          dot(0, 0, 4, snow);
          c.restore();
        }
      }
    } else if (id === "lower") {
      const k = out((t % 4) * 2.1) * out((4 - (t % 4)) * 2.5);
      c.translate((k - 1) * 680, 0);
      box(56, 126, 608, 153, "#131b26");
      box(56, 126, 10, 153, tint);
      txt(text, 360, 184, 58, snow, 524);
      txt("AI   /   生活发现", 360, 248, 23, tint);
    } else if (id === "marquee") {
      c.rotate(-0.05);
      for (let j = 0; j < 3; j++) {
        box(-30, 37 + j * 120, 810, 105, j === 1 ? tint : "#243340");
        for (let i = -1; i < 4; i++)
          txt(
            "✦ " + text,
            180 + 345 * i + (((j === 1 ? -1 : 1) * t * 172.5) % 345),
            91 + j * 120,
            58,
            j === 1 ? ink : snow,
            308,
          );
      }
    } else if (id === "social") {
      const u = t % 4;
      if (u < 1.5) {
        box(0, 0, 720, 405, "#7838ee");
        c.translate(360, 202);
        const s = out(u * 2.4);
        c.scale(s, s);
        c.rotate(-0.12 * (1 - s));
        txt("你猜，这是？", 0, 0, 92, snow);
      } else if (u < 3) {
        const s = out((u - 1.5) * 2.4);
        c.translate(360, 202);
        c.scale(s, 0.85 + 0.15 * s);
        txt(text, 0, 0, 104, tint);
      } else {
        box(0, 0, 720, 405, tint);
        txt("亲自试试  ↗", 360, 202 + 88 * (1 - out((u - 3) * 3)), 88, ink);
      }
    } else if (id === "scramble" || id === "type" || id === "kinetic") {
      const chars = Array.from(text),
        size = Math.min(102, 623 / chars.length),
        u = t % 2;
      chars.forEach((letter, i) => {
        const p = unit((u - (i * 0.65) / chars.length) * 3.6),
          x = 360 + (i - (chars.length - 1) / 2) * size;
        if (id === "scramble") {
          const junk = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
          txt(
            p > 0.65
              ? letter
              : junk[Math.floor(rand(Math.floor(u * 25) + i) * 36)],
            x,
            205,
            size * 0.93,
            p > 0.65 ? snow : tint,
          );
        } else {
          c.save();
          const s =
            id === "kinetic" ? 1 - Math.exp(-5 * p) * cos(8 * p) : out(p);
          c.globalAlpha = unit(p * 2);
          c.translate(x, 205 + 54 * (1 - s));
          c.scale(0.73 + 0.27 * s, 0.73 + 0.27 * s);
          txt(
            letter,
            0,
            0,
            size * 0.94,
            i === chars.length - 1 || id === "kinetic" ? tint : snow,
          );
          c.restore();
        }
      });
    } else if (id === "loop" || id === "focus") {
      const u = t % 2,
        p = out(u * 2),
        f = out((2 - u) * 3);
      c.globalAlpha = p * f;
      c.filter = "blur(" + Math.round((1 - p * f) * 15) + "px)";
      txt(
        id === "loop" && t % 4 < 2 ? "今天玩什么？" : text,
        360,
        203 + (id === "loop" ? 100 : 30) * (f - p),
        100,
        tint,
      );
    } else {
      const k = (970 * (t % 2)) / 2 - 120;
      const g = c.createLinearGradient(k - 165, 0, k + 165, 0),
        base = id === "chroma" ? "#bb8aff" : id === "chrome" ? "#788898" : tint;
      g.addColorStop(0, base);
      g.addColorStop(0.5, id === "chroma" ? tint : snow);
      g.addColorStop(1, base);
      txt(text, 360, 201, 106, g);
    }
    c.restore();
  }
  return { draw, destroy: () => el.remove() };
}
