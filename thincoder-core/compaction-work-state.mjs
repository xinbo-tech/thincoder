/**
 * compaction-work-state.mjs — 压缩后回注的「在飞工作状态」块（设计单源 = `docs/core/design/CONTEXT-COMPACTION.md` §6.1）。
 *
 * 机制：压缩落地那一刻，把「有哪些活在飞、去哪儿读它们」按固定形收成一条 `user` 消息，注进机读线末尾
 * （注入点、顺序与滤旧 = `context.mjs` 的 `reinjectAfterCompaction`）。块只给指针——批档的项目根相对路径
 * 与 `§1` 已定决定摘录、台账的行号与标题与状态；未决项的正文留在盘上那两份事实源里，按路径读。
 *
 * 两种载体各担一半（§6.1）：摘要是模型写的，写漏了就是漏了；回注是机制写的，只要压缩发生就一定有。
 * 块不落槽（§6.1「不落槽」）：它随上次压缩的那条机读线走，内容由批档与台账现读得出，下一次压缩重新生成。
 *
 * **降级三环**（§6.1「降级」）：读台账这一面失败 ⇒ 返回 `null` ⇒ 整块不出现，压缩照常完成；每环留一行
 * `compaction:work-state-skip` 痕（核日志单一通道 `logEvent`，`reason` 三值）。三环 = 推不出项目根
 * （manifest 读不到并进这一环：没有 manifest 就没有项目根）· `openLedger` 抛错 · `node:sqlite` 动态 import 失败。
 *
 * 批档面读不到**不作降级**（§6.1「批档面读不到不作降级」）：`batchDirs` 与 `collectMarkdownFiles` 对声明面与
 * 目录的读失败都是刻意不停机（`doc_check` 的既有口径），块跟同一口径，按零本批档处理、块照出。
 * 库不在盘是**空账不是失败**（`openLedger` 读面返回 `null` ⇒ `ledgerQuery` 返回 `[]`），块照出、只少台账行。
 *
 * 读面（§6.1「读面与单源」，都是既有面，不另立）：批档目录 = `batchDirs` · 批档枚举 =
 * `collectMarkdownFiles` + `readBatchStatusLine === "open"` · 在途台账行 = `ledgerQuery` 按 `PENDING_STATUSES` 筛。
 * 两个 import 面**都走动态 import**：台账链是 `ledger-db.mjs` 静态引 `node:sqlite`（W8 契约②）；批档枚举是
 * `batch-lifecycle.mjs` 牵进 `design-slots → advisor-async → agent/loop` 那条既有环（`loadBatchFace` 有实测）。
 * `readBatchStatusLine` 与 `batchDirs` 两个轻面静态引——它们不触那条环。
 */
import { readFileSync } from "node:fs"
import { isAbsolute, relative, resolve, sep } from "node:path"

import { readBatchStatusLine } from "./agent-tools/batch-skeleton.mjs"
import { batchDirs } from "./doc-check/existence.mjs"
import { discoverProjects } from "./manifest-discovery.mjs"
import { logEvent } from "./log.mjs"

/** 回注块前缀（生成面单源；同一段住 A 段的 `work-state` 那一格，写即覆盖——不再需要「注入前滤旧版」）。 */
export const WORK_STATE_REINJECT_PREFIX = "[System reminder: work in flight at the moment of compaction:"

/** 整块硬上界（字符）。2000 字符 ≈ 500 render token，压在摘要自身 1K 目标的一半以下（§6.1「有界」）。 */
export const WORK_STATE_MAX_CHARS = 2000

/** 条目行单行上界（字符）：一条台账行、一条无已定决定的批档行各自受它管。 */
export const WORK_STATE_LINE_CHARS = 240

/** 块尾行（零条时正文只有首行与它）——它的 `]` 收掉首行那个方括号。 */
const FOOTER_LINE = "Continue from where you left off; read the batch record before acting on these.]"

/** `§1` 已定决定的固定形（提示词层面写死的那一行：决定 · 依据 · 时间），取到 `·` 之前即决定本身。 */
const DECIDED_RULING_RE = /^\s*-\s*\*\*已定决定\*\*\s*[：:]?\s*(.*)$/

/** 条目行最多带两条已定决定（§6.1「块的形状」：`<最多两条>`；超出部分报条数、正文读档）。 */
const RULINGS_SHOWN = 2

/** 第二档收紧下标题截到的长度：单行界的四分之一——同一把尺的子段，不是新立的量。 */
const TITLE_TIGHT_CHARS = Math.floor(WORK_STATE_LINE_CHARS / 4)

/** 降级留痕：一行 `compaction:work-state-skip` + 该环的 `reason`，返回 `null`（整块不出现）。 */
function skip(reason) {
  logEvent("compaction:work-state-skip", { reason })
  return null
}

/** 收行：超界即截并留 `…` 标记——截断必须带标记，读的人才分得清「就这些」与「被砍过」（§1.2 同一条）。 */
const cutLine = (text, max = WORK_STATE_LINE_CHARS) => (text.length <= max ? text : `${text.slice(0, Math.max(0, max - 1))}…`)

/** 台账链（动态 import 的入口）：根推导 / 未决四态 / 查询三面同源于 `ledger-db.mjs` 与 `ledger-cmd.mjs`。 */
async function loadLedgerFace() {
  const db = await import("./ledger-db.mjs")
  const cmd = await import("./ledger-cmd.mjs")
  return { rootOf: db.resolveLedgerRoot, pendingStatuses: db.PENDING_STATUSES, query: cmd.ledgerQuery }
}

/**
 * 批档枚举面（动态 import，与台账那条并列）：`batch-lifecycle.mjs` 沿 `design-slots → advisor-async → agent/loop`
 * 牵进那条既有环（`agent/loop.mjs` 带顶层 `await import`），而本档被 `context.mjs` 静态 import——静态引进来就把
 * 整条 `context.mjs` 加载链拖进环里死锁（实测：`import("thincoder-core/context.mjs")` 永不落定）。
 * 故只有 `collectMarkdownFiles` 走这一面；`readBatchStatusLine` 与 `batchDirs` 两个轻面静态引。
 */
async function loadBatchFace() {
  const { collectMarkdownFiles } = await import("./agent-tools/batch-lifecycle.mjs")
  return { walk: collectMarkdownFiles }
}

/**
 * `§1` 的已定决定摘录（§6.1「读面与单源」的切片规则）：自 `## §1` 起、到下一个 `## §` 止，
 * 取以 `- **已定决定**` 起头的行、取到 `·` 之前。顺序 = 文档顺序（首现优先）。
 * @param {string} src 批档全文
 * @returns {string[]} 决定文本（空行已滤）
 */
function decidedRulingsOf(src) {
  const head = /^## §1(?=\s|$)/m.exec(src)
  if (!head) return []
  const rest = src.slice(head.index + head[0].length)
  const next = rest.search(/^## §/m)
  const body = next < 0 ? rest : rest.slice(0, next)
  const out = []
  for (const line of body.split(/\r?\n/)) {
    const m = DECIDED_RULING_RE.exec(line)
    if (!m) continue
    const ruling = m[1].split("·")[0].trim()
    if (ruling !== "") out.push(ruling)
  }
  return out
}

/**
 * 在飞批档（§6.1「读面与单源」）：每个批档根下递归的 `*.md`，`§1` 状态行判 `open` 的收。
 * 读不到的目录 / 读不到的档各自跳过（`collectMarkdownFiles` 对读不到的目录吞成空集）——批档面不作降级。
 * @param {string} root 项目根
 * @param {(dir: string) => string[]} walk 目录枚举面（`collectMarkdownFiles`，动态 import 取得）
 * @returns {{path: string, rulings: string[]}[]} 项目根相对路径（`/` 分隔）+ 该档 `§1` 的已定决定
 */
function inFlightBatches(root, walk) {
  const out = []
  for (const dir of batchDirs(root)) {
    for (const abs of walk(dir)) {
      let src
      try { src = readFileSync(abs, "utf8") } catch { continue }
      if (readBatchStatusLine(src) !== "open") continue
      out.push({ path: relative(root, abs).split(sep).join("/"), rulings: decidedRulingsOf(src) })
    }
  }
  return out.sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0))
}

/**
 * 超界时先收尾部说明、保留行首路径（单行界的「谁让位」规则：路径是继续点，让位的是说明）；
 * 路径自己就装不下时（极少见）才切路径。说明（`N 条已省略，读档`）不能放在行尾等着被切——
 * 「零静默截断」靠它。
 */
function pathThenNote(pathHead, note, max = WORK_STATE_LINE_CHARS) {
  if (pathHead.length + note.length <= max) return pathHead + note
  const room = max - note.length
  return room > 1 ? `${pathHead.slice(0, room - 1)}…${note}` : note.slice(0, max)
}

/**
 * 批档行。带已定决定的那一行不受单行界管（§6.1「有界」：它由整块上限承担），
 * 两条决定各自受 `WORK_STATE_LINE_CHARS` 约束；无决定的那一行与台账行同档，受单行界。
 * `tight >= 1` 是第一档收紧：已定决定整段省略、只报条数（越限收紧次序的第一项）。
 */
function batchLineOf(entry, tight) {
  const head = `· batch ${entry.path}`
  if (entry.rulings.length === 0) return cutLine(head)
  if (tight >= 1) return pathThenNote(head, ` — §1 已定决定：${entry.rulings.length} 条已省略，读档`)
  const shown = entry.rulings.slice(0, RULINGS_SHOWN).map((ruling) => cutLine(ruling))
  const more = entry.rulings.length - shown.length
  return `${head} — §1 已定决定：${shown.join(" · ")}${more > 0 ? `（另 ${more} 条读档）` : ""}`
}

/**
 * 台账行。`tight >= 2` 是第二档收紧（台账行标题截短），`tight >= 3` 是第三档（只留批档与台账号）。
 * **让位次序 = 标题先让、路径后让**（§6.1「有界」的「已定决定摘要 → 台账行标题 → 只留批档与台账号」）：
 * 行界不够时先收标题并留 `…`，`— batch <路径>` 这一段是继续点，不让它被行尾截掉；
 * 第三档把标题整条让位、但仍留一个 `…`——读的人分得清「本来没有标题」与「标题被收紧掉」。
 * 行挂哪本批档 = 行自己的 `task_book` 列原样（项目根相对路径）；空 ⇒ `无批档`。
 */
function ledgerLineOf(row, tight) {
  const where = row.task_book ? String(row.task_book) : "无批档"
  const head = `· ledger #${row.id} [${row.status}]`
  const tail = ` — batch ${where}`
  const fullTitle = String(row.title ?? "")
  const budget = Math.max(0, WORK_STATE_LINE_CHARS - head.length - tail.length - 1)
  if (tight >= 3) return cutLine(`${head}${fullTitle === "" || budget === 0 ? "" : " …"}${tail}`)
  const title = fullTitle === "" ? "" : ` ${cutLine(fullTitle, tight >= 2 ? Math.min(TITLE_TIGHT_CHARS, budget) : budget)}`
  return cutLine(`${head}${title}${tail}`)
}

/** 按某一档收紧渲染整块；`dropTail > 0` 时从尾部整条丢，并把丢掉的条数写进块里（零静默截断）。 */
function render(entries, tight, dropTail = 0) {
  const kept = entries.slice(0, Math.max(0, entries.length - dropTail))
  const lines = kept.map((e) => (e.kind === "batch" ? batchLineOf(e, tight) : ledgerLineOf(e, tight)))
  if (dropTail > 0) lines.push(`· … 另省略 ${dropTail} 条`)
  return [WORK_STATE_REINJECT_PREFIX, ...lines, FOOTER_LINE].join("\n")
}

/**
 * 块装配（§6.1「块的形状」+「有界」）：越限的收紧次序 = 已定决定摘要 → 台账行标题 → 只留批档与台账号，
 * 三档都收紧完仍越界才从尾部整条丢（写出省略条数）。零条 ⇒ 正文只有首行与尾行（块照出——`null` 已被
 * 「读失败」占用，零条若也返回 `null`，读的人分不出「读了、没有」与「没读到」）。
 */
function assembleBlock(batches, rows) {
  const entries = [
    ...batches.map((b) => ({ kind: "batch", path: b.path, rulings: b.rulings })),
    ...rows.map((r) => ({ kind: "ledger", id: r.id, status: r.status, title: r.title, task_book: r.task_book })),
  ]
  for (let tight = 0; tight <= 3; tight++) {
    const text = render(entries, tight)
    if (text.length <= WORK_STATE_MAX_CHARS) return text
  }
  for (let dropTail = 1; dropTail <= entries.length; dropTail++) {
    const text = render(entries, 3, dropTail)
    if (text.length <= WORK_STATE_MAX_CHARS) return text
  }
  // 兜底（当前不可达）：条目逐条丢完时只剩首尾两行——此时没有条目可报，也就不存在「省了几条」。
  return [WORK_STATE_REINJECT_PREFIX, FOOTER_LINE].join("\n")
}

/** 路径归属判定：target 是否在 dir 之内（或相等），Windows 大小写无关。 */
function isPathInsideOrEqual(target, dir) {
  const norm = (p) => (process.platform === "win32" ? resolve(p).toLowerCase() : resolve(p))
  const rel = relative(norm(dir), norm(target))
  return rel === "" || (!rel.startsWith("..") && !isAbsolute(rel))
}

/**
 * 从当前会话（`_graphFullReadFiles` 与近期工具调用参数）收集候选文件路径，
 * 供多项目父工作区（如 `D:\teamcode`）在压缩时定位活跃子仓项目根，避免 `workStateBlock` 误判 `no-project-root`。
 */
export function collectWorkStateHintPaths(agent, flat = null) {
  const out = new Set()
  const add = (v) => {
    if (typeof v !== "string") return
    const trimmed = v.trim()
    if (trimmed) out.add(trimmed)
  }
  if (agent?._graphFullReadFiles instanceof Set) {
    for (const p of agent._graphFullReadFiles) add(p)
  }
  const list = Array.isArray(flat) ? flat : []
  for (const m of list) {
    if (m?.role !== "assistant" || !Array.isArray(m.tool_calls)) continue
    for (const tc of m.tool_calls) {
      const raw = tc?.function?.arguments ?? tc?.arguments
      if (!raw) continue
      let args = raw
      if (typeof raw === "string") {
        try { args = JSON.parse(raw) } catch { continue }
      }
      if (!args || typeof args !== "object") continue
      for (const key of ["path", "file_path", "batchDoc", "cwd", "directory", "file"]) add(args[key])
      for (const key of ["paths", "documents"]) {
        if (Array.isArray(args[key])) for (const item of args[key]) add(item)
      }
    }
  }
  return [...out]
}

/**
 * 在单仓推导返回 null 时，检查 `cwd` 是否是多项目父工作区（直接子目录带 `PROJECT-MANIFEST.json`）：
 * - 仅当 `hintPaths` 命中了一个或多个子项目根时返回这些活跃子项目根（去重、按名排序）；
 * - 若未命中（或未传 `hintPaths`）但容器下恰有唯一一个带 manifest 的子项目，返回该唯一子项目根；
 * - 否则返回空数组（包括锚落在单项目内层子目录时：`discoverProjects` 为 `none`，绝不越出 `boundary` 上溯）。
 */
function resolveWorkspaceProjectRoots(cwd, boundary, hintPaths, rootOf) {
  const discovered = discoverProjects(cwd)
  if (discovered.kind !== "workspace" || discovered.matched !== "manifest" || discovered.candidates.length === 0) {
    return []
  }
  const validCandidates = discovered.candidates.filter((dir) => Boolean(rootOf(dir, boundary)))
  if (validCandidates.length === 0) return []
  const hints = Array.isArray(hintPaths) ? hintPaths : (hintPaths ? [...hintPaths] : [])
  const active = []
  if (hints.length > 0) {
    const absHints = hints.map((raw) => (isAbsolute(raw) ? resolve(raw) : resolve(cwd, raw)))
    for (const candidate of validCandidates) {
      if (absHints.some((abs) => isPathInsideOrEqual(abs, candidate))) active.push(candidate)
    }
  }
  if (active.length > 0) return active
  return validCandidates.length === 1 ? [validCandidates[0]] : []
}

/**
 * 生成回注块（§6.1「契约」）：成功给整块文本，降级给 `null`；**不抛**——抛就是把可选事实源的失败
 * 升级成压缩失败，而压缩是内存里的救火动作。
 * 两个坐标（§6.1 消费者表）：`cwd` = 推导项目根的起点，`boundary` = 会话锚（上溯上界）；默认场景下同值
 * （都是 `agent.cwd`）。单仓时块只在会话锚就是项目根时出得来（锚落在项目内层子目录时落进 `no-project-root`，
 * 绝不向上越出 `boundary`）；多项目父工作区容器（`discoverProjects(cwd).kind === "workspace"`）下，可在
 * `boundary` 内部下探到 `hintPaths` 触达的活跃子项目根（或唯一带 manifest 子项目）并带子仓相对前缀输出。
 * @param {{cwd?: string, boundary?: string, hintPaths?: Iterable<string>|null}} coords
 * @returns {Promise<string|null>}
 */
export async function workStateBlock({ cwd, boundary, hintPaths = null } = {}) {
  // 锚缺席与「没有 manifest」是同一个谓词的两面：没有起点就没有上溯，推不出项目根。
  if (typeof cwd !== "string" || cwd === "" || typeof boundary !== "string" || boundary === "") return skip("no-project-root")
  let face
  try {
    face = await loadLedgerFace()
  } catch {
    return skip("sqlite-import-failed")
  }
  const derived = face.rootOf(cwd, boundary)
  const targetRoots = derived
    ? [derived.root]
    : resolveWorkspaceProjectRoots(cwd, boundary, hintPaths, face.rootOf)
  if (targetRoots.length === 0) return skip("no-project-root")
  const multiRootBase = derived ? null : resolve(cwd)
  const allRows = []
  for (const root of targetRoots) {
    let rows
    try {
      rows = face.query({ cwd: root, boundary })
    } catch {
      return skip("ledger-open-failed")
    }
    const subPrefix = multiRootBase ? relative(multiRootBase, root).split(sep).join("/") : ""
    for (const row of rows) {
      if (!face.pendingStatuses.includes(row.status)) continue
      if (subPrefix && row.task_book && !isAbsolute(String(row.task_book))) {
        allRows.push({ ...row, task_book: `${subPrefix}/${row.task_book}` })
      } else {
        allRows.push(row)
      }
    }
  }
  // 批档面不作降级：这一面的加载失败按零本批档处理，块照出、只少批档行（§6.1「降级」）。
  let walk = () => []
  try {
    walk = (await loadBatchFace()).walk
  } catch {
    walk = () => []
  }
  const allBatches = []
  for (const root of targetRoots) {
    const subPrefix = multiRootBase ? relative(multiRootBase, root).split(sep).join("/") : ""
    for (const entry of inFlightBatches(root, walk)) {
      allBatches.push(subPrefix ? { ...entry, path: `${subPrefix}/${entry.path}` } : entry)
    }
  }
  return assembleBlock(allBatches, allRows)
}
