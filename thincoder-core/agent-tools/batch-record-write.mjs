/**
 * agent-tools/batch-record-write.mjs — 批次档**段写入执行面**（append ∥ edit ∥ update 三条写动作的读写与门）。
 *
 * 2026-11-05 拆档族从 `batch.mjs` 迁出：工具面（`batch` 的 schema 与 action 分发）留原档，执行面住本档。
 * `appendBatchRecord`、`editBatchRecord` 与 `updateBatchRecord`（批量原子更新多节/多处）共享同一套
 * 身份白名单、目标解析、冻结/占位检查、段写入纯变换（`applyAppendInMemory` / `applyEditInMemory`）与
 * 文档机检门——单笔与批量语义完全一致，批量任一条目失败或过不了机检门即整体回滚（零字节落盘）。
 *
 * 依赖单向：`batch-segment-vocab ← batch-skeleton ← …（gate ∥ closeout ∥ reopen ∥ lifecycle）← 本档 ← batch.mjs`。
 */
import { readFileSync, writeFileSync } from "node:fs"
import { DEPTH0_SEGMENTS, ROUND_HEADING_RE, SEGMENT_BY_ROLE, SEGMENT_BY_ROLE_NORMAL, STATUS_LINE_RE, findPlaceholderResidue, firstZoneStatusLineRange, goAheadEndLine, goAheadReceiptLine, nextRoundNumber, placeholderResidueError, readBatchStatusLine, reviewWritableSegment, sectionHeaderRe, sectionThreeDesignTrackError, statusDonePlan, statusPassPlan, statusResetPlan, updateSectionStatusLine, verdictGapOf, zoneStatusCount } from "./batch-skeleton.mjs"
import { batchDocBases, resolveBatchDocPath } from "./batch-paths.mjs"
import { gateReceiptLine, gateRefusalMessage, runBatchGate } from "./batch-gate.mjs"
import { assertSectionFiveGate } from "./batch-closeout.mjs"
import { findInFlightBatch } from "./batch-lifecycle.mjs"
import { todayLocal } from "./batch-reopen.mjs"

/** text / newText 单次上限（BATCH-RECORD.md §4.1）。 */
export const MAX_TEXT_CHARS = 20000
/** action:"update" 单次调用允许的最大条目数（覆盖六段 + 同段多处编辑，防异常巨包）。 */
export const MAX_UPDATE_ENTRIES = 20
/** 凭证形态（`BATCH-RECORD.md` §4.1——三形）：两字面勿合并（`CRED_RE` 走 `.replace()` 须 `/g`，`CRED_TEST_RE` 逐行 `.test()` 须非 `/g`）。 */
const CRED_RE = /\[DESIGN-TOKEN:[^\]]*\]|designId\s*:\s*\S+|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}:\d{10,16}/g
const CRED_TEST_RE = /\[DESIGN-TOKEN:[^\]]*\]|designId\s*:\s*\S+|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}:\d{10,16}/

// ─── 共用校验与定位助手 ─────────────────────────────────────────────────────

/** 段号解析：`§2` / `2` / `§2 批次任务` 均可；无法解析 → null。 */
function segmentNumber(raw) {
  const m = /^§?\s*(\d+)/.exec(String(raw ?? "").trim())
  return m ? Number(m[1]) : null
}

/** 身份 → 可写段号；无写权身份 → null。工程设计轨的评审实例返回 null（§4.4 只读）。 */
function allowedSegment(agent, review, engineering, reviewTrack) {
  if (review) return reviewWritableSegment(engineering, reviewTrack)
  const role = agent?._role
  return SEGMENT_BY_ROLE[role] ?? (engineering ? null : SEGMENT_BY_ROLE_NORMAL[role]) ?? null
}

/** 无写权身份拒串（`append` / `edit` / `update` 共用）。 */
function noSegmentError(engineering) {
  return engineering
    ? "batch_segment: no segment is writable by this caller — the channel exists for eng-designer (§2), eng-coder (§5) and design reviews bound to a batch record (§3); the parent agent writes §1/§4/§6 through ordinary document writes."
    : "batch_segment: no segment is writable by this caller — the channel exists for eng-designer (§2), eng-coder (§5) and design reviews bound to a batch record (§3); in normal mode the parent agent writes §1/§2/§4/§5/§6 through ordinary document writes."
}

/** 凭证剥除 + 伪造轮次标题丢弃（BATCH-RECORD.md §4.1 F6/AC30/AC34）。 */
function sanitizeText(text, dropStamp) {
  const kept = []
  for (const line of text.replace(/\r\n?/g, "\n").split("\n")) {
    if (dropStamp && ROUND_HEADING_RE.test(line)) continue
    if (!CRED_TEST_RE.test(line)) { kept.push(line); continue }
    const cleaned = line.replace(CRED_RE, "").replace(/[ \t]+$/, "")
    if (cleaned.trim()) kept.push(cleaned)
  }
  return kept.join("\n")
}

/** 段尾定位 + 插入（append-only；仅 §3 盖工具轮次戳）。
 *  `roundLabel` = 戳里的写入者身份：评审实例写 ⇒ 「评审子代理」，depth-0 主 agent 代记结论块 ⇒ 「主 agent」。
 *  留着硬编码会把主 agent 写的块标成评审写的——作者身份写错比不写更坏。 */
function insertIntoSection(src, seg, text, blockLead = "", roundLabel = "评审子代理") {
  const hdr = sectionHeaderRe(seg).exec(src)
  if (!hdr) throw new Error(missingSectionError(seg))
  const nextRe = /^## §\d/gm
  nextRe.lastIndex = hdr.index + hdr[0].length
  const next = nextRe.exec(src)
  const endIdx = next ? next.index : src.length
  const roundN = seg === 3 ? nextRoundNumber(src, 3) : 0
  const stamp = seg === 3 ? `### 轮次 ${roundN}（${roundLabel}）\n\n` + (blockLead ? `${blockLead}\n\n` : "") : ""
  const payload = stamp + text
  const before = src.slice(0, endIdx)
  const after = src.slice(endIdx)
  const eol = src.includes("\r\n") ? "\r\n" : "\n"
  const lead = before === "" ? "" : before.endsWith(eol + eol) ? "" : before.endsWith(eol) ? eol : eol + eol
  const written = before + lead + payload.replaceAll("\n", eol) + eol + (after === "" ? "" : eol) + after
  return { written, roundN }
}

/** 段体字符区间（`## §N` 标题行尾之后 → 下一 `## §N` 段头之前；段头缺失 ⇒ null）。 */
function sectionBodySpan(src, seg) {
  const hdr = sectionHeaderRe(seg).exec(src)
  if (!hdr) return null
  const nextRe = /^## §\d/gm
  nextRe.lastIndex = hdr.index + hdr[0].length
  const next = nextRe.exec(src)
  const end = next ? next.index : src.length
  const nl = src.indexOf("\n", hdr.index)
  return { start: nl < 0 || nl + 1 > end ? end : nl + 1, end }
}

/** 校验调用者写权 + 解析目标段号（append / edit / update 共用，保留原有逐字错误串）。 */
function assertWritableSegment({ rawSegment, depth0, engineering, ownSeg, op }) {
  const n = segmentNumber(rawSegment)
  if (n === null) {
    if (depth0) {
      if (op === "edit") {
        throw new Error(`batch: unknown segment ${JSON.stringify(rawSegment ?? null)} — depth-0 edit rewrites a section of the in-flight record that you author (${engineering ? "§1/§4/§6" : "§1/§2/§3/§4/§5/§6"} — pass the section number you write, e.g. "§4"). Nothing was written.`)
      }
      throw new Error(engineering
        ? `batch: unknown segment ${JSON.stringify(rawSegment ?? null)} — depth-0 append writes §1/§4/§6 of the in-flight record (pass the section number you write, e.g. "§4").`
        : `batch: unknown segment ${JSON.stringify(rawSegment ?? null)} — in normal mode depth-0 append writes §1/§2/§3/§4/§5/§6 of the in-flight record (pass the section number you write, e.g. "§4").`)
    }
    throw new Error(`batch_segment: unknown segment ${JSON.stringify(rawSegment ?? null)} — pass the section number you write (e.g. "§${ownSeg}").`)
  }
  if (depth0) {
    const domain = engineering ? DEPTH0_SEGMENTS.append.engineering : DEPTH0_SEGMENTS.append.normal
    if (!domain.includes(n)) {
      if (op === "edit") {
        throw new Error(engineering
          ? `batch: §${n} is not yours to write — in engineering mode depth-0 edit rewrites §1/§4/§6 (一段一作者: §2 = eng-designer, §3 = design review, §5 = eng-coder). Nothing was written.`
          : `batch: §${n} is not yours to write — in normal mode depth-0 edit rewrites §1/§2/§3/§4/§5/§6 (no one-section-one-author rule here; §3 = 评审结论块，主 agent 代记). Nothing was written.`)
      }
      throw new Error(engineering
        ? `batch: §${n} is not yours to write — depth-0 append writes §1/§4/§6 only (一段一作者: §2 = eng-designer, §3 = design review, §5 = eng-coder).`
        : `batch: §${n} is not yours to write — in normal mode depth-0 append writes §1/§2/§3/§4/§5/§6 (no one-section-one-author rule here; §3 = 评审结论块，主 agent 代记). Nothing was written.`)
    }
  } else if (n !== ownSeg) {
    throw new Error(`batch_segment: §${n} is not yours to write — this caller writes §${ownSeg} only (一段一作者: eng-designer → §2, design review → §3, eng-coder → §5).`)
  }
  return n
}

/** 目标定位（D-BR21）——depth-0 认可选 path 或唯一在飞批；子代理/评审禁传 path、取绑定。 */
function resolveWriteTarget({ args, depth0, cwd, batchDoc }) {
  const givenPath = typeof args?.path === "string" && args.path.trim() ? args.path : null
  if (givenPath) {
    if (!depth0) {
      throw new Error("batch: path is a depth-0-only parameter (D-BR21) — your target record arrives via the spawn binding / the review instance key. Nothing was written.")
    }
    return resolveBatchDocPath(cwd, givenPath)
  }
  if (depth0) return findInFlightBatch(cwd, batchDocBases(cwd))
  if (!batchDoc) {
    throw new Error("batch_segment: no batch record is bound to this caller — there is no path parameter by design (the target arrives via the spawn binding / the review instance key). Report the section as not written.")
  }
  return resolveBatchDocPath(cwd, batchDoc)
}

/** 读盘并做记录级前置守卫（冻结 / 状态行不可解析）。 */
function readOpenRecord(abs) {
  const src = readFileSync(abs, "utf8")
  const status = readBatchStatusLine(src)
  if (status === "closed") throw new Error(FROZEN_RECORD_ERROR)
  if (status === "unknown") throw new Error(UNRESOLVED_STATUS_ERROR)
  return src
}

// ─── 纯内存段变换（单笔 append / edit 与批量 update 共用单源）───────────────

/** §3 轮次戳里的写入者标签：depth-0 主 agent 代记 ⇒ 「主 agent」，其余（评审实例）⇒ 「评审子代理」。 */
function roundLabelFor(depth0) {
  return depth0 ? "主 agent" : "评审子代理"
}

/** 对内存中的记录文本应用一笔 `append`（含全部校验、净化、§5/§3 门与状态行被动写）。 */
function applyAppendInMemory(src, { n, text, engineering, date, checkResidues = true, roundLabel = "评审子代理" }) {
  if (typeof text !== "string") {
    throw new Error("batch_segment: text must be a string (the markdown to append).")
  }
  if (text.length > MAX_TEXT_CHARS) {
    throw new Error(`batch_segment: text is ${text.length} characters — the limit is ${MAX_TEXT_CHARS} per call. Split it into multiple calls: each call becomes its own section and the round number N continues (分段追加——每次调用各成节、N 顺延).`)
  }
  if (/^## §\d/m.test(text)) throw new Error(SKELETON_GUARD_ERROR)
  if (text.split(/\r?\n/).some((line) => STATUS_LINE_RE.test(line))) throw new Error(STATUS_LINE_IN_APPEND_ERROR)
  const body = sanitizeText(text, n === 3).replace(/^\n+/, "").replace(/\s+$/, "")
  if (!body.trim()) {
    throw new Error("batch_segment: nothing to append — the text is empty after credential stripping (credential values never reach the record).")
  }
  if (checkResidues) {
    const residues = findPlaceholderResidue(src)
    if (residues.length) throw new Error(placeholderResidueError(residues))
  }
  if (n === 5 && engineering) assertSectionFiveGate(src)
  if (n === 3) {
    const gap = verdictGapOf(body)
    if (gap === "无裁定行" || gap === "两者同携") throw new Error(SECTION3_VERDICT_GAP_ERROR)
  }
  const plan = statusResetPlan(src, n, body, date) ?? statusPassPlan(src, n, body, date)
  const { written: inserted, roundN } = insertIntoSection(src, n, body, plan?.traceLine ?? "", roundLabel)
  const done = plan ? null : statusDonePlan(inserted, n)
  const written = plan
    ? updateSectionStatusLine(inserted, n, plan.statusValue)
    : done ? updateSectionStatusLine(inserted, n, done.statusValue) : inserted
  return { written, bodyLen: body.length, roundN, done }
}

/** 对内存中的记录文本应用一笔 `edit`（含全部锚判据、状态行保护、净化与状态行被动写）。 */
function applyEditInMemory(src, { n, oldText, newText, checkResidues = true }) {
  if (typeof oldText !== "string" || !oldText.trim()) throw new Error(EDIT_BLANK_ANCHOR_ERROR)
  if (typeof newText !== "string") throw new Error(EDIT_NO_TEXT_ERROR)
  if (newText.length > MAX_TEXT_CHARS) throw new Error(EDIT_TEXT_OVER_LIMIT_ERROR)
  if (/^## §\d/m.test(newText)) throw new Error(SKELETON_GUARD_ERROR)
  if (checkResidues) {
    const editResidues = findPlaceholderResidue(src)
    if (editResidues.length) throw new Error(placeholderResidueError(editResidues))
  }
  const span = sectionBodySpan(src, n)
  if (!span) throw new Error(missingSectionError(n))
  const body = src.slice(span.start, span.end)
  const hits = []
  for (let at = body.indexOf(oldText); at >= 0; at = body.indexOf(oldText, at + 1)) hits.push(at)
  if (!hits.length) {
    throw new Error(src.includes(oldText)
      ? `batch: edit anchor crosses the §${n} section boundary — it starts outside the section body or reaches the next §N header, and rewriting across it would break section location. Nothing was written.`
      : `batch: edit anchor not found — oldText must match the §${n} body exactly once, byte for byte (line endings included). Nothing was written. Re-read the section and pass its current text verbatim.`)
  }
  if (hits.length > 1) {
    const lines = hits.map((at) => src.slice(0, span.start + at).split("\n").length).join(", ")
    throw new Error(`batch: edit anchor is not unique — it matches ${hits.length} places inside §${n} (lines ${lines}). Extend the anchor until it matches once. Nothing was written.`)
  }
  const hit = hits[0]
  const guarded = firstZoneStatusLineRange(src, n)
  const hitStart = hit + span.start
  const hitEnd = hitStart + oldText.length
  if (guarded && hitStart < guarded.end && hitEnd > guarded.start) throw new Error(EDIT_STATUS_LINE_ERROR)
  if (newText.split(/\r?\n/).some((line) => STATUS_LINE_RE.test(line))) throw new Error(EDIT_STATUS_LINE_ERROR)
  const eol = src.includes("\r\n") ? "\r\n" : "\n"
  const replacement = sanitizeText(newText, n === 3).replaceAll("\n", eol)
  const newBody = body.slice(0, hit) + replacement + body.slice(hit + oldText.length)
  const postEdit = src.slice(0, span.start) + newBody + src.slice(span.end)
  const zoneBefore = zoneStatusCount(src, n)
  const zoneAfter = zoneStatusCount(postEdit, n)
  if (zoneAfter > zoneBefore) throw new Error(EDIT_STATUS_LINE_PROMOTION_ERROR(n, zoneBefore, zoneAfter))
  const done = statusDonePlan(postEdit, n)
  const finalSrc = done ? updateSectionStatusLine(postEdit, n, done.statusValue) : postEdit
  return { finalSrc, replacement, oldLen: oldText.length, newLen: replacement.length, done }
}

// ─── 三条写动作执行体（append / edit / update）───────────────────────────────

/** 单段追加（action=append）。 */
export function appendBatchRecord({ args, ctx, review, reviewTrack, batchDoc, onWritten }) {
  const agent = ctx?.agent ?? {}
  const cwd = agent.cwd
  const depth0 = ctx?.depth === 0
  const engineering = !!agent?.config?.agent?.engineering
  const seg = allowedSegment(agent, review, engineering, reviewTrack)
  if (!depth0 && seg === null) {
    if (review) throw new Error(sectionThreeDesignTrackError("batch_segment"))
    throw new Error(noSegmentError(engineering))
  }
  const n = assertWritableSegment({ rawSegment: args?.segment, depth0, engineering, ownSeg: seg, op: "append" })
  const abs = resolveWriteTarget({ args, depth0, cwd, batchDoc })
  const src = readOpenRecord(abs)
  const label = roundLabelFor(depth0)
  const { written, bodyLen, roundN, done } = applyAppendInMemory(src, {
    n, text: args?.text, engineering, date: todayLocal(), roundLabel: label,
  })
  const gate = engineering ? runBatchGate({ abs, cwd, agent, scope: "writer", pending: { section: n, body: written } }) : null
  if (gate?.state === "refused") throw new Error(gateRefusalMessage(gate, "append"))
  writeFileSync(abs, written)
  agent._batchWrites = (agent._batchWrites ?? 0) + 1
  onWritten?.(agent, abs)
  return `batch_segment: appended ${bodyLen} characters to §${n} of the batch record${roundN ? ` (### 轮次 ${roundN}（${label}）)` : ""}.${done ? ` §${n} 状态行 = ${done.statusValue}（同笔置位——不另调 status）.` : ""}${n === 1 ? `${goAheadReceiptLine(written)}${goAheadEndLine(src, written)}` : ""}${gateReceiptLine(gate)}`
}

/** 单段就地改（action=edit）。 */
export function editBatchRecord({ args, ctx, review, reviewTrack, batchDoc, onWritten }) {
  const agent = ctx?.agent ?? {}
  const cwd = agent.cwd
  const depth0 = ctx?.depth === 0
  const engineering = !!agent?.config?.agent?.engineering
  const own = allowedSegment(agent, review, engineering, reviewTrack)
  if (!depth0 && own === null) {
    if (review) throw new Error(sectionThreeDesignTrackError("batch"))
    throw new Error(noSegmentError(engineering))
  }
  const n = assertWritableSegment({ rawSegment: args?.segment, depth0, engineering, ownSeg: own, op: "edit" })
  const abs = resolveWriteTarget({ args, depth0, cwd, batchDoc })
  const src = readOpenRecord(abs)
  const { finalSrc, replacement, oldLen, newLen, done } = applyEditInMemory(src, {
    n, oldText: args?.oldText, newText: args?.newText,
  })
  const gate = engineering ? runBatchGate({ abs, cwd, agent, scope: "writer", pending: { section: n, body: replacement, recordView: finalSrc } }) : null
  if (gate?.state === "refused") throw new Error(gateRefusalMessage(gate, "edit"))
  writeFileSync(abs, finalSrc)
  agent._batchWrites = (agent._batchWrites ?? 0) + 1
  onWritten?.(agent, abs)
  return `batch: edited §${n} of the batch record — replaced ${oldLen} characters with ${newLen}.${done ? ` §${n} 状态行 = ${done.statusValue}（同笔置位——不另调 status）.` : ""}${n === 1 ? `${goAheadReceiptLine(finalSrc)}${goAheadEndLine(src, finalSrc)}` : ""}${gateReceiptLine(gate)}`
}

/** 解析批量更新单条目的动作名：显式 `op` 优先，缺省时按字段无歧义推断（否则 fail-closed）。 */
function resolveEntryOp(entry, idx) {
  if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
    throw new Error(`batch: update entry #${idx + 1} must be an object ({ op: "append"|"edit", segment, ... }). Nothing was written.`)
  }
  if (entry.op === "append" || entry.op === "edit") return entry.op
  if (entry.op !== undefined) {
    throw new Error(`batch: update entry #${idx + 1} has unknown op ${JSON.stringify(entry.op)} — pass "append" or "edit". Nothing was written.`)
  }
  const hasText = entry.text !== undefined
  const hasEdit = entry.oldText !== undefined || entry.newText !== undefined
  if (hasText && !hasEdit) return "append"
  if (hasEdit && !hasText) return "edit"
  throw new Error(`batch: update entry #${idx + 1} must specify op ("append" or "edit") — could not infer unambiguously from its fields. Nothing was written.`)
}

/**
 * 批量多段/多处原子更新（action=update——`BATCH-RECORD.md` §4.26）：
 * 按序在内存中对同一份批次档依次执行多条 `append` / `edit`，每条均走与单笔完全相同的
 * 段白名单、凭证剥除、状态行保护、§3/§5 门；全部成功后再统一过一次工程文档机检门并单次落盘。
 * 任一条目或机检门失败 ⇒ 抛出并附出错条目序号，零字节落盘（all-or-nothing）。
 */
export function updateBatchRecord({ args, ctx, review, reviewTrack, batchDoc, onWritten }) {
  const agent = ctx?.agent ?? {}
  const cwd = agent.cwd
  const depth0 = ctx?.depth === 0
  const engineering = !!agent?.config?.agent?.engineering
  const own = allowedSegment(agent, review, engineering, reviewTrack)
  if (!depth0 && own === null) {
    if (review) throw new Error(sectionThreeDesignTrackError("batch"))
    throw new Error(noSegmentError(engineering))
  }
  const entries = args?.entries
  if (!Array.isArray(entries) || entries.length === 0) {
    throw new Error('batch: update requires a non-empty entries array (each item: { op: "append"|"edit", segment, text | oldText+newText }). Nothing was written.')
  }
  if (entries.length > MAX_UPDATE_ENTRIES) {
    throw new Error(`batch: update received ${entries.length} entries — the limit is ${MAX_UPDATE_ENTRIES} per call. Split into smaller batches. Nothing was written.`)
  }
  const abs = resolveWriteTarget({ args, depth0, cwd, batchDoc })
  const src = readOpenRecord(abs)
  const residues = findPlaceholderResidue(src)
  if (residues.length) throw new Error(placeholderResidueError(residues))

  const date = todayLocal()
  let cur = src
  const summaries = []
  const autoStatuses = new Map()
  let touchedSection1 = false

  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i]
    const op = resolveEntryOp(entry, i)
    let n
    try {
      n = assertWritableSegment({ rawSegment: entry.segment, depth0, engineering, ownSeg: own, op })
      if (op === "append") {
        const res = applyAppendInMemory(cur, { n, text: entry.text, engineering, date, checkResidues: false, roundLabel: roundLabelFor(depth0) })
        cur = res.written
        summaries.push(`append §${n} +${res.bodyLen} chars${res.roundN ? ` (轮次 ${res.roundN})` : ""}`)
        if (res.done) autoStatuses.set(n, res.done.statusValue)
      } else {
        const res = applyEditInMemory(cur, { n, oldText: entry.oldText, newText: entry.newText, checkResidues: false })
        cur = res.finalSrc
        summaries.push(`edit §${n} ${res.oldLen}→${res.newLen} chars`)
        if (res.done) autoStatuses.set(n, res.done.statusValue)
      }
      if (n === 1) touchedSection1 = true
    } catch (err) {
      throw new Error(`batch: update failed at entry #${i + 1} (${op} ${entry?.segment ?? "?"}) — ${err.message}`)
    }
  }

  const gate = engineering ? runBatchGate({ abs, cwd, agent, scope: "writer", pending: { body: cur, recordView: cur } }) : null
  if (gate?.state === "refused") throw new Error(gateRefusalMessage(gate, "update"))
  writeFileSync(abs, cur)
  agent._batchWrites = (agent._batchWrites ?? 0) + 1
  onWritten?.(agent, abs)

  const statusNotes = [...autoStatuses.entries()]
    .map(([segNum, val]) => ` §${segNum} 状态行 = ${val}（同笔置位——不另调 status）.`)
    .join("")
  return `batch: updated ${entries.length} ${entries.length === 1 ? "entry" : "entries"} in the batch record (${summaries.join("; ")}).${statusNotes}${touchedSection1 ? `${goAheadReceiptLine(cur)}${goAheadEndLine(src, cur)}` : ""}${gateReceiptLine(gate)}`
}

// ─── 拒串单源（append / edit / update 共用）─────────────────────────────────

const SECTION3_VERDICT_GAP_ERROR = "batch_segment: §3 append refused — this round block states no readable verdict (块内裁定 = 无裁定行 | 两者同携). A §3 block must carry exactly one verdict as a line of its own; put exactly one of `VERDICT: pass` ∥ `VERDICT: changes-required` on such a line in the text you append — copying this refusal verbatim copies the words, not a verdict line.\n(本地化整行形 `结论：通过` / `结论：不通过` 同认，中文形的尾句号可省可带（`结论：通过。` 同认）。不作独立整行的写法不认——例如 `**结论** = VERDICT: pass`。) Nothing was written — no bytes landed and no round number was consumed: append the same text again with the verdict line added."
const FROZEN_RECORD_ERROR = "batch_segment: 已收口档不回改 — the bound batch record's §1 status line contains 「已收口」, so the record is frozen: its body is never written to again (整档冻结；改 = 新批新档). Nothing was written. Report the section as not written."
const UNRESOLVED_STATUS_ERROR = "batch_segment: 状态行不可解析或缺失 — the bound batch record has no §1 `**状态行**：` line inside the section header zone whose value contains 已收口 or 进行中 (fail-closed: the write is refused as if frozen). If the record does carry such a line further down — in a round block or in the section body — move it up under `## §1`: a status line outside the header zone is never read. Nothing was written. Do NOT close the record after a refused append — nothing landed, and closing freezes the missing section for good (失败 ⇒ 勿 close)."
const missingSectionError = (seg) => `batch_segment: the bound batch record has no "## §${seg}" section header — the six-section skeleton is written by the record's creator before any segment write. Fix: ask the parent/creator to add the "## §${seg} …" heading (with the template's sub-headings) first, then call batch_segment again. Nothing was written.`
const SKELETON_GUARD_ERROR = "batch_segment: the text contains a section header line matching `^## §N` — that would break section location. Rewrite it (escape the heading, or drop the leading `## §N`), then call again (骨架保护). Nothing was written. Do NOT close the record after a refused append — nothing landed, and closing freezes the missing section for good (失败 ⇒ 勿 close)."
const EDIT_STATUS_LINE_ERROR = "batch: edit would rewrite or introduce a **状态行** line — that line has exactly one writer: status, with a value from the section's word list. Nothing was written."
const EDIT_BLANK_ANCHOR_ERROR = "batch: edit needs a non-empty oldText — a blank anchor cannot match exactly once. Nothing was written."
const EDIT_NO_TEXT_ERROR = "batch: newText must be a string — pass an empty string to delete the anchored range. Nothing was written."
const EDIT_TEXT_OVER_LIMIT_ERROR = `batch: edit newText is over the ${MAX_TEXT_CHARS}-character single-call limit — the same cap append enforces (one write channel must not carry what the other refuses). Split it into several edits: each call replaces one anchored range. Nothing was written.`
const EDIT_STATUS_LINE_PROMOTION_ERROR = (seg, before, after) => `batch: edit would promote a status line into the §${seg} header zone — the zone would hold ${after} \`**状态行**\` lines against ${before} before this edit, and a section's status is read only when the zone holds exactly one. This edit writes no status line: it moves one in by deleting the heading that fenced it off. Nothing was written. Keep the §${seg} header zone at one status line at most: delete the surplus line itself instead of the heading, or move the surplus line out of the zone.`
const STATUS_LINE_IN_APPEND_ERROR = "batch_segment: append refused — the text carries a line that starts with the status-line form (行首 `**状态行**：…`), and that line has exactly one writer: status (J3: the tool channel may only make status-line rows fewer, never more). Nothing was written. Two legal ways: quote it instead — start the line with `> ` (块引用) — or rewrite it as prose that does not begin with that form; to change a section's own status line, call batch with action \"status\"."
