/**
 * think-off.mjs — off 形族的单一实现源（叶档：零 import 纯函数）。
 *
 * 单一来源 = `docs/core/design/MODEL-SPECS.md` §4「effort 与 off」：写面取形与「有效 off 路径」两判据同源；
 * Google 的 wire 形态另由 `googleThinkingOff` 给出（本档内，形态单源）。四处生产者（CLI `/think` · CLI `/advisor` ·
 * VSC 主模型面 `reasoning-mode.mjs` · VSC 面板写面 `settings-panel-write.mjs`）一律消费本档（端引核零副本——
 * 副本即漂移源：VSC 全族一形 `null` 与 CLI 自定义族支 `undefined` 两处漂移已实证）。
 */

/** 写面取形（族别判据的单一实现，单源 = `docs/core/design/MODEL-SPECS.md` §4）：`spec → null | { type:"disabled" }`。
 *  effort 族（`thinkApi === "effort"`）⇒ `null`——载荷层 off 门首款要求 `thinking === null`
 *  （判据住 `provider/core.mjs` 的载荷门；`{type:"disabled"}` 不开门 ⇒ 关思考静默失效）；
 *  其余（type 族默认 / 自定义开值族）⇒ `{ type: "disabled" }`——type 机制原生 off 形。 */
export function thinkOffShape(spec) {
  return spec?.thinkApi === "effort" ? null : { type: "disabled" }
}

/** Google 传输面的 off 形（wire 形）——**单源**：`provider/google.mjs` 的 generationConfig 与
 *  `generate-title.mjs` 的标题请求都引本函数（传输层不留判据副本；`MODEL-SPECS.md` §4「off 标记与枚举值按
 *  PROVIDER 的请求规则装配」）。**可宣称性不归本函数**——「能不能对用户宣称 OFF」由 `thinkOffPath` 判（CLI
 *  `/think` 与 VSC 徽标均读它）；本函数只回答「已经要关时，Google 请求体放什么」。
 *  2026-12-01 真实上游实测：`thinkingLevel:"none"` ⇒ 400 INVALID_ARGUMENT（枚举无 none——`gemini-2.5-pro` ∥
 *  `gemini-3-pro` ∥ `gemini-3.1-pro` ∥ `gemini-3.8-flash` 同判，模型 404 也先被它挡）；`"minimal"` 在
 *  gemini-3.8-flash 上 ⇒ 400「not supported for this model」；`low`/`high` ⇒ 200；`thinkingBudget:0` ⇒ 200
 *  但**不关闭**（缺省 158 thought token，budget:0 仍 34）。
 *  ⇒ 服务端强制族（`thinkAlwaysOn === true`）不发任何 thinkingConfig（关闭是 no-op）；其余族发 `thinkingBudget:0`。
 *  **该支的受理读数缺口要说明白**：`thinkingBudget:0` 的受理只在 gemini-3.8-flash 上取到，而它属强制思考族、
 *  永远不会收到这个字段；真正会收到的四条 pro/flash 行在 2026-12-01 当期 key 下均 404（不可达）⇒ 这一支的
 *  受理**无真实上游读数**，与那四行的 off 宣称同属未验证，待可达时重测（台账续起）。 */
export function googleThinkingOff(spec) {
  if (spec?.thinkAlwaysOn === true) return null
  return { thinkingBudget: 0 }
}

/** 有效 off 路径（「何时可宣称 OFF」判据本体，单源 = `MODEL-SPECS.md` §4）——由 `thinkOffShape` 派生（防两处漂移）：
 *  `null` 形只有 effort 族的载荷门据它补发 `reasoning_effort:"none"` ⇒ 须枚举含 `"none"`
 *  （无枚举 / 无 `none` ⇒ 形不发任何字段）；`{type:"disabled"}` 形 ⇒ 达载荷层。
 *  两形共门 = `thinkAlwaysOn !== true`（服务端强制族：形被拒 / 恒思考 ⇒ 无效）。 */
export function thinkOffPath(spec) {
  if (spec?.thinkAlwaysOn === true) return false
  if (thinkOffShape(spec) === null) return (spec?.reasoningEffortEnum ?? []).includes("none")
  return true
}

/** 有效思考模式（判据本体 = `docs/core/design/AGENT-LOOP.md` §5.4 的判定次序）：
 *  这一轮请求会不会真的带思考 —— 判据是「服务端的有效模式」，不是「UI 显成什么」。
 *  输入 `modelParams` = **设置层的模型语义参数**（`thinking` ∥ `reasoningEffort` 两键的实际值；2026-12-03 批起不再是渠道条目属性）、`spec` = 核规格（可为 `null`）。
 *  次序（自上而下，先命中先返回）：
 *   ① `thinkAlwaysOn === true` 或非空且非 `"none"` 的 `reasoningEffort` ⇒ `true`（显式要思考 / 服务端强制）；
 *   ② `reasoningEffort === "none"` ∥ `thinking.type === "disabled"` ⇒ `false`（两枚显式 off 形）；
 *   ③ `thinking === null` 且该族的 off 形本来就是 `null`（`spec.thinkApi === "effort"`）且 `thinkOffPath(spec)` 为真
 *      ⇒ `false`——只有 effort 族有资格把 `null` 读成关闭：它的 off 形 = 置 `null` + 删 effort，且枚举含 `"none"`
 *      时载荷层才补发 `reasoning_effort:"none"`（`provider/core.mjs` 的支），此时它才是有效关闭；
 *   ④ 其余 ⇒ `true`：没有任何 off 证据就不按「已关思考」静默省键（kimi 式 `thinking:null` 而枚举无 `none`、
 *      以及 type 族的 `thinking:null`——`null` 不是它的 off 形，载荷层的 `if (modelParams?.thinking)` 会跳过它、
 *      服务端默认照旧思考——两处都落这一支）。
 *  边界：两个参数都必须显式传入；`null` 是合法实参（没有设置对象 ∥ 未声明族），`undefined` 点名报错，不补默认。
 *  2026-12-03 批（台账 #133）：第一参 = **模型语义参数对象**（会话 `modelParams`），不再是 provider 渠道条目
 *  ——模型参数不再是渠道属性（用户裁定「不应该有任何 provider 级别的模型参数」）。 */
export function isThinkingRequest(modelParams, spec) {
  if (modelParams === undefined) throw new Error("isThinkingRequest: modelParams is required — 传设置层的模型语义参数对象（没有时传 null），本函数不替调用方补默认")
  if (spec === undefined) throw new Error("isThinkingRequest: spec is required — 传该族的规格（未声明的族传 null），本函数不替调用方补默认")
  const effort = modelParams?.reasoningEffort
  if (spec?.thinkAlwaysOn === true) return true
  if (typeof effort === "string" && effort.trim() !== "" && effort !== "none") return true
  if (effort === "none") return false
  if (modelParams?.thinking?.type === "disabled") return false
  // `null` 只有 effort 族读得成关闭（它的 off 形就是 null + 删 effort）；type 族的 off 形是 {type:"disabled"}，
  // 收到 null 只表示「没配」——载荷层 `if (modelParams?.thinking)` 会跳过它、服务端照旧思考，不能据此判合规省键。
  if (modelParams?.thinking === null && spec?.thinkApi === "effort" && thinkOffPath(spec)) return false
  return true
}

/** advisor 推理档写面三态（**写语义单源** —— 由 VSC `settings-panel-write.mjs` 的 `applyAdvisorEffort` 上提；B10 S11：
 *  桌面主侧 ∕ VSC 写面两端同引，零副本）：`advisor` 对象原地作用于 `{ thinking, reasoningEffort }` 两键 ——
 *  ① `"none"`（关思考）⇒ `thinking = thinkOffShape(spec)`（族别 off 形）+ 删 `reasoningEffort`；
 *  ② 非空档字面 ⇒ `reasoningEffort = 值` + 清 off 形残记（`thinking` 为 `null` 字面 ∕ `{type:"disabled"}`
 *     两 off 形皆清 —— 选档即要思考，B10 S11 收正：源式只清 `null` 字面，type 族 off 形残留会压过档位读回）；
 *  ③ 其余（空 ∕ 非串 = 中性）⇒ 删 `reasoningEffort` + 清 off 形残记（读回中性 —— 同上收正）。
 *  写后投影恒等（读回 = 所选：off 形 ⇒ `"none"`；字面档 ⇒ 该档；两清 ⇒ 中性）。*/
export function applyAdvisorEffort(advisor, value, spec) {
  const target = advisor !== null && typeof advisor === "object" && !Array.isArray(advisor) ? advisor : {}
  const offish = target.thinking === null || target.thinking?.type === "disabled"
  if (value === "none") {
    target.thinking = thinkOffShape(spec)
    delete target.reasoningEffort
  } else if (typeof value === "string" && value.trim()) {
    target.reasoningEffort = value.trim()
    if (offish) delete target.thinking
  } else {
    delete target.reasoningEffort
    if (offish) delete target.thinking
  }
  return target
}
