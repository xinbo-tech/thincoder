/**
 * agent-tools/doc-graph.mjs — `repo_graph` 工具面（Context Graph v2，统一项目知识与架构图谱）。
 *
 * 六动作全只读、按 mtime 自动懒增量同步，无需手工 `scan`、不强绑 `PROJECT-MANIFEST.json`：
 *  - `context`：按文件路径/符号名/文档/关键词一键生成「动笔前必读上下文包」（需求/设计档 + 上游调用方 + 同级兄弟 + 下游依赖 + 关联测试 + 每档行数），并将核心必读清单记入 `agent._graphReadingPack` 供 Planning next moves 对账；
 *  - `impact`：改签名/删文件/重构前的 1–4 跳全仓反向影响面（源码 + 文档 + 测试）；
 *  - `overview`：全仓架构骨架（语言统计 + Top Hub + 目录依赖 + 入口文件）；
 *  - `outline`：批量文档 H1–H4 章节树 / 按标题抽节 / 源码顶层签名大纲（收编原 `peek` 精华）；
 *  - `refs`：单档出入引用与断链反查；
 *  - `symbol`：单个导出符号的定义档与全部引用方（按边 kind 分组），便于查「这个符号还有谁在用」。
 *
 * 导出 `repoGraphTool` / `repoGraphReadTool` 及向后兼容别名 `docGraphTool` / `docGraphReadTool`（同体全只读）。
 * W8 契约②：本档仅动态 import `../doc-graph.mjs` 与 `../doc-graph/outline.mjs`，端壳静态闭包零命中 `node:sqlite`。
 */
import { existsSync } from "node:fs"
import { isAbsolute, relative, resolve } from "node:path"
import { DESC } from "../tools/shared.mjs"

const ACTIONS = ["context", "impact", "overview", "outline", "refs", "symbol"]

function resolveTargetInput(args, ctx) {
  const anchor = ctx?.agent?.cwd ?? ctx?.cwd
  const given = typeof args?.target === "string" ? args.target.trim() : ""
  if (!given) {
    if (!anchor) throw new Error("repo_graph：target 缺失且会话锚不可用，请传入绝对项目根路径")
    return resolve(anchor)
  }
  if (!isAbsolute(given) && !anchor) {
    throw new Error("repo_graph：会话锚不可用，相对 target 无法解析，请传入绝对路径")
  }
  return resolve(anchor ?? ".", given)
}

/**
 * P0-3 `target` 上溯：`targetAbs` 经 `resolveQueryRoot` 判根 ——
 * 子目录入参上溯到最近的项目根（不按子目录建图）；不存在的目标直接报错；
 * 多项目父工作区只对 `overview` 放行（需求 F4「多项目父工作区自动列子仓清单」），
 * 其余四动作拒并列出候选子仓，绝不当一棵树建图。
 */
function resolveQueryRootOrThrow(targetAbs, action, mod) {
  const r = mod.resolveQueryRoot(targetAbs)
  if (r.ok) return r.root
  if (r.reason === "missing") throw new Error(`repo_graph：target 不存在：${r.abs}`)
  if (action === "overview") return r.abs
  const list = r.candidates.map((c) => c.root).join(" · ")
  throw new Error(`repo_graph(${action})：target 是多项目父工作区（${r.abs}），不会跨仓建一张图 —— 请用 target 指名其中一个子项目：${list}`)
}

function makeRepoGraphTool(docName) {
  return {
    name: "repo_graph",
    description: DESC(docName),
    parameters: {
      type: "object",
      required: ["action"],
      properties: {
        action: {
          type: "string",
          enum: ACTIONS,
          description: "Query mode: `context` (must-read pack for a file/symbol/doc or topic keywords: requirements, design, callers, siblings, deps, tests with line counts), `impact` (1-4 hop reverse impact across code, docs, tests), `overview` (repo architecture hubs and directory deps), `outline` (batch Markdown heading trees / section extraction by title / top-level code outline), `refs` (all incoming/outgoing refs and broken links for one file/doc), `symbol` (who defines one exported symbol and who imports/cites it — grouped by edge kind; exact symbol match only).",
        },
        query: {
          type: "string",
          description: "For `context`/`impact`/`refs`/`symbol` (required): file path, filename, exported symbol, or Chinese/English topic keywords (space-separated multi-keywords matched against Markdown H1-H4 headings, file paths, and exported symbols; plain strings, no prefix). `symbol` takes exactly one exported symbol name. For `outline` (optional): comma-separated heading title terms to extract matching Markdown sections, or a single file/directory path shortcut.",
        },
        paths: {
          type: "array",
          items: { type: "string" },
          description: "For `outline`: explicit file or directory paths to inspect.",
        },
        glob: {
          type: "string",
          description: "For `outline`: glob pattern for batch inspection (e.g. `docs/core/design/*.md`, supports `**`, `{a,b}`, `!exclude`).",
        },
        target: {
          type: "string",
          description: "Optional project root directory (defaults to the current session cwd).",
        },
        depth: {
          type: "number",
          description: "Optional depth (1-4). For `impact`: reverse hop depth (default 2). For `outline`: Markdown heading level cap (auto-adapts by batch size when omitted: H1-H4 for <=5 files, compact H1-H2 for large batches).",
        },
        maxFiles: {
          type: "number",
          description: "Optional max file count for `outline` (default 80, max 120).",
        },
        includeProcessDocs: {
          type: "boolean",
          description: "For `outline`: include process-layer docs (batch records/archived material); omitted = excluded by default.",
        },
      },
      additionalProperties: false,
    },
    readonly: true,
    isReadonlyAction() { return true },
    async execute(args, ctx) {
      const action = args?.action
      if (!ACTIONS.includes(action)) {
        throw new Error(`repo_graph：action 非法（${JSON.stringify(action ?? null)}）——取值 ∈ {${ACTIONS.join(", ")}}`)
      }
      const explicitTarget = typeof args?.target === "string" && args.target.trim() !== ""
      const targetAbs = resolveTargetInput(args, ctx)
      const mod = await import("../doc-graph.mjs")
      // 显式 target ⇒ 立即判根（子目录上溯 / 工作区拒载）；未显式传 ⇒ 先保留会话锚，
      // 给下面的「query 指向子仓内档自动落仓」让路（既有已验收能力），落不到才判根。
      const root = explicitTarget ? resolveQueryRootOrThrow(targetAbs, action, mod) : targetAbs

      if (action === "outline") {
        const outlineRoot = explicitTarget ? root : resolveQueryRootOrThrow(targetAbs, action, mod)
        const { queryOutline } = await import("../doc-graph/outline.mjs")
        return queryOutline(outlineRoot, {
          paths: args?.paths,
          glob: args?.glob,
          query: args?.query,
          maxFiles: args?.maxFiles,
          depth: args?.depth,
          includeProcessDocs: args?.includeProcessDocs === true,
        })
      }

      if (action === "overview") return mod.queryOverview(root)

      let q = typeof args?.query === "string" ? args.query.trim() : ""
      if (!q) {
        throw new Error(`repo_graph(${action})：query 缺失（必填，请传源码路径、符号名、文档路径或关键词）`)
      }

      // 多项目父工作区便捷落仓：未显式传 target 但 query 指向子仓内具体文件时，自动落到该子仓根
      let effectiveRoot = root
      if (!explicitTarget) {
        const candAbs = isAbsolute(q) ? resolve(q) : resolve(root, q)
        if (existsSync(candAbs)) {
          const subRoot = mod.resolveProjectRootForFile(candAbs, root)
          if (subRoot !== root) {
            const rel = relative(subRoot, candAbs).replace(/\\/g, "/")
            if (rel && !rel.startsWith("..")) {
              effectiveRoot = subRoot
              q = rel
            }
          }
        }
      }

      if (action === "context") {
        if (!explicitTarget && effectiveRoot === root) effectiveRoot = resolveQueryRootOrThrow(targetAbs, action, mod)
        const res = await mod.queryContextPack(effectiveRoot, q)
        if (res?.ok && Array.isArray(res.readingPack) && ctx?.agent) {
          if (!Array.isArray(ctx.agent._graphReadingPack)) ctx.agent._graphReadingPack = []
          for (const item of res.readingPack) {
            const fullPath = resolve(effectiveRoot, item.path)
            const display = relative(resolve(ctx.agent.cwd ?? effectiveRoot), fullPath).replace(/\\/g, "/") || item.path
            if (!ctx.agent._graphReadingPack.some((x) => x.path === display)) {
              ctx.agent._graphReadingPack.push({ ...item, path: display })
            }
          }
        }
        return res.text
      }
      if (action === "impact") {
        const impactRoot = !explicitTarget && effectiveRoot === root ? resolveQueryRootOrThrow(targetAbs, action, mod) : effectiveRoot
        return mod.queryImpact(impactRoot, q, { depth: args?.depth })
      }
      const refsRoot = !explicitTarget && effectiveRoot === root ? resolveQueryRootOrThrow(targetAbs, action, mod) : effectiveRoot
      if (action === "symbol") return mod.querySymbol(refsRoot, q)
      return mod.queryRefs(refsRoot, q)
    },
  }
}

export const repoGraphTool = makeRepoGraphTool("repo_graph")
export const repoGraphReadTool = makeRepoGraphTool("repo_graph-read")
export const docGraphTool = repoGraphTool
export const docGraphReadTool = repoGraphReadTool
