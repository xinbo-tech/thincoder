/**
 * prompt-files.mjs — the core's SINGLE prompt-face resolution module (CORE-UNIFICATION D-C13).
 *
 * Root = `import.meta.url` (this module's own location) — never cwd / env vars / package-name
 * resolution — so the same code resolves identically in all three delivery states
 * (dev `npm link` / npm install / vsix embed). Callers never do path arithmetic (contract 8).
 *
 * Missing-file semantics are preserved PER CALLER (contract 9 — the B4 readings) and are
 * deliberately NOT unified:
 *   - slot prompts    → silent "" (the assembly layer emits the warning)  [loadSlot]
 *   - advisor prompts → throw (a broken installation must stay visible)   [loadAdvisorPrompt]
 *   - tool docs       → throw (the `DESC()` face has no try)              [loadToolDoc]
 *   - consult base    → loaded through the slot chain (silent); the CONSUME point throws
 *
 * Prompt content lives in `prompts/` (slot prompts) and `tool-docs/` (tool descriptions);
 * both are `files` whitelist entries of the core package (D-C10 — assertion D's object).
 *
 * Injection anchors — `{{inject:<name>}}` — are resolved by the seam at the bottom of this file
 * (CORE-UNIFICATION §2.13.8, U0): the four assembly faces apply it at CALL time; the host end
 * supplies values via `configurePromptInjections`. Unconfigured = identity; missing key = throw.
 */

import { readFileSync, readdirSync } from "node:fs"
import { join, dirname } from "node:path"
import { fileURLToPath } from "node:url"

const ROOT = dirname(fileURLToPath(import.meta.url))

/** Core package-internal `prompts/` directory (slot prompts + advisor prompts). */
export const PROMPTS_DIR = join(ROOT, "prompts")
/** Core package-internal `tool-docs/` directory (tool descriptions). */
export const TOOL_DOCS_DIR = join(ROOT, "tool-docs")
/** Prompt topics may inline into full prompts; query topics never inline in any mode. */
export const KNOWLEDGE_DIR = join(PROMPTS_DIR, "knowledge")
export const QUERY_KNOWLEDGE_DIR = join(ROOT, "knowledge")
const KNOWLEDGE_SOURCES = Object.freeze([
  { kind: "prompt", dir: KNOWLEDGE_DIR },
  { kind: "query", dir: QUERY_KNOWLEDGE_DIR },
])
const KNOWLEDGE_ID_RE = /^[a-z0-9-]+$/
const ALIAS_DECLARATION_PREFIX = "aliases"
/** 别名分隔符：半角逗号 ∥ 全角逗号 ∥ 顿号——中文习惯里的 `，` 与 `、` 都要切得开。 */
const ALIAS_SEPARATOR_RE = /[,，、]/

/**
 * 剥掉主题首行的 `aliases:` 声明，返回 `{ aliases, body }`。声明是元数据不是正文：`get`、完整档内联与
 * 锚回填都只看剩下的 `body`，否则为检索加的元数据会随主题正文一起进系统提示词与 `get` 回执。
 * 声明只有两种形态——没有这一行，或首行是一行 `aliases:` 加至少一个非空词；首行以 `aliases` 开头却不成形
 * （无冒号或取不出词）就在加载期点名主题失败：静默丢掉别名会把「声明写坏了」说成「这个词本来不命中」，
 * 两者在模型的失败回执上长得一模一样。
 */
function splitAliasDeclaration(id, content) {
  const newline = content.indexOf("\n")
  const firstLine = (newline < 0 ? content : content.slice(0, newline)).replace(/\r$/, "").trimStart()
  if (!firstLine.toLowerCase().startsWith(ALIAS_DECLARATION_PREFIX)) return { aliases: [], body: content }
  const declaration = firstLine.slice(ALIAS_DECLARATION_PREFIX.length).trim()
  const words = declaration.startsWith(":")
    ? declaration.slice(1).split(ALIAS_SEPARATOR_RE).map((word) => word.trim()).filter(Boolean)
    : []
  if (words.length === 0) {
    throw new Error(`knowledge: topic "${id}" has a malformed aliases declaration on its first line — write "aliases: word, word", or drop the line`)
  }
  return { aliases: words, body: newline < 0 ? "" : content.slice(newline + 1) }
}

/** 主题条目面（标识 ∥ 标题 ∥ 别名 ∥ 正文）：List 与 search 共读一处，别名只在这里解析一次。 */
export function readKnowledgeEntries(sources = KNOWLEDGE_SOURCES) {
  const entries = []
  const seen = new Set()
  for (const source of sources) {
    const files = readdirSync(source.dir).filter((name) => name.endsWith(".md") && name.toLowerCase() !== "readme.md").sort()
    for (const file of files) {
      const id = file.slice(0, -3).toLowerCase()
      if (!KNOWLEDGE_ID_RE.test(id)) throw new Error(`knowledge: invalid topic identifier "${id}"`)
      if (seen.has(id)) throw new Error(`knowledge: duplicate topic identifier "${id}" across bundled resource directories`)
      seen.add(id)
      const path = join(source.dir, file)
      let raw
      try { raw = readFileSync(path, "utf8") }
      catch (error) { throw new Error(`knowledge: topic "${id}" is unavailable at ${path} — ${error.message}`, { cause: error }) }
      const { aliases, body } = splitAliasDeclaration(id, raw)
      const title = body.match(/^#{1,6}\s+(.+)$/m)?.[1]?.trim() || id
      entries.push({ id, title, content: body, aliases, kind: source.kind })
    }
  }
  return entries.sort((a, b) => a.id.localeCompare(b.id))
}

/** Read one complete topic from the global namespace. Full-prompt expansion excludes query-only topics. */
export function loadKnowledgeTopic(id, { promptOnly = false } = {}) {
  if (typeof id !== "string" || !KNOWLEDGE_ID_RE.test(id)) {
    throw new Error(`knowledge: unknown topic ${JSON.stringify(id)} — call list for valid topic identifiers`)
  }
  const entry = readKnowledgeEntries().find((item) => item.id === id)
  if (!entry || (promptOnly && entry.kind !== "prompt")) {
    throw new Error(`knowledge: unknown topic "${id}" — call list for valid topic identifiers`)
  }
  return entry.content
}

/** Stable combined topic inventory. README files are documentation, not topics. */
export function listKnowledgeTopics(sources = KNOWLEDGE_SOURCES) {
  return readKnowledgeEntries(sources).map(({ id, title }) => ({ id, title }))
}

// A knowledge anchor owns a whole line: the line holds the anchor and nothing else. Both tiers read that one
// grammar — full mode swaps the line for the topic body unless the line writes `expand=lazy`, tiny mode hands the
// line back verbatim (the anchor line is that tier's only topic inventory), and the residual check looks at the
// standalone marker lines full mode did not consume. A marker inside a sentence is not an anchor; it reaches the
// model verbatim. Reason: the sentence that states the grammar is itself carrying the marker shape, so judging
// an in-sentence marker as a broken anchor would make the prompt unable to describe its own anchor grammar.
// 同理，`{{knowledge:<id>}}` 是**讲形态**的占位写法：`<>` 里的东西是模板位，不是主题 id。带键的同形写法
// （`{{knowledge:<id> expand=lazy}}`）同样只是形态。真锚的 id 正则只收 `[a-z0-9-]`，尖括号进不来；残留检测这条也照
// 同一条界线排除含 `<>` 的行 —— 否则把占位形态单独写一行（不加反引号）就会被判成坏锚，整档装配失败。
const KNOWLEDGE_ANCHOR_LINE_RE = /^[ \t]*\{\{knowledge:([a-z0-9-]+)([ \t][^{}\n]*?)?[ \t]*\}\}[ \t]*(\r?\n|$)/gm
// 残留面只接住形不成锚行的独占行：装配有意原样放回的锚行（极简档留下的、`expand=lazy` 的）由回调登记的
// 集合跳过——豁免绑「文法成立的锚」，不绑行内出现 `expand=lazy` 这串字；否则 id 笔误加 lazy 的独占行会静默通过。
const KNOWLEDGE_ANCHOR_RESIDUAL_LINE_RE = /^[ \t]*\{\{knowledge:(?![^{}\n]*[<>])[^{}\n]*\}\}[ \t]*$/gm

/** 键段的闭集：键名只收 `expand`，取值只收 `inline` 与 `lazy`；省了键段就等于 `expand=inline`。 */
const KNOWLEDGE_ANCHOR_KEY_NAME = "expand"
const KNOWLEDGE_ANCHOR_KEY_VALUES = Object.freeze(["inline", "lazy"])

/**
 * 读一行的键段，返回 `"inline"` 或 `"lazy"`。键段至多一对键值；键名或取值不在闭集里就抛错，错误文本带上
 * 作者写的那一行。键段校验只在完整档跑：极简档不展开主题正文，因此不校验键段，锚行原样交回。
 */
function parseKnowledgeAnchorKey(line, keySegment) {
  const segment = (keySegment ?? "").trim()
  if (!segment) return "inline"
  // 至多一对键值：`expand=inline expand=lazy` 不静默选边，也不读成「未知取值」——那种报文会把作者领偏。
  if (/[ \t]/.test(segment)) {
    throw new Error(`prompt knowledge anchor key segment must be a single key=value pair — got ${JSON.stringify(segment)} on the line ${JSON.stringify(line.trim())}; write "expand=inline" or "expand=lazy"`)
  }
  const separator = segment.indexOf("=")
  const name = separator < 0 ? segment : segment.slice(0, separator)
  const value = separator < 0 ? "" : segment.slice(separator + 1)
  if (name !== KNOWLEDGE_ANCHOR_KEY_NAME) {
    throw new Error(`prompt knowledge anchor has an unknown key name ${JSON.stringify(name)} on the line ${JSON.stringify(line.trim())} — the only key this grammar carries is "${KNOWLEDGE_ANCHOR_KEY_NAME}"`)
  }
  if (!KNOWLEDGE_ANCHOR_KEY_VALUES.includes(value)) {
    throw new Error(`prompt knowledge anchor has an unknown expand value ${JSON.stringify(value)} on the line ${JSON.stringify(line.trim())} — write "expand=inline" or "expand=lazy"`)
  }
  return value
}

/** Expand the shared master for full mode; tiny keeps every standalone anchor line verbatim. */
export function expandKnowledgeTopics(text, { tiny = false } = {}) {
  const seen = new Set()
  const kept = new Set()
  const result = text.replace(KNOWLEDGE_ANCHOR_LINE_RE, (line, id, keySegment, terminator) => {
    // 键段先解析，再照旧解析主题与重复标识。极简档整条跳过键段校验：它不展开主题正文，锚行原样交回。
    const lazy = !tiny && parseKnowledgeAnchorKey(line, keySegment) === "lazy"
    if (seen.has(id)) throw new Error(`prompt knowledge anchor duplicated: ${id}`)
    seen.add(id)
    // Both tiers resolve the topic first: tiny does not inline the body, but an anchor on its own line
    // that names no topic is a broken anchor either way — handing the line back would report "this tier
    // carries this topic" for a misspelt anchor.
    let body = ""
    try {
      body = loadKnowledgeTopic(id, { promptOnly: true })
    } catch (error) {
      throw new Error(`prompt knowledge anchor cannot be resolved: {{knowledge:${id}}} — ${error.message}`, { cause: error })
    }
    // 写 `expand=lazy` 的锚行与极简档一样整行放回：主题正文不内联，模型按需经 `knowledge get` 取回。
    if (tiny || lazy) { kept.add(line.trim()); return line }
    return body + terminator
  })
  // Tiny hands every anchor line back, so scanning there would judge each kept line a broken anchor and
  // fail the whole tier; the scan exists for the anchors full mode left behind. A standalone line whose id
  // breaks the anchor grammar stays verbatim in tiny mode, unremarked — the tier's accepted cost.
  if (!tiny) {
    const leftover = (result.match(KNOWLEDGE_ANCHOR_RESIDUAL_LINE_RE) ?? []).filter((marker) => !kept.has(marker.trim()))
    if (leftover.length) throw new Error(`prompt knowledge anchor cannot be resolved: ${leftover[0].trim()}`)
  }
  return result
}

/**
 * Slot prompt (`prompts/<name>`) — missing file ⇒ "" (silent). The caller (the assembly
 * layer) owns the warning: contract 9 keeps 槽位 ⇒ 静默空串 + 装配期警告.
 */
export function loadSlot(name) {
  try { return readFileSync(join(PROMPTS_DIR, name), "utf8") } catch { return "" }
}

/**
 * Advisor prompt (`prompts/<name>`) — missing file ⇒ throw. Hard-loaded: a missing advisor
 * prompt means a broken installation (silently degrading to a lesser prompt would strip the
 * review criteria / approval-signal rules).
 */
export function loadAdvisorPrompt(name) {
  try {
    return readFileSync(join(PROMPTS_DIR, name), "utf8")
  } catch {
    throw new Error(`${name} missing from the installation (prompts/${name}) — reinstall the package or restore the file`)
  }
}

/**
 * Tool description (`tool-docs/<name>.md`) — missing file ⇒ throw (the `DESC()` face reads
 * the file without a try: a silently empty tool description is not acceptable).
 */
export function loadToolDoc(name) {
  return readFileSync(join(TOOL_DOCS_DIR, `${name}.md`), "utf8")
}

/**
 * Consult base — loaded through the slot chain (silent, exactly like `loadSlot`); the
 * CONSUME point throws when the value is empty (contract 9 / B4). It is NOT a separate
 * throw face here.
 */
export function loadConsultBase() {
  return loadSlot("consult-base.md")
}

// ────────────────────────────────────────
// 锚替换原语（核内缝——CORE-UNIFICATION §2.13.8「U0 前置笔」）
// ────────────────────────────────────────
// 替换执行 = 核内单点（本档）；应用 = 四装配面**调用期**（`prompt-overlays.mjs` / `tools/shared.mjs` /
// `advisor.mjs`）；供值 = 端侧 `configurePromptInjections`。核内零端名（契约 5 / 10）。
// 三态（无第四出口）：未配置 ⇒ 恒等（现行行为零变）· 命中 ⇒ 表值替换（空串 = 显式「本端为空」）·
// 缺键 ⇒ **抛错**（fail-loud——配置即声明「本端已接管锚」，静默放行 = 锚字面进模型）。
// 单遍替换（替换值不再展开）；表**多余键 no-op**。

/**
 * inject 锚文法：`{{inject:<name>}}`，名字取小写字母、数字与连字符（`[a-z0-9-]+`）；锚在正文任意位置出现即命中，
 * 不按行定位——这与 knowledge 锚相反，那个独占一行才算锚（见上方 `KNOWLEDGE_ANCHOR_LINE_RE`），两套文法不可互套。
 * 归属来源 = `docs/core/design/PROMPT-SYSTEM.md` §2「完整档与知识单源」：端侧运行期注入锚按内容归属留在常驻面。
 */
const INJECT_ANCHOR_RE = /\{\{inject:([a-z0-9-]+)\}\}/g

/** 本端取值表；null = 未配置（缺省——零替换）。 */
let promptInjections = null

/**
 * 注册本端取值表（**端侧入口装配层**调用一次；核内不调用——缺省不覆盖）。
 * @param {{[anchor: string]: string}|null} map — `{ "<锚名>": "<替换文本>" }`（值可为空串）；
 *   null / undefined ⇒ 撤销注入。表在注册时快照。
 */
export function configurePromptInjections(map) {
  promptInjections = map ? new Map(Object.entries(map)) : null
}

/** 撤销注入（测试与端装配生命周期用——缺省态 = 零替换）。 */
export function resetPromptInjections() { promptInjections = null }

/**
 * 替换原语：扫 `{{inject:<name>}}`——未配置 ⇒ 恒等；命中 ⇒ 表值替换；缺键 ⇒ 抛错（消息含锚名）。
 * 非字符串输入恒等返回（无锚可替换）；单遍（回调式 replace——替换值不进扫描）。
 * @param {string} text
 * @returns {string}
 */
export function applyPromptInjections(text) {
  if (!promptInjections || typeof text !== "string") return text
  return text.replace(INJECT_ANCHOR_RE, (_, name) => {
    if (!promptInjections.has(name)) {
      throw new Error(`prompt injection anchor {{inject:${name}}} has no value in the configured table — every anchor this end ships must be configured (fail-loud)`)
    }
    return promptInjections.get(name)
  })
}
