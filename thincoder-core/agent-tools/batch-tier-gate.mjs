/**
 * agent-tools/batch-tier-gate.mjs — 收口面的第 ⑤ 臂：**档位臂**（单源叶档）。
 *
 * 权威规格（语义单源）= `docs/core/standards/CODE-TIER.md` §2.2：收口面判的是 **§2 的记录缺件**——
 * 本批收口时越过收口线的码档，§2 的「受影响文件（机读清单）」里有没有它的分拆方案。判法、触发物与
 * 拒文措辞 = `docs/core/design/DOC-CHECK.md` §8；量法的定义单源 = 同档 §8.2。位次与跳过集 =
 * `batch-closeout.mjs` 的 `assertCloseoutGates` 第 ⑤ 臂。本档只实现，不重述口径（D2）。
 *
 * 一支判据，触发物 = 收口时盘上的实测越过收口线：
 *   - 逐档量**收口那一刻盘上**的内容行数（`countContentLines`，量法见 §8.2）：不读批档里记过的数，也不读 git；
 *   - 只对越过收口线的档，去 §2 机读清单找它那一行，判第二列（方案格）；
 *   - 清单解析零行而档全文出现块名 ⇒ 先出一条表形拒文（`tierListUnreadableError`），不逐档报缺行——
 *     「表形不对」与「漏写行」的下一步动作不同（口径 = `docs/core/design/DOC-CHECK.md` §8.4）。
 *
 * **「§2 缺块」不是拒因**：块缺时拒的是「越线档在 §2 没有可用方案」，不是「格式没写对」。
 *
 * 入参 `(src, root, changed)`：`src` = 调用方已读的**写盘前全文**；
 * `root` = 仓根（清单第一列是仓根相对路径）；`changed` = 本批改动面——**调用方交的现成两面**
 * （写工具触达账 ∪ 提交 diff，绝对路径）。判域只由改动面与盘上长度决定，本档不读 git。
 *
 * 依赖：只取段词表叶档的 §2 机读清单解析（`batch-segment-vocab.mjs`——**形单源**，与文档门的计划件判据同一份）；
 * 它零 import，无环；本档不 import 任何批次判序档（`batch-closeout.mjs` 单向调本档，本档不回头）。
 */
import { readFileSync, statSync } from "node:fs"
import { isAbsolute, relative, resolve } from "node:path"

import { MACHINE_LIST_HEAD_NAME, machineListRowsOf } from "./batch-segment-vocab.mjs"

/** 收口线（> 即越线）：语义与时点的单源 = `docs/core/standards/CODE-TIER.md` §2.2。 */
const FILE_CLOSE_MAX = 800

/** 内容行数（末行换行不计）——量法单源 = 本函数；消费面 = 档位臂的越线支 + 夹具的越线前提断言（集成与单测各一处），改它要连那几处一起看。 */
export function countContentLines(text) {
  const parts = String(text).split("\n")
  if (parts.length && parts[parts.length - 1] === "") parts.pop()
  return parts.length
}

/** 源码 / 单测档后缀闭集。 */
const CODE_EXTS = Object.freeze([".mjs", ".cjs", ".js"])

/** 正向形 ①：目标档 token 须**带目录段**（至少一个 `/`）与档后缀——只点名一个光秃名字不算点名目标。 */
const TARGET_TOKEN_RE = /[A-Za-z0-9_.@-]+\/[A-Za-z0-9_.@/-]*\.[A-Za-z0-9]{1,8}/

/** 正向形 ②：本批落步词闭集——方案须说出本批哪一步把它落成。闭集住本档（判据面），文档面不复述。 */
const STEP_WORDS = Object.freeze(["实施轮", "§5"])

/** 路径归一（比较用：win32 大小写不敏感，分隔符统一成 `/`）——改动面是绝对路径、清单第一列是仓根相对路径，
 *  两边的基不同，只能靠「路径段对齐的尾巴」认同一档。 */
const normPath = (p) => {
  const s = String(p ?? "").replace(/\\/g, "/")
  return process.platform === "win32" ? s.toLowerCase() : s
}

/** 该路径是不是源码 / 单测档（后缀闭集单源 = `CODE_EXTS`）。 */
const isCodePath = (p) => typeof p === "string" && CODE_EXTS.some((e) => p.toLowerCase().endsWith(e))

/** 格内文本（去首尾空白与 markdown 装饰符——写手会写成 `` `x` `` ∥ `**x**`）。 */
const cellText = (s) => String(s ?? "").replace(/[`*]/g, "").trim()

/** 拒文公共两件（下一步 ∥ 零写声明）：本门只拒、不代改。 */
const TIER_PLAN_DISPOSAL =
  "要写什么：在本批 §2 的「受影响文件（机读清单）」为每个越线档补一行——第二列写正向形方案" +
  "（点名目标档，带目录段；并写出本批落步 `实施轮` ∥ `§5`）；未越线的档不受此约束。本门只拒、不代改。Nothing was written."

/** 拒文（门自身入参缺件）：改动面是判据的输入，缺省由调用方决定，不由本档猜。 */
function tierInputMissingError(what) {
  return "batch: tier-plan gate is missing its input（收口前置门 · tier-plan gate）— close refuses: " +
    `${what}. 触发物是本批改动面里在盘码档的实测长度——不知道改了哪几档，就没有可判的东西；` +
    "猜一个等于替调用方决定。Nothing was written."
}

/** 越线方案那一支的节首句（`tier-plan gate` 是 A2 认的那一句）。 */
function tierPlanHeader() {
  return "batch: 越了收口线却没有分拆方案（收口前置门 · tier-plan gate）— close refuses: a source/test file this batch changed " +
    `crosses the closeout line (> ${FILE_CLOSE_MAX}) and §2 carries no usable split plan for it（判的是记录缺件：§2 有没有可用方案）:`
}

/** 一条拒文（一次收口只抛一次）：设计席一次改完再收口。 */
function tierRefusalError(planFindings) {
  return [tierPlanHeader(), ...planFindings, TIER_PLAN_DISPOSAL].join("\n")
}

/**
 * 正向形判据（纯函数）：`null` = 满足 ∥ 一句说缺什么。
 * 正向形 = **两件同时在场的合取**，不是词表：① 点名一个带目录段的档 token；② 说出本批哪一步落成
 * （`实施轮` ∥ `§5`）。缺一即视同未填——「另起一批」「留到下批」「下批拆」点名不了目标，全不命中；
 * 点名了目标却把落地推给下一批的，不命中落步词，同样不命中。黑名单挡不住下一种说法，正向形挡得住
 * 还没进词表的那一种。**它只在「确实越线」之后才被查**，不是每次收口都查。
 */
function planGapOf(plan) {
  const cell = cellText(plan)
  if (cell === "" || /^[—–-]+$/.test(cell)) return "方案为空 ∥ 只有 `—`"
  if (!TARGET_TOKEN_RE.test(cell)) return "方案不满足正向形：缺目标档 token（要点名一个带目录段的档路径）"
  if (!STEP_WORDS.some((w) => cell.includes(w))) return "方案不满足正向形：缺本批落步（`实施轮` ∥ `§5`）"
  return null
}

/**
 * 该档在 §2 清单里的那一行（按「路径段对齐的尾巴」认，最长者胜）：改动面是绝对路径、清单第一列是
 * 仓根相对路径，两边基不同；`null` = 清单里没有它。
 */
function rowFor(absPath, rows) {
  const target = normPath(absPath)
  let best = null
  for (const row of rows) {
    const key = normPath(row.path)
    if (key === "") continue
    if (target !== key && !target.endsWith(`/${key}`) && !key.endsWith(`/${target}`)) continue
    if (best === null || key.length > normPath(best.path).length) best = row
  }
  return best
}

/** 拒文里的档名（**仓根相对**——那正是写手要填进 §2 清单那格的值；盘到仓外就照原值点名，不猜）。 */
function displayPath(p, root) {
  const abs = isAbsolute(p) ? p : resolve(root, p)
  const rel = relative(root, abs).replace(/\\/g, "/")
  return rel === "" || rel.startsWith("../") || isAbsolute(rel) ? p : rel
}

/**
 * 逐档实测内容行数（**量法 = `countContentLines`**，收口面自己量盘上那一刻的长度——不采信任何抄来的数）。
 * 量不到 ⇒ `null`：本批删掉 / 搬走的档在盘上没有长度可量，跳过（不是「干净的档」，是**没有这一档**）。
 * @param {string} changedPath — 改动面条目（绝对路径 ∥ 仓根相对路径）
 * @param {string} root — 仓根
 * @returns {number|null} 内容行数 ∥ `null`（不在盘 ⇒ 无长度）
 */
function contentLinesOf(changedPath, root) {
  const abs = isAbsolute(changedPath) ? changedPath : resolve(root, changedPath)
  try {
    if (!statSync(abs).isFile()) return null
    return countContentLines(readFileSync(abs, "utf8"))
  } catch {
    return null
  }
}

/**
 * 判域 = 本批改动面里**在盘**的码档（同一档去重后只量一次——触达账与提交清单会重叠）。
 * @returns {{abs:string, len:number}[]} 绝对路径 + 盘上内容行数（`len` 就是越线那一支的触发物）
 */
function codeFilesOf(changed, root) {
  const out = []
  const seen = new Set()
  for (const p of changed) {
    if (!isCodePath(p)) continue
    const abs = isAbsolute(p) ? p : resolve(root, p)
    const key = normPath(abs)
    if (seen.has(key)) continue
    seen.add(key)
    const len = contentLinesOf(abs, root)
    if (len === null) continue // 本批删掉 / 搬走的档：盘上没有长度可量，也不进判域（判域 = 在盘的码档）
    out.push({ abs, len })
  }
  return out
}

/** 拒文（清单读不出行）：档里明明写着块名，解析面却一行都没有——那是表形不对，不是漏写行。
 *  形单源 = `docs/core/design/DOC-CHECK.md` §8.4；块名取解析器那一份字面（`MACHINE_LIST_HEAD_NAME`）。 */
function tierListUnreadableError(files, root) {
  // 逐个一行、与逐档发现同形（`  <仓根相对> — <gap>`）：这一份的 gap 对每档相同——清单读不出行，就没有它的行可读
  const list = files.map((f) => `  ${displayPath(f.abs, root)} — 清单读不出行，无行可读`).join("\n")
  return "batch: §2 的机读清单读不出行（收口前置门 · tier-plan gate）— close refuses: " +
    "the batch record carries the block name in its text, yet §2's machine-readable list parses to zero rows — " +
    `档里有它的名字，清单却解析出零行，本批每个在盘码档就没有行可读:` +
    `\n${list}\n` +
    "为什么零行（三者任一不满足都读不出）：① 块头形态不在两种之内——可接受的两形 = 行首粗体 " +
    "`**受影响文件（机读清单）**`，或同名标题行（`#{1,6}` 起头、标题文字以这个名字结尾，如 " +
    "`### 受影响文件（机读清单）` ∥ `### 3. 受影响文件（机读清单）`）；" +
    "`### 受影响文件（机读清单）的写法` 这类「在提它」的标题不在两形之内。" +
    "② 表行的格数不在 2–3 格（少于 2 格 ∥ 4 格以上的行跳过）。" +
    "③ 表行不连续——中间夹一个空行即截断，其后的行读不到；只剩表头行或全是 `<…>` 占位行同样是零行。" +
    "要写什么：把块头改成两形之一，其下紧跟一张连续的两列表（`| 档 | 分拆方案 |`），一行一档。" +
    "本门只拒、不代改。Nothing was written."
}

/**
 * 收口前置门（第 ⑤ 臂 · 档位臂）：只判「越线档在 §2 有没有可用方案」，一次收口一条拒文。
 * 判序：先判表形（清单零行而档里有块名 ⇒ 表形拒文），再逐档判方案格——整份读不出行时，每一条逐档比对
 * 都只是同一个原因的回声。
 * 放行零回执（与其余收口前置同形：不写回执段、不改回执字面）。
 * @param {string} src — 写盘前的档全文
 * @param {string} root — 仓根（**必填**：清单第一列与改动面条目都按它落盘，缺省由调用方决定而不是本档猜）
 * @param {string[]} changed — 本批改动面（触达账 ∪ 提交 diff；**必填**——它就是触发物的取材）
 * @throws 入参缺件 ∥ 清单读不出行 ∥ 越线而缺方案
 */
export function assertTierPlan(src, root, changed) {
  if (typeof root !== "string" || root.trim() === "") {
    throw new Error(tierInputMissingError("the repo root was not given — the affected-file list's first column is repo-root-relative, and a guessed base measures the wrong files"))
  }
  if (!Array.isArray(changed)) {
    throw new Error(tierInputMissingError("the changed-file list was not given — the trigger is the measured length of this batch's own changed files, so the gate cannot guess it"))
  }
  const files = codeFilesOf(changed, root)
  // 没有在盘码档 ⇒ 本门不启动（连 §2 都不解析）。
  if (files.length === 0) return
  const rows = machineListRowsOf(src)
  // 表形自诊断：先判表形再判方案——整份读不出行时，每一条逐档比对都只是同一个原因的回声。
  // 三条件全从既有入参算得（码档非空 ∥ 清单零行 ∥ 档全文出现块名），不新增参数、不设开关。
  if (rows.length === 0 && String(src ?? "").includes(MACHINE_LIST_HEAD_NAME)) {
    throw new Error(tierListUnreadableError(files, root))
  }
  // 越线方案支：只在收口时的实测越过收口线时才查（`§2 缺块本身不是拒因` 照旧成立）。
  const planFindings = []
  for (const f of files) {
    if (f.len <= FILE_CLOSE_MAX) continue
    const row = rowFor(f.abs, rows)
    const gap = row === null ? "§2 清单里没有这一档的行" : planGapOf(row.plan)
    if (gap === null) continue
    planFindings.push(`  ${displayPath(f.abs, root)} — ${f.len} > ${FILE_CLOSE_MAX}；${gap}`)
  }
  if (planFindings.length) throw new Error(tierRefusalError(planFindings))
}
