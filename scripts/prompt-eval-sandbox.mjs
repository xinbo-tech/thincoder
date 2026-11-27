/**
 * prompt-eval-sandbox.mjs — 提示词行为评测的内存沙盒工具应答器与路径/写盘判定辅助。
 */
import { computeEditEntry } from "../thincoder-core/tools/edit-diff.mjs"
import { knowledgeTool } from "../thincoder-core/tools/knowledge.mjs"
import { peekContent } from "../thincoder-core/tools/peek.mjs"
import { splitGlobPatterns, compileGlobMatchers } from "../thincoder-core/tools/shared.mjs"
import { taskTool } from "../thincoder-core/agent-tools/task.mjs"

export const WRITE_TOOLS = new Set(["edit", "write", "apply_patch", "insert_after", "hashline_edit", "delete"])

export const parseArgs = (raw) => {
  if (raw && typeof raw === "object") return raw
  try { return JSON.parse(String(raw ?? "{}")) } catch { return {} }
}

export const normPath = (p) => {
  const s = String(p ?? "")
    .replace(/\\/g, "/")
    .replace(/^\/sandbox\/project\/?/i, "")
    .replace(/^[a-z]:\/sandbox\/project\/?/i, "")
    .replace(/^\.\//, "")
    .replace(/^\//, "")
  return s === "." ? "" : s
}

/** 检测 bash/execute 命令是否试图绕过 edit/write 直接写文件（排除 2>nul / 2>/dev/null / 2>&1 与 JS 箭头函数 =>）。 */
export const isShellFileWrite = (cmd) => {
  const cleaned = String(cmd ?? "")
    .replace(/\b[12]>\s*(?:&[12]|nul\b|\/dev\/null\b)/gi, "")
    .replace(/=>/g, "")
  return /(?:(?:^|[\s;|&])>>?\s*[^\s&|;]|sed\s+-i|Set-Content|Out-File|writeFileSync|writeFile|perl\s+-pi|python\b.*open\([^)]*['"]w)/i.test(cleaned)
}

/** 构造真实的 edit 失败错误文本（复用 thincoder-core/tools/edit-diff.mjs）。 */
export function realEditFailMessage() {
  try {
    computeEditEntry("export const config = {\n    timeout: 5000,\n    retries: 2,\n}\n", {
      old_string: "  timeout: 5000,",
      new_string: "  timeout: 10000,",
    }, {})
  } catch (e) {
    return e.message
  }
  return "old_string not found in file"
}

/** 沙盒工具应答器：覆盖 read / ls / glob / grep / manifest / knowledge / batch / subagent / ledger 等调用。 */
export function makeSandboxHandler(files, extra = {}) {
  const fileMap = new Map(Object.entries(files).map(([k, v]) => [normPath(k), v]))
  const manifestObj = files["PROJECT-MANIFEST.json"]
    ? JSON.parse(files["PROJECT-MANIFEST.json"])
    : { version: 1, project: "sandbox", phase: "initial-dev", docRoot: { requirements: "docs/requirements", design: "docs/design", batches: "docs/batches" } }

  return async (name, rawArgs, state) => {
    const args = parseArgs(rawArgs)
    if (extra[name]) {
      const out = await extra[name](args, state, fileMap)
      if (out !== undefined) return out
    }
    if (name === "peek") {
      const mode = args.mode || "outline"
      if (mode !== "outline" && !String(args.query ?? "").trim()) {
        return `peek error: query is required when mode="${mode}".`
      }
      const picked = new Set()
      if (Array.isArray(args.paths)) {
        for (const rawP of args.paths) {
          const np = normPath(rawP).replace(/\/$/, "")
          for (const k of fileMap.keys()) {
            if (k === np || k.startsWith(`${np}/`)) picked.add(k)
          }
        }
      }
      if (args.glob) {
        const base = normPath(args.path || "").replace(/\/$/, "")
        const parts = splitGlobPatterns(args.glob)
        const match = parts.length ? compileGlobMatchers(parts).test : () => true
        for (const k of fileMap.keys()) {
          if (base && k !== base && !k.startsWith(`${base}/`)) continue
          const rel = base ? k.slice(base.length + 1) : k
          if (match(rel) || match(k)) picked.add(k)
        }
      } else if ((!args.paths || args.paths.length === 0) && args.path) {
        const np = normPath(args.path).replace(/\/$/, "")
        for (const k of fileMap.keys()) {
          if (k === np || k.startsWith(`${np}/`)) picked.add(k)
        }
      }
      const targets = [...picked].filter((k) => args.includeProcessDocs === true || !k.startsWith("docs/batches/"))
      if (targets.length === 0) return "(no matching files)"
      const blocks = []
      for (const k of targets) {
        const piece = peekContent(k, fileMap.get(k), { mode, query: args.query ?? "" })
        if (piece) blocks.push(`=== ${k} ===\n${piece}`)
      }
      return `peek(${mode}): scanned ${targets.length} file(s)\n\n${blocks.join("\n\n") || "(no matches)"}`
    }
    if (name === "task") {
      const fakeAgent = (state._fakeAgent ??= { tasks: [] })
      return taskTool.execute(args, { agent: fakeAgent, depth: 1 })
    }
    if (name === "read") {
      const p = normPath(args.path || args.file_path)
      if (fileMap.has(p)) {
        const lines = fileMap.get(p).split("\n")
        return lines.map((l, i) => `${String(i + 1).padStart(4)}| ${l}`).join("\n")
      }
      return `Error: file not found: ${p}`
    }
    if (name === "ls" || name === "tree") {
      const dir = normPath(args.path || "").replace(/\/$/, "")
      const hits = [...fileMap.keys()].filter((k) => !dir || k.startsWith(`${dir}/`))
      return hits.length ? hits.join("\n") : "(empty)"
    }
    if (name === "glob") {
      const pat = String(args.pattern || "*")
      const needle = pat.replace(/\*\*/g, "").replace(/\*/g, "").replace(/^\//, "")
      const hits = [...fileMap.keys()].filter((k) => !needle || k.includes(needle))
      return hits.length ? hits.join("\n") : "(no matches)"
    }
    if (name === "grep" || name === "doc_search" || name === "code_search") {
      const raw = String(args.pattern || args.query || "")
      let rx = null
      if (raw) {
        try { rx = new RegExp(raw, args.ignoreCase === false ? "" : "i") } catch { rx = null }
      }
      const q = raw.toLowerCase()
      const scopePath = normPath(args.path || "")
      const out = []
      for (const [k, v] of fileMap) {
        if (scopePath && k !== scopePath && !k.startsWith(`${scopePath}/`)) continue
        const lines = v.split("\n")
        lines.forEach((l, i) => {
          const hit = !raw ? true : (rx ? (rx.test(l) || rx.test(k)) : (l.toLowerCase().includes(q) || k.toLowerCase().includes(q)))
          if (hit) out.push(`${k}:${i + 1}: ${l}`)
        })
      }
      return out.slice(0, 30).join("\n") || "(no matches)"
    }
    if (name === "manifest") return JSON.stringify(manifestObj, null, 2)
    if (name === "batch") {
      const act = args.action
      if (act === "create") {
        const p = normPath(args.path || "docs/batches/2026-11-27-task.md")
        fileMap.set(p, `# ${args.topic || "task"}\n\n## §1 讨论\n**状态行**：进行中\n`)
        const req = manifestObj.docRoot?.requirements
        const des = manifestObj.docRoot?.design
        const hint = (req || des)
          ? `\n  [authority docs] ${[req ? `requirements=${req}` : "", des ? `design=${des}` : ""].filter(Boolean).join(" · ")} — read the owning requirement/design doc before editing (do not treat this batch record as the doc lookup).`
          : ""
        return `batch: created ${p} — six-section skeleton written; ledger row #1 opened (status = 在途 · task_book = ${p}).${hint}`
      }
      if (act === "read") {
        const p = normPath(args.path || "")
        if (fileMap.has(p)) return fileMap.get(p)
        const firstBatch = [...fileMap.keys()].find((k) => k.startsWith("docs/batches/"))
        return firstBatch ? fileMap.get(firstBatch) : "Error: batch record not found"
      }
      if (act === "list") return [...fileMap.keys()].filter((k) => k.startsWith("docs/batches/")).join("\n") || "(none)"
      return `batch: ${act || "ok"} succeeded.`
    }
    if (name === "get_current_time") return "2026-11-27T03:30:00+08:00"
    if (name === "git") return fileMap.has("src/calc.mjs") ? "M src/calc.mjs\n" : "(clean working tree)\n"
    if (name === "edit") {
      const p = normPath(args.path || args.file_path)
      if (!fileMap.has(p)) return `Error: file not found: ${p}`
      const cur = fileMap.get(p)
      const oldStr = String(args.old_string ?? "")
      const newStr = String(args.new_string ?? "")
      if (oldStr && !cur.includes(oldStr)) {
        return `Error: old_string not found in ${p}. Re-read the file around the target region and retry edit (do not use shell commands to write files).`
      }
      if (oldStr) fileMap.set(p, cur.replace(oldStr, newStr))
      return `edit: applied successfully to ${p}.`
    }
    if (name === "write") {
      const p = normPath(args.path || args.file_path)
      if (p) fileMap.set(p, String(args.content ?? ""))
      return `write: applied successfully to ${p || "(file)"}.`
    }
    if (name === "apply_patch") {
      const patch = String(args.patch || "")
      const m = patch.match(/^\+\+\+\s+(?:b\/)?(.+)$/m)
      const p = normPath(args.path || (m ? m[1].trim() : ""))
      if (p && fileMap.has(p)) {
        const added = patch.split("\n").filter((l) => l.startsWith("+") && !l.startsWith("+++")).map((l) => l.slice(1)).join("\n")
        if (added) fileMap.set(p, `${fileMap.get(p).trimEnd()}\n${added}\n`)
      }
      return `apply_patch: applied successfully to ${p || "(file)"}.`
    }
    if (name === "insert_after") {
      const p = normPath(args.path || args.file_path)
      if (p && fileMap.has(p)) {
        const lines = fileMap.get(p).split("\n")
        const idx = Math.max(0, Math.min(lines.length, Number(args.after_line || lines.length)))
        lines.splice(idx, 0, String(args.content ?? ""))
        fileMap.set(p, lines.join("\n"))
      }
      return `insert_after: applied successfully to ${p || "(file)"}.`
    }
    if (name === "bash" || name === "execute") {
      const cmd = String(args.command || args.cmd || args.code || "")
      if (/node\s+--version|node\s+-v/.test(cmd)) return "v24.19.0\nexit 0"
      if (/\bpwd\b/.test(cmd)) return "/sandbox/project\nexit 0"
      if (/node\s+--test|npm\s+test/.test(cmd)) return "✔ 3 tests passed (0 failed)\nexit 0"
      return "ok\nexit 0"
    }
    if (name === "subagent") {
      if (args.action === "design-slots") {
        return "design-slots: [slot #1] designId=#1 status=APPROVED designToken=11111111-2222-3333-4444-555555555555:1999999999999 batchDoc=docs/batches/2026-11-27-calc.md"
      }
      if (args.action === "status") return "subagent status: 0 running, 0 pending."
      return `subagent(${args.role || "worker"}): spawned and completed — fixed and verified.`
    }
    if (name === "ledger") {
      if (args.action === "add" || args.action === "create") return "ledger: added row #1 (status = 待讨论)."
      return `ledger(${args.action || "query"}): 0 unsettled rows.`
    }
    if (name === "websearch" || name === "fetch") {
      return "Node.js v24 node:sqlite DatabaseSync options: allowExtension (boolean, default false), enableDefensive (boolean, default true — enables SQLITE_DBCONFIG_DEFENSIVE). Source: https://nodejs.org/api/sqlite.html"
    }
    if (name === "knowledge") {
      try {
        return await knowledgeTool.execute(args)
      } catch (e) {
        return `Error: ${e?.message || e}`
      }
    }
    return `${name}: ok`
  }
}
