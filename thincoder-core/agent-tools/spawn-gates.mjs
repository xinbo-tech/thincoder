/**
 * spawn-gates.mjs — M5 委派与 spawn 门新门禁统一落点（ENGINEERING-MODE-V2-MODULE-DELEGATION §2.3）：
 * 全部新增门禁逻辑集中于此——装配点（buildSpawnChild / normalizeFileList）只加 import 调用。
 * 已实现：F2（round 枚举 + 任务书参数门/拼装）· F6（files 声明面拦截谓词）。
 * 2026-10-24（AGENT-LOOP-SUBAGENT.md §6.22）：工程角色零任务书文本参数——八个自由文本键
 *   （键在场即拒）命中即点名拒收；任务书 = 绑定批档、按角色切片（2026-11-15 §8.1：eng-coder 取 §2，
 *   eng-designer 取 §1 + §2）；
 *   非工程角色（explore / plan / coder / tester）保持四项核心 + `scope`。
 * 裁撤（2026-09-17 主 agent 裁定——不落代码）：
 *   - F4 修复轮窄带：全量勘察散文 marker 不可机判（误拒风险不可接受）→ 由 F2 的 round 参数承载轮次语义；
 *   - F5 advisor 角色：advisor 不入 spawn 通道（评审走 advisor 工具）——enum 收正为
 *     explore/eng-designer/eng-coder。
 * 零依赖：本模块零 import（叶子——纯谓词层，无环、无反向依赖）。
 */

/** F2 round 合法值（初始轮 / 修正轮——「派单必带」= 无默认值）。
 * 单源：本档为唯一字面量处——schema 面（`agent-tools/subagent.mjs`）与谓词面（本档）同引用（D2）。
 */
export const ROUND_VALUES = ["initial", "fix"]

/** explore 彻底程度合法值（单源：schema 面与校验面同引用）。 */
export const EXPLORE_THOROUGHNESS_VALUES = ["quick", "medium", "thorough"]

/** 只读轻派单角色（explore / plan）：只需 goal + scope 必填，其余三项可选（传了仍按原序拼入任务书）。 */
const READONLY_LIGHT_ROLES = new Set(["explore", "plan"])

/** 任务书样例内容（供人照抄；不是门的判据——门只判存在 / 类型 / 非空）：非工程角色
 *  = 四项核心 + `scope`（工程角色无任务书文本参数——任务书 = 绑定批档，按角色切片（§8.1））。 */
const TASK_BOOK_CORE_MIN = {
  goal: "实现批准设计（样例任务书——四项核心 + `scope` 齐备）。",
  knownFacts: "设计已评审通过、token 已签发、批次档在册。",
  acceptance: "设计档的验收口径逐条可机验、项目验证链全绿。",
  reportFormat: "交付表 + 文件路径 + 验证命令与结果。",
}

/** 非工程角色样例（核心四项 + `scope`）——explore / plan / coder / tester。 */
export const PLAIN_TASK_BOOK_MIN = { ...TASK_BOOK_CORE_MIN, scope: "只读：相关源 / 设计档；不写任何文件、不碰 bench/。" }

/**
 * F2 round 结构化参数校验（ENGINEERING-MODE-V2-MODULE-DELEGATION §2.2）：
 * round 枚举（initial|fix，必带集合 = eng-coder/eng-designer）。
 * 缺 / 非法 → 抛错（派单缺陷——spawn 机械拒）。
 */
export function validateRoundParam(args) {
  const a = args ?? {}
  const missing = []
  if (!ROUND_VALUES.includes(a.round)) {
    missing.push(a.round === undefined || a.round === null
      ? `round (${ROUND_VALUES.join("|")}) — the structured round parameter`
      : `round ∈ {${ROUND_VALUES.join(", ")}} (got ${JSON.stringify(a.round)})`)
  }
  if (missing.length === 0) return
  throw new Error(
    `Engineering spawn round gate: ${missing.join(" · ")}. ` +
    `The spawn contract requires the structured round parameter (initial|fix); ` +
    `task-book text parameters are refused for engineering roles by a separate gate (rejectEngFreeTextParams) — ` +
    `a missing or invalid round is a dispatch defect and the spawn is refused.`)
}

/** 工程角色名集（单一判据 = 是否有写权 ⇒ 只应有唯一任务来源——AGENT-LOOP-SUBAGENT.md §6.22）。 */
const ENGINEERING_ROLES = new Set(["eng-coder", "eng-designer"])

/** 角色 ∈ 工程角色（任务书 = 绑定批档，按角色切片（§8.1）；零任务书文本参数）。 */
export function isEngineeringRole(role) {
  return ENGINEERING_ROLES.has(role)
}

/** 工程角色拒收的自由文本参数（八名单源）：全部进子代理 input 的自由文本 ⇒ 第二任务来源。
 *  `designPoints` 已从 schema 退役；门取工具入参原对象（未声明键仍可达），故仍在名单内
 *  ——拒收面不依赖 schema 声明。 */
export const ENG_REFUSED_PARAMS = ["goal", "knownFacts", "acceptance", "reportFormat", "scope", "task", "context", "designPoints"]

/** 工程角色必填集合（拒收文案的「还缺什么」面；判据本体 = batchDoc / round / token 各门）。 */
const ENG_REQUIRED_NAMES = {
  "eng-coder": "role · batchDoc (readable) · round · designToken (plus designId when several slots are held)",
  "eng-designer": "role · batchDoc (readable) · round",
}

/**
 * 工程角色任务书门（AGENT-LOOP-SUBAGENT.md §6.22.1）：**键在场即拒**——值全空白也拒
 * （键在场说明派单方仍以为自己在写第二本任务书）。命中即抛，逐键点名并给出必填集合；
 * `designPoints` 另附退役句。非工程角色不经本门（零改）。
 */
export function rejectEngFreeTextParams(args, role) {
  const a = args ?? {}
  const offending = ENG_REFUSED_PARAMS.filter((name) => a[name] !== undefined)
  if (offending.length === 0) return
  const names = offending
    .map((name) => (name === "designPoints"
      ? `${name} (designPoints is retired for every role — write §2, or scope for explore/plan/coder/tester)`
      : name))
    .join(" / ")
  const required = ENG_REQUIRED_NAMES[role] ?? "role · batchDoc (readable) · round"
  throw new Error(
    `Spawn task-channel gate (role='${role}'): ${names}. ` +
    `An engineering spawn carries NO task-book text parameters — the task book is the bound batch record (batchDoc), sliced per role into the spawn system block (eng-coder: §2; eng-designer: §1 + §2). ` +
    `Put everything the child needs into ${role === "eng-designer" ? "the record (§1 rulings bind; §2 is your pen)" : "§2"} before spawning; a thin section earns a bounce, not a supplement. ` +
    `Required for role='${role}': ${required}.`)
}

/**
 * F2 任务书名集（**非工程角色**：core = 四项核心 + fifth = `scope`）。工程角色 = 零任务书
 * 文本参数（§6.22.1），不经本表。
 * 单源：本档为唯一名集处——校验 / 拼装 / 探针夹具校验一律经 `taskBookParamsFor(role)` 派生（D2）。
 * 样例对象 = `PLAIN_TASK_BOOK_MIN`（供人照抄）。
 */
export const TASK_BOOK_PARAMS = {
  core: ["goal", "knownFacts", "acceptance", "reportFormat"],
  fifth: "scope",
}

/** 角色 → 该角色的任务书名集（四项核心 + `scope`；序 = 拼装序：第五项插在 `knownFacts` 之后）。
 *  工程角色返回空集——它们没有任务书文本参数（任务书 = 绑定批档，按角色切片（§8.1））。 */
export function taskBookParamsFor(role) {
  if (isEngineeringRole(role)) return []
  const core = TASK_BOOK_PARAMS.core
  return [...core.slice(0, 2), TASK_BOOK_PARAMS.fifth, ...core.slice(2)]
}

/** 拼装标签（不导出；仅词面，不是判据——无任何匹配读它）。 */
const TASK_BOOK_LABELS = {
  goal: "Goal & why",
  knownFacts: "Known facts",
  scope: "Scope (what to read / what not to touch)",
  acceptance: "Acceptance criteria",
  reportFormat: "Delivery report format",
}

/** 角色 → 该角色的任务书必填名集：工程角色空集；只读轻派单角色（explore / plan）= goal + scope；
 *  写盘/执行角色（coder / tester）= 四项核心 + scope。 */
export function requiredTaskBookParamsFor(role) {
  if (isEngineeringRole(role)) return []
  if (READONLY_LIGHT_ROLES.has(role)) return ["goal", "scope"]
  return taskBookParamsFor(role)
}

/**
 * F2 任务书参数校验（ENGINEERING-MODE-V2-MODULE-DELEGATION §2.2）· **非工程角色**：
 * 必填名集按角色取（explore / plan = goal + scope，其余三项可选；coder / tester = 四项核心 + scope）。
 * 判据只有三条——必填项存在 ∧ typeof string ∧ trim() 非空；可选项若在场须为 string；explore 的
 * thoroughness 若在场须属 EXPLORE_THOROUGHNESS_VALUES。不读内容：无正则、无标题匹配、无双语 marker。
 */
export function validateTaskBookParams(args, role) {
  const a = args ?? {}
  const required = new Set(requiredTaskBookParamsFor(role))
  const allNames = taskBookParamsFor(role)
  const fifth = TASK_BOOK_PARAMS.fifth
  const otherFifth = "designPoints"
  const failed = []
  for (const name of allNames) {
    const v = a[name]
    const isReq = required.has(name)
    if (v === undefined || v === null) {
      if (!isReq) continue
      const hint = name === fifth && a[otherFifth] !== undefined && a[otherFifth] !== null
        ? ` (got ${otherFifth} instead — ${otherFifth} is retired for every role; the fifth parameter here is ${fifth})`
        : ""
      failed.push(`${name} — missing${hint}`)
    }
    else if (typeof v !== "string") failed.push(`${name} — must be a string (got ${typeof v})`)
    else if (isReq && v.trim() === "") failed.push(`${name} — blank (trim() is empty)`)
  }
  if (role === "explore" && a.thoroughness !== undefined && a.thoroughness !== null) {
    if (!EXPLORE_THOROUGHNESS_VALUES.includes(a.thoroughness)) {
      failed.push(`thoroughness ∈ {${EXPLORE_THOROUGHNESS_VALUES.join(", ")}} (got ${JSON.stringify(a.thoroughness)})`)
    }
  }
  if (failed.length === 0) return
  const reqDesc = READONLY_LIGHT_ROLES.has(role)
    ? `goal / scope required (knownFacts / acceptance / reportFormat optional)`
    : `four core parameters (${TASK_BOOK_PARAMS.core.join(" / ")}) plus ${fifth}`
  throw new Error(
    `Spawn task-book gate (role='${role}'): ${failed.join(" · ")}. ` +
    `The task book requires ${reqDesc}; a missing, blank or invalid value is a dispatch defect and the spawn is refused.`)
}

/** 非工程角色任务书 → 子代理任务书文本（**非门禁**，纯拼装）：按 `taskBookParamsFor(role)` 固定序
 * + 标签，空值跳过，`\n\n` 分隔；explore 若传 `thoroughness` 则附深度行。
 * 工程角色名集为空 ⇒ 返回空串（任务书 = 绑定批档，按角色切片（§8.1），运行时不拼装——KD-SC5）。 */
export function composeTaskBookBrief(args, role) {
  const a = args ?? {}
  const parts = []
  for (const name of taskBookParamsFor(role)) {
    const v = a[name]
    if (typeof v === "string" && v.trim() !== "") parts.push(`${TASK_BOOK_LABELS[name]}: ${v.trim()}`)
  }
  if (role === "explore" && typeof a.thoroughness === "string" && a.thoroughness.trim() !== "") {
    parts.push(`Thoroughness: ${a.thoroughness.trim()}`)
  }
  return parts.join("\n\n")
}

/**
 * 写域 basename（**模式无关**——#33 二道防线；`PROJECT-MANIFEST.json` 是项目级状态档，其写门对任何会话生效；设计 docs/core/design/MANIFEST.md §2.5 / KD-M1-14）：
 * PROJECT-MANIFEST.json = M1 项目状态档——写门唯主 agent（`manifest.mjs` `writeManifest` 的
 * `writer` 闸，fail-closed）；本常量 = `files` 声明面**第二道防线**（子代理无法把该路径声明为
 * 写域）。字面量（匹配前已大小写归一；**不** import `MANIFEST_REL`——保本模块「叶子·零 import」
 * 性质；单源指针 = `thincoder-core/manifest.mjs`）。本谓词唯一的一支。
 */
const MANIFEST_BASENAME = "project-manifest.json"

/**
 * F6 files 声明面拦截谓词（ENGINEERING-MODE-V2-MODULE-DELEGATION §2.2）：项目状态档
 * → 收集全部违规后抛合并错误（fail-closed——错误即工具结果 JSON——无排队残留）。目录声明不在本谓词
 * （normalizeFileList 循环内先行拒——错误序不变）。调用点 = normalizeFileList（subagent-scheduler.mjs——
 * 本谓词在循环后跑——目录错误先于本谓词错误）。
 * 产品面路径（含仓根 `scripts/**` · `test/**`）本就该进 `files` 声明面——工程工具面退役后不再有这一臂。
 */
export function rejectParentOwnedPaths(files) {
  const violations = []
  for (const f of Array.isArray(files) ? files : []) {
    const segs = String(f).replace(/\\/g, "/").split("/").filter((s) => s)
    const base = (segs[segs.length - 1] ?? "").toLowerCase()
    if (base === MANIFEST_BASENAME) {
      violations.push(`Manifest file ${f} must not be listed in files — PROJECT-MANIFEST.json is the project state manifest and the main agent is its only writer (M1 write gate); this files-domain check is the second line of defense`)
    }
  }
  if (violations.length > 0) throw new Error(violations.join("\n"))
}
