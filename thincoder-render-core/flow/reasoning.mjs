/**
 * reasoning.mjs — 推理块构件面（核化 `webview/streaming.js` `onReasoning` 的 DOM 面——
 * 判定表 §3 行 47「拆」；`ctx` 指针 / 子回合边界判据 / rAF 调度留端 = `flow/stream.mjs`）。
 */
import { md } from "../md.mjs"
import { t as coreT } from "../i18n.mjs"

/** 格式化推理耗时（秒：<10s 保留 1 位小数，最低 0.1s；≥10s 取整数秒）。 */
export function formatReasoningSecs(durationMs) {
  const sec = Math.max(0.1, (Number(durationMs) || 0) / 1000)
  return sec >= 10 ? String(Math.round(sec)) : sec.toFixed(1)
}

/** 单源推导推理块摘要文案：
 *  - live 态（无 `durationMs`）：`phase === "planning"` ⇒ `status.planningNext`，否则 `status.thinking`；
 *    `ellipsis` 缺省真（附 `…`），桌面由 CSS `::after` 绘尾缀时传 `ellipsis: false`。
 *  - 终态（非负 `durationMs`）：`status.plannedNextFor` / `status.thoughtFor`（已含耗时，不附 `…`）。 */
export function reasoningSummaryText(model = {}, deps = {}) {
  const t = deps.t ?? coreT
  const isPlanning = model?.phase === "planning"
  const ms = model?.durationMs
  if (typeof ms === "number" && Number.isFinite(ms) && ms >= 0) {
    const key = isPlanning ? "status.plannedNextFor" : "status.thoughtFor"
    return t(key, { sec: formatReasoningSecs(ms) })
  }
  const key = isPlanning ? "status.planningNext" : "status.thinking"
  return deps.ellipsis === false ? t(key) : t(key) + "…"
}

/** 推理块（`details.reasoning-block` + summary + `.reasoning-content`；**默认展开**——2026-10-19 用户裁定：折叠态
 *  看不出模型在跑还是在卡（推翻 #875 · 2026-10-04「默认折叠」——该号仅作 as-of 出处）；手动折叠仍可只看摘要；恢复径 `flow/block.mjs` `buildAssistantRestore` 同拍携 `open`）。
 *  `model.text` 在场 ⇒ 经核 md 渲染进内容区；缺省 = 空块（live 流式面——
 *  内容由 `flow/stream.mjs` 的重渲器逐帧写入）。
 *  `model.phase`（`"thinking"` 缺省 / `"planning"` 工具后规划下一步）与 `model.durationMs` 共同决定摘要文案。
 *  返回 `{ el, content, summary }`。 */
export function renderReasoning(model = {}, deps = {}) {
  const details = document.createElement("details")
  details.className = "reasoning-block"
  details.open = true
  const summary = document.createElement("summary")
  summary.textContent = reasoningSummaryText(model, deps)
  if (typeof model?.durationMs === "number" && Number.isFinite(model.durationMs) && model.durationMs >= 0) {
    summary.dataset.settled = "true"
  }
  details.appendChild(summary)
  const content = document.createElement("div")
  content.className = "reasoning-content"
  if (typeof model.text === "string" && model.text) content.innerHTML = md(model.text)
  details.appendChild(content)
  return { el: details, content, summary }
}
