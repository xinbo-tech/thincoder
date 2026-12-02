/**
 * agent-tools/batch-read.mjs — 批次档只读读面（read-data-interface 批 · 设计档
 * `docs/cli/design/READ-DATA-INTERFACE.md` §2.5 / §3.3 · 台账 #887；`read` 动作与评审侧批档简报批 ·
 * `docs/core/design/BATCH-RECORD.md` §4.25 ∥ `docs/core/design/ADVISOR-GUARDS.md` §2.5 · 台账 #2616）。
 *
 * `listBatchRecords({ cwd, bases })` —— ACP `batch/list` 与变更观察器共用的**文件集 + 段状态单源**：
 * 文件集 = 基底根（`batchDocBases`——声明面单源）下全部 `*.md`（递归；收集器 `collectMarkdownFiles`
 * 转导出复用）；路径升序稳定；单档读错跳过（尽力面）。各段状态 = `readSectionStatusWord`（段头 /
 * 状态行正则 / 词表全消费 batch-skeleton 单源——与冻结门字面零漂移；`§4` / `§6` = 字面「无状态词」）。
 *
 * `read` 面（`BATCH-RECORD.md` §4.25）三件共用同一把尺——段界与状态词不各判一次：
 *  - `batchRecordIndex(src)` —— 档头区三行（编制 ∥ 台账 ∥ 批起 sha）+ 逐段一行（状态词 ∥ 正文行数）。
 *  - `batchSectionWindow(src, seg, offset)` —— 段体行集按 `READ_WINDOW` 切片（1 基、段体首行 = 1）。
 *  - `readBatchRecord({ args, pickTarget })` —— action 执行体：目标经 `pickTarget`（D-BR21 一处判据：
 *    绑定 ∥ 在飞 ∥ depth-0 path），**零写盘、零台账事务、零 doc-check 门、零 `_batchWrites`**；
 *    冻结档读得到（冻结是写门，读一份已收口档正是下一批学上一批的方式）。
 *  - `buildBatchBrief(batchDoc, cwd)` —— 评审消息里的 `## Batch record` 块（`ADVISOR-GUARDS.md` §2.5）：
 *    解析后的绝对路径 + 同一份索引 + 两句指令句；未绑定 ⇒ 空串（块不出现，空串是调用方算出来的结果）。
 *
 * 依赖单向：本档 import `batch-lifecycle.mjs`（文件集收集器 ∥ 段号谓词）与 `batch-segment-vocab.mjs`
 * （段体行集 ∥ 状态词）——两者都不 import 本档。
 */
import { readFileSync } from "node:fs"
import { basename, resolve } from "node:path"

import { collectMarkdownFiles, segmentNumber } from "./batch-lifecycle.mjs"
import { batchDocBases } from "./batch-paths.mjs"
import { readSectionStatusWord, sectionBodyLines } from "./batch-segment-vocab.mjs"

/** 段号表（1–6——输出映射键序固定；`readSectionStatusWord` 消费数形段号）。 */
const SEGMENTS = [1, 2, 3, 4, 5, 6]

/** 一次 `read` 窗口至多取回的段体行数（契约值只住 `BATCH-RECORD.md` §4.25；本档是实现面）。 */
export const READ_WINDOW = 200

/** 批次档列举（只读）：`{ batches: [{ file, path, sections }] }`——`path` = 绝对路径（`/` 归一）、
 *  `file` = basename、`batches` 按路径升序；单档读错跳过（尽力面）。`bases` 缺省 = `batchDocBases(cwd)`。 */
export function listBatchRecords({ cwd, bases } = {}) {
  const base = cwd
  const roots = bases ?? batchDocBases(base)
  const files = new Set()
  for (const root of roots) for (const abs of collectMarkdownFiles(root)) files.add(abs.replace(/\\/g, "/"))
  const batches = []
  for (const p of [...files].sort()) {
    let src
    try { src = readFileSync(p, "utf8") } catch { continue } // 单档读错跳过（尽力面）
    const sections = {}
    for (const seg of SEGMENTS) sections[`§${seg}`] = readSectionStatusWord(src, seg)
    batches.push({ file: basename(p), path: p, sections })
  }
  return { batches }
}

/** 档头区一行的取法（行首 `> 编制` / `> 台账` / `批起 sha =` 三种结构行）；取不到 ⇒ 缺行读数。
 *  「缺行」与「无状态行」同形：索引要说的是这份档此刻有什么，不是它本该有什么。 */
function headerLineOf(src, re, missing) {
  const m = re.exec(src)
  return m ? m[0].trim().replace(/^>\s*/, "") : missing
}

/**
 * 段索引（纯函数 · 零 fs）：档头区三行 + 逐段一行（状态词 ∥ 正文行数）。
 * 与 `batchSectionWindow` 读同一组判据（`sectionBodyLines` ∥ `readSectionStatusWord`）——索引里的行数
 * 就是窗口回复的「共 T 行」，两处不各数一次。
 * @param {string} src — 档全文
 * @returns {string} 索引正文（不含绝对路径与下一次调用的形——那两件由调用方拼）
 */
export function batchRecordIndex(src) {
  const header = [
    headerLineOf(src, /^>\s*编制.*$/m, "（无编制行）"),
    headerLineOf(src, /^>\s*台账.*$/m, "（无台账行）"),
    headerLineOf(src, /^批起 sha\s*=.*$/m, "（无批起 sha 行）"),
  ]
  const sections = SEGMENTS.map((seg) => {
    const word = readSectionStatusWord(src, seg)
    const count = (sectionBodyLines(src, seg) ?? []).length
    return `§${seg} · ${word ?? "无状态行"} · ${count} 行`
  })
  return [...header, "", ...sections].join("\n")
}

/**
 * 段体窗口（纯函数 · 零 fs）：`offset` 1 基、段体首行 = 1、至多 `READ_WINDOW` 行。
 * 两条拒面都点名被替换的参数与可判读数（**无默认值**：默认值会替调用方选起点，错的那一次静默从中间读，
 * 而读者看不出少了半段）：
 *  - 段头缺失 ⇒ 拒并点名 `segment`（不回退整档——回退之后读者以为手里是那一节，实际是六段全文）；
 *  - `offset` 非 ≥1 的整数 ∥ 超过该段正文行数 ⇒ 拒并点名 `offset` 与该段总行数（空窗口读起来像
 *    「这段读完了」，而它与「这段就到这里」是两件事）。
 * @param {string} src — 档全文
 * @param {number} seg — 段号（已由 `segmentNumber` 解出的数形）
 * @param {number} offset — 段体内的 1 基起始行
 * @returns {{start:number, end:number, total:number, lines:string[], nextOffset:number|null}}
 */
export function batchSectionWindow(src, seg, offset) {
  const body = sectionBodyLines(src, seg)
  if (body === null) {
    throw new Error(`batch: read got segment "§${seg}" but this batch record has no "## §${seg}" section header — pass a section the record carries (§1–§6, e.g. "§2"). Nothing was written.`)
  }
  const total = body.length
  if (!Number.isInteger(offset) || offset < 1 || offset > total) {
    throw new Error(`batch: read got offset ${JSON.stringify(offset ?? null)} for §${seg} — offset must be an integer ≥ 1 and at most ${total} (the §${seg} body length; 1-based, the first body line is 1). Nothing was written.`)
  }
  const end = Math.min(total, offset + READ_WINDOW - 1)
  return { start: offset, end, total, lines: body.slice(offset - 1, end), nextOffset: end < total ? end + 1 : null }
}

/** 段索引回执（尾行 = 绝对路径 ∥ 下一次调用的形）。路径归一 `/`：与 `listBatchRecords` ∥ 批档简报同一形，
 *  读它的人拿到的是可执行的路径，而不是一串可能被当成转义的 `\`。 */
function renderIndexReceipt(abs, src) {
  return [
    batchRecordIndex(src),
    "",
    `${abs.replace(/\\/g, "/")} · next: batch({"action":"read","segment":"§1","offset":1}) — each window carries up to ${READ_WINDOW} lines`,
  ].join("\n")
}

/** 段窗口回执（首行 `§N · 行 a-b / 共 T`；未完则尾行给下一 `offset`）。 */
function renderWindowReceipt(src, segRaw, offset) {
  const seg = segmentNumber(segRaw)
  if (seg === null) {
    throw new Error(`batch: read got segment ${JSON.stringify(segRaw ?? null)} — pass the section number the record carries ("§2" and "2" are the same section, e.g. "§2"). Nothing was written.`)
  }
  if (offset === undefined || offset === null) {
    throw new Error(`batch: read needs offset whenever segment is given — segment names a section, offset names where in its body to start (1-based: the first body line is 1, at most ${READ_WINDOW} lines per window). Omit segment for the whole-record index, or pass offset to open a window. Nothing was written.`)
  }
  const w = batchSectionWindow(src, seg, offset)
  const lines = [`§${seg} · 行 ${w.start}-${w.end} / 共 ${w.total}`, "", ...w.lines]
  if (w.nextOffset !== null) {
    lines.push("", `next: offset: ${w.nextOffset} — batch({"action":"read","segment":"§${seg}","offset":${w.nextOffset}})`)
  }
  return lines.join("\n")
}

/**
 * `read` 执行体（只读）：目标经 `pickTarget`（D-BR21 一处判据——绑定 ∥ 在飞 ∥ depth-0 path，`path`
 * 的子代理拒面也在那里），零写盘、零台账事务、零 doc-check 门、零 `_batchWrites` 计数。
 * 两种调用形（§4.25 的表）：无 `segment` ⇒ 段索引；`segment` + 必填 `offset` ⇒ 该段一个窗口。
 * 段号与 `offset` 的两条拒面见 `renderWindowReceipt` ∥ `batchSectionWindow`。
 * @param {{args: object, ctx: object, review: boolean, pickTarget: (raw?: string) => string}} p —
 *   `ctx` ∥ `review` 不消费（目标定位全在 `pickTarget`）；形与 `checkBatchRecord` 同款，调用面只换函数名
 * @returns {string} 回执（索引 ∥ 窗口）
 */
export function readBatchRecord({ args, ctx, review, pickTarget }) {
  const abs = pickTarget(args?.path)
  const src = readFileSync(abs, "utf8")
  const segRaw = args?.segment
  if (segRaw === undefined || segRaw === null) return renderIndexReceipt(abs, src)
  return renderWindowReceipt(src, segRaw, args?.offset)
}

/** §2 机读清单的标题行（`**受影响文件（机读清单）**` 或同名标题——前导 `#`、加粗标记与行内代码标记都剥掉，
 *  尾部冒号忽略；与 doc-check 的 `plannedPathsOf` 同一条判据）。 */
const CHANGE_SET_HEADING = /^\s*(?:#{1,6}\s*)?(?:\*\*)?`?受影响文件（机读清单）`?(?:\*\*)?\s*:?\s*$/

/**
 * 本批变更区（F36）：从 §2 的机读清单表取第一列路径。
 * 判据 = `docs/core/design/ADVISOR-GUARDS.md` §2.5 与 doc-check 的 `plannedPathsOf` 同源——
 * 表头 `| 档 | 分拆方案 |`，第一列一个路径；标题缺失 / 表缺失 ⇒ 空数组（不猜）。
 * @param {string} src — 批档全文
 * @returns {string[]} 仓根相对路径（原样，不归一——读者按批档写的形去读）
 */
function batchChangeSetFromSrc(src) {
  const body = sectionBodyLines(src, 2) ?? []
  const at = body.findIndex((line) => CHANGE_SET_HEADING.test(line))
  if (at < 0) return []
  const out = []
  let inTable = false
  for (let i = at + 1; i < body.length; i++) {
    const line = body[i].trim()
    if (!line.startsWith("|")) {
      if (inTable) break
      continue
    }
    inTable = true
    const first = (line.split("|")[1] ?? "").trim()
    if (!first || /^[-:]+$/.test(first) || first === "档") continue
    out.push(first)
  }
  return out
}

/**
 * 评审消息的批档简报块（`ADVISOR-GUARDS.md` §2.5）：块标题 + 三件（解析后的绝对路径 ∥ 档头区 ∥ 逐段一行）
 * + 两句指令句（过程证据不是评审对象；检索面那句真话）。**只给路径与索引，不复制正文**——正文每轮重发、
 * 随实施增长，路径加索引是常量大小，读者按需 `read`。
 * 未绑定（`null` / `undefined` / 空串）⇒ 空串：块不出现，且这个空串是调用方算出来的结果（§2.5 参数面）。
 * @param {string|null|undefined} batchDoc — 本笔绑定的批档（启动时点的快照值）
 * @param {string} cwd — 解析绝对路径的基准（`buildBatchBrief` 不给默认值：基准错了，路径就是别人的档）
 * @returns {string} 简报块（含尾空行——与对象声明块的段间空行同形）∥ 空串
 */
export function buildBatchBrief(batchDoc, cwd) {
  if (batchDoc === undefined || batchDoc === null || batchDoc === "") return ""
  if (typeof batchDoc !== "string") {
    throw new TypeError("buildBatchBrief: batchDoc must be a string path, or empty/null for an unbound review — the binding value is passed through as it is, so a non-string here is a call-site defect, never a record to guess at.")
  }
  if (typeof cwd !== "string" || !cwd.trim()) {
    throw new TypeError("buildBatchBrief: cwd must be a non-empty string — the brief prints the resolved absolute path, so the base it resolves against is required and is never defaulted.")
  }
  const abs = resolve(cwd, batchDoc).replace(/\\/g, "/")
  let src
  try {
    src = readFileSync(abs, "utf8")
  } catch (e) {
    throw new Error(`buildBatchBrief: the bound batch record could not be read at ${abs} — ${e?.message ?? e}. The brief is built from the record itself, never from memory: fix the binding or restore the record before a review is briefed on it.`)
  }
  const changeSet = batchChangeSetFromSrc(src)
  const changeSetBlock = changeSet.length > 0
    ? [
        "",
        "## This batch's change set (F36)",
        "The files this batch changes. For a document that is both in the review list and in this list, judge the parts this batch touched; the rest of that document is existing content, not this batch's work:",
        ...changeSet.map((p) => `- ${p}`),
        "",
      ]
    : []
  return [
    "## Batch record",
    `${abs} — read this file in full.`,
    batchRecordIndex(src),
    ...changeSetBlock,
    "",
    "The batch record is process evidence, not a review target: §2 is the task book the work must satisfy, §1 is the ruling on it and §3 is the previous round's record — none of the three is a review basis. When you read it, the search face applies: `grep` / `glob` / `ls` / `tree` omit process documents unless you pass `includeProcessDocs: true`, and an empty default search does not mean the record is absent.",
    "",
  ].join("\n")
}