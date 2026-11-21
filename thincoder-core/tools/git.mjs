import {
  DESC,
  truncate,
  runGit,
  gitFailureMessage,
} from "./shared.mjs";
import { spawnGit } from "./git-run.mjs";
import { resolve } from "node:path";
import { filterLines, runGitStrict, validateRef, gitConfigArgs, snapshotBefore, executeExtAction } from "./git-ext.mjs";
import { executeCheckpointAction } from "./git-checkpoint.mjs";
import { discoverRepos, MANIFEST_REL } from "../manifest.mjs";


/** Run git PRESERVING per-line leading whitespace. runGit trims the WHOLE output, which
 *  strips a porcelain line's leading " " (the unstaged marker) and misclassifies an
 *  unstaged-only first line as staged. status uses this so the staged/unstaged column survives.
 *  #55 fail-closed：失败不再吞成 ""（曾把非仓 / 任意失败渲染成 `(clean — no changes)`）——
 *  溢出保留部分输出；其余 ⇒ throw（消息契约 = `shared.mjs` `gitFailureMessage`）。§6.14：体改**异步薄壳**
 *  （`spawnGit` 单点——加固 env + 两档超时 + 树杀；签名与产出形零变）。 */
async function runGitRaw(cwd, cmdArgs, config = []) {
  try {
    return (await spawnGit(cwd, [...config, ...cmdArgs], { maxBuffer: 10 * 1024 * 1024 })).replace(/\r/g, "").replace(/\n$/, "")
  } catch (e) {
    if (e.code === "ERR_CHILD_PROCESS_STDIO_MAXBUFFER" && e.stdout) return String(e.stdout).replace(/\r/g, "")
    throw new Error(gitFailureMessage(e, cmdArgs, cwd))
  }
}

/** Resolve workdir relative to cwd — no boundary assertion
 *  (§10.1 2026-09-02: workspace confinement removed; git itself is not
 *  directory-limited — same boundary as bash). */
function resolveBaseDir(cwd, workdir) {
  if (!workdir || typeof workdir !== "string") return cwd
  return resolve(cwd, workdir)
}

// ─── 仓发现（§6.13 · #62——单源 = `manifest.mjs` `discoverRepos`，禁第二份实现）───────────────
/** 动作面例外：`init` / `clone` 以 **cwd 为落点**——不做发现（`init` 在无仓处天然合法；`clone` 的
 *  落点 = cwd 相对路径——判据同 `init`），否则「在此处建仓 / 克隆」被静默搬进别仓；
 *  二者仍可经显式 `workdir` 指落点。 */
const NO_REPO_DISCOVERY = new Set(["init", "clone"])

/** 工作区（多仓）消息：下辖仓全列（绝对路径、按名排序）+ 指引显式 `workdir`（§6.13 解析序行 5）；
 *  **两档变体**（#188——按 `matched`）：带档级 ⇒ 「.git ∧ PROJECT-MANIFEST.json」；裸仓级 ⇒ 「.git」
 *  且注明 none carries …（不书带档句——§6.13 A22）。事实行，非错误框定（用户裁定「cwd 下多仓是常态」）。 */
function workspaceRepoMessage(candidates, cwd, matched) {
  const head = matched === "git"
    ? `${cwd} is a workspace holding ${candidates.length} repositories — subdirectories carry .git (none carries ${MANIFEST_REL})`
    : `${cwd} is a workspace holding ${candidates.length} repositories — subdirectories carry .git and ${MANIFEST_REL}`
  return `${head} — pass workdir to run git in the intended one:\n` + candidates.map((c) => `- ${c}`).join("\n")
}

export const gitTool = {
  name: "git",
  description: DESC("git"),
  parameters: {
    type: "object",
    properties: {
      action: { type: "string", enum: ["diff", "status", "log", "show", "checkpoint", "add", "rm", "commit", "push", "tag", "branch", "checkout", "restore", "stash", "fetch", "pull", "reset", "revert", "merge", "cherry-pick", "ls-remote", "clone", "init", "rebase", "remote", "clean", "switch", "apply", "worktree", "archive", "blame", "mv"], description: "Subcommand to run. `clean` and `rebase` snapshot the tree first; recover with `checkpointAction: \"rewind\"`." },
      // diff/log params
      staged: { type: "boolean", description: "(diff) Show staged changes instead of working tree" },
      path: { type: "string", description: "File or directory this subcommand acts on. `checkout -- <path>` and `restore` snapshot the tree first; recover with `checkpointAction: \"rewind\"`. `add`, `rm` and `commit` take several paths, space-separated — a name containing spaces is split as several paths." },
      ref: { type: "string", description: "(diff/show/checkout/reset/revert/merge/cherry-pick/tag:create/branch:create/rebase/worktree:add/archive) Commit/branch/ref; (push/pull/fetch) the branch or tag (space-separated for multiple)" },
      count: { type: "number", description: "(log) Number of commits (default 10)" },
      oneline: { type: "boolean", description: "(log) One-line-per-commit format" },
      message: { type: "string", description: "(commit) Commit message — required for commit; (stash:push) stash message" },
      filter: { type: "string", description: "Optional: keep only status/diff/log output lines matching this regex (case-insensitive)" },
      // write-op params
      name: { type: "string", description: "(branch/tag) The branch or tag name (create/delete/switch)" },
      remote: { type: "string", description: "(push/fetch/pull) Remote name (e.g. origin). Default: current upstream" },
      workdir: { type: "string", description: "Run git in this subdirectory (monorepo / multi-repo). Path relative to cwd — no directory restriction. Default: the discovered project repo root; an explicit workdir wins." },
      config: { type: "array", items: { type: "string" }, description: "(network actions: push/fetch/pull/ls-remote) git -c overrides, e.g. [\"http.proxy=http://10.2.2.112:3128\"] for blocked remotes" },
      tags: { type: "boolean", description: "(push) Also push all tags (--tags)" },
      mode: { type: "string", enum: ["soft", "mixed", "hard"], description: "(reset) Reset mode. `hard` snapshots the tree first and needs confirmation; recover with `checkpointAction: \"rewind\"`." },
      tagAction: { type: "string", enum: ["list", "create", "delete"], description: "(tag) Which tag action to run. `delete` snapshots first; recover with `checkpointAction: \"rewind\"`." },
      branchAction: { type: "string", enum: ["list", "create", "delete", "switch"], description: "(branch) Which branch action to run. `delete` snapshots first; recover with `checkpointAction: \"rewind\"`." },
      stashAction: { type: "string", enum: ["push", "pop", "list"], description: "(stash) Which stash action to run. `pop` applies then drops the entry, and snapshots first; recover with `checkpointAction: \"rewind\"`." },
      // checkpoint params
      checkpointAction: { type: "string", enum: ["list", "create", "rewind", "cat", "versions"], description: "(checkpoint) Which snapshot action to run. `rewind` restores a pre-operation state (it snapshots first, so it is reversible); `cat` needs `checkpointId`." },
      checkpointId: { type: "string", description: "(checkpoint) Snapshot id — required for rewind and cat; optional for list (shows file tree)" },
      // F7 new-action params
      remoteAction: { type: "string", enum: ["list", "add", "remove", "set-url"], description: "(remote) Which remote action to run; `add` and `set-url` need `remoteUrl`." },
      remoteUrl: { type: "string", description: "(remote add/set-url) Remote URL (https/git/ssh or local path)" },
      rebaseAction: { type: "string", enum: ["start", "abort", "continue"], description: "(rebase) Which rebase step to run. `start` needs `ref`; the tree is snapshotted first — recover with `checkpointAction: \"rewind\"`." },
      dryRun: { type: "boolean", description: "(clean) Preview only (-n) — no deletion, no snapshot. A real `clean` snapshots first; recover with `checkpointAction: \"rewind\"`." },
      create: { type: "boolean", description: "(switch) create the branch then switch (-c)" },
      dest: { type: "string", description: "(mv) destination path (file or directory)" },
      worktreeAction: { type: "string", enum: ["list", "add", "remove"], description: "(worktree) Which worktree action to run; `add` takes `path` and `ref`, `remove` takes `path`." },
    },
    required: ["action"],
  },
  readonly: false,
  /**
   * 动作级只读分类（决策 37 · 2026-11-03 笔-账绑定批——**本钩子是单源**）。
   * 消费面 = **审批面**：`thincoder-core/agent/dispatch-gates.mjs` 的 `readonlyActionOf(tool, "git", args)`
   * （planMode 门 ∥ 免审批短路，调用点 = `thincoder-core/agent/dispatch.mjs`）——三面（CLI ∥ desktop ∥ vscode）同答案。
   * 写门那个消费者随 2026-11-05 免号批退场：`git` 整把不在写门入口集，写型与只读在门上同判（都不要号）；
   * 名单照留——谁消费谁负责，一处不用不是删它的理由（设计档 §2.3「只读名单本体」）。
   * 名单与 `thincoder-vscode/src/tools/index.mjs` 原端装饰体逐条同形（该覆写随本钩子同笔删除）：
   * 六项平铺 + 六条子动作分支。`checkpoint` 的 `list` ∥ `cat` 判只读——`checkpoint list` 有 F6 清理副作用
   * （`lazyClearIfCommitted` 可能删除整个 checkpoint 目录），但清的是 commit 后已失去意义的过期快照 ⇒
   * 保留只读分类免审批（`docs/core/design/CHECKPOINT.md` F6/D3 设计意图）。
   * 缺此钩子的面回落到核名面谓词（无 `git` 分支 ⇒ false ⇒ 写型 ⇒ 走审批），fail-closed，不出洞。
   */
  isReadonlyAction(args) {
    if (!args || typeof args.action !== "string") return false
    if (["diff", "status", "log", "show", "ls-remote", "blame"].includes(args.action)) return true
    if (args.action === "checkpoint") return ["list", "cat"].includes(args.checkpointAction)
    if (args.action === "tag") return args.tagAction === "list"
    if (args.action === "branch") return args.branchAction === "list"
    if (args.action === "stash") return args.stashAction === "list"
    if (args.action === "remote") return args.remoteAction === "list"
    if (args.action === "worktree") return args.worktreeAction === "list"
    return false // add/rm/commit/push/fetch/pull/reset/revert/merge/cherry-pick/checkout/restore + tag/branch/stash 写操作
  },
  async execute(args, ctx) {
    // workdir: run git in a subdirectory (monorepo / multi-repo). Shadow ctx.cwd so
    // every action + snapshotBefore + checkpoint resolves against the workdir.
    if (args.workdir) ctx = { ...ctx, cwd: resolveBaseDir(ctx.cwd, args.workdir) }
    // 仓发现（§6.13 · #62）：缺省路径（无 workdir）⇒ 单源 = `discoverRepos`（仓梯——#188 含裸仓级）
    // ——工作区根（非仓）⇒ 唯一带档子仓 / 零档时唯一裸仓：重定向 `ctx.cwd` + 结果首行注记；零 ⇒ 原值
    // 落 §6.12 fail-closed（零行为变）；多 ⇒ throw（下辖仓全列 + 指 `workdir`——消息按 `matched`
    // 两档变体）。判据 = workdir 真值在场（与上行同源——空串与缺省同判）；`init` / `clone` 例外
    // 不做发现。self / none 态 ctx 对象引用透传（不 clone）。
    let repoNote = ""
    if (!args.workdir && !NO_REPO_DISCOVERY.has(args.action)) {
      const discovered = discoverRepos(ctx.cwd)
      if (discovered.kind === "workspace") throw new Error(workspaceRepoMessage(discovered.candidates, ctx.cwd, discovered.matched))
      if (discovered.kind === "unique") {
        ctx = { ...ctx, cwd: discovered.root }
        repoNote = `(repo: ${discovered.root})`
      }
    }
    const out = await gitActionCore.dispatch(args, ctx)
    return repoNote ? `${repoNote}\n${out}` : out
  },
}

/** git 动作执行体（本批自 `execute()` 抽出——§6.13 落位表行 2：两函数均 <300 行；switch 体原样搬、
 *  **不用 `this`**（端装配面 `{...coreGitTool}` 展开装饰，`this` 绑定不可依赖））。ctx 已经过 workdir
 *  归一与仓发现（`execute()` 头部）——本函数只做动作派发，零发现语义。 */
const gitActionCore = {
  async dispatch(args, ctx) {
    // git -c overrides (proxy etc.) — only network actions need them; passing to every
    // action would be harmless but noisy. cfgArgs stays [] for local ops.
    const cfgArgs = gitConfigArgs(args.config)
    switch (args.action) {
      case "diff": {
        const ref = args.ref ?? "HEAD"
        if (!/^[A-Za-z0-9._/~^@][A-Za-z0-9._/~^@{}-]*$/.test(ref)) throw new Error(`Invalid git ref: ${ref}`)
        const flags = args.staged ? ["--staged"] : []
        const paths = args.path ? [args.path] : []
        const out = await runGit(ctx.cwd, ["diff", ...flags, ref, "--", ...paths])
        // #71（hygiene-sweep 批）：传了 path 且输出空 ⇒ 注记（pathspec 未命中也是 exit 0——
        // 原样「(no changes)」为假洁净；不传 path 逐字零变）
        const empty = args.path ? `(no changes — pathspec '${args.path}' matched nothing in ${ref})` : "(no changes)"
        return truncate(filterLines(out || empty, args.filter))
      }
      case "status": {
        // Preserve per-line leading whitespace — porcelain " M"/"M " staged/unstaged markers are
        // significant (runGit trims the whole output's leading space, corrupting an unstaged-first-line).
        const porcelain = await runGitRaw(ctx.cwd, ["status", "--porcelain"])
        if (!porcelain) return "(clean — no changes)"

        const staged = []
        const unstaged = []
        const untracked = []
        const conflicts = []
        for (const line of porcelain.split("\n")) {
          if (!line) continue
          const clean = line.replace(/\r/g, "")
          const m = clean.match(/^(..?)\s+(.+)$/)
          if (!m) continue
          const [, status, rawFile] = m
          const file = status.includes("R") && rawFile.includes(" -> ") ? rawFile.replace(" -> ", " → ") : rawFile
          const idx = status[0] ?? " "
          const wt = status[1] ?? " "
          if (idx === "U" || wt === "U" || (idx === "A" && wt === "A")) {
            conflicts.push(file)
          } else if (idx === "?" && wt === "?") {
            untracked.push(file)
          } else {
            if (idx !== " " && idx !== "?") staged.push(idx + " " + file)
            if (wt !== " " && wt !== "?") unstaged.push(wt + " " + file)
          }
        }
        const parts = []
        if (staged.length) parts.push("Staged (" + staged.length + "):\n" + staged.join("\n"))
        if (unstaged.length) parts.push("Unstaged (" + unstaged.length + "):\n" + unstaged.join("\n"))
        if (untracked.length) parts.push("Untracked (" + untracked.length + "):\n" + untracked.join("\n"))
        if (conflicts.length) parts.push("Conflicts (" + conflicts.length + "):\n" + conflicts.join("\n"))
        return truncate(filterLines(parts.join("\n\n"), args.filter))
      }
      case "log": {
        const parsed = Number.parseInt(args.count, 10)
        const n = Number.isFinite(parsed) && parsed > 0 ? Math.min(parsed, 200) : 10
        const isOneline = args.oneline
        const cmdArgs = isOneline
          ? ["log", "-" + n, "--oneline"]
          : ["log", "-" + n, "--format=%h %ad %an %s", "--date=short"]
        if (args.path) cmdArgs.push("--", args.path)
        const out = await runGit(ctx.cwd, cmdArgs)
        // #71：同上（log 分支——传了 path 且输出空 ⇒ 注记；不传 path 逐字零变）
        const empty = args.path ? `(no commits — pathspec '${args.path}' matched nothing)` : "(no commits)"
        return truncate(filterLines(out || empty, args.filter))
      }
      case "show": {
        const ref = args.ref ?? "HEAD"
        if (!/^[A-Za-z0-9._/~^@][A-Za-z0-9._/~^@{}-]*$/.test(ref)) throw new Error(`Invalid git ref: ${ref}`)
        const out = await runGit(ctx.cwd, ["show", "--stat", ref])
        return truncate(out || "(no such commit)")
      }
      case "rm": {
        if (!args.path) return "Error: rm requires path (the file/directory to untrack, relative to repo root)"
        const paths = args.path.split(/\s+/).filter(Boolean)
        const r = await runGitStrict(ctx.cwd, ["rm", "--cached", "-r", "--", ...paths])
        return r.ok ? truncate(r.out || `Untracked ${paths.join(" ")} (kept on disk)`) : truncate(`git rm failed: ${r.err || r.out}`)
      }
      case "commit": {
        if (!args.message) return "Error: commit requires message"
        // F-3 (QUICKFIX-BATCH-2)：path 给定（含空串——空/空白 trim 后空一律明确错误，绝不
        // 回落 add -A）→ git commit --only <paths>——从工作树取列文件提交（忽略索引他批——
        // 原子——不再先 add）。空格分隔唯一形态（含空格文件名不支持）。无 path（缺省）→ add
        // -A 全量（单代理语义保留）。
        const parts = []
        let commit
        if (args.path !== undefined && args.path !== null) {
          const trimmed = args.path.trim()
          if (!trimmed) return "Error: commit path is empty/whitespace — give at least one file path (space-separated)"
          const paths = trimmed.split(/\s+/)
          // 未跟踪预检（`docs/core/design/TOOLS.md` §4.1）：`--only` 只认已进索引的路径——请求里任一档从未进过索引时，
          // git 只抛 `pathspec '…' did not match any file(s) known to git`，读起来像路径打错，
          // 真实原因却只有一个。判据取索引视图、**不拿 git 的报错文案做分支**（换措辞或换语言环境即失效）；
          // 逐条问 git 自己的 pathspec 引擎，目录 / 通配 / 已 `git add` 的新档三种形都不需要额外分支。
          // `--with-tree=HEAD` 不能省：`git rm <档>` 之后该档已不在索引里（纯索引视图读到空），
          // 而 `--only` 拿它提交是**成功**的（实测：`1 file changed, 1 deletion(-)`）——
          // 只查索引就会把一次可成功的提交拒掉，正是这条预检存在的反面。HEAD 里仍在的档因此放行。
          // 逐条互不依赖、只读索引 ⇒ 并行问，不为一串路径排 N 次往返。
          const probes = await Promise.all(
            paths.map((p) => runGitStrict(ctx.cwd, ["ls-files", "-z", "--with-tree=HEAD", "--", p]))
          )
          // 预检自身失败（`ls-files` 非零退出：路径规格语法错、HEAD 尚未出生）⇒ 该路径不判，
          // 落回原提交路径由 git 报它自己的错。把技术故障读成「未跟踪」会拒掉一次本可成功的提交——
          // 那才是改变业务结果。
          const untracked = paths.filter((p, i) => probes[i].ok && !probes[i].out)
          // 全有或全无：`--only` 本就是原子语义，放行一半会让「提交了哪些档」与请求集对不上。
          if (untracked.length) return truncate(`Error: commit path not tracked by git — untracked: ${untracked.join(" ")} — run git add on them first, or omit path to commit all changes (add -A + full commit)`)
          commit = await runGitStrict(ctx.cwd, ["commit", "--only", "-m", args.message, "--", ...paths])
        } else {
          const add = await runGitStrict(ctx.cwd, ["add", "-A"])
          if (!add.ok) return truncate(`git add failed: ${add.err || add.out || "(no output)"}`)
          if (add.out) parts.push(add.out)
          commit = await runGitStrict(ctx.cwd, ["commit", "-m", args.message])
        }
        if (commit.ok) {
          if (commit.out) parts.push(commit.out)
          // F6: commit = new safety baseline — clear this project's checkpoints
          // (best-effort per NF7: a failed cleanup never blocks the commit result).
          try {
            const { deleteCheckpointsForCwd } = await import("../git/checkpoint.mjs")
            await deleteCheckpointsForCwd(ctx.cwd)
            parts.push("(checkpoints cleared — commit is a new safety baseline)")
          } catch (e) {
            parts.push(`(checkpoint cleanup skipped: ${e.message})`)
          }
        }
        else parts.push(`git commit failed: ${commit.err || "(no output)"}`)
        return truncate(parts.join("\n") || "(commit produced no output)")
      }
      case "push": {
        const cmdArgs = ["push"]
        if (args.remote) cmdArgs.push(validateRef(args.remote, "remote"))
        if (args.ref) for (const r of args.ref.split(/\s+/).filter(Boolean)) cmdArgs.push(validateRef(r, "ref"))
        if (args.tags) cmdArgs.push("--tags")
        const r = await runGitStrict(ctx.cwd, cmdArgs, cfgArgs)
        return r.ok ? truncate(r.out || "(push complete — no output)") : truncate(`git push failed: ${r.err || r.out || "(no output)"}`)
      }
      case "ls-remote": {
        // Lightweight remote-ref check (which refs a remote has) — network action,
        // read-only, no snapshot. Config plumbing for blocked/gated remotes.
        const cmdArgs = ["ls-remote"]
        if (args.remote) cmdArgs.push(validateRef(args.remote, "remote"))
        if (args.ref) for (const r of args.ref.split(/\s+/).filter(Boolean)) cmdArgs.push(validateRef(r, "ref"))
        const out = await runGit(ctx.cwd, cmdArgs, cfgArgs)
        if (!out) return "(no refs / remote unreachable)"
        return truncate(filterLines(out, args.filter))
      }
      case "add": {
        // Granular staging: stage `path` when given, else all changes (add -A).
        // 多路径：空格分隔（ref 先例 L175——2026-09-05 发版痛点——git add 单路径被迫 N 次调用）
        const paths = args.path ? args.path.split(/\s+/).filter(Boolean) : null
        const cmdArgs = paths?.length ? ["add", "--", ...paths] : ["add", "-A"]
        const r = await runGitStrict(ctx.cwd, cmdArgs)
        return r.ok ? truncate(r.out || `Staged ${paths?.join(" ") || "all changes"}`) : truncate(`git add failed: ${r.err || r.out}`)
      }
      case "tag": {
        const sub = args.tagAction
        if (sub === "list") return truncate(filterLines(await runGit(ctx.cwd, ["tag", "-l"]) || "(no tags)", args.filter))
        if (sub === "create") {
          if (!args.name) return "Error: tag create requires name"
          validateRef(args.name, "tag")
          const cmdArgs = ["tag", args.name]
          if (args.ref) cmdArgs.push(validateRef(args.ref))
          const r = await runGitStrict(ctx.cwd, cmdArgs)
          return r.ok ? `Tag ${args.name} created` : truncate(`git tag failed: ${r.err || r.out}`)
        }
        if (sub === "delete") {
          if (!args.name) return "Error: tag delete requires name"
          validateRef(args.name, "tag")
          const snap = await snapshotBefore(ctx, `tag delete ${args.name}`)
          const r = await runGitStrict(ctx.cwd, ["tag", "-d", args.name])
          return r.ok ? truncate(snap + `Tag ${args.name} deleted`) : truncate(`git tag -d failed: ${r.err || r.out}`)
        }
        return "Error: tag requires tagAction — use: list | create | delete"
      }
      case "branch": {
        const sub = args.branchAction
        if (sub === "list") return truncate(filterLines(await runGit(ctx.cwd, ["branch", "--all", "-vv"]) || "(no branches)", args.filter))
        if (sub === "create") {
          if (!args.name) return "Error: branch create requires name"
          validateRef(args.name, "branch")
          const cmdArgs = ["branch", args.name]
          if (args.ref) cmdArgs.push(validateRef(args.ref))
          const r = await runGitStrict(ctx.cwd, cmdArgs)
          return r.ok ? `Branch ${args.name} created` : truncate(`git branch failed: ${r.err || r.out}`)
        }
        if (sub === "switch") {
          if (!args.name) return "Error: branch switch requires name"
          validateRef(args.name, "branch")
          const r = await runGitStrict(ctx.cwd, ["checkout", args.name])
          return r.ok ? `Switched to branch ${args.name}` : truncate(`git checkout ${args.name} failed: ${r.err || r.out}`)
        }
        if (sub === "delete") {
          if (!args.name) return "Error: branch delete requires name"
          validateRef(args.name, "branch")
          const snap = await snapshotBefore(ctx, `branch delete ${args.name}`)
          const r = await runGitStrict(ctx.cwd, ["branch", "-d", args.name])
          return r.ok ? truncate(snap + `Branch ${args.name} deleted`) : truncate(`git branch -d failed: ${r.err || r.out}`)
        }
        return "Error: branch requires branchAction — use: list | create | delete | switch"
      }
      case "checkout": {
        if (args.path) {
          // Restore file from index (discards working-tree changes to it) — destructive: snapshot first.
          const snap = await snapshotBefore(ctx, `checkout -- ${args.path}`)
          const r = await runGitStrict(ctx.cwd, ["checkout", "--", args.path])
          return r.ok ? truncate(snap + `Restored ${args.path}`) : truncate(`git checkout -- ${args.path} failed: ${r.err || r.out}`)
        }
        if (args.ref) {
          validateRef(args.ref, "ref")
          const r = await runGitStrict(ctx.cwd, ["checkout", args.ref])
          return r.ok ? truncate(r.out || `Checked out ${args.ref}`) : truncate(`git checkout ${args.ref} failed: ${r.err || r.out}`)
        }
        return "Error: checkout requires ref (branch/commit) or path (file to restore)"
      }
      case "restore": {
        if (!args.path) return "Error: restore requires path"
        const snap = await snapshotBefore(ctx, `restore ${args.path}`)
        const cmdArgs = ["restore"]
        if (args.staged) cmdArgs.push("--staged")
        cmdArgs.push("--", args.path)
        const r = await runGitStrict(ctx.cwd, cmdArgs)
        return r.ok ? truncate(snap + `Restored ${args.path}`) : truncate(`git restore failed: ${r.err || r.out}`)
      }
      case "stash": {
        const sub = args.stashAction
        if (sub === "list") return truncate(filterLines(await runGit(ctx.cwd, ["stash", "list"]) || "(no stashes)", args.filter))
        if (sub === "push") {
          const cmdArgs = ["stash", "push"]
          if (args.message) cmdArgs.push("-m", args.message)
          const r = await runGitStrict(ctx.cwd, cmdArgs)
          return r.ok ? truncate(r.out || "Stashed") : truncate(`git stash push failed: ${r.err || r.out}`)
        }
        if (sub === "pop") {
          const snap = await snapshotBefore(ctx, "stash pop")
          const r = await runGitStrict(ctx.cwd, ["stash", "pop"])
          return r.ok ? truncate(snap + (r.out || "Popped")) : truncate(`git stash pop failed: ${r.err || r.out}`)
        }
        return "Error: stash requires stashAction — use: push | pop | list"
      }
      case "fetch": {
        const cmdArgs = ["fetch"]
        if (args.remote) cmdArgs.push(validateRef(args.remote, "remote"))
        if (args.ref) cmdArgs.push(validateRef(args.ref, "ref"))
        const r = await runGitStrict(ctx.cwd, cmdArgs, cfgArgs)
        return r.ok ? truncate(r.out || "(fetch complete — no output)") : truncate(`git fetch failed: ${r.err || r.out}`)
      }
      case "pull": {
        const cmdArgs = ["pull"]
        if (args.remote) cmdArgs.push(validateRef(args.remote, "remote"))
        if (args.ref) cmdArgs.push(validateRef(args.ref, "ref"))
        const r = await runGitStrict(ctx.cwd, cmdArgs, cfgArgs)
        return r.ok ? truncate(r.out || "(pull complete — no output)") : truncate(`git pull failed: ${r.err || r.out}`)
      }
      case "reset": {
        const mode = args.mode ?? "mixed"
        if (!["soft", "mixed", "hard"].includes(mode)) return "Error: reset mode must be soft | mixed | hard"
        let snap = ""
        if (mode === "hard") snap = await snapshotBefore(ctx, "reset --hard") // destructive: drops working-tree changes
        const cmdArgs = ["reset", `--${mode}`]
        if (args.ref) cmdArgs.push(validateRef(args.ref))
        const r = await runGitStrict(ctx.cwd, cmdArgs)
        return r.ok ? truncate(snap + (r.out || `Reset (${mode}) complete`)) : truncate(`git reset failed: ${r.err || r.out}`)
      }
      case "revert": {
        const ref = validateRef(args.ref ?? "HEAD")
        const r = await runGitStrict(ctx.cwd, ["revert", "--no-edit", ref])
        return r.ok ? truncate(r.out || `Reverted ${ref}`) : truncate(`git revert failed: ${r.err || r.out}`)
      }
      case "merge": {
        if (!args.ref) return "Error: merge requires ref (branch/commit to merge)"
        validateRef(args.ref, "ref")
        const r = await runGitStrict(ctx.cwd, ["merge", "--no-edit", args.ref])
        return r.ok ? truncate(r.out || `Merged ${args.ref}`) : truncate(`git merge failed: ${r.err || r.out} — resolve conflicts, then commit`)
      }
      case "cherry-pick": {
        if (!args.ref) return "Error: cherry-pick requires ref (commit)"
        validateRef(args.ref, "ref")
        const r = await runGitStrict(ctx.cwd, ["cherry-pick", args.ref])
        return r.ok ? truncate(r.out || `Cherry-picked ${args.ref}`) : truncate(`git cherry-pick failed: ${r.err || r.out}`)
      }
      // F7 扩展 action + checkpoint：实现拆在 git-ext.mjs / git-checkpoint.mjs（500 行硬限）
      case "clone":
      case "init":
      case "rebase":
      case "remote":
      case "clean":
      case "switch":
      case "apply":
      case "worktree":
      case "archive":
      case "blame":
      case "mv":
        return executeExtAction(args, ctx)
      case "checkpoint":
        return executeCheckpointAction(args, ctx)

      default:
        return `Unknown action '${args.action}'. Use: diff | status | log | show | checkpoint | add | rm | commit | push | tag | branch | checkout | restore | stash | fetch | pull | reset | revert | merge | cherry-pick | ls-remote | clone | init | rebase | remote | clean | switch | apply | worktree | archive | blame | mv`
    }
  },
}

