/**
 * doc-graph/code-parsers.mjs — 多语言轻量静态解析器（零第三方依赖）。
 *
 * 首期覆盖：JS/TS (ESM + CJS + 动态 import)、Python、C# (.NET)、Go、Rust、SQL（MySQL / T-SQL / PostgreSQL 方言共性），
 * 以及 Markdown 文档。只做确定性静态语法提取（import / export / namespace / 文档路径与符号候选），
 * 不做 AST 重量依赖、不做语义猜测。
 */

const CODE_EXT_LANG = Object.freeze({
  ".mjs": "js", ".cjs": "js", ".js": "js", ".jsx": "js",
  ".ts": "ts", ".tsx": "ts",
  ".py": "py",
  ".cs": "cs",
  ".go": "go",
  ".rs": "rs",
  ".sql": "sql",
})

export const CODE_EXTENSIONS = new Set(Object.keys(CODE_EXT_LANG))
export const DOC_EXTENSIONS = new Set([".md"])

/** 识别源码语言；非支持扩展返回 null。 */
export function detectLang(relPath) {
  const s = String(relPath ?? "").toLowerCase()
  const dot = s.lastIndexOf(".")
  if (dot < 0) return null
  return CODE_EXT_LANG[s.slice(dot)] ?? null
}

/** 判定路径是否属于测试文件（跨语言常见命名与目录约定）。 */
export function isTestFilePath(relPath) {
  const p = String(relPath ?? "").replace(/\\/g, "/").toLowerCase()
  if (/(?:^|\/)(?:test|tests|__tests__|spec|specs)\//.test(p)) return true
  if (/(?:\.test|\.spec|_test)\.[a-z0-9]+$/.test(p)) return true
  if (/(?:^|\/)test_[^/]+\.py$/.test(p)) return true
  if (/tests?\.cs$/.test(p)) return true
  return false
}

/** 轻量去注释（保留引号内字符串与换行，保持行号不变）。 */
function stripCStyleComments(text) {
  return String(text ?? "").replace(
    /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|\/\*[\s\S]*?\*\/|\/\/[^\n]*/g,
    (m, str) => (str ? str : m.replace(/[^\n]/g, " ")),
  )
}

function lineNumberAt(text, idx) {
  let line = 1
  for (let i = 0; i < idx && i < text.length; i++) {
    if (text.charCodeAt(i) === 10) line++
  }
  return line
}

function extractJsImportSymbols(clause) {
  const out = []
  let rest = String(clause ?? "").replace(/^\s*(?:import|export)\s+(?:type\s+)?/, "")
  const brace = /\{([\s\S]*?)\}/.exec(rest)
  if (brace) {
    for (const part of brace[1].split(",")) {
      const clean = part.replace(/^\s*type\s+/, "").trim()
      if (!clean) continue
      const name = clean.split(/\s+as\s+/)[0].trim()
      if (/^[A-Za-z_$][\w$]*$/.test(name)) out.push(name)
    }
    rest = rest.replace(brace[0], "")
  }
  const ns = /\*\s+as\s+([A-Za-z_$][\w$]*)/.exec(rest)
  if (ns) out.push(ns[1])
  else {
    const def = /^\s*([A-Za-z_$][\w$]*)\s*,?\s*$/.exec(rest)
    if (def && def[1] !== "from") out.push(def[1])
  }
  return [...new Set(out)]
}

// 设计档指路：源码头注 / 行注释里写出的 `docs/.../*.md` 路径，抽成本档 docCites 面（P0-2 落点）。
const DOC_CITE_PATH_RE = /docs\/[A-Za-z0-9_.\-/]+\.md/g

/** 从原始 `text`（未去注释）抽块注释与行注释里的 `docs/*.md` token。 */
function extractJsDocCites(text) {
  const src = String(text ?? "")
  const out = []
  const seen = new Set()
  const push = (raw, line) => {
    if (!raw) return
    if (raw.includes("...")) return // 示意性路径（`docs/.../design/foo.md`）：盘上不存在，落了也是悬空
    if (/^https?:\/\//i.test(raw)) return // 绝对 URL
    // 大小写保留：`store` 的断链探针要拿它做 `existsSync`，小写化会在大小写敏感文件系统上
    // 把「盘上存在、只是被挡在图外」的档误报成断链（`doc-path` 面同样保留原文）。
    const norm = raw.replace(/^\.\//, "")
    const key = `${norm.toLowerCase()}\0${line}` // 去重仍按忽略大小写的形
    if (seen.has(key)) return
    seen.add(key)
    out.push({ raw: norm, line })
  }
  let m
  // 块注释（含头注 `/** ... */`）：设计档指路的常见位置。
  const blockRe = /\/\*\*?[\s\S]*?\*\//g
  while ((m = blockRe.exec(src)) !== null) {
    const blockStart = lineNumberAt(src, m.index)
    const inner = m[0]
    DOC_CITE_PATH_RE.lastIndex = 0
    let lm
    while ((lm = DOC_CITE_PATH_RE.exec(inner)) !== null) {
      const before = inner.slice(0, lm.index)
      const offsetLines = (before.match(/\n/g) ?? []).length
      push(lm[0], blockStart + offsetLines)
    }
  }
  // 行注释：`// ... docs/...md`（与块注释同形取全部 token —— 一行写两条指路时不得只取第一条，
  // 否则第二条永远不会成为 `code-cites` 边，断链面也跟着看不到它）
  const lineRe = /\/\/[^\n]*/g
  while ((m = lineRe.exec(src)) !== null) {
    const line = lineNumberAt(src, m.index)
    DOC_CITE_PATH_RE.lastIndex = 0
    let lm
    while ((lm = DOC_CITE_PATH_RE.exec(m[0])) !== null) push(lm[0], line)
  }
  return out
}

/** 解析 JS / TS (ESM / CJS / 动态 import)。 */
export function parseJsTs(text) {
  const clean = stripCStyleComments(text)
  const imports = []
  const seenImp = new Map()
  const addImp = (raw, symbols, line) => {
    if (!raw || raw.startsWith("node:")) return
    const key = raw
    const existing = seenImp.get(key)
    if (existing) {
      for (const s of symbols) if (!existing.symbols.includes(s)) existing.symbols.push(s)
      return
    }
    const entry = { raw, symbols: [...symbols], line }
    seenImp.set(key, entry)
    imports.push(entry)
  }

  // import ... from '...' / export ... from '...'
  const esmRe = /\b(?:import|export)\s+([^;]*?)\s+from\s*["']([^"']+)["']/g
  let m
  while ((m = esmRe.exec(clean)) !== null) {
    addImp(m[2], extractJsImportSymbols(m[1]), lineNumberAt(clean, m.index))
  }
  // side-effect import '...'
  const sideRe = /\bimport\s*["']([^"']+)["']/g
  while ((m = sideRe.exec(clean)) !== null) {
    addImp(m[1], [], lineNumberAt(clean, m.index))
  }
  // dynamic import('...')
  const dynRe = /\bimport\s*\(\s*["']([^"']+)["']\s*\)/g
  while ((m = dynRe.exec(clean)) !== null) {
    addImp(m[1], [], lineNumberAt(clean, m.index))
  }
  // CommonJS require('...')
  const reqRe = /\brequire\s*\(\s*["']([^"']+)["']\s*\)/g
  while ((m = reqRe.exec(clean)) !== null) {
    addImp(m[1], [], lineNumberAt(clean, m.index))
  }

  const exports = new Set()
  const namedRe = /\bexport\s+(?:default\s+)?(?:async\s+)?(?:function\*?\s+|class\s+|(?:const|let|var)\s+|interface\s+|type\s+|enum\s+)([A-Za-z_$][\w$]*)/g
  while ((m = namedRe.exec(clean)) !== null) exports.add(m[1])

  const braceExpRe = /\bexport\s+(?:type\s+)?\{([^}]+)\}/g
  while ((m = braceExpRe.exec(clean)) !== null) {
    for (const part of m[1].split(",")) {
      const tokens = part.replace(/^\s*type\s+/, "").trim().split(/\s+as\s+/)
      const exported = (tokens[1] ?? tokens[0] ?? "").trim()
      if (/^[A-Za-z_$][\w$]*$/.test(exported) && exported !== "default") exports.add(exported)
    }
  }
  const destructRe = /\bexport\s+(?:const|let|var)\s*\{([^}]+)\}\s*=/g
  while ((m = destructRe.exec(clean)) !== null) {
    for (const part of m[1].split(",")) {
      const name = part.split(":")[0].trim()
      if (/^[A-Za-z_$][\w$]*$/.test(name)) exports.add(name)
    }
  }
  const cjsNamedRe = /\b(?:module\.)?exports\.([A-Za-z_$][\w$]*)\s*=/g
  while ((m = cjsNamedRe.exec(clean)) !== null) exports.add(m[1])

  return { imports, exports: [...exports], namespace: null, refs: [], docCites: extractJsDocCites(text) }
}

/** 解析 Python。 */
export function parsePython(text) {
  const lines = String(text ?? "").split("\n")
  const imports = []
  const exports = new Set()
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith("#")) continue
    const fromM = /^from\s+(\.+[\w.]*|[\w.]+)\s+import\s+(.+)/.exec(trimmed)
    if (fromM) {
      const mod = fromM[1]
      const syms = fromM[2].replace(/[()#].*$/, "").split(",")
        .map((s) => s.trim().split(/\s+as\s+/)[0].trim())
        .filter((s) => /^[A-Za-z_]\w*$/.test(s))
      imports.push({ raw: mod, symbols: syms, line: i + 1 })
      continue
    }
    const impM = /^import\s+(.+)/.exec(trimmed)
    if (impM) {
      for (const part of impM[1].replace(/#.*$/, "").split(",")) {
        const mod = part.trim().split(/\s+as\s+/)[0].trim()
        if (mod) imports.push({ raw: mod, symbols: [], line: i + 1 })
      }
      continue
    }
    // 仅顶层定义作为导出（无缩进）
    const defM = /^(?:async\s+)?(?:def|class)\s+([A-Za-z_]\w*)/.exec(line)
    if (defM && !defM[1].startsWith("_")) exports.add(defM[1])
  }
  return { imports, exports: [...exports], namespace: null, refs: [] }
}

/** 解析 C# (.NET)。 */
export function parseCSharp(text) {
  const clean = stripCStyleComments(text)
  const imports = []
  const exports = new Set()
  let namespace = null

  const nsM = /\bnamespace\s+([A-Za-z_][\w.]*)/.exec(clean)
  if (nsM) namespace = nsM[1]

  const usingRe = /(?:^|\n)\s*(global\s+)?using\s+(?:static\s+)?(?:[A-Za-z_]\w*\s*=\s*)?([A-Za-z_][\w.]*)\s*;/g
  let m
  while ((m = usingRe.exec(clean)) !== null) {
    const isGlobal = Boolean(m[1])
    const ns = m[2]
    if (/^(?:System|Microsoft|Windows)(?:\.|$)/.test(ns)) continue
    imports.push({ raw: ns, symbols: [], line: lineNumberAt(clean, m.index), global: isGlobal })
  }

  const typeRe = /\b(?:public|internal|protected)\s+(?:(?:static|abstract|sealed|partial|readonly|ref)\s+)*(?:class|struct|record(?:\s+(?:class|struct))?|interface|enum)\s+([A-Za-z_]\w*)/g
  while ((m = typeRe.exec(clean)) !== null) exports.add(m[1])

  const delegateRe = /\b(?:public|internal|protected)\s+(?:(?:new|unsafe)\s+)*delegate\s+[\w.<>,\[\]\s?]+\s+([A-Za-z_]\w*)\s*(?:<[^>]+>)?\s*\(/g
  while ((m = delegateRe.exec(clean)) !== null) exports.add(m[1])

  // 提取代码中引用的 PascalCase 类型标识符，用于从 using namespace 精准匹配真正用到的 .cs 文件
  const refs = new Set()
  const identRe = /\b([A-Z][A-Za-z0-9_]{2,})\b/g
  while ((m = identRe.exec(clean)) !== null) {
    if (!exports.has(m[1])) refs.add(m[1])
  }
  return { imports, exports: [...exports], namespace, refs: [...refs] }
}

/** 解析 Go。 */
export function parseGo(text) {
  const clean = stripCStyleComments(text)
  const imports = []
  const exports = new Set()
  let namespace = null

  const pkgM = /(?:^|\n)\s*package\s+([A-Za-z_]\w*)/.exec(clean)
  if (pkgM) namespace = pkgM[1]

  // 单行 import "pkg"
  const singleRe = /(?:^|\n)\s*import\s+(?:[A-Za-z_.]\w*\s+)?"([^"]+)"/g
  let m
  while ((m = singleRe.exec(clean)) !== null) {
    imports.push({ raw: m[1], symbols: [], line: lineNumberAt(clean, m.index) })
  }
  // 块 import ( ... )
  const blockRe = /\bimport\s*\(([\s\S]*?)\)/g
  while ((m = blockRe.exec(clean)) !== null) {
    const baseIdx = m.index
    const inner = m[1]
    const itemRe = /"([^"]+)"/g
    let im
    while ((im = itemRe.exec(inner)) !== null) {
      imports.push({ raw: im[1], symbols: [], line: lineNumberAt(clean, baseIdx + im.index) })
    }
  }

  // 首字母大写即 Go 导出符号
  const expRe = /(?:^|\n)\s*(?:func\s+(?:\([^)]*\)\s*)?|type\s+|const\s+|var\s+)([A-Z][A-Za-z0-9_]*)\b/g
  while ((m = expRe.exec(clean)) !== null) exports.add(m[1])

  return { imports, exports: [...exports], namespace, refs: [] }
}

/** 解析 Rust。 */
export function parseRust(text) {
  const clean = stripCStyleComments(text)
  const imports = []
  const exports = new Set()

  // mod foo;（声明外部子模块文件）
  const modRe = /(?:^|\n)\s*(?:pub(?:\([^)]*\))?\s+)?mod\s+([A-Za-z_]\w*)\s*;/g
  let m
  while ((m = modRe.exec(clean)) !== null) {
    imports.push({ raw: `mod:${m[1]}`, symbols: [m[1]], line: lineNumberAt(clean, m.index) })
  }
  // use crate::... / use super::... / use self::...
  const useRe = /(?:^|\n)\s*(?:pub(?:\([^)]*\))?\s+)?use\s+((?:crate|super|self)::[^;]+);/g
  while ((m = useRe.exec(clean)) !== null) {
    imports.push({ raw: m[1].trim(), symbols: [], line: lineNumberAt(clean, m.index) })
  }

  const expRe = /\bpub(?:\([^)]*\))?\s+(?:async\s+)?(?:unsafe\s+)?(?:fn|struct|enum|trait|type|const|static|mod)\s+([A-Za-z_]\w*)/g
  while ((m = expRe.exec(clean)) !== null) exports.add(m[1])

  return { imports, exports: [...exports], namespace: null, refs: [] }
}

/** 解析 SQL（MySQL / T-SQL / PostgreSQL 共性子集）。
 *
 *  SQL 没有 import：它的依赖关系是 **对象名引用** —— 过程体里 `CALL p_x`、`DELETE FROM t_y`、
 *  建表语句里 `REFERENCES t_z`。这与 Go 的 `package` / C# 的 `namespace` 同构，所以复用同一套落边机制：
 *  `namespace` = 本文件声明对象的 schema，`exports` = 可执行对象名
 *  （PROCEDURE / FUNCTION / TRIGGER / VIEW / EVENT），`imports` = 语句中引用的对象。
 *  表名不进 exports —— 表是被引用的容器，它的定义文件靠**文件名**在 edges 里回查（`tables/.../cfg_case_field_acl.sql`）。
 *
 *  引用有两种形态，都抓：
 *  - **两段式** `schema.object`：自带 schema，候选面按 schema 限定；
 *  - **裸名** `CALL p_x` / `FROM t_y`：MySQL 里裸名就指**同一个库**，没有歧义可猜——只在同一库目录内落边。
 *    裸名带 `detail: "call" | "table"`，因为 SQL 里可执行对象与表是两个命名空间
 *    （`bms` 库里 `sns_post` 既是函数又是表，丢了这一位就只能两边都漏或两边都连）。
 */
export function parseSql(text) {
  // `-- line` 与 `/* block */`；保留换行以稳住行号。字符串字面量不动（COMMENT 里可能带 `--`）。
  const clean = stripSqlComments(text)
  const exports = new Set()
  const tables = new Set()
  // 视图进 exports（可被 `FROM` 引用），但它不是可执行对象 —— 裸 `CALL` 不该指到它。
  const views = new Set()
  let namespace = null
  let m
  // CREATE [OR REPLACE|DEFINER=...|ALGORITHM=...] {PROCEDURE|FUNCTION|TRIGGER|VIEW|EVENT} [IF NOT EXISTS] `schema`.`name`
  // Identifier forms: bare word, MySQL backticks, T-SQL brackets, ANSI double quotes.
  const IDENT = "(?:[\\w$]+|`[^`]+`|\\[[^\\]]+\\]|\"[^\"]+\")"
  const createRe = new RegExp(
    `\\bCREATE\\s+(?:OR\\s+REPLACE\\s+|DEFINER\\s*=\\s*\\S+\\s+|ALGORITHM\\s*=\\s*\\w+\\s+|SQL\\s+SECURITY\\s+\\w+\\s+|UNIQUE\\s+|TEMPORARY\\s+)*(PROCEDURE|FUNCTION|TRIGGER|VIEW|EVENT)\\s+(?:IF\\s+NOT\\s+EXISTS\\s+)?(${IDENT}\\s*\\.\\s*)?(${IDENT})`, "gi")
  while ((m = createRe.exec(clean)) !== null) {
    const schema = m[2] ? unquoteSqlIdent(m[2].replace(/\s*\.\s*$/, "")) : null
    const name = unquoteSqlIdent(m[3])
    if (schema && !namespace) namespace = schema
    exports.add(name)
    if (/^view$/i.test(m[1])) views.add(name)
  }
  // CREATE TABLE [IF NOT EXISTS] `schema`.`name` —— 表：只记名字，不进 exports
  const tableRe = new RegExp(
    `\\bCREATE\\s+(?:TEMPORARY\\s+)?TABLE\\s+(?:IF\\s+NOT\\s+EXISTS\\s+)?(${IDENT}\\s*\\.\\s*)?(${IDENT})`, "gi")
  while ((m = tableRe.exec(clean)) !== null) {
    const schema = m[1] ? unquoteSqlIdent(m[1].replace(/\s*\.\s*$/, "")) : null
    if (schema && !namespace) namespace = schema
    tables.add(unquoteSqlIdent(m[2]))
  }
  // 引用扫描屏蔽字符串字面量；双引号与反引号保留，因为它们在受支持方言里可包裹标识符。
  const refClean = clean.replace(/'(?:''|[^'])*'/g, (literal) => literal.replace(/[^\n]/g, " "))
  // 引用面一：带 schema 的两段式 `a.b`。
  const imports = []
  const seen = new Set()
  const refRe = new RegExp(
    `\\b(?:CALL|EXEC(?:UTE)?|FROM|JOIN|INTO|UPDATE|REFERENCES|TRUNCATE(?:\\s+TABLE)?)\\s+(${IDENT}\\s*\\.\\s*${IDENT})`, "gi")
  while ((m = refRe.exec(refClean)) !== null) {
    const raw = m[1].replace(/\s+/g, "").replace(/[`"]/g, "").replace(/\[|\]/g, "")
    if (seen.has(raw)) continue
    seen.add(raw)
    imports.push({ raw, symbols: [], line: lineNumberAt(refClean, m.index) })
  }
  // 引用面二：裸名（无 schema 前缀）。`INTO` 在这一面只接 `INSERT INTO` / `REPLACE INTO`：
  // `SELECT … INTO var` 的 var 是变量，拿它当表名只会给每个过程造一条不存在的引用。
  const bareRe = new RegExp(
    `\\b(?:CALL|EXEC(?:UTE)?|FROM|JOIN|INSERT\\s+INTO|REPLACE\\s+INTO|UPDATE|REFERENCES|TRUNCATE(?:\\s+TABLE)?)\\s+(?!${IDENT}\\s*\\.)(${IDENT})`, "gi")
  const seenBare = new Set()
  while ((m = bareRe.exec(refClean)) !== null) {
    const name = unquoteSqlIdent(m[1])
    if (!name || /^(?:dual)$/i.test(name)) continue
    const detail = /^(?:CALL|EXEC)/i.test(m[0].trim()) ? "call" : "table"
    // 名字后面紧跟 `(` 的是**表函数调用**（`FROM JSON_TABLE(...)`），不是表名：表引用永远不带括号。
    // 两个例外不能挡：`CALL p_x(...)` 正是带括号的那一种（已在 `detail === "table"` 里排除），
    // `INSERT INTO t (col, …)` 的列清单也紧跟在表名后 —— 拿括号一刀切会削掉确实存在的插入引用。
    if (detail === "table" && !/^(?:INSERT|REPLACE)\b/i.test(m[0].trim())
      && /^\s*\(/.test(refClean.slice(m.index + m[0].length))) continue
    const key = `${detail}:${name.toLowerCase()}`
    if (seenBare.has(key)) continue
    seenBare.add(key)
    imports.push({ raw: name, symbols: [], detail, line: lineNumberAt(refClean, m.index) })
  }
  return { imports, exports: [...exports], namespace, refs: [], tables: [...tables], views: [...views] }
}

/** 去 SQL 注释；字符串字面量原样保留。行号与原文一致（块注释内的换行保留）。 */
function stripSqlComments(text) {
  return String(text ?? "").replace(
    /('(?:''|[^'])*'|"(?:""|[^"])*"|`(?:``|[^`])*`)|\/\*[\s\S]*?\*\/|--[^\n]*|#[^\n]*/g,
    (match, str) => (str ? str : match.replace(/[^\n]/g, " ")),
  )
}

function unquoteSqlIdent(raw) {
  const s = String(raw ?? "").trim()
  if (s.length >= 2 && s.startsWith("`") && s.endsWith("`")) return s.slice(1, -1)
  if (s.length >= 2 && ((s.startsWith("\"") && s.endsWith("\"")) || (s.startsWith("[") && s.endsWith("]")))) return s.slice(1, -1)
  return s.replace(/^\[|\]$/g, "")
}

/** 按语言分派解析源码文件。 */
export function parseCodeFile(lang, text) {
  switch (lang) {
    case "js":
    case "ts": return parseJsTs(text)
    case "py": return parsePython(text)
    case "cs": return parseCSharp(text)
    case "go": return parseGo(text)
    case "rs": return parseRust(text)
    case "sql": return parseSql(text)
    default: return { imports: [], exports: [], namespace: null, refs: [] }
  }
}

const DOC_PATH_RE = /(?:^|[\s`("'\[\u300c\u300a（【：:])([A-Za-z0-9_.\-][A-Za-z0-9_.\-/]*\.(?:mjs|cjs|js|jsx|ts|tsx|py|cs|go|rs|sql|md))(?=$|[\s`)"'\]#§\u300d\u300b）】。，,；;:?])/gu
const BACKTICK_RE = /`([^`\n]+)`/g
const IDENT_CANDIDATE_RE = /^[A-Za-z_][A-Za-z0-9_]{2,60}$/
/** 点分属性路径：`agent.planningNextMoves`（配置键 / 字段路径的常见写法）。 */
const PROP_PATH_RE = /^[A-Za-z_][A-Za-z0-9_]*(?:\.[A-Za-z_][A-Za-z0-9_]*)+$/
const KNOWN_EXT_LOWER = new Set([...CODE_EXTENSIONS, ...DOC_EXTENSIONS].map((e) => e.toLowerCase()))

/**
 * 反引号内的点分属性路径（`agent.planningNextMoves`）——`IDENT_CANDIDATE_RE` 只认单词字符，
 * 带点整段被挡在候选面之外，`repo_graph(context)` 因此查不到 `planningNextMoves` 这类字面量。
 * 末段是已知文件扩展名时**排除**：`planning-step.mjs` 是档 token，归 `doc-path` 面；
 * 重复收进候选会让查询面用候选命中覆盖既有 suffix 语义。
 */
function isPropPathToken(raw) {
  if (raw.length > 80 || !PROP_PATH_RE.test(raw)) return false
  const last = raw.slice(raw.lastIndexOf(".") + 1)
  return !KNOWN_EXT_LOWER.has(`.${last.toLowerCase()}`)
}
const MD_HEADING_RE = /^\s*(#{1,4})\s+(.+?)\s*#*\s*$/

/**
 * 解析 Markdown 文档：
 * - pathRefs：文档中明确提到的源码/文档路径 token（含行号）
 * - symbolCandidates：反引号内合法标识符候选与点分属性路径候选（最终仅与仓内真实代码导出表求交集后才成边，零噪音；点分路径必然查不到导出表，故只作候选面、不入边）
 * - headings：H1–H4 章节标题（含层级与行号），供 `repo_graph(context)` 支持中文概念与多词主题检索
 */
export function parseMarkdownDoc(text) {
  const lines = String(text ?? "").split("\n")
  const pathRefs = []
  const symbolCandidates = []
  const headings = []
  const seenPath = new Set()
  const seenSym = new Set()
  let inFence = false

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    if (/^\s*(?:```|~~~)/.test(line)) {
      inFence = !inFence
      continue
    }
    if (inFence) continue

    const hm = MD_HEADING_RE.exec(line)
    if (hm) {
      const title = hm[2].replace(/`+/g, "").trim()
      if (title) headings.push({ title, level: hm[1].length, line: i + 1 })
    }

    DOC_PATH_RE.lastIndex = 0
    let m
    while ((m = DOC_PATH_RE.exec(line)) !== null) {
      const raw = m[1].replace(/^\.\//, "")
      if (raw.startsWith("http:") || raw.startsWith("https:")) continue
      const key = `${raw}\0${i + 1}`
      if (!seenPath.has(key)) {
        seenPath.add(key)
        pathRefs.push({ raw, line: i + 1 })
      }
    }

    BACKTICK_RE.lastIndex = 0
    while ((m = BACKTICK_RE.exec(line)) !== null) {
      const raw = m[1].trim()
      // 两支候选：单词形标识符（既有）∥ 点分属性路径（配置键 / 字段路径）。
      if (!IDENT_CANDIDATE_RE.test(raw) && !isPropPathToken(raw)) continue
      if (seenSym.has(raw)) continue
      seenSym.add(raw)
      symbolCandidates.push({ symbol: raw, line: i + 1 })
    }
  }
  return { pathRefs, symbolCandidates, headings }
}
