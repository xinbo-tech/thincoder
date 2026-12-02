/**
 * agent/planning-graph-guardrail.mjs — 规划步的**图谱护栏面**（2026-12-03 批，台账 #135 拆出）。
 *
 * 职责 = 谁算图谱种子、被动待发位怎么置、未读清单怎么收敛与注入。它只做本地快速查询
 * （`getMissingReadingPack` 自称 ~5–15ms，永不抛异常），从不阻断主循环。
 * 公开面由 `agent/planning-step.mjs` 原样再导出。拆分是行为不变的搬运。
 */
import { isAbsolute, join, relative, resolve } from "node:path"

import { pushInject } from "../context.mjs"
// 未读包的行渲染器单源（`read` 侧的图谱头与这里的注入共用一个实现）。`doc-graph/format.mjs` 是纯函数档，
// 静态闭包不达 `node:sqlite`，故可以静态引。
import { graphMissingRows } from "../doc-graph/format.mjs"

// 文档档判据（2026-12-03 修，台账 #135）：原判据只认含 `docs/` 段的 `.md` 或 AGENTS/CLAUDE/README.md，
// 于是**文档根声明在 `docs/` 之外**的仓里，真需求/设计档被判成非文档 —— 实测 `v2-vibe-coding` 的文档根在
// `domains/…`：读 `domains/timecharter/BS-TC.md`（层标识 `[requirements]`）种子为空、通道不触发。
// 改按**扩展名**判，与 `tools/process-doc-mark.mjs` 的 `LAYERED_EXT`（层标识给不给标签用的就是这一条）同集。
// 属辖与属层交给图谱自己的声明判，不由这里的路径启发判。
// 残差（不静默）：`changelog.md` 一类仍会算「读过的文档」（`fullReadFiles` / `hasReadDocs` 按扩展名记 ——
// 那两处喂理解闸门，不是图谱种子）。图谱**种子**的层标识闸在**消费点**：注入侧与规划步 Turn>0 路径各过
// 一次 `filterSeedsByLayer`；采集点（同步的 `noteReadFootprint`）取不到 `docLayerName`，故闸不在那里。
export const DOC_FILE_RE = /\.(md|mdx|markdown)$/i
export const CODE_FILE_RE = /\.(?:mjs|cjs|js|jsx|ts|tsx|py|rs|go|java|kt|cs|c|h|cc|cpp|hpp|vue|svelte|sh|ps1)\b/i
const MAX_GRAPH_REMIND_PER_PATH = 2
export const MAX_GRAPH_SEED_FILES = 40
export const GRAPH_PASSIVE_SEARCH_TOOLS = new Set(["grep", "glob", "ls", "code_search"])
const RESULT_CODE_PATH_RE = /^(.+?\.(?:mjs|cjs|js|jsx|ts|tsx|py|rs|go|java|kt|cs|c|h|cc|cpp|hpp|vue|svelte|sh|ps1))(?::\d+|\s|$)/i

/** 只有默认整档 read 才能解除未读状态；任何显式窗口参数都只是片段证据。 */
function isFullFileReadArgs(args) {
  return args?.offset === undefined && args?.limit === undefined
}

export function normalizeRelPath(rawPath, cwd) {
  const s = String(rawPath ?? "").trim()
  if (!s) return ""
  const rel = (cwd && isAbsolute(s)) ? relative(cwd, s) : s
  return rel.replace(/\\/g, "/").replace(/^\.\//, "").toLowerCase()
}

export function resultCodePaths(name, args, resultText) {
  const paths = []
  for (let line of String(resultText ?? "").split("\n")) {
    if (name === "ls") {
      if (!/^\s*-\s{2}/.test(line)) continue
      line = line.replace(/^\s*-\s{2}/, "")
    } else {
      line = line.replace(/^\s*(?:\[[^\]]+\]\s*)*/, "")
    }
    const match = RESULT_CODE_PATH_RE.exec(line)
    if (!match) continue
    let raw = match[1].trim()
    if ((name === "glob" || name === "ls") && !isAbsolute(raw)) raw = join(String(args?.path ?? "."), raw)
    paths.push(raw)
  }
  return paths
}

function hasSessionFullRead(sessionFullReadFiles, normPath, rawPath, cwd) {
  if (!(sessionFullReadFiles instanceof Set) || sessionFullReadFiles.size === 0) return false
  if (sessionFullReadFiles.has(normPath)) return true
  const normRaw = normalizeRelPath(rawPath, cwd)
  for (const item of sessionFullReadFiles) {
    if (normalizeRelPath(item, cwd) === normRaw) return true
  }
  return false
}

/**
 * `read` 成功返回后的图谱足迹（2026-12-03 批，台账 #135，需求 F5② 与验收 11）。
 *
 * `read` 与 grep / glob / ls / code_search **同权**进入种子采集与被动待发位 ——「读档之后、下一次模型执行前」
 * 就带出该档的未读关联面，不必等规划步的触发节拍。两类档的未读关联面不同：源码档给所属需求/设计与 1 跳上游
 * 与同级兄弟，文档档给配套需求/设计档与该档点名的实现源码。
 * 两处与旧行为不同，都是有意的：① 文档档也进种子（旧行为只收源码档，于是读一份设计档什么也带不出）；
 * ② 源码档不再受旧的 `touchedCodeFiles.size < 3` 窗口节流，改与搜索路径共用 `MAX_GRAPH_SEED_FILES` 整体上限。
 * 整档读与窗口读一律触发（窗口读正是需求 §1 所指的「碎片读码」）；该档是否计入已读仍只由整档判据管。
 * 防滚雪球 BFS 不变：护栏自己建议顺带补读的路径（`guardSuggestedPaths`）仍不反向触发。
 *
 * @returns `{ usedFullCodeRead, usedKeyholeRead }` —— 供调用方更新读码方式纠偏计数。
 */
export function noteReadFootprint(state, rawPath, parsed, { cwd = null, sessionFullReadFiles = null } = {}) {
  const out = { usedFullCodeRead: false, usedKeyholeRead: false }
  const normPath = normalizeRelPath(rawPath, cwd)
  const isDoc = DOC_FILE_RE.test(rawPath)
  const isCode = CODE_FILE_RE.test(rawPath)
  if (isDoc && isFullFileReadArgs(parsed)) {
    state.hasReadDocs = true
    state.fullReadFiles.add(normPath)
  }
  if (isCode) {
    const alreadyFull = state.fullReadFiles.has(normPath) || hasSessionFullRead(sessionFullReadFiles, normPath, rawPath, cwd)
    if (isFullFileReadArgs(parsed) || alreadyFull) {
      state.fullReadFiles.add(normPath)
      state.hasReadCode = true
      out.usedFullCodeRead = true
    } else {
      out.usedKeyholeRead = true
    }
  }
  if (normPath && (isDoc || isCode) && !state.guardSuggestedPaths.has(normPath)
    && (state.touchedCodeFiles.has(normPath) || state.touchedCodeFiles.size < MAX_GRAPH_SEED_FILES)) {
    const isNew = !state.touchedCodeFiles.has(normPath)
    state.touchedCodeFiles.add(normPath)
    if (isNew) state.graphPassivePending = true
  }
  return out
}

export function graphRawSignature(rawMissing) {
  if (!rawMissing) return ""
  return ["missingDocs", "missingTargets", "missingCallers", "missingSiblings"]
    .flatMap((key) => (rawMissing[key] ?? []).map((item) => `${key}:${item?.path ?? ""}`))
    .sort().join("\n")
}

export function mergedGraphFullRead(agent, state) {
  return new Set([
    ...(state?.fullReadFiles instanceof Set ? state.fullReadFiles : []),
    ...(agent?._graphFullReadFiles instanceof Set ? agent._graphFullReadFiles : []),
  ])
}

export function filterGraphMissing(agent, state, rawMissing, { suppressSiblings = false } = {}) {
  if (!rawMissing) return null
  if (!(state.guardSuggestedPaths instanceof Set)) state.guardSuggestedPaths = new Set()
  if (!(state.graphRemindedCounts instanceof Map)) state.graphRemindedCounts = new Map()
  for (const item of [...(rawMissing.missingCallers ?? []), ...(rawMissing.missingSiblings ?? [])]) {
    const key = normalizeRelPath(item?.path, agent.cwd)
    if (key) state.guardSuggestedPaths.add(key)
  }
  const filterCapped = (arr = []) => arr.filter((item) => {
    const key = normalizeRelPath(item?.path, agent.cwd)
    return key && (state.graphRemindedCounts.get(key) ?? 0) < MAX_GRAPH_REMIND_PER_PATH
  })
  const filtered = {
    missingDocs: filterCapped(rawMissing.missingDocs),
    missingTargets: filterCapped(rawMissing.missingTargets),
    missingCallers: filterCapped(rawMissing.missingCallers),
    missingSiblings: suppressSiblings ? [] : filterCapped(rawMissing.missingSiblings),
  }
  const all = [...filtered.missingDocs, ...filtered.missingTargets, ...filtered.missingCallers, ...filtered.missingSiblings]
  if (all.length === 0) return null
  for (const item of all) {
    const key = normalizeRelPath(item.path, agent.cwd)
    state.graphRemindedCounts.set(key, (state.graphRemindedCounts.get(key) ?? 0) + 1)
  }
  return filtered
}

/**
 * Q4（2026-12-03 用户裁定）：种子里的**文档档**只认文档根声明内的档 —— 判据用层标识
 * （`tools/process-doc-mark.mjs` 的 `docLayerName`，与 `read` 输出那行层标识同源），不用路径启发。
 * `changelog.md` 一类落 `unlayered` ⇒ 不进种子，也不带出注入。
 *
 * 为什么落在这里、不落进同步的 `noteReadFootprint`：`docLayerName` 的静态闭包经 `declaration.mjs`
 * → `memory/file-walk.mjs` 达 `memory/schema.mjs`（`node:sqlite`），静态引它会破 W8 契约②
 * （`agent/planning-step.mjs` 的静态闭包零命中 `node:sqlite`）。所以按既有纪律走**动态** `import`，
 * 落在本来就异步、本来就在动态取图谱的这一步。取不到判据时原样返回种子（不因判不了而丢）。
 * 两个消费点都用它：注入侧（`injectPassiveGraphReadingPack`）与规划步的 Turn>0 路径（`runPlanningStep`）。
 */
export async function filterSeedsByLayer(seedTargets, cwd) {
  const docs = seedTargets.filter((p) => DOC_FILE_RE.test(String(p)))
  if (docs.length === 0) return seedTargets
  try {
    const { docLayerName } = await import("../tools/process-doc-mark.mjs")
    const drop = new Set()
    for (const p of docs) {
      const abs = isAbsolute(String(p)) ? String(p) : resolve(String(cwd ?? "."), String(p))
      if (docLayerName(abs) === "unlayered") drop.add(p)
    }
    return drop.size === 0 ? seedTargets : seedTargets.filter((p) => !drop.has(p))
  } catch {
    return seedTargets
  }
}

/**
 * 搜索工具或 `read` 返回后、下一次模型执行前确定性补出未读清单。
 * 不经过规划模型，不阻断工具结果；相同原始清单只注入一次，图失败保持原工具链路可用。
 */
export async function injectPassiveGraphReadingPack(agent, state) {
  if (!agent?.cwd || state?.graphPassivePending !== true) return null
  state.graphPassivePending = false
  const pinnedPack = Array.isArray(agent._graphReadingPack) ? agent._graphReadingPack : []
  const seedTargets = [
    ...(state.primaryTargetFiles instanceof Set ? state.primaryTargetFiles : []),
    ...(state.touchedCodeFiles instanceof Set ? state.touchedCodeFiles : []),
  ]
  if (seedTargets.length === 0 && pinnedPack.length === 0) return null
  const seedsAfterLayer = await filterSeedsByLayer(seedTargets, agent.cwd)
  // Q4：被判为 unlayered 的文档档不进种子 —— 也从**已记录的**种子里摘掉，否则这个集合与裁定不符
  // （同步的 `noteReadFootprint` 取不到 `docLayerName`，判据只能落在这里）。`primaryTargetFiles` 是
  // 点名目标，不在这一步动它。
  if (state.touchedCodeFiles instanceof Set) {
    const kept = new Set(seedsAfterLayer)
    for (const p of [...state.touchedCodeFiles]) if (!kept.has(p)) state.touchedCodeFiles.delete(p)
  }
  try {
    const { getMissingReadingPack } = await import("../doc-graph.mjs")
    const rawMissing = await getMissingReadingPack(agent.cwd, {
      targetFiles: seedsAfterLayer,
      fullReadFiles: mergedGraphFullRead(agent, state),
      pinnedPack,
    })
    const signature = graphRawSignature(rawMissing)
    if (!signature || signature === state.graphLastPassiveSignature) {
      state.graphLastPassiveSignature = signature
      return null
    }
    state.graphLastPassiveSignature = signature
    const filtered = filterGraphMissing(agent, state, rawMissing, {
      suppressSiblings: Boolean(state.mutatedCodeFiles),
    })
    const rows = graphMissingRows(filtered)
    if (rows.length === 0) return null
    const content = `[System reminder: 图谱被动上下文（搜索或读档后、后续修改前）：以下高关联文件尚未整档 read。先用 read 默认整档读取，再修改；图谱注记不等于已读全文。\n${rows.join("\n")}]`
    pushInject(agent, { role: "user", content })
    return content
  } catch {
    return null
  }
}
