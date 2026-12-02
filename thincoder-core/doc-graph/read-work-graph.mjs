/**
 * doc-graph/read-work-graph.mjs — `read` 返回值里的**图谱头**（2026-12-03 批，台账 #135，需求 F8 与验收 11）。
 *
 * 为什么在这一层：`read` 的输出本体是「这份档的内容」（`L<n>\t正文` 是逐字格式），图谱只能在**层标识之后、
 * 正文之前**附一段独立的元信息 —— 与层标识同一条规矩（元信息单起一行、绝不掺进正文行）。本档只产出那一段
 * 文本，正文、层标识、双端截断一个字节都不动。
 *
 * 三条纪律：
 * - **不阻塞读档，但「没有头」的各种情形必须分清** —— 下面这份枚举是**唯一出处**（`tools/file.mjs` 两处
 *   只指过来，不各自报计数：重复必漂，本批已经漂过一次）：
 *   ① 档不在盘上 ⇒ `""`（`read` 自己的「路径不存在」已经说明，图谱再插一句是重复）；
 *   ② 扩展名不在图谱准入名单 ⇒ `""`（图外档问也没用）；
 *   ③ 文档档落 `unlayered`（不在任何文档根声明内）⇒ `""`（Q4 裁定：只认声明内的档）；
 *   ④ 图**确实**没有未读关联面 ⇒ `""`（真静默，也是唯一该静默的一种）；
 *   ⑤ **图谱没用成**（无仓根 / 超阈值冷仓 / 查询或取数出错，含增强模块取不到）⇒ **出一条与
 *   `glob`/`ls`/`grep` 同规的 `[graph] …` 降级行**（需求 F8「给出可见降级说明」）。
 *   ④ 与 ⑤ 混作一谈会让读的人把「没有注记」读成「没有关联」—— 那是这条通道最不该犯的错。
 * - **无开关**：与 `ls`/`tree`/`glob`/`grep` 的注记一致（需求 F8「不提供 on/off 开关」）；
 * - **不写已读状态**：只读会话已读集（`agent._graphFullReadFiles`）来过滤，绝不回写；图谱头不等于已读全文
 *   （需求 §1），也不写 `_graphReadingPack`。
 *
 * 闭包纪律：本档**只由 `tools/file.mjs` 动态 `import`**（与 `tools/search.mjs` 取 `search-augment.mjs` /
 * `glob-work-graph.mjs` / `ls-work-graph.mjs` 同一条），故它的取数链不进程壳静态闭包。
 */
import { existsSync } from "node:fs"

import { getMissingReadingPack } from "../doc-graph.mjs"
import { CODE_EXTENSIONS, DOC_EXTENSIONS } from "./code-parsers.mjs"
import { graphMissingRows } from "./format.mjs"

/** 扩展名（含点、小写）；取不到点 ⇒ 空串。 */
function extOf(p) {
  const i = String(p ?? "").lastIndexOf(".")
  return i < 0 ? "" : String(p).slice(i).toLowerCase()
}

/** 图谱没用成时的可见降级说明（需求 F8）。与 `glob`/`ls`/`grep` 的降级行同规：说清原因，并说清读档本身没受影响。 */
function degradationLine(diag) {
  const tail = "read 正文不受影响。"
  if (diag.reason === "cold-skipped") {
    return `[graph] Cold graph skipped: ${diag.fileCount ?? "?"} files exceed 2500; ${tail}需覆盖时显式建图：repo_graph(action="overview")。\n`
  }
  if (diag.reason === "root-missing") return `[graph] 项目根不存在，本次无图谱注记；${tail}\n`
  return `[graph] ${diag.message || "图谱增强失败"}；${tail}\n`
}

/**
 * 产出 `read` 的图谱头（含尾换行；无可报内容时返回 `""`）。
 *
 * @param {{ abs?: string, ctx?: any, selfFullRead?: boolean }} input
 *   `abs` = 已解析出的档绝对路径；`ctx` = 工具上下文（取 `cwd` 与会话已读集）；
 *   `selfFullRead` = 本次是默认整档读（不传 `offset`/`limit`）—— 那种场合把该档自身从清单里排除：
 *   正在整档读它，再把它列成「尚未整档 read」是误导。窗口读**不**豁免：你确实只读了片段。
 * @returns {Promise<string>}
 */
export async function buildReadGraphHead({ abs, ctx, selfFullRead = false } = {}) {
  try {
    const root = ctx?.cwd
    if (!abs) return ""
    // 档本身不在盘上 ⇒ `read` 自己会报「路径不存在」，无需图谱再插一句。
    if (!existsSync(abs)) return ""
    // 有档却没仓根：这是「图谱没用成」的一种，要可见降级 —— 不是「没有关联面」。
    if (!root) return degradationLine({ reason: "root-missing" })
    // 前置闸：只对图谱准入的档种取数（名单源 = `code-parsers.mjs`，不自造一份）。
    // 图外的档问也没用，且能省掉每读一个 `.json` / 无扩展名档都要走一次建图核对的成本。
    const ext = extOf(abs)
    if (!CODE_EXTENSIONS.has(ext) && !DOC_EXTENSIONS.has(ext)) return ""
    // 文档档还要过**层标识判据**（Q4 裁定：只认文档根声明内的档）—— 与注入侧的 `filterSeedsByLayer`
    // 同一判据、同一个单源（`docLayerName`）。`README.md` / `AGENTS.md` 一类落 `unlayered`，不给头。
    // 走动态 `import`：`process-doc-mark.mjs` 的静态闭包经 `declaration.mjs` → `memory/file-walk.mjs`
    // 达 `memory/schema.mjs`（`node:sqlite`），不静态引它。
    if (DOC_EXTENSIONS.has(ext)) {
      const { docLayerName } = await import("../tools/process-doc-mark.mjs")
      if (docLayerName(abs) === "unlayered") return ""
    }
    const readSet = new Set(ctx?.agent?._graphFullReadFiles instanceof Set ? ctx.agent._graphFullReadFiles : [])
    if (selfFullRead) readSet.add(abs)
    const diag = {}
    const pack = await getMissingReadingPack(root, { targetFiles: [abs], fullReadFiles: readSet, diagnostics: diag })
    const rows = graphMissingRows(pack)
    // 「图确实没有关联面」与「图谱没用成」必须分开处置 —— 五种情形的唯一枚举在本档头，这里不重复。
    if (diag.available === false) return degradationLine(diag)
    if (rows.length === 0) return ""
    // 措辞必须写成关于**那一刻**的事实：这一段随本次返回值进永久历史，写成「当前尚未读」在后续轮次里会过期误导
    // （需求 F8、设计 §4.1）。`grep` 的注记同样进历史、同样以「尚未整档 read」立论，形态一致。
    return `[repo_graph · 读到这一档时，图谱显示以下高关联档尚未整档 read：\n${rows.join("\n")}\n图谱注记不等于已读全文，先补读再改。]`
  } catch (error) {
    // 意外异常同样走可见降级（需求 F8）：静默会把「图谱没用成」读成「没有关联」。
    return degradationLine({ reason: "error", message: error?.message })
  }
}
