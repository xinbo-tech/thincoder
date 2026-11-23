/**
 * provider/reasoning-echo.mjs — 推理回声的可空累加器（设计 = `docs/core/design/AGENT-LOOP.md` §5.4）。
 *
 * 表示法单点：`null` = 服务端这一轮没给推理，非空字符串 = 给出的原文。空串不表示任何东西——
 * 它既不是「没给」也不是原文，所以本档不接受它作为「有推理」。四条 transport 读者
 * （`sse.mjs` 的 SSE 累加与整块非 SSE 两支 ∥ `anthropic.mjs` ∥ `google.mjs` ∥ `responses.mjs`）
 * 与 `core.mjs` 的续写 ∥ 重试拼接共用本函数：空串入口与 `null` 起算只在这里实现一次。
 */

/** `current` = 已收原文（或 `null`）；`add` = 新到的 delta。
 *  空 delta 不改值（`""` 与 `null` 都留回原值），首个非空 delta 直接成为值，其后拼接。
 *  纯函数：不抛、零 IO、不改入参。 */
export function appendReasoning(current, add) {
  if (typeof add !== "string" || add === "") return current
  return current === null ? add : current + add
}