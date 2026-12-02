/**
 * model-context.mjs — 模型上下文解析的运行时事实面（`PROVIDER.md` §6.15 · 解析链 L1/L2 两层来源）。
 *
 * 组成三件：模块级 `baseURL → (归一 id → 条目表)` 只读缓存 · 键归一（末段 + 小写）· 值域校验
 * （`positiveInt` 只认 number；`nonNegativeIntValue` / `positiveIntValue` 另收十进制整数文本，供配置计数值与 `config.modelContext` 归一用）。
 * 本地 import 只有一个零依赖档 `config-warn.mjs`（告警出口闸）——它零 import，所以本档不成环。
 *
 *  - L1 `config.modelContext[模型]`（人工声明，**K** 单位）→ `manualContextK`（返 K）
 *  - L2 `/models` 自报窗口（**token**）→ `listedContextTokens`（返 token）
 *  - L2 `/models` 自报输出上限（**token**）→ `listedOutputTokens`（返 token）
 * 同一份自报里的两个量（窗口预算 / 单次输出天花板）住两张表、两条读面，一个端报窗口不代它报输出上限。
 * 单位进函数名：乘点唯一在 `model-specs.mjs`（L1 ×1024，L2 不乘）——读函数名即知单位。
 *
 * 缓存触发 = 既有列表拉取（写面只在 `provider/list-models.mjs` 成功返回时调 `recordListedContext`）：
 * 六个消费面本来就要拉列表，顺带把窗口留在核里，**零新增请求**（D2）。读面是同步纯查表：未命中返
 * `null`、调用侧落下一层，永不抛、永不等待（R28）。
 *
 * 键归一 = 末段 + 小写（规则单源 = `PROVIDER.md` §6.9）：`qwen/ZHIPU/GLM-5.3` ⇒ `glm-5.3`。
 * **本面算子 = 末段相等**（不是前缀）：用户键 `glm-5.3` 不命中模型 `glm-5.3-flashx`（R29③）。
 * 同侧两条键归一后相撞 = 同一模型的两种写法 ⇒ **命中即取**（对象键序 ∥ 列表序第一条，不排序、
 * 不比较；R29④）——不拒、不告警、不落下一层。
 */

import { warnConfig } from "./config-warn.mjs"

/** 值域校验单点（L1 K ∥ L2 token 共用谓词）：正整数才收，其余一律 `null`（= 未提供）。
 *  只认 `number`——写面交互输入是字符串，须先 `Number(String(v).trim())` 再判（调用侧责任）。 */
export function positiveInt(v) {
  return typeof v === "number" && Number.isInteger(v) && v > 0 ? v : null
}

/**
 * 配置计数值的**唯一**取值域谓词（`CONTEXT-COMPACTION.md` §1「保留窗与跨轮清理」∥ §2.2）：
 * 数字或数字串、有限非负整数 ⇒ 该数；其余（负数 ∥ 小数 ∦ 非数字 ∥ 布尔 ∥ 对象 ∥ `null` ∥ 空串）⇒ `null`。
 * `agent.compactThreshold` / `agent.keepToolTurns` / `config.modelContext` 与三端输入面共用这一份，另写一个
 * 等价判断就是同一规则的第二个实现（改一处、别处不跟，正是不一致的老路）。
 * 数字串按十进制整数文本收（`"1e3"` ∥ `"0x10"` ∥ `"+5"` 一律 `null`）：配置里手写的这两种形是笔误，
 * 静默转数会把「想写哪个量」藏起来。空串先返回 `null`——`Number("")` 是 0，不先判就变成一个合法的 0。
 *
 * **本体的家为什么是本档**（2026-11-29，批 `2026-11-29-providers-context-predicate` / 台账 #52）：
 * 调用面已经跨到 `config-io.mjs`（装载期的 `resolveProviders`）与 `model-specs.mjs`（L1 读面），
 * 而 `config-io` **不能** import `window-policy`——`window-policy` → `config-defaults` → `config-io` 是现存的
 * 导入环，`config-defaults` 在顶层读 `configDir`，config-io 作为入口时该绑定还在 TDZ。本档唯一的本地 import 是零依赖的 `config-warn.mjs`（告警出口），
 * 两侧引它都不会成环；`window-policy.mjs` 以 import + re-export 转口，既有导入面（`config.mjs` 第 56 行等）逐字不变。
 */
export function nonNegativeIntValue(raw) {
  if (typeof raw === "number") return Number.isFinite(raw) && Number.isInteger(raw) && raw >= 0 ? raw : null
  if (typeof raw !== "string") return null
  const text = raw.trim()
  if (!/^\d+$/.test(text)) return null
  const num = Number(text)
  return Number.isFinite(num) && Number.isInteger(num) && num >= 0 ? num : null
}

/** 计数值的正整谓词（同上，`> 0` 一支）：`"0"` ∥ 负数 ∥ 小数 ∥ `"1e3"` ∥ `"0x10"` ∥ 空串 ⇒ `null`。
 *  装载期 `agent.contextCaps` 循环、`/config` 写支、`resolveContextCaps`、`contextCapTokens`、`config.modelContext` 归一五处共调这一份。 */
export function positiveIntValue(raw) {
  const n = nonNegativeIntValue(raw)
  return n === null || n <= 0 ? null : n
}

/** 模型名归一（末段 + 小写——§6.9 三面同一把尺子）。非串归一等价空串（脏载不抛）。 */
export function normalizeModelKey(name) {
  const m = (typeof name === "string" ? name : "").toLowerCase()
  const slash = m.lastIndexOf("/")
  return slash >= 0 ? m.slice(slash + 1) : m
}

function normalizeBaseURL(baseURL) {
  return (typeof baseURL === "string" ? baseURL : "").replace(/\/+$/, "")
}

/** 告警一次（模块级去重键）——本模块唯一告警出口；去重键决定「一次」的射程。
 *  出词经 `config-warn.mjs` 的 `warnConfig`：stderr 不是终端时静默（出口判据见 `CONFIG.md` §2.4）。 */
const warned = new Set()
export function warnContextOnce(key, message) {
  if (warned.has(key)) return
  warned.add(key)
  warnConfig(message)
}

// ─── L2 缓存：归一 baseURL → (归一 id → 条目表) ───────────────────────────────────
// 键 = 归一后的 baseURL（列表是端点的事实，不是本地别名的事实——探针目标常缺 name）。
// 写 = 每次成功拉取**整条替换**（不合并）：列表不再报某模型 ⇒ 该模型回到 L4；拉取失败不写、
// 不清空上次成功值（上次自报比静态表更接近事实）。归一索引在写时建好 ⇒ 读面是一次 `Map` 查表
// （同键多条目 = 末段相撞，读面取列表序第一条——R29④）。
const listedByEndpoint = new Map()
// 同一份自报里的另一个量：窗口是 prompt + output 的总预算，输出上限是单次回答的天花板。
// **两表同生同灭**：一次成功拉取就整条替换，两条读面互不代偿。
const listedOutputByEndpoint = new Map()

/** 条目表构建（两表共用一个函数：同形同建，两条读面的归一与撞键口径不会漂成两份）。 */
function indexOf(entries) {
  const index = new Map()
  for (const [id, value] of entries ?? []) {
    if (typeof id !== "string" || !id) continue
    const tokens = positiveInt(value)
    if (tokens === null) continue
    const key = normalizeModelKey(id)
    if (!key) continue
    const bucket = index.get(key)
    if (bucket) bucket.push({ id, tokens })
    else index.set(key, [{ id, tokens }])
  }
  return index
}

/** L2 写面（唯一入口）：记录一个端点的列表自报表。`windows` / `outputs` 都是 `Map<id, tokens>`
 *  或 `[id, tokens]` 可迭代（Map ∥ 数组）；非法值当场丢弃（= 该模型列表未报）。空表也写入
 *  ——「这次一条都没报」是事实；传 `undefined` 与传空表同判（两表都落成空索引，读面落下一层）。 */
export function recordListedContext(baseURL, windows, outputs) {
  const base = normalizeBaseURL(baseURL)
  if (!base) return
  listedByEndpoint.set(base, indexOf(windows))
  listedOutputByEndpoint.set(base, indexOf(outputs))
}

/** L2 读面：列表自报窗口（token，不乘）。未报 ⇒ `null`（落下一层）；同端点两 id 末段相撞
 *  ⇒ 取列表序第一条即用（同一模型，R29④——不排序、不比较、不告警）。 */
export function listedContextTokens(provider) {
  const base = normalizeBaseURL(provider?.baseURL)
  const target = normalizeModelKey(provider?.model)
  if (!base || !target) return null
  const bucket = listedByEndpoint.get(base)?.get(target)
  return bucket ? positiveInt(bucket[0].tokens) : null
}

/** L2 读面（输出上限）：列表自报的单次输出天花板（token，不乘）。未报 ⇒ `null`（落回静态表档）。
 *  与 `listedContextTokens` 同形但**不同表**：一个端报窗口不代它报输出上限。 */
export function listedOutputTokens(provider) {
  const base = normalizeBaseURL(provider?.baseURL)
  const target = normalizeModelKey(provider?.model)
  if (!base || !target) return null
  const bucket = listedOutputByEndpoint.get(base)?.get(target)
  return bucket ? positiveInt(bucket[0].tokens) : null
}

/** L1 读面：`config.modelContext[模型]` 人工声明（K 单位）。未声明 ∥ 值非法 ⇒ `null`
 *  （落下一层）；两条键归一后相同 = 同一模型的两种写法 ⇒ 取对象键序第一条即用（R29④——
 *  不排序、不比较、不告警）。值非法在装载期已告警一次（`config.mjs`），此处只判不告（热路径）。
 *  `settings` = 整份 config（读 `modelContext`；缺 ⇒ 未声明）。声明住设置层顶层，不随渠道条目走
 *  （用户 2026-12-03 裁定：模型窗口声明不属于渠道）。 */
export function manualContextK(provider, settings) {
  const table = settings?.modelContext
  if (!table || typeof table !== "object" || Array.isArray(table)) return null
  const target = normalizeModelKey(provider?.model)
  if (!target) return null
  for (const [key, value] of Object.entries(table)) if (normalizeModelKey(key) === target) return positiveInt(value)
  return null
}

/** 测试缝：清空 L2 缓存 + 告警去重（单元档用；生产零调用）。 */
export function _resetModelContextForTest() {
  listedByEndpoint.clear()
  listedOutputByEndpoint.clear()
  warned.clear()
}
