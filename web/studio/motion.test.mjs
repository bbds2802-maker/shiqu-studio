import test from "node:test";
import assert from "node:assert/strict";
import { catalog, normalizeMotion, motionPlan, packs } from "./motion.mjs";
import { items, getArt, pick } from "./artwork.mjs";
import { withArt, artNote } from "./motion-export.mjs";
import { projects } from "./projects.mjs";
import { mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
test("动效库只接受匹配的槽位和速度，保护揭晓与真人画面", () => {
  assert.equal(Object.keys(catalog).length, 40);
  assert.deepEqual(
    normalizeMotion({
      cut: "animate.fadeIn",
      hook: "__proto__",
      caption: "<script>",
      speed: -1,
    }),
    { speed: 1 },
  );
  const shots = ["screen", "pip", "screen", "full", "screen"].map(
    (layout, i) => ({ start: i, end: i + 1, layout }),
  );
  for (const p of packs) {
    const data = motionPlan(p, shots, shots, 2);
    assert.equal(Object.keys(data.assets).length, 4);
    assert.ok(data.events.every((e) => e.start !== 2 && e.duration <= 0.75));
    assert.deepEqual(
      data.events.filter((e) => e.target === "cut").map((e) => e.start),
      [1, 4],
    );
  }
});
test("广场素材与 Higgsfield 在线参考分离，同名时钟正确加载", async () => {
  assert.equal(items.filter((a) => !a.hf).length, 82);
  assert.equal(new Set(items.map((x) => x.id)).size, items.length);
  assert.match(getArt({ id: "spin-clock" }).data, /^<svg/);
  assert.ok(getArt({ id: "icon-clock" }).data.layers);
  assert.equal(pick({ id: "<script>" }), null);
  for (const a of items.filter((x) => x.hf)) {
    assert.ok(a.hf.preview.startsWith("https://"));
    const d = { art: { id: a.id, shot: 0 } };
    assert.match(artNote(d), /参考拍法/);
    assert.equal(await withArt("html", d, [{ start: 0, end: 1 }]), "html");
  }
});
test("只保存所选稿件，拒绝覆盖关键画面，转义预览文字", async () => {
  const dir = mkdtempSync(join(tmpdir(), "motion-test-"));
  try {
    const shots = [
      { start: 0, end: 2 },
      { start: 2, end: 4 },
      { start: 4, end: 6, layout: "full" },
    ];
    const d = { id: "draft", shots, reveal: 1 };
    const { action } = projects(dir, { drafts: [d] }, () => {});
    const art = { id: "scramble", shot: 0, title: "</script><script>evil()" };
    for (const shot of [1, 2, 42])
      await assert.rejects(action("art", { id: d.id, art: { ...art, shot } }));
    await action("art", { id: d.id, art });
    await action("motion", { id: d.id, motion: packs[0] });
    const html = await withArt("<html></html>", d, shots, dir);
    assert.ok(!html.includes("</script><script>evil"));
    assert.equal(d.motion.hook, packs[0].hook);
    await action("art", { id: d.id, art: null });
    assert.equal(d.art, null);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
