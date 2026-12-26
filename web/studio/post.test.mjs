import test from "node:test";
import assert from "node:assert/strict";
import { addressAllowed, draftFromPost, parsePost } from "./post.mjs";

const offline = () => {
  throw Error("offline");
};
const source = "https://www.xiaohongshu.com/explore/abcdef123456789012345678";
const body = "《半岛环线》是一款能在笔记里玩的赛车游戏，试试在海边赛道开车。";
test("公开网页只读元数据、正文和结构化文章，不执行脚本或把登录提示当正文", async () => {
  const p = parsePost(
    '<title>网站</title><META content="画板 &amp; 涂鸦" property="og:title"><meta name="description" content="能让你的涂鸦变成游戏。"><script>throw Error("读入了")</script><nav>忽略</nav><article>先画出小鸟，再<span>开始游戏</span>。</article>',
  );
  assert.equal(p.title, "画板 & 涂鸦");
  assert.match(p.body, /开始游戏/);
  assert.doesNotMatch(p.body, /读入了|忽略/);
  const q = parsePost(
    '<script type="application/ld+json">{"@type":"Article","headline":"测试","articleBody":"用一个声音来识别小鸟"}</script>',
  );
  assert.equal(q.title, "测试");
  assert.equal(q.body, "用一个声音来识别小鸟");
  await assert.rejects(
    draftFromPost(
      { text: "复制链接到小红书打开笔记 " + source },
      {
        read: () => ({
          title: "请先登录",
          body: "请先登录查看这条笔记的完整内容",
        }),
      },
    ),
    /正文/,
  );
});
test("固定 HTTPS 域名可用本机代理地址，内网、HTTP 代理和近似域名均拒绝", async () => {
  const proxy = { family: 4, address: "198.18.0.73" };
  const publicAddress = { family: 4, address: "1.1.1.1" };
  assert.ok(addressAllowed("https://github.com/user/repo", proxy));
  for (const host of [
    "github.com",
    "xhslink.com",
    "www.xiaohongshu.com",
    "v.douyin.com",
    "www.douyin.com",
    "www.bilibili.com",
    "b23.tv",
  ])
    assert.ok(addressAllowed("https://" + host + "/share", publicAddress));
  for (const url of [
    "http://github.com/",
    "https://github.com.evil.com/",
    "https://github.com:8487/",
    "https://any.example.org/",
  ]) {
    assert.equal(addressAllowed(url, proxy), false);
    assert.equal(addressAllowed(url, publicAddress), false);
  }
  for (const address of [
    "127.0.0.1",
    "192.168.1.1",
    "172.16.0.1",
    "169.254.169.254",
    "100.64.1.1",
    "::ffff:127.0.0.1",
    "::1",
    "fc00::1",
    "fe80::a",
  ]) {
    assert.equal(
      addressAllowed(source, {
        address,
        family: address.includes(":") ? 6 : 4,
      }),
      false,
    );
  }
  await assert.rejects(
    draftFromPost({ text: "https://user:pass@site.com/path" }),
    /公开/,
  );
  await assert.rejects(draftFromPost({ text: "https://127.0.0.1/a" }), /公开/);
});
test("已拆解视频按作品匹配，去掉分享凭据，单人模式保留连续口播及关键节拍", async () => {
  let reads = 0;
  const d = await draftFromPost(
    {
      text: "好友分享 " + source + "?xsec_token=PRIVATE",
      jobs: [
        {
          url: source.replace("/explore/", "/discovery/item/") + "?share=other",
          result: {
            deep: { summary: body },
            products: [
              {
                name: "半岛环线",
                site: "https://demo.example.org/?token=SECRET",
              },
            ],
          },
        },
      ],
      template: {
        name: "快剪",
        layout: "solo",
        seconds: 15,
        opening: "反问",
        sound: "仅保留环境声",
      },
    },
    {
      read: () => {
        reads++;
        return null;
      },
      compose: offline,
    },
  );
  assert.equal(reads, 0);
  assert.equal(d.generation, "fallback");
  assert.equal(d.source, source);
  assert.equal(d.product.site, "https://demo.example.org/");
  assert.equal(d.product.name, "半岛环线");
  assert.doesNotMatch(JSON.stringify(d), /PRIVATE|SECRET/);
  assert.equal(d.postOrigin, "已有视频拆解");
  assert.equal(d.shots[0].voice, d.openingA);
  assert.equal(d.shots.at(-1).end, 15);
  assert.equal(d.reveal, -1);
  assert.equal(d.shots[d.beatIndex].purpose, "关键揭晓");
  assert.ok(
    d.shots.every(
      (s, i) =>
        s.layout === "full" &&
        s.sound === "仅保留环境声" &&
        s.start === (i ? d.shots[i - 1].end : 0),
    ),
  );
});
test("粘贴原文优先，结构化生成只保留有据链接和可用字段，时长与混合布局由模板控制", async () => {
  let reads = 0;
  const d = await draftFromPost(
    {
      body: body + " https://app.example.org/?token=do-not-send",
      text: source + "?key=secret",
      template: {
        voice: "平静口吻",
        ending: "邀请讨论",
        cuts: "先给反差",
        layout: "mixed",
        seconds: 30,
      },
      preference: "旁白简短",
    },
    {
      read: () => {
        reads++;
      },
      compose: async (data) => {
        assert.equal(data.style.voice, "平静口吻");
        assert.equal(data.style.cuts, "先给反差");
        assert.equal(data.style.ending, "邀请讨论");
        assert.equal(data.preference, "旁白简短");
        assert.doesNotMatch(JSON.stringify(data), /do-not-send|key=secret/);
        return {
          name: "开车试试",
          openingA: "真能开吗？",
          promise: "知道入口",
          postSummary: "在笔记里开车",
          productName: "半岛环线",
          productSite: "https://unrelated.example.org",
          shots: data.schedule.map(() => ({
            layout: "bad",
            direction: "手势",
            voice: "看这里",
            visual: "入弯",
            delay: 199,
          })),
          setup: { host: "bogus" },
        };
      },
    },
  );
  assert.equal(d.generation, "ai");
  assert.equal(reads, 0);
  assert.equal(d.setup, undefined);
  assert.equal(d.product.site, "https://app.example.org/");
  assert.equal(d.reveal, d.beatIndex);
  assert.equal(d.shots[d.reveal].layout, "screen");
  assert.ok(d.shots.some((s) => s.layout === "split"));
  assert.equal(d.shots.at(-1).end, 30);
  assert.ok(d.shots.every((s) => s.delay < s.end - s.start));
});
test("仅分享文本要注明来源，平台限制时不能根据链接猜测帖子内容", async () => {
  const x = await draftFromPost(
    { text: body + " https://v.douyin.com/test/", template: { seconds: 20 } },
    { read: offline, compose: offline },
  );
  assert.match(x.postOrigin, /仅分享/);
  assert.equal(x.product.name, "半岛环线");
  await assert.rejects(
    draftFromPost(
      { text: "https://v.douyin.com/test/" },
      { read: offline, compose: offline },
    ),
    /没读到/,
  );
  const y = await draftFromPost(
    { body: "小煤球 · 45 个口播动画动作与真人互动工具。适合真人口播。" },
    { compose: offline },
  );
  assert.equal(y.product.name, "小煤球");
  assert.match(y.shots.map((s) => s.voice).join(""), /45/);
});
test("本地模式仍读取公开正文，但绝不调用模型", async () => {
  let reads = 0,
    calls = 0;
  const draft = await draftFromPost(
    { text: source, localOnly: true, scratch: "unused" },
    {
      read() {
        reads++;
        return { body };
      },
      compose() {
        calls++;
        throw Error("quota exhausted");
      },
    },
  );
  assert.equal(reads, 1);
  assert.equal(calls, 0);
  assert.equal(draft.generation, "fallback");
  assert.equal(draft.quotaReached, false);
  assert.equal(draft.product.name, "半岛环线");
});
test("额度用尽仅尝试一次并标明原因，普通错误不会误触发额度保护", async () => {
  for (const [error, expected] of [
    [Error("You've hit your usage limit"), true],
    [Error("使用额度已用完"), true],
    [{ code: "insufficient_quota" }, true],
    [Error("offline"), false],
  ]) {
    let calls = 0;
    const draft = await draftFromPost(
      { body },
      {
        compose() {
          calls++;
          throw error;
        },
      },
    );
    assert.equal(calls, 1);
    assert.equal(draft.generation, "fallback");
    assert.equal(draft.quotaReached, expected);
    assert.equal(draft.product.name, "半岛环线");
  }
});
