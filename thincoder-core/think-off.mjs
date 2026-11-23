/**
 * think-off.mjs — off 形族的单一实现源（叶档：零 import 纯函数）。
 *
 * 单一来源 = `docs/core/design/MODEL-SPECS.md`：写面取形 = §16.2 / §15.4-2 族别判据表；
 * 「有效 off 路径」判据 = §16.4。四处生产者（CLI `/think` · CLI `/advisor` · VSC 主模型面
 * `reasoning-mode.mjs` · VSC 面板写面 `settings-panel-write.mjs`）一律消费本档（端引核零副本——
 * 副本即漂移源：VSC 全族一形 `null` 与 CLI 自定义族支 `undefined` 两处漂移已实证，§16.1-③）。
 */

/** 写面取形（§15.4-2 族别判据的单一实现）：`spec → null | { type:"disabled" }`。
 *  effort 族（`thinkApi === "effort"`）⇒ `null`——载荷层 off 门首款要求 `thinking === null`
 *  （单源 = `doc:PROVIDER.md:§6.12`；`{type:"disabled"}` 不开门 ⇒ 关思考静默失效）；
 *  其余（type 族默认 / 自定义开值族）⇒ `{ type: "disabled" }`——type 机制原生 off 形。 */
export function thinkOffShape(spec) {
  return spec?.thinkApi === "effort" ? null : { type: "disabled" }
}

/** 有效 off 路径（「何时可宣称 OFF」判据本体 = §16.4）——由 `thinkOffShape` 派生（防两处漂移）：
 *  `null` 形只有 effort 族的载荷门据它补发 `reasoning_effort:"none"` ⇒ 须枚举含 `"none"`
 *  （无枚举 / 无 `none` ⇒ 形不发任何字段，§16.4 表「effort 族」行）；`{type:"disabled"}` 形 ⇒ 达载荷层。
 *  两形共门 = `thinkAlwaysOn !== true`（服务端强制族：形被拒 / 恒思考 ⇒ 无效，§16.3 / §16.4 表「服务端强制族」行）。 */
export function thinkOffPath(spec) {
  if (spec?.thinkAlwaysOn === true) return false
  if (thinkOffShape(spec) === null) return (spec?.reasoningEffortEnum ?? []).includes("none")
  return true
}

/** 有效思考模式（判据本体 = `docs/core/design/AGENT-LOOP.md` §5.4 的判定次序）：
 *  这一轮请求会不会真的带思考 —— 判据是「服务端的有效模式」，不是「UI 显成什么」。
 *  输入 `provider` = 该渠道的描述子（`thinking` ∥ `reasoningEffort` 两键的实际值）、`spec` = 核规格（可为 `null`）。
 *  次序（自上而下，先命中先返回）：
 *   ① `thinkAlwaysOn === true` 或非空且非 `"none"` 的 `reasoningEffort` ⇒ `true`（显式要思考 / 服务端强制）；
 *   ② `reasoningEffort === "none"` ∥ `thinking.type === "disabled"` ⇒ `false`（两枚显式 off 形）；
 *   ③ `thinking === null` 且该族的 off 形本来就是 `null`（`spec.thinkApi === "effort"`）且 `thinkOffPath(spec)` 为真
 *      ⇒ `false`——只有 effort 族有资格把 `null` 读成关闭：它的 off 形 = 置 `null` + 删 effort，且枚举含 `"none"`
 *      时载荷层才补发 `reasoning_effort:"none"`（`provider/core.mjs` 的支），此时它才是有效关闭；
 *   ④ 其余 ⇒ `true`：没有任何 off 证据就不按「已关思考」静默省键（kimi 式 `thinking:null` 而枚举无 `none`、
 *      以及 type 族的 `thinking:null`——`null` 不是它的 off 形，载荷层的 `if (provider.thinking)` 会跳过它、
 *      服务端默认照旧思考——两处都落这一支）。
 *  边界：两个参数都必须显式传入；`null` 是合法实参（没有渠道 ∥ 未声明族），`undefined` 点名报错，不补默认。 */
export function isThinkingRequest(provider, spec) {
  if (provider === undefined) throw new Error("isThinkingRequest: provider is required — 传该渠道的描述子（没有渠道时传 null），本函数不替调用方补默认")
  if (spec === undefined) throw new Error("isThinkingRequest: spec is required — 传该族的规格（未声明的族传 null），本函数不替调用方补默认")
  const effort = provider?.reasoningEffort
  if (spec?.thinkAlwaysOn === true) return true
  if (typeof effort === "string" && effort.trim() !== "" && effort !== "none") return true
  if (effort === "none") return false
  if (provider?.thinking?.type === "disabled") return false
  // `null` 只有 effort 族读得成关闭（它的 off 形就是 null + 删 effort）；type 族的 off 形是 {type:"disabled"}，
  // 收到 null 只表示「没配」——载荷层 `if (provider.thinking)` 会跳过它、服务端照旧思考，不能据此判合规省键。
  if (provider?.thinking === null && spec?.thinkApi === "effort" && thinkOffPath(spec)) return false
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
