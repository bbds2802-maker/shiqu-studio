import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { readFile, readdir, stat, copyFile, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { lookup } from "node:dns/promises";
import { isIP, BlockList } from "node:net";
export const studio = fileURLToPath(new URL(".", import.meta.url));
export const engine = resolve(studio, "../.workbench/engine");
const run = promisify(execFile);
export const speakReady = () =>
  ["small.bin", "whisper-cli"].every((a) => existsSync(join(engine, a)));
const nets = new BlockList();
for (const pair of [
  "0.0.0.0/8",
  "10.0.0.0/8",
  "100.64.0.0/10",
  "127.0.0.0/8",
  "169.254.0.0/16",
  "172.16.0.0/12",
  "192.168.0.0/16",
  "224.0.0.0/3",
  "::/128",
  "::1/128",
  "fc00::/7",
  "fe80::/10",
  "ff00::/8",
]) {
  const [ip, len] = pair.split("/");
  nets.addSubnet(ip, +len, ip.includes(":") ? "ipv6" : "ipv4");
}
export function link(s) {
  try {
    const u = new URL(s);
    if (
      !["http:", "https:"].includes(u.protocol) ||
      u.username ||
      u.password ||
      u.port ||
      !u.hostname.includes(".") ||
      isIP(u.hostname) ||
      /(\.local|\.internal|\.localhost)$/i.test(u.hostname)
    )
      return "";
    return u.href;
  } catch {
    return "";
  }
}
export function urls(text) {
  return [
    ...new Set(
      (
        text.match(
          /https?:\/\/[^\s<>"'，。！？、；）】《》\u4e00-\u9fff]+/gi,
        ) || []
      )
        .map((v) => link(v.replace(/[,.!?;:)\]]+$/, "")))
        .filter(Boolean),
    ),
  ];
}
export const safeLogUrl = (s) => {
  const u = link(s);
  if (!u) return "";
  const x = new URL(u);
  x.hash = "";
  for (const k of [...x.searchParams.keys()])
    if (/token|key|auth|secret|sign|session|code|^utm_/i.test(k))
      x.searchParams.delete(k);
  return x.href;
};
export function candidates(frames, description = "", voice = []) {
  const items = new Map();
  function add(name, url, source, time, context) {
    const k = url || name;
    if (!k || items.has(k) || items.size >= 40) return;
    items.set(k, {
      name: name?.slice(0, 75) || new URL(url).hostname,
      url,
      source,
      time,
      context: context.slice(0, 190),
      stage: "待核对",
    });
  }
  function find(lines, source, time) {
    const txt = lines.join(" · ");
    for (const [i, v] of lines.entries()) {
      const list = urls(v);
      if (!list.length)
        for (const m of v.matchAll(
          /\b(?:[a-z0-9-]+\.)+(?:ai|com|app|cn|io|org|net|fun|tools|dev|co|cc|me|xyz|games|game|so|site|design|art|tech|run|sh|gg|world|pro|vip|online|cloud|top|love|space|studio|link|life)\b(?:\/[a-z0-9_./?=&%-]*)?/gi,
        )) {
          const a = link("https://" + m[0]);
          if (a) list.push(a);
        }
      for (const a of list) {
        const label = lines[i - 1] || "";
        add(
          label.length <= 28 && !label.includes("/") ? label : "",
          safeLogUrl(a),
          source,
          time,
          txt,
        );
      }
      for (const m of v.matchAll(
        /(?:产品名|网站名|应用名|叫做|名叫|名字叫|推荐一款|这款工具叫|这个网站叫|打开|搜一下)[为是：:\s《「“]*([a-zA-Z][\w-]{1,25}|[\u4e00-\u9fff]{2,10})/g,
      ))
        add(m[1], "", source, time, v);
    }
  }
  const repos = new Map();
  for (const f of frames) {
    find(f.lines, "画面", f.time);
    for (const line of f.lines) {
      const m = line
        .trim()
        .match(/^([a-z0-9][a-z0-9-]{1,38})\/([a-z][\w.-]{2,70})$/i);
      if (!m) continue;
      const row = repos.get(m[0]) || { time: f.time, name: m[2], count: 0 };
      row.count++;
      repos.set(m[0], row);
    }
  }
  for (const [slug, row] of repos)
    if (
      row.count >= 2 &&
      !Array.from(repos.values()).some(
        (r) => r.name === row.name && r.count > row.count,
      )
    )
      add(
        row.name,
        "",
        "仓库名候选",
        row.time,
        slug + " · 画面多次出现，请核对项目地址",
      );
  find(description.split("\n"), "简介", null);
  voice.forEach((v) => find([v.text], "口播", v.time));
  const all = [...items.values()];
  return all.filter(
    (x) => x.url || !all.some((y) => y.url && x.name === y.name),
  );
}
function records(s) {
  return s
    .trim()
    .split("\n")
    .filter(Boolean)
    .map((x) => JSON.parse(x));
}
export async function analyze(job, dir, progress) {
  const exec = async (bin, args, timeout = 180000) =>
    run(bin, args, {
      cwd: dir,
      maxBuffer: 24e6,
      timeout,
      killSignal: "SIGKILL",
    });
  const ff = (...args) =>
    exec("ffmpeg", [
      "-nostdin",
      "-y",
      "-hide_banner",
      "-protocol_whitelist",
      "file,pipe",
      "-format_whitelist",
      "mov,matroska,webm,avi,flv,mpeg,mpegts,ogg",
      "-i",
      "input",
      ...args,
    ]);
  const result = {
    frames: [],
    voice: [],
    sounds: [],
    warnings: [],
    cuts: [],
    description: "",
    duration: 0,
  };
  if (job.url && !existsSync(join(dir, "input"))) {
    progress("读取分享页");
    const host = new URL(job.url).hostname;
    const ips = await lookup(host, { all: true }).catch(() => []);
    if (
      !ips.length ||
      ips.some((i) => nets.check(i.address, i.family === 6 ? "ipv6" : "ipv4"))
    )
      throw Error("链接域名不可用，请检查网址或直接补传视频。");
    const supported =
      /(^|\.)(youtube\.com|youtu\.be|bilibili\.com|b23\.tv|xiaohongshu\.com|xhslink\.com|douyin\.com|iesdouyin\.com|vimeo\.com|tiktok\.com|instagram\.com|twitter\.com|x\.com|kuaishou\.com|weibo\.com|weibo\.cn|redd\.it|reddit\.com)$/i;
    if (
      !supported.test(host) &&
      !/\.(mp4|webm|m4v|mov)$/i.test(new URL(job.url).pathname)
    )
      throw Error("暂未接入该分享站。已保留链接，可补传授权视频。");
    const base = [
      "--ignore-config",
      "--no-playlist",
      "--no-cache-dir",
      "--socket-timeout",
      "12",
      "--retries",
      "1",
      "--no-warnings",
      "--no-progress",
      "--max-filesize",
      "300M",
      "--match-filter",
      "!is_live & duration <=? 600",
      "-f",
      "b[height<=1080]/bv[height<=1080]+ba/b",
      "--write-info-json",
      "--no-write-playlist-metafiles",
      "-o",
      "source.%(ext)s",
      "--",
      job.url,
    ];
    let problem = "";
    await exec("yt-dlp", base, 240000).catch((e) => {
      const msg = String(e.stderr || "");
      problem =
        e.code === "ENOENT"
          ? "本机缺少 yt-dlp，请检查安装或上传原片。"
          : e.killed ||
              /timed out|network is unreachable|connection reset/i.test(msg)
            ? "读取超时或网络异常，请重试或补传。"
            : /login|sign in|cookies|403|401|captcha/i.test(msg)
              ? "平台需要登录或限制公开访问，请补传授权视频。"
              : /404|not found|removed|private|unavailable/i.test(msg)
                ? "视频不可用，可能已设为私密或链接失效，请更新链接或补传。"
                : /unsupported url/i.test(msg)
                  ? "暂不支持这个分享页，请复制视频直达链接或补传。"
                  : "";
    });
    const files = await readdir(dir);
    const info = JSON.parse(
      await readFile(join(dir, "source.info.json"), "utf8").catch(() => "{}"),
    );
    result.title = info.title?.slice(0, 140);
    result.description = (info.description || "").slice(0, 5000);
    result.track = [info.artist, info.track].filter(Boolean).join(" · ");
    await rm(join(dir, "source.info.json"), { force: true });
    const src = files.find((s) =>
      /^source\.(mp4|webm|mov|mkv|m4v|flv)$/i.test(s),
    );
    if (!src) {
      if (!result.title && !result.description)
        throw Error(
          problem ||
            "暂时读不到原片，可能需要登录、链接过期或平台不支持。请补传视频。",
        );
      return {
        ...result,
        partial: true,
        problem,
        products: candidates([], result.description),
      };
    }
    if ((await stat(join(dir, src))).size > 315e6)
      throw Error("文件超过 300 MB，请上传短片。");
    await copyFile(join(dir, src), join(dir, "input"));
    await rm(join(dir, src));
  }
  progress("检查视频");
  const probe = JSON.parse(
    (
      await exec("ffprobe", [
        "-v",
        "error",
        "-protocol_whitelist",
        "file,pipe",
        "-format_whitelist",
        "mov,matroska,webm,avi,flv,mpeg,mpegts,ogg",
        "-show_entries",
        "format=duration:stream=codec_type,width,height",
        "-of",
        "json",
        "input",
      ]).catch(() => {
        throw Error("视频格式无法识别，请补传 MP4、MOV 或 WebM。");
      })
    ).stdout,
  );
  const vid = probe.streams.find((s) => s.codec_type === "video");
  const seconds = +probe.format.duration;
  if (
    !vid ||
    !(seconds > 0 && seconds <= 600) ||
    vid.width * vid.height > 35000000
  )
    throw Error("请使用 10 分钟以内的普通视频文件。");
  Object.assign(result, {
    duration: seconds,
    width: vid.width,
    height: vid.height,
    audio: probe.streams.some((s) => s.codec_type === "audio"),
  });
  progress("生成预览与关键帧");
  const gap = Math.max(0.65, seconds / 96);
  const video = await ff(
    "-map",
    "0:v:0",
    "-map",
    "0:a:0?",
    "-t",
    String(seconds),
    "-vf",
    "scale=1080:1080:force_original_aspect_ratio=decrease:force_divisible_by=2,setsar=1,fps=25,scdet=threshold=2.5",
    "-c:v",
    "libx264",
    "-threads",
    "4",
    "-crf",
    "23",
    "-pix_fmt",
    "yuv420p",
    "-preset",
    "veryfast",
    "-c:a",
    "aac",
    "-movflags",
    "+faststart",
    "preview.mp4",
  );
  result.cuts = [...video.stderr.matchAll(/scd\.time:\s*([\d.]+)/g)]
    .map((m) => +m[1])
    .filter((t) => t > 0)
    .slice(0, 500);
  const frames = (
    await ff(
      "-an",
      "-vf",
      "select='isnan(prev_selected_t)+lt(t,5)*gte(t-prev_selected_t,0.55)+gte(t-prev_selected_t," +
        gap +
        ")+gt(scene,0.07)*gte(t-prev_selected_t,0.4)',scale=1024:1024:force_original_aspect_ratio=decrease,showinfo",
      "-fps_mode",
      "vfr",
      "-q:v",
      "3",
      "-frames:v",
      "220",
      "f%03d.jpg",
    )
  ).stderr;
  const times = [...frames.matchAll(/pts_time:\s*([\d.]+)/g)].map((m) => +m[1]);
  const names = (await readdir(dir))
    .filter((x) => /^f\d+\.jpg$/.test(x))
    .sort();
  result.frames = names.map((file, i) => ({
    file,
    time: times[i] ?? i * gap,
    lines: [],
  }));
  const inspect = join(engine, "inspect");
  progress("识别画面文字和二维码");
  for (let i = 0; i < names.length; i += 30) {
    const page = names.slice(i, i + 30);
    try {
      const out = records((await exec(inspect, ["text", ...page])).stdout);
      out.forEach((r, j) => {
        result.frames[i + j].lines = r.lines
          .slice(0, 40)
          .map((l) => l.slice(0, 250));
      });
    } catch {
      result.warnings.push("部分画面识字不可用，请查看原帧。");
      break;
    }
  }
  if (result.audio) {
    progress("分析声音变化");
    await ff(
      "-vn",
      "-ac",
      "1",
      "-ar",
      "16000",
      "-c:a",
      "pcm_s16le",
      "sound.wav",
    );
    try {
      result.sounds = records(
        (await exec(inspect, ["audio", "sound.wav"])).stdout,
      ).filter((s) => s.tags);
    } catch {
      result.warnings.push("本机声音分类不可用。");
    }
    const wave = await readFile(join(dir, "sound.wav"));
    const start = wave.indexOf("data") + 8;
    result.levels = [];
    for (let i = start; i < wave.length - 1; i += 8000) {
      let sum = 0,
        n = 0;
      for (let j = i; j < Math.min(wave.length - 1, i + 8000); j += 8) {
        sum += wave.readInt16LE(j) ** 2;
        n++;
      }
      result.levels.push(Math.min(100, Math.round(Math.sqrt(sum / n) / 80)));
    }
    progress("本机转写口播");
    try {
      if (!speakReady()) throw Error("missing");
      await exec(
        join(engine, "whisper-cli"),
        [
          "-m",
          join(engine, "small.bin"),
          "-l",
          "auto",
          "-t",
          "4",
          "-ml",
          "42",
          "-oj",
          "-of",
          "speech",
          "-f",
          "sound.wav",
        ],
        600000,
      );
      const file = JSON.parse(await readFile(join(dir, "speech.json"), "utf8"));
      result.language = file.result?.language;
      result.voice = file.transcription
        .map((x) => ({
          time: x.offsets.from / 1000,
          end: x.offsets.to / 1000,
          text: x.text.trim(),
        }))
        .filter((x) => x.text);
    } catch {
      result.warnings.push("口播转写暂不可用，请在语音引擎就绪后重试。");
    }
    await rm(join(dir, "sound.wav"), { force: true });
  }
  result.products = candidates(result.frames, result.description, result.voice);
  return result;
}
