/**
 * ledger-tools.mjs — 台账**统一入口** `ledger`（action 分派）+ 五旧名弃用壳 + 工具层参数守卫。
 * 自 `ledger-cmd.mjs` 拆出（2026-09-28 守卫族微修批 · 台账 #473）；2026-10-05 统一入口批
 * （台账 #923）合五工具为一：模型面恰一名 `ledger`（两变体同名单对象、schema 窄化——
 * 全量 = depth-0 五 action ∥ 只读 = depth>0 二 action）；旧五名 = code 面弃用壳（不入任何装配面）。
 * 守卫 = **声明派生**（设计档 §3.2 / §11.3：判序① 入参归一 → ② 入口级 action 判（消费 action）→
 * ③ 余键喂该 action 伪工具对象走 P2–P6——声明源 = 前身旧工具 `parameters` 逐字；helper `assertToolArgs`
 * 机制沿用，「零改」面破例 = #1006 批增布尔分支（§13.9））；判于核函数之前 ⇒ 非法入参零写、零库动作、
 * 零 SQLite 原文外泄。
 * 接线：族出口 = `ledger.mjs`（re-export——消费面 agent/family-tools.mjs；旧读二装配面已清零）；
 * 消费侧一律动态 import（`ledger-db.mjs` 静态 import node:sqlite ⇒ W8 契约②）。
 */
import { existsSync } from "node:fs"
import { isAbsolute, dirname, join, resolve } from "node:path"
import { ledgerAdd, ledgerClose, ledgerCloseBatch, ledgerCount, ledgerQuery, ledgerUpdate, ledgerUpdateBatch } from "./ledger-cmd.mjs"
import { QUERY_PAGE_SIZE, noRootMessage, resolveLedgerRoot } from "./ledger-db.mjs"
import { DESC } from "./tools/shared.mjs" // #15 描述外置：文本单点 = tool-docs/ledger.md（DESC 单解析面）

/** 指针值 → 文件路径（剥 `§N` 段号；空值跳过）。 */
const ptrPath = (v) => {
  if (typeof v !== "string") return null
  const p = v.split("§")[0].trim()
  return p || null
}

/** 会话锚供值面（**单源**——`cwdOf` 的缺省起点与上溯上界（`boundary`）同一表达式）：
 *  `ctx.agent.cwd` > `ctx.cwd`（零进程缺省：工具面拿不到给值时当场失败，不换界）。界 = 会话锚（设计档 §3.8「界（单源）· 两面两界」）——
 *  工具面传给 `resolveLedgerRoot` / `openLedger` 的上界恒取本值，不取 `process.cwd()`（desktop / VSC
 *  宿主下两者不同：会话锚才是「不能跑到工作目录以外去」的那道界）。 */
const anchorOf = (ctx) => ctx?.agent?.cwd ?? ctx?.cwd

/** 工具 cwd 供值面：**起点 = 动作目标路径**（`docs/core/requirements/ENGINEERING-MODE-V2-SPEC-MANIFEST.md` 的「解析模型与作用定位」节
 *  「参数按用点解析——动作作用于哪个项目的路径，就取那个项目的档」）。
 *  指针（`task_book` ∥ `req_doc` ∥ `batch`）在场 ⇒ 取该文件所在目录为起点（文件 = 其所在目录）；
 *  无指针的动作（`query` ∥ `count` ∥ 首次建行）才回退会话锚。项目根由核 `resolveLedgerRoot` 推导。 */
const cwdOf = (ctx, ...ptrs) => {
  for (const raw of ptrs) {
    const p = ptrPath(raw)
    if (!p) continue
    return dirname(isAbsolute(p) ? p : join(anchorOf(ctx), p))
  }
  return anchorOf(ctx)
}

/** 起点归一（**单源**——显式 `cwd` 与指针同基底）：显式 `cwd` 在场 ⇒ 相对路径按**会话锚**解析、
 *  绝对路径照用；不在场 ⇒ 按指针 / 会话锚推导（`cwdOf`）。两径同一基底，避免「界 = 会话锚、起点按进程 cwd」
 *  的自相矛盾（锚 ≠ 进程目录的宿主下，相对 `cwd` 否则恒落界外 ⇒ 一律报无根）。 */
const startOf = (ctx, anchor, explicit, ...ptrs) => (explicit != null ? resolve(anchor, explicit) : cwdOf(ctx, ...ptrs))

/** 起点推导无根 ⇒ 抛（设计档 §3.8「无根契约」· **工具面**：空集与「记到别的项目」在回执上无法区分——
 *  静默空集不成立）。判据 = 同一单源 `resolveLedgerRoot`（无第二套上溯）；目录不存在不在此判
 *  （交 `openLedger` 的既有文案——两判据不混）。展示面（`buildScan` ∥ 族发现）不经本函数：
 *  无根 ⇒ `ledger: null` + 零行，不抛。`boundary` = 会话锚（界与 `openLedger` 同一枚）。 */
function assertLedgerStart(start, boundary) {
  if (!existsSync(start)) return
  if (!resolveLedgerRoot(start, boundary)) throw new Error(noRootMessage(start, boundary))
}

// ── 分页（设计档 `LEDGER.md` §7.2「分页」条——`query` 工具面；核仍全量） ───────────────

/** 排序键（§7.2「无时间戳行的位置」）：`updated_at ?? created_at ?? ""`（两列皆空的存量行键 = 空串）。
 *  写入侧 `ledgerAdd` 恒置两列 ⇒ 空串形只来自迁移进来的存量行。定宽 UTC ISO 串（`nowIso`）⇒ 字典序 =
 *  时序，游标按串比较即成立；空串字典序最小 ⇒ 倒序里恒居末位（当最旧处理）。 */
const pageSortKeyOf = (r) => r.updated_at ?? r.created_at ?? ""

/** 倒序比较：排序键倒序，同键按 `id` 倒序（兜底键——同刻多行才有确定次序）。 */
const pageSortDesc = (a, b) => {
  const ka = pageSortKeyOf(a), kb = pageSortKeyOf(b)
  return ka === kb ? b.id - a.id : ka < kb ? 1 : -1
}

/** 游标形判（§7.2「游标形」）：`"<排序键>|<id>"`——首个 `|` 之前是排序键（任意串、可为空），之后是十进制
 *  正整数；不合 ⇒ 拒，**不静默回首页**（静默回退把「游标打错」伪装成「已翻到头」，读的人不会再核第二遍）。
 *  判于 `ledgerQuery` 之前 ⇒ 非法游标零库动作。 */
function parseQueryCursor(raw) {
  const bad = () => new Error(`ledger(query)：cursor 非法：${argPreview(raw)}（应为「<updated_at>|<id>」，照上一页尾行原样传入）`)
  if (typeof raw !== "string") throw bad()
  const sep = raw.indexOf("|")
  const idText = sep < 0 ? "" : raw.slice(sep + 1)
  if (!/^[0-9]+$/.test(idText) || Number.parseInt(idText, 10) <= 0) throw bad()
  return { key: raw.slice(0, sep), id: Number.parseInt(idText, 10) }
}

/** 回显段（§7.2「回显段」）：本页生效的过滤原样带上，形如 `, status:"在途"`；一枚没给 ⇒ 空串（`cursor`
 *  前不留逗号）。**回显是「照抄尾行就翻同一本账」的前提**——不回显则第二页按未过滤全集取行、`<N>` 从过滤集
 *  换成全库，且零报错。`cwd` 同一道理：换锚就换了库。 */
const QUERY_ECHO_KEYS = ["status", "kind", "board", "trigger", "task_book", "cwd", "includeArchived"]
const queryEchoOf = (args) => QUERY_ECHO_KEYS.filter((k) => args[k] != null).map((k) => `, ${k}:${JSON.stringify(args[k])}`).join("")

/** `query` 的状态过滤：显式 `status` 恒胜；缺席时默认只在未决四态上取。
 *  `includeArchived:true` 把归档两态放回来（此时不注入 —— 省略状态 = 全六态，与旧行为同）。
 *  这个默认与 `ledgerCount` 同口径：`count` 一直只数未决四态（`LEDGER.md` §7.1）。 */
const LIVE_STATUSES = ["待讨论", "待设计", "在途", "待核销"]
function statusFilterOf(rest) {
  if (rest.status != null) return rest.status
  return rest.includeArchived === true ? null : LIVE_STATUSES
}

/** 分页切片 + 尾行（§7.2「回执逐字」四态）。`rows` = 核返回的**全量**行集（本函数不读库；排序在副本上
 *  就地做，核的 `ORDER BY id` 零改）：`<N>` = 同一行集的长度（不另跑 `count`——两数出自同一次读，不会互相
 *  打架）；`<P>` / `<A>–<B>` = 同一行集的序号；`cursor` 越过末行 ⇒ 本页空（与「候选集空」同一行）。 */
function queryPageOf(rows, cursor, echo) {
  const ordered = [...rows].sort(pageSortDesc)
  const total = ordered.length
  const hit = cursor ? ordered.findIndex((r) => { const k = pageSortKeyOf(r); return k < cursor.key || (k === cursor.key && r.id < cursor.id) }) : 0
  const from = hit < 0 ? total : hit
  const page = ordered.slice(from, from + QUERY_PAGE_SIZE)
  if (page.length === 0) return { page, tail: `共 ${total} 行 · 本页无行` }
  const span = `第 ${Math.floor(from / QUERY_PAGE_SIZE) + 1} 页（第 ${from + 1}–${from + page.length} 行，按 updated_at 倒序）`
  if (from + page.length >= total) return { page, tail: `共 ${total} 行 · ${span}· 已到末页` }
  const last = page[page.length - 1]
  return { page, tail: `共 ${total} 行 · ${span}· 下一页：ledger({action:"query"${echo}, cursor:"${pageSortKeyOf(last)}|${last.id}"})` }
}

// ── 工具层参数守卫（设计档 §3.2 · 2026-09-27 快车道修复 · Gitee #IKIQGK / 台账 #472） ──

/** 值预览（P1–P5 文案的 `<预览>`——设计档 §3.2）：`JSON.stringify`，超 80 字符截断加 `…`
 *  （`undefined` 无 JSON 形 ⇒ 取文本形）。 */
const argPreview = (v) => {
  const s = JSON.stringify(v) ?? String(v)
  return s.length > 80 ? `${s.slice(0, 80)}…` : s
}

/** 枚举取值域文本（P3 / P5 文案同源）。 */
const enumText = (values) => `{${values.join(", ")}}`

/** P3 后缀（声明派生）：枚举字段带取值域 / 非枚举必填串带「非空字符串」/ 数字字段仅「必填」
 *  （`domain` = 按形条件判据给出的取值域——`whenPresent.enum` 优先于基本形）。 */
const requiredSuffix = (spec, domain) => (domain ? `；取值 ∈ ${enumText(domain)}` : spec.type === "string" ? "；非空字符串" : "")

/** 值非空字段（P6 字段级：空串 / 全空白 ⇒ 拒——声明面不表达值级判据，与 `title` 同源一处）。 */
const NON_EMPTY_FIELDS = ["title", "resume_when"]

/**
 * 工具层参数守卫（设计档 §3.2 · Gitee #IKIQGK / 台账 #472）：判序 P1–P7，文案逐字 = §3.2 模板；
 * 消费工具自身声明派生（`required` / `type` / `enum` / `oneOfRequired` / `whenPresent`——枚举 / 必填 /
 * 类型 / 组判据不在守卫内复写）；只判不改（零缺省填充 / 零类型转换 / 零文本改写），返回入参对象
 * （唯一归一 = 判序① 的缺省 / `null` ⇒ `{}`）。非法 ⇒ throw——判于核函数之前（零写、零库动作）。
 * 按形条件判据（`whenPresent`）：`when` 字段在本笔入参**在场**（非 `null`）⇒ 该条生效（`required` 按
 * P3 判、`enum` 按 P5 判并取代基本形取值域）；不在场 ⇒ 本条不生效、按基本形判。
 */
function assertToolArgs(tool, args) {
  const name = tool.name
  const decl = tool.parameters ?? {}
  const props = decl.properties ?? {}
  const fields = Object.keys(props)
  // 组判据两键居声明条目顶层（不入 `parameters`——自定义键不随声明交模型 / provider）
  const conditional = tool.whenPresent ?? []
  // P1：入参缺省 / `null` ⇒ 视作 `{}`；非对象（数组 / 标量）⇒ 拒
  if (args == null) args = {}
  else if (typeof args !== "object" || Array.isArray(args)) throw new Error(`${name}：参数须为对象（收到 ${argPreview(args)}）`)
  // P2：未知键 ⇒ 拒（判序先于缺参——typo 键先给可用参数集）
  const unknown = Object.keys(args).filter((k) => !Object.hasOwn(props, k))
  if (unknown.length > 0) throw new Error(`${name}：未知参数：${unknown.join(" / ")}（可用参数 = ${fields.join(" / ")}）`)
  // P3–P6：逐字段（声明序）——缺失（必填；显式 `null` 同判）→ 类型 / 枚举 → 值非空
  for (const field of fields) {
    const spec = props[field]
    const value = args[field]
    const rule = conditional.find((c) => c.field === field && args[c.when] != null)
    const required = rule?.required ?? (decl.required ?? []).includes(field)
    const domain = rule?.enum ?? spec.enum
    if (value === undefined || value === null) {
      if (required) throw new Error(`${name}：${field} 缺失（必填${requiredSuffix(spec, domain)}）`)
      continue // 可空字段 `null` ⇒ 放行（≡ 略去——与 `patch.x ?? 行值` 既有语义同源）
    }
    if (domain) {
      if (!domain.includes(value)) throw new Error(`${name}：${field} 非法：${argPreview(value)}（取值 ∈ ${enumText(domain)}）`)
    } else if (spec.type === "string" && typeof value !== "string") {
      throw new Error(`${name}：${field} 非法：${argPreview(value)}（应为字符串）`)
    } else if (spec.type === "number" && typeof value !== "number") {
      throw new Error(`${name}：${field} 非法：${argPreview(value)}（应为数字）`)
    } else if (spec.type === "boolean" && typeof value !== "boolean") {
      throw new Error(`${name}：${field} 非法：${argPreview(value)}（应为布尔）`)
    }
    if (NON_EMPTY_FIELDS.includes(field) && typeof value === "string" && value.trim() === "") {
      throw new Error(`${name}：${field} 为空（${required ? "必填；" : ""}非空字符串）`)
    }
  }
  // P7：组判据（声明派生 `oneOfRequired`）——组内恰携其一 ⇒ 过；同携 / 双缺 ⇒ 拒
  for (const group of tool.oneOfRequired ?? []) {
    if (group.filter((f) => args[f] != null).length === 1) continue
    const received = Object.fromEntries(group.map((f) => [f, args[f] ?? null]))
    throw new Error(`${name}：${group.join(" ∥ ")} 须恰携其一（收到 ${argPreview(received)}）`)
  }
  return args
}

// ── 统一入口（设计档 §11.2 / §11.3） ─────────────────────────────────────────

/** action 枚举（全量 / 只读两变体；顺序 = 文档与按钮序）。 */
const FULL_ACTIONS = ["add", "update", "close", "query", "count"]
const READ_ACTIONS = ["query", "count"]

/** cwd 参数描述（五前身声明同文——文本单点）。 */
const CWD_DESC = "The action's target path. The project root is the nearest ancestor directory holding a `PROJECT-MANIFEST.json`. A ledger file on disk does not make a project. A workspace with several roots and no project directory is reported with the candidates. The search never descends into a sub-project. The ledger is stored per project root in the user data directory, outside the work tree. A relative path resolves against the session anchor; no project is attached outside that boundary. Default: the session anchor"

/** 各 action 声明条目（= 前身旧工具 `parameters` 逐字；伪工具对象守卫 + 弃用壳共用单源）。
 *  `parameters` 内的键 = 交模型 / provider 的那一份声明；**组判据两键（`oneOfRequired` / `whenPresent`）
 *  居本条条目顶层、不入 `parameters`**——自定义键不随声明外泄（provider 面零风险），守卫仍只读声明。 */
const ACTION_SPECS = {
  add: {
    parameters: {
      type: "object",
      required: ["kind", "title"],
      properties: {
        cwd: { type: "string", description: CWD_DESC },
        kind: { type: "string", enum: ["requirement", "tech_todo"], description: "What kind of row to open — required on add." },
        title: { type: "string", description: "The row's title — required on add." },
        board: { type: "string", description: "The owning board — a requirements document name (optional)." },
        req_doc: { type: "string", description: "Requirements-document pointer (optional)." },
        task_book: { type: "string", description: "Task-book pointer (optional). Required while the row is 在途 or 待核销 — the ledger CHECK enforces it." },
        evidence: { type: "string", description: "Minimal evidence line (optional)." },
        trigger: { type: "string", enum: ["归批", "条件", "认账不排期"], description: "Tech-todo trigger — one of the `enum` values (optional)." },
        resume_when: { type: "string", description: "Resume condition sentence (optional): one sentence for rows whose trigger is the conditional-resume kind, plus an optional anchor `@YYYY-MM-DD` or `@<event name>`. A blank or whitespace-only value is refused." },
      },
      additionalProperties: false,
    },
  },
  update: {
    parameters: {
      type: "object",
      properties: {
        cwd: { type: "string", description: CWD_DESC },
        id: { type: "number", description: "Row id — pass exactly one of id and batch." },
        batch: { type: "string", description: "Batch-record pointer — pass exactly one of id and batch. Batch-level bulk: settles that batch's rows in one call. With `status`, every row is re-judged against the migration table; without it this is a plain field patch (status is not written)." },
        status: { type: "string", enum: ["待讨论", "待设计", "在途", "待核销", "已核销", "已废弃"], description: "Target state — one of the six; omitted ⇒ unchanged." },
        title: { type: "string", description: "Title; omitted ⇒ unchanged." },
        board: { type: "string", description: "Owning board; omitted ⇒ unchanged." },
        req_doc: { type: "string", description: "Requirements-document pointer; omitted ⇒ unchanged." },
        task_book: { type: "string", description: "Task-book pointer; omitted ⇒ unchanged." },
        evidence: { type: "string", description: "Evidence line; omitted ⇒ unchanged, given ⇒ appended: a non-empty old value is joined as `旧｜新` (no spaces around the bar), an empty one is replaced outright. A whitespace-only value is refused. Pass `evidenceReplace: true` to replace the whole range. Required when moving 在途 or 待核销 back to 待讨论 — it is the return reason. The receipt returns it as `reason`." },
        evidenceReplace: { type: "boolean", description: "Replace flag: pass it with `evidence` to replace the whole range (no part of the old text survives). Omitted or false ⇒ append. Passed alone, with no new text ⇒ refused." },
        trigger: { type: "string", enum: ["归批", "条件", "认账不排期"], description: "Tech-todo trigger; omitted ⇒ unchanged." },
        resume_when: { type: "string", description: "Resume condition sentence; omitted ⇒ unchanged. A blank or whitespace-only value is refused." },
        executor: { type: "string", description: "Executor session id (optional — override the owner when taking a row over). The default follows the state transition: entering 待设计 or 在途 writes this session automatically. Leaving 在途, withdrawing or returning to 待讨论 clears it. 待核销 → 在途 always writes this session, and an explicit value does not override it." },
      },
      additionalProperties: false,
    },
    oneOfRequired: [["id", "batch"]],
  },
  close: {
    parameters: {
      type: "object",
      required: ["status"],
      properties: {
        cwd: { type: "string", description: CWD_DESC },
        id: { type: "number", description: "Row id — pass exactly one of id and batch." },
        batch: { type: "string", description: "Batch-record pointer — pass exactly one of id and batch. Batch-level settlement: only rows already 待核销 are settled. Rows in 待讨论 or 待设计 are skipped and named (claim them first with update, which moves them to 在途). A 在途 row named here is skipped as well — the transition cannot jump over 待核销." },
        status: { type: "string", enum: ["已核销", "已废弃"], description: "Target state: settle or withdraw. With `batch` it may be omitted (the settle value); given, it must be 已核销." },
        evidence: { type: "string", description: "Minimal work-evidence line (optional); given ⇒ appended: a non-empty old value is joined as `旧｜新` (no spaces around the bar), an empty one is replaced outright. A whitespace-only value is refused. Pass `evidenceReplace: true` to replace the whole range. The settle gate only asks whether the evidence is non-blank after this write — it never reads the anchoring batch's closeout or review state." },
        evidenceReplace: { type: "boolean", description: "Replace flag: pass it with `evidence` to replace the whole range (no part of the old text survives). Omitted or false ⇒ append. Passed alone, with no new text ⇒ refused." },
      },
      additionalProperties: false,
    },
    oneOfRequired: [["id", "batch"]],
    whenPresent: [{ when: "batch", field: "status", required: false, enum: ["已核销"] }],
  },
  query: {
    parameters: {
      type: "object",
      properties: {
        cwd: { type: "string", description: CWD_DESC },
        status: { type: "string", enum: ["待讨论", "待设计", "在途", "待核销", "已核销", "已废弃"], description: "Filter by one state. Omitted ⇒ the four live states only (待讨论 · 待设计 · 在途 · 待核销); archived rows (已核销 · 已废弃) are excluded unless you pass includeArchived:true or name one here. An explicit status always wins — includeArchived has no effect when this is set." },
        includeArchived: { type: "boolean", description: "Return archived rows too (已核销 · 已废弃). Default false ⇒ the four live states only. Only meaningful when `status` is omitted; an explicit status wins." },
        kind: { type: "string", enum: ["requirement", "tech_todo"], description: "Filter by kind." },
        board: { type: "string", description: "Filter by owning board (a requirements document name)." },
        trigger: { type: "string", enum: ["归批", "条件", "认账不排期"], description: "Filter by tech-todo trigger — one of the three `enum` values. Omitted ⇒ no filter, and rows carrying no trigger (NULL) are left in." },
        task_book: { type: "string", description: "Filter by task-book pointer (exact value — the batch→row lookup). Omitted ⇒ no filter." },
        cursor: { type: "string", description: "Page cursor (optional): copy the previous page's tail line verbatim (form `<updated_at>|<id>`). Omitted ⇒ the first page, newest row first. A malformed cursor is refused — never silently treated as page one." },
      },
      additionalProperties: false,
    },
  },
  count: {
    parameters: {
      type: "object",
      properties: {
        cwd: { type: "string", description: CWD_DESC },
        task_book: { type: "string", description: "Filter by task-book pointer (exact value)." },
      },
      additionalProperties: false,
    },
  },
}

/** 并集 schema（§11.2——`action` 枚举 + 五 action 参数并集；per-action 必填由运行时守卫裁）。 */
const UNION_PARAMETERS = {
  type: "object",
  required: ["action"],
  properties: {
    action: { type: "string", enum: FULL_ACTIONS, description: "" }, // 变体构造时填描述
    cwd: { type: "string", description: CWD_DESC },
    kind: { type: "string", enum: ["requirement", "tech_todo"], description: "Kind — required on add, a filter on query; omitted ⇒ no filter." },
    title: { type: "string", description: "Row title — required on add, changeable on update. Empty or whitespace-only is refused." },
    board: { type: "string", description: "Owning board — a requirements document name: optional on add, unchanged when omitted on update, a filter on query." },
    req_doc: { type: "string", description: "Requirements-document pointer: optional on add, unchanged when omitted on update." },
    task_book: { type: "string", description: "Task-book pointer: optional on add, unchanged when omitted on update. Required while the row is 在途 or 待核销 — the ledger CHECK enforces it." },
    evidence: { type: "string", description: "Evidence line: optional on add. On update and close, given ⇒ appended: an empty old value is replaced outright, a non-empty one is joined as `旧｜新` (no spaces around the bar). A whitespace-only value is refused. Pass `evidenceReplace: true` to replace the whole range. Omitted on update ⇒ unchanged; omitted on close ⇒ the row's own value is judged." },
    evidenceReplace: { type: "boolean", description: "Replace flag: pass it with `evidence` to replace the whole range. Omitted or false ⇒ append. Passed alone, with no new text ⇒ refused (update / close)." },
    trigger: { type: "string", enum: ["归批", "条件", "认账不排期"], description: "Tech-todo trigger — one of the `enum` values: optional on add and update, a filter on query." },
    resume_when: { type: "string", description: "Resume condition sentence: optional on add and update, for rows whose trigger is the conditional-resume kind. One sentence plus an optional anchor `@YYYY-MM-DD` or `@<event name>`. A blank or whitespace-only value is refused." },
    id: { type: "number", description: "Row id — on update and close, pass exactly one of id and batch." },
    batch: { type: "string", description: "Batch-record pointer — on update and close, pass exactly one of id and batch. Batch-level bulk: settles that batch's rows in one call. On update, with `status` every row is re-judged against the migration table; without it this is a plain field patch. On close only 待核销 rows are settled, and `status` may be omitted." },
    status: { type: "string", enum: ["待讨论", "待设计", "在途", "待核销", "已核销", "已废弃"], description: "Status — one of the six. Single-row close requires it and accepts `已核销` or `已废弃`. With `batch`, close may omit it; given, it must be `已核销`. update migrates the row; query filters by it — and on query, omitting it returns the four live states only." },
    includeArchived: { type: "boolean", description: "query only: return archived rows too (已核销 · 已废弃). Default false ⇒ the four live states only. Meaningless when `status` is given — an explicit status wins." },
    executor: { type: "string", description: "Executor session id (update, optional — override the owner when taking a row over). The default follows the state transition: entering 待设计 or 在途 writes this session automatically. Leaving 在途, withdrawing or returning to 待讨论 clears it. 待核销 → 在途 always writes this session, and an explicit value does not override it." },
    cursor: { type: "string", description: "Page cursor (query, optional): copy the previous page's tail line verbatim (form `<updated_at>|<id>`). A malformed cursor is refused — never silently treated as page one." },
  },
  additionalProperties: false,
}

/** 变体构造（同名单对象、schema 窄化、两形永不同装配——先例 = `subagent` 工具 depth 面变体）：
 *  全量（depth-0 五 action；`writeFace:true` —— `readonly:false` + 动作级分类钩子，写面保持侧效门，
 *  query / count 归只读类 = 旧读二 `readonly:true` 同行为：planMode 放行 / 免审批）∥ 只读（depth>0
 *  二 action；`readonly:true`，写三 schema 级不可达、写专用参数与写说明同样不出现）。
 *  形态显式声明（不按 actions 长度推导——增量变体不改错标文案）。
 *
 *  **只读变体的参数面 = 本变体各 action 的 `ACTION_SPECS` 并集**（TOOLS.md §6.29 B6：按角色生成 schema）：
 *  它拿不到 `title` / `evidence` / `id` 这类只有写动作消费的参数，也拿不到它们的说明；描述取自己的档
 *  （`ledger-read.md`）——全量档 `ledger.md` 通篇讲五动作，只读角色读到它就是读到做不到的事。 */
function makeLedgerTool(actions, { readonly = false, writeFace = false } = {}) {
  const entryTool = { name: "ledger", parameters: { type: "object", required: ["action"], properties: { action: { type: "string", enum: actions } } } }
  const readProps = {}
  if (readonly) for (const a of actions) Object.assign(readProps, ACTION_SPECS[a].parameters.properties)
  const properties = readonly
    ? { action: { type: "string", enum: actions, description: "Which operation to run — read-only: `query` or `count`." }, ...readProps }
    : {
        ...UNION_PARAMETERS.properties,
        action: {
          ...UNION_PARAMETERS.properties.action,
          enum: actions,
          description: writeFace
            ? "Which operation to run. The three write actions are assembled for the main agent only."
            : "Which operation to run — read-only: `query` or `count`.",
        },
      }
  return {
    name: "ledger",
    description: readonly ? DESC("ledger-read") : DESC("ledger"), // 文本单点 = tool-docs/{ledger,ledger-read}.md
    parameters: { type: "object", required: ["action"], properties, additionalProperties: false },
    readonly,
    isReadonlyAction(args) { return READ_ACTIONS.includes(args?.action) },
    async execute(args, ctx) {
      // ① 入参归一（判序①——P1 同式；缺省 / null ⇒ {}）
      if (args == null) args = {}
      else if (typeof args !== "object" || Array.isArray(args)) throw new Error(`ledger：参数须为对象（收到 ${argPreview(args)}）`)
      // ② 入口级 action 判（P3 缺失 / P5 非法——消费 action；取值域 = 本装配面枚举）
      const { action, ...rest0 } = args
      assertToolArgs(entryTool, { action })
      // ③ 余键喂该 action 伪工具对象（声明源 = 前身工具 parameters 逐字——`action` 键不入 P2 域；
      //   组判据两键在条目顶层，与 `parameters` 同送守卫）
      const spec = ACTION_SPECS[action]
      const rest = assertToolArgs({ name: `ledger(${action})`, ...spec }, rest0)
      // ④ 路由既有核函数（包装细节携自原工具 execute 逐字保留：cwd 缺省 / JSON 缩进 / getSessionId 动态 import）
      // 界 = 会话锚（`anchorOf` 单源）——逐 action 传 `boundary`：`openLedger` / `resolveLedgerRoot` 的上溯上界
      const anchor = anchorOf(ctx)
      switch (action) {
        case "add": {
          const { cwd, ...row } = rest
          const target = startOf(ctx, anchor, cwd, row.task_book, row.req_doc)
          const id = ledgerAdd({ cwd: target, row, boundary: anchor })
          return JSON.stringify({ id, status: "待讨论" })
        }
        case "update": {
          const { cwd, id, batch, ...patch } = rest
          const target = startOf(ctx, anchor, cwd, batch, patch.task_book, patch.req_doc)
          let executorSessionId
          if (patch.executor == null || patch.status === "在途") {
            // 回退到在途也必须供当前会话：显式旧 executor 不得覆盖机器语义。
            const { getSessionId } = await import("./session-slots.mjs")
            executorSessionId = getSessionId()
          }
          // 批级批量（§3.3）——`batch` 与 `id` 恰携其一（守卫 P7 已先裁）
          if (batch != null) return JSON.stringify({ ...ledgerUpdateBatch({ cwd: target, batch, patch, executorSessionId, boundary: anchor, agent: ctx?.agent }) })
          return JSON.stringify({ ...ledgerUpdate({ cwd: target, id, patch, executorSessionId, boundary: anchor, agent: ctx?.agent }) })
        }
        case "close": {
          const target = startOf(ctx, anchor, rest.cwd, rest.batch, rest.task_book)
          // 批级批量结算（§3.3——勾销径）
          if (rest.batch != null) return JSON.stringify({ ...ledgerCloseBatch({ cwd: target, batch: rest.batch, evidence: rest.evidence, evidenceReplace: rest.evidenceReplace, boundary: anchor, agent: ctx?.agent }) })
          return JSON.stringify({ ...ledgerClose({ cwd: target, id: rest.id, status: rest.status, evidence: rest.evidence, evidenceReplace: rest.evidenceReplace, boundary: anchor, agent: ctx?.agent }) })
        }
        case "query": {
          // 分页（§7.2）：游标形判先落（非法游标零库动作）→ 核取全量行 → 工具面排序切片 + 尾行。
          const target = startOf(ctx, anchor, rest.cwd, rest.task_book)
          const cursor = rest.cursor == null ? null : parseQueryCursor(rest.cursor)
          assertLedgerStart(target, anchor)
          const rows = ledgerQuery({ cwd: target, boundary: anchor, status: statusFilterOf(rest), kind: rest.kind, board: rest.board, trigger: rest.trigger, task_book: rest.task_book })
          const { page, tail } = queryPageOf(rows, cursor, queryEchoOf(rest))
          return `${JSON.stringify(page, null, 2)}\n\n${tail}`
        }
        case "count": {
          const target = startOf(ctx, anchor, rest.cwd, rest.task_book)
          assertLedgerStart(target, anchor)
          return JSON.stringify({ ...ledgerCount({ cwd: target, boundary: anchor, task_book: rest.task_book }) })
        }
        default:
          // 不可达（② 枚举守门已先拒）——fail-loud 兜底（防未来变体增量 drift）
          throw new Error(`ledger：action 非法：${argPreview(action)}（取值 ∈ ${enumText(actions)}）`)
      }
    },
  }
}

/** 统一入口两变体（同名 `ledger`——depth-0 装配全量 ∥ depth>0 各角色段装配只读）。 */
export const ledgerTool = makeLedgerTool(FULL_ACTIONS, { writeFace: true })
export const ledgerReadTool = makeLedgerTool(READ_ACTIONS, { readonly: true })

// ── 旧五名弃用壳（设计档 §11.4——code 面保留、不入任何装配面） ────────────────

/** 弃用文案（含旧名 + 统一入口 + 对应 action 指引；execute 抛它 ⇒ 零库动作）。
 *  description 同文静态化——不经 `DESC`（旧五档退场后 DESC 加载必炸；壳面规避）。 */
const deprecatedLine = (old, action) => `${old} 已退役（本名不再装配）——请改用统一入口 ledger：action="${action}"（参数面与原工具相同）。`

const deprecatedShell = (old, action, readonly) => ({
  name: old,
  description: deprecatedLine(old, action),
  parameters: ACTION_SPECS[action].parameters,
  readonly,
  async execute() { throw new Error(deprecatedLine(old, action)) },
})

export const ledgerQueryTool = deprecatedShell("ledger_query", "query", true)
export const ledgerCountTool = deprecatedShell("ledger_count", "count", true)
export const ledgerAddTool = deprecatedShell("ledger_add", "add", false)
export const ledgerUpdateTool = deprecatedShell("ledger_update", "update", false)
export const ledgerCloseTool = deprecatedShell("ledger_close", "close", false)
