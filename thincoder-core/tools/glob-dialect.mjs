/**
 * glob-dialect.mjs — glob 方言（TOOLS.md §6.7 — 2026-09-06）单一权威模块（CLI）。
 *
 * `{a,b}` brace expansion is handled BEFORE the sentinel/escape flow (braces must
 * not be literal-escaped — a bare "star-star slash star .{js,txt}" pattern
 * previously escaped to a literal that silently matched nothing). Unsupported
 * extglob dialects (`?(x)`/`@(a|b)`/`+(x)`/`*(x)`/`!(x)`) and malformed braces
 * (empty `{}`, unclosed `{`, nested `{a,{b,c}}`) are EXPLICIT errors — never a
 * silent no-match. Exclude prefixes (`!pattern`) are the CALLER's job: the
 * glob/grep tools whitespace-split the pattern expression (splitGlobPatterns —
 * never inside a brace group) and pass the parts to compileGlobMatchers, which
 * intersects includes and excludes.
 *
 * Extracted from shared.mjs (2026-09-06 advisor #5 — shared.mjs exceeded the
 * 500-line cap after the TOOLS.md §6.7 move); shared.mjs re-exports these symbols so all existing
 * importers (system.mjs / ls filter / tests) keep their import paths.
 */

import { isAbsolute } from "node:path"

const BRACE_OPEN = "\u0003", BRACE_SEP = "\u0004", BRACE_CLOSE = "\u0005"
const EXT_GLOB_RE = /[@?+*!]\(/

export const GLOB_EXTGLOB_ERROR =
  "glob syntax error: unsupported extglob syntax — ?(x)/@(a|b)/+(x)/*(x)/!(x) are not supported; use {a,b} brace expansion or multiple space-separated patterns instead"
export const GLOB_EMPTY_BRACE_ERROR =
  'glob syntax error: empty brace group "{}" — put at least one alternative between the braces (e.g. {js,txt})'
export const GLOB_UNCLOSED_BRACE_ERROR =
  'glob syntax error: unclosed brace group — add a matching "}" (e.g. {js,txt})'
export const GLOB_NESTED_BRACE_ERROR =
  "glob syntax error: nested brace groups are not supported (e.g. {a,{b,c}}) — use a flat alternative list (e.g. {a,b,c})"

function assertNoExtglob(pattern) {
  if (EXT_GLOB_RE.test(pattern)) throw new Error(GLOB_EXTGLOB_ERROR)
}

/** Replace every {a,b,c} group with placeholder alternation markers. Runs BEFORE
 *  the sentinel/escape flow so the inserted alternation survives literal escaping. */
function expandBraces(pattern) {
  for (;;) {
    const open = pattern.indexOf("{")
    if (open === -1) return pattern
    let close = -1
    for (let j = open + 1; j < pattern.length; j++) {
      if (pattern[j] === "{") throw new Error(GLOB_NESTED_BRACE_ERROR)
      if (pattern[j] === "}") { close = j; break }
    }
    if (close === -1) throw new Error(GLOB_UNCLOSED_BRACE_ERROR)
    const inner = pattern.slice(open + 1, close)
    if (inner === "") throw new Error(GLOB_EMPTY_BRACE_ERROR)
    const alts = inner.split(",").map((a) => a.trim())
    pattern = pattern.slice(0, open) + BRACE_OPEN + alts.join(BRACE_SEP) + BRACE_CLOSE + pattern.slice(close + 1)
  }
}

/** Convert a single glob pattern to a RegExp (anchored full match). Supports the
 *  recursive "star-star" forms, single-star, "?", "[..]" character classes and
 *  {a,b} brace expansion. Malformed braces and unsupported extglob syntax throw
 *  explicit errors (no silent mismatch). `flags` is forwarded to the RegExp
 *  ("i" = case-insensitive; default = case-sensitive). */
export function globToRegex(pattern, flags = "") {
  pattern = String(pattern)
  assertNoExtglob(pattern)
  pattern = expandBraces(pattern)
  // Sentinel chars: \u0001/\u0002 never appear in real glob patterns (they
  // come from model output or the filesystem) — safe as **/ and ** placeholders.
  const DS = "\u0001", DP = "\u0002"
  const escaped = pattern
    .replace(/\*\*\//g, DS).replace(/\*\*/g, DP)
    .replace(/[.+^${}()|[\]\\]/g, "\\$&")
    .replace(/\*/g, "[^/]*").replace(/\?/g, "[^/]")
    .replace(new RegExp(DS, "g"), "(?:.+/)?")
    .replace(new RegExp(DP, "g"), ".*")
    .replace(new RegExp(BRACE_OPEN, "g"), "(?:")
    .replace(new RegExp(BRACE_SEP, "g"), "|")
    .replace(new RegExp(BRACE_CLOSE, "g"), ")")
  return new RegExp(`^${escaped}$`, flags)
}

/** Whitespace-split a glob expression into parts WITHOUT splitting inside {a,b}
 *  brace groups and WITHOUT splitting literal spaces inside a single pattern
 *  (2026-09-06 audit F1 / advisor #4): a whitespace run is a pattern separator
 *  ONLY when the next non-space token starts an exclusion ("!" — the TOOLS.md §6.7
 *  "include !exclude" form). So a BARE pattern like "docs/my file/*.md" and an
 *  exclude like "!docs/my file/**" each stay ONE part; the standard
 *  "js-pattern 空格 !test-pattern" form still splits into its two parts. */
export function splitGlobPatterns(expr) {
  const s = String(expr ?? "").trim()
  if (!s) return []
  const parts = []
  let depth = 0
  let cur = ""
  for (let i = 0; i < s.length; i++) {
    const ch = s[i]
    if (ch === "{") depth++
    else if (ch === "}") depth = Math.max(0, depth - 1)
    if (/\s/.test(ch) && depth === 0) {
      let j = i
      while (j < s.length && /\s/.test(s[j])) j++
      if (s[j] === "!") {
        if (cur) { parts.push(cur); cur = "" }
        i = j - 1 // next loop iteration continues at the "!"
        continue
      }
      // literal space inside a pattern (or trailing) — keep it in the current part
      cur += ch
      continue
    }
    cur += ch
  }
  if (cur) parts.push(cur)
  return parts
}

/** A "bare word" is a pattern that names no glob metacharacter at all (`*`, `?`, `[`, `{`),
 *  carries no path separator and does not start with `.` (so `.gitignore` stays an exact
 *  name). Callers that opt in (`opts.bareWord`) treat it as "any path whose name
 *  contains this word" — equivalent to the recursive star form with the word between
 *  two single-stars — so `case_field_acl` finds `v2_cfg_case_field_acl_delete.sql`
 *  without the caller having to spell the wildcards. */
export function isBareWordPattern(part) {
  const s = String(part)
  if (s === "" || s.startsWith(".") || s.startsWith("!") || s.includes("/")) return false
  return !/[*?\[{]/.test(s)
}

/** First ABSOLUTE pattern among the whitespace-split parts (leading "!" stripped), or `null`.
 *  Glob matching runs against root-relative paths, so an absolute pattern can never match
 *  anything — every caller that scans a root must REJECT it instead of reporting a silent
 *  zero-match. Two callers share this one predicate (the `repo_graph` tool face and
 *  `doc-graph/outline.mjs`); writing it once here keeps the judgement from drifting into two
 *  copies with the same error sentence. */
export function firstAbsoluteGlobPattern(expr) {
  return splitGlobPatterns(expr).map((p) => p.replace(/^!/, "")).find((p) => isAbsolute(p)) || null
}

/** Canonical rejection for an absolute glob pattern handed to a root-scanning caller.
 *  `outline` rejects it in two places — the tool-face pre-check (so a workspace fanout
 *  reports once instead of N times) and `doc-graph/outline.mjs` (the single-repo path) —
 *  and both must say the same thing. Returns the Error rather than throwing so each caller
 *  picks its own site. */
export function absoluteGlobRejection(expr) {
  return new Error(`repo_graph(outline)：glob 必须是根相对模式，收到绝对模式 "${expr}"；绝对定位请改用 paths`)
}

/** Does this string carry glob metacharacters — i.e. is it a PATTERN rather than a literal path?
 *  `outline`'s convenience route turns a glob-shaped `query` into `effectiveGlob`, and the
 *  workspace fanout's pre-check has to ask that same question — one predicate, one home. */
export function looksLikeGlob(s) {
  return /[*?{\[]/.test(String(s ?? ""))
}

/** Compile whitespace-split pattern parts (see splitGlobPatterns) into a matcher:
 *  non-"!" parts are includes, leading-"!" parts are excludes — a rel path matches
 *  when it matches ≥1 include (or there are no includes) and no exclude. Every
 *  part runs the full brace/error dialect through globToRegex (excludes too).
 *  `opts` — `{ ignoreCase }` compiles every part with the `i` flag; `{ bareWord }`
 *  rewrites metacharacter-free includes and excludes into the recursive contains-word
 *  form. Both default off, so every existing caller keeps its behavior. */
export function compileGlobMatchers(parts, opts = {}) {
  const flags = opts.ignoreCase === true ? "i" : ""
  const includes = []
  const excludes = []
  for (const p of parts) {
    const part = String(p)
    if (part.startsWith("!")) excludes.push(part.slice(1))
    else if (part !== "") includes.push(part)
  }
  const compile = (p) => globToRegex(p, flags)
  const include = includes.map((p) =>
    opts.bareWord === true && isBareWordPattern(p) ? compile(`**/*${p}*`) : compile(p))
  // Excludes speak the same dialect: a bare-word exclude that stayed an exact name would never exclude
  // anything once the include side became a substring match (`*.sql !delete` must drop `x_delete.sql`).
  const exclude = excludes.map((p) =>
    opts.bareWord === true && isBareWordPattern(p) ? compile(`**/*${p}*`) : compile(p))
  const test = (relPath) =>
    (include.length === 0 || include.some((re) => re.test(relPath))) &&
    !exclude.some((re) => re.test(relPath))
  return { include, exclude, test }
}
