import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { setTimeout as pause } from "node:timers/promises";
import { studio, candidates, urls, safeLogUrl, link } from "./analysis.mjs";

test("提取分享链接，过滤重复链接、本机地址与敏感参数", () => {
  assert.deepEqual(
    urls(
      "收藏 https://xhslink.com/ab 分享 https://xhslink.com/ab。还有 https://v.douyin.com/ok/！",
    ),
    ["https://xhslink.com/ab", "https://v.douyin.com/ok/"],
  );
  for (const url of [
    "file:///tmp",
    "https://127.0.0.1/a",
    "http://localhost",
    "https://a:b@site.io",
  ])
    assert.equal(link(url), "");
  assert.equal(
    safeLogUrl("https://sample.app/path?q=3&token=test#fragment"),
    "https://sample.app/path?q=3",
  );
});
test("产品证据有来源，不在只有名称时补造地址", () => {
  const rows = candidates(
    [{ lines: ["画板", "https://example.org/star"], time: 3 }],
    "https://example.org/star\nhttps://example.net/a",
    [{ text: "这款工具叫画笔", time: 6 }],
  );
  assert.equal(rows.length, 3);
  assert.equal(rows[0].name, "画板");
  assert.equal(rows[0].time, 3);
  assert.equal(rows[1].source, "简介");
  assert.equal(rows[2].url, "");
});
test(
  "独立数据目录中验证导入、失败隔离、补传、转写、关键帧、音频、模板和重启",
  { timeout: 125000 },
  async (t) => {
    const folder = await mkdtemp(join(tmpdir(), "shiqu-test-"));
    const port = String(38000 + Math.floor(Math.random() * 6000));
    const origin = "http://127.0.0.1:" + port;
    let proc;
    async function start() {
      proc = spawn(process.execPath, [join(studio, "server.mjs")], {
        env: { ...process.env, STUDIO_DIR: folder, STUDIO_PORT: port },
        stdio: ["ignore", "pipe", "inherit"],
      });
      await once(proc.stdout, "data");
    }
    async function stop() {
      if (proc?.exitCode === null) {
        proc.kill();
        await once(proc, "exit");
      }
    }
    t.after(async () => {
      await stop();
      await rm(folder, { force: true, recursive: true });
    });
    await start();
    const post = async (p, data) => {
      const r = await fetch(origin + "/" + p, {
        method: "POST",
        headers: { origin, "X-Studio": "1" },
        body: Buffer.isBuffer(data) ? data : JSON.stringify(data),
      });
      const out = await r.json();
      assert.ok(r.ok, out.error);
      return out;
    };
    const state = async () => await (await fetch(origin + "/state")).json();
    const wait = async (id) => {
      for (let n = 0; n < 210; n++) {
        const j = (await state()).jobs.find((j) => j.id === id);
        if (!["active", "queued"].includes(j.status)) return j;
        await pause(500);
      }
      throw Error("任务等待超时");
    };
    const video = await readFile(join(studio, "sample.mp4"));
    const x = await post("links", {
      text: "https://not-real.invalid/video https://also-not-real.invalid/demo https://not-real.invalid/video",
    });
    assert.equal(x.added, 2);
    const id = x.ids[0];
    assert.equal((await wait(id)).status, "failed");
    assert.equal((await wait(x.ids[1])).status, "failed");
    const retried = await post("links", {
      text: "https://not-real.invalid/video",
    });
    assert.equal(retried.retried, 1);
    assert.equal(retried.ids[0], id);
    const failed = await wait(id);
    assert.equal(failed.attempts, 2);
    assert.equal(failed.lastFailure.stage, "读取分享页");
    await post("upload?name=demo.mp4&id=" + id, video);
    const job = await wait(id);
    assert.equal(job.status, "ready", job.progress);
    assert.ok(job.result.frames.length > 10);
    assert.deepEqual(job.result.cuts, [5, 10]);
    assert.equal(job.result.products[0].url, "https://example.org/stars");
    assert.ok(job.result.voice.length);
    assert.ok(job.result.sounds.length);
    assert.equal((await post("upload?name=again.mp4", video)).duplicate, true);
    const preview = await fetch(origin + "/media/" + id + "/preview.mp4", {
      headers: { Range: "bytes=0-29" },
    });
    assert.equal(preview.status, 206);
    assert.equal((await preview.arrayBuffer()).byteLength, 30);
    await post("note", { id, notes: "只学开头" });
    await post("product", {
      id,
      index: 0,
      product: { name: "星星画板", note: "试用记录", stage: "想试试" },
    });
    await post("templates", { value: { ids: [id], name: "模板 A" } });
    await post("drafts", { value: { name: "草稿", shots: [] } });
    await stop();
    await start();
    const db = await state();
    assert.equal(db.jobs.find((x) => x.id === id).notes, "只学开头");
    assert.equal(
      db.jobs.find((x) => x.id === id).result.products[0].note,
      "试用记录",
    );
    assert.equal(db.templates[0].name, "模板 A");
    assert.equal(db.drafts[0].name, "草稿");
    const draft = await post("practice", {});
    const asset = await post("asset?kind=video&name=sample.mp4", video);
    const plan = await post("plan", {
      id: draft.id,
      clips: [asset.id],
      music: "none",
      voice: "original",
    });
    assert.equal(plan.rows.length, 3);
    assert.deepEqual(
      plan.rows.map((r) => r.offset),
      [0, 5, 10],
    );
    const value = (await state()).drafts.find((d) => d.id === draft.id);
    value.shots[0].voice = "重新试一遍";
    assert.equal((await state()).preference, undefined);
    await post("saveEdit", {
      id: draft.id,
      value,
      preference: "不要夸张形容词",
    });
    assert.equal((await state()).preference, "不要夸张形容词");
    assert.match((await post("subtitle", { id: draft.id })).text, /重新试一遍/);
    assert.equal(
      (await fetch(origin + "/output/" + id + "/film.mp4")).status,
      404,
    );
    await post("delete", { id });
    assert.equal((await state()).jobs.length, 1);
  },
);
