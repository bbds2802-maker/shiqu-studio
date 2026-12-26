import { execFile } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { promisify } from "node:util";
import { engine, speakReady } from "./analysis.mjs";
import { subtitles } from "./production.mjs";

const run = promisify(execFile);
const letters = (text) =>
  Array.from(
    String(text || "")
      .normalize("NFKC")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]/gu, ""),
  );

function characterTimes(text, start, end) {
  const chars = letters(text);
  return chars.map((ch, i) => ({
    ch,
    start: start + ((end - start) * i) / chars.length,
    end: start + ((end - start) * (i + 1)) / chars.length,
  }));
}

// Some Whisper segments contain several spoken phrases. Use word offsets for
// their actual boundaries when they cover all the recognized characters.
function phraseTimes(tokens, lines) {
  if (!Array.isArray(tokens)) return [];
  const chars = tokens.flatMap((t) => {
    if (/^\[_.*_\]$/.test(t.text)) return [];
    return characterTimes(t.text, t.offsets?.from / 1000, t.offsets?.to / 1000);
  });
  if (
    chars.map((c) => c.ch).join("") !==
    lines.map((l) => letters(l.line).join("")).join("")
  )
    return [];
  if (
    chars.some(
      (c, i) =>
        !Number.isFinite(c.start) ||
        !Number.isFinite(c.end) ||
        c.end < c.start ||
        c.start < lines[0].start - 0.001 ||
        c.end > lines.at(-1).end + 0.001 ||
        (i && c.start < chars[i - 1].end - 0.001),
    )
  )
    return [];
  return chars;
}

// Keep the speaker's words and gaps. Never substitute the planned dialogue inside a transcript.
function transcript(rows, duration) {
  const cues = [],
    words = [];
  let end = 0;
  for (const row of rows) {
    const a = row?.offsets?.from / 1000;
    const b = row?.offsets?.to / 1000;
    const voice = String(row?.text || "")
      .replace(/\[[^\]]*\]|【[^】]*】/gu, "")
      .replace(/\s+/gu, " ")
      .trim();
    const start = Math.max(end, a);
    const next = Math.min(b, duration);
    if (
      !Number.isFinite(start) ||
      !Number.isFinite(next) ||
      next - start < 0.04 ||
      !letters(voice).length
    )
      continue;
    const lines = subtitles([{ start, end: next, voice }]).filter(
      (c) => letters(c.line).length,
    );
    const chars = phraseTimes(row.tokens, lines);
    let cursor = 0;
    const timed = lines.map((cue) => {
      const first = chars[cursor];
      cursor += letters(cue.line).length;
      return {
        line: cue.line,
        start: first?.start,
        end: chars[cursor - 1]?.end,
      };
    });
    if (chars.length && timed.every((t) => t.end - t.start >= 0.04)) {
      cues.push(...timed);
      words.push(...chars);
    } else {
      cues.push(...lines);
      words.push(
        ...lines.flatMap((c) => characterTimes(c.line, c.start, c.end)),
      );
    }
    end = next;
  }
  return { cues, words };
}

// Align script and speech monotonically. Exact phrase matches survive a skipped
// sentence, an improvised aside or a repeated word. The limit bounds memory.
function anchors(shots, words) {
  const script = shots.flatMap((s, i) =>
    letters(s.voice).map((ch) => ({ ch, i })),
  );
  const n = script.length,
    m = words.length;
  if (!n || !m || n > 4096 || m > 4096 || n * m > 4e6) return [];
  const score = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = 1; i <= n; i++)
    for (let j = 1; j <= m; j++)
      score[i][j] =
        script[i - 1].ch === words[j - 1].ch
          ? score[i - 1][j - 1] + 1
          : Math.max(score[i - 1][j], score[i][j - 1]);
  if (score[n][m] < 0.35 * Math.max(n, m)) return [];
  const matches = shots.map(() => []);
  let x = n,
    y = m;
  while (x && y) {
    if (script[x - 1].ch === words[y - 1].ch) {
      matches[script[x - 1].i].push(words[y - 1]);
      x--;
      y--;
    } else if (score[x - 1][y] >= score[x][y - 1]) x--;
    else y--;
  }
  return matches.map((list, i) => {
    if (list.length < Math.max(2, 0.35 * letters(shots[i].voice).length))
      return null;
    return { start: list.at(-1).start, end: list[0].end };
  });
}

function validate(shots, duration) {
  if (
    !Number.isFinite(duration) ||
    duration <= 0 ||
    duration > 600 ||
    !Array.isArray(shots) ||
    !shots.length ||
    shots.length > 32 ||
    shots.some(
      (s) =>
        !Number.isFinite(s?.start) ||
        !Number.isFinite(s.end) ||
        s.end <= s.start,
    )
  )
    throw Error("请检查口播视频时长和分镜时间。");
}

export function alignTalk(d, duration, rows = [], reason = "未取得有效语音") {
  validate(d?.shots, duration);
  const { shots } = d;
  const { cues, words } = transcript(rows, duration);
  const points = anchors(shots, words);
  const total = shots.reduce((a, s) => a + s.end - s.start, 0);
  const min = Math.min(0.4, duration / (2 * shots.length));
  let elapsed = 0,
    aligned = 0,
    start = 0;
  const timeline = shots.map((s, i) => {
    elapsed += s.end - s.start;
    const base = (duration * elapsed) / total;
    const left = points[i],
      right = points[i + 1];
    // When only one side has words, preserve the planned silent beat.
    let target = base;
    if (left && right) {
      const lead = Math.max(0, Number(shots[i + 1].delay) || 0);
      target = Math.max(left.end, right.start - lead);
      aligned++;
    } else if (left && !shots[i + 1]?.voice) {
      target = left.end;
      if (i < shots.length - 1) aligned++;
    } else if (right && !s.voice) {
      target = right.start;
      aligned++;
    }
    const end =
      i === shots.length - 1
        ? duration
        : Math.max(
            start + min,
            Math.min(target, duration - min * (shots.length - i - 1)),
          );
    const shot = { ...s, start, end };
    start = end;
    return shot;
  });
  return {
    shots: timeline,
    cues: cues.length ? cues : subtitles(timeline),
    method: cues.length
      ? "本机口播转写 · " + (aligned ? "分镜按原声对齐" : "分镜按时长适配")
      : reason + " · 字幕按原稿估时，请核对",
  };
}

export async function planTalk(d, filePath, duration, progress = () => {}) {
  validate(d?.shots, duration);
  if (!speakReady()) return alignTalk(d, duration, [], "本机未安装语音模型");
  const cwd = await mkdtemp(join(tmpdir(), "shiqu-voice-"));
  const opts = { cwd, killSignal: "SIGKILL", maxBuffer: 4e6 };
  try {
    progress("提取真人原声");
    const { stderr } = await run(
      "ffmpeg",
      [
        "-nostdin",
        "-hide_banner",
        "-protocol_whitelist",
        "file,pipe",
        "-format_whitelist",
        "mov,matroska,webm,avi,flv,mpeg,mpegts,ogg,wav,aiff,flac,mp3,aac",
        "-i",
        resolve(filePath),
        "-map",
        "0:a:0",
        "-vn",
        "-t",
        String(duration),
        "-ac",
        "1",
        "-af",
        "aresample=16000:async=1:first_pts=0,volumedetect",
        "-ar",
        "16000",
        "-c:a",
        "pcm_s16le",
        "mono.wav",
      ],
      { ...opts, timeout: 30000 },
    );
    const peak = stderr.match(/max_volume:\s*([-\d.]+) dB/);
    if (peak && Number(peak[1]) < -52)
      return alignTalk(d, duration, [], "未检测到清晰原声");
    progress("本机转写口播并对齐分镜");
    await run(
      join(engine, "whisper-cli"),
      [
        "-m",
        join(engine, "small.bin"),
        "-l",
        "zh",
        "-t",
        "4",
        "-ml",
        "42",
        "-sns",
        "-ojf",
        "-of",
        "talk",
        "-f",
        "mono.wav",
      ],
      { ...opts, timeout: Math.min(240000, 60000 + duration * 2000) },
    );
    const data = JSON.parse(await readFile(join(cwd, "talk.json"), "utf8"));
    return alignTalk(d, duration, data.transcription);
  } catch (e) {
    return alignTalk(
      d,
      duration,
      [],
      e.killed ? "语音转写超时" : "语音转写不可用",
    );
  } finally {
    await rm(cwd, { recursive: true, force: true });
  }
}

const stamp = (t) =>
  new Date(Math.round(t * 1000)).toISOString().slice(11, 23).replace(".", ",");
export const cuesToSrt = (cues) =>
  cues
    .map(({ start, end, line }, i) =>
      [i + 1, stamp(start) + " --> " + stamp(end), line, ""].join("\n"),
    )
    .join("\n");
