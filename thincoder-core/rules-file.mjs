/**
 * rules-file.mjs — stream 规则（`.thincoder/rules/*.md`）的**发现与合并**单源（A 面）。
 *
 * 为什么单独成档（2026-12-01）：`config.mjs` 的装载期归一要用 `mergeFileRules`（批 #109 把
 * stream 规则合并从装配期挪到装载期，三端同源）。而 `rules.mjs` 同时承载 B 面（`.cursor/rules`），
 * 它 import `agent/helpers.mjs` 的 `FILE_MUTATORS`，而 `agent/helpers.mjs` 再出口
 * `agent/offload.mjs`，后者 `import { configDir } from "../config.mjs"` ——
 * `config → rules → helpers → offload → config` 成一个环：`rules.mjs` 顶层
 * `const PATH_TOOLS = new Set([...FILE_MUTATORS, …])` 在 `helpers` 尚未初始化时读 `FILE_MUTATORS`，
 * 抛 `ReferenceError: Cannot access 'FILE_MUTATORS' before initialization`（单独
 * `import agent/helpers.mjs` 即复现，5 个集成用例连带红）。
 *
 * 本档只依赖 `node:fs` ∥ `node:path` ∥ `./markdown.mjs`（后者零 import，同属叶层），
 * 所以 `config.mjs` 直连本档不成环。`rules.mjs` 再出口两件，`agent/assemble.mjs` 的导入面零改。
 *
 * 面定义（权威）= `docs/core/design/WORKSPACE.md` §2.3「规则发现面（一线程一语义）」：
 * `.thincoder/rules/*` 恒 = stream 规则。
 *
 * Stream rule file format (markdown + YAML frontmatter):
 *   ---
 *   pattern: "console\\.log"
 *   action: abort        # "abort"|"warn" (default: "warn")
 *   repeat: once         # "once"|"always" (default: "always")
 *   ---
 *   Use the project logger instead of console.log.
 *
 * The body becomes the rule message; if empty, falls back to `message` frontmatter.
 */
import { existsSync, readFileSync, readdirSync } from "node:fs"
import { join } from "node:path"
import { parseFrontmatter } from "./markdown.mjs"

/**
 * Scan `.thincoder/rules/` in the project root for `.md` rule files.
 * Returns an array of rule objects compatible with config.streamRules format.
 */
export function discoverRules(projectRoot) {
  const rulesDir = join(projectRoot, ".thincoder", "rules")
  if (!existsSync(rulesDir)) return []

  const rules = []
  let entries
  try { entries = readdirSync(rulesDir) } catch { return rules }

  for (const f of entries) {
    if (!f.endsWith(".md")) continue
    try {
      const text = readFileSync(join(rulesDir, f), "utf8")
      const fm = text.match(/^---\r?\n([\s\S]*?)\r?\n---/)
      if (!fm) continue
      const meta = parseFrontmatter(fm[1])
      const body = text.slice(fm[0].length).trim()
      if (!meta.pattern) continue
      // Strip surrounding quotes from frontmatter values (parseFrontmatter returns raw)
      const pattern = meta.pattern.replace(/^"(.*)"$/s, "$1").replace(/^'(.*)'$/s, "$1")
      const message = (meta.message || "").replace(/^"(.*)"$/s, "$1").replace(/^'(.*)'$/s, "$1")

      rules.push({
        pattern,
        message: body || message || "",
        action: meta.action || "warn",
        repeat: meta.repeat || "always",
        name: f.replace(/\.md$/, ""),
      })
    } catch { /* skip malformed rule files silently */ }
  }
  return rules
}

/** 装配合并：`.thincoder/rules/` 文件规则**置前**，config 规则按 `pattern` 去重（文件侧优先；
 *  逐字镜像原 CLI `make-agent.mjs` 语义）。文件规则为空 ⇒ 归一数组原样返回（零拷贝零改）。
 *  `discover` 可注入（核装配 `DEFAULT_DEPS.discoverRules` 缝——U79 装配序可机验；VSC 端壳同取本件）。 */
export function mergeFileRules(configRules, cwd, discover = discoverRules) {
  const rules = Array.isArray(configRules) ? configRules : []
  const fileRules = discover(cwd)
  if (fileRules.length === 0) return rules
  const filePatterns = new Set(fileRules.map((r) => r.pattern))
  return [...fileRules, ...rules.filter((r) => !filePatterns.has(r.pattern))]
}
