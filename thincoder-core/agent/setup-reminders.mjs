/**
 * agent/setup-reminders.mjs — per-turn transient reminders
 * (SESSION.md §6.11 — 2026-09-06 需求池 R5/R8/R9/R11 合并设计; R10 L1 peer 注入同文件).
 *
 * 本档写两类东西：
 *   - A 段格位：`time`（`pushTimeReminder`）· `peer`（`pushPeerReminder`）· `editor`（`pushInjections`）。
 *   - 会话头块：`pushSessionHeadBlock`——现读八项（端名 · 工作模式 · 槽 · OS 与工作目录 · 执行器身份 ·
 *     网页搜索面 · 项目相位 ∥ 报明行 · 依赖大纲）拼成一段文本，写进 `agent._sessionHead`（机制 = `CONTEXT-COMPACTION.md`「会话头块」）。
 *     会话内恒定的东西住这里，不再每请求重拼。大纲正文由调用方构好传入（`sessionOutlineOf` 是那一处）。
 * 每轮只留真正每轮会变的三格（`time` ∥ `peer` ∥ `mode`）；`model` 与 `resumed` 不是每轮变化的事实，已随
 * env 身份行一并退场——`agent._sessionStart` 字段本身仍在（会话文件身份键、轨迹关联等直接读它）。
 * Change awareness needs no dedicated injection — every turn carries the CURRENT state, so a mode/slot flip
 * shows up at the next run's head block.
 * git is NOT a field here (§6.11: CLI 不重复注入 clean|dirty 摘要) — the rich
 * git-context injection (branch/commits/uncommitted — helpers.mjs
 * collectGitContext) 本批已暂停注入（设计档 §7.1「暂停注入」）。
 * Peer awareness (R10 L1) rides the per-turn transient channel:
 * pushPeerReminder injects the live co-cwd instance list when present.
 * #34 adds the per-turn value refresh (mtime-gated re-read — §2.6 ③b / KD-M1-17..M1-19):
 * 会话头块里的项目相位总是盘上当前那个，不是装配时的快照。
 * 2026-09-21（#188）：**状态选行**（③' `projectView(agent.cwd)` —— KD-M1-26）——`ok` ⇒ 相位行
 * （逐字零改）；`no-project` / `workspace` ⇒ 报明行；`missing` / `invalid` ⇒ 有既往好值保守沿用、
 * 无 ⇒ 报明行；无锚 ⇒ **零 I/O / 零报明**（KD-M1-27）。报明行构造 = `manifestReportLine` 四态。
 *
 * #113（S1 续轮第二批——VSC 侧并入 ④ 段）：`pushInjections`（机器行专用注入——编辑器上下文
 * 等端侧采集内容；N 条并成一条、写入 `editor` 格）与 `appendImagePointer`（粘贴图指引——非多模态模型可见报错）
 * 两档并入——内容由端采集 / 传入（核内零端名），核供注入纪律单点。
 */
import { statSync } from "node:fs"
import { resolve } from "node:path"
import { sessionEnd } from "../session-slots.mjs"
import { peerInstances } from "../peer-instances.mjs"
import { resolveWorkMode, specForModel } from "../config.mjs"
import { docRootPaths, manifestFilePath, readManifest, projectView } from "../manifest.mjs"
import { normalizeOrigin } from "../memory/origin.mjs"
import { OUTLINE_INJECT_PREFIX } from "./helpers.mjs"
// 执行器身份那一行（件 ⑤）：身份与版本的单源 = `shell-identity.mjs`，本档只取一行文案。
import { resolveShellIdentity, shellVersionLine } from "../shell-identity.mjs"
// 降级留痕（`sessionOutlineOf` 的 skip 行）——核日志单一通道，与 `compaction-work-state.mjs` 同一条。
import { logEvent } from "../log.mjs"
// 网页搜索面那一行的工具侧判据：后端档位与 DeepSeek 资格都只认工具侧单点（`backendMode` ∥ `deepseekChannel`），
// 键的解引用沿用 `tools/web.mjs` 的同一个读法（`resolveEnvRefs`）——判据只有一处，复制一份就会与真实行为漂移。
import { backendMode, deepseekChannel } from "../tools/web-deepseek.mjs"
import { resolveEnvRefs } from "../env-ref.mjs"
// A 段当前状态的唯一写入口与会话头块的唯一写入口都住 `context-push.mjs`（`CONTEXT-COMPACTION.md`「注入的三段：按存活期分」∥「会话头块」）：本档写 `time` ∥ `peer`
// ∥ `editor` 三格与 `_sessionHead` 一段，写即覆盖——不再扫 `agent.history` 摘旧行 / 按内容比同文。
import { INJECT_SLOTS, setInject, setSessionHead } from "../context-push.mjs"

const TIME_SLOT_INDEX = INJECT_SLOTS.indexOf("time")

/** Local time, minute precision, for the per-run transient reminder (avoids sub-minute cache churn). */
function timeNowLocal() {
  return new Date().toLocaleString("sv-SE").slice(0, 16)
}

/**
 * `time` 格的写入方（一格一个写入方；写入节拍单源 = `docs/core/design/CONTEXT-COMPACTION.md` §1.1 格位表
 * 「每 run 起点一次；同 run 内多轮工具调用保持冻结以保 KV Prefix Cache，仅格空时由回合头兜底补齐」）。
 * 两个调用点都走本函数：`agent/setup.mjs` 的 `prepareRun`（run 起点无条件写最新时间）∥
 * `agent/run-stages.mjs` 的 `injectTurnReminders`（传 `{ ifMissing: true }`，仅在格为空时补齐，
 * 避免同一 run 内第 2..N 轮工具调用反复改写末尾 user 消息而击穿整段工具轨迹前缀缓存）。
 */
export function pushTimeReminder(agent, { ifMissing = false } = {}) {
  if (ifMissing && agent?._inject?.[TIME_SLOT_INDEX]?.content) return
  setInject(agent, "time", `[System reminder: current time is ${timeNowLocal()} (local; timezone ${Intl.DateTimeFormat().resolvedOptions().timeZone || "local"})].`)
}

/** 情境行前缀——本行族识别符（摘旧行 / 会话重建认领同用；行形逐字见 manifestStateLine）。 */
const MANIFEST_LINE_PREFIX = "[System reminder: project state: "

/** phase → rigor 标签映射（判据单源 = 需求 v2）；未知值不在表内 → 无标签。 */
const MANIFEST_RIGOR = Object.freeze({ "initial-dev": "light", production: "strict" })

/** 情境行构造 — pure, unit-testable（模块契约 `docs/core/design/MANIFEST.md` §2.6）。行形逐字（**单字段**——2026-09-17 裁撤批后）：
 *  `[System reminder: project state: phase: <值> (rigor: <light|strict>).]`
 *  未知 phase → 只出值、不编判据（无标签）。 */
export function manifestStateLine({ phase }) {
  const rigor = MANIFEST_RIGOR[phase]
  return `${MANIFEST_LINE_PREFIX}phase: ${phase}${rigor ? ` (rigor: ${rigor})` : ""}.]`
}

/**
 * 报明行构造 — pure, unit-testable（`docs/core/design/MANIFEST.md` §2.6 条 1b / KD-M1-26）：
 * `projectView` 四非 ok 态各自的行文，**逐字**（同族前缀 `MANIFEST_LINE_PREFIX`——报明行与相位行
 * 共用单活体机制）。工作区行按 `matched` **两变体**（`manifest` = 带档级「<N> projects」/ `git` =
 * 裸仓档「<N> repositories (none carries …)」——同口径 = `TOOLS.md` §6.13 A22）；`candidates` 按名
 * 排序（判据同 `discoverProjects`）、`<abs…>` 以「、」连接；`errors` 逐条以「；」连接。行文口径 =
 * **信息行，非错误行**（如实播报、不替它挑；措辞不含 `ambiguous` / 候选二义框定）。
 * `ok` / 未知态 ⇒ `null`（无报明行——相位行归 `manifestStateLine`）。
 * @param {{state?:string, cwd?:string, root?:string|null, path?:string|null, candidates?:string[], errors?:string[], matched?:string|null}} p 行素材（= `projectView` 返回面 + 锚）
 * @returns {string|null} 行文 / null（非报明态）
 */
export function manifestReportLine({ state, cwd, root, path, candidates, errors, matched } = {}) {
  if (state === "no-project") {
    return `${MANIFEST_LINE_PREFIX}none — no project at ${cwd} (no manifest at this directory, none in the direct children). ` +
      `Parameters fall back to defaults. Create PROJECT-MANIFEST.json here to land a project (git optional).]`
  }
  if (state === "workspace") {
    const list = candidates ?? []
    const holding = matched === "git"
      ? `${list.length} repositories (none carries PROJECT-MANIFEST.json)`
      : `${list.length} projects`
    return `${MANIFEST_LINE_PREFIX}workspace — ${cwd} is a workspace holding ${holding}: ${list.join("、")} — pass an explicit target path to act on one of them (repo_graph excepted — call it directly, no target needed).]`
  }
  if (state === "missing") {
    return `${MANIFEST_LINE_PREFIX}missing — the resolved project root ${root} has no PROJECT-MANIFEST.json; ` +
      `project parameters fall back to defaults until the file is generated.]`
  }
  if (state === "invalid") {
    return `${MANIFEST_LINE_PREFIX}invalid — ${path} is not a usable declaration: ${(errors ?? []).join("；")}; ` +
      `project parameters fall back to defaults until fixed.]`
  }
  return null // ok / 未知态——无报明行（相位行归 manifestStateLine）
}

/**
 * ③b 取值前置步（#34——`docs/core/design/MANIFEST.md` §2.6 条 3 · KD-M1-17–M1-19）：数据档
 * mtime 门控重读——盘上 mtime ≠ `agent._manifestMtime`（含缓存未设 = 首次观测）⇒ `readManifest`
 * 重读并采纳（`agent.manifest` ← 新值 + 缓存 ← 观测值）；mtime 未变 ⇒ 零重读。
 * **失败保守**：`agent.cwd` 缺失 / stat 失败 / 读抛错 / 读回非法 ⇒ 不更新、不清零、不抛——
 * 沿用上次已知好值，缓存不推进（⇒ 下回合重试，自愈）。路径 = `manifestFilePath(agent.cwd)`
 * （项目根解析与读点同源——KD-M1-18，非「锚目录 + 档名」）；缓存载体 = `agent._manifestMtime`
 * （per-agent——KD-M1-19，同族先例 `agent._slotMtime`）。本步失败只降级注入面（运行期），
 * 与**会话起点动作**两分——见 §2.5「运行期失败退化 vs 会话起点动作」（本批收正条名）。
 * @param {object} agent 主 agent（`agent.cwd` / `agent.manifest`）
 */
function refreshManifest(agent, prefetchedView = null) {
  if (!agent.cwd) return // 无锚 ⇒ 跳过本步（零 I/O，沿用内存值——§2.6 条 3 边界）
  let mtimeMs
  try {
    mtimeMs = statSync(manifestFilePath(agent.cwd)).mtimeMs
  } catch {
    return // stat 失败（档删 / 不可读）⇒ 保守（不更新、不清零、不抛；缓存不推进）
  }
  if (agent._manifestMtime === mtimeMs) return // 未变 ⇒ 零重读（每回合仅一次路径解析 + 一次 statSync）
  let m
  if (prefetchedView?.state === "ok" && prefetchedView.manifest) {
    // 复用调用方刚由 `projectView(agent.cwd)` 读出的最新 manifest，避免同一步重复读盘解析 JSON。
    m = { ok: true, manifest: prefetchedView.manifest }
  } else {
    try {
      m = readManifest(agent.cwd)
    } catch {
      return // 读抛错（权限 / 目录等）⇒ 保守（同上）
    }
  }
  if (!m.ok) return // 读回非法 / 缺失 ⇒ 保守（沿用旧值）
  agent.manifest = m.manifest
  // 设计 ∥ 需求文档根的绝对路径表（#2400 `changedDocs` 的过滤面）：manifest 就在手，同一处解析一次——
  // 轮投影保持零 IO（`buildTurnTaskState` 只收 `facts.docRoots`，不自读 manifest），取走的是这条已算好的表。
  agent._docRoots = [
    ...docRootPaths(m.manifest?.docRoot?.design, agent.cwd),
    ...docRootPaths(m.manifest?.docRoot?.requirements, agent.cwd),
  ]
  agent._manifestMtime = mtimeMs
}

/** 会话头块首行的识别前缀（用例按它数块：一次请求恰一处）。 */
export const SESSION_HEAD_PREFIX = "[System reminder: session head —"

/**
 * 项目相位 ∥ 报明行那一行（③' 状态选行 + ③b 取值前置步；判据见 `docs/core/design/MANIFEST.md` §2.6）：
 * - 无锚（`agent.cwd` 缺）⇒ 有既往好值就沿用、无则 null（零 I/O / 零报明——KD-M1-27）；
 * - 有锚 ⇒ `projectView` 五态选行，mtime 门控重读后取当前相位（KD-M1-26）。
 * @returns {string|null} 整行（含 `[System reminder: project state: ` 前缀）或 null（无内容可报）
 */
function projectStateLine(agent) {
  let line
  if (!agent.cwd) {
    if (!agent.manifest) return null
    line = manifestStateLine({ phase: agent.manifest.phase })
  } else {
    const view = projectView(agent.cwd)
    refreshManifest(agent, view) // ③b 取值前置步（#34）：mtime 门控重读（ok 态复用 view.manifest 零二次读盘）
    if (view.state === "ok") {
      const phase = (agent.manifest ?? view.manifest)?.phase
      line = phase === undefined ? null : manifestStateLine({ phase })
    } else if (view.state === "no-project" || view.state === "workspace") {
      line = manifestReportLine({ ...view, cwd: resolve(agent.cwd) })
    } else if (agent.manifest) {
      line = manifestStateLine({ phase: agent.manifest.phase }) // missing / invalid：有既往好值 ⇒ 保守沿用
    } else {
      line = manifestReportLine({ ...view, cwd: resolve(agent.cwd) }) // 首观即失败 ⇒ 至少可见一次（KD-M1-26）
    }
  }
  return line ?? null
}

/**
 * 依赖大纲正文（会话头块里最贵的一项）——调用方拿它构好 `outline` 传进 `pushSessionHeadBlock`。
 * 空串 = 这一趟没有大纲：`tiny` 档不构、无记忆句柄不构、索引未就绪不构、空摘要（`(no indexed` 开头）
 * 不装——四种情况在块上是同一件事：大纲那两行不写。
 * 它要读索引与源文件，所以只在两个刷新点调（run 起点与压缩后），不每请求重算。
 * `none found:` 查过 `thincoder-core/tools/repomap.mjs` 的 `buildSummary`（只收 db ∥ cwd ∥ origin，不认
 * agent 也不装 tiny ∥ 空摘要两条门）与 `agent/setup.mjs` 的 `prepareRun`（同一段三行内联在意，无导出面）。
 */
export async function sessionOutlineOf(agent) {
  if (!agent?.cwd) return ""
  if (resolveWorkMode(agent?.config?.agent) === "tiny") return ""
  try {
    const { queryOverview } = await import("../doc-graph.mjs")
    const summary = await queryOverview(agent.cwd, { maxColdFiles: 2500, compact: true })
    return summary || ""
  } catch (err) {
    logEvent("session-head:outline-skip", { reason: err?.message ?? String(err) })
    return ""
  }
}

// 网页搜索面（`docs/core/design/CONTEXT-COMPACTION.md`「网页搜索面那一行」）：判据全取这一趟的活工具表与配置，
// 不读盘、不探网、不改任何工具的可用性。名称判据是启发式，行文因此是提示、不是门。
const MCP_SEARCH_NAME_RE = /search|web|reader|crawl/i
const MCP_SEARCH_PREFERRED_RE = /search/i

/** 判定某工具是否属于联网检索/抓页工具（内置 `websearch`/`fetch` ∥ 命中 `MCP_SEARCH_NAME_RE` 的 MCP 工具）。 */
export function isWebSearchTool(tool) {
  const name = typeof tool === "string" ? tool : tool?.name
  if (typeof name !== "string" || !name) return false
  if (name === "websearch" || name === "fetch") return true
  const hasMcp = typeof tool === "object" && typeof tool?._mcpName === "string" && tool._mcpName.trim() !== ""
  return hasMcp && MCP_SEARCH_NAME_RE.test(name)
}

/**
 * 从活工具表挑选推荐优先使用的联网搜索工具名（MCP 搜索工具优先于内置 `websearch`）：
 * ① 首个带 `_mcpName` 且名含 `/search/i` 的工具（如 `glm-websearch_web_search_prime`）；
 * ② 否则若挂有内置 `websearch`，返回 `"websearch"`；
 * ③ 否则首个命中 `MCP_SEARCH_NAME_RE` 的 MCP 工具；
 * ④ 都没有则返回 `null`（环境无可用联网检索工具）。
 */
export function preferredWebSearchTool(tools) {
  const list = Array.isArray(tools) ? tools : []
  let fallbackMcp = null
  let hasBuiltin = false
  for (const tool of list) {
    const name = tool?.name
    if (typeof name !== "string" || !name) continue
    if (name === "websearch") { hasBuiltin = true; continue }
    const hasMcp = typeof tool?._mcpName === "string" && tool._mcpName.trim() !== ""
    if (!hasMcp) continue
    if (MCP_SEARCH_PREFERRED_RE.test(name)) return name
    if (!fallbackMcp && MCP_SEARCH_NAME_RE.test(name)) fallbackMcp = name
  }
  if (hasBuiltin) return "websearch"
  return fallbackMcp
}

/**
 * `websearch` 后端的第二档（Tavily）：键的读法与 `tools/web.mjs` 的 `fetchTavily` 同一个（`resolveEnvRefs(config?.websearch?.apiKey)`，
 * 「未设 ∕ 空串 ⇒ 抛错」），而那里把这次读放在 `try` 之外、调用处也没有包 try——引用坏了，`websearch` 在走到
 * Tavily ∥ Bing 之前就抛。此时写 `tavily` ∥ `bing scrape` 是与运行期相反的断言，这一档因此单独成 `config-error`；
 * 缺失不是无痕，故留一条与 `session-head:outline-skip` 同形的日志。行本身照写、不向调用方抛错——注入失败不打断 run。
 * @param {object} config `agent.config`（读 `websearch.apiKey`）
 * @returns {string} `tavily` ∥ `bing scrape` ∥ `config-error`
 */
function websearchKeyFace(config) {
  let apiKey
  try {
    apiKey = resolveEnvRefs(config?.websearch?.apiKey)
  } catch (err) {
    logEvent("session-head:web-search-skip", { reason: err?.message ?? String(err) })
    return "config-error"
  }
  // 与 `fetchTavily` 的 `if (!apiKey) return null` 同一谓词：解析不出非空值 ⇒ 落到 Bing 抓取。
  return apiKey ? "tavily" : "bing scrape"
}

/**
 * 网页搜索面那一行（行构造器、单测入口；唯一副作用 = 坏键引用时经 `websearchKeyFace` 留一条
 * `session-head:web-search-skip` 痕；行形与判据 = `docs/core/design/CONTEXT-COMPACTION.md`「网页搜索面那一行」）：
 * `· Web search: MCP: <服务器名列表 | none matched by name (servers: …) | none> · websearch(<后端>) fetch(<后端>)`。
 * 三段都取这一趟的事实：MCP 段数活工具表里带 `_mcpName` 的搜索类工具（内置 `websearch` 名字命中 `/web/` 却不带
 * 该字段，只按名字判就把它报成一个 MCP 服务器；没有名字可写的条目不报）；两条内置腿先判在场（装配期按 `name`
 * 剔除之后仍报它就是与运行期相反的断言），再按各自的 `backend` 与 DeepSeek 资格取后端词。
 * MCP 段三态都写：工具名命中就问名字；挂着 MCP 工具而一条工具名都没命中，写
 * `none matched by name (servers: …)` 并列出服务器名（名字判据是启发式，这一态不能写成事实）；一个 MCP 工具都没有
 * 才写 `none`；工具不在写 `absent`。整行从不省略——省略只会被读成「不知道」。
 * @param {{tools?: object[], config?: object}} p `tools` = 本趟活工具表（`agent.tools`）；`config` = `agent.config`
 * @returns {string} 整行（以 `· Web search: ` 起首，不含换行）
 */
export function searchFaceLine({ tools, config } = {}) {
  const list = Array.isArray(tools) ? tools : []
  const seenServers = [] // 表里所有带名字的 MCP 服务器，按出现序
  const matchedServers = [] // 其中至少一条工具名命中名字判据的
  for (const tool of list) {
    const server = tool?._mcpName
    if (typeof server !== "string" || server.trim() === "") continue // 没有名字可写（内置工具不带这个字段）
    if (!seenServers.includes(server)) seenServers.push(server)
    if (typeof tool?.name !== "string" || !MCP_SEARCH_NAME_RE.test(tool.name)) continue
    if (!matchedServers.includes(server)) matchedServers.push(server)
  }
  // DeepSeek 资格一次求出、两条腿共用（判据本体 = `tools/web-deepseek.mjs` 的 `deepseekChannel`，逐条已 try ⇒ 永不抛）。
  const deepseek = deepseekChannel(config) !== null
  const legFace = (name, fallback) => {
    if (!list.some((tool) => tool?.name === name)) return "absent"
    if (backendMode(config, name) !== "local" && deepseek) return "deepseek"
    return fallback()
  }
  const mcp = matchedServers.length > 0
    ? matchedServers.join(", ")
    : seenServers.length > 0
      ? `none matched by name (servers: ${seenServers.join(", ")})`
      : "none"
  const websearch = legFace("websearch", () => websearchKeyFace(config))
  const fetch = legFace("fetch", () => "local")
  return `· Web search: MCP: ${mcp} · websearch(${websearch}) fetch(${fetch})`
}

const DOC_ROOT_HEAD_KEYS = ["requirements", "design", "standards", "batches"]

/**
 * 项目文档层根路径行（会话头块伴随 `· project state:` 的纯信息行，零额外 IO）：
 * 紧跟 `projectStateLine` 之后调用，直接读已由 `refreshManifest` 刷新的 `agent.manifest.docRoot`，
 * 仅列非空声明的 `requirements` ∥ `design` ∥ `standards` ∥ `batches`，缺项省略；全部为空返回 null。
 * @param {object} agent
 * @returns {string|null}
 */
export function docRootLine(agent) {
  const dr = agent?.manifest?.docRoot
  if (!dr || typeof dr !== "object") return null
  const parts = []
  for (const key of DOC_ROOT_HEAD_KEYS) {
    const val = dr[key]
    if (typeof val === "string" && val.trim()) parts.push(`${key}=${val.trim()}`)
    else if (Array.isArray(val)) {
      const items = val.map((v) => (typeof v === "string" ? v.trim() : "")).filter(Boolean)
      if (items.length) parts.push(`${key}=${items.join(", ")}`)
    }
  }
  return parts.length ? `· docRoot: ${parts.join(" · ")}` : null
}

/**
 * 会话头块的写入方单点（`CONTEXT-COMPACTION.md`「会话头块」）：现读八项拼成一段文本，
 * 交 `setSessionHead` 整段替换 `agent._sessionHead`（不进人读线、不进记录存储、不进会话存储）。
 * 项序固定，缺项整行不写、不补占位：
 *   ① 端名（`sessionEnd()`）· 工作模式（`resolveWorkMode`）· 槽（`agent._slot`；无绑定不写这一项）
 *   ② OS 与工作目录
 *   ③ 执行器身份（`shellVersionLine`——名字，探到版本时带版本；探测在本函数之外结算）
 *   ④ 网页搜索面（`searchFaceLine`——MCP 服务器名与两条内置腿的后端词；这一行从不缺）
 *   ⑤ 项目相位 ∥ 报明行（`projectStateLine`）
 *   ⑥ 项目依赖大纲（`outline`；空串 ⇒ 整段不写）
 * `outline` 必填、无默认：这一趟没有大纲就明确传空串，函数不替调用方补一个猜的值。
 * 每个 agent 各得一份（`prepareRun` 那一行不判 depth）：子代理的块没有大纲那两段，`outline` 传空串。
 * @param {object} agent 目标 agent（`agent.cwd` ∥ `agent._slot` ∥ `agent.manifest`）
 * @param {{outline: string}} opts `outline` = 本趟大纲正文（必填、无默认）
 * @returns {boolean} 恒为真（每次调用都整段重写；返回面留作调用方断言）
 */
export function pushSessionHeadBlock(agent, { outline } = {}) {
  if (typeof outline !== "string") {
    throw new Error(`pushSessionHeadBlock: \`outline\` is required (a string, no default) — pass "" when this run has no outline; got ${JSON.stringify(outline)}`)
  }
  const mode = resolveWorkMode(agent?.config?.agent)
  const slot = agent?._slot ?? null
  const platform = { win32: "Windows", darwin: "macOS", linux: "Linux" }[process.platform] ?? process.platform
  const lines = [`${SESSION_HEAD_PREFIX} ${sessionEnd()} · mode: ${mode}${slot === null ? "" : ` · slot: ${slot}`}`]
  lines.push(agent?.cwd ? `· OS: ${platform} · Working directory: ${agent.cwd}` : `· OS: ${platform}`)
  // 执行器身份：同步只读版本缓存（探测在 `prepareRun` 里、本函数之前已结算）。没探到就只有名字。
  lines.push(`· Shell: ${shellVersionLine(resolveShellIdentity(agent?.config?.shell ?? null))}`)
  // 网页搜索面：与 OS ∥ Shell 同属环境事实，紧接执行器身份——模型据此决定要不要去联网核实。
  lines.push(searchFaceLine({ tools: agent?.tools, config: agent?.config }))
  const projectState = projectStateLine(agent)
  if (projectState) lines.push(`· project state: ${projectState.slice(MANIFEST_LINE_PREFIX.length).replace(/\.?\]$/, "")}`)
  const docRoot = docRootLine(agent)
  if (docRoot) lines.push(docRoot)
  if (outline) lines.push("· project dependency outline:", `${OUTLINE_INJECT_PREFIX}\n${outline}`)
  setSessionHead(agent, `${lines.join("\n")}]`)
  return true
}

/**
 * R10 L1 peer reminder（MULTI-INSTANCE-COLLAB §2a.4 D-L1a）：depth-0、transient:true——与 `editor` 格同一注入纪律。
 * 有同伴（非 self > 0）才注入——无同伴零开销（peerInstances 惰性 mtime/TTL 缓存保证：命中零 exec）。任何
 * 感知失败静默跳过（注入绝不打断回合）。文案（设计逐字）："本目录另有 N 个活跃
 * thincoder（{end} pid={pid}…）——文件操作注意避让"。
 *
 * **async**（TUI 假死批 2026-09-18）：读面已异步化（探测 `execFile` promise）；装配点
 * `prepareRun` 本就 async ⇒ `await pushPeerReminder(agent)`——**注入时序与文案零变**
 * （env-state 后、time reminder 前）。
 */
export async function pushPeerReminder(agent) {
  let peers
  try {
    peers = (await peerInstances(agent.cwd)).filter((p) => !p.self)
  } catch {
    return // 感知失败降级——不注入
  }
  if (peers.length === 0) {
    // A 段：无同伴 ⇒ 清空 `peer` 格（旧值必须消失——上一次的同伴列表不是当前状态）。
    setInject(agent, "peer", null)
    return
  }
  const who = peers.map((p) => (p.end ? `${p.end} pid=${p.pid}` : `pid=${p.pid}`)).join("、")
  setInject(agent, "peer", `[System reminder: 本目录另有 ${peers.length} 个活跃 thincoder（${who}）——文件操作注意避让]`)
}

/**
 * 机器行专用注入单点（#113 VSC 侧并入——编辑器上下文等端侧采集内容）：`injections` =
 * 单条或数组，每条 `{ content }`。纪律与 CLI parity：只进 A 段 `editor` 格（进机器请求，
 * 不进人读记录）；**N 条并成一条**（条间换行）——写即覆盖，同文去重退场。
 * 本次一批零条 ⇒ **不调 `setInject`**（它对空 `content` 写 `null`，逐字照它实现就把这份上下文抹掉了）。
 * 非法条目静默跳过（注入绝不打断回合）。内容由**端装配**采集并传入（核内零端名——④ 段）。
 */
export function pushInjections(agent, injections) {
  const list = Array.isArray(injections) ? injections : (injections ? [injections] : [])
  const lines = list.filter((inj) => inj && typeof inj.content === "string").map((inj) => inj.content)
  if (lines.length === 0) return
  setInject(agent, "editor", lines.join("\n"))
}

/**
 * 粘贴图指引（#113 VSC 侧并入——贴图指引按端注入）：`images` = 绝对路径列表（端侧保存
 * 的粘贴图档）。把指引追加到**真实用户消息**尾部（content 保持字符串形态——不用旧
 * image_url parts 数组），模型经 `read_image` 查看（其多模态路径注入图像 part）。非多模态
 * 模型 ⇒ **抛错**（可见错误，绝不静默丢图）。depth>0 / 无图 / 消息缺失 ⇒ no-op。
 */
export function appendImagePointer(userMsg, images, providerModel, { depth } = {}) {
  if (depth !== 0 || !userMsg || !Array.isArray(images) || images.length === 0) return
  const spec = specForModel(providerModel)
  if (!spec.multimodal) {
    throw new Error("This model does not support pasted images. Switch to a vision-capable model (Kimi K3, Qwen, GLM, etc.) or attach the image as a file and let the model read it.")
  }
  userMsg.content += `\n\n[Attached images: ${images.join(" | ")}] — use the read_image tool to view them before answering.`
}
