/**
 * config.mjs — configuration loading and saving
 * Model-merge schema v2 (2026-09-10 MODEL-SELECTION; 2026-10-09 清除批：渠道单值模型退场):
 * providers[] carry NO channel default model (`providers[].model` retired — 渠道不是模型选择
 * 单位); the candidates list field models[] is gone — the available-model list is fetched from
 * the provider at runtime (`GET /models`, PROVIDER.md §16). config.defaultModel (top level,
 * "provider:model" composite) is the new-session starting point; activeProvider/activeModel
 * are gone from config (session slots keep their own double fields). Legacy fields migrate
 * on load (write-back failure never blocks startup).
 * Config file: ~/.thincoder/config.json
 * API key comes from providers[].apiKey only — environment variables are not a key source.
 */

import { existsSync, readFileSync } from "node:fs"
import { parseModelRef, resolveChannelModel, resolveProviderPlan, resolveRuntimeProvider, defaultModelReason } from "./model-ref.mjs"
// 老形态迁移核（M7 v2——纯函数零依赖——本文件超 500 行硬限拆分，VSC 同构文件）
import { migrateLegacyModelFields, resolveWorkMode, WORK_MODES } from "./config-migrate.mjs"
import { expandHome } from "./expand-home.mjs"
// stream 规则合并 = 装载期归一（B7 3a）：`.thincoder/rules/*.md` 文件规则并入 `agent.streamRules`。
// 2026-11-30 从 `agent/assemble.mjs` 移入本档——住在 `assembleAgent` 里时只有 CLI/桌面拿得到，
// VSC 端只能自己再合一遍（端差）。
// 2026-12-01：合并实体住**叶档** `./rules-file.mjs`，不经 `rules.mjs` —— 后者 import
// `agent/helpers.mjs`，而 `helpers` 再出口 `offload.mjs`（`configDir` 来自本档）⇒ 直连
// `rules.mjs` 会成环 `config → rules → helpers → offload → config`（实测 TDZ，5 个集成用例连带红）。
import { mergeFileRules } from "./rules-file.mjs"
// 核内单一读写面 + 预设表（§2.5 #129 / #131——拆档以容纳 500 行硬限）
import {
  PROVIDER_PRESETS, presetToEntry, configDir, configPath, _setConfigPathForTest, _resetConfigPathForTest,
  _configPath, writeConfigAtomic,
} from "./config-io.mjs"

export { parseModelRef, resolveChannelModel, resolveProviderPlan, resolveRuntimeProvider, defaultModelReason, migrateLegacyModelFields }
export { WORK_MODES, resolveWorkMode, resolveSessionWorkMode, setConfigWorkMode } from "./config-migrate.mjs"
export { PROVIDER_PRESETS, presetToEntry, configDir, configPath, _setConfigPathForTest, _resetConfigPathForTest }
// 核内单一写盘执行体（已迁 `config-io.mjs`）——本档 re-export 保持既有导入面（§2.5 #131）。
export { writeConfigAtomic }

function cfgPath() { return _configPath() }

// 配置默认值表本体已迁 `config-defaults.mjs`（CONTEXT-COMPACTION.md §6.16.9 —— C1：默认值数据 /
// 加载期归一逻辑 / 请求预算算式三件分家）；本档 re-export 保持既有导入面（34 档零改）。
import { DEFAULTS } from "./config-defaults.mjs"
export { DEFAULTS }

// Model capability table + spec lookup live in model-specs.mjs (2026-08-31
// extract — config.mjs had grown past the 300-line advisory). Re-exported here
// so the 23 existing importers keep their import paths.
import { specForModel, providerSpec, providerSpecResolution, specMatch, formatContextK, assistantEchoMessage, assistantTextMessage } from "./model-specs.mjs"
export { specForModel, providerSpec, providerSpecResolution, specMatch, formatContextK, assistantEchoMessage, assistantTextMessage }
// 有效思考模式的单点判定住 `think-off.mjs`（与 `thinkOffPath` 同档：off 形族与 off 路径本是一件事）。
// 转口给核内五个构造点调用方——`isThinkingRequest` 只有一个所有者，本档不复制判据。
import { isThinkingRequest } from "./think-off.mjs"
export { isThinkingRequest }
// 上下文解析链的取值校验单点（PROVIDER.md §6.15）：装载归一与读面共用一个谓词。
import { positiveInt, warnContextOnce } from "./model-context.mjs"
// 值告警的唯一出口（`CONFIG.md` §2.4）：stderr 不是终端时静默——装载期告警的读者是改文件的人，
// 被当子进程拉起时它只是调用方回执里的噪声。
import { warnConfig } from "./config-warn.mjs"


// 预算族（`outputReserve` ∥ `scaledOutputReserve` ∥ `usableWindow` ∥ `requestBudget` ∥ `policyBudget` ∥ `effectiveWindow` ∥
// `resolveCompactThreshold` ∥ `COMPACT_TOTAL_RATIO` ∥ 两个注入余量常量）居 `window-policy.mjs`——`CONTEXT-COMPACTION.md` §2.1 ∥
// §2.2 把「窗口事实」与「窗口策略」两件事分开，本档越 500 行硬限按设计给的候选线抽出；以下 re-export
// 保既有导入面（同 `model-specs.mjs` 拆分形态）。`resolveCompactThreshold` 在本档装载期自用（auto 档判定：显式值还是派生线），故先 import 再转口。
import { nonNegativeIntValue, positiveIntValue, resolveCompactThreshold, resolveContextCaps } from "./window-policy.mjs"
export {
  COMPACT_TOTAL_RATIO, OUTPUT_RESERVE_FLOOR_TOKENS, INJECT_HEADROOM_MAX_TOKENS, INJECT_HEADROOM_RATIO, effectiveWindow, outputReserve, scaledOutputReserve, usableWindow, requestBudget, policyBudget, resolveCompactThreshold,
} from "./window-policy.mjs"

/**
 * Bailian (阿里云百炼) host check — enable_thinking is a Bailian-only extension parameter;
 * sending it to other endpoints (kimi/glm/custom proxies) would pollute the request.
 */
export function isBailianHost(baseURL) {
  return typeof baseURL === "string"
    && (baseURL.includes("dashscope.aliyuncs.com") || baseURL.includes(".maas.aliyuncs.com"))
}

/**
 * Resolve the Bailian `enable_thinking` switch for qwen hybrid-thinking models (`docs/core/design/PROVIDER.md` §6.12).
 * qwen3.x on Bailian defaults to thinking ON, so an explicit off must send enable_thinking:false
 * or the server silently keeps thinking. Whitelist: model name starts with "qwen" (excluding the
 * non-thinking qwen3-coder line) AND the provider points at a Bailian host.
 *   modelParams.thinking === null → false (explicit off: /think off, panel off — NF1 convention)
 *   modelParams.reasoningEffort → true     (effort tier implies thinking on; rides with reasoning_effort)
 *   otherwise                  → undefined (field omitted — server default stays, no behavior change)
 * NOTE: spec carries no model field today — the name comes from provider.model (spec?.model is
 * a forward-compatible fallback). 非串 model（脏载 / 手工档）归一等价空串（未登记 ⇒ undefined）——
 * 本函数恒 total、不因类型脏载抛（#638 查表族同归一）。
 * `modelParams` = 本调用的模型语义参数（`chat()` 的 `opts.modelParams`；2026-12-03 批起模型参数
 * 不再是 provider 条目属性——provider 只回答「哪条渠道」，模型参数由调用方逐调用下发）。
 */
export function resolveEnableThinking(provider, spec, modelParams) {
  const raw = provider?.model ?? spec?.model ?? ""
  const model = (typeof raw === "string" ? raw : "").toLowerCase()
  if (!model.startsWith("qwen") || model.startsWith("qwen3-coder")) return undefined
  if (!isBailianHost(provider?.baseURL)) return undefined
  // 一致性分支（#1659）：effort 档位有值且非 "none" ⇒ effort 赢（thinking on）。
  // 百炼约束：enable_thinking:false 时 reasoning_effort 必须为 "none"，互斥即 400。
  // 压缩下行（context.mjs 的 compressIfNeeded）显式 thinking:null 但继承 effort（v3 同源裁定）——
  // 无此分支则发出 {enable_thinking:false, reasoning_effort:"medium"} ⇒ 400 ⇒ 压缩三连败。
  if (modelParams?.reasoningEffort && modelParams?.reasoningEffort !== "none") return true
  if (modelParams?.thinking === null) return false
  if (modelParams?.reasoningEffort) return true
  return undefined
}

// 加载期归一 / 清洗纯函数族已迁 `config-normalize.mjs`（§6.16.9 —— C1）——四个公共函数经本档
// re-export 保持既有导入面；其余六个（sanitizeProviderHeaders ∥ sanitizeConsultModels ∥
// isUsableProviderEntry ∥ providerDropReason ∥ 两枚一次性警告旗）只由 loadConfig 消费
// （`reloadProviders` 经 loadConfig 共用同一次判定，本档只转交，不另调）。
import {
  sanitizeConsultModels, warnConsultModelsFiltered, sanitizeSubagentModel, sanitizeSubagentModels,
  warnSubagentModelsFiltered, sanitizeProviderHeaders, normalizeProxy, normalizeTeamSection, isUsableProviderEntry, providerDropReason,
  normalizePlanningNextMoves,
} from "./config-normalize.mjs"
export { sanitizeSubagentModel, sanitizeSubagentModels, normalizeProxy, normalizeTeamSection, normalizePlanningNextMoves }

/**
 * 计数值配置键的装载期一次性告警（§1「保留窗与跨轮清理」∥ §2.2）：去重键 = 键名，一个进程内同一个键只响一条。
 * 报文点名键名、取值与该项的缺省语义——读的人要能据此改对文件，而不是只被告知「有一个值不对」。
 * 只报不管：清键由调用点做（那一处才知道该键的缺省语义落到哪个值上），本函数不碰配置对象。
 */
const warnedConfigCounts = new Set()
/** 档位上下文上限三键（`agent.contextCaps.*`）的装载期告警去重：一个进程内同一个键只响一条。 */
const warnedContextCaps = new Set()
/** 显式压缩线越上限（`agent.compactThreshold > policyBudget().limit`）的装载期告警去重：
 *  去重键 = `取值:上限`——换了档位或换了模型，新的组合该单独响一条。 */
const warnedThresholdOverLimit = new Set()
/** 显式压缩线高过输入上限：装载期回落 auto，并被告知为什么（`resolveCompactThreshold` 交回的
 *  `overLimit` 读数）。不报不管：键由调用点清出内存镜像。 */
function warnThresholdOverLimit(resolved, raw) {
  const key = `${resolved.overLimit.value}:${resolved.overLimit.limit}`
  if (warnedThresholdOverLimit.has(key)) return
  warnedThresholdOverLimit.add(key)
  warnConfig(`[config] agent.compactThreshold = ${JSON.stringify(raw)} is above the input limit ${resolved.overLimit.limit} for the current window — ignored: a line above it never triggers (requests hit the limit first); using the derived line ${resolved.value}`)
}
function warnConfigCountOnce(key, raw) {
  if (warnedConfigCounts.has(key)) return
  warnedConfigCounts.add(key)
  const semantics = key === "compactThreshold"
    ? "留空或 0 = 按当前窗口派生压缩线"
    : "留空或 0 = 全部轮次保留"
  warnConfig(`[config] agent.${key} must be a non-negative integer — got ${JSON.stringify(raw)} — ignored: ${semantics}`)
}

/**
 * 模型上下文声明（`config.modelContext`——2026-12-03 批从 `providers[].modelContext` 搬到设置层顶层）的装载期归一。
 * 键 = 模型 ID（末段归一等价——`qwen/ZHIPU/GLM-5.3` ≡ `glm-5.3`），值 = 正整数 K（`128` = 128K）。
 * 形状不符 ⇒ 整表丢弃 + 告警一次；逐键值非法（0 / 负 / 非数 / 非整 / 布尔 / **数字字符串**）⇒ 该键视为未声明 + 告警一条。
 * 数字字符串**不归一**：写面先 parse 再落盘，文件里的字符串是手改/笔误，静默转数会把「想写哪个单位」藏起来。
 * 读面（`manualContextK`）仍逐次防御——归一不产新键，只清内存镜像（磁盘原文零变）。
 */
function normalizeModelContext(raw) {
  if (raw === undefined) return {}
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    warnContextOnce("modelContext-shape",
      `[config] modelContext must be an object of model ID → positive integer K (e.g. 128 = 128K) — got ${JSON.stringify(raw)} — ignored`)
    return {}
  }
  const table = { ...raw }
  for (const [key, value] of Object.entries(table)) {
    if (positiveInt(value) !== null) continue
    warnContextOnce(`modelContext-invalid\0${key}`,
      `[config] modelContext["${key}"] must be a positive integer in K units (e.g. 128 = 128K) — got ${JSON.stringify(value)} — ignored, falling through to the list / model spec value`)
    delete table[key]
  }
  return table
}

/**
 * Find provider by name in providers[].
 * Throws if name is non-empty but not found — a typo in the caller-supplied name (e.g. `defaultModel`) silently falling to the first provider would use the wrong key on the wrong endpoint.
 * Returns the first provider when name is empty.
 */
export function findProvider(providers, name) {
  if (name) {
    const found = providers.find((p) => p.name === name)
    if (found) return found
    const available = providers.map((p) => p.name).join(", ") || "(empty)"
    throw new Error(`provider "${name}" not in providers list (available: ${available}); check for a typo in: ${configPath}`)
  }
  return providers[0] ?? { name: "default", baseURL: "" }
}

/**
 * Promote `agent.advisor` into the runtime view `config.advisor`（decoupled copy——`{ ...config.advisor,
 * ...config.agent.advisor }`）。单一规则：`loadConfig` 装载期与 `settings set` 写面共用（`SETTINGS-TOOL.md` §2.3）。
 * 只住运行面的会话级键（如 `advisor.guard`——`cmd-advisor.mjs` 只写 promoted）在合并中保留；
 * promoted 是副本而不自动跟随 nested，所以每个写点都得同步（`AGENT-PARAMS.md` §2 写面不变式）。
 */
export function promoteAgentViews(config) {
  const nested = config.agent?.advisor
  // 非对象段（手写 config.json 的畸形值）不展开——字符串 spread 会产出 0/1/2 垃圾键；
  // 读面本身对非法值「一律回退默认」（AGENT-PARAMS.md §2 / D-P3）
  config.advisor = { ...config.advisor, ...(nested !== null && typeof nested === "object" && !Array.isArray(nested) ? nested : {}) }
  return config
}

/**
 * 派生运行视图（CONFIG.md §2.3 · CONTEXT-COMPACTION.md §2.1「档位上限」）：运行时 provider 带会话档位与档位上限表。
 *
 * 磁盘原文不带 `mode`——`providers[]` 一条是一张渠道，不是一份会话，档位随会话槽而不是随渠道。写链
 * （`writeConfigAtomic`）只从磁盘 fresh raw 起算，派生键因此到不了盘上，`settings list` 里看到的值是运行面而不是用户原文。
 * 档位上限表与模型窗口声明不再落 provider（2026-12-03 批）：它们在设置层为 `config.agent.contextCaps` ∥ `config.modelContext`，
 * 由各读面经 `settings` 尾参取——provider 形状的对象上不得再有这两个键。
 *
 * 调用点（闭集，新开一条重建 provider 的路径必须同调，否则封顶回落 normal 档缺省表——那是 512，tiny 会话会少封一半）：
 * `loadConfig`（运行面 provider）· `createAgent`（直接建 agent 的调用方与用例）· `applySession`（槽 provider 的拷贝）·
 * `/config` 的 `reloadConfig` · `/model` 的 `selectModel`。`provider-admin.mjs` 那几条渠道管理流就地改键、不换对象，不在其列。
 */
export function bindProviderContextPolicy(provider, config) {
  if (!provider || typeof provider !== "object") return provider
  provider.mode = resolveWorkMode(config?.agent)
  return provider
}

/**
 * 丢弃记录一句一条（`docs/core/design/PROVIDER.md` §6.29「丢弃要看得见」）：`providers[18]: null`。
 * 只有盘上下标 + 原因闭集四值之一——**绝不带条目内容**：载体是数据层，会进日志 ∥ 报错 ∥ 调试输出，
 * 一条「有 apiKey 却缺 name」的条目若取 JSON，`sk-…` 就原样写进不需要它的地方。原因由
 * `providerDropReason`（`thincoder-core/config-normalize.mjs`）给出——与准入判据同源，同一条目不会
 * 在这里和装载分支各判出一种说法；下标让用户能找到要改的那一条。
 */
function providerDropLine(index, reason) {
  return `providers[${index}]: ${reason}`
}

/**
 * Load configuration.
 * No env-var overrides — config.json is the single source of truth
 * (API keys, baseURL, defaultModel all come from the file).
 * loadConfig 内联迁移核已迁 config-migrate.mjs（500 行硬限拆分——VSC 同构）——
 * migrateLegacyModelFields 纯函数 + 本文件 import/写回编排（折中 C 见其头注释）。
 */
export function loadConfig(cwd) {
  let config = {}
  const path = cfgPath()
  if (existsSync(path)) {
    try {
      config = JSON.parse(readFileSync(path, "utf8"))
    } catch (error) {
      throw new Error(`Config file is not valid JSON, check or delete it: ${path}\n  ${error.message}`, { cause: error })
    }
  }

  // ── 迁移（M7 v2）：检测老字段（models[] / active* / 垃圾值）→ 内存迁移态先行；写回失败绝不阻断（下次 load 重试——幂等）──
  if (migrateLegacyModelFields(config)) {
    try {
      const r = writeConfigAtomic(path, migrateLegacyModelFields) // 磁盘 fresh raw 同变换
      if (r.ok === false) console.warn(`[config] migration write-back skipped (${r.reason}) — memory state continues, retried on next load`)
    } catch (e) {
      console.warn(`[config] migration write-back failed — memory state continues, retried on next load: ${e.message}`)
    }
  }

  // 渠道条目准入过滤（`docs/core/design/PROVIDER.md` §6.29）：无名条目不进使用面——`name` 是渠道
  // 唯一句柄（findProvider ∥ parseModelRef ∥ 会话槽 ∥ 选择器全按 name 匹配），无名条目既不可寻址
  // 也不可被发送，留着只会让读它的地方失真：`/model` 的 `${p.name.padEnd(12)}` 直接抛
  // `Cannot read properties of undefined (reading 'padEnd')`，19 个正常渠道被 1 条空条目连累。
  // 过滤在整表别名 `merged.providersList = merged.providers` **之前**：别名之后没有第二个汇聚点，
  // 漏一处就留一条不可寻址的条目在运行面。判据单源 = `isUsableProviderEntry`（装载 ∥ 重读共用）。
  // 盘面处置 = 不重写被丢弃的那条（同节「零写盘」：它可能携用户已填的 apiKey ∥ baseURL）。
  // 丢弃记录只写盘上下标 + 原因闭集（条目内容不进载体——载体是数据层，会进日志与调试输出）。
  const droppedProviders = []
  const providers = Array.isArray(config.providers)
    ? config.providers.flatMap((p, index) => {
      if (isUsableProviderEntry(p)) return [sanitizeProviderHeaders({ ...p })]
      droppedProviders.push(providerDropLine(index, providerDropReason(p)))
      return []
    })
    : []

  const merged = {
    ...DEFAULTS,
    ...config,
    defaultModel: typeof config.defaultModel === "string" && config.defaultModel.trim() ? config.defaultModel : null,
    providers,
    agent: { ...DEFAULTS.agent, ...config.agent },
    memory: { ...DEFAULTS.memory, ...config.memory },
    embedding: { ...DEFAULTS.embedding, ...config.embedding },
    browser: { ...DEFAULTS.browser, ...config.browser },
    traces: { ...DEFAULTS.traces, ...config.traces },
    diagnostics: { ...DEFAULTS.diagnostics },
  }

  // 模型语义参数（temperature ∥ thinking ∥ reasoningEffort）归一（2026-12-03 批）：`config.modelParams`
  // 是设置层（不再是 provider 条目属性），缺键回落 `DEFAULTS.modelParams`（空对象 = 三键都不设）。
  // 这里只做合并——值域（温度钳制、effort 枚举）归发送点（`provider/core.mjs` 与四条 transport），
  // 装载期不重复一遍判据。非对象形（手改 config.json 的畸形值）不展开（字符串 spread 会产出垃圾键）。
  merged.modelParams = {
    ...DEFAULTS.modelParams,
    ...(config.modelParams && typeof config.modelParams === "object" && !Array.isArray(config.modelParams) ? config.modelParams : {}),
  }

  // 模型上下文声明（2026-12-03 批）：住**设置层顶层 `config.modelContext`**，不再是 provider 条目的属性
  // （用户裁定：「我他妈的自己部署的服务器我也不会写在provider上！」）。键 = 模型 ID，值 = 正整数 K。
  // 值只收正整数，非法（0 / 负 / 非数 / 非整 / 布尔 / 数字字符串）⇒ 该键视为未声明（落下一层）+ 装载期告警一次。
  // 数字字符串**不归一**（写面先 parse 再落盘，文件里的字符串是手改/笔误，静默转数会把「想写哪个单位」藏起来）。
  // 读面（`manualContextK`）仍逐次防御——归一不产新键，只清内存镜像（磁盘原文零变）。
  merged.modelContext = normalizeModelContext(config.modelContext)

  // Work mode is normalized from the raw input: a valid mode wins; legacy engineering is read
  // only when mode is absent. The old boolean remains a derived runtime view, never a second authority.
  merged.agent.mode = resolveWorkMode(config.agent)
  merged.agent.engineering = merged.agent.mode === "engineering"
  // 独立「Planning next moves」规划步配置归一：支持布尔 false 简写或局部字段覆写（未写字段继承 DEFAULTS）。
  // 规则单源 = `normalizePlanningNextMoves`（VSC `hydrateRun` 共用——端差修复 2026-11-30）。
  merged.agent.planningNextMoves = normalizePlanningNextMoves(config.agent?.planningNextMoves)

  // 丢弃要看得见（同节「丢弃要看得见 · 数据面载体」）：载体只在有丢弃时有值（无丢弃 ⇒ undefined，
  // 与 `[]` 同义）。一条一句挂数据层；出词归消费面——本批唯一消费方 = `/model` L1 列表首行
  // （`thincoder-cli/src/tui/provider-entries.mjs`），故不走 console。无条件写一次：载体是派生值，
  // 而 `merged` 先摊平了盘上原文（`...config`），条件赋值会把盘上手写的同名键原样放进数据层。
  merged.providersDropped = droppedProviders.length ? droppedProviders : undefined

  // 家目录展开（第 29 批）：config 路径字段单一规范化点——只读归一（磁盘原文保留）
  merged.memory.dbPath = expandHome(merged.memory.dbPath)
  merged.memory.projectDir = expandHome(merged.memory.projectDir)
  const team = merged.memory.team
  if (team && typeof team === "object" && !Array.isArray(team) && team.dir !== undefined) {
    merged.memory.team = { ...team, dir: expandHome(team.dir) }   // 无 dir 键不注入（零键面变化）
  }
  merged.shell = expandHome(merged.shell)

  // diagnostics（① 配置键，CONFIG.md §6.2 名录）：两键只认布尔值——非法 / 缺失回退默认（不 throw）
  const _diagRaw = config.diagnostics && typeof config.diagnostics === "object" && !Array.isArray(config.diagnostics) ? config.diagnostics : {}
  for (const key of ["heapWatch", "heapSnapshot"]) if (typeof _diagRaw[key] === "boolean") merged.diagnostics[key] = _diagRaw[key]

  // providers[].model 一律删除（2026-10-09 清除批——渠道单值模型退场：渠道不携模型，不落任何
  // 回退；模型身份唯二 = 顶层 defaultModel 复合串 ∥ 会话槽选定——PROVIDER.md §6.16 M3）。
  for (const p of merged.providers) {
    if (p.model !== undefined) delete p.model
  }

  // 旧键 `providers[].context`（渠道级 K 覆盖）已于 2026-11-29 退役（用户裁定）：它不是窗口解析链的一层，
  // 本档不再归一 ∥ 告警 ∥ 读取它。仍写在配置文件里的该键不参与任何计算——要声明窗口请用 `modelContext`。

  // 旧键 `providers[].modelContext`（渠道级模型窗口声明）已于 2026-12-03 退役（用户裁定）：模型窗口声明
  // 不属于渠道，已搬设置层顶层 `config.modelContext`。仍写在 provider 条目上的该键不再参与任何计算
  // （只停读、不归一、不剥键、不告警）；要声明窗口请写顶层 `config.modelContext`。

  // F-4 (IKCDMR) consultModels 软失败化——D-S1 范式（defaultModel 无效同族）：非法条目
  // 过滤不 throw（去 startup brick——无修复入口的硬崩消）；一次性启动警告内嵌修复指引
  // （引导清条目载体——保留 discoverability）；过滤记录挂 merged.agent.consultModelsFiltered
  // （数据层——consumer-ready——首帧 UI 消费点同 D-S1 promptProviderIfInvalid 属后续批）。
  // VSC loadAgentSettings 同规则（共享 config——双端锁步）。
  const cmClean = sanitizeConsultModels(merged.agent.consultModels, merged.providers.map((p) => p.name))
  warnConsultModelsFiltered(cmClean.dropped, path)
  merged.agent.consultModels = cmClean.keep
  if (cmClean.dropped.length) merged.agent.consultModelsFiltered = cmClean.dropped

  const smClean = sanitizeSubagentModel(merged.agent.subagentModel), smsClean = sanitizeSubagentModels(merged.agent.subagentModels) // #861（§6.7.1）：加载期清洗——非法形态不采纳 + 一次性警告（不 throw——同 F-4 范式）
  warnSubagentModelsFiltered([...smClean.dropped, ...smsClean.dropped], path)
  merged.agent.subagentModel = smClean.value
  merged.agent.subagentModels = smsClean.value

  // Backward compatibility: promote root-level config fields to agent sub-object
  if (config.verifyGuard !== undefined) {
    merged.agent.verifyGuard = config.verifyGuard
  }

  // Normalize baseURL trailing slash (prevents //chat/completions)
  for (const p of merged.providers) {
    if (p.baseURL) p.baseURL = p.baseURL.replace(/\/+$/, "")
  }

  // Normalize proxy: string → { uri, web:true }; object 补默认值；非法类型丢弃。
  // 保证 agent.config.proxy 永远是规范形态或 undefined
  merged.proxy = normalizeProxy(merged.proxy)

  // 团队登录段（B1 批——TEAM.md §2.1）：加载归一（形不符 ⇒ null——软失败不阻启动）；不入 DEFAULTS
  merged.team = normalizeTeamSection(merged.team)

  // Runtime provider = 统一解析（#841——resolveProviderPlan 单源：回退序 + 三态；PROVIDER.md §6.22）。
  // 不可运行（渠表空 ∥ 全表无 key）⇒ {} + providerInvalidReason（D-S1 处置不 throw——make-agent 打
  // _providerInvalid 标记 → TUI 首帧弹选择 / headless 报可读错误；同 2026-09-02 Q1 语义——不复用
  // findProvider throw 契约——findProvider 保留给 advisor/run.mjs 等直接调用方）。
  const plan = resolveProviderPlan({ providers: merged.providers, defaultModel: merged.defaultModel })
  merged.provider = plan.provider
  merged.providerState = plan.state // ok ∥ fallback ∥ invalid（三值闭集——KD-841-3 config 级）
  merged.providerStateReason = plan.reason // state≠ok 时非空（语义源；消费者按 state 出词——禁串嗅探）
  // providerInvalidReason 语义不变（provider 不完整时非空——装配校验 validateProvider 消费面照旧）
  merged.providerInvalidReason = merged.provider.name
    ? null
    : plan.reason ?? defaultModelReason(merged.providers, merged.defaultModel)

  // Compaction threshold 三档落值（CONTEXT-COMPACTION.md §2.2）：过同一个取值域谓词与同一个解析函数——
  // 「显式」= 有限正数。正数 ⇒ 原样落 `compactThreshold`；0 ∥ 缺省 ∥ 手改的非法值 ⇒ auto 支，
  // 键清出内存镜像（`delete`，与下面 `keepToolTurns` 同一做法），派生值不落任何字段、也不落盘。
  // 非法值（负数 ∥ 小数 ∥ 非数字）与 0 在内存镜像里同形（键不存 + `auto: true`），另告警一条点名键与取值：
  // 磁盘上的 0 是用户的选择，磁盘上的 -1 是笔误，两者取值相同但只有后者该被说出来。
  const rawThreshold = config.agent?.compactThreshold
  const thresholdValue = nonNegativeIntValue(rawThreshold)
  // ⑥ 越界判据按**会话档位**取上限：此刻 `merged.provider` 还没绑派生视图（`bindProviderContextPolicy` 在函数尾），
  // 直接传档位与设置层（上限表 ∥ 模型窗口声明）——否则回落到 normal 缺省，tiny 档的越界值会静默放行（那正是这道门要接住的一格）。
  const thresholdScope = { ...merged.provider, mode: resolveWorkMode(merged.agent) }
  const thresholdResolved = resolveCompactThreshold(thresholdValue, thresholdScope, merged)
  if (thresholdResolved.overLimit) warnThresholdOverLimit(thresholdResolved, thresholdValue)
  if (thresholdResolved.auto) delete merged.agent.compactThreshold
  else merged.agent.compactThreshold = thresholdResolved.value
  // 派生线**不落字段**：显示面与判定面各自在读数上现算（`resolveCompactThreshold` / `policyBudget`）。
  // 曾经缓存成 `compactThresholdResolved`，档位一换就停在旧档那条线上——`/config` 与状态行报两个数。
  merged.agent.compactThresholdAuto = thresholdResolved.auto
  if (rawThreshold != null && rawThreshold !== "" && thresholdValue === null) warnConfigCountOnce("compactThreshold", rawThreshold)

  // 档位上下文上限（CONTEXT-COMPACTION.md §2.1，2026-11-28 用户裁决）：三键只认正整数 K。
  // 数字串（"256"）归一为数字——与 `config.modelContext` 的 K 值同口径，是手改文件的容错而不是写面；其余值（0 / 负数 / 小数 / 布尔 / 对象）清出内存镜像、回落 DEFAULTS 的同键，并告警一条点名键与取值。
  // 空串与缺键同义（未配置），不告警。
  const rawCaps = config.agent?.contextCaps
  const rawCapsTable = rawCaps && typeof rawCaps === "object" && ! Array.isArray(rawCaps) ? rawCaps : null
  for (const mode of WORK_MODES) {
    if (!rawCapsTable || !Object.hasOwn(rawCapsTable, mode)) continue
    const raw = rawCapsTable[mode]
    if (raw == null || raw === "") continue
    const k = positiveIntValue(raw)   // 数字或十进制整数文本；装载期与读面同一份谓词
    if (k !== null) continue
    if (!warnedContextCaps.has(mode)) {
      warnedContextCaps.add(mode)
      warnConfig(`[config] agent.contextCaps.${mode} must be a positive integer in K (e.g. 256 = 256K) — got ${JSON.stringify(raw)} — ignored, using ${DEFAULTS.agent.contextCaps[mode]}K`)
    }
  }
  // 归一一次：合法值（数字或十进制整数文本）写成数字进内存镜像，非法键清掉、回落该档缺省。
  merged.agent.contextCaps = resolveContextCaps(config)

  // 保留窗宽（CONTEXT-COMPACTION.md §1「保留窗与跨轮清理」）：合法值归一成数字写回内存镜像，一个字节不动磁盘；
  // 空值（缺省 ∥ `null` ∥ 空串）= 全部轮次保留，键不进镜像；非法值（负数 ∥ 小数 ∥ 非数字）清出镜像并按缺省
  // 语义取值（0 = 全部保留），同一条一次性告警。进程不因手改文件的笔误被挡在门外。
  const rawKeep = config.agent?.keepToolTurns
  if (rawKeep == null || rawKeep === "") {
    delete merged.agent.keepToolTurns
  } else {
    const keep = nonNegativeIntValue(rawKeep)
    if (keep === null) {
      delete merged.agent.keepToolTurns
      warnConfigCountOnce("keepToolTurns", rawKeep)
    } else {
      merged.agent.keepToolTurns = keep
    }
  }

  // Write back to merged for convenient access by upper layers
  // fetch 超时可配置（2026-09-01：agent.fetchTimeoutMs——provider/core.mjs effectiveFetchTimeoutMs 消费）
  merged.provider.fetchTimeoutMs = Number.isFinite(merged.agent?.fetchTimeoutMs) && merged.agent.fetchTimeoutMs > 0
    ? merged.agent.fetchTimeoutMs : undefined
  // body 阶段空闲超时同形提升（TIMEOUT-DIGEST.md §1.1 —— provider/core.mjs effectiveBodyIdleMs 消费）：
  // 非法 ∥ 缺省 ⇒ undefined ⇒ 回退 DEFAULT_BODY_IDLE_MS（不静默禁用保护）
  merged.provider.bodyIdleTimeoutMs = Number.isFinite(merged.agent?.bodyIdleTimeoutMs) && merged.agent.bodyIdleTimeoutMs > 0
    ? merged.agent.bodyIdleTimeoutMs : undefined
  merged.providersList = merged.providers
  // stream 规则装配合并（B7 3a）：`.thincoder/rules/*.md` 文件规则置前、config 规则按 `pattern` 去重。
  // 只在给了 `cwd` 时合——没给 `cwd` 的调用面（设置面板、重读、测试）不碰文件系统，
  // `agent.streamRules` 保持盘上数组原样。
  if (typeof cwd === "string" && cwd) merged.agent.streamRules = mergeFileRules(merged.agent?.streamRules, cwd)
  promoteAgentViews(merged)  // agent.advisor → advisor promote for consistent access (decoupled copy)
  // 运行时 provider 的派生视图（档位 + 档位上限表）：新建会话起点那份与 `merged.provider` 是同一个渠道对象，绑一次即可。
  bindProviderContextPolicy(merged.provider, merged)

  return merged
}

// 运行中重读盘上渠道表本体居 `config-reload.mjs`（`docs/core/design/PROVIDER.md` §6.30）——本档已过
// 500 行后按设计指的候选线抽出，以下 re-export 保持既有导入面（同 config-io.mjs 拆分形态）。
export { reloadProviders } from "./config-reload.mjs"

/**
 * MCP.md §5 D-3 (2026-09-01): re-read config.json and replace ONLY the agent's mcp section
 * — the agent 代配 closed loop (agent edits config.json with its edit tool, /mcp picks it
 * up). Never touches other config sections (providers/defaultModel stay as loaded).
 *
 * Malformed disk config → memory state kept, { ok:false, error } returned (the /mcp menu
 * shows "⚠ disk config unreadable"). Never throws.
 *
 * 对账 (reconciliation, MCP.md §5 D-3 / T23): returns which disk servers CHANGED
 * (fingerprint differs) or are DELETED from disk while still connected — fingerprint =
 * endpoint + token + headers/env key order. Existing connections are NOT torn down (an
 * in-use server must not be dropped): a deleted-but-connected server KEEPS its memory
 * entry (appended after the disk list) so the /mcp list can still show the row with the
 * "⚠ disk changed" mark. A server that is merely NEW on disk is not drift. persistRaw
 * write + reload is idempotent (fingerprints equal → no drift mark).
 *
 * @param path optional config path override (tests inject a tmp file; default configPath)
 */
export function reloadMcpFromDisk(agent, path) {
  const memoryServers = Array.isArray(agent.config?.mcp?.servers) ? agent.config.mcp.servers : []
  const fileExists = existsSync(path ?? configPath)
  const diskMcp = readMcpSection(path)
  if (!diskMcp.ok) return { ok: false, error: diskMcp.error, changedNames: [] }
  // Missing/deleted config file → keep whichever mcp servers the session had (never
  // silently drop user servers because the file vanished — same memory-keeps policy
  // as the malformed-disk fallback).
  let diskServers = diskMcp.servers
  if (diskServers.length === 0 && !fileExists) diskServers = memoryServers
  // Drift vs the RAW disk list: fingerprint-changed or deleted-from-disk (T23 ⚠ 标记依据)
  const diskNames = new Set(diskServers.filter((s) => s?.name).map((s) => s.name))
  const changedNames = diffMcpServers(memoryServers, diskServers)
  // Connected servers deleted from disk stay in the list (memory copy) — T23: the row
  // must remain visible (marked ⚠) and its live connection untouched. They are already
  // in changedNames (absent from disk), and stay flagged on every reload until the user
  // reconnects (re-persists them) or removes them — real drift, honestly reported.
  const connectedNames = new Set((agent.tools ?? []).filter((t) => t?._mcpName).map((t) => t._mcpName))
  const keptConnected = memoryServers.filter((s) => s?.name && connectedNames.has(s.name) && !diskNames.has(s.name))
  const finalServers = [...diskServers, ...keptConnected]
  agent.config ??= {}
  agent.config.mcp = { ...agent.config.mcp, servers: finalServers }
  return { ok: true, servers: finalServers, changedNames }
}

/** Disk read behind reloadMcpFromDisk — bounded, never throws. */
function readMcpSection(path = configPath) {
  try {
    if (!existsSync(path)) return { ok: true, servers: [] }
    const raw = JSON.parse(readFileSync(path, "utf8"))
    const servers = raw?.mcp?.servers
    // 非数组 = 畸形磁盘配置（2.3 代码正确性批）——ok:false 走调用方既有畸形回退（reloadMcpFromDisk 早退）
    if (servers !== undefined && !Array.isArray(servers)) return { ok: false, error: "mcp.servers must be an array" }
    return { ok: true, servers: Array.isArray(servers) ? servers : [] }
  } catch (error) {
    return { ok: false, error: error?.message ?? String(error) }
  }
}

/** Fingerprint = endpoint + token + headers/env entries in key order (JSON.stringify
 *  of a normalized subset — key order included, matching connectMcpServer's
 *  configFingerprint semantics: any change the connect layer would see counts).
 *  Drift = CHANGED (fingerprint differs) or DELETED (missing from disk) — a server
 *  that is new on disk is not drift (no live connection to protect). */
function diffMcpServers(memoryServers, diskServers) {
  const memFp = new Map(memoryServers.filter((s) => s?.name).map((s) => [s.name, mcpFingerprint(s)]))
  const diskFp = new Map(diskServers.filter((s) => s?.name).map((s) => [s.name, mcpFingerprint(s)]))
  const changed = []
  for (const [name, fp] of diskFp) if (memFp.has(name) && memFp.get(name) !== fp) changed.push(name)
  for (const name of memFp.keys()) if (!diskFp.has(name)) changed.push(name)
  return changed
}

function mcpFingerprint(s) {
  return JSON.stringify([
    s.wsUrl ?? s.url ?? s.command ?? null,
    s.args ?? null,
    s.token ?? null,
    s.headers ?? null,
    s.env ?? null,
  ])
}
