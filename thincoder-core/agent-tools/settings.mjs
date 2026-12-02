/**
 * settings tool — agent-side configuration adjustment (SETTINGS-TOOL.md, 2026-09-05).
 * 用户裁定：全量 config.json 任意键（点分路径）+ 单工具多动作 list/get/set + 双端同批。
 * 语义：set = 写盘（config.json——磁盘真相最小化：只写被设的键——默认值不固化）+
 * 热应用（ctx.agent.config 内存对象立即更新——回合边界键下回合生效）。
 * `null` = **显式清除 ⇒ 删键**（盘删键 + 内存回填 `DEFAULTS` 默认值——全端同形；SETTINGS-TOOL.md §2.3）。
 * 护栏：敏感键（路径段命中词表 apiKey/key/token/secret/password/authorization/auth/cookie/credential
 * （含**段内复合名**——`refreshToken` ∕ `clientSecret` ∕ `privateKey` 类 camelCase ∕ 前缀复合；
 * #677 · I13），或段名 headers/env 整族）回显/错误文本永不出现明文
 * （••••（masked）——防密钥泄漏进会话历史/trace）；已知键类型校验——非 null 叶子类型表
 * 自动派生自 config.mjs DEFAULTS（不手写防漂移——F-S1.5/N-S1.5）；null 默认值键与同族键
 * 走显式形状表（_NULL_LEAF_SHAPES 相等面 / _SIBLING_SHAPES 存在性面——按各自真实消费形态
 * 校验，完备性机械锁 + 一次性警告；SETTINGS-TOOL.md §8）；set 侧效走审批门（dispatch 动作级分类）。
 */
import { DEFAULTS, WORK_MODES, bindProviderContextPolicy, configPath, promoteAgentViews, resolveWorkMode, setConfigWorkMode, writeConfigAtomic } from "../config.mjs"
import { DESC } from "../tools/shared.mjs" // #15 描述外置：文本单点 = tool-docs/settings.md

/** 敏感键段判定（完整点分路径的段级匹配——两句取或：词表段 ∨ 开口键族段；SETTINGS-TOOL.md §2.4）。
 *  #677 · I13（C2 裁定 · D-ST17）：段内复合敏感名入遮——词表句左界扩 `[a-z0-9]`（camelCase 复合，
 *  `refreshToken` ∕ `clientSecret` ∕ `privateKey` 类）；右界仍须段界 ⇒ `maxTokens`（复数）∕
 *  `tokenCount`（敏感词非末位）不误遮；假阳方向安全（只丢值、键名可见）。 */
const SENSITIVE_SEGMENT = /(^|[._-]|[a-z0-9])(api[_-]?key|key|token|secret|password|authorization|auth|cookie|credential)($|[._-])/i
/** 开口键族段判定（headers / env——段名命中 ⇒ 其下全部子键整族遮罩：头名 / 变量名不可枚举） */
const SENSITIVE_FAMILY = /(^|[._-])(headers|env)($|[._-])/i
/** 敏感键遮罩字面（**导出单源**——工具回显 ∕ 桌面 `settings-values.mjs` ∕ VSC `settings.mjs` 三端同源；B10 S13 转 export） */
export const MASKED = "••••（masked）"

/** #58（hygiene-sweep 批）：谓词/标记导出——CLI `/mcp` 表单现值脱敏同源（`cmd-mcp-form.mjs`）。 */
export function isSensitiveKey(path) {
  return SENSITIVE_SEGMENT.test(path) || SENSITIVE_FAMILY.test(path)
}

/* ─── 形状层（第 8 批 2026-09-11——SETTINGS-TOOL.md §8.3；两表结构：相等面 / 存在性面） ─── */

/**
 * null 叶子形状表——唯一「逐键手写形状」面（完备性锁的**相等面**：键集 == _nullLeafPaths(DEFAULTS)）。
 * 表值 = 形状规格：接受集 = 该键真实消费形态 ∪ `null`（显式清除——消费面均有「未设置」态）；
 * 不可消费形态（应用侧读不出写入值）→ 拒绝（违例抛错，磁盘/内存零变化）。
 */
const _NULL_LEAF_SHAPES = {
  defaultModel: { kind: "nonEmptyString", providerModel: true, expects: 'non-empty string ("provider:model" composite)' },
  "agent.subagentModel": { kind: "nonEmptyString", expects: "non-empty string" },
  "agent.goalJudgeModel": { kind: "nonEmptyString", expects: "non-empty string" },
  "agent.planningNextMoves.model": { kind: "nonEmptyString", expects: 'non-empty string ("provider:model" or model name)' },
  "agent.planningNextMoves.reasoningEffort": { kind: "nonEmptyString", expects: "non-empty string (low|medium|high|xhigh)" },
  shell: { kind: "nonEmptyString", expects: "non-empty string" },
  "memory.team": { kind: "team", expects: "object { repo: string, name?, dir? }" },
}

/** 同族/跨端形状表（**存在性断言**——不参与完备性锁的集合相等）。W3 同族：`agent.subagentModels`
 *  默认 `{}` ⇒ 派生表零条目 ⇒ 零约束（字符串被静默忽略——回落 subagentModel）。 */
const _SIBLING_SHAPES = {
  "agent.subagentModels": { kind: "roleMap", expects: "object of role→non-empty string" },
}

/** 派生：递归遍历默认值对象——叶子（非对象/数组值）记 `路径 → typeof 默认值`（旧语义逐字保留：
 *  null 叶子记 "object"，其约束由形状表接管）；数组不递归（下标元素无类型约束——全量域）。 */
function _deriveTypes(obj, prefix = "", out = {}) {
  for (const [k, v] of Object.entries(obj)) {
    const p = prefix ? `${prefix}.${k}` : k
    if (v !== null && typeof v === "object" && !Array.isArray(v)) _deriveTypes(v, p, out)
    else out[p] = Array.isArray(v) ? "array" : typeof v
  }
  return out
}

/** 类型表 = 派生 + 可选 `patch` 覆盖（测试缝——非 null 叶子逐键与派生结果相等；T-S2.15）。 */
function _buildShapeTable(obj, patch = null) {
  const out = _deriveTypes(obj)
  return patch ? Object.assign(out, patch) : out
}
const TYPE_MAP = _buildShapeTable(DEFAULTS)

/** #645 放行面扩族：`null`（显式清除——删键回退默认）可接受者 = `object`（既有）∪ `number` ∕
 *  `boolean`（本批扩）；`string` 类维持拒（消费面无「未设置」态——如 `memory.dbPath`）。 */
const _NULL_CLEARABLE = new Set(["object", "number", "boolean"])

/** null 叶子路径枚举（数组不递归——与派生表同域）。 */
function _nullLeafPaths(obj, prefix = "", out = []) {
  for (const [k, v] of Object.entries(obj)) {
    const p = prefix ? `${prefix}.${k}` : k
    if (v === null) out.push(p)
    else if (typeof v === "object" && !Array.isArray(v)) _nullLeafPaths(v, p, out)
  }
  return out
}

/** 完备性锁（N-S1.5）：未声明的 null 叶子 = 形状表漂移——返回键名 + 一次性警告列出键名。 */
let _shapeWarned = false
function _checkShapeCompleteness(defaults, warn = console.warn) {
  const declared = new Set(Object.keys(_NULL_LEAF_SHAPES))
  const missing = _nullLeafPaths(defaults).filter((p) => !declared.has(p))
  if (missing.length && !_shapeWarned) {
    _shapeWarned = true
    warn(`[settings] null-default keys missing from _NULL_LEAF_SHAPES: ${missing.join(", ")} — declare their real consumption shape`)
  }
  return missing
}
_checkShapeCompleteness(DEFAULTS) // 装载自检——形状表必须覆盖全部 null 叶子（漂移即警告）

/** 值位渲染（错误文本——敏感键命中时遮罩：N-S1.2 / D-S2.4——明文零进错误句）。 */
function _shownValue(path, value) {
  return isSensitiveKey(path) ? MASKED : JSON.stringify(value)
}

function _kindOf(value) {
  return value === null ? "null" : Array.isArray(value) ? "array" : typeof value
}

function _expectsError(path, expects, value) {
  return new Error(`settings set: "${path}" expects ${expects} — got ${_kindOf(value)} (${_shownValue(path, value)})`)
}

/** 形状校验（形状表命中键——`null` 在 _checkKnownKeyValue 已放行）。 */
function _checkShape(path, spec, value) {
  if (spec.kind === "team") {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw _expectsError(path, spec.expects, value)
    if (typeof value.repo !== "string" || !value.repo.trim()) {
      throw new Error(`settings set: "${path}" requires a non-empty "repo" (team layer stays off without it) — got ${_shownValue(path, value)}`)
    }
    for (const k of ["name", "dir"]) {
      if (value[k] !== undefined && (typeof value[k] !== "string" || !value[k].trim())) throw _expectsError(path, spec.expects, value)
    }
    return
  }
  if (spec.kind === "roleMap") {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw _expectsError(path, spec.expects, value)
    for (const v of Object.values(value)) {
      if (typeof v !== "string" || !v.trim()) throw _expectsError(path, spec.expects, value)
    }
    return
  }
  // nonEmptyString —— defaultModel 另加 provider:model 形态面（与 model-ref.mjs 的 `parseModelRef` 同判据；
  // 存在性面不查——D-S2.5）
  if (typeof value !== "string" || !value.trim()) throw _expectsError(path, spec.expects, value)
  if (spec.providerModel) {
    const sep = value.indexOf(":")
    if (sep <= 0 || !value.slice(sep + 1)) throw _expectsError(path, spec.expects, value)
  }
}

/* ─── advisor 写面（本批——D-ST18 ∥ promoted 视图同步；SETTINGS-TOOL.md §2.3 / §2.6） ─── */

/** `agent.advisor.*` ⇄ promoted `advisor.*` 路径映射（写面三条腿的同步面——§2.3）；其它键 ⇒ null。 */
function _promotedAdvisorPath(path) {
  const key = String(path)
  if (key === "agent.advisor") return "advisor"
  if (key.startsWith("agent.advisor.")) return `advisor.${key.slice("agent.advisor.".length)}`
  return null
}

/** D-ST18：advisor 超时的两个写面键只收 `null`（显式清除）∥ 有限正数（ms）。
 *  读面的「非法一律回退默认」是手写 config.json 的兜底，不是写面的许可证——收下 `0` 再回显
 *  「运行中已生效」= D-ST6 要防的静默面。拒绝句点名键与可消费形态。 */
function _checkAdvisorTimeout(value) {
  if (value === null) return
  if (typeof value === "number" && Number.isFinite(value) && value > 0) return
  throw new Error("advisor.timeoutMs must be a finite positive number (ms) or null")
}

/** 档位上下文上限三键（`CONTEXT-COMPACTION.md` §2.1 ∥ `CONFIG.md` §5.6）的写面形状：值是正整数 K。
 *  0 ∥ 负数 ∥ 小数 ∥ 文本一律拒——与装载期回缺省那条谓词（`positiveIntValue`）同一族；逐键与整对象两半写法同判，
 *  键集 = `WORK_MODES` 闭集，表外键不落盘。 */
const _CONTEXT_CAP_PATH = /^agent\.contextCaps\.(tiny|normal|engineering)$/

function _checkContextCapValue(path, value) {
  if (value === null) return
  if (typeof value === "number" && Number.isInteger(value) && value > 0) return
  throw _expectsError(path, "a positive integer in K (e.g. 256 = 256K)", value)
}

function _checkContextCapsTable(value) {
  if (value === null) return
  if (value === undefined || typeof value !== "object" || Array.isArray(value)) {
    throw _expectsError("agent.contextCaps", "an object { tiny, normal, engineering } of positive integers in K", value)
  }
  for (const [key, v] of Object.entries(value)) {
    if (!WORK_MODES.includes(key)) throw _expectsError(`agent.contextCaps.${key}`, `a mode key (${WORK_MODES.join(" / ")})`, v)
    _checkContextCapValue(`agent.contextCaps.${key}`, v)
  }
}

/**
 * 已知键值校验（set 写盘前；违例抛错——磁盘/内存零变化）：
 * ⓪ advisor 写面两键先判（D-ST18：只收 null ∥ 有限正数；整段赋值腿对对象内 timeoutMs 同规则）；
 * ① 形状表命中键（`_NULL_LEAF_SHAPES` / `_SIBLING_SHAPES` **两表都查**——表值 = 形状规格）→ 形状校验
 *    （`null` = 显式清除，放行）；② 非 null 叶子（派生表值 = `typeof` 串）→ 既有语义逐字保留
 *    （`want === "array"` 跳过 / `null` + `want ∈ _NULL_CLEARABLE` 放行——#645 扩 number/boolean）；
 *  ③ 未知键 → 原样通过（全量域）。
 */
function _checkKnownKeyValue(path, value) {
  if (path === "agent.engineering") {
    throw new Error("settings set: agent.engineering is derived from agent.mode and cannot be written directly")
  }
  if (path === "agent.mode" && !WORK_MODES.includes(value)) {
    throw new Error(`settings set: agent.mode expects one of ${WORK_MODES.join(", ")} — got ${_shownValue(path, value)}`)
  }
  if (path === "agent" && value !== null && typeof value === "object" && !Array.isArray(value)) {
    if (Object.hasOwn(value, "engineering")) {
      throw new Error("settings set: agent.engineering is derived from agent.mode and cannot be written through an agent object")
    }
    if (Object.hasOwn(value, "mode") && !WORK_MODES.includes(value.mode)) {
      throw new Error(`settings set: agent.mode expects one of ${WORK_MODES.join(", ")} — got ${_shownValue("agent.mode", value.mode)}`)
    }
    if (Object.hasOwn(value, "contextCaps")) _checkContextCapsTable(value.contextCaps) // 档位上限三键：经 agent 整段写入的腿同判（§2.1 值域）
  }
  if (path === "agent.advisor.timeoutMs" || path === "advisor.timeoutMs") return _checkAdvisorTimeout(value)
  if ((path === "agent.advisor" || path === "advisor") && value !== null && typeof value === "object" && !Array.isArray(value) && "timeoutMs" in value) {
    _checkAdvisorTimeout(value.timeoutMs) // 整段赋值腿（两个段名）：对象内该键同规则校验（§2.6）
  }
  if (_CONTEXT_CAP_PATH.test(path)) return _checkContextCapValue(path, value)
  if (path === "agent.contextCaps") return _checkContextCapsTable(value)
  const spec = _NULL_LEAF_SHAPES[path] ?? _SIBLING_SHAPES[path]
  if (spec) {
    if (value === null) return // 显式清除 = 有效动作（消费面均有「未设置」态——D-S2.3）
    return _checkShape(path, spec, value)
  }
  const want = TYPE_MAP[path]
  if (want && want !== "array") {
    const got = value === null ? "null" : typeof value
    if (got !== want && !(value === null && _NULL_CLEARABLE.has(want))) throw _expectsError(path, want, value)
  }
}

/* ─── 既有工具面 helpers（第 8 批零改动） ─── */

/** 点分路径解析（含数组数字段）——逐段下钻；返回 { ok, value } 或缺失段信息 */
function resolvePath(obj, path) {
  const segs = String(path).split(".")
  let cur = obj
  for (let i = 0; i < segs.length; i++) {
    if (cur === null || typeof cur !== "object" || !(segs[i] in cur)) {
      return { ok: false, reached: segs.slice(0, i).join("."), missing: segs[i], depth: i }
    }
    cur = cur[segs[i]]
  }
  return { ok: true, value: cur }
}

/** 点分路径写入（自动建中间对象——cmd-config 数值项同款）；返回旧值 */
function setKeyPath(obj, path, value) {
  const segs = String(path).split(".")
  let cur = obj
  for (let i = 0; i < segs.length - 1; i++) {
    if (cur[segs[i]] === null || typeof cur[segs[i]] !== "object") cur[segs[i]] = {}
    cur = cur[segs[i]]
  }
  const last = segs[segs.length - 1]
  const old = cur[last]
  cur[last] = value
  return old
}

/** 点分路径删键（#645：`null` = 显式清除 ⇒ 删键——沿桌面 `settings-values.mjs` 同形；缺段 ⇒ 无操作）。 */
function deleteKeyPath(obj, path) {
  const segs = String(path).split(".")
  let cur = obj
  for (let i = 0; i < segs.length - 1; i++) {
    if (cur === null || typeof cur !== "object") return
    cur = cur[segs[i]]
  }
  if (cur !== null && typeof cur === "object") delete cur[segs[segs.length - 1]]
}

/** 递归展平 config 对象（数组下标段形态）→ 排序的 { path, value } 列表 */
function flatten(obj, prefix = "", out = []) {
  for (const [k, v] of Object.entries(obj)) {
    const p = prefix ? `${prefix}.${k}` : k
    if (v !== null && typeof v === "object") flatten(v, p, out)
    else out.push({ path: p, value: v })
  }
  return out.sort((a, b) => (a.path < b.path ? -1 : 1))
}

/** 递归掩码：父对象不敏感、子键敏感时整棵子树替换为 MASKED（Gitee #21）。
 *  只判查询路径本身会让 `get providers` 把 `providers[].apiKey` 明文吐出来——
 *  而工具契约写着「敏感键永不明文回显」；父键不敏感不等于子树安全。 */
function maskDeep(value, prefix) {
  if (value === null || typeof value !== "object") return value
  if (Array.isArray(value)) return value.map((v, i) => maskDeep(v, `${prefix}.${i}`))
  const out = {}
  for (const [k, v] of Object.entries(value)) {
    const sub = `${prefix}.${k}`
    out[k] = isSensitiveKey(sub) ? MASKED : maskDeep(v, sub)
  }
  return out
}

/** 行格式化：`key = value (type)`——敏感键值遮罩（含子树递归） */
function formatLine({ path, value }) {
  // #58（hygiene-sweep 批）：对象值渲染收正（原 `[object Object]`——JSON 化；敏感键仍恒遮）
  const shown = isSensitiveKey(path)
    ? MASKED
    : value !== null && typeof value === "object"
      ? JSON.stringify(maskDeep(value, path))
      : value
  return `${path} = ${shown} (${Array.isArray(value) ? "array" : typeof value})`
}

function parseValue(raw) {
  const s = String(raw)
  try {
    const v = JSON.parse(s)
    // JSON 顶层标量都接受；解析失败（裸字符串）→ 字符串字面
    if (typeof v === "number" || typeof v === "boolean" || v === null || Array.isArray(v) || typeof v === "object") return v
    // "abc"（带引号传的字符串）——JSON.parse 成功但返回字符串：返回**解析值**（去引号）
    // ——两端统一 ①（2026-09-11 用户裁定；SETTINGS-TOOL.md §9.3）。
    return v
  } catch {
    return s // 裸 abc → 字符串字面
  }
}

export function settingsTool(opts = {}) {
  const cfgPath = opts.configPath ?? configPath // 测试注入 tmp 文件；默认全局 configPath

  return {
    name: "settings",
    description: DESC("settings"), // #15 外置：文本单点 = tool-docs/settings.md
    parameters: {
      type: "object",
      properties: {
        action: { type: "string", enum: ["list", "get", "set"], description: "list — full key/value inventory; get <key> — one value; set <key> <value> — persist + hot-apply" },
        key: { type: "string", description: "Dot path into config.json, e.g. agent.maxTurns / traces.enabled / providers.0.model" },
        value: { type: "string", description: "New value for set — parsed as JSON first (true/5/{...}/[...]), otherwise kept as string" },
      },
      required: ["action"],
    },
    readonly: false, // set 是侧效——dispatch 动作级分类放行 list/get
    async execute(args, ctx) {
      const action = args?.action
      if (!["list", "get", "set"].includes(action)) throw new Error(`settings: action must be one of list/get/set — got ${JSON.stringify(action)}`)
      const config = ctx?.agent?.config ?? null
      if (!config) throw new Error("settings: no live agent config (ctx.agent.config missing)")
      if (action === "list") {
        const rows = flatten(config)
        if (rows.length === 0) return "（空配置——无已设置键）"
        return rows.map(formatLine).join("\n")
      }
      if (action === "get") {
        if (!args.key) throw new Error("settings get: key is required (dot path, e.g. agent.maxTurns)")
        const r = resolvePath(config, args.key)
        if (!r.ok) {
          const hint = r.depth === 0 ? "（config 顶层无此键——顶层可用键见 settings list）" : `（父键 ${r.reached || "顶层"} 存在——无 ${r.missing} 子键）`
          throw new Error(`settings get: no such key "${args.key}" ${hint}`)
        }
        return formatLine({ path: args.key, value: r.value })
      }
      // set
      if (!args.key || args.value === undefined) throw new Error("settings set: key and value are required")
      const value = parseValue(args.value)
      const sessionMode = resolveWorkMode(config.agent)
      // 已知键校验（形状表两表都查 + 派生类型表——SETTINGS-TOOL.md §8.3；未知键 JSON 原样）
      _checkKnownKeyValue(String(args.key), value)
      // 写盘（D-F5b：磁盘真相最小化——默认不固化；冲突/畸形抛错，内存不热应用（零虚假成功））+
      // 热应用（内存对象）。#645 写形归一（全端同形）：`null` = 显式清除 ⇒ **盘删键**（回退
      // DEFAULTS）+ 内存删键后回填该键 DEFAULTS 默认值（等价 loadConfig 重载；未登记键 ⇒ 零回填）。
      const r = await writeConfigAtomic(cfgPath, (disk) => {
        if (value === null) deleteKeyPath(disk, args.key)
        else setKeyPath(disk, args.key, value)
      })
      if (!r.ok) throw new Error("config changed on disk concurrently — retry (settings set not applied)")
      const promotedPath = _promotedAdvisorPath(args.key) // `agent.advisor.*` 的 promoted 副本路径（其它键 ⇒ null）
      const fresh = (v) => (v !== null && typeof v === "object" ? structuredClone(v) : v) // DEFAULTS 是共享常量——回填不别名
      if (value === null) {
        deleteKeyPath(config, args.key)
        // `null` 删除腿：副本同子键同删，**不再 re-derive**——promote 会把 config.advisor 旧值带回（§2.3）
        if (promotedPath) deleteKeyPath(config, promotedPath)
        const d = resolvePath(DEFAULTS, String(args.key))
        if (d.ok) {
          setKeyPath(config, args.key, fresh(d.value)) // 回填默认（形状表键默认 null ⇒ 与今日同形）
          if (promotedPath) setKeyPath(config, promotedPath, fresh(d.value)) // 副本与 reload 等价（loadConfig 以 nested 为准）
        }
      } else {
        setKeyPath(config, args.key, value)
        // promoted 视图同步（§2.3）：整段赋值 = `promoteAgentViews` 合并语义；子键 set = **只同步被写的键**。
        // 子键也整段 re-derive 会拿嵌套面上的同名默认值盖回运行面（`DEFAULTS.agent.advisor.guard = false`，
        // 经 `loadConfig` 并进 `agent.advisor`）⇒ `/advisor` 打开的会话级 guard 会被静默关掉，
        // 违反「运行面独有的会话级键在合并中保留」。
        if (promotedPath === "advisor") {
          promoteAgentViews(config) // 整段赋值 = 同一条 promote 规则（合并语义：只覆盖、不删除；非对象段不展开）
        } else if (promotedPath !== null) {
          setKeyPath(config, promotedPath, value) // 子键 set：键级同步（与 null 腿同一种「同一子键」口径）
        }
      }
      // agent.mode persisted here is the new-session default. Keep the existing session's sole
      // mode and its derived boolean unchanged; session commands and host controls switch slots.
      const modeDefaultWrite = args.key === "agent.mode" || args.key === "agent"
      if (modeDefaultWrite) setConfigWorkMode(config, sessionMode)
      // 档位上限是运行面派生视图的输入（`config.agent.contextCaps`；`window-policy` 的每一处读数经 `settings` 尾参现读它）——
      // 2026-12-03 批（用户裁定）：上限表不再挂到 provider 形状的对象上，所以本处重绑只为同步会话档位（`mode`）。
      const capsWrite = String(args.key) === "agent.contextCaps" || _CONTEXT_CAP_PATH.test(String(args.key))
        || (args.key === "agent" && value !== null && typeof value === "object" && !Array.isArray(value) && Object.hasOwn(value, "contextCaps"))
      if (capsWrite) {
        bindProviderContextPolicy(config.provider, config)
        if (ctx.agent.provider) bindProviderContextPolicy(ctx.agent.provider, config)
      }
      const sensitive = isSensitiveKey(String(args.key))
      const shown = sensitive ? MASKED : value
      const suffix = value === null
        ? " — key removed（键已删除——回退默认）"
        : sensitive ? " — stored（值不回显）"
          : modeDefaultWrite ? " — persisted as the new-session default（当前会话不变）"
            : " — persisted + hot-applied（运行中已生效）"
      return `settings set: ${args.key} = ${shown} (${_kindOf(value)})${suffix}`
    },
  }
}

/**
 * 测试缝导出（`_` 前缀——config.mjs `_setConfigPathForTest` 先例；SETTINGS-TOOL.md §8.3 第 6 条）：
 * `_checkShapeCompleteness` = 完备性锁的运行时面（T-S2.14「一次性警告列出键名」的机械断言缝）。
 */
export { _buildShapeTable, _nullLeafPaths, _NULL_LEAF_SHAPES, _SIBLING_SHAPES, _checkKnownKeyValue, _checkShapeCompleteness }
