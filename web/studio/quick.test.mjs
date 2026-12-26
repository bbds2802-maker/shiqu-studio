import test from "node:test";
import assert from "node:assert/strict";
import "./coal-vendor/actor.js";
import {
  builtins,
  reaction,
  castFor,
  coalTimeline,
  cleanShow,
} from "./coal.mjs";
import { quickActions } from "./quick-actions.mjs";
import { registerQuotaGuard, withQuota } from "./quota.mjs";
import { draftFromPost } from "./post.mjs";
import { setImmediate } from "node:timers/promises";
const demo = () => ({
  beatIndex: 3,
  reveal: -1,
  shots: ["没想到？", "有点贵", "价格", "答案", "试一试"].map((voice, i) => ({
    voice,
    start: i * 2,
    end: i * 2 + 2,
  })),
});
test("小煤球 45 个动作的关键帧都能按指定时间落在镜内，关键镜不出场", () => {
  assert.equal(globalThis.Coal.cues.length, 45);
  const d = demo();
  for (let i = 0; i < 45; i++) {
    d.coal = d.shots.map(() => ({ action: i, align: 0.75, speech: true }));
    const events = coalTimeline(d);
    assert.deepEqual(
      events.map((e) => e.i),
      [0, 1, 2, 4],
    );
    for (const e of events) {
      assert.equal(e.hit, e.i * 2 + 1.5);
      assert.ok(
        e.start >= e.i * 2 &&
          e.start < e.hit &&
          e.end > e.hit &&
          e.end <= e.i * 2 + 2,
      );
      assert.equal(e.speech, i >= 18);
    }
  }
  assert.equal(reaction({ action: 128 }).action, -1);
  assert.deepEqual(
    castFor(d, builtins[0]).map((a) => a.action),
    [12, -1, 35, -1, 11],
  );
});
test("新稿沿用个人模板和已学到的语气，修改不回写旧稿或关键镜", async () => {
  const db = {
    templates: [{ id: "style", voice: "说慢一点", name: "学来的" }],
    drafts: [],
  };
  let passed;
  const action = quickActions(
    db,
    () => {},
    "",
    async ({ template }) => {
      passed = template;
      return demo();
    },
  );
  const show = await action("show", {
    value: {
      name: "我的",
      pattern: [{ action: 38, speech: true, words: "等下" }, 5, 8, 9, 42],
      seconds: 88,
    },
  });
  assert.equal(db.showId, show.id);
  const job = await action("fromPost", { text: "小煤球" });
  await setImmediate();
  assert.equal(job.status, "ready");
  assert.match(passed.voice, /说慢一点/);
  const d = db.drafts[0];
  assert.deepEqual(
    d.coal.map((a) => a.action),
    [38, 5, 8, -1, 42],
  );
  assert.equal(d.coal[0].words, "等下");
  await action("show", { id: show.id, value: { name: "新模板" } });
  assert.equal(db.shows[0].pattern, undefined);
  assert.equal(d.show.name, "我的");
  await action("coal", {
    id: d.id,
    rows: d.shots.map(() => ({ voice: "你好", coal: 9 })),
  });
  assert.equal(d.openingA, "你好");
  assert.equal(d.coal[3].action, -1);
  assert.equal(cleanShow({ name: "a", seconds: 181 }).seconds, 90);
});
test("额度或频率受限后不发起另一项 AI 工作，重启后新稿仍仅用本地规则", async () => {
  const state = { drafts: [], templates: [] };
  const scratch = "test-quota";
  let requests = 0;
  registerQuotaGuard(scratch, state, () => {});
  const invoke = () =>
    withQuota(scratch, () => {
      requests++;
      throw Error("usage_limit_reached");
    });
  await assert.rejects(invoke, /停止/);
  await assert.rejects(invoke, /停止/);
  assert.equal(requests, 1);
  const restart = structuredClone(state);
  const run = quickActions(
    restart,
    () => {},
    scratch,
    async (input) => {
      assert.equal(input.localOnly, true);
      return draftFromPost(input, { compose: invoke });
    },
  );
  const job = await run("fromPost", {
    text: "「小煤球」可以在录口播时当动画搭档，提供 45 个动作，可以自己选。",
  });
  await setImmediate();
  assert.equal(job.status, "ready");
  assert.equal(restart.drafts[0].generation, "fallback");
  assert.equal(requests, 1);
});
test("本地规则稿从原文提取具体的产品、动作与结果", async () => {
  const d = await draftFromPost({
    localOnly: true,
    template: builtins[0],
    text: "星星画板把夜空当作画布。在星空里依次点亮几颗星，系统会把它们连成小熊。",
  });
  assert.equal(d.product.name, "星星画板");
  assert.equal(d.openingA, "夜空变画布？");
  assert.match(d.shots[2].voice, /点亮几颗星/);
  assert.match(d.shots[d.beatIndex].voice, /小熊/);
});

test("本机拆解与 Notion 笔记可直接复用，素材之间互不混用", async () => {
  const job = {
    id: "j",
    title: "原片",
    result: {
      voice: [{ text: "小煤球是一位有四十五个动作的口播搭档。" }],
      products: [{ name: "小煤球" }],
    },
  };
  const idea = {
    key: "n",
    body: "星星画板让你把几颗星星依次连起来，看看最后像什么。",
    product: "星星画板",
    links: ["https://example.org/draw?token=secret"],
  };
  const db = { jobs: [job], ideas: [idea], drafts: [], templates: [] };
  const action = quickActions(db, () => {}, "");
  for (const [ref, product, origin] of [
    [{ refId: "j" }, "小煤球", "已有视频拆解"],
    [{ ideaKey: "n" }, "星星画板", "Notion 原笔记"],
  ]) {
    const task = await action("fromPost", { ...ref, localOnly: true });
    await setImmediate();
    assert.equal(task.status, "ready");
    assert.equal(db.drafts[0].product.name, product);
    assert.equal(db.drafts[0].postOrigin, origin);
    assert.doesNotMatch(JSON.stringify(db.drafts[0]), /secret/);
  }
  await assert.rejects(action("fromPost", { ideaKey: "missing" }), /移除/);
});
test("公开视频勾选后先用口播，口播不足时回退原文，不把令牌写进脚本", async () => {
  const input = {
    text: "https://www.douyin.com/video/12345678901234567?token=private",
    localOnly: true,
  };
  const d = await draftFromPost(
    {
      ...input,
      readVideo: async () => ({
        title: "好玩",
        voice: [{ text: "《画云》可以把你拍到的云朵画成动物，猜猜它是什么？" }],
      }),
    },
    {
      read: async () => {
        throw Error("不应再读");
      },
    },
  );
  assert.equal(d.postOrigin, "本机视频拆解");
  assert.doesNotMatch(JSON.stringify(d), /private/);
  const p = await draftFromPost(
    {
      ...input,
      readVideo: async () => {
        throw Error("未取得视频");
      },
    },
    {
      read: async () => ({
        title: "口播",
        body: "画板可以在每天晚上生成一张星座图，试着在星空画出喜欢的图案。",
      }),
    },
  );
  assert.equal(p.postOrigin, "公开页面");
});
