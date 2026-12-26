import test from "node:test";
import assert from "node:assert/strict";
import { alignTalk, cuesToSrt, planTalk } from "./talkcut.mjs";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const script = {
  shots: [
    { start: 0, end: 3, voice: "我的画能玩？", layout: "full", motion: 5 },
    { start: 3, end: 5, voice: "", layout: "screen", motion: 6 },
    { start: 5, end: 10, voice: "你想画什么？", layout: "full", motion: 9 },
  ],
};
const row = (from, to, text) => ({ offsets: { from, to }, text });

test("按本人口播时码匹配停顿、即兴词与已有动作，不改写原拍摄稿", () => {
  const original = structuredClone(script);
  const r = alignTalk(script, 14, [
    row(500, 3250, "我的画居然能玩！"),
    row(8000, 12000, "你想画什么？"),
  ]);
  assert.deepEqual(
    r.shots.map((s) => [s.start, s.end]),
    [
      [0, 3.25],
      [3.25, 8],
      [8, 14],
    ],
  );
  assert.deepEqual(
    r.shots.map((s) => s.motion),
    [5, 6, 9],
  );
  assert.equal(r.cues[0].line, "我的画居然能玩！");
  assert.match(r.method, /原声对齐/);
  assert.match(
    cuesToSrt(r.cues),
    /00:00:00,500 --> 00:00:03,250\n我的画居然能玩！/,
  );
  assert.deepEqual(original, script);
});

test("转写和原稿不同时保留说出的内容，修整越界重叠，不拼接未录的话", () => {
  const r = alignTalk(script, 8, [
    row(0, 300, "【音乐】"),
    row(0, 2300, "今天天气很好。"),
    row(1900, 9600, "适合出门。"),
    row(11000, 12000, "无效"),
  ]);
  assert.deepEqual(r.cues, [
    { start: 0, end: 2.3, line: "今天天气很好。" },
    { start: 2.3, end: 8, line: "适合出门。" },
  ]);
  assert.match(r.method, /时长适配/);
});

test("一条转写中含多镜，按实际口播词数对齐，字幕不超过十五字", () => {
  const d = {
    shots: [
      { start: 0, end: 7, voice: "画一个圆。" },
      { start: 7, end: 8, voice: "接下来看看它会变成什么样子。" },
    ],
  };
  const r = alignTalk(d, 8, [
    row(0, 8000, d.shots.map((s) => s.voice).join("")),
  ]);
  assert.ok(r.shots[0].end < 3);
  assert.equal(r.shots[0].end, r.shots[1].start);
  assert.ok(r.cues.every((c) => Array.from(c.line).length <= 15));
});

test("没有转写时随时长缩放，保留留白和口播延迟，标记估时字幕", () => {
  const d = structuredClone(script);
  d.shots[0].delay = 0.25;
  const r = alignTalk(d, 5);
  assert.deepEqual(
    r.shots.map((s) => [s.start, s.end]),
    [
      [0, 1.5],
      [1.5, 2.5],
      [2.5, 5],
    ],
  );
  assert.equal(r.cues.length, 2);
  assert.equal(r.cues[0].start, 0.25);
  assert.match(r.method, /原稿估时/);
  assert.throws(() => alignTalk(script, NaN));
  assert.throws(() => alignTalk({ shots: [] }, 10));
});

test("本机静音素材不触发虚构转写", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "shiqu-talktest-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const file = join(dir, "silent.wav");
  execFileSync("ffmpeg", [
    "-nostdin",
    "-v",
    "error",
    "-f",
    "lavfi",
    "-i",
    "anullsrc=r=16000:cl=mono",
    "-t",
    "2",
    file,
  ]);
  const r = await planTalk(script, file, 2);
  assert.match(r.method, /未检测到清晰原声|未安装语音模型/);
  assert.equal(r.shots.at(-1).end, 2);
});
test("使用 Whisper 词的偏移切换分镜，并保留真实前后停顿", () => {
  const input = row(0, 7000, "小猫跑回来。");
  input.tokens = [
    row(0, 0, "[_BEG_]"),
    row(500, 1200, "小猫"),
    row(3100, 3700, "跑"),
    row(3700, 4000, "回来"),
    row(4000, 4000, "。"),
  ];
  const d = {
    shots: [
      { voice: "小猫", start: 0, end: 1 },
      { voice: "跑回来", start: 1, end: 2 },
    ],
  };
  const { shots, cues } = alignTalk(d, 8, [input]);
  assert.equal(shots[0].end, 3.1);
  assert.deepEqual(cues, [{ start: 0.5, end: 4, line: "小猫跑回来。" }]);
});
