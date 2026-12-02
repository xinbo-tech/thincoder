/**
 * tools/shared.mjs — shared tool utilities, constants, OpenAI schema conversion
 * Imported by tools/file.mjs / system.mjs / web.mjs / git.mjs
 */

import { execFile } from "node:child_process"
import { readFileSync, existsSync, realpathSync, readdirSync, statSync, openSync, readSync, closeSync } from "node:fs"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { loadToolDoc, applyPromptInjections, expandKnowledgeTopics } from "../prompt-files.mjs"
import { WORK_MODES } from "../config-migrate.mjs"
import { spawnGit, gitTimeoutNote, GIT_TIMEOUT_MS } from "./git-run.mjs"

const __dirname = dirname(fileURLToPath(import.meta.url))
// 工具描述加载面——**核内单一解析面**（D-C13 / 契约 8）：解析根 = `prompt-files.mjs`
// （`import.meta.url` 为根，不依赖 cwd / 包名）；产品侧不再做路径运算。
// 缺档语义不变（契约 9）：工具描述 ⇒ 抛错（`loadToolDoc`）。
// 来源 = CLI `src/tools/shared.mjs` 的 `DESC`（`join(__dirname, "..", "tools", name + ".md")`）
// ——§2.5 #63 融合面：只改**根**，不改语义。
export const DESC = (name) => loadToolDoc(name)

export const MAX_READ_LINES = 2000
export const MAX_OUTPUT_CHARS = 200_000

// 写门两参的说明文本已搬出本档（设计 TOOLS §1.2）：文本单点 = `./write-gate-params.mjs`，这里只转出同一常量，
// 八处导入档的导入面（`from "./shared.mjs"`）一个字不改。
export { LEDGER_PARAM_DESC, LEDGER_PARAM_DESC_MEMORY, PROJECT_PARAM_DESC } from "./write-gate-params.mjs"

const ENCODING_DETECT_MAX_TRIM = 3
const SYNTAX_CHECK_TIMEOUT = 10000
export const BASH_TIMEOUT_MS = 120_000
// `IGNORED_DIRS` 退场（2026-10-27 四份名单合一）：单源 = `../skip-dirs.mjs` 的 `SKIP_DIRS`，
// 消费面 `search.mjs` 直接引它（一词一物——同一集合不再两个名字）。

/** SSRF guard: check if a hostname is private/internal. Shared by web.mjs and codemode.mjs.
 *  Returns TRUE for private hosts — callers block them. */
export function isPrivateHost(hostname) {
  const h = hostname.toLowerCase()
  // Local loopback + link-local names: BLOCK (true). These returned false
  // before — the guard was inverted for the most common SSRF targets
  // (localhost/127.x reach internal services unchecked).
  if (h === "localhost" || h === "0.0.0.0" || h.endsWith(".localhost")) return true
  if (h === "127.0.0.1" || h.startsWith("127.")) return true
  if (h === "169.254.169.254" || h === "metadata.google.internal") return true
  // IPv6 private ranges — only check if host contains ":"
  // fe80::/10 link-local covers fe80:…febf:… — startsWith("fe80:") is the
  // practical subset (fe8/fe9/fea/feb all begin fe8/feb — full range regex
  // would be /^fe[89ab][0-9a-f]:/; startsWith fe8 + fe9 + fea + feb covers it).
  if (h.includes(":")) {
    if (h === "::1" || h.startsWith("fc") || h.startsWith("fd")) return true
    if (/^fe[89ab][0-9a-f]:/.test(h)) return true
  }
  const m = h.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/)
  if (m) {
    // Octet range is NOT validated (999.10.0.1 parses but matches no private
    // prefix → treated as public). Intentional: the guard checks known-private
    // prefixes; invalid IPs are harmless false-negatives for SSRF purposes.
    const [a, b] = [Number(m[1]), Number(m[2])]
    if (a === 10 || (a === 172 && b >= 16 && b <= 31) || a === 192 && b === 168 || a === 169 && b === 254 || a === 0) return true
  }
  return false
}

/** Normalize Windows line endings to Unix: \r\n → \n.
 *  Applied on every text-file read so that edit/hash matching
 *  and hash computation are platform-consistent. */
export function normalizeEOL(text) {
  return text.replace(/\r\n/g, "\n")
}

/** Detect a file's EOL style by the type of its FIRST newline: "\r\n" first →
 *  the whole file is written back as CRLF; a bare "\n" or no newline → LF.
 *  Never counts occurrences (mixed files follow the first line's style). */
export function detectFileEol(text) {
  const i = text.indexOf("\n")
  return i > 0 && text[i - 1] === "\r" ? "\r\n" : "\n"
}

/** Join lines with the EOL style detected from the original text (write-back restore). */
export function joinWithEol(lines, originalText) {
  return lines.join(detectFileEol(originalText))
}

const MAJORITY_EOL_MAX_FILES = 20
const EOL_SNIFF_BYTES = 4096

/** Majority EOL style of a directory's existing files (≤20 files, first 4KB each).
 *  New files follow the directory's majority style; empty dir / tie / LF majority → "\n". */
export function majorityEol(dirPath) {
  let names
  try { names = readdirSync(dirPath) } catch { return "\n" }
  let crlf = 0, lf = 0
  for (const name of names) {
    if (crlf + lf >= MAJORITY_EOL_MAX_FILES) break
    try {
      const p = join(dirPath, name)
      if (!statSync(p).isFile()) continue
      const fd = openSync(p, "r")
      let head = ""
      try {
        const buf = Buffer.alloc(EOL_SNIFF_BYTES)
        const n = readSync(fd, buf, 0, EOL_SNIFF_BYTES, 0)
        head = buf.subarray(0, n).toString("utf8")
      } finally {
        closeSync(fd)
      }
      if (detectFileEol(head) === "\r\n") crlf++
      else lf++
    } catch { /* unreadable entry — skip */ }
  }
  return crlf > lf ? "\r\n" : "\n"
}

const CANDIDATE_MAX_LEN = 500
const CANDIDATE_PREVIEW_LEN = 80

/** Longest-common-substring length (rolling-row DP). Inputs are pre-truncated by the caller. */
function lcsLength(a, b) {
  // Reused DP buffers (review R9#6): per-line allocation caused GC pressure on
  // large files — hoist two module-level rows, grow to fit, swap by index.
  const need = b.length + 1
  if (_lcsBuf0.length < need) {
    const size = Math.max(need, _lcsBuf0.length * 2)
    _lcsBuf0 = new Uint16Array(size)
    _lcsBuf1 = new Uint16Array(size)
  }
  let prev = _lcsBuf0, cur = _lcsBuf1
  prev.fill(0, 0, need)
  let best = 0
  for (let i = 1; i <= a.length; i++) {
    cur[0] = 0
    const ca = a.charCodeAt(i - 1)
    for (let j = 1; j < need; j++) {
      if (ca === b.charCodeAt(j - 1)) {
        const v = prev[j - 1] + 1
        cur[j] = v
        if (v > best) best = v
      } else cur[j] = 0 // must reset — buffer is reused
    }
    const t = prev; prev = cur; cur = t
  }
  return best
}
let _lcsBuf0 = new Uint16Array(0), _lcsBuf1 = new Uint16Array(0)
/** Line-level similarity candidates for a failed edit: score = LCS(oldString, line) / max(len).
 *  Multi-line old_string matches on its FIRST line only (failures usually diverge there).
 *  Both sides are truncated to 500 chars before scoring so minified files can't blow the budget.
 *  Returns up to topN [{ line (1-based), preview, score }] with score >= threshold, best first. */
export function findCandidates(lines, oldString, topN = 3, threshold = 0.5) {
  const needle = oldString.split("\n")[0].slice(0, CANDIDATE_MAX_LEN)
  if (!needle) return []
  const scored = []
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i]
    if (!raw) continue
    const line = raw.length > CANDIDATE_MAX_LEN ? raw.slice(0, CANDIDATE_MAX_LEN) : raw
    const longer = Math.max(needle.length, line.length)
    const shorter = Math.min(needle.length, line.length)
    // LCS ≤ shorter side — a length ratio below the threshold can never reach it; skip the DP.
    if (shorter / longer < threshold) continue
    const score = lcsLength(needle, line) / longer
    if (score >= threshold) scored.push({ line: i + 1, preview: raw.slice(0, CANDIDATE_PREVIEW_LEN), score })
  }
  scored.sort((a, b) => b.score - a.score || a.line - b.line)
  return scored.slice(0, topN)
}

/** Appended to hashline_edit results when the file contains U+FFFD (encoding-corruption probe). */
export const FFFD_WARNING = "⚠ file contains U+FFFD (replacement char) — encoding may be corrupted; hash-based addressing may be unreliable. Consider fixing the file encoding first."

/**
 * 工具描述分档展开薄壳（设计 TOOLS §1 ∥ PROMPT-SYSTEM 设计档 §2 §7）：锚**独占一行**才算锚——完整档把那一行
 * 换成主题正文，极简档把那一行原样留下；句子里夹着的同形文字两档都按正文原样进模型可见文本，既不展开也不删。
 * 展开体一律交 `prompt-files.mjs` 的 `expandKnowledgeTopics`——壳只校验 mode 并选极简支，不复刻锚文法
 * （另起一套展开器 = 整行锚定那条规则写在两处，漂一处查不出）。
 * mode **必填、不给缺省**：缺省会让一次运行悄悄用上另一档的文本，而错处要到模型按错文本行事时才显形。
 * 非字符串描述恒等过（无锚可展开——与下方 `applyPromptInjections` 同一判据）。
 */
export function expandToolDescription(text, mode) {
  if (mode === undefined) throw new Error(`tool description: mode is required — pass one of ${WORK_MODES.join(" / ")}; no default is applied (a missing mode silently renders another tier's text)`)
  if (!WORK_MODES.includes(mode)) throw new Error(`tool description: mode must be one of ${WORK_MODES.join(" / ")} — got ${JSON.stringify(mode)}`)
  if (typeof text !== "string") return text
  return expandKnowledgeTopics(text, { tiny: mode === "tiny" })
}

/** Convert to OpenAI tools parameter format.
 *  分档缝 + 锚替换缝：`description` 先按 mode 展开知识锚（`expandToolDescription`）、再跑
 *  `applyPromptInjections`。顺序不可倒——注入值由端侧提供，倒过来会把注入值当主题锚再展开一次。
 *  调用点与各自传的档见设计 TOOLS §1 的表：主链按会话现读的 mode，其余五面取完整档 `"normal"`。
 *  非字符串 description 恒等过（无锚可替换）。
 *  `descriptionPostProcess`（可选钩子）跑在两者之后：宿主端对某端不存在的动作做行级剔除，剔的必须是
 *  **装配完的那份描述**（设计 TOOLS §1.1）——锚展开在装配期，剔除点放在展开之前就看不到展开面的内容。*/
export function toOpenAISchema(tool, mode) {
  const assembled = applyPromptInjections(expandToolDescription(tool.description, mode))
  return {
    type: "function",
    function: {
      name: tool.name,
      description: typeof tool.descriptionPostProcess === "function" ? tool.descriptionPostProcess(assembled) : assembled,
      parameters: tool.parameters,
    },
  }
}

/** Strip ANSI escape sequences */
export function sanitizeOutput(s) {
  return s
    // 有意为之：控制字符协议/转义序列剥离正则（ANSI/⟦ev⟧/SGR/history 双线分隔）
    .replace(/\x1b\[[0-9;?]*[\x40-\x7E]|\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)|\x1b[()][0-9A-B]|\x1b[=>#][0-9]?/g, "")
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
}

/** Truncate text to max chars, appending a truncation notice */
export function truncate(text, max = MAX_OUTPUT_CHARS) {
  if (text.length <= max) return text
  return text.slice(0, max) + `\n[... truncated: ${text.length - max} chars omitted — redirect to a file if you need the full output]`
}

/** Streaming decoder: encoding sniffing ASCII→UTF-8→GBK.
 *  KNOWN LIMITATION (accepted): the fallback is hardcoded to GBK (Chinese) —
 *  Shift-JIS/EUC-KR pages decode as mojibake. Real-world usage is dominated
 *  by UTF-8; a charset-aware variant would need the Content-Type header.
 *  Each call creates an independent decoder instance — must not be shared across parallel streams (internal decoder state accumulates). */
export function makeDecoder() {
  let decoder = null
  let pending = Buffer.alloc(0)
  return (d, flush = false) => {
    pending = Buffer.concat([pending, d])
    if (!decoder) {
      const hasHighByte = pending.some((b) => b >= 0x80)
      if (!hasHighByte) { const s = pending.toString("ascii"); pending = Buffer.alloc(0); return s }
      for (let trim = 0; trim <= ENCODING_DETECT_MAX_TRIM && !decoder; trim++) {
        try { new TextDecoder("utf-8", { fatal: true }).decode(pending.subarray(0, pending.length - trim)); decoder = new TextDecoder("utf-8") }
        catch { /* continue */ }
      }
      if (!decoder) decoder = new TextDecoder("gbk")
    }
    const s = decoder.decode(pending, { stream: !flush })
    pending = Buffer.alloc(0)
    return s
  }
}

/** Single-file git diff. Silently returns empty on failure. Large diffs that exceed maxBuffer are truncated rather than swallowed.
 *  #208①（2026-09-25）：体转 async 薄壳委托 `spawnGit` 单点（GIT_ENV 加固 + 两档超时 + 树杀 + 非阻塞）；
 *  形保真 = trim / 200 行截断 / 10MB 溢出取部分输出 / 失败静默回 `""`（调用面 5 处 `await` 化）。 */
export async function gitDiffOne(cwd, abs) {
  try {
    const diff = (await spawnGit(cwd, ["--no-pager", "diff", "--no-color", "--", abs], {
      maxBuffer: 10 * 1024 * 1024,
    })).trim()
    if (!diff) return ""
    const lines = diff.split("\n")
    if (lines.length <= 200) return diff
    return lines.slice(0, 200).join("\n") + `\n... (${lines.length - 200} more diff lines)`
  } catch (e) {
    // maxBuffer overflow: e.stdout contains partial collected output; other errors (non-git repo etc.) return empty
    if (e.code === "ERR_CHILD_PROCESS_STDIO_MAXBUFFER" && e.stdout) {
      const lines = e.stdout.toString().split("\n")
      return lines.slice(0, 200).join("\n") + `\n... (diff too large, showing first 200 of more lines)`
    }
    return ""
  }
}

/** Auto syntax check after file modification */
export async function autoSyntaxCheck(abs) {
  if (!/\.(m?js)$/i.test(abs)) return ""
  try {
    await new Promise((resolve, reject) => {
      const child = execFile("node", ["--check", abs], { timeout: SYNTAX_CHECK_TIMEOUT, stdio: ["ignore", "pipe", "pipe"] })
      let stderr = ""
      child.stderr.on("data", (d) => { stderr += d.toString() })
      child.on("error", reject)
      child.on("close", (code) => {
        if (code === 0) resolve()
        else {
          const err = new Error(stderr.trim() || `node --check exited with code ${code}`)
          err.stderr = stderr
          reject(err)
        }
      })
    })
    return "\nSyntax: OK"
  } catch (e) {
    const err = (e.stderr || e.stdout || e.message || "").toString().split("\n").slice(0, 3).join("\n")
    return `\nSyntax: FAILED — ${err}\n(If this file was corrupted by a bad edit, recover it from a checkpoint: checkpoint action=list then action=rewind with the latest id.)`
  }
}

/** Resolve realpath by walking up the directory tree */
function realpathNearest(abs) {
  let cur = abs
  const tail = []
  while (!existsSync(cur)) {
    const parent = dirname(cur)
    if (parent === cur) return abs
    tail.unshift(cur.slice(parent.length + 1))
    cur = parent
  }
  try { const real = realpathSync(cur); return tail.length ? join(real, ...tail) : real }
  catch { return abs }
}

// cwd is effectively constant per CLI session — the cache never grows in
// practice. A long-running server with rotating cwds would leak; revisit with
// an LRU if that usage ever appears.
const realCwdCache = new Map()
/** Resolve cwd to realpath, cached */
function realCwd(cwd) {
  if (!realCwdCache.has(cwd)) realCwdCache.set(cwd, realpathNearest(resolve(cwd)))
  return realCwdCache.get(cwd)
}

/** Resolve a user-supplied path relative to cwd — no directory boundary assertion
 *  (§10.1 2026-09-02: workspace confinement removed; resolveInCwd ≡ resolveExternal,
 *  trust model + approval gate is the only guard — same boundary as bash). */
export function resolveInCwd(ctx, p) {
  return resolveExternal(ctx, p)
}

/** Resolve a path relative to cwd without boundary check — kept for compatibility (≡ resolveInCwd) */
export function resolveExternal(ctx, p) {
  if (typeof p !== "string" || !p.trim()) {
    throw new Error("path is required (pass a non-empty file or directory path string)")
  }
  const cwd = realCwd(ctx.cwd)
  return resolve(cwd, p)
}

/** Coarse segmentation for destructive pre-check (also splits on > >> < so destructive detection still works through redirection) */
export function shellSegments(command) {
  return command.split(/&&|\|\||>>|\$\(|[;|\n<>]|`|[(]/)
}

/**
 * Blank out quoted regions (single/double/backtick) with spaces, preserving length.
 * Lets detectDanger ignore shell metacharacters inside quoted script bodies —
 * e.g. `node -e "if (a > b) …"` comparisons are not danger signals.
 */
function blankQuoted(command) {
  let out = ""
  let quote = null
  for (let i = 0; i < command.length; i++) {
    const ch = command[i]
    if (quote) {
      if (ch === "\\" && quote !== "'") { out += " "; i++; out += " "; continue }
      if (ch === quote) { quote = null; out += " "; continue }
      // Backticks are COMMAND SUBSTITUTION — the content executes, so it must
      // stay visible to detectDanger (echo `cat > /tmp/x` still runs). Only '
      // and " are literal regions.
      out += quote === "`" ? ch : " "
    } else if (ch === "'" || ch === '"' || ch === "`") {
      quote = ch
      out += " "
    } else {
      out += ch
    }
  }
  return out
}

/**
 * Whether a single command segment is destructive — ALWAYS FALSE (deliberate).
 *
 * 决策(2026-08):文本拦截对恶意模型是安全剧场——空白变体/heredoc/node -e/写脚本执行
 * 都能绕过,拦住的只有正常操作(如清理临时目录、rm node_modules 重装)。
 * 真实防线在工具审批层(autoApprove)与快照兜底(gitGuardSnapshot / checkpoint auto-snapshot),
 * 与 env 过滤、git 破坏操作"快照后放行、永不拦截"同一哲学。
 * 项目工具自带确认门(如 thin5 scripts/db.mjs --write/--danger)不应被双重拦截。
 */
export function isDestructiveCommand() {
  return false
}

/**
 * 危险命令识别(只标注、不拦截)——参考 kimi-code apps/kimi-code/src/tui/reverse-rpc/approval/adapter.ts
 * DANGER_PATTERNS。定位:给审批中的人打红色警告标签,提升决策信息,不是机器防线。
 * 拦截无用(可绕过),标注有用(人看到了才知道该多看一眼)。
 */
const DANGER_PATTERNS = [
  { pattern: /\brm\s+(-[a-zA-Z]*[rRfF][a-zA-Z]*|--recursive|--force)/i, label: "recursive delete" },
  { pattern: /\bsudo\b/i, label: "sudo" },
  { pattern: /\b(curl|wget)\b[^|]*\|\s*(sh|bash|zsh)\b/i, label: "pipe to shell" },
  { pattern: /\bdd\b[^|]*\bof=/i, label: "dd write" },
  { pattern: /\bmkfs\b/i, label: "mkfs" },
  { pattern: />\s*\/dev\/(sd|nvme|disk|hd)/i, label: "write to raw device" },
  { pattern: /\bchmod\s+(?:-[rR]\s+)?777\b/i, label: "chmod 777" },
  { pattern: /:\(\)\s*\{\s*:\|:&\s*\}/i, label: "fork bomb" },
]

/** 返回危险标注 label(如 "recursive delete");无危险返回 undefined。
 *  引号感知:引号(单/双)内的内容清空后再检测——commit message、echo 文本等
 *  纯文本不误标;危险命令(rm -rf "$dir")的参数在引号外,仍命中。
 *  反引号内容保留(命令替换会执行)。 */
export function detectDanger(command) {
  const s = blankQuoted(String(command ?? ""))
  for (const { pattern, label } of DANGER_PATTERNS) {
    if (pattern.test(s)) return label
  }
  return undefined
}


/** Glob dialect (TOOLS.md §6.7) lives in glob-dialect.mjs — single authority for
 *  brace expansion / exclusion / explicit syntax errors (extracted 2026-09-06 —
 *  advisor #5: shared.mjs exceeded 500 lines). Re-exported so existing importers
 *  (system.mjs tools, ls filter, tests) keep their import paths unchanged. */
export {
  globToRegex,
  firstAbsoluteGlobPattern,
  absoluteGlobRejection,
  looksLikeGlob,
  splitGlobPatterns,
  compileGlobMatchers,
  GLOB_EXTGLOB_ERROR,
  GLOB_EMPTY_BRACE_ERROR,
  GLOB_UNCLOSED_BRACE_ERROR,
  GLOB_NESTED_BRACE_ERROR,
} from "./glob-dialect.mjs"


/** Decode a numeric HTML entity to its code point — invalid/out-of-range
 *  values (e.g. &#999999999999;) must not throw RangeError; keep the source
 *  text as-is (display-only residue is acceptable). */
function decodeNumericEntity(_, digits) {
  const n = Number(digits)
  return Number.isSafeInteger(n) && n <= 0x10ffff ? String.fromCodePoint(n) : _
}

/** Strip HTML tags. KNOWN LIMITATION (accepted): the `/<[^>]+>/g` regex treats
 *  the first `>` (or a `<` inside an attribute value) as the tag boundary —
 *  `<img alt="a > b">` truncates the match and leaves text residue. A full
 *  HTML parser is out of scope; real-world HTML with angle brackets in
 *  attributes is rare and the residue is display-only (never parsed). */
export function stripTags(html) {
  return html
    .replace(/<[^>]+>/g, "")
    .replace(/&#0*(\d+);/g, (m, n) => decodeNumericEntity(m, n))
    .replace(/&#x([0-9a-fA-F]+);/g, (m, h) => decodeNumericEntity(m, parseInt(h, 16)))
    .replace(/&nbsp;|&ensp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim()
}

/** HTML → plain text: strip scripts/styles, newline block tags, strip tags, decode entities, compress blank lines */
export function htmlToText(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, "")
    .replace(/<\/(p|div|li|ul|ol|h[1-6]|tr|table|section|article|header|footer|blockquote|pre)>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<li[^>]*>/gi, "- ")
    .replace(/<[^>]+>/g, "")
    .replace(/&#0*(\d+);/g, (m, n) => decodeNumericEntity(m, n))
    .replace(/&#x([0-9a-fA-F]+);/g, (m, h) => decodeNumericEntity(m, parseInt(h, 16)))
    .replace(/&nbsp;|&ensp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&") // &amp; must be decoded last, otherwise &amp;lt; gets double-decoded to <
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s*\n\s*\n+/g, "\n\n")
    .trim()
}

/** git 失败消息构造单点（#55 fail-closed——`runGit` / `runGitRaw` 两读取面同款）：形态 =
 *  `git <args…> failed: <stderr 首行> (cwd: <绝对 cwd>)`；**非仓**失败（退出码 128 ∧ stderr 首行含
 *  `not a git repository`）尾附 workdir 指引；spawn 失败（无 stderr）取 `e.message` 首行——**禁空尾**。
 *  **超时**（`e.timedOut`——§6.14）：帧 + 单源超时注（`gitTimeoutNote`，含树杀尽义与恢复指引）。 */
export function gitFailureMessage(e, cmdArgs, cwd) {
  if (e?.timedOut) return `git ${cmdArgs.join(" ")} failed: ${gitTimeoutNote(e.timeoutMs ?? GIT_TIMEOUT_MS)} (cwd: ${resolve(cwd ?? ".")})`
  const stderr = String(e?.stderr ?? "").trim()
  const first = stderr.split("\n")[0].trim() || String(e?.message || e?.code || "unknown error").split("\n")[0]
  const notRepo = e?.status === 128 && first.includes("not a git repository")
  // cwd 缺省（无任何现调用点——防失败路径自戕）：`execFileSync` 用进程 cwd ⇒ 消息同源取之
  return `git ${cmdArgs.join(" ")} failed: ${first} (cwd: ${resolve(cwd ?? ".")})${notRepo ? " — pass workdir to run git inside a repository" : ""}`
}

/** Execute a git command. maxBuffer 10MB prevents large diff/log overflow; on overflow, returns truncated partial output rather than empty.
 *  config: optional array of `-c key=value` overrides (e.g. ["http.proxy=http://10.2.2.112:3128"]) —
 *  inserted verbatim after `git`, so network actions (push/fetch/pull/ls-remote) can route through a proxy.
 *  §6.14：体改**异步薄壳**委托 `spawnGit` 单点（加固 env + 两档超时 + 树杀）；trim / `\r` / 溢出 / 抛出四形逐字保留。 */
export async function runGit(cwd, cmdArgs, config = []) {
  try {
    return (await spawnGit(cwd, [...config, ...cmdArgs], { maxBuffer: 10 * 1024 * 1024 })).trim().replace(/\r/g, "")
  } catch (e) {
    // maxBuffer overflow: e.stdout contains partial collected output — return it
    // (callers show "(truncated)"-style tails). Every OTHER failure (non-git repo,
    // permission, bad command) THROWS (#55): a swallowed "" used to render as
    // "(clean — no changes)" / "(no commits)" — indistinguishable from a real
    // empty result. dispatch renders the throw as `Error: …` with ok:false (model-visible).
    if (e.code === "ERR_CHILD_PROCESS_STDIO_MAXBUFFER" && e.stdout) {
      return String(e.stdout).trim().replace(/\r/g, "").split("\n").slice(0, 200).join("\n")
    }
    throw new Error(gitFailureMessage(e, cmdArgs, cwd))
  }
}
