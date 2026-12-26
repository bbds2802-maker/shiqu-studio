import { randomUUID } from "node:crypto";
import {
  builtins,
  reaction,
  castFor,
  cleanShow,
  revealOf,
  styleFor,
} from "./coal.mjs";
import { normalizeMotion } from "./motion.mjs";
import { draftFromPost } from "./post.mjs";
export function quickActions(
  state,
  save,
  scratch,
  write = draftFromPost,
  readVideo,
) {
  state.shows ??= [];
  if (state.writing?.status === "active")
    state.writing = {
      status: "failed",
      progress: "上次写稿被中断，请重新提交。",
    };
  const show = (id) => [...state.shows, ...builtins].find((o) => o.id === id);
  return async (route, data) => {
    const d = state.drafts.find((t) => t.id === data.id);
    if (route === "show") {
      const item = cleanShow(data.value);
      const existing = state.shows.find((t) => t.id === data.id);
      item.id = existing?.id || randomUUID();
      if (existing) {
        delete existing.pattern;
        Object.assign(existing, item);
      } else state.shows.unshift(item);
      state.showId = item.id;
      save();
      return item;
    }
    if (route === "pinShow") {
      if (!show(data.id)) throw Error("找不到模板");
      state.showId = data.id;
      save();
      return {};
    }
    if (route === "fromPost") {
      if (state.writing?.status === "active")
        throw Error("正在给上一条帖子写稿");
      const reference = data.refId
        ? state.jobs.find((j) => j.id === data.refId)
        : null;
      const idea = data.ideaKey
        ? state.ideas.find((i) => i.key === data.ideaKey && !i.archived)
        : null;
      if ((data.refId && !reference) || (data.ideaKey && !idea))
        throw Error("这条素材已移除，请重新选择");
      const t = show(data.showId || state.showId) || builtins[0];
      const template = structuredClone(t);
      const style = styleFor(state, template);
      if (style) {
        for (const k of ["opening", "voice", "cuts", "ending", "sound"])
          if (style[k])
            template[k] = [template[k], style[k]]
              .filter(Boolean)
              .join("。")
              .slice(0, 1000);
      }
      const localOnly = !!state.writingLimited || data.localOnly === true;
      const job = {
        id: randomUUID(),
        status: "active",
        progress: "正在读取帖子",
      };
      state.writing = job;
      const progress = (msg) => {
        job.progress = String(msg).slice(0, 120);
        save();
      };
      save();
      Promise.resolve()
        .then(() =>
          write({
            localOnly,
            text: String(data.text || ""),
            body: String(data.body || ""),
            jobs: state.jobs,
            reference,
            idea,
            readVideo: data.video === true ? readVideo : undefined,
            scratch,
            preference: state.preference,
            template,
            progress,
          }),
        )
        .then((result) => {
          if (result.quotaReached) state.writingLimited = true;
          const draft = {
            ...result,
            id: randomUUID(),
            created: Date.now(),
            show: structuredClone(t),
            sourceKey: idea?.key,
            referenceId: reference?.id,
            motion: normalizeMotion(t.motion),
            style: style ? { name: style.name } : undefined,
          };
          draft.coal = castFor(draft, t);
          draft.talkMusic = t.music;
          state.drafts.unshift(draft);
          Object.assign(job, {
            status: "ready",
            draft: draft.id,
            progress: "脚本已生成",
          });
        })
        .catch((e) => {
          job.status = "failed";
          job.progress = /^[\u4e00-\u9fff]/.test(e.message)
            ? e.message.slice(0, 180)
            : "读取失败。可以在下方补贴原帖正文后重试。";
        })
        .finally(save);
      return job;
    }
    if (route === "coal") {
      if (
        !d ||
        !Array.isArray(data.rows) ||
        data.rows.length !== d.shots.length
      )
        throw Error("镜头有更新，请重新打开拍摄稿");
      const voices = data.rows.map((x) =>
        String(x.voice || "")
          .trim()
          .slice(0, 500),
      );
      const changed = d.shots[0].voice !== voices[0];
      d.coal = data.rows.map((r, i) =>
        reaction(i === revealOf(d) ? -1 : r.coal),
      );
      d.shots.forEach((s, i) => {
        s.voice = voices[i];
      });
      if (changed && voices[0]) d.openingA = voices[0];
      d.talkMusic = data.music === "builtin" ? "builtin" : "none";
      d.updated = Date.now();
      save();
      return { id: d.id };
    }
  };
}
