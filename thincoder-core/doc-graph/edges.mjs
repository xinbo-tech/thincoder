/**
 * doc-graph/edges.mjs — 落边：从 `files` + `exports` + `raw_refs` 重算 `edges` 表。
 *
 * 一条边只用确定性的静态依据落成：真实路径解析（`resolvers.mjs`）、导出符号表、C# 命名空间。
 * 零向量猜测、零反引号统计。`rebuildEdgesInTx` 只吃一个已打开的 db，事务由调用方持有 ——
 * 增量同步与「只重建边表」两条路径共用它，谁的边界谁负责 COMMIT。
 */
import { existsSync } from "node:fs"
import { basename, resolve } from "node:path"

import {
  buildFileLookup,
  buildJsResolver,
  readGoModulePrefix,
  resolveDocPath,
  resolveGoImport,
  resolveJsImport,
  resolvePyImport,
  resolveRustImport,
} from "./resolvers.mjs"

const MAX_SYMBOL_AMBIGUITY = 3 // 仅当导出符号在全仓 <=3 处定义时才建 doc-symbol 边（彻底消除噪音）

const slash = (p) => String(p ?? "").replace(/\\/g, "/")
/** 仓里的「库」= 路径首段（`bms/procedures/...` → `bms`）；仓根档没有库目录，返回 `""`。 */
const sqlDbDir = (p) => { const i = String(p ?? "").indexOf("/"); return i > 0 ? String(p).slice(0, i) : "" }

export function rebuildEdgesInTx(db, root) {
  db.exec("DELETE FROM edges")
  const files = db.prepare("SELECT path, kind, lang, lines, namespace FROM files").all()
  const lookup = buildFileLookup(files)
  const fileByPath = new Map(files.map((f) => [f.path, f]))

  // 导出符号 → 定义文件列表（仅统计非测试源码文件，供 doc-symbol 去噪求交集）
  const symbolToFiles = new Map()
  const expRows = db.prepare("SELECT file, symbol FROM exports").all()
  for (const { file, symbol } of expRows) {
    if (!lookup.fileExports.has(file)) lookup.fileExports.set(file, new Set())
    lookup.fileExports.get(file).add(symbol)
    const info = fileByPath.get(file)
    if (info?.kind === "code") {
      if (!symbolToFiles.has(symbol)) symbolToFiles.set(symbol, [])
      symbolToFiles.get(symbol).push(file)
    }
  }

  const goMod = readGoModulePrefix(root)
  const jsResolver = buildJsResolver(root, files)
  const rawRefs = db.prepare("SELECT file, kind, raw, detail, line FROM raw_refs").all()

  // SQL 裸名索引（`CALL p_x` / `FROM t_y` 不带 schema 时用）：可执行对象名 → 定义档（来自 exports），
  // 表 / 视图名 → 定义档（来自 `sql-table` / `sql-view` 声明行）。两者分开算，因为 SQL 里可执行对象
  // 与表是两个命名空间（`bms` 库里 `sns_post` 既是函数又是表）；表名也不能拿文件名当：
  // `bms_v2/tables/sys/chart/sys_chart_of_account.sql` 是视图、不是表，按 stem 猜会把 `FROM` 连到函数档上。
  const sqlExec = new Map()
  const sqlTable = new Map()
  for (const f of files) {
    if (f.lang !== "sql") continue
    for (const symbol of lookup.fileExports.get(f.path) ?? []) {
      const key = symbol.toLowerCase()
      if (!sqlExec.has(key)) sqlExec.set(key, [])
      sqlExec.get(key).push(f.path)
    }
  }
  for (const r of rawRefs) {
    if (r.kind !== "sql-table" && r.kind !== "sql-view") continue
    const key = String(r.raw).toLowerCase()
    if (!sqlTable.has(key)) sqlTable.set(key, [])
    sqlTable.get(key).push(r.file)
  }

  // 预收集 C# 文件引用的类型标识与 global using 命名空间（按顶层项目目录作用域归集）
  const csRefMap = new Map()
  const csGlobalUsings = new Map() // projectScope -> Set<namespace>
  const csScopeOf = (relPath) => {
    const idx = relPath.indexOf("/")
    return idx > 0 ? relPath.slice(0, idx).toLowerCase() : ""
  }
  for (const r of rawRefs) {
    if (r.kind === "cs-refs") csRefMap.set(r.file, new Set(r.detail.split(",").filter(Boolean)))
    else if (r.kind === "cs-global-using") {
      const sc = csScopeOf(r.file)
      if (!csGlobalUsings.has(sc)) csGlobalUsings.set(sc, new Set())
      csGlobalUsings.get(sc).add(r.raw)
    }
  }

  const insEdge = db.prepare(
    "INSERT OR IGNORE INTO edges (src, dst, kind, detail, line, state, symbol) VALUES (?, ?, ?, ?, ?, ?, ?)",
  )

  for (const r of rawRefs) {
    const srcFile = fileByPath.get(r.file)
    if (!srcFile) continue

    if (r.kind === "code-imp") {
      // P0-1 符号级边：具名导入按被引符号各落一行（`symbol` 列可反查「本档的哪个符号被谁用」）；
      // 无具名符号（副作用 import / 命名空间导入）落一行 `symbol = ''` 的档级边，行为与旧版一致。
      const emitImport = (dst, symbols) => {
        if (!dst || dst === r.file) return
        const rows = symbols.length > 0 ? symbols : [""]
        for (const sym of rows) insEdge.run(r.file, dst, "imports", sym || r.detail, r.line, "ok", sym)
      }
      const namedSymbols = String(r.detail ?? "").split(",").map((s) => s.trim()).filter(Boolean)
      if (srcFile.lang === "js" || srcFile.lang === "ts") {
        emitImport(resolveJsImport(r.file, r.raw, lookup, jsResolver), namedSymbols)
      } else if (srcFile.lang === "py") {
        emitImport(resolvePyImport(r.file, r.raw, lookup), namedSymbols)
      } else if (srcFile.lang === "go") {
        for (const dst of resolveGoImport(r.raw, goMod, lookup)) emitImport(dst, namedSymbols)
      } else if (srcFile.lang === "rs") {
        emitImport(resolveRustImport(r.file, r.raw, lookup), namedSymbols)
      } else if (srcFile.lang === "cs") {
        const candidates = lookup.byNamespace.get(r.raw) ?? []
        const usedIdents = csRefMap.get(r.file) ?? new Set()
        for (const dst of candidates) {
          if (dst === r.file) continue
          const exps = lookup.fileExports.get(dst)
          const matched = exps ? [...exps].filter((s) => usedIdents.has(s)) : []
          if (matched.length > 0 || candidates.length <= 3) emitImport(dst, matched)
        }
      } else if (srcFile.lang === "sql") {
        // SQL：可执行对象（过程 / 函数 / 触发器 / 视图）按 exports 名命中；
        // 表按定义文件名回查（表不进 exports，它的文件通常就叫 `<table>.sql`）。
        const dot = r.raw.lastIndexOf(".")
        if (dot > 0) {
          // 两段式 `schema.object`：两者都限定在同一 schema 的 namespace 候选内，不同库的同名表不互连。
          const schema = r.raw.slice(0, dot)
          const object = r.raw.slice(dot + 1)
          const candidates = lookup.byNamespace.get(schema) ?? []
          for (const dst of candidates) {
            if (dst === r.file) continue
            const exps = lookup.fileExports.get(dst)
            if (exps?.has(object)) {
              emitImport(dst, [object])
              continue
            }
            const base = basename(dst)
            const stem = base.slice(0, Math.max(0, base.lastIndexOf(".")))
            if (stem === object || stem.endsWith(`.${object}`)) emitImport(dst, [object])
          }
        } else {
          // 裸名：MySQL 里不带 schema 的名字就指**同一个库**，不是猜。库在仓里是路径首段，
          // 所以候选只在那一个目录里找；仓根档没有库目录，判不了就不落边。
          // 同库里同名定义不止一份时同落多条边（与两段式口径一致：引用只带名字，两份都是真实定义）。
          const dbDir = sqlDbDir(r.file)
          const defs = (r.detail === "call" ? sqlExec : sqlTable).get(String(r.raw).toLowerCase()) ?? []
          if (dbDir) {
            for (const dst of defs) {
              if (dst === r.file || sqlDbDir(dst) !== dbDir) continue
              emitImport(dst, [r.raw])
            }
          }
        }
      }
      continue
    }

    if (r.kind === "code-cite") {
      // P0-2 落边：代码头注引 `docs/**/*.md` → `code-cites`（src = 源码档，dst = 设计档）。
      // `doc-path` 是「文档 → 代码 / 文档」，本分支是「代码 → 文档」，两向不同族。
      // 断链与 `doc-path` 同判据（#65-5）：含目录分隔符、不越根、盘上真没有 ⇒ 落 `missing`，
      // 否则 `refs` 查不到「头注里的设计档名写错了」。示意路径（含 `...`）在抽取层已过滤，不进这里。
      const resolved = resolveDocPath(r.file, r.raw, lookup)
      if (resolved && resolved !== r.file) {
        const dstInfo = fileByPath.get(resolved)
        if (dstInfo?.kind === "doc") insEdge.run(r.file, resolved, "code-cites", r.raw, r.line, "ok", "")
      } else if (r.raw.includes("/")) {
        const rawDst = slash(r.raw)
        const escapes = rawDst.startsWith("/") || rawDst === ".." || rawDst.startsWith("../")
        if (!escapes && !existsSync(resolve(root, rawDst))) {
          insEdge.run(r.file, rawDst, "code-cites", r.raw, r.line, "missing", "")
        }
      }
      continue
    }

    if (r.kind === "doc-path") {
      const resolved = resolveDocPath(r.file, r.raw, lookup)
      if (resolved) {
        if (resolved === r.file) continue
        const dstInfo = fileByPath.get(resolved)
        const edgeKind = dstInfo?.kind === "doc" ? "doc-cites" : "doc-covers"
        insEdge.run(r.file, resolved, edgeKind, "", r.line, "ok", "")
      } else if (r.raw.includes("/")) {
        // P1-4 断链判别：只有「盘上真没有这个档」才算断链。被过程档排除 ∥ 被扩展名过滤出图的档
        // 仍在盘上，把它们记成 missing 会把「已排除」误报成「断链」（实测 61 条里 8 条如此）。
        // 越根 dst（`../x`、`/x`）不落：它指不到本图的任何真实位置，`refs` 也反查不到。
        const rawDst = slash(r.raw)
        const escapes = rawDst.startsWith("/") || rawDst === ".." || rawDst.startsWith("../")
        if (!escapes && !existsSync(resolve(root, rawDst))) {
          const edgeKind = r.raw.toLowerCase().endsWith(".md") ? "doc-cites" : "doc-covers"
          insEdge.run(r.file, rawDst, edgeKind, "", r.line, "missing", "")
        }
      }
      continue
    }

    if (r.kind === "doc-sym") {
      // 只对「仓内真实导出且低歧义（<=3 处定义）」的符号建边，彻底过滤 v2/docs/open 等噪音
      const defs = symbolToFiles.get(r.raw)
      if (!defs || defs.length === 0 || defs.length > MAX_SYMBOL_AMBIGUITY) continue
      for (const dst of defs) {
        if (dst !== r.file) insEdge.run(r.file, dst, "doc-symbol", r.raw, r.line, "ok", r.raw)
      }
    }
  }

  // C# 同命名空间互引 + 同项目 global using 命名空间互引
  for (const f of files) {
    if (f.lang !== "cs") continue
    const usedIdents = csRefMap.get(f.path)
    if (!usedIdents || usedIdents.size === 0) continue
    const nsSet = new Set()
    if (f.namespace) nsSet.add(f.namespace)
    const globals = csGlobalUsings.get(csScopeOf(f.path))
    if (globals) for (const g of globals) nsSet.add(g)
    for (const ns of nsSet) {
      const peers = lookup.byNamespace.get(ns) ?? []
      for (const dst of peers) {
        if (dst === f.path) continue
        const exps = lookup.fileExports.get(dst)
        if (!exps) continue
        const matched = [...exps].filter((s) => usedIdents.has(s))
        // 与 `emitImport` 同形：`imports` 边的 `detail` 与 `symbol` 同取该符号，一个符号一行 ——
        // 否则 `repo_graph(symbol)` 查不到第二个被用的 C# 符号（设计 §1 的边形状）。
        for (const s of matched) insEdge.run(f.path, dst, "imports", s, 1, "ok", s)
      }
    }
  }
}
