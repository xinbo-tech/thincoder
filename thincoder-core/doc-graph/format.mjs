/**
 * doc-graph/format.mjs — 输出面的四个纯格式化函数（零 db、零 fs）。
 *
 * 为什么单独一档：`fmtItem` / `truncNote` 被必读包、影响面、总览、符号面四处共用，
 * 原先与解析、库查询混在一档里；`truncNote` 还带一条产品口径 —— 列表截断必须显式说出
 * 「还有 N 条没列」，绝不静默丢弃（P1-5 输出诚实性）。这条口径集中在这里，改一次到处生效。
 */

/** P0-1 符号级边：输出优先用 `symbol` 列，非符号边退回 `detail`（`doc-cites` 的原文路径等）。 */
export function edgeLabel(e) {
  const label = String(e?.symbol ?? "").trim() || String(e?.detail ?? "").trim()
  return label ? ` [${label}]` : ""
}

export function formatOtherCandidatesNote(otherCandidates) {
  if (!Array.isArray(otherCandidates) || otherCandidates.length === 0) return ""
  const items = otherCandidates.slice(0, 5).map((c) => `${c.path}${c.symbol ? ` [${c.symbol}]` : ""}${c.lines ? ` (${c.lines}行)` : ""}`)
  return `> 已自动展开最优先候选；其他同名候选（如需查其他项请传精确路径）：${items.join(" · ")}`
}

export function fmtItem(item, extra = "") {
  const ln = item.lines ? ` (${item.lines} 行)` : ""
  return `  - ${item.path}${ln}${extra ? `  — ${extra}` : ""}`
}

/**
 * P1-5 输出诚实性：列表按上限截断时返回「其余 N 条未列出」标记行，绝不静默丢弃超限条目。
 * 调用点按 `...(truncNote(total, shown, label))` 展开；无超限时返回空数组。
 */
export function truncNote(total, shown, label = "其余") {
  const rest = Math.max(0, Number(total) - Number(shown))
  if (rest <= 0) return []
  return [`  - …（${label} ${rest} 条未列出，共 ${total} 条；可收窄 query 或对该档调 read 取全文）`]
}
