/**
 * agent/helpers.mjs — Agent utility functions and constants
 */
import { readFileSync, readdirSync } from "node:fs"
import { homedir } from "node:os"
import { join } from "node:path"
import { execFile } from "node:child_process"
import { promisify } from "node:util"
// 只读变体的描述取值面（§6.29 ①「描述」行：档名 → `DESC` → `loadToolDoc`，档定义期读一次）
import { DESC } from "../tools/shared.mjs"
import { setInject, pushInject } from "../context.mjs"
export { offloadToolResult, cleanupOldToolResults, TMP_RETENTION_MS } from "./offload.mjs"

/** Single source for the AUTO-mode reminder (was duplicated in agent.mjs +
 *  setup.mjs — consult P2, 2026-08-30). */
export const AUTO_REMINDER = "[System reminder: AUTO mode is active — all tool calls are automatically approved without asking.]"

/** AUTO 行的载体 = A 段的 `mode` 格（§1.1 格位表）：写即覆盖，不再靠扫线按内容相等去重。
 *  AUTO 关掉时写 `null` 清掉那一格——状态格留着一行「AUTO 已开」就是不实的一句话。 */
export function ensureAutoReminder(agent) {
  setInject(agent, "mode", agent.autoApprove ? AUTO_REMINDER : null)
}

export const DEFAULT_MAX_TURNS = 200
export const DEFAULT_SUBAGENT_TURNS = 100
export const DEFAULT_GOAL_TURNS = 200
export const MIN_REPORT_CHARS = 200
export const REPORT_CONTINUATION =
  "Your report was sent back: too brief to be a complete handoff — the parent agent sees nothing else from your run. " +
  "Rewrite your final message as a checklist:\n" +
  "1. What you changed and why\n" +
  "2. The path of every file you touched\n" +
  "3. How you verified (tests run, commands executed, with results)\n" +
  "4. Anything left undone or worth follow-up"

const GIT_TIMEOUT_MS = 5000
const MAX_GIT_CHANGES_DISPLAY = 20

export const OUTLINE_INJECT_PREFIX = "[System reminder: project dependency outline:"
export const FILE_MUTATORS = new Set(["write", "edit", "insert_after", "apply_patch", "delete", "hashline_edit"])

/**
 * 工具自报触达面提取**单源谓词**（`docs/core/design/TOOLS.md` §6.17 / D-TO12——批 GUARD-SCHEDULER ·
 * 台账 #327）：与 `FILE_MUTATORS` 同址（门禁 / 变更记账 / L3 足迹 / 作用域规则四条面的公共输入）。
 * 契约（恒数组 · 恒零抛）：
 * - `args` 为 null **或非对象** ⇒ 一律规范化为 `{}` 再交钩子；
 * - 有钩子 ⇒ **钩子裁决**；无钩子 ⇒ `file_ops` **动作感知**（D-TO13 · 台账 #333）——`action === "copy"`
 *   ⇒ `[args.dest]`（源仅读取，不属写域）；`move` / `rename` / 未知或缺失 `action` ⇒ `[args.source,
 *   args.dest]`（保守双算）；其余工具单参兜底（形态零变——缺 path 同样返含 `undefined` 的单元素
 *   数组，由消费方按「未知路径 ⇒ 保守」自行判定）；
 * - 钩子 throw / 返回非数组 ⇒ `[]`；
 * - **不过滤非字符串项**（未知路径的保守判据归门禁自身——`thincoder-cli/test/portability-classification.test.mjs`
 *   T-22 语义零变）。
 * @param {Object|undefined} tool — 工具对象（可选钩子 `touchedPaths(args)`）
 * @param {unknown} args — 工具入参（畸形入参不抛）
 * @returns {unknown[]} 触达路径候选（可能含非字符串项——消费方过滤）
 */
export function toolTouchPaths(tool, args) {
  const a = args && typeof args === "object" ? args : {}
  const hook = tool?.touchedPaths
  if (typeof hook !== "function") {
    if (tool?.name === "file_ops") return a.action === "copy" ? [a.dest] : [a.source, a.dest]
    return [a.path]
  }
  try {
    const out = hook(a)
    return Array.isArray(out) ? out : []
  } catch {
    return []
  }
}


/** Escape XML special characters in a string for safe embedding in XML/HTML */
export function escapeXml(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;")
}

/** Canonicalize a tool call signature for stall detection: name + stable JSON args */
export function tryCanonicalize(name, args) {
  try { return name + ":" + JSON.stringify(JSON.parse(args)) } catch { return name + ":" + args }
}

// 失败冷却 v1（用户裁——GIT-ASYNC L21）：真失败/超时后 30s 内跳过该 cwd 的收集——
// 病态 repo 周期拖慢变一次性。VSC setup-reminders.mjs 同构镜像。
const GIT_FAILURE_COOLDOWN_MS = 30_000
/** cwd → 最近一次 git 收集失败的 ts。评审 #2：访问时惰性清 >30s 旧条目（防无界累积）。 */
const gitFailureCooldowns = new Map()
// maxBuffer 沿用 execSync 默认现值 1 MiB（评审 #1——防大输出仓 ENOBUFS 翻转 → "" 破字节 parity）
const GIT_MAX_BUFFER = 1024 * 1024

const execFileAsync = promisify(execFile)

/** 冷却检查 + 惰性清扫：冷却期内的 cwd 返回 true（调用方直接 "" 跳过）。 */
function gitCooldownActive(cwd) {
  const now = Date.now()
  const lastFailure = gitFailureCooldowns.get(cwd)
  if (lastFailure === undefined) return false
  if (now - lastFailure >= GIT_FAILURE_COOLDOWN_MS) {
    gitFailureCooldowns.delete(cwd) // 惰性清过期条目
    return false
  }
  return true
}

/** Test seams — cooldown Map 状态控制（生产从不调用）：
 *  `_gitFailureCooldownForTests(cwd, ts)` 读（ts 省略）或写 ts；`_clear…` 删条目。 */
export function _gitFailureCooldownForTests(cwd, ts) {
  if (ts !== undefined) gitFailureCooldowns.set(cwd, ts)
  return gitFailureCooldowns.get(cwd)
}
export function _clearGitFailureCooldownForTests(cwd) {
  gitFailureCooldowns.delete(cwd)
}

/** Git context 纯格式化（branch/log/status = trim 后原串）——独立导出供单元测试锁字节
 *  parity（现拼装逐字节保留——detached/dirty>20 截断/clean 三形态——VSC 镜像）。 */
export function composeGitContext({ branch, log, status }) {
  const dirty = status ? status.split("\n").length : 0
  return [
    `Git context: on branch \`${branch || "(detached)"}\`${dirty ? `, ${dirty} uncommitted change(s)` : ", working tree clean"}.`,
    log ? `Recent commits:\n${log}` : "",
    status ? `Uncommitted:\n${status.split("\n").slice(0, MAX_GIT_CHANGES_DISPLAY).join("\n")}${dirty > MAX_GIT_CHANGES_DISPLAY ? `\n… (${dirty - MAX_GIT_CHANGES_DISPLAY} more)` : ""}` : "",
  ].filter(Boolean).join("\n")
}

/** Collect git branch, recent commits, and working tree status as context text.
 *  GIT-ASYNC L21：3×execSync 串行（最坏 15s 阻塞）→ 3×execFile 并行（Promise.all——
 *  最坏 = 单次 5s 超时——事件循环不冻结）。单 catch → "" 保持 all-or-nothing（任一
 *  失败/超时 → 整段不注入——非 git 快失败同路径）；catch 记冷却 ts——30s 内跳过。 */
export async function collectGitContext(cwd) {
  if (gitCooldownActive(cwd)) return ""
  try {
    const opts = { cwd, encoding: "utf8", timeout: GIT_TIMEOUT_MS, windowsHide: true, maxBuffer: GIT_MAX_BUFFER }
    const [branch, log, status] = await Promise.all([
      execFileAsync("git", ["branch", "--show-current"], opts).then((r) => r.stdout.trim()),
      execFileAsync("git", ["--no-pager", "log", "--oneline", "-5"], opts).then((r) => r.stdout.trim()),
      execFileAsync("git", ["status", "--short"], opts).then((r) => r.stdout.trim()),
    ])
    return composeGitContext({ branch, log, status })
  } catch {
    gitFailureCooldowns.set(cwd, Date.now()) // 真失败/超时——冷却 30s
    return ""
  }
}

export class ContinueError extends Error {
  constructor(turn) {
    super(`Agent paused after ${turn} turns. Continue?`)
    this.name = "ContinueError"
    this.turn = turn
  }
}

/** AGENT-LOOP-ASYNC-POOL.md §6.8 D-S6 auto-turn guard 标记集（核内单源）：快照/回填两 helper 共用本清单——
 *  端侧宿主载体（`panel._guardCarry`）与核载体（`agent._inheritedGuard`）同清单。 */
export const INHERITED_GUARD_KEYS = [
  "_mutatedThisRun", "_verifiedThisRun", "_verifyPassed", "_calledAdvisorThisRun",
  "_touchedFiles", "_verifyRetries", "_advisorRound",
  // ADVISOR-CONVERGENCE.md §6.4「状态的跨段存活」：advisor 提醒计数与到顶诚实提醒的一次性位同进清单——
  // 不在清单里的字段不被 `restoreGuard` 回填，而自动回合收尾留下的 guard 三态照旧回填 ⇒ 计数不随、
  // 下一次用户回合从零起，B 的周期上限形同没设。
  "_advisorReminders", "_advisorHonestySent",
]

/** 写侧单点：快照 `INHERITED_GUARD_KEYS` 全部键 → 纯对象（载体形态由调用方决定——核 = agent 字段 / 端 = 宿主容器）。 */
export function snapshotGuard(agent) {
  const snap = {}
  for (const k of INHERITED_GUARD_KEYS) snap[k] = agent[k]
  return snap
}

/** 读侧单点：回填快照中**存在**的键（`in` 守卫——等价核现行读侧；端侧快照恒含全键 ⇒
 *  等价现行无条件拷贝）。载体留端（target 由调用方给）。 */
export function restoreGuard(target, snap) {
  if (!snap) return
  for (const k of INHERITED_GUARD_KEYS) if (k in snap) target[k] = snap[k]
}

/** 跨段累计编号帧（TURN-CAP-CONTINUE.md §4——第 19 批 TURN-ACROSS-SEGMENTS）：
 *  唯一计算点（纯函数）——把链内累计序数换算成面向消费面的编号载荷。
 *  - seq      = 该轮链内累计序数（1 起——`agent._turnSeq` 每轮 +1，续跑不重置）
 *  - turn     = 段内轮号（0 起——段内帽判定的循环变量）
 *  - maxTurns = 本段预算（段内帽判定值——原样传入）
 *  返回 { turn, maxTurns }：turn = seq（累计已跑轮数）；maxTurns = 段前累计 + 本段预算
 *  = seq - turn - 1 + maxTurns（差额项 = 本段开始前的链内累计）。
 *  段内帽判定不读本帧（只读段内 turn / maxTurns——N6 零机制改动）。 */
export function turnFrame(seq, turn, maxTurns) {
  return { turn: seq, maxTurns: seq - turn - 1 + maxTurns }
}

/** #934（零落笔看门狗——AGENT-LOOP-UPSTREAM.md §6.32.2 ① 判据式）：上轮结账至今写序是否推进；非整数（未跟踪面 / NaN）⇒ true 记「有落笔」不判（不用 `?? 0` 兜底——未跟踪面当零落笔正是本收正要消除的误报方向）。 */
export function wroteSince(agent, mark) {
  const seq = agent._mutationSeq
  return Number.isInteger(seq) ? seq !== mark : true
}

/** Repair malformed conversation history: remove orphan tool messages and fill missing tool results */
export function repairHistory(history) {
  const out = []
  let dirty = false
  const knownIds = new Set() // tool_call ids declared by assistant so far
  for (let i = 0; i < history.length; i++) {
    const m = history[i]
    // empty assistant message: no content and no tool_calls, discard
    if (m.role === "assistant" && !m.tool_calls?.length && !m.content) {
      dirty = true
      continue
    }
    // orphan tool message: no matching assistant tool_calls declaration, discard
    if (m.role === "tool" && !knownIds.has(m.tool_call_id)) {
      dirty = true
      continue
    }
    out.push(m)
    if (m.role !== "assistant" || !m.tool_calls?.length) continue

    for (const tc of m.tool_calls) knownIds.add(tc.id)
    // collect tool result ids that immediately follow (before the next non-tool message)
    const answered = new Set()
    let j = i + 1
    while (j < history.length && history[j].role === "tool") {
      if (knownIds.has(history[j].tool_call_id)) {
        answered.add(history[j].tool_call_id)
        out.push(history[j])
      } else {
        dirty = true // orphan tool result, discard
      }
      j++
    }
    i = j - 1 // outer for will increment again

    for (const tc of m.tool_calls) {
      if (!answered.has(tc.id)) {
        dirty = true
        out.push({
          role: "tool",
          tool_call_id: tc.id,
          content: "[Tool execution was interrupted: session ended before the result was recorded]",
        })
      }
    }
  }
  return dirty ? out : history
}

/** List working directory contents as a tree (directories expanded up to subMax entries each) */
export function listWorkDir(cwd, { rootMax = 30, subMax = 10 } = {}) {
  const SKIP = new Set([".git", "node_modules"])
  let entries
  try {
    entries = readdirSync(cwd, { withFileTypes: true })
  } catch {
    return ""
  }
  const visible = entries.filter((e) => !e.name.startsWith("."))
  const hiddenCount = entries.length - visible.length
  const byName = (a, b) => a.name.localeCompare(b.name)
  const dirs = visible.filter((e) => e.isDirectory() && !SKIP.has(e.name)).sort(byName)
  const files = visible.filter((e) => !e.isDirectory()).sort(byName)
  const ordered = [...dirs, ...files]
  const lines = []
  for (const e of ordered.slice(0, rootMax)) {
    if (!e.isDirectory()) {
      lines.push(e.name)
      continue
    }
    lines.push(`${e.name}/`)
    let children
    try {
      children = readdirSync(join(cwd, e.name)).filter((n) => !n.startsWith(".")).sort()
    } catch {
      continue
    }
    if (children.length <= subMax) {
      for (const c of children) lines.push(`  ${c}`)
    } else {
      for (const c of children.slice(0, subMax)) lines.push(`  ${c}`)
      lines.push(`  (${children.length - subMax} more entries omitted)`)
    }
  }
  if (ordered.length > rootMax) lines.push(`(${ordered.length - rootMax} more entries omitted)`)
  if (hiddenCount > 0) lines.push(`(${hiddenCount} hidden entries omitted)`)
  return lines.join("\n")
}

/** Return the set of tool names that are marked as read-only */
export function readonlyToolNames(tools) {
  return new Set(tools.filter((t) => t.readonly).map((t) => t.name))
}

// ─── 只读角色的 action 级变体（TOOLS.md §6.29 ①）───────────────────────────────
/** 嵌套动作键闭集（§6.29「嵌套动作的配对规则」）：键 → 顶层 action。schema 是平铺的，配对只在
 *  「顶层 action + 这个键的一个值」这一对上判；表外的键不参与配对。 */
const NESTED_ACTION_KEYS = {
  stash: "stashAction",
  worktree: "worktreeAction",
  tag: "tagAction",
  branch: "branchAction",
  remote: "remoteAction",
  checkpoint: "checkpointAction",
}

/** 只读变体登记表（**单源**——核装配 `agent-tools/subagent-spawn.mjs` ∥ `agent-tools/consult.mjs`
 *  与端装配 `thincoder-vscode/src/agent/tool-table.mjs` 同取本表）：
 *  - `doc` = 该变体的描述档名（`tool-docs/<doc>.md`）；**没有登记的工具不挂入只读角色**
 *    （§6.29「档与角色」：`browser` ∥ `ssh` 的 `isReadonlyAction` 判的是审批门，不造变体）。
 *  - `writeOnly` = 只有被剔掉的写动作才消费的参数名。没有通用派生法：参数名与注释都不说
 *    它服务哪个 action（`git` 的 `name` 挂在 `branch` 上，而 `branch` 的只读项 `list` 并不读它），
 *    所以这一列按工具声明，动作集仍只由运行期谓词裁决（K2：不另立第二份动作名单）。 */
export const READONLY_VARIANT_DOCS = {
  git: { doc: "git-read", writeOnly: ["message", "name", "remoteUrl", "tags", "mode", "rebaseAction", "dryRun", "create", "dest"] },
  memory: { doc: "memory-read", writeOnly: ["title", "content", "tags", "id", "confirm", "ledger", "project"] },
  settings: { doc: "settings-read", writeOnly: [] },
  process: { doc: "process-read", writeOnly: ["pid", "id"] },
}

/**
 * 只读变体构造器（§6.29 ①「共用 action 变体」）：接收**工具、谓词、描述档名**三样注入，
 * 本函数不持角色名单、也不复制任何工具的动作表。
 *
 * 三面同时收窄（K4）：schema 的 `action.enum` 与嵌套键 `enum` ∥ 描述 ∥ execute 第二道门——
 * 只删 enum 会留下写参数与全文诱导，只做文本过滤又会被直接 execute 绕过（provider 不保证执行 schema）。
 *
 * @param {object} tool — 原工具（读它的 `parameters`；执行仍回原 `execute`）
 * @param {{docName: string, writeOnly?: string[], isReadonly: (tool: object, args: object) => boolean}} opts
 *   `isReadonly` = 运行期动作判据（调用点一律传 `readonlyActionOf` 的单参形 `readonlyActionTest`）。
 * @returns {object} 同名只读变体（`readonly: true`）
 */
export function makeReadonlyToolVariant(tool, { docName, writeOnly = [], isReadonly }) {
  const params = tool.parameters ?? {}
  const props = params.properties ?? {}
  const declared = Array.isArray(props.action?.enum) ? props.action.enum : []
  const keptActions = []
  const keptNested = {}
  for (const action of declared) {
    const nestedKey = NESTED_ACTION_KEYS[action]
    if (nestedKey && Array.isArray(props[nestedKey]?.enum)) {
      // 候选形 = 「顶层 action + 同 schema 里被钩子读取的嵌套键」这一对；每个枚举值各成一候选
      const values = props[nestedKey].enum.filter((v) => isReadonly(tool, { action, [nestedKey]: v }))
      if (values.length > 0) {
        keptActions.push(action)
        keptNested[nestedKey] = values
      }
      continue
    }
    if (isReadonly(tool, { action })) keptActions.push(action)
  }
  // 缺省空调用候选（`process` 缺省 action = list）：空调用判为只读 ⇒ action 不设必填，
  // 必填与否就由它自己决定，而不是替调用方补一个默认值。
  const emptyCallReadonly = isReadonly(tool, {})
  const variantProps = {}
  for (const [key, spec] of Object.entries(props)) {
    if (key === "action") {
      variantProps.action = {
        ...spec,
        enum: keptActions,
        description: `Read-only variant: ${keptActions.join(" / ")} — the only actions this tool face carries. Every one of them only reads; write actions are not part of it.`,
      }
      continue
    }
    if (writeOnly.includes(key)) continue
    const owningAction = Object.keys(NESTED_ACTION_KEYS).find((a) => NESTED_ACTION_KEYS[a] === key)
    if (owningAction) {
      // 嵌套键的 enum = 各保留顶层下只读值的并集；其顶层不在变体里 ⇒ 本键整枚不出现
      if (keptNested[key]) variantProps[key] = { ...spec, enum: keptNested[key] }
      continue
    }
    variantProps[key] = spec
  }
  const required = (params.required ?? []).filter((k) => !(k === "action" && emptyCallReadonly))
  return {
    ...tool,
    description: DESC(docName), // 档定义期取值：全量档仍服务 depth-0，两变体各一份描述
    parameters: { ...params, properties: variantProps, required },
    readonly: true,
    isReadonlyAction(args) { return isReadonly(tool, args) },
    async execute(args, ctx) {
      const call = args && typeof args === "object" ? args : {}
      if (!isReadonly(tool, call)) {
        const named = call.action === undefined ? "(no action)" : JSON.stringify(call.action)
        throw new Error(`${tool.name}: ${named} is not available to a read-only role — this tool face carries only ${keptActions.join(" / ")}; nothing was executed (zero file write, zero ledger write, zero network write).`)
      }
      return tool.execute(args, ctx)
    },
  }
}

/**
 * 只读角色的工具面（§6.29 B4）：整把 `readonly` 工具原样 ∪ 登记的 action 级只读变体。
 * `isReadonly` 注入面同 `makeReadonlyToolVariant`；`tester` 面不消费本函数（它只用整把只读集，不顺扩）。
 * @param {object[]} tools — 调用方父面工具表
 * @param {(tool: object, args: object) => boolean} isReadonly
 * @returns {object[]} 新数组（原表零改）
 */
export function deriveReadonlyTools(tools, isReadonly) {
  const out = []
  for (const t of tools ?? []) {
    if (t?.readonly) { out.push(t); continue }
    const reg = READONLY_VARIANT_DOCS[t?.name]
    if (!reg) continue // 无描述档 ⇒ 不挂入只读角色（§6.29「档与角色」）
    out.push(makeReadonlyToolVariant(t, { docName: reg.doc, writeOnly: reg.writeOnly, isReadonly }))
  }
  return out
}

/** Depth>0 tool exclusions — subagents never get the interactive main-session tools (`question`:
 *  no user to ask; `ssh`: the credential window is a user-facing event AND the session pool
 *  belongs to the main session — no UI at depth>0 and no session to hand back; the routing
 *  guidance already lives in every persona file). Single source for the repo: the shell-side
 *  depth>0 filter consumes this set (design = TOOLS.md §6.16 / D-TO11 + §6.22). */
export const SUBAGENT_TOOL_EXCLUSIONS = new Set(["question", "ssh"])

/** Apply the depth>0 exclusion set — always returns a NEW array (parent table untouched).
 *  #9（TOOLS.md §6.19）：`bash` 的 `async` 参仅 depth-0——子代副本删参（照 `family-tools.mjs` 的 `engChildSubagent`
 *  先例；返回值仍恒新数组、未命中条目原对象直传）。运行期第二道在 `tools/bash.mjs` execute
 *  （照 `read_image`「schema 门 + 运行期第二道」双线先例）；批 browser-async-fix（#1045）同线
 *  扩至 `browser` 的 `async` 参（运行期第二道在 `tools/browser.mjs` execute）。 */
export function excludeSubagentTools(tools) {
  return tools
    .filter((t) => !SUBAGENT_TOOL_EXCLUSIONS.has(t.name))
    .map((t) => {
      if (!(t.name === "bash" || t.name === "browser") || !t.parameters?.properties || !("async" in t.parameters.properties)) return t
      const { async: _asyncDrop, ...restProps } = t.parameters.properties
      return { ...t, parameters: { ...t.parameters, properties: restProps } }
    })
}

const MAX_INSTRUCTION_CHARS = 32_000

/** Load AGENTS.md / project_rules.md from user home and project root.
 *  User-level (~/.thincoder/AGENTS.md) loaded first (lower priority).
 *  Project-level overrides take precedence. */
export async function loadProjectInstructions(cwd) {
  const parts = []
  // 1. User-level: global preferences across all projects
  try {
    const userPath = join(homedir(), ".thincoder", "AGENTS.md")
    const content = readFileSync(userPath, "utf8").trim()
    if (content) parts.push(`<!-- From: ${userPath} -->\n${content}`)
  } catch { /* file does not exist */ }
  // 2. Project-level: project-specific conventions
  for (const name of ["AGENTS.md", "project_rules.md"]) {
    try {
      const content = readFileSync(join(cwd, name), "utf8").trim()
      if (!content) continue
      parts.push(`<!-- From: ${join(cwd, name)} -->\n${content}`)
    } catch { /* file does not exist */ }
  }
  const merged = parts.join("\n\n")
  if (!merged) return ""
  if (merged.length <= MAX_INSTRUCTION_CHARS) return merged
  return (
    `<!-- WARNING: project instructions total ${merged.length} chars, exceeding the ${MAX_INSTRUCTION_CHARS} soft limit. ` +
    `They are included in full, but consider shortening them — long instructions dilute attention. -->\n\n` +
    merged
  )
}

// Engineering mode reminders + auto-turn digest domain + mode injector
// （2026-09-05 module-split：自 agent.mjs 迁入——agent.mjs 530 > 500 硬限——agent.mjs
// re-export 保 import 面：eng.mjs / cmd-eng.mjs / 测试从 agent.mjs import）

/** Engineering mode reminder — shared with eng.mjs tool. */
export const ENG_ON_REMINDER =
  "[System reminder: engineering mode is ON (session-scoped) — design-before-code enforced. " +
  "Workflow: Requirements doc → Design doc → advisor(type='design') → " +
  "user approval → eng-coder implementation. Code changes go through eng-coder " +
  "subagents only. Advisor calls are NOT per-turn-mandatory — call only at " +
  "flow nodes or when the user asks.]"

/** Engineering mode OFF reminder — shared with the eng tool and the injector. */
export const ENG_OFF_REMINDER =
  "[System reminder: engineering mode is now OFF — standard discipline applies. " +
  "Changes go through the normal workflow: you may edit files directly, advisor/verify " +
  "guards apply per config.]"

/** Manual-tier auto-turn digest domain (normal-mode base — engineering variant =
 *  AUTO_TURN_DIGEST_DOMAIN_ENG below): organize-only. Mechanism = AGENT-LOOP-ASYNC-POOL.md §6.8;
 *  mode variant text = TOOLS.md §6.15.3.
 *  Injected per manual auto-turn run — writes/execute/spawns/questions are also
 *  mechanically denied (no permission handler + spawn gate); this steers first. */
export const AUTO_TURN_DIGEST_DOMAIN =
  "[System reminder: auto-turn — background async subagents finished while there was no user message, and this turn runs automatically to digest their reports (the finished-report reminders above). No one is waiting for this reply, so organize only: 1) summarize each finished report's key points into this conversation for the user to read later; 2) update the task list with the task tool (allowed) to mark finished work done; 3) write decision points with a suggested next step as text — do not execute it. FORBIDDEN this turn (mechanically enforced): modifying files, bash/execute/verify, spawning subagents, asking questions — those need a real user message. End the turn once the summaries are written.]"

/** Engineering-mode auto-turn digest domain variant (mode = `agent.config.agent.engineering`;
 *  clause 2 drops the task-tool pointer — F10: the task tool is disabled in engineering mode,
 *  the batch record + ledger are the tracking authority). Single line, verbatim from the
 *  design doc (TOOLS.md §6.15.3); mechanism = AGENT-LOOP-ASYNC-POOL.md §6.8. Content basis = the mechanism doc; landing = eng-coder. */
export const AUTO_TURN_DIGEST_DOMAIN_ENG =
  "[System reminder: auto-turn — background async subagents finished while there was no user message, and this turn runs automatically to digest their reports (the finished-report reminders above). No one is waiting for this reply, so organize only: 1) summarize each finished report's key points into this conversation for the user to read later; 2) (engineering mode: the task tool is disabled — no task-list update is expected this turn; the batch record + ledger are the tracking authority and are updated in real user turns); 3) write decision points with a suggested next step as text — do not execute it. FORBIDDEN this turn (mechanically enforced): modifying files, bash/execute/verify, spawning subagents, asking questions — those need a real user message. End the turn once the summaries are written.]"

/** AUTO-tier auto-turn digest domain (approvals bypassed for the whole session — mode variant =
 *  AUTO_TURN_DIGEST_DOMAIN_AUTOAPPROVE_ENG below): same scope as the manual-tier text, different
 *  ground for stopping. No permission handler runs in an AUTO session, so the manual tier's
 *  "mechanically enforced" would be a false statement here — the stop is this turn's purpose.
 *  Mechanism = AGENT-LOOP-ASYNC-POOL.md §8.6. Injected per AUTO-tier digest run; the up-stream and
 *  timer wake turns keep their own texts unchanged (no observed scene for AUTO there yet). */
export const AUTO_TURN_DIGEST_DOMAIN_AUTOAPPROVE =
  "[System reminder: auto-turn — background async subagents finished while there was no user message, and this turn runs automatically to digest their reports (the finished-report reminders above). No one is waiting for this reply, so organize only: 1) summarize each finished report's key points into this conversation for the user to read later; 2) update the task list with the task tool (allowed) to mark finished work done; 3) write decision points with a suggested next step as text — do not execute it. Approvals are bypassed in this session, so nothing below is mechanically blocked — the limit is this turn's purpose, not a permission: do not modify files, run bash/execute/verify, spawn subagents or ask questions here; those belong to a real user message. End the turn once the summaries are written.]"

/** Engineering-mode AUTO-tier auto-turn digest domain variant (mode = `agent.config.agent.engineering`;
 *  clause 2 drops the task-tool pointer — the task tool is disabled in engineering mode, the batch
 *  record + ledger are the tracking authority). Only clause 2 differs from
 *  AUTO_TURN_DIGEST_DOMAIN_AUTOAPPROVE. Mechanism = AGENT-LOOP-ASYNC-POOL.md §8.6. */
export const AUTO_TURN_DIGEST_DOMAIN_AUTOAPPROVE_ENG =
  "[System reminder: auto-turn — background async subagents finished while there was no user message, and this turn runs automatically to digest their reports (the finished-report reminders above). No one is waiting for this reply, so organize only: 1) summarize each finished report's key points into this conversation for the user to read later; 2) (engineering mode: the task tool is disabled — no task-list update is expected this turn; the batch record + ledger are the tracking authority and are updated in real user turns); 3) write decision points with a suggested next step as text — do not execute it. Approvals are bypassed in this session, so nothing below is mechanically blocked — the limit is this turn's purpose, not a permission: do not modify files, run bash/execute/verify, spawn subagents or ask questions here; those belong to a real user message. End the turn once the summaries are written.]"

/** Up-stream wake-turn domain (AGENT-LOOP-UPSTREAM.md §6.27.12.8): a running subagent sent
 *  an in-flight message and is waiting for the reply — the digest domain's "No one is waiting
 *  for this reply" is the opposite of the truth, so the wake turn gets its own text.
 *  Verbatim from the design doc (single line — no newlines). Content basis = the mechanism doc; landing = eng-coder. */
export const UPSTREAM_TURN_DOMAIN =
  "[System reminder: auto-turn — a running subagent sent you an in-flight message (shown below). No user message is waiting. Decide it now and reply with subagent action:'send' (id + message) — the child consumes the reply at its next turn boundary and keeps working on the unaffected parts; if the message needs no answer, say so in one line and move on. If finished subagent reports are also present above, summarize them as usual in the same turn. Do not start new work: FORBIDDEN this turn (mechanically enforced): modifying files, bash/execute/verify, spawning subagents, asking questions — those need a real user message. End the turn once the reply is sent.]"

/** Timer wake-turn domain (AGENT-LOOP-ASYNC-POOL.md §6.30.3 D-TW4): a pending timer
 *  expired while the session was idle and the end's latch opened this turn automatically —
 *  neither the digest domain ("no one is waiting", organize-only) nor the up-stream domain
 *  (a subagent waiting for a reply) fits: the timer's own semantics is "act on what the
 *  timer was for". Verbatim from the mechanism doc (single line — no newlines).
 *  Content basis = the mechanism doc; landing = eng-coder. */
export const TIMER_TURN_DOMAIN =
  "[System reminder: auto-turn — a timer you set earlier has expired (reminder above). No user message is waiting. Act on what the timer was for now: pull the data or run the check rather than continuing to reason in the abstract. Stay within the work that was in flight when the timer was set; do not open unrelated new work. Wrap up as soon as the action is done or blocked.]"

/** Digest-accounting requirement line (AGENT-LOOP-ASYNC-POOL.md §8.2 · batch digest-accounting ·
 *  2026-10-05)：消化轮账目要求——两档同发（手动 / AUTO）；manual 域文本只覆盖手动档 ⇒ 要求行
 *  独立常量承载，避免 AUTO 轮无要求。两个占位 = 未销账 id 清单 `<ids>` ∥ 未签收上限 `<limit>`
 *  （动态代换 = digest-account.mjs `digestAccountRequirement`；上限数的一处真身 = 该档 `DA_MISS_LIMIT`——
 *  本档反向 import 它成环）；注入面 = transient（机器线独有）。Verbatim from the mechanism doc
 *  (single line — no newlines). Content basis = the mechanism doc; landing = eng-coder. */
export const DIGEST_ACCOUNT_DOMAIN =
  "[System reminder: digest accounting — for each report listed below as still open, emit exactly one line: \"[digest-ack #<id>] digested — <key points>\" (handled) or \"[digest-ack #<id>] deferred — <reason>\" (not handled). Only \"digested\" closes the account. \"deferred\" leaves it open: the report is delivered again in the next system turn, and each digest round that still leaves it unhandled counts toward escalation — after <limit> such rounds it is escalated with a visible reminder and one final delivery. Still open: <ids>. Do not omit any.]"

/** Engineering-mode status injection — one reminder on EVERY transition (2026-08-25:
 *  OFF is announced too — the model must know the gates lifted; silence after /eng-off
 *  left it guessing. Covers TUI /eng, resume, and any path bypassing the eng tool.)
 *  翻转是事件不是状态（§1.1 注入三段）：归 B 段待发队，下一轮看到就够；`mode` 格只留 AUTO 行，
 *  模式本身每回合由 `env` 格带出，不因翻转提示离开 A 而丢。 */
export function injectEngineeringReminder(agent) {
  const eng = agent.config?.agent?.engineering ?? false
  if (eng !== agent._lastEngState) {
    pushInject(agent, { role: "user", content: eng ? ENG_ON_REMINDER : ENG_OFF_REMINDER, transient: true })
  }
  agent._lastEngState = eng
}

