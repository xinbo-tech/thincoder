/**
 * window-policy.mjs — 窗口策略面（有效窗口 ∥ 两个预算出口 ∥ 压缩线派生）。
 *
 * 迁出：`config.mjs` 的预算族（`outputReserve` ∥ `usableWindow` ∥ `requestBudget` ∥
 * `resolveCompactThreshold`）整族迁入本档；`config.mjs` 经 `export … from` 转口保既有导入面（先例 =
 * `model-specs.mjs` 自 `config.mjs` 抽出的同形）。
 * 新增：`effectiveWindow` ∥ `policyBudget`——窗口只有一个事实来源（`providerSpec`
 * 的解析链，`PROVIDER.md` §6.15），策略出口只有 `effectiveWindow` 一个（`CONTEXT-COMPACTION.md` §2.1 / §2.2）。
 *
 * 为什么要单出一层：策略值只在读数上现算，**不落在 provider ∥ config 对象上**——派生字段会被落盘 ∥
 * 跨会话带走，改了配置要等下一次装配才生效，而它必须在下一处读数上就生效。
 *
 * 派生链（§2.2）：`window` 与 `reserve` 是两个输入。`limit = window − reserve`；
 * `threshold = max(1, floor(COMPACT_TOTAL_RATIO × window) − reserve)`（`compactLineOf`，两处共用）；
 * `reserve` 封在半窗以下（见 `budgetOf`）⇒ `limit ≥ threshold` 由构造保证，且 `limit − threshold` 恒为 `window − floor(0.9 × window)`。
 * 预留三步：基准（三档 + 引擎内部覆盖）→ 乘窗口收缩比例 → 抬到下限 32,768（不越基准）→ 半窗封顶。
 * 系统不另设被百分比约束的固定上限——要更紧的线由用户配 `agent.compactThreshold` 的显式正数，
 * 该值直接生效、不参与派生。
 * `budgetOf` 不再产出「矛盾预算」，`contradiction` 座位已退役（§2.4 随之取消）。
 * 没有「窗口过小 ⇒ 自动压缩不成立」这一格：半窗封顶 让 `threshold ≥ 0.4 × window − 1`（2026-11-30 用户裁定把比例抬到 0.9 后重算；−1 是 `floor` 取整的下界）。
 *
 * 档位参与窗口的策略上限（§2.1，2026-11-28 用户裁决）：有效窗口 = min(模型窗口, `agent.contextCaps[档位]`)。
 * 上限挡在策略面（`effectiveWindow` 与 `budgetOf` 的同一次封顶），模型窗口的解析链仍是唯一事实来源；档位与档位上限表
 * 均从**会话/设置层**取：档位 `provider.mode`（`config.mjs` 的 `bindProviderContextPolicy` 落）、上限表 `settings.agent.contextCaps`
 * （由调用方经尾参 `settings` 传入；2026-12-03 批——caps 不再挂到 provider 形状的对象上）。
 *
 * 依赖面 = `model-specs.mjs`（`providerSpec` ∥ `providerSpecResolution`）——**零 import 环**（本档不 import
 * `config.mjs`，只被它转口）。
 */
import { providerSpec, providerSpecResolution } from "./model-specs.mjs"
import { listedOutputTokens, nonNegativeIntValue, positiveIntValue, warnContextOnce } from "./model-context.mjs"
// 计数值谓词的转口（2026-11-29，批 `2026-11-29-providers-context-predicate` / 台账 #52）：本体已迁入 `model-context.mjs`（`config-io` 亦可安全引用：它唯一的本地 import 是零依赖的 `config-warn.mjs`），
// 本档任持原有导入面——`config.mjs` 等 34 处从本档取 `nonNegativeIntValue` / `positiveIntValue` 的写法逐字不变。
export { nonNegativeIntValue, positiveIntValue } from "./model-context.mjs"
// 档位闭集（写面与读面同一把尺）与缺省上限表：`WORK_MODES` 是纯函数档（零 import），DEFAULTS 是这张表的唯一出处。
import { WORK_MODES } from "./config-migrate.mjs"
import { DEFAULTS } from "./config-defaults.mjs"

/** 一次请求总量占窗口的比例（`CONTEXT-COMPACTION.md` §2.2，用户 2026-11-30 裁定 0.9）：
 *  `threshold = max(1, floor(COMPACT_TOTAL_RATIO × window) − reserve)`。压缩点上「输入 + 预留输出」恒为窗口的这个比例，
 *  `limit − threshold` 与预留无关，恒为 `window − floor(COMPACT_TOTAL_RATIO × window)`。
 *  它是压缩线本身，不是 `min()` 的一支——`limit` 只由派生链同行供出，不回头收缩这条线。 */
export const COMPACT_TOTAL_RATIO = 0.9

/** 实发输出的绝对下限（`CONTEXT-COMPACTION.md` §2.2，用户 2026-11-29 裁定 32,768）。
 *  它是「等比缩放之后」的地板，且**不越过基准本身**：能力只有 16,000 的模型仍是 16,000。
 *  与半窗封顶同时在 `reserve` 这一侧生效，压缩线只读它们的结果。 */
export const OUTPUT_RESERVE_FLOOR_TOKENS = 32768

/** 注入余量的绝对封顶（`CONTEXT-COMPACTION.md` §2.2）· `existing but unused:` 压缩线曾写成 `max(96,000, floor(0.6 × window))`
 *  （历史式，2026-11-29 已退役为 `floor(0.9 × window) − reserve`），那时起注入余量就不再进预算算式
 *  ——余量现在由压缩线的位置隐含（`limit − threshold`），不是一个可调常量。
 *  两个常量只为 `config.mjs` 的转口面保留，不被任何算式读取；调它们看不到任何效果。 */
export const INJECT_HEADROOM_MAX_TOKENS = 50000

/** 注入余量占输入上限的比例（`CONTEXT-COMPACTION.md` §2.2）· `existing but unused:` 见上一个常量的注记。 */
export const INJECT_HEADROOM_RATIO = 0.25

/** `reserve` 封顶的正数地板（`CONTEXT-COMPACTION.md` §2.2）：封顶 = `max(BUDGET_FLOOR_TOKENS, floor(window ÷ 2))`。
 *  窗口小到 `floor(window ÷ 2) = 0` 时这个 `max` 把它抬回 1——那是唯一用到它的路径。
 *  取 1 不取更大的数：封顶取负会让 `limit > window`，而取 1 至少保住一个合法的预算对象。 */
export const BUDGET_FLOOR_TOKENS = 1

/** 计数值的取值域谓词本体住 `model-context.mjs`（`nonNegativeIntValue` / `positiveIntValue`）——本档只转口。理由：`config-io` 反向引本档会踩 `config-defaults` 的 TDZ 环（批 2026-11-29-providers-context-predicate / 台账 #52）。 */

/**
 * 有效窗口（§2.1）：本 run 参与预算算式和一切上下文百分比分母的输入窗口。它 = min(模型窗口, 档位上限)，
 * 档位自 2026-11-28 起是入参（用户裁决）：tiny 缺省封 512K、normal 与 engineering 封 1024K（2026-11-30 用户裁定翻倍），三键都可经 `/config` 改。
 * 模型事实仍只由 `providerSpec` 回答，本档不改它；渠道在配置里用 `modelContext` 按模型声明了覆盖时，
 * 解析链把覆盖值排在规格之前，本函数随之取覆盖值——覆盖是渠道事实，不是档位策略。
 * 窗口派生的一切读数（threshold ∥ limit ∥ 尾部两式 ∥ 百分比分母）全从本函数取，端侧不另立算式。
 * @param {object} provider 在用渠道条目（含 model）
 * @param {object} [settings] 整份 config（读 `agent.contextCaps` 上限表）——缺 ⇒ 缺省表
 */
export function effectiveWindow(provider, settings) {
  // 档位上限（CONTEXT-COMPACTION.md §2.1，2026-11-28 用户裁决）：有效窗口 = min(模型窗口, 上限)。
  // 模型窗口的解析链仍是唯一事实来源（providerSpec），这里是策略面的封顶，不是第二个窗口来源。
  return Math.min(providerSpec(provider, settings).context, contextCapTokens(provider, settings))
}


/** 档位上限表（K）归一：三键只认正整数（数字或十进制整数文本），缺键 ∥ 非法值回落到 `DEFAULTS.agent.contextCaps` 的同一个键。
 *  收整份 config（读 `agent.contextCaps`），与 `bindProviderContextPolicy(provider, config)` 同形。 */
export function resolveContextCaps(config) {
  const raw = config?.agent?.contextCaps
  const out = {}
  for (const mode of WORK_MODES) out[mode] = positiveIntValue(raw?.[mode]) ?? DEFAULTS.agent.contextCaps[mode]
  return out
}

/** 运行时 provider 上的会话档位（派生视图，写面 = `config.mjs` 的 `bindProviderContextPolicy`）。
 *  缺字段 ⇒ `normal`：与 `resolveWorkMode` 对缺键的处置同一句（档位不是一个必须显式声明的键）。
 *  它只在一个地方被写，读面因此永远不会自己猜一次。 */
export function providerWorkMode(provider) {
  return WORK_MODES.includes(provider?.mode) ? provider.mode : "normal"
}

/** 档位上下文上限（token）：派生的封顶值 = 上限 K × 1024。K→token 的乘点只有 `providerSpec` 那一次与这里（存储单位是 K 的两个面）。
 *  上限表从**会话源** `settings.agent.contextCaps` 取（不挂 provider）；缺 ∥ 非法 ⇒ `DEFAULTS.agent.contextCaps` 的同键。 */
export function contextCapTokens(provider, settings) {
  const caps = settings?.agent?.contextCaps
  const table = caps && typeof caps === "object" && !Array.isArray(caps) ? caps : DEFAULTS.agent.contextCaps
  const mode = providerWorkMode(provider)
  return (positiveIntValue(table[mode]) ?? DEFAULTS.agent.contextCaps[mode]) * 1024
}
// ─── 预算族（自 `config.mjs` 迁出；算式 = §2.2 的四行）────────────────────────

// absent 档的输出兜底（`CONTEXT-COMPACTION.md` §2.2.3）：静态表未命中该模型时取「模型窗口 ÷ 4」。
// 旧的服务端默认输出三档（8K ∥ 64K ∥ 128K）已于 2026-11-29 退役（用户裁定）：四档现在都发出
// `max_tokens`，预留量应当由本次可用窗口与模型能力共同决定，不由对方「不发时它会留多少」决定。

/** Output reservation counted against the window (`CONTEXT-COMPACTION.md` §2.2.3): what THIS request
 * actually takes out of the window for output.
 *
 * 本次调用的显式输出预留优先：第 4 参 `reserveOverride` 设了（有限正数）就取它。只有 `auto-think.mjs`
 * 的分类调用传它（`chat()` 的 `opts.reserveTokens = 32`，原 10 token 被思考吃光）。它是**调用参数**
 * ——不是 provider 字段、也不是配置键：用户 2026-12-03 裁定「不应该有任何 provider 级别的模型参数」。
 * 它走**同一个** `budgetOf`，所以实发 `max_tokens` 与守卫读的 `limit` 不可能分家——**不另立第二套
 * 预留算式**（本档头注与 §2.2 反复警告的那一类）。
 * 用户配置里的 `providers[].maxTokens` 也已退役（渠道级字段承担按模型的语义是层位错配——一个渠道
 * 服务多个模型），退法与 `providers[].context` 同形：只停读，不归一、不剥键、不告警。
 *
 * 其余按序取（`CONTEXT-COMPACTION.md` §2.2.3）：
 * 1. provider's own listed output ceiling (`max_output_tokens` ∥ `max_completion_tokens` via
 *    `listedOutputTokens`) ⇒ that value verbatim. The endpoint is the only one that knows what it will
 *    accept; a static table only knows the model family's spec ceiling.
 * 2. 静态表命中（`specMatched`）⇒ `spec.maxOutput`——模型族的能力上限，三档都把它发出去。
 * 3. absent 档（静态表没有这一行）⇒ 模型窗口 ÷ 4（`floor`，地板 1）。
 * 三档给出的是**基准**：`scaledOutputReserve` 再乘窗口收缩比例、抬到下限 32,768，`budgetOf` 最后封在半窗
 * （§2.2）。计数与实发同走封顶值——一处压一处不压，压缩线就按一条不存在的窗口算
 * （教训见 2026-10-18 overflow 400：`budget counted 250_000, 393_216 actually sent`）。
 * 分支只有这一处：`budgetOf` 照本函数的返回值取数，不另判一次档。
 */

/** 输出预留覆盖值的单一归一（有限正数才算）：只服务于 `chat()` 的每调用参数 `opts.reserveTokens`。
 *  归一住这一处：`outputReserve` 与 `budgetOf` 共用它——两处各写一种取值判，就会把 reserve 与实际
 *  发出的 maxTokens 分成两个数。provider 对象上不再有任何模型侧的槽位。 */
function reserveOverrideValue(raw0) {
  const raw = Number(raw0)
  return Number.isFinite(raw) && raw > 0 ? raw : undefined
}

export function outputReserve(provider, spec, specMatched, reserveOverride) {
  // 缺参即拒（§2.3）：这一参决定静态表未命中时走哪条分支，默认值会把「忘传」静默成两条链中的一条。
  if (typeof specMatched !== "boolean") {
    throw new Error("outputReserve: specMatched is required (was the static table hit?) — a default here would silently pick one of the two output chains")
  }
  const override = reserveOverrideValue(reserveOverride)
  if (override !== undefined) return override
  // provider 自报的输出上限：端自己是唯一知道它吃什么的那一方，排在静态表档之前。
  // 异常大值照用 + 告警一次，不截断——与 `model-specs.mjs` 的 `listed-over-4x` 同口径（截断 = 静默改写真事实）。
  // 4× 基线只在静态表命中时存在：未命中时 `spec` 是 `DEFAULT_SPEC`，拿它的 32,000 当基线对那个模型不是事实（需求 §4）。
  const reported = listedOutputTokens(provider)
  if (reported !== null) {
    const staticValue = specMatched ? (Number(spec?.maxOutput) || 0) : 0
    if (staticValue > 0 && reported > staticValue * 4) {
      const endpoint = String(provider?.baseURL ?? "").replace(/\/+$/, "")
      warnContextOnce(
        `listed-output-over-4x\0${endpoint}\0${provider?.model ?? ""}\0${reported}`,
        `[config] model "${provider?.model ?? ""}" on ${endpoint} reports an output ceiling of ${reported}, over 4x the spec value ${staticValue} — using the reported value as-is (not truncated)`
      )
    }
    return reported
  }
  const maxOutput = Number(spec?.maxOutput) || 0
  if (specMatched && maxOutput > 0) return maxOutput
  // 兜底：静态表没有这一行 ⇒ 取**模型窗口**的四分之一（用户 2026-11-29 裁定「用模型窗口，不是有效窗口」）。
  // `spec.context` 就是解析链给出的模型窗口（含 modelContext ∥ 列表自报的覆盖），不是档位封顶后的有效窗口
  // ——这条兜底描述的是模型能力，不该随档位变；档位策略由 `scaledOutputReserve` 的比例层施加在它上面。
  const modelWindow = Number(spec?.context) || 0
  return Math.max(1, Math.floor(modelWindow / 4))
}

/**
 * 实发输出预留（§2.2）：基准 × 窗口收缩比例，再抬到下限（不越基准）；封顶由 `budgetOf` 施加在半窗。
 * 比例 = `window ÷ 模型窗口`，只缩不放——档位上限大于模型窗口时模型窗口本来就更小，没有可缩的对象。
 * 三档（含每调用参数 `opts.reserveTokens`）同口径缩放（用户 2026-11-29 裁定）：这个数说的是「这台模型一次能给多少」，
 * 窗口缩到四分之一时它同样缩到四分之一。
 * 下限取 `min(OUTPUT_RESERVE_FLOOR_TOKENS, base)`：能力只有 16,000 的模型不被抬到 32,768
 * ——那个数比它能输出的总量还大，抬上去只是把输入窗口白白送掉。
 * 返回 `{ value, base, ratio }`：`base` 留作回显（`/model` 的 `scaled from`），`value` 是封顶前的请求量。
 * @param {number} window 本次预算的窗口（`budgetOf` 已按档位封顶）
 * @param {number} [reserveOverride] 本次调用的显式预留（`chat()` 的 `opts.reserveTokens`）；缺省 = 不覆盖
 */
export function scaledOutputReserve(provider, spec, specMatched, window, reserveOverride) {
  const base = outputReserve(provider, spec, specMatched, reserveOverride)
  const modelWindow = Number(spec?.context) || 0
  const win = Number(window) || 0
  const ratio = modelWindow > 0 && win > 0 ? Math.min(1, win / modelWindow) : 1
  const scaled = Math.max(1, Math.floor(base * ratio))
  const floor = Math.min(OUTPUT_RESERVE_FLOOR_TOKENS, base)
  return { value: Math.max(scaled, floor), base, ratio }
}

/** 派生链的减法一格（§2.2 的 `limit`）：`usableWindow` 判它与 `budgetOf` 报差值读同一个量——
 *  两处各写一次减法，报文与判定就会报出两个差数。 */
function usableDelta(context, reserve) {
  return (context ?? 0) - reserve
}

/**
 * Usable input window = window − output reservation (§2.2 的 `limit`)。`reserve` 在 `budgetOf` 里被封在
 * 半窗（`floor(window ÷ 2)`）以下，而窗口取自模型规格或渠道覆盖（恒 ≥ 2），`usable ≤ 0` 因此不可达。
 * 判据留着作断言：真到这里就说明封顶被绕过了，那时抛出比静默兜底便宜。
 */
export function usableWindow(context, reserve) {
  const ctx = context ?? 0
  const usable = usableDelta(ctx, reserve)
  if (usable <= 0) {
    throw new Error(
      `usableWindow: the output reservation ${reserve} leaves no input window — window ${ctx} − reserve ${reserve} = ${usable}. ` +
      `No prompt can fit this configuration: the reservation follows the model spec (spec.maxOutput) — there is no ` +
      `user-side channel-level override anyway — raise the window (config.modelContext / a larger-context model).`,
    )
  }
  return usable
}

/**
 * The one budget formula (§2.2) — window is the ONLY input that differs between the two exits.
 * Fields:
 *  - window / windowSource: the input window this budget was computed on, plus its source name
 *    (closed set { modelContext | list | spec | default }, passed through
 *    verbatim — no class merging).
 *  - maxTokens / maxTokensSource: the value THIS transport writes into the request body, and where it came
 *    from — closed set { explicit | reported | spec | absent }:
 *      explicit = 本次调用的显式预留（`chat()` 的 `opts.reserveTokens`，只有 auto-think 的分类调用传它；
 *                 provider 上没有任何模型侧槽位，用户配置键 `providers[].maxTokens` 也已退役）
 *      reported = the endpoint's own listed ceiling (`max_output_tokens` ∥ `max_completion_tokens`)
 *      spec     = 静态表命中该模型 ⇒ `spec.maxOutput`（能力上限，三档都发 `max_tokens`）
 *      absent   = 静态表没有这一行 ⇒ 模型窗口 ÷ 4（`CONTEXT-COMPACTION.md` §2.2.1）
 *    All faces send it now, then withheld at the reserve ceiling. Never a guard criterion; the guard
 *    reads limit instead.
 *  - reserve: what the request actually takes out of the window for output (see `outputReserve`).
 *  - limit: window − reserve — the input ceiling the server accepts (prompt + reserved output ≤ window).
 *  - threshold: max(1, floor(COMPACT_TOTAL_RATIO × window) − reserve) — the compaction trigger line,
 *    computed from window AND reserve. It is the line itself, not a min() branch. `limit − threshold`
 *    therefore equals `window − floor(COMPACT_TOTAL_RATIO × window)` regardless of reserve, and `limit ≥ threshold`
 *    holds because the ratio is below 1 — no clamp is needed to reach the line.
 *  - requested / scaledFrom: the pre-clamp output request (base × shrink ratio, floored, then raised to the
 *    32,768 floor) and the base when the shrink actually applied. Display faces (`/model` echo) read them so
 *    a scaled value is not shown as if it were the model's capability.

 * `reserve` 已被 `budgetOf` 封在半窗以下，`usableWindow` 的抛在这里不可达；
 * 派生链因此只产出正数 `limit` 与 `threshold`，不再有「矛盾预算」这一格（§2.4 已取消）。
 * 没有「窗口过小 ⇒ 自动压缩不成立」：`threshold ≥ 0.4 × window − 1`，任何正窗口都有可压回的位置。
 */

/** 压缩线（§2.2 的唯一算式）：窗口的九成减去输出预留（`max(1, …)` 只挡 `reserve` 逼近九成窗口的退化格）。
 *  两处共用它——`deriveLines` 出 `threshold`，`budgetOf` 出 `reserve` 的封顶；抄第二份就是同一条规则的两个实现。 */
function compactLineOf(window, reserve) {
  return Math.max(1, Math.floor(COMPACT_TOTAL_RATIO * window) - reserve)
}

/** 派生链的三行（§2.2）：`limit` 与压缩线。`reserve` 由 `budgetOf` 封顶后，`usableWindow` 的抛不可达。 */
function deriveLines(window, reserve) {
  const limit = usableWindow(window, reserve)
  const threshold = compactLineOf(window, reserve)
  return { limit, threshold }
}

function budgetOf(provider, spec, windowIn, windowSource, specMatched, reserveOverride, settings) {
  // 档位上限（§2.1）：预算的窗口同样封顶。`limit = window − reserve` 与压缩线都由这个数派生，守卫与状态行因此读的是同一个封顶后的窗口。
  const window = Math.min(windowIn, contextCapTokens(provider, settings))
  const override = reserveOverrideValue(reserveOverride)
  // 来源名是闭集四值之一 { explicit | reported | spec | absent }（`windowSource` 同一个来源名体系）：端自报命中时报 "reported"，
  // 静态表命中报 "spec"、未命中报 "absent"（后者现在等于「模型窗口 ÷ 4」）——
  // 消费面（`agent-tools/context.mjs` 的状态行）读的是这个字符串，报错了读到的人会去查「为什么 absent 档会有 131,072」。
  const reportedOutput = listedOutputTokens(provider)
  const maxTokensSource = override != null ? "explicit" : reportedOutput !== null ? "reported" : specMatched ? "spec" : "absent"
  // 半窗封顶（§2.2）：`reserve ≤ floor(window ÷ 2)` ⇒ `limit ≥ 半窗`、`threshold ≥ 0.4 × window − 1`。
  // 只按「压缩线为正」（`reserve < 0.9 × window`）封时，`maxOutput` 逼近窗口的模型会把线压到个位数，每轮都压。
  const reserveCeiling = Math.max(BUDGET_FLOOR_TOKENS, Math.floor(window / 2))
  // 计数与实发是同一个数（§2.2）。absent 档也发出封顶后的预留：一个字节都不发时服务端按它自己的默认
  // 预留，而我们的 `limit` 与压缩线仍按封顶后的值算 ⇒ 压缩线落在服务端不接受的位置。
  // 请求量 = 基准 × 窗口收缩比例，再抬到下限（不越基准）；封顶在这里施加，计数与实发同走一个数。
  const requested = scaledOutputReserve(provider, spec, specMatched, window, reserveOverride)
  const reserve = Math.min(requested.value, reserveCeiling)
  const maxTokens = reserve

  const lines = deriveLines(window, reserve)
  // `contextCap` / `contextCapMode` 是读面（stats 的 Request budget 行）：窗口被封顶时读的人要能看到是哪个档、封到多少，而不是只看一个比模型规格小的数。
  const budget = {
    window, windowSource, maxTokens, maxTokensSource, reserve, limit: lines.limit, threshold: lines.threshold,
    requested: requested.value, scaledFrom: requested.ratio < 1 ? requested.base : null,
    contextCap: contextCapTokens(provider, settings), contextCapMode: providerWorkMode(provider),
  }
  return budget
}

/** Request budget — the MODEL-window exit (§2.2). Single source for the actually-sent max_tokens
 *  (CONTEXT-COMPACTION.md §6.17 / D-CC32). Four consumer faces read it here for that one purpose:
 *  the four transport faces (`provider/core.mjs` OpenAI-compatible ∥ `provider/anthropic.mjs`
 *  Messages ∥ `provider/google.mjs` generateContent ∥ `provider/responses-request.mjs` Responses)
 *  read ONLY maxTokens — max_tokens is the output contract, untouched by any input-window policy.
 *  Everything that measures the INPUT window reads `policyBudget` instead (§2.2).
 *  窗口来源 = 解析链的同一次遍历出口（§6.15）——L1 / L2 命中也会如实报来源，不再二值猜。
 *  **取数只认 `provider` 与本次调用的覆盖值**：`spec` 形参**不再参与任何取值**（窗口与输出基准都从
 *  `providerSpecResolution(provider)` 那一份出）。原实现用调用方传的 spec 当窗口与输出基准，而这份
 *  预算现在与请求体**共用同一个对象**（守卫读它）——传进一个与 provider 不符的 spec（如原始表行）
 *  就会让窗口算大、输出基准算错，且是**静默放行一条真越线的请求**那个危险方向。号码只许有一个来路。
 *  @param {object} provider 在用渠道条目
 *  @param {object} [spec] 已废弃形参（保留签名以免动调用点）——**不参与取数**
 *  @param {number} [reserveOverride] 本次调用的显式预留（`chat()` 的 `opts.reserveTokens`）。
 *  @param {object} [settings] 整份 config（读 `modelContext` ∥ `agent.contextCaps`）——2026-12-03 批：模型声明与档位上限均住设置层。 */
export function requestBudget(provider, spec, reserveOverride, settings) {
  const resolution = providerSpecResolution(provider, settings)
  return budgetOf(provider, resolution.spec, effectiveWindow(provider, settings), resolution.source, resolution.matched, reserveOverride, settings)
}

/** Policy budget — the EFFECTIVE-window exit (§2.2): what the compaction threshold, the stats face
 *  and the pre-send guard read (window ∥ limit ∥ threshold).
 *  `maxTokens ∥ maxTokensSource ∥ reserve ∥ windowSource` 逐位转交 `requestBudget`（同一算式、同一次解析链
 *  遍历），不另算；窗口那一边 = `effectiveWindow`（= min(模型窗口, 档位上限)，§2.1），**与 `requestBudget` 同一支**——
 *  两个出口今天逐位同值，名字留下是因为有各自的读面（发送面读 `maxTokens`，度量面读 window ∥ limit ∥ threshold）。
 *  `windowSource` 说的是**模型窗口**的来源名，照抄而不另起一个来源名，是 §2.2 的裁定。
 * @param {object} provider 在用渠道条目
 * @param {object} [spec] 已废弃形参（保留签名以免动调用点）——**不参与取数**（与 `requestBudget` 同一条理由）
 * @param {number} [reserveOverride] 本次调用的显式预留（`chat()` 的 `opts.reserveTokens`）
 * @param {object} [settings] 整份 config（读 `modelContext` ∥ `agent.contextCaps`）
 */
export function policyBudget(provider, spec, reserveOverride, settings) {
  const resolution = providerSpecResolution(provider, settings)
  return budgetOf(provider, resolution.spec, effectiveWindow(provider, settings), resolution.source, resolution.matched, reserveOverride, settings)
}

/** Derive compaction threshold; `explicit` 是配置文件里的原始值（可缺省、可为 0）。
 *  「显式」的判据 = **有限正数**（CONTEXT-COMPACTION.md §2.2）：过 `nonNegativeIntValue` 之后
 *  `v !== null && v > 0` ⇒ 该值覆盖派生线（`auto: false`）；0 ∥ 空值 ∥ 非法值（手改落盘的负数、小数、
 *  非数字）一律走 auto 支，`value = policyBudget().threshold`（§2.2 的 `floor(0.9 × window) − reserve`，over the EFFECTIVE window，
 *  §2.1）。0 与缺省同义，都表示「不覆盖派生线」。
 *  装载期（`config.mjs`）与三端输入面都调本函数/本谓词，不另写一份同形判断。
 *  显式线**高过输入上限** `limit` 时不是「更早压」，是把压缩关掉：判定面永远到不了那条线（请求先撞
 *  `limit`）。本函数因此交回派生线 + 一个 `overLimit` 读数 `{ value, limit }`——装载期据它告警一条并
 *  回落 auto，三端输入面据它拒写。判据只此一处，各处不另写 if。
 *  Second param accepts EITHER a model name string (pure spec lookup —
 *  compat shape, no caller passes a string today) OR a provider object (providerSpec — the
 *  config.modelContext override in K units is honored, PROVIDER.md §6.15).
 *  Third param `settings` = 整份 config（读 `modelContext` ∥ `agent.contextCaps`）。 */
export function resolveCompactThreshold(explicit, modelOrProvider, settings) {
  const provider = typeof modelOrProvider === "string" ? { model: modelOrProvider } : (modelOrProvider ?? {})
  const v = nonNegativeIntValue(explicit)
  if (v !== null && v > 0) {
    const budget = policyBudget(provider, undefined, undefined, settings)
    if (v > budget.limit) return { value: budget.threshold, auto: true, overLimit: { value: v, limit: budget.limit } }
    return { value: v, auto: false, overLimit: null }
  }
  return { value: policyBudget(provider, undefined, undefined, settings).threshold, auto: true, overLimit: null }
}