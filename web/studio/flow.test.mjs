import test from "node:test";
import assert from "node:assert/strict";
import { parseIdeas, pageUrl, notionRoutes, samePage } from "./notion.mjs";
import { match, srt, validate } from "./production.mjs";
import { candidates } from "./analysis.mjs";
const page = "https://app.notion.com/p/" + "a".repeat(32);
test("只允许 Notion 页面并从分享链接去掉多余参数", () => {
  assert.equal(
    pageUrl("https://www.notion.so/name-" + "a".repeat(32) + "?pvs=5"),
    page,
  );
  for (const x of [
    "https://notion.so.other.test/" + "a".repeat(32),
    "file:///tmp",
    "https://notion.so/abc",
  ])
    assert.throws(() => pageUrl(x));
});
test("Notion 单行、书签、工具分类、重复项、勾选和筛选备注", () => {
  const rows = parseIdeas(
    '随手记：\n- [ ] 明天试一下\n- [x] 不要同步\n- [ ] 明天试一下\n- [ ] AI让生活更美好·灵感来源｜备注\n工具：\n- [ ] [AI让生活更美好｜小工具：一句话](https://example.org/tool?token=a)\n<bookmark source="https://example.net/demo" />',
    page,
  );
  assert.equal(rows.length, 3);
  assert.equal(rows[0].product, "小工具");
  assert.deepEqual(rows[0].links, ["https://example.org/tool"]);
  assert.equal(rows[1].priority, true);
  assert.equal(rows[2].body, "明天试一下");
});
test("自动同步默认关闭，打开间隔内不重复扣用额度", async () => {
  const state = { notion: { page } };
  const sync = notionRoutes(state, () => {}, "");
  await sync({ onOpen: true });
  state.notion.auto = true;
  state.notion.last = Date.now();
  await sync({ onOpen: true });
  assert.equal(state.notion.progress, "");
  assert.equal(state.notion.attempt, undefined);
});
test("仓库名用多帧交叉计数，不将推测网址当作原片证据", () => {
  const a = candidates(
    ["aa/tool", "bb/tool", "aa/tool", "aa/tool"].map((s, i) => ({
      time: i,
      lines: [s],
    })),
  );
  assert.equal(a.length, 1);
  assert.equal(a[0].name, "tool");
  assert.equal(a[0].url, "");
  assert.match(a[0].context, /aa\/tool/);
});
test("按时间裁去静止首尾并拒绝越界与伪造的素材 ID", () => {
  const shots = [
      { start: 0, end: 2 },
      { start: 2, end: 4 },
    ],
    assets = [{ id: "clip", kind: "video", duration: 12 }];
  const rows = match(shots, assets, [
    [
      { t: 5, w: 10000, x: 0.6, y: 0.4 },
      { t: 9, w: 5000, x: 0.4, y: 0.3 },
    ],
  ]);
  assert.ok(rows[0].offset > 2);
  assert.ok(rows[1].offset >= 6);
  assert.equal(rows[0].zoom, true);
  const opts = { voice: "silent", music: "none", rows };
  validate({ shots }, opts, assets);
  rows[0].offset = 13;
  assert.throws(() => validate({ shots }, opts, assets));
  rows[0].offset = 0;
  rows[0].clip = "../other";
  assert.throws(() => validate({ shots }, opts, assets));
});
test("SRT 不包含舞台提示，不丢结尾，按镜头计时", () => {
  const text = srt([
    { start: 0, end: 5, voice: "第一句话。（停1秒）" },
    { start: 5, end: 7.25, voice: "第二句话。" },
  ]);
  assert.doesNotMatch(text, /停/);
  assert.match(text, /00:00:05,000 --> 00:00:07,250\n第二句话。/);
});

test("Notion 连接器返回页面 URL、紧凑 ID 或 UUID 时均能核对原页，拒绝其他页", () => {
  assert.ok(samePage(page, page));
  assert.ok(samePage("a".repeat(32), page));
  assert.ok(samePage("aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa", page));
  assert.equal(samePage("b".repeat(32), page), false);
  assert.equal(samePage("https://example.org/" + "a".repeat(32), page), false);
});

import { hostDemo } from "./host-demo.mjs";
import { layoutOf, hasHost, shootingPlan } from "./presenter.mjs";
test("真人出镜按分镜切换，揭晓时产品独占画面，字幕留白与提词单一致", () => {
  const draft = hostDemo();
  draft.shots[draft.reveal].layout = "pip";
  assert.ok(hasHost(draft));
  assert.equal(layoutOf(draft, draft.reveal), "screen");
  assert.deepEqual(
    draft.shots.slice(0, 4).map((_, i) => layoutOf(draft, i)),
    ["screen", "full", "split", "pip"],
  );
  assert.match(shootingPlan(draft), /11.5–15 秒.*关键揭晓/);
  assert.match(srt(draft.shots), /00:00:19,950 --> 00:00:21,000/);
});
test("没有出镜素材只能做走位样片，拒绝过短或缺少音轨的主持人视频", () => {
  const d = hostDemo();
  const assets = [
    { id: "scene", kind: "video", duration: 24 },
    { id: "cam", kind: "host", duration: 25, audio: true },
  ];
  const options = {
    voice: "silent",
    music: "none",
    rows: match(d.shots, [assets[0]], [[]]),
  };
  assert.throws(() => validate(d, options, assets), /真人视频/);
  validate(d, { ...options, guide: true }, assets);
  const live = { ...options, host: "cam", hostStart: 1, voice: "host" };
  validate(d, live, assets);
  assert.throws(() => validate(d, { ...live, hostStart: 2 }, assets), /不够长/);
  assets[1].audio = false;
  assert.throws(() => validate(d, live, assets), /口播/);
});
