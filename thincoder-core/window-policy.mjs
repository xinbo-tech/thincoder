/**
 * window-policy.mjs — 窗口策略面（有效窗口 ∥ 两个预算出口 ∥ 压缩线派生）。
 *
 * 迁出：`config.mjs` 的预算族（`outputReserve` ∥ `usableWindow` ∥ `requestBudget` ∥
 * `resolveCompactThreshold`）整族迁入本档；`config.mjs` 经 `export … from` 转口保既有导入面（先例 =
 * `model-specs.mjs` 自 `config.mjs` 抽出的同形）。
 * 新增：`effectiveWindow` ∥ `policyBudget`——窗口只有一个事实来源（`providerSpec`
 * 的五级链，`PROVIDER.md` §6.15），策略出口只有 `effectiveWindow` 一个（`CONTEXT-COMPACTION.md` §2.1 / §2.2）。
 *
 * 为什么要单出一层：策略值只在读数上现算，**不落在 provider ∥ config 对象上**——派生字段会被落盘 ∥
 * 跨会话带走，改了配置要等下一次装配才生效，而它必须在下一处读数上就生效。
 *
 * 派生链（§2.2）：`window` 是唯一输入。`limit = window − reserve`；
 * `threshold = max(COMPACT_FLOOR_TOKENS, floor(COMPACT_RATIO × window))`（`compactLineOf`，两处共用）；
 * `reserve` 封在 `window − threshold` 以下（见 `budgetOf`）⇒ `limit ≥ threshold` 由构造保证。
 * 压缩线不从 `limit` 反推、不取 min ⇒ 派生单调；比例臂主导的段上 `limit` 对窗口的斜率恒为 1。
 * 系统不另设被百分比约束的固定上限——要更紧的线由用户配 `agent.compactThreshold` 的显式正数，
 * 该值直接生效、不参与派生。
 * `budgetOf` 不再产出「矛盾预算」，`contradiction` 座位已退役（§2.4 随之取消）。
 * 已知边界：窗口 ≤ `COMPACT_FLOOR_TOKENS` 时压缩线落在窗口之外，自动压缩不成立，只能靠守卫报错。
 *
 * 档位不是入参（§2.1 ∥ §2.3）：tiny ∥ normal ∥ engineering 三档的有效窗口同值，档位只影响提示词、工具面与
 * 注入开关。一个不影响任何输出的入参比一条缺省值更坏——它让每个调用点以为档位还在参与预算。
 *
 * 依赖面 = `model-specs.mjs`（`providerSpec` ∥ `providerSpecResolution`）——**零 import 环**（本档不 import
 * `config.mjs`，只被它转口）。
 */
import { providerSpec, providerSpecResolution } from "./model-specs.mjs"
import { listedOutputTokens, warnContextOnce } from "./model-context.mjs"

/** 压缩线占窗口的比例（`CONTEXT-COMPACTION.md` §2.2）：`threshold = max(COMPACT_FLOOR_TOKENS, floor(COMPACT_RATIO × window))`。
 *  它是压缩线本身，不是 `min()` 的一支——`limit` 只由派生链同行供出，不回头收缩这条线。 */

export const COMPACT_RATIO = 0.6

/** 压缩线的绝对下限（`CONTEXT-COMPACTION.md` §2.2）：小窗口上 `0.6 × window` 用不完可用的输入，于是按这个数压。
 *  128,000 窗口上 `0.6 × 128,000 = 76,800`，而 `limit = 96,000`——比例臂先到，用户裁定改用满输入再压，
 *  于是取两者较大者。这条线**可以等于 `limit`**（128K 就是这样）：那时注入没留余量，注入一来就顶线，
 *  守卫与压缩在同一处接手，代价是每轮都可能触发一次压缩。大窗口上比例臂远大于这个数，由比例接管。 */
export const COMPACT_FLOOR_TOKENS = 96000

/** 注入余量的绝对封顶（`CONTEXT-COMPACTION.md` §2.2）· `existing but unused:` 压缩线改为 `max(96,000, floor(0.6 × window))`
 *  之后，注入余量不再进预算算式——余量现在由压缩线的位置隐含（`limit − threshold`），不是一个可调常量。
 *  两个常量只为 `config.mjs` 的转口面保留，不被任何算式读取；调它们看不到任何效果。 */
export const INJECT_HEADROOM_MAX_TOKENS = 50000

/** 注入余量占输入上限的比例（`CONTEXT-COMPACTION.md` §2.2）· `existing but unused:` 见上一个常量的注记。 */
export const INJECT_HEADROOM_RATIO = 0.25

/** `reserve` 封顶的正数地板（`CONTEXT-COMPACTION.md` §2.2）：封顶 = `max(BUDGET_FLOOR_TOKENS, window − threshold)`。
 *  窗口 ≤ `COMPACT_FLOOR_TOKENS` 时 `window − threshold` 落到非正数，这个 `max` 把它抬回 1——那是唯一用到它的路径。
 *  取 1 不取更大的数：封顶取负会让 `limit > window`，而取 1 至少保住一个合法的预算对象。 */
export const BUDGET_FLOOR_TOKENS = 1

/**
 * 配置计数值的**唯一**取值域谓词（`CONTEXT-COMPACTION.md` §1「保留窗与跨轮清理」∥ §2.2）：
 * 数字或数字串、有限非负整数 ⇒ 该数；其余（负数 ∥ 小数 ∥ 非数字 ∥ 布尔 ∥ 对象 ∥ `null` ∥ 空串）⇒ `null`。
 * `agent.compactThreshold` 与 `agent.keepToolTurns` 共用它——三端输入面与装载期一律调这一份，另写一个
 * 等价判断就是同一规则的第二个实现（改一处、别处不跟，正是不一致的老路）。
 * 数字串按十进制整数文本收（`"1e3"` ∥ `"0x10"` ∥ `"+5"` 一律 `null`）：配置里手写的这两种形是笔误，
 * 静默转数会把「想写哪个量」藏起来。空串先返回 `null`——`Number("")` 是 0，不先判就变成一个合法的 0。
 */
export function nonNegativeIntValue(raw) {
  if (typeof raw === "number") return Number.isFinite(raw) && Number.isInteger(raw) && raw >= 0 ? raw : null
  if (typeof raw !== "string") return null
  const text = raw.trim()
  if (!/^\d+$/.test(text)) return null
  const num = Number(text)
  return Number.isFinite(num) && Number.isInteger(num) && num >= 0 ? num : null
}

/**
 * 有效窗口（§2.1）：本 run 参与预算算式和一切上下文百分比分母的输入窗口。它**恒等于模型的真实窗口**，
 * 档位不参与：tiny ∥ normal ∥ engineering 三档同口径。
 * 模型事实仍只由 `providerSpec` 回答，本档不改它；渠道在配置里声明了 `providers[].context` 覆盖时，
 * 五级链把覆盖值排在规格之前，本函数随之取覆盖值——覆盖是渠道事实，不是档位策略。
 * 窗口派生的一切读数（threshold ∥ limit ∥ 尾部两式 ∥ 百分比分母）全从本函数取，端侧不另立算式。
 * @param {object} provider 在用渠道条目（含 model）
 */
export function effectiveWindow(provider) {
  return providerSpec(provider).context
}

// ─── 预算族（自 `config.mjs` 迁出；算式 = §2.2 的四行）────────────────────────

// absent 档的服务端默认输出（`CONTEXT-COMPACTION.md` §2.2.1）。三个数的唯一出处 =
// https://api-docs.deepseek.com/zh-cn/api/create-chat-completion 的 `max_tokens` 段：
// 「限制一次请求中模型生成 completion 的最大 token 数。取值范围为 1 到 384K（393216）。未设置时，非思考模式
// 默认 8K，思考模式默认 64K（`reasoning_effort` 为 `max` 时为 128K）。」
// 要改这三个数，先改那条文档事实——它们不是我们的旋钮，是服务端收到请求后自己会生成多少。
const DEFAULT_OUTPUT_PLAIN = 8_192
const DEFAULT_OUTPUT_THINKING = 65_536
const DEFAULT_OUTPUT_MAX_EFFORT = 131_072

/** Output reservation counted against the window (`CONTEXT-COMPACTION.md` §2.2.1): what THIS request
 * actually takes out of the window for output. Priority is a table, fixed:
 * 1. explicit `provider.maxTokens` ⇒ that value verbatim (the transport sends it as max_tokens).
 * 2. provider's own listed output ceiling (`max_output_tokens` ∥ `max_completion_tokens` via
 *    `listedOutputTokens`) ⇒ that value verbatim. The endpoint is the only one that knows what it will
 *    accept; a static table only knows the model family's spec ceiling.
 * 3. `format === "anthropic"` ⇒ `spec.maxOutput` (that face always sends max_tokens ⇒ spec 档).
 * 4. absent 档（未显式给 `provider.maxTokens`，端点也未报）⇒ `min(spec.maxOutput, 服务端默认输出)`.
 * 三档的返回值都被 `budgetOf` 按 `window − threshold` 再封一次顶（§2.2）：不封顶时
 * `limit < threshold`，压缩线永远够不着。封顶后计数与实发同走封顶值——一处压一处不压，压缩线就按
 * 一条不存在的窗口算（教训见 2026-10-18 overflow 400：`budget counted 250_000, 393_216 actually sent`）。
 * 分支只有这一处：`budgetOf` 照本函数的返回值取数，不另判一次档。
 */

/** `provider.maxTokens` 的单一归一（有限正数才算显式）：`outputReserve` 与 `budgetOf` 共用，
 *  两处各写一种取值判，explicit 档的 reserve 就会与实际发出的 maxTokens 分成两个数。 */
function explicitMaxTokensOf(provider) {
  const raw = Number(provider?.maxTokens)
  return Number.isFinite(raw) && raw > 0 ? raw : undefined
}

export function outputReserve(provider, spec) {
  const explicit = explicitMaxTokensOf(provider)
  if (explicit !== undefined) return explicit
  // provider 自报的输出上限：端自己是唯一知道它吃什么的那一方，排在静态表档之前。
  // 异常大值照用 + 告警一次，不截断——与 `model-specs.mjs` 的 `listed-over-4x` 同口径（截断 = 静默改写真事实）。
  const reported = listedOutputTokens(provider)
  if (reported !== null) {
    const staticValue = spec?.maxOutput ?? 0
    if (staticValue > 0 && reported > staticValue * 4) {
      const endpoint = String(provider?.baseURL ?? "").replace(/\/+$/, "")
      warnContextOnce(
        `listed-output-over-4x\0${endpoint}\0${provider?.model ?? ""}\0${reported}`,
        `[config] model "${provider?.model ?? ""}" on ${endpoint} reports an output ceiling of ${reported}, over 4x the spec value ${staticValue} — using the reported value as-is (not truncated)`
      )
    }
    return reported
  }
  const maxOutput = spec?.maxOutput ?? 0
  if (provider?.format === "anthropic") return maxOutput
  const defaultOutput = provider?.reasoningEffort === "max"
    ? DEFAULT_OUTPUT_MAX_EFFORT
    : (spec?.thinking ? DEFAULT_OUTPUT_THINKING : DEFAULT_OUTPUT_PLAIN)
  return Math.min(maxOutput, defaultOutput)
}

/** 派生链的减法一格（§2.2 的 `limit`）：`usableWindow` 判它与 `budgetOf` 报差值读同一个量——
 *  两处各写一次减法，报文与判定就会报出两个差数。 */
function usableDelta(context, reserve) {
  return (context ?? 0) - reserve
}

/**
 * Usable input window = window − output reservation (§2.2 的 `limit`)。`reserve` 在 `budgetOf` 里被封在
 * `window − threshold` 以下，而窗口取自模型规格或渠道覆盖（恒 ≥ 2），`usable ≤ 0` 因此不可达。
 * 判据留着作断言：真到这里就说明封顶被绕过了，那时抛出比静默兜底便宜。
 */
export function usableWindow(context, reserve) {
  const ctx = context ?? 0
  const usable = usableDelta(ctx, reserve)
  if (usable <= 0) {
    throw new Error(
      `usableWindow: the output reservation ${reserve} leaves no input window — window ${ctx} − reserve ${reserve} = ${usable}. ` +
      `No prompt can fit this configuration: raise the window (providers[].modelContext / a larger-context model), ` +
      `lower provider.maxTokens, or use a model whose maxOutput is smaller than its window.`,
    )
  }
  return usable
}

/**
 * The one budget formula (§2.2) — window is the ONLY input that differs between the two exits.
 * Fields:
 *  - window / windowSource: the input window this budget was computed on, plus its source name
 *    (closed set { modelContext | provider-override | list | spec | default }, passed through
 *    verbatim — no class merging).
 *  - maxTokens / maxTokensSource: the value THIS transport writes into the request body, and where it came
 *    from — closed set { explicit | reported | spec | absent }:
 *      explicit = `provider.maxTokens` (最高)
 *      reported = the endpoint's own listed ceiling (`max_output_tokens` ∥ `max_completion_tokens`)
 *      spec     = anthropic face, which always sends max_tokens
 *      absent   = `min(spec.maxOutput, server default output)`
 *    All four faces send it now, then withheld at the reserve ceiling. Never a guard criterion; the guard
 *    reads limit instead.
 *  - reserve: what the request actually takes out of the window for output (see `outputReserve`).
 *  - limit: window − reserve — the input ceiling the server accepts (prompt + reserved output ≤ window).
 *  - threshold: max(COMPACT_FLOOR_TOKENS, floor(COMPACT_RATIO × window)) — the compaction trigger line,
 *    computed from window alone. It is the line itself, not a min() branch. Because `budgetOf`
 *    clamps `reserve` at `window − threshold`, `limit ≥ threshold` holds and the guard line (limit)
 *    and the compaction line (threshold) agree by construction — a fitting request is never refused first.

 * `reserve` 已被 `budgetOf` 封在 `window − threshold` 以下，`usableWindow` 的抛在这里不可达；
 * 派生链因此只产出正数 `limit` 与 `threshold`，不再有「矛盾预算」这一格（§2.4 已取消）。
 * 已知边界：窗口 ≤ `COMPACT_FLOOR_TOKENS` 时封顶落到 `BUDGET_FLOOR_TOKENS`，`limit < threshold`，
 * 自动压缩不成立——那不是矛盾态，而是压缩线在窗口之外，只能靠 `enforceContextFit` 报错。
 */

/** 压缩线（§2.2 的唯一算式）：比例臂与绝对下限取较大者。
 *  两处共用它——`deriveLines` 出 `threshold`，`budgetOf` 出 `reserve` 的封顶；抄第二份就是同一条规则的两个实现。 */
function compactLineOf(window) {
  return Math.max(COMPACT_FLOOR_TOKENS, Math.floor(COMPACT_RATIO * window))
}

/** 派生链的三行（§2.2）：`limit` 与压缩线。`reserve` 由 `budgetOf` 封顶后，`usableWindow` 的抛不可达。 */
function deriveLines(window, reserve) {
  const limit = usableWindow(window, reserve)
  const threshold = compactLineOf(window)
  return { limit, threshold }
}

function budgetOf(provider, spec, window, windowSource) {
  const explicit = explicitMaxTokensOf(provider)
  const anthropicAlwaysSends = provider?.format === "anthropic"
  // 来源名是闭集四值之一 { explicit | reported | spec | absent }（`windowSource` 同一个来源名体系）：端自报命中时报 "reported"——
  // 消费面（`agent-tools/context.mjs` 的状态行）读的是这个字符串，报错了读到的人会去查「为什么 absent 档会有 131,072」。
  const reportedOutput = listedOutputTokens(provider)
  const maxTokensSource = explicit != null ? "explicit" : reportedOutput !== null ? "reported" : anthropicAlwaysSends ? "spec" : "absent"
  // 输出预留封顶（§2.2 派生线的可满足条件）：`limit = window − reserve`。若 `reserve > window − threshold`，
  // 则 `limit < threshold`，守卫 ②（`fixedFloor > limit`）会在压缩线之前开火——那条线永远够不着。
  // 封顶不是策略选择，是「到这个数必须压」可满足的唯一算术条件。
  // 128,000 窗：`window − max(96,000, 76,800) = 32,000`，正好等于该档 `maxOutput` ⇒ 不触发封顶，`limit = threshold`。
  const reserveCeiling = Math.max(BUDGET_FLOOR_TOKENS, window - compactLineOf(window))
  // 计数与实发是同一个数（§2.2）。absent 档也发出封顶后的预留：一个字节都不发时服务端按它自己的默认
  // 预留（通常高于四成窗口），而我们的 `limit` 与压缩线仍按封顶后的值算 ⇒ 压缩线落在服务端不接受的位置。
  const reserve = Math.min(outputReserve(provider, spec), reserveCeiling)
  const maxTokens = reserve

  const lines = deriveLines(window, reserve)
  const budget = { window, windowSource, maxTokens, maxTokensSource, reserve, limit: lines.limit, threshold: lines.threshold }
  return budget
}

/** Request budget — the MODEL-window exit (§2.2). Single source for the actually-sent max_tokens
 *  (CONTEXT-COMPACTION.md §6.17 / D-CC32). Four consumer faces read it here for that one purpose:
 *  the four transport faces (`provider/core.mjs` OpenAI-compatible ∥ `provider/anthropic.mjs`
 *  Messages ∥ `provider/google.mjs` generateContent ∥ `provider/responses-request.mjs` Responses)
 *  read ONLY maxTokens — max_tokens is the output contract, untouched by any input-window policy.
 *  Everything that measures the INPUT window reads `policyBudget` instead (§2.2).
 *  窗口来源 = 五级链的同一次遍历出口（§6.15）——L1 / L3 命中也会如实报来源，不再二值猜。
 *  调用方传 spec（core.mjs 已算过 providerSpec）时窗口值用它，来源仍读 resolution（恒等映射，不并类）。 */
export function requestBudget(provider, spec) {
  const resolution = providerSpecResolution(provider)
  const resolved = spec ?? resolution.spec
  return budgetOf(provider, resolved, resolved?.context ?? 0, resolution.source)
}

/** Policy budget — the EFFECTIVE-window exit (§2.2): what the compaction threshold, the stats face
 *  and the pre-send guard read (window ∥ limit ∥ threshold).
 *  `maxTokens ∥ maxTokensSource ∥ reserve ∥ windowSource` 逐位转交 `requestBudget`（同一算式、同一次五级链
 *  遍历），不另算；与它不同的只有窗口那一边 = `effectiveWindow`——有效窗口恒等于模型窗口（§2.1），
 *  两个出口因此在窗口上同值，差别只剩各自读的那一行 provider。
 *  `windowSource` 说的是**模型窗口**的来源名，照抄而不另起一个来源名，是 §2.2 的裁定。
 * @param {object} provider 在用渠道条目
 * @param {object} [spec] 调用方已算过的 providerSpec（省一次查表；来源仍读五级链）
 */
export function policyBudget(provider, spec) {
  const resolution = providerSpecResolution(provider)
  const resolved = spec ?? resolution.spec
  return budgetOf(provider, resolved, effectiveWindow(provider), resolution.source)
}

/** Derive compaction threshold; `explicit` 是配置文件里的原始值（可缺省、可为 0）。
 *  「显式」的判据 = **有限正数**（CONTEXT-COMPACTION.md §2.2）：过 `nonNegativeIntValue` 之后
 *  `v !== null && v > 0` ⇒ 该值覆盖派生线（`auto: false`）；0 ∥ 空值 ∥ 非法值（手改落盘的负数、小数、
 *  非数字）一律走 auto 支，`value = policyBudget().threshold`（§2.2 的两臂取大，over the EFFECTIVE window，
 *  §2.1）。0 与缺省同义，都表示「不覆盖派生线」。
 *  装载期（`config.mjs`）与三端输入面都调本函数/本谓词，不另写一份同形判断。
 *  Second param accepts EITHER a model name string (pure spec lookup —
 *  compat shape, no caller passes a string today) OR a provider object (providerSpec — the
 *  providers[].context override in K units is honored, PROVIDER.md §15 T-C2). */
export function resolveCompactThreshold(explicit, modelOrProvider) {
  const v = nonNegativeIntValue(explicit)
  if (v !== null && v > 0) return { value: v, auto: false }
  const provider = typeof modelOrProvider === "string" ? { model: modelOrProvider } : (modelOrProvider ?? {})
  return { value: policyBudget(provider).threshold, auto: true }
}