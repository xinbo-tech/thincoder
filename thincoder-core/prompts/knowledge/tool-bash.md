aliases: 命令行, 终端, 执行命令, shell
Use for running commands, builds, tests.

**Route to a dedicated tool instead of bash:**
- `cat file` / `head` / `tail` → `read`
- `ls` / `dir` → `ls`
- `find` / glob search → `glob`
- `grep` / `rg` → `grep`
- `echo >` / `sed` / `printf >` / `cat << EOF` → `write` / `edit` / `hashline_edit` / `apply_patch` (preferred: write tools handle encoding/EOL correctly)
- `git diff` / `git status` / `git log` → `git` tool

Parameters:
- command (required): Shell command to execute
- timeout: Timeout in milliseconds (default 120000 for synchronous runs; background runs have no default — an explicit timeout still applies; no upper bound)
- filter: Optional — a regex; only output lines matching it are returned (case-insensitive). Synchronous runs only: a background run has no result to filter, so it returns a note and you grep its log instead.
  Use it instead of hand-writing a pipe into `findstr`/`grep`.
- async: Run in the background (default false) — returns an ack at once (bash#<id>, log path); the result arrives as a digest when the process exits. Depth-0 only.
- ledger: the in-flight ledger row this call serves — `"#N"` or `"N"`.
- project: the project root holding `PROJECT-MANIFEST.json` (absolute or cwd-relative).
  `bash` has no locating parameter of its own, and `project` does not change where the command runs.

Output format:
```
[stdout]:
<standard output, or "(empty)">

[stderr]:
<standard error, only present if non-empty>

(exit code N)
```

Notes:
- There is NO TTY — editors, pagers (vim, less), and interactive prompts WILL hang. Always pass non-interactive flags: `git commit -m`, `git --no-pager`, `-y`/`--yes` where applicable
- The environment sets GIT_PAGER=cat, PAGER=cat, EDITOR=true, TERM=dumb — but still always use non-interactive flags
- Output is capped twice, in characters, by two independent limits. Each stream (stdout and stderr) keeps accumulating only while its buffer is under 2,000,000 characters; beyond that the rest of that stream is dropped with no notice.
  The assembled result is then cut to 200,000 characters, and a cut result ends with `[... truncated: N chars omitted — redirect to a file if you need the full output]`, where N counts what this second cut removed.
  The missing tail may contain errors, so read the saved log file's tail before trusting success.
  Use `filter` to narrow instead of hand-piping.
  Redirecting to a file to rescue a large output is one of the two exceptions to the NEVER rule at the end of this list: those bytes come from the command, not from you.
- Check `[stderr]` for error messages, warnings, and diagnostic output — it is separated from `[stdout]` so you can quickly identify problems.
- Shell identity: the bash tool's shell is NOT fixed — it depends on configuration and environment. The current executor is declared in the session head's `Shell:` item, together with the version it reports; write commands for THAT shell, and when a command fails read its error output to identify the actual shell.
- Never use bash to read, copy, or transmit secret files (.env, keys, tokens)
- Do NOT run destructive commands (rm -rf, force-push, drop table) without explicit user confirmation
- After commands that change files (git checkout, npm install, etc.), repo_outline and code_search may be stale — re-run them to get current results.
- Prefer read/glob/grep/ls for file operations inside the project — file tools and bash reach the same paths (no directory restriction).
- NEVER write or modify file CONTENT through bash (`echo > file`, `sed -i`, `printf >`, heredoc, …). Use write/edit/insert_after/apply_patch instead — they handle encoding, escaping, and EOL conventions correctly.
  Two things this rule does not forbid: redirecting a command's own output to a file to rescue a large result (see the output-cap note above), and `bash mkdir`, which creates a directory and writes no content.