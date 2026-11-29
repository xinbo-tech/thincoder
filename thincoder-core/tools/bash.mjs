import {
  DESC,
  sanitizeOutput,
  truncate,
  makeDecoder,
   BASH_TIMEOUT_MS,
  LEDGER_PARAM_DESC,
  PROJECT_PARAM_DESC,
} from "./shared.mjs";
import { spawn } from "node:child_process";
// 树杀单源（台账 #208② · TOOLS.md §6.14 落位表行 2）：本地副本删除——改用 `./process-tree.mjs`
// （行为逐字同：win32 `taskkill /T /F` · POSIX 组杀 + 直杀兜底）。
import { killProcessTree } from "./process-tree.mjs";
// 过程档标记（TOOLS.md §6.28）：输出里行首路径 token 真解析到盘上的过程档行 ⇒ 行首前缀 + 末尾汇总行。
import { markProcessDocLines } from "./process-doc-mark.mjs";
import { resolveShellIdentity } from "../shell-identity.mjs";

/** Maximum buffer size per stream (stdout / stderr) before truncation */
const MAX_STREAM_BUF = 2_000_000

/** Keep only output lines matching a regex (bash filter, case-insensitive). */
function applyLineFilter(output, filter) {
  let re
  try { re = new RegExp(filter, "i") } catch (e) { return `Error: filter regex invalid: ${e.message}` }
  const lines = output.split("\n").filter((l) => re.test(l))
  if (lines.length === 0) return `(no output lines matched filter "${filter}")`
  return truncate(lines.join("\n"))
}

/** POSIX-only constructs that cmd.exe reads literally (and thus breaks). Detected
 *  so the agent is told IMMEDIATELY instead of chasing a confusing failure — warning
 *  only, never a block (the approval layer is the real gate, same as destructive-command policy).
 *  身份门（bash-executor-face 批）：kind === cmd 才产出——PS/POSIX 执行器不再喊 cmd.exe
 *  （态 4 实锤：hint 无身份门 = 同族缺陷）；提示语引用探测名（非死写）。 */
function posixSyntaxHint(command, shellName) {
  const hits = []
  if (/\$\([^)]*\)/.test(command)) hits.push("$(...)")
  if (command.includes("`")) hits.push("backtick")
  if (/;\s+/.test(command)) hits.push("';' separators (cmd.exe needs && or newline)")
  if (/2>\s*\/dev\/null|>\s*\/dev\/null|&>\s*\/dev\/null/.test(command)) hits.push("/dev/null (use NUL)")
  if (/'.*'/.test(command)) hits.push("single quotes (cmd.exe doesn't group)")
  if (/\$\{[A-Za-z_]/.test(command)) hits.push("${VAR} (use %VAR%)")
  if (!hits.length) return ""
  return "[hint: POSIX-only construct(s) detected — " + hits.join(", ") + ". Current shell is " + shellName + "; these will NOT work. Use && / NUL / %VAR%, or use the execute tool (node) for complex logic]"
}

const CODE_FILE_EXT_RE = /\.(?:mjs|cjs|js|jsx|ts|tsx|py|rs|go|java|kt|cs|c|h|cc|cpp|hpp|md|json|ya?ml|toml|css|scss|html|vue|svelte|sh|ps1)(?:['"\s:;),]|$)/i
const SHELL_FILE_SLICE_RE = /(?:^|[;&|\n(]\s*)(?:cat|head|tail|sed\s+-n|nl|type|Get-Content|gc|Select-String|sls)\b/i
const SHELL_FILE_FIND_RE = /(?:^|[;&|\n(]\s*)(?:Get-ChildItem|gci|ls|dir)\b/i
const REPO_DIR_OR_FILTER_RE = /(?:-Filter\b|-Include\b|\b(?:src|docs|packages|lib|test|locales|renderer|webview|thincoder-[a-z]+)\b|\*\.[a-z0-9]+)/i
const FIND_EXCLUDED_TARGET_RE = /\b(?:node_modules|\.thincoder|\.git|traces|logs|tmp|temp)\b/i
const NODE_READ_CODE_RE = /\bnode\b[^;\n]*(?:-e|--eval)\b[\s\S]*?\b(?:readFileSync|readFile|readdirSync)\b/
const PY_READ_CODE_RE = /\bpython3?\b[^;\n]*-c\b[\s\S]*?\bopen\s*\([\s\S]*?\.read/i
const WRITE_GUARD_RE = /\b(?:writeFileSync|writeFile|appendFileSync|rmSync|unlinkSync)\b/

/** 判定 bash 命令是否在用 shell / node 读取、搜索或枚举仓内源码与文档（替代 `read`/`grep`/`glob`/`repo_graph`）。 */
export function isBashCodeFragmentCommand(command) {
  if (typeof command !== "string" || !command.trim()) return false
  if (WRITE_GUARD_RE.test(command)) return false
  if (NODE_READ_CODE_RE.test(command)) return true
  if (PY_READ_CODE_RE.test(command) && !/['"][wa]\+?['"]/.test(command)) return true
  const isBuildOrTest = /\b(?:git|npm|pnpm|node\s+--test)\b/i.test(command)
  if (!isBuildOrTest && SHELL_FILE_SLICE_RE.test(command) && CODE_FILE_EXT_RE.test(command)) {
    return true
  }
  if (!isBuildOrTest && SHELL_FILE_FIND_RE.test(command) && REPO_DIR_OR_FILTER_RE.test(command) && !FIND_EXCLUDED_TARGET_RE.test(command)) {
    return true
  }
  return false
}

function codeReadViaBashHint(command) {
  if (!isBashCodeFragmentCommand(command)) return ""
  return "[hint: avoid reading/slicing source code fragments via bash (or searching/listing repo files with shell/PowerShell) — use `read` (full file), `grep` (supports `paths` array & `limit`), `glob`/`ls`, or `repo_graph(action=\"context\"|\"overview\")` instead.]"
}


// ====================================================================
// bash — command execution with safety gates
// ====================================================================
// #9：异步 ∥ 后台执行（`async: true`——池/起跑/结算/杀单点 = `agent-tools/bash-async.mjs`；
// 本档 = 薄接线：参数面 + depth 第二道 + 起跑 ack）。同步径（缺省）**逐字零变**。

/**
 * Build environment for child process.
 * Passes through all parent env vars, with non-interactive overrides (EDITOR/PAGER/TERM).
 * Sets PYTHONIOENCODING on Windows to override GBK default for Python scripts.
 * #9：导出面 = 后台径（`agent-tools/bash-async.mjs`）同源复用（env 单源——勿另建副本）。
 */
export function buildBashEnv() {
  const isWindows = process.platform === "win32"
  return {
    ...process.env,
    GIT_EDITOR: "true",
    EDITOR: "true",
    VISUAL: "true",
    GIT_PAGER: "cat",
    PAGER: "cat",
    TERM: "dumb",
    ...(isWindows ? { PYTHONIOENCODING: "utf-8" } : {}),
  }
}

/**
 * Detect destructive git commands and auto-snapshot BEFORE execution.
 * The scenario: the model writes uncommitted code, then (after breaking things)
 * runs `git checkout -- .` / `git restore` / `git reset --hard` / `git clean -f` to
 * roll back — which silently DESTROYS all uncommitted work. The pre-task checkpoint
 * cannot help (it was taken before the code was written); only a snapshot taken
 * immediately before the destructive command can.
 *
 * This is the defense-in-depth guard: a WIDE match that snapshots before the command
 * runs — the command itself is NEVER blocked (a determined model bypasses text
 * matching anyway; the real gate is the approval layer). A snapshot alone is not
 * enough: the model may retry a variant that slips through the exact matcher
 * (e.g. `git checkout HEAD -- .`), or run git outside the bash tool. The snapshot
 * taken here survives all of those paths.
 *
 * Matching is intentionally WIDE (false positives are harmless — one extra snapshot;
 * a missed match is a data-loss disaster).
 */
const GIT_DESTRUCTIVE_RE = /\bgit\s+(?:checkout\s+(?:[\w./-]+\s+)?--(?!\w)|checkout\s+\.|restore\s+(?!--help\b)(?!--staged\b(?!.*--worktree))|reset\s+--hard|clean\s+-(?=\S*f)(?!\S*n))/i

/** Returns { id, notice } when a snapshot was taken, else null. Never throws. */
async function gitGuardSnapshot(command, cwd) {
  if (!GIT_DESTRUCTIVE_RE.test(command)) return null
  try {
    const { isGitRepo, createCheckpoint } = await import("../git/checkpoint.mjs")
    if (!isGitRepo(cwd)) return null
    const cp = await createCheckpoint(cwd)
    if (!cp) return null
    return {
      id: cp.id,
      notice: `[auto-protection] Destructive git command detected — snapshot ${cp.id} created BEFORE execution (${cp.files} file(s): ${cp.tracked.length} tracked, ${cp.untracked.length} untracked). If this command destroyed uncommitted work, restore it: checkpoint action=checkpoint checkpointAction=rewind checkpointId=${cp.id}`,
    }
  } catch {
    return null // protection is best-effort — never block the command
  }
}

/**
 * Run a bash command: spawn, stream stdout/stderr with buffering and decoding,
 * enforce timeout and signal abort, return formatted result.
 *
 * Returns a promise that resolves to the formatted output string (stdout + stderr + status + truncation note).
 */
/**
 * Windows UTF-8 命令行包装单源（同步 `bash.mjs` 与后台 `bash-async.mjs` 共用）：
 * - `cmd` 族：前缀 `chcp 65001 >nul &&` 切 UTF-8 代码页；
 * - `powershell` 族（Windows PowerShell 5.1 / pwsh）：前缀设置无 BOM UTF-8 控制台与管道编码，
 *   防止原生命令输出经 PowerShell 管道（如 `2>&1 | Select-Object`）时被 OEM 代码页（GBK/936）二次转码为乱码；
 * - POSIX / 非 win32 / 未知执行器：原样返回。
 */
export function wrapShellCommandForUtf8(command, shell = null, platform = process.platform) {
  if (platform !== "win32") return command
  const { kind } = resolveShellIdentity(shell)
  if (kind === "cmd") return `chcp 65001 >nul && ${command}`
  if (kind === "powershell") {
    return `[Console]::InputEncoding = [Console]::OutputEncoding = $OutputEncoding = [System.Text.UTF8Encoding]::new($false); ${command}`
  }
  return command
}

function runBash(command, cwd, { timeout, signal, onOutput, shell }) {
  return new Promise((resolve) => {
    const effectiveCommand = wrapShellCommandForUtf8(command, shell)
    // args MUST be an explicit [] — the two-arg spawn(cmd, options) form is
    // DEP0190-deprecated (Node 24): the options object would be misread as args.
    const child = spawn(effectiveCommand, [], {
      cwd,
      shell: shell ?? true,
      windowsHide: true,
      detached: process.platform !== "win32",
      stdio: ["ignore", "pipe", "pipe"],
      env: buildBashEnv(),
      // 双保险（2026-09-05——裸 spawn 无 signal 教训：abort 只靠 killTree 手动杀——taskkill
      // best-effort 可能失败/竞态）——Node signal option = 第一道（abort 时自动杀**直接**子
      // 进程——cmd——语义保证）；killTree 仍是必需兜底（孙进程握管道使 close 不触发——见
      // L191 注释——spawn 级 kill 不达孙进程）
      ...(signal ? { signal } : {}),
    })

    const killTree = () => killProcessTree(child)

    // Separate decoders for stdout / stderr (same encoding in practice, but separate
    // collection is cleaner and lets the model locate errors via stderr quickly)
    const outDecoder = makeDecoder()
    const errDecoder = makeDecoder()
    let outBuf = ""
    let errBuf = ""
    let truncatedNote = ""

    child.stdout.on("data", (d) => {
      const s = sanitizeOutput(outDecoder(d))
      if (s) onOutput?.(s)
      if (outBuf.length < MAX_STREAM_BUF) outBuf += s
      else if (!truncatedNote) truncatedNote =
        "\n[... output exceeded 2MB, remainder discarded — redirect to a file if you need the full output]"
    })

    child.stderr.on("data", (d) => {
      const s = sanitizeOutput(errDecoder(d))
      if (s) onOutput?.(s)
      if (errBuf.length < MAX_STREAM_BUF) errBuf += s
    })

    const timer = setTimeout(killTree, timeout)
    if (signal) signal.addEventListener("abort", killTree, { once: true })

    let settled = false
    let graceTimer = null
    const finish = (result) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      clearTimeout(graceTimer)
      // 2026-09-05（advisor 🟡#2）：收尾移除 abort 监听器——ctx.signal 为长生命周期对象，
      // 残留 once 监听器每次 bash 调用累积（闭包持有 child/输出缓冲直到 abort 才释放）
      if (signal) signal.removeEventListener("abort", killTree)
      resolve(result)
    }

    child.on("error", (error) => {
      // signal 双保险（2026-09-05）：abort 时 Node signal option 杀直接子进程 → 本事件
      // 以 AbortError 先触发——**跳过 finish**（不 settled）——exit 事件随后必到（实证
      // 2ms 内）走 L195 分支带已收集输出收尾（user interrupted——不丢 partial）；
      // 非 abort 的真 spawn 错误（command not found 等）保持原分支
      if (error.name === "AbortError") return
      // spawn 失败形态（2026-09-18 工具失败判据同族残项批）：进程未启动 ⇒ 无退出码（不伪造），
      // 尾附独占状态位 `(spawn failed)`（判据族第三成员——`webview/lib.js toolFailureStatus`）；
      // 诊断行 `Command failed: <errno>` 与 `[stdout]:` 段原样保留（诊断面不入判据）。
      const parts = [
        `Command failed: ${error.message}`,
        `[stdout]:\n${outBuf || "(empty)"}`,
        "(spawn failed)",
      ]
      finish(truncate(parts.join("\n\n")))
    })

    // Shell exited. Normally 'close' follows within milliseconds — but a BACKGROUND
    // child (start /b, &, nohup …) inherits the stdio pipes, so the pipe stays open
    // and 'close' never fires: the tool would hang until the timeout. Resolve after
    // a short grace period instead, returning whatever output was collected.
    child.on("exit", (code, exitSignal) => {
      graceTimer = setTimeout(() => {
        const outFlush = sanitizeOutput(outDecoder(Buffer.alloc(0), true))
        const errFlush = sanitizeOutput(errDecoder(Buffer.alloc(0), true))
        if (outFlush) onOutput?.(outFlush)
        if (errFlush) onOutput?.(errFlush)
        const status = exitSignal ? `killed: ${exitSignal}` : `exit code ${code}`
        const parts = [`[stdout]:\n${(outBuf + outFlush).trim() || "(empty)"}`]
        if ((errBuf + errFlush).trim()) parts.push(`[stderr]:\n${(errBuf + errFlush).trim()}`)
        parts.push(`(${status})`)
        parts.push("[background] the shell exited but a child process still holds the output pipe — output may be incomplete; the process may still be running")
        finish(truncate(parts.join("\n\n") + truncatedNote))
      }, 1500)
    })

    child.on("close", (code, exitSignal) => {
      // Flush decoder tails — also push final bytes to panel
      const outFlush = sanitizeOutput(outDecoder(Buffer.alloc(0), true))
      const errFlush = sanitizeOutput(errDecoder(Buffer.alloc(0), true))
      outBuf += outFlush
      errBuf += errFlush
      if (outFlush) onOutput?.(outFlush)
      if (errFlush) onOutput?.(errFlush)

      // Windows has no POSIX signals — check signal.aborted for user interrupts
      const status = (exitSignal || signal?.aborted)
        ? `killed: ${signal?.aborted ? "user interrupted" : "timeout"}`
        : `exit code ${code}`

      const parts = [`[stdout]:\n${outBuf.trim() || "(empty)"}`]
      if (errBuf.trim()) parts.push(`[stderr]:\n${errBuf.trim()}`)
      parts.push(`(${status})`)
      finish(truncate(parts.join("\n\n") + truncatedNote))
    })
  })
}

// ====================================================================
// tool definitions
// ====================================================================

export const bashTool = {
  name: "bash",
  description: DESC("bash"),
  parameters: {
    type: "object",
    properties: {
      command: { type: "string", description: "Shell command to execute" },
      timeout: { type: "number", description: `Timeout in ms (default ${BASH_TIMEOUT_MS} for synchronous runs; background runs have no default — an explicit timeout still applies)` },
      async: { type: "boolean", description: "Run in the background (default false): returns an ack at once (bash#<id>, log path) and the result arrives as a digest when the process exits. Depth-0 only." },
      filter: { type: "string", description: "Optional: only return output lines matching this regex (case-insensitive; synchronous runs only)" },
      ledger: { type: "string", description: LEDGER_PARAM_DESC },
      // 项目声明面（决策 40）：`bash` 没有定位参数 ⇒ 判据点只能靠声明；纯声明，命令仍在会话 cwd 执行。
      project: { type: "string", description: PROJECT_PARAM_DESC },
    },
    required: ["command"],
  },
  readonly: false,
  outputPanel: true, // stream stdout/stderr to panel during execution, collapse to summary on completion
  async execute(args, ctx) {
    // Git destructive commands are NEVER rejected — the model would bypass the
    // guard anyway. Instead: snapshot every uncommitted file first, then ALLOW
    // the command. The snapshot makes the rollback reversible (defense in depth:
    // the wide matcher also covers variants like `git checkout HEAD -- .`).
    // 前置两件（guard ∥ hint）同步 ∥ 后台两径同保留（#9）。
    const guard = await gitGuardSnapshot(args.command, ctx.cwd)
    // hint 身份门：只有 cmd 执行器产出 POSIX-only 提示（PS/POSIX 下该提示误导——态 4）。
    const identity = resolveShellIdentity(ctx.agent?.config?.shell ?? null)
    const hints = [
      identity.kind === "cmd" ? posixSyntaxHint(args.command, identity.name) : "",
      args.async === true ? "" : codeReadViaBashHint(args.command),
    ].filter(Boolean)
    const hint = hints.join("\n")
    if (args.async === true) {
      // depth 第二道（schema 主门 = agent/helpers.mjs excludeSubagentTools 删参——异步面只到
      // 子代理实装亦拒：留一条显式文案，不静默转同步）。
      if ((ctx.depth ?? 0) > 0) {
        return "Error: bash async is depth-0 only — a child agent has no background task pool (run the command synchronously)"
      }
      // 动态 import（W8 契约②：agent-tools 静态链达 node:sqlite——端壳静态闭包须保持零命中）。
      const { launchBgTask } = await import("../agent-tools/bash-async.mjs")
      const launched = await launchBgTask(ctx.agent, ctx, {
        command: args.command,
        timeout: args.timeout ?? null,
        shell: ctx.agent?.config?.shell ?? null,
      })
      if (launched?.error) return `Error: ${launched.error}`
      // filter 对后台径不适用（无同步结果可滤）——显式注记，不静默丢参。
      const filterNote = args.filter ? "\n[note: filter applies to synchronous runs only — for this background task read the log and grep it instead]" : ""
      const body = `${hint ? `${hint}\n` : ""}${launched.ack}${filterNote}`
      return guard ? `${guard.notice}\n\n${body}` : body
    }
    const result = await runBash(args.command, ctx.cwd, {
      timeout: args.timeout ?? BASH_TIMEOUT_MS,
      signal: ctx.signal,
      onOutput: ctx.onOutput,
      shell: ctx.agent?.config?.shell ?? null,
    })
    const filtered = args.filter ? applyLineFilter(result, args.filter) : result
    // §6.28：顺序写死 = **过滤 → 打标 → 汇总 → 外包装**（filter 才照旧匹配原始行，前缀不吃
    // 过滤命中；`guard.notice` ∥ `hint` 包在标之外）。解析基准 = 子进程 cwd（同步径 = `ctx.cwd`）。
    const marked = markProcessDocLines(filtered, ctx.cwd)
    const body = guard ? `${guard.notice}\n\n${marked}` : marked
    return hint ? `${hint}\n${body}` : body
  },
}
