import { C } from "./ansi.mjs"
import { parseModelRef } from "@thincoder/core/config.mjs"

/** /model command: open the session model picker, or switch the SESSION model directly via
 *  `/model <provider>:<model>`（MODEL-MERGE-SESSION——裁定③：裸 provider 拒——显式 p:m；
 *  MODEL-SELECTION v2：显式复合一律放行——仅[空值/裸值/未知 provider]无效（M4），候选清单
 *  由运行期拉取决定——不再有成员校验）。
 *  /model 是会话级操作（写槽）——2026-11-30 用户裁定：换模型只改当前会话的模型，不写回
 *  config.defaultModel。config 默认模型显式设置走 /config → 默认模型。
 *  ctx: { agent, openModelPicker, selectModel, pushLine } */
export async function handleModelCommand(ctx, args = []) {
  const raw = args[0]?.trim()
  if (!raw) {
    ctx.openModelPicker().catch((e) => ctx.pushLine(`[error] ${e.message}`, C.error))
    return
  }
  // 首冒号复合解析（parseModelRef——裸 provider / 未知 provider / 空模型段 → ok:false；
  // 候选外/多冒号一律放行——M4）
  const parsed = parseModelRef(raw, ctx.agent.providers)
  if (!parsed.ok) {
    ctx.pushLine(`[error] ${parsed.reason}`, C.error)
    ctx.pushLine(`/model 用法: /model provider:model（会话级——只改当前会话）`, C.dim)
    return
  }
  await ctx.selectModel({ provider: parsed.provider.name, model: parsed.model }).catch((e) => ctx.pushLine(`[error] ${e.message}`, C.error))
}
