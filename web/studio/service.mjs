import { spawn } from "node:child_process";
import { openSync, mkdirSync, closeSync } from "node:fs";
import { resolve } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { studio } from "./analysis.mjs";
const cwd = resolve(studio, ".."),
  base = "http://127.0.0.1:4389/";
async function health() {
  try {
    const r = await fetch(base + "health", {
      signal: AbortSignal.timeout(1200),
    });
    if (!r.ok) return null;
    return await r.json();
  } catch {
    return null;
  }
}
const current = await health();
if (process.argv[2] === "stop") {
  if (
    current?.service === "shiqu" &&
    Number.isInteger(current.pid) &&
    current.pid > 1
  ) {
    const state = await (await fetch(base + "state")).json();
    if (
      state.jobs.some(
        (j) => j.thinking || ["active", "queued"].includes(j.status),
      ) ||
      state.writing?.status === "active" ||
      state.notion.progress ||
      state.renders.some((r) => r.status === "active")
    )
      throw Error("有任务运行中，请等任务完成再停止。");
    const { execFileSync } = await import("node:child_process");
    const args = execFileSync(
      "/bin/ps",
      ["-p", String(current.pid), "-o", "command="],
      { encoding: "utf8" },
    );
    if (!args.includes(resolve(studio, "server.mjs")))
      throw Error("请从原启动窗口停止手动运行的服务。");
    process.kill(current.pid, "SIGTERM");
    console.log("拾趣已停止。");
  } else console.log("没有由拾趣启动器管理的服务。");
} else if (!current) {
  const dir = resolve(cwd, ".workbench/studio");
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  const log = openSync(resolve(dir, "service.log"), "a", 0o600);
  const child = spawn(
    process.execPath,
    ["--env-file-if-exists=.env.local", resolve(studio, "server.mjs")],
    { detached: true, cwd, stdio: ["ignore", log, log] },
  );
  child.unref();
  closeSync(log);
  let ready = false;
  for (let n = 0; n < 40; n++) {
    await delay(250);
    if ((await health())?.service === "shiqu") {
      ready = true;
      break;
    }
  }
  if (!ready)
    throw Error(
      "拾趣启动失败。请检查端口 4389 和 web/.workbench/studio/service.log。",
    );
  console.log(
    "拾趣已在本机运行，可以关闭终端窗口。需要停止时请双击「停止拾趣.command」。",
  );
}
