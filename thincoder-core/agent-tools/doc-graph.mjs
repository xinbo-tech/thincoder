/**
 * agent-tools/doc-graph.mjs — `repo_graph` 工具面（Context Graph v2，统一项目知识与架构图谱）。
 *
 * 六动作全只读、按 mtime 自动懒增量同步，无需手工 `scan`、不强绑 `PROJECT-MANIFEST.json`：
 *  - `context`：按文件路径/符号名/文档/关键词一键生成「动笔前必读上下文包」（需求/设计档 + 上游调用方 + 同级兄弟 + 下游依赖 + 关联测试 + 每档行数），并将核心必读清单记入 `agent._graphReadingPack` 供 Planning next moves 对账；
 *  - `impact`：改签名/删文件/重构前的 1–4 跳全仓反向影响面（源码 + 文档 + 测试）；
 *  - `overview`：全仓架构骨架（语言统计 + Top Hub + 目录依赖 + 入口文件）；
 *  - `outline`：批量文档 H1–H4 章节树 / 按标题抽节 / 源码顶层签名大纲（收编原 `peek` 精华）；
 *  - `refs`：单档出入引用与断链反查（`edgeType` 按 kind 过滤、`offset` 翻页）；
 *  - `symbol`：单个导出符号的定义档与全部引用方（按边 kind 分组），便于查「这个符号还有谁在用」。
 *
 * 导出 `repoGraphTool` / `repoGraphReadTool` 及向后兼容别名 `docGraphTool` / `docGraphReadTool`（同体全只读）。
 * W8 契约②：本档仅动态 import `../doc-graph.mjs` 与 `../doc-graph/outline.mjs`，端壳静态闭包零命中 `node:sqlite`。
 */
import { existsSync } from "node:fs"
import { isAbsolute, relative, resolve } from "node:path"
import { DESC, firstAbsoluteGlobPattern, absoluteGlobRejection, looksLikeGlob } from "../tools/shared.mjs"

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
 * P0-3 `target` 上溯 + 父工作区分流：`targetAbs` 经 `resolveQueryRoot` 判根 ——
 * 子目录入参上溯到最近的项目根（不按子目录建图）；不存在的目标直接报错；
 * 多项目父工作区：`overview` 放行（列子仓清单，需求 F4「多项目父工作区自动列子仓清单」），
 * 其余五动作扇出（逐子仓各查各的、按仓分组），绝不当一棵树建图。显式与不显式 `target` 同此分流。
 * 扇出不设子仓数上限；逐仓 `syncGraph` 懒增量，未缓存超大仓照常全量冷建图（用户拍板接受首次建图成本，不跳 `skippedCold`）。
 * 三态返回：单仓 `{root}` / `overview` 父工作区 `{root}` / 五动作父工作区 `{fanout, candidates}`。
 */
function resolveQueryRootFanout(targetAbs, action, mod) {
  const r = mod.resolveQueryRoot(targetAbs)
  if (r.ok) return { root: r.root }
  if (r.reason === "missing") throw new Error(`repo_graph：target 不存在：${r.abs}`)
  if (action === "overview") return { root: r.abs }
  return { fanout: true, candidates: r.candidates }
}

/** 候选子仓名单的展示串：仓名并列，>10 截断为「前 10 名 …（共 N 仓）」（防超大父工作区刷屏；仓名相对父工作区已够定位，`target` 点名可用）。 */
function formatCandidateNames(candidates) {
  const names = candidates.map((c) => c.name)
  return names.length <= 10 ? names.join(" · ") : `${names.slice(0, 10).join(" · ")} …（共 ${names.length} 仓）`
}

/**
 * 父工作区相对形 → 子仓相对：相对形的首段恰好等于本子仓名时剥掉那一段。
 * 首段不点名任何子仓的相对形（如 `docs/**`）原样下传 —— 那是既有的「逐子仓各扫自己那份」用法。
 * 绝对路径不动。只有扇出那一层知道子仓名，所以重基住在这里，不住 `outline.mjs`。
 */
function rebaseWorkspacePath(value, name) {
  const s = String(value ?? "").trim()
  if (!s || isAbsolute(s)) return value
  const prefix = `${name}/`
  // win32 下按小写比对，与 `outline.mjs` 的 `underRoot` 同一口径 —— 否则 `Thincoder/docs/...`
  // 会被 `underRoot` 认作本仓内、却被这里判为「不点名本仓」，两处对同一入参给出相反结论。
  const [hay, needle] = process.platform === "win32" ? [s.toLowerCase(), prefix.toLowerCase()] : [s, prefix]
  return hay.startsWith(needle) ? s.slice(prefix.length) : value
}

/**
 * 逐候选子仓各查一次（各自 `syncGraph` 建图、互不混边），结果按子仓分组并列。
 * 空仓（按各动作未命中文案 / 结构信号判，均产自 `doc-graph.mjs` / `outline.mjs`，本仓可控）跳过；
 * 单仓查询抛错捕获为该组一行错误、不中断其余仓；全部空仓回一行汇总。
 * `context` 的 `ambiguous`（多候选需精化）不算空仓——它给候选清单，仍收录。
 */
async function runWorkspaceFanout(action, candidates, q, args, mod, queryOutlineImpl) {
  // outline 的 paths/glob/query 三者全空是「调用方用法错」，与具体哪个仓无关——进扇出循环前一次性抛出原生报错，
  // 不降级成 N 段「该子仓查询失败」。queryOutline 不走图谱库、零输入在扫盘前即抛，成本低。
  if (action === "outline") {
    const hasPaths = Array.isArray(args?.paths) && args.paths.length > 0
    const hasGlob = typeof args?.glob === "string" && args.glob.trim() !== ""
    const hasQuery = typeof args?.query === "string" && args.query.trim() !== ""
    if (!hasPaths && !hasGlob && !hasQuery) await queryOutlineImpl(candidates[0].root, {})
    // 绝对 glob 同理是与具体哪个仓无关的「调用方用法错」：它一律命中不了任何 rel，先抛一次，
    // 不降级成 N 段「该子仓查询失败」再让模型从重复行里自己拼出原因。
    // glob 形的 `query` 会被 `outline.mjs` 的便捷路由当成 `effectiveGlob`（无 paths、无 glob 时），
    // 所以这条预检必须一并盖住它 —— 否则它绕过这里，同样退化成 N 段重复行。
    if (hasGlob || (!hasPaths && hasQuery && looksLikeGlob(args.query))) {
      const absPattern = firstAbsoluteGlobPattern(hasGlob ? args.glob : args.query)
      if (absPattern) throw absoluteGlobRejection(absPattern)
    }
  }
  const sections = []
  for (const c of candidates) {
    let body = ""
    let empty = false
    try {
      if (action === "context") {
        const res = await mod.queryContextPack(c.root, q)
        body = res?.text ?? ""
        empty = !(res?.ok || res?.ambiguous)
      } else if (action === "impact") {
        body = await mod.queryImpact(c.root, q, { depth: args?.depth })
        empty = body.startsWith("repo_graph(impact)：未找到与")
      } else if (action === "symbol") {
        body = await mod.querySymbol(c.root, q)
        empty = body.includes("：无命中（exports.symbol")
      } else if (action === "refs") {
        body = await mod.queryRefs(c.root, q, { edgeType: args?.edgeType, offset: args?.offset })
        empty = body.startsWith("repo_graph(refs)：未找到与")
      } else {
        // 父工作区相对形按仓重基（见 `rebaseWorkspacePath`）：从会话锚写的 `<子仓>/docs/...` 先剥成子仓相对，
        // 首段不点名本仓的形原样下传 —— 同一次调用里只有名字对上的那个仓会命中，其余仓照常落空被空仓过滤。
        const cPaths = Array.isArray(args?.paths)
          ? args.paths.map((p) => (typeof p === "string" ? rebaseWorkspacePath(p, c.name) : p))
          : args?.paths
        const cGlob = typeof args?.glob === "string" ? rebaseWorkspacePath(args.glob, c.name) : args?.glob
        const cQuery = typeof args?.query === "string" ? rebaseWorkspacePath(args.query, c.name) : args?.query
        // 路径形 query 在该仓不存在时 queryOutline 会按「无 glob/paths/有效 query」抛错；
        // 扇出语义里这是空仓，先判掉再落到文本识别，免得空仓被记成「查询失败」。
        const oq = typeof cQuery === "string" ? cQuery.trim() : ""
        if (oq && !cPaths && !cGlob && !looksLikeGlob(oq) && !existsSync(resolve(c.root, oq))) {
          empty = true
        } else {
          body = await queryOutlineImpl(c.root, { paths: cPaths, glob: cGlob, query: cQuery, depth: args?.depth, includeProcessDocs: args?.includeProcessDocs === true })
          empty = body.startsWith("[Outline] 未匹配到任何文件")
        }
      }
    } catch (e) {
      sections.push(`### 子仓 ${c.name}（${c.root}）\n\n（该子仓查询失败：${e.message}）`)
      continue
    }
    if (empty || !body.trim()) continue
    sections.push(`### 子仓 ${c.name}（${c.root}）\n\n${body}`)
  }
  if (sections.length === 0) {
    const shown = formatCandidateNames(candidates)
    const target = [q || args?.query, args?.glob, ...(Array.isArray(args?.paths) ? args.paths : [])].filter((s) => typeof s === "string" && s.trim()).join(" ")
    // 基准说明必须按动作分叉：重基只发生在 `outline` 支（见循环内对 `cPaths` / `cGlob` / `cQuery` 的处理），
    // 其余四动作从未重基 —— 对它们宣称「已剥过前缀」是不实陈述（评审轮次 1 #1）。
    const baseNote = action === "outline"
      ? "`paths`/`glob`/`query` 按各子仓根解析；从会话锚写的 `<子仓名>/...` 会落到它点名的那个子仓。"
      : "`query` 按各子仓根解析。"
    return `repo_graph(${action})：在父工作区各子仓均未命中 ${JSON.stringify(target)}（已查 ${candidates.length} 个子仓：${shown}）。${baseNote}可换关键词重查，或用 target 指名子仓配合 overview 定位。`
  }
  return sections.join("\n\n")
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
          description: "For `context`/`impact`/`refs`/`symbol` (required): file path, filename, exported symbol, or Chinese/English topic keywords (space-separated multi-keywords matched against Markdown H1-H4 headings, file paths, and exported symbols; plain strings, no prefix). `symbol` takes exactly one exported symbol name. For `outline` (optional): comma-separated heading title terms to extract matching Markdown sections, or a single file/directory path shortcut (resolved against `target`, defaults to the session cwd).",
        },
        paths: {
          type: "array",
          items: { type: "string" },
          description: "For `outline`: explicit file or directory paths to inspect. Resolved against `target` (defaults to the session cwd).",
        },
        glob: {
          type: "string",
          description: "For `outline`: glob pattern for batch inspection (e.g. `docs/core/design/*.md`, supports `**`, `{a,b}`, `!exclude`). Resolved against `target` (defaults to the session cwd).",
        },
        target: {
          type: "string",
          description: "High-leverage — one call replaces many rounds of grep/read. Optional project root directory (defaults to the current session cwd). Works at any level — a multi-project workspace needs no special handling.",
        },
        depth: {
          type: "number",
          description: "Optional depth (1-4). For `impact`: reverse hop depth (default 2). For `outline`: Markdown heading level cap (auto-adapts by batch size when omitted: H1-H4 for <=5 files, compact H1-H2 for large batches).",
        },
        includeProcessDocs: {
          type: "boolean",
          description: "For `outline`: include process-layer docs (batch records/archived material); omitted = excluded by default.",
        },
        edgeType: {
          type: "string",
          description: "For `refs`: filter edges by kind — one of imports / code-cites / doc-covers / doc-cites / doc-symbol. Omit = all kinds.",
        },
        offset: {
          type: "number",
          description: "For `refs`: 0-based page offset (page size 40) into the incoming/outgoing edge lists; the truncation note carries the next offset when more pages remain.",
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
      // 显式 target ⇒ 立即判根分流（子目录上溯 / 父工作区扇出）；未显式传 ⇒ 先保留会话锚，
      // 给下面的「query 指向子仓内档自动落仓」让路（既有已验收能力），落不到才判根分流。
      const dr = explicitTarget ? resolveQueryRootFanout(targetAbs, action, mod) : null

      if (action === "outline") {
        const { queryOutline } = await import("../doc-graph/outline.mjs")
        const outlineArgs = {
          paths: args?.paths,
          glob: args?.glob,
          query: args?.query,
          depth: args?.depth,
          includeProcessDocs: args?.includeProcessDocs === true,
        }
        if (explicitTarget) {
          if (dr.fanout) return runWorkspaceFanout(action, dr.candidates, "", args, mod, queryOutline)
          return queryOutline(dr.root, outlineArgs)
        }
        const d = resolveQueryRootFanout(targetAbs, action, mod)
        if (d.fanout) return runWorkspaceFanout(action, d.candidates, "", args, mod, queryOutline)
        return queryOutline(d.root, outlineArgs)
      }

      if (action === "overview") return mod.queryOverview(explicitTarget ? dr.root : targetAbs)

      let q = typeof args?.query === "string" ? args.query.trim() : ""
      if (!q) {
        throw new Error(`repo_graph(${action})：query 缺失（必填，请传源码路径、符号名、文档路径或关键词）`)
      }

      // 多项目父工作区便捷落仓：未显式传 target 但 query 指向子仓内具体文件时，自动落到该子仓根
      let effectiveRoot = explicitTarget ? dr.root : targetAbs
      if (!explicitTarget) {
        const candAbs = isAbsolute(q) ? resolve(q) : resolve(targetAbs, q)
        if (existsSync(candAbs)) {
          const subRoot = mod.resolveProjectRootForFile(candAbs, targetAbs)
          if (subRoot !== targetAbs) {
            const rel = relative(subRoot, candAbs).replace(/\\/g, "/")
            if (rel && !rel.startsWith("..")) {
              effectiveRoot = subRoot
              q = rel
            }
          }
        }
      }

      if (action === "context") {
        if (explicitTarget) {
          if (dr.fanout) return runWorkspaceFanout(action, dr.candidates, q, args, mod, null)
        } else if (effectiveRoot === targetAbs) {
          const d = resolveQueryRootFanout(targetAbs, action, mod)
          if (d.fanout) return runWorkspaceFanout(action, d.candidates, q, args, mod, null)
          effectiveRoot = d.root
        }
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
        if (explicitTarget) {
          if (dr.fanout) return runWorkspaceFanout(action, dr.candidates, q, args, mod, null)
        } else if (effectiveRoot === targetAbs) {
          const d = resolveQueryRootFanout(targetAbs, action, mod)
          if (d.fanout) return runWorkspaceFanout(action, d.candidates, q, args, mod, null)
          return mod.queryImpact(d.root, q, { depth: args?.depth })
        }
        return mod.queryImpact(effectiveRoot, q, { depth: args?.depth })
      }
      if (explicitTarget) {
        if (dr.fanout) return runWorkspaceFanout(action, dr.candidates, q, args, mod, null)
      } else if (effectiveRoot === targetAbs) {
        const d = resolveQueryRootFanout(targetAbs, action, mod)
        if (d.fanout) return runWorkspaceFanout(action, d.candidates, q, args, mod, null)
        if (action === "symbol") return mod.querySymbol(d.root, q)
        return mod.queryRefs(d.root, q, { edgeType: args?.edgeType, offset: args?.offset })
      }
      if (action === "symbol") return mod.querySymbol(effectiveRoot, q)
      return mod.queryRefs(effectiveRoot, q, { edgeType: args?.edgeType, offset: args?.offset })
    },
  }
}

export const repoGraphTool = makeRepoGraphTool("repo_graph")
export const repoGraphReadTool = makeRepoGraphTool("repo_graph-read")
export const docGraphTool = repoGraphTool
export const docGraphReadTool = repoGraphReadTool
