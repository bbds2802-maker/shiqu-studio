import { test } from "node:test";
import assert from "node:assert/strict";
import {
  leaders,
  domestic,
  allLeaders,
  sourceLinks,
  tactic,
} from "./leaders.mjs";
import { keyFrames, readAttention } from "./intelligence.mjs";
test("每个频道只保留一条 Shorts，写稿只用拍法，不套用数据", () => {
  assert.equal(new Set(leaders.map((r) => r.handle)).size, leaders.length);
  assert.equal(new Set(leaders.map((r) => r.id)).size, leaders.length);
  for (const r of leaders) {
    assert.ok(r.likes > 0 && r.views >= r.likes && r.seconds > 0);
    assert.ok(sourceLinks(r)[0].endsWith(r.id));
    assert.equal(tactic(r.id).transfer, r.transfer);
    assert.equal(tactic(r.id).views, undefined);
  }
  assert.equal(tactic("unknown"), null);
});
test("参考片密集采样前五秒，覆盖结尾，过滤没有证据的秒数", () => {
  const frames = Array.from({ length: 100 }, (_, i) => ({ time: i * 0.5 }));
  const chosen = keyFrames(frames);
  assert.equal(chosen.length, 12);
  assert.equal(chosen[0].time, 0);
  assert.equal(chosen[5].time, 4.5);
  assert.equal(chosen.at(-1).time, 49.5);
  assert.deepEqual(keyFrames(frames.slice(0, 4)), frames.slice(0, 4));
  const report = readAttention(
    {
      moments: [
        { time: 4.01 },
        { time: 1 },
        { time: 1.25 },
        { time: 9 },
        { time: 82 },
      ],
      payoffTime: 81,
    },
    { duration: 50, frames: chosen, voice: [{ time: 4 }, { time: 1 }] },
  );
  assert.deepEqual(
    report.moments.map((m) => m.time),
    [1, 4],
  );
  assert.equal(report.payoffTime, -1);
});

test("国内榜单按账号去重，国内外钩子互通，时间和统计口径分开", () => {
  assert.equal(new Set(allLeaders.map((r) => r.id)).size, allLeaders.length);
  assert.equal(new Set(domestic.map((r) => r.creator)).size, 10);
  for (const platform of ["小红书", "抖音"])
    assert.equal(domestic.filter((r) => r.platform === platform).length, 5);
  assert.equal(
    domestic.reduce((sum, r) => sum + r.sample, 0),
    1752,
  );
  for (const r of domestic) {
    const [video, rank] = sourceLinks(r);
    assert.match(
      video,
      r.platform === "小红书"
        ? /^https:\/\/www\.xiaohongshu\.com\/explore\/[a-f0-9]{24}$/
        : /^https:\/\/www\.douyin\.com\/video\/\d+$/,
    );
    assert.ok(rank.includes(r.handle));
    assert.ok(
      r.rankDate &&
        r.likes &&
        r.baseline &&
        r.seen &&
        r.why &&
        r.transfer &&
        r.example &&
        r.test,
    );
    assert.equal(tactic(r.id).creator, r.creator);
    assert.equal(tactic(r.id).platform, r.platform);
    assert.equal(tactic(r.id).likes, undefined);
  }
});
