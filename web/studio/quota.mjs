// Limit detection stays on the error path. A post that happens to discuss
// model quotas must never change the workbench's generation preferences.
export function reachedQuota(error) {
  const description = [
    error?.code,
    error?.status,
    error?.message ?? error,
    error?.cause?.message,
  ].join(" ");
  return /quota|usage[_ -]*(?:cap|limit)|billing[_ -]*hard[_ -]*limit|rate[_ -]*limit|\b429\b|(?:no|insufficient|out of) credits|(?:额度|配额|用量|次数|余额).{0,10}(?:不足|上限|已满|用尽|用完|耗尽|超限)|(?:超过|达到|用尽|用完|耗尽).{0,8}(?:额度|配额|用量|上限)/i.test(
    description,
  );
}

export const quotaMessage =
  "Codex 已返回额度或频率限制，拾趣已停止新的 AI 请求。本地功能仍可用。";
const sessions = new Map();
export function registerQuotaGuard(scratch, state, save) {
  sessions.set(scratch, { state, save });
}
export async function withQuota(scratch, run) {
  const current = sessions.get(scratch);
  if (current?.state.writingLimited) throw Error(quotaMessage);
  try {
    return await run();
  } catch (error) {
    if (current && reachedQuota(error)) {
      current.state.writingLimited = true;
      current.save();
      throw Error(quotaMessage, { cause: error });
    }
    throw error;
  }
}
