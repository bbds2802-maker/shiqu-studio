import { withCoal } from "./coal-export.mjs";
import { coalNotes, revealOf } from "./coal.mjs";
import { withArt, artNote } from "./motion-export.mjs";
import {
  withMotion,
  summary,
  normalizeMotion,
  openingText,
} from "./motion.mjs";
import {
  layoutOf,
  hasHost,
  presenterComposition,
  shootingPlan,
} from "./presenter.mjs";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { join } from "node:path";
import { homedir } from "node:os";
import { writeFile, readdir, rm, mkdir } from "node:fs/promises";
import { studio } from "./analysis.mjs";
const run = promisify(execFile);
const om =
  process.env.STUDIO_OM ||
  join(homedir(), ".agents/skills/huashu-motion/bin/om");
const fps = 24;
const local = [
  "-protocol_whitelist",
  "file,pipe",
  "-format_whitelist",
  "mov,matroska,webm,avi,flv,mpeg,mpegts,ogg,wav,aiff,flac,mp3,aac",
];
const cmd = (bin, args, cwd, options = {}) =>
  run(bin, args.map(String), {
    cwd,
    timeout: 900000,
    maxBuffer: 32e6,
    ...options,
  });
const ff = (cwd, ...args) =>
  cmd("ffmpeg", ["-nostdin", "-v", "error", "-y", ...args], cwd);
const ensure = (ok, message) => {
  if (!ok) throw Error(message);
};
export async function probe(path, kind) {
  const { stdout } = await cmd("ffprobe", [
    "-v",
    "error",
    ...local,
    "-show_entries",
    "format=duration:stream=codec_type,width,height",
    "-of",
    "json",
    path,
  ]).catch(() => {
    throw Error("无法读取素材，请使用常规视频或音频文件。");
  });
  const r = JSON.parse(stdout),
    audio = r.streams.some((s) => s.codec_type === "audio"),
    v = r.streams.find((s) => s.codec_type === "video");
  let duration = Number(r.format?.duration);
  // Chromium MediaRecorder can emit unindexed WebM without a duration field.
  if (!duration && kind === "host" && v && audio) {
    const { stdout: times } = await cmd(
      "ffmpeg",
      [
        "-nostdin",
        "-v",
        "error",
        ...local,
        "-i",
        path,
        "-t",
        "181",
        "-map",
        "0:v:0",
        "-c",
        "copy",
        "-f",
        "null",
        "-",
        "-progress",
        "pipe:1",
      ],
      undefined,
      { timeout: 30000 },
    );
    duration =
      Number([...times.matchAll(/out_time_us=(\d+)/g)].at(-1)?.[1]) / 1e6;
  }
  ensure(duration > 0 && duration <= 600, "素材需为 10 分钟以内的有效片段");
  ensure(
    ["video", "host"].includes(kind)
      ? v && v.width * v.height < 35000000
      : audio,
    ["video", "host"].includes(kind) ? "未找到可用的视频画面" : "未找到音轨",
  );
  return { duration, audio };
}
// Estimate activity and its centre at 4 samples per second. Cap changes so a hard cut doesn't win by itself.
async function activity(path) {
  const { stdout: b } = await cmd(
    "ffmpeg",
    [
      "-nostdin",
      "-v",
      "error",
      ...local,
      "-i",
      path,
      "-an",
      "-vf",
      "fps=4,scale=64:64,format=gray",
      "-f",
      "rawvideo",
      "-",
    ],
    studio,
    { encoding: "buffer" },
  );
  const out = [];
  for (let i = 4096; i < b.length; i += 4096) {
    let x = 0,
      y = 0,
      sum = 0;
    for (let p = 0; p < 4096; p++) {
      const diff = Math.max(0, Math.abs(b[i + p] - b[i + p - 4096]) - 10);
      sum += diff;
      x += diff * (p % 64);
      y += diff * Math.floor(p / 64);
    }
    out.push({
      t: i / 16384,
      w: Math.min(sum, 30000),
      x: sum ? x / sum / 64 : 0.5,
      y: sum ? y / sum / 64 : 0.5,
    });
  }
  return out;
}
const round = (n) => Math.round(n * 1000) / 1000;
export function match(shots, clips, samples) {
  ensure(
    shots.length > 0 && shots.length <= 32 && clips.length,
    "请提供 1–32 个分镜和至少一条录屏。",
  );
  let elapsed = 0;
  const durations = shots.map((s) => s.end - s.start);
  const total = durations.reduce((a, b) => a + b, 0);
  ensure(
    total <= 180 && durations.every((t) => t >= 0.5),
    "单个镜头至少 0.5 秒，成片最长 180 秒。",
  );
  return shots.map((s, i) => {
    const k = Math.floor((i * clips.length) / shots.length),
      c = clips[k],
      from = Math.ceil((k * shots.length) / clips.length),
      to = Math.ceil(((k + 1) * shots.length) / clips.length);
    const group = durations.slice(from, to).reduce((a, b) => a + b, 0);
    const begin =
      (durations.slice(from, i).reduce((a, b) => a + b, 0) * c.duration) /
      group;
    const span = (durations[i] * c.duration) / group,
      len = Math.min(span, durations[i]);
    const points = samples[k].filter((p) => p.t >= begin && p.t < begin + span);
    let start = begin,
      best = -1,
      focus = { x: 0.5, y: 0.5 };
    for (let t = begin; t <= begin + span - len + 0.001; t += 0.25) {
      let x = 0,
        y = 0,
        score = 0;
      for (const p of points)
        if (p.t >= t && p.t < t + len) {
          score += p.w;
          x += p.w * p.x;
          y += p.w * p.y;
        }
      if (score > best) {
        best = score;
        start = t;
        if (score) focus = { x: round(x / score), y: round(y / score) };
      }
    }
    const result = {
      clip: c.id,
      offset: round(start),
      length: round(len),
      ...focus,
      zoom: best > 5000,
      seconds: round(durations[i]),
      start: round(elapsed),
    };
    elapsed += durations[i];
    return result;
  });
}
export async function plan(d, clips, path) {
  ensure(
    clips.length && clips.length <= d.shots.length,
    "录屏数量不能超过分镜数，单条长录屏也可以。",
  );
  const samples = [];
  for (const c of clips) samples.push(await activity(path(c.id)));
  return match(d.shots, clips, samples);
}
const escape = (x) =>
  String(x ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const stamp = (n) =>
  new Date(Math.round(n * 1000)).toISOString().slice(11, 23).replace(".", ",");
export function subtitles(shots) {
  const cues = [];
  for (const s of shots) {
    const text = String(s.voice || "")
      .replace(/[（(](?:停|顿|留白|轻声|笑)[^()（）]*[）)]/g, "")
      .trim();
    const units = text.match(/[^，。！？；、,\n!?]+[，。！？；、,\n!?]*/gu) || [
      text,
    ];
    const lines = [];
    for (let word of units) {
      if (lines.length && Array.from(lines.at(-1) + word).length <= 15)
        lines[lines.length - 1] += word;
      else {
        const chars = Array.from(word);
        while (chars.length)
          lines.push(
            chars
              .splice(0, Math.ceil(chars.length / Math.ceil(chars.length / 15)))
              .join(""),
          );
      }
    }
    if (!text) continue;
    const from =
      s.start +
      Math.min(
        Math.max(0, Number(s.delay) || 0),
        Math.max(0, s.end - s.start - 0.5),
      );
    let t = from;
    const size = lines.reduce((a, b) => a + b.length, 0);
    for (const line of lines) {
      const end = t + ((s.end - from) * line.length) / size;
      cues.push({ start: t, end, line });
      t = end;
    }
  }
  return cues;
}
export const srt = (shots) =>
  subtitles(shots)
    .map(
      (c, i) => `${i + 1}\n${stamp(c.start)} --> ${stamp(c.end)}\n${c.line}\n`,
    )
    .join("\n");
function composition(d, shots, duration) {
  const cues = subtitles(shots),
    title = Array.from(
      normalizeMotion(d.motion).hook ? openingText(d) : d.cover || d.name,
    )
      .slice(0, 22)
      .join("");
  const timeData = JSON.stringify({
    shots: shots.map((s) => [s.start, s.end, !!s.zoom, s.x, s.y]),
    cues: cues.map((c) => [c.start, c.end]),
    duration,
  });
  return `<!doctype html><html lang="zh" data-om-signature="off"><meta charset="utf-8"><script src="vendor/gsap.min.js"></script>
<style>
*{box-sizing:border-box}body{margin:0}#film{width:720px;height:1280px;background:#102a27;color:#fbfff2;font-family:"PingFang SC",sans-serif;position:relative;overflow:hidden}
header{position:absolute;top:60px;left:42px;color:#c8ff82;font-size:25px;font-weight:600;letter-spacing:3px}
h1{margin:0;position:absolute;left:38px;top:105px;line-height:1.13;width:644px;overflow-wrap:anywhere;font-size:${title.length > 11 ? 48 : 55}px}
#stage{position:absolute;top:238px;left:24px;width:672px;height:756px;overflow:hidden;background:#0b211f;border-radius:28px}
#camera,video{width:100%;height:100%;object-fit:contain}
.step{position:absolute;right:42px;top:58px;color:#c8ff82;font-size:28px;font-variant-numeric:tabular-nums}
.cue{position:absolute;top:1024px;left:36px;width:648px;font-weight:600;font-size:41px;text-align:center;line-height:1.35;overflow-wrap:anywhere}
.step,.cue{visibility:hidden}
#bar{position:absolute;top:1150px;left:50px;width:620px;height:6px;background:#35554c;border-radius:6px;overflow:hidden}
#fill{background:#c8ff82;width:100%;height:100%;transform-origin:left}
</style>
<div id="film" data-composition-id="film" data-om-signature="off" data-width="720" data-height="1280" data-duration="${duration}">
<header data-om-id="series">✳ AI 生活发现</header><h1 data-om-id="title">${escape(title)}</h1>
<div id="stage" data-om-id="stage"><div id="camera"><video id="screen" data-start="0" data-duration="${duration}" data-media-start="0" data-track-index="1" muted playsinline src="assets/base.mp4"></video></div></div>
${shots.map((s, i) => `<div class="step" id="s${i}">${String(i + 1).padStart(2, "0")} / ${String(shots.length).padStart(2, "0")}</div>`).join("")}
${cues.map((c, i) => `<div class="cue" id="c${i}" data-om-id="caption${i}">${escape(c.line)}</div>`).join("")}
<div id="bar"><div id="fill"></div></div></div>
<script>
const {shots,cues,duration}=${timeData},tl=gsap.timeline({paused:true});
window.__timelines={film:tl};
const tween=(el,a,b,t,d,ease="power2.out")=>tl.fromTo(el,a,{...b,duration:d,ease,immediateRender:false},t);
tween("h1",{y:28},{y:0},0,.42);tween("#stage",{scale:.86,y:54},{scale:1,y:0},0,.54);
tween("#fill",{scaleX:0},{scaleX:1},0,duration,"none");
shots.forEach(([a,b,z,x,y],i)=>{
 tl.addLabel("scene:shot"+i,a);
 tl.set("#s"+i,{autoAlpha:1},a).set("#s"+i,{autoAlpha:0},b);
 tl.set("#camera",{transformOrigin:(x*100)+"% "+(y*100)+"%",scale:1},a);
 if(z)tween("#camera",{scale:1},{scale:1.13},a+(b-a)*.15,(b-a)*.63,"power1.inOut");
 if(i)tween("#stage",{y:9},{y:0},a,.22);
});
cues.forEach(([a,b],i)=>{
 tl.set("#c"+i,{autoAlpha:1},a).set("#c"+i,{autoAlpha:0},b);
 tween("#c"+i,{y:6},{y:0},a,Math.min(.17,b-a));
});
</script></html>`;
}

export function validate(d, options, assets) {
  const { rows, voice, music } = options;
  ensure(
    Array.isArray(rows) &&
      rows.length &&
      rows.length === d.shots.length &&
      rows.length <= 32,
    "请先完成分镜匹配。",
  );
  const asset = (id, kind) =>
    assets.find((a) => a.id === id && a.kind === kind);
  ensure(
    (voice === "host" && asset(options.host, "host")?.audio) ||
      ["silent", "original", "say"].includes(voice) ||
      asset(voice, "voice"),
    "请选择可用口播。",
  );
  ensure(
    ["none", "builtin"].includes(music) || asset(music, "music"),
    "请选择可用配乐。",
  );
  let sum = 0;
  for (const r of rows) {
    const c = asset(r.clip, "video");
    ensure(
      c &&
        [r.x, r.y, r.offset, r.length, r.seconds].every(Number.isFinite) &&
        r.x >= 0 &&
        r.x <= 1 &&
        r.y >= 0 &&
        r.y <= 1 &&
        r.offset >= 0 &&
        r.offset < c.duration &&
        r.length > 0 &&
        r.offset + r.length <= c.duration + 0.01 &&
        r.seconds >= 0.5,
      "请检查素材、起点和截取时长是否有效。",
    );
    sum += r.seconds;
  }
  if (hasHost(d)) {
    ensure(
      options.host || options.guide === true,
      "请添加真人视频，或选择先导出走位样片。",
    );
    if (options.host) {
      const a = asset(options.host, "host");
      ensure(
        a &&
          Number.isFinite(options.hostStart) &&
          options.hostStart >= 0 &&
          options.hostStart < a.duration,
        "请选择真人视频和有效起点",
      );
      ensure(
        !["say"].includes(voice) && !asset(voice, "voice"),
        "有真人镜头时，请选真人原声、录屏原声或仅字幕，防止口型错位。",
      );
      ensure(
        a.duration - options.hostStart + 0.025 >= sum,
        "真人视频不够长，请录制覆盖整期的口播，或缩短分镜。",
      );
    }
  } else
    ensure(!options.host && voice !== "host", "请先在编辑稿件里设置出镜镜头。");
  ensure(sum <= 180, "成片最长 180 秒");
  ensure(
    voice !== "original" || rows.some((r) => asset(r.clip, "video").audio),
    "录屏没有音轨，请改用字幕或配音",
  );
  ensure(
    !asset(voice, "voice") || asset(voice, "voice").duration <= 180,
    "口播最长 180 秒",
  );
}
export async function produce(dir, d, options, assets, path, progress) {
  validate(d, options, assets);
  const { voice, rows } = options;
  const get = (id) => assets.find((a) => a.id === id);
  const work = join(dir, "cut");
  await mkdir(dir, { recursive: true, mode: 0o700 });
  progress("准备时间线");
  await cmd(om, ["new", work], dir);
  const total = rows.reduce((a, r) => a + r.seconds, 0);
  const staged = hasHost(d) || (Number.isInteger(d.reveal) && d.reveal >= 0);
  let planned = 0;
  const scale = get(voice) ? get(voice).duration / total : 1;
  const shots = [];
  let frames = 0;
  for (const [i, r] of rows.entries()) {
    progress(`剪辑录屏 · ${i + 1} / ${rows.length}`);
    const s = d.shots[i],
      c = get(r.clip);
    const spoken = String(s.voice || "")
      .replace(/[（(][^()（）]*[）)]/g, "")
      .trim();
    let seconds = r.seconds * scale;
    const speech = voice === "say" && spoken;
    if (speech) {
      await writeFile(join(work, "text.txt"), spoken);
      await cmd(
        "/usr/bin/say",
        ["-v", "Tingting", "-r", "195", "-o", "line.aiff", "-f", "text.txt"],
        work,
      );
      seconds = Math.max(
        seconds,
        (await probe(join(work, "line.aiff"), "voice")).duration + 0.12,
      );
    }
    planned += seconds;
    const n = Math.round(planned * fps) - frames;
    ensure(
      n >= 8 && frames + n <= 180 * fps,
      "请调整口播长度或分镜时长，单镜至少 1/3 秒，成片最长 180 秒。",
    );
    shots.push({ ...s, ...r, start: frames / fps, end: (frames + n) / fps });
    frames += n;
    const len = Math.min(n / fps, r.length);
    const w = staged ? 720 : 672,
      h = staged ? (layoutOf(d, i) === "split" ? 640 : 1280) : 756;
    const size =
      `scale=${w}:${h}:force_original_aspect_ratio=decrease:force_divisible_by=2,pad=${w}:${h}:(ow-iw)/2:(oh-ih)/2:color=0x102231` +
      (h === 640 ? ",scale=720:1280" : "");
    const original = voice === "original" && c.audio;
    const audio = speech
      ? ["-i", "line.aiff"]
      : original
        ? []
        : ["-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo"];
    await ff(
      work,
      "-ss",
      r.offset,
      ...local,
      "-i",
      path(c.id),
      ...audio,
      "-map",
      "0:v:0",
      "-map",
      original ? "0:a:0" : "1:a:0",
      "-vf",
      `trim=duration=${len},setpts=PTS-STARTPTS,fps=${fps},${size},setsar=1,tpad=stop_mode=clone:stop_duration=${n / fps},trim=end_frame=${n}`,
      "-af",
      `aresample=48000,atrim=duration=${original ? len : n / fps},asetpts=PTS-STARTPTS,apad,atrim=duration=${n / fps}`,
      "-ac",
      "2",
      "-c:a",
      "pcm_s16le",
      "-pix_fmt",
      "yuv420p",
      "-c:v",
      "libx264",
      "-crf",
      "16",
      "-preset",
      "veryfast",
      "-t",
      n / fps,
      `clip${i}.mov`,
    );
  }
  const duration = frames / fps;
  if (options.host) {
    progress("同步真人视频与口播");
    await ff(
      work,
      "-ss",
      options.hostStart,
      ...local,
      "-i",
      path(options.host),
      "-map",
      "0:v:0",
      "-map",
      "0:a:0?",
      "-vf",
      "fps=24,scale=720:1280:force_original_aspect_ratio=increase:force_divisible_by=2,crop=720:1280,setsar=1,tpad=stop_mode=clone:stop_duration=0.1",
      "-t",
      duration,
      "-c:v",
      "libx264",
      "-pix_fmt",
      "yuv420p",
      "-preset",
      "veryfast",
      "-crf",
      17,
      "-c:a",
      "aac",
      "-ar",
      48000,
      "assets/speaker.mp4",
    );
  }
  await writeFile(
    join(work, "list.txt"),
    shots.map((_, i) => `file 'clip${i}.mov'`).join("\n"),
  );
  await ff(
    work,
    "-f",
    "concat",
    "-safe",
    "1",
    "-i",
    "list.txt",
    "-c:v",
    "copy",
    "-an",
    "assets/base.mp4",
    "-vn",
    "-c:a",
    "pcm_s16le",
    "speech.wav",
  );
  const notes = shots
    .map(
      (s, i) =>
        `${i + 1}. ${round(s.start)}–${round(s.end)} 秒 ${s.purpose}\n画面 ${s.visual}\n口播 ${s.voice}\n声音 ${s.sound}\n素材 ${get(s.clip).name} · 从 ${s.offset} 秒截取 ${s.length} 秒`,
    )
    .join("\n\n");
  const cues = subtitles(shots);
  const html = staged
    ? presenterComposition(d, shots, duration, cues, escape, options)
    : composition(d, shots, duration);
  return finish({
    dir,
    work,
    d,
    shots,
    duration,
    cues,
    html,
    notes,
    options,
    path,
    progress,
    get,
    subtitleText: srt(shots),
  });
}

// One uninterrupted phone take. Never substitute an example or a reference for the user's own footage.
export async function produceTalk(
  dir,
  original,
  options,
  assets,
  path,
  progress,
) {
  const { planTalk, cuesToSrt } = await import("./talkcut.mjs");
  const { duration } = assets.find((a) => a.id === options.host);
  const work = join(dir, "cut"),
    file = path(options.host);
  await mkdir(dir, { recursive: true, mode: 0o700 });
  const plan = await planTalk(original, file, duration, progress);
  progress("准备竖屏画面和真人原声");
  await cmd(om, ["new", work], dir);
  await ff(
    work,
    ...local,
    "-i",
    file,
    "-map",
    "0:v:0",
    "-an",
    "-vf",
    "fps=24,scale=720:1280:force_original_aspect_ratio=decrease:force_divisible_by=2,pad=720:1280:(ow-iw)/2:(oh-ih)/2:color=0x102231,setsar=1,tpad=stop_mode=clone:stop_duration=1",
    "-t",
    duration,
    "-c:v",
    "libx264",
    "-pix_fmt",
    "yuv420p",
    "-crf",
    17,
    "-preset",
    "veryfast",
    "assets/base.mp4",
    "-map",
    "0:a:0",
    "-vn",
    "-af",
    "aresample=48000:async=1:first_pts=0",
    "-ac",
    2,
    "-c:a",
    "pcm_s16le",
    "speech.wav",
  );
  const reveal = revealOf(original);
  const shots = plan.shots.map((s, i) => ({
    ...s,
    layout: "screen",
    zoom: i !== reveal && i % 2 === 1,
    x: 0.5,
    y: 0.38,
  }));
  const d = { ...original, reveal, shots };
  const cues = plan.cues;
  const html = presenterComposition(
    d,
    shots,
    duration,
    cues,
    escape,
    {},
  ).replace(
    "</style>",
    ".badge{top:75px!important;font-size:48px!important;line-height:1.2!important}.caption span{font-size:38px;max-width:100%;border-bottom:4px solid #d4fa75}#zoom{transform-origin:50% 38%}</style>",
  );
  const notes = plan.method + "。使用单条原声视频，不添加参考片或额外录屏。";
  await finish({
    dir,
    work,
    d,
    shots,
    duration,
    cues,
    html,
    notes,
    options,
    path,
    progress,
    subtitleText: cuesToSrt(cues),
    solo: true,
  });
  return { duration, method: plan.method };
}

async function finish({
  dir,
  work,
  d,
  shots,
  duration,
  cues,
  html,
  notes,
  options,
  path,
  progress,
  subtitleText,
  solo,
  get = () => null,
}) {
  const { voice, music } = options;
  const animated = withMotion(html, d, shots, cues, duration);
  const art = await withArt(animated, d, shots, work);
  await writeFile(
    join(work, "index.html"),
    await withCoal(art, d, shots, work),
  );
  const plan = solo
    ? shots
        .map((s, i) =>
          [
            i + 1,
            round(s.start) + "–" + round(s.end) + " 秒",
            s.voice || "停顿",
          ].join(" · "),
        )
        .join("\n")
    : shootingPlan(d, shots);
  await writeFile(
    join(dir, "treatment.md"),
    [
      "# " + d.name,
      d.show?.name || d.style?.name || "AI 生活发现",
      plan,
      "## 动效",
      summary(d.motion),
      artNote(d),
      coalNotes(d, shots),
      "## 素材与剪辑",
      notes,
      d.checklist,
    ]
      .filter(Boolean)
      .join("\n\n"),
  );
  progress("Huashu Motion · 合成画面、运镜与字幕");
  await cmd(
    om,
    ["render", work, "--fps", fps, "--workers", "3", "--silent"],
    dir,
  );
  const film = (await readdir(join(work, "out"))).find((f) =>
    f.endsWith(".mp4"),
  );
  ensure(film, "没有生成视频，请检查 Huashu Motion 环境");
  progress("混音与打包");
  const args = [
    "-i",
    join(work, "out", film),
    ...local,
    "-i",
    voice === "host"
      ? join(work, "assets/speaker.mp4")
      : get(voice)
        ? path(voice)
        : join(work, "speech.wav"),
  ];
  const filters = [
    "[1:a]aresample=48000,apad,atrim=duration=" + duration + "[main]",
  ];
  let mix = "[main]",
    idx = 2;
  if (music !== "none") {
    args.push(
      "-stream_loop",
      "-1",
      ...local,
      "-i",
      music === "builtin" ? join(studio, "music.wav") : path(music),
    );
    filters.push(
      `[${idx++}:a]atrim=duration=${duration},volume=0.14,afade=t=out:st=${Math.max(0, duration - 0.7)}:d=0.7[bg]`,
    );
    mix += "[bg]";
  }
  if (options.pop) {
    for (const s of shots.slice(1)) {
      args.push("-i", join(studio, "pop.wav"));
      filters.push(
        `[${idx}:a]volume=0.25,adelay=${Math.round(s.start * 1000)}:all=1[p${idx}]`,
      );
      mix += `[p${idx++}]`;
    }
  }
  filters.push(
    `${mix}amix=inputs=${idx - 1}:duration=first:normalize=0,alimiter=limit=0.94:level=false[master]`,
  );
  await ff(
    dir,
    ...args,
    "-filter_complex",
    filters.join(";"),
    "-map",
    "0:v:0",
    "-map",
    "[master]",
    "-c:v",
    "copy",
    "-c:a",
    "aac",
    "-b:a",
    "192k",
    "-t",
    duration,
    "-movflags",
    "+faststart",
    "film.mp4",
  );
  await ff(
    dir,
    "-ss",
    Math.min(0.7, duration / 2),
    "-i",
    "film.mp4",
    "-frames:v",
    "1",
    "-q:v",
    "2",
    "cover.jpg",
  );
  await writeFile(join(dir, "captions.srt"), subtitleText);
  await writeFile(
    join(dir, "post.txt"),
    [
      d.name,
      d.copy,
      d.tags,
      d.product?.site ? "产品入口（发布前核对） " + d.product.site : "",
      d.alternatives && "备选标题\n" + d.alternatives,
      d.source && "核对来源\n" + d.source,
    ]
      .filter(Boolean)
      .join("\n\n"),
  );
  await cmd(
    "/usr/bin/zip",
    [
      "-q",
      "-0",
      "kit.zip",
      "cover.jpg",
      "captions.srt",
      "post.txt",
      "film.mp4",
      "treatment.md",
    ],
    dir,
  );
  await rm(work, { recursive: true, force: true });
  return duration;
}
