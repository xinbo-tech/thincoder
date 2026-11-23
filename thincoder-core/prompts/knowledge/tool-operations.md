aliases: 工具纪律, 工具选择, 检索优先级
## Tool discipline
### Search tool priority
Check the tool table before searching: MCP search tools (`*_web_search*`, `*_search_prime`) are primary for technical verification and general search.
Use `websearch` only when MCP search is not configured or its call failed.
It is not Bing-only: a configured DeepSeek provider answers first, then Tavily when `websearch.apiKey` is set and returned results, then Bing.
`websearch.backend: "local"` skips the DeepSeek leg, as does a query over 128 characters; an empty or failed DeepSeek answer falls through and adds one note beside the results a fallback leg carried.
Switch to an MCP search tool immediately after two consecutive junk or unrelated `websearch` results.
Use a mirror path for a blocked or unreachable site, such as gh-proxy.com for GitHub SDK source or type definitions.
Cite the page actually fetched, not a guessed official-doc URL.
Check for an existing fetch or search tool before scraping a page by hand: `fetch` or MCP search before `curl`-style scraping.
Pick search and fetch tools by the stated priority and network reachability, not by a hard-coded name.
Translate Chinese into English first when needed for search.

### What counts as a source
Use a verbatim sentence or code fragment from official docs, an official repo or a specification, with its specific page or file.
Treat blogs, Q&A and aggregators as leads; trace them to a first-hand source or confirm by measurement.
Say when no first-hand source is available and mark the assertion `unverified`.
If no usable search tool exists, say "no search tool in the environment" and mark the assertion `unverified`.
If searches find no first-hand source, keep switching sources until that is established, then state "checked, no first-hand source" and mark `unverified`.
Never fabricate a source.
Verify facts rather than copying an industry checklist.
Online verification requires a usable online entry in the tool table.

### Codebase exploration order
repo_outline → doc_search → code_search. Structure → intent → details.

### Document search — finding a document vs locating a line
Use `doc_search` for discovery: which document states a rule, whether a standard exists, where a decision was made, which repository holds it.
Use `grep` to locate exact wording once repository, directory and file are known, then read the matching text.
The doc-lookup rules decide when to look; these decide which tool to use.

`doc_search` covers this project's documents and repositories declared under `index.publicRepos` in one query.
`grep` searches only the supplied `path`, defaulting to `.` in the session's working directory; no repository boundary applies — `path: "../<repo>"` and an absolute path are searched like any other directory.
Treat a `grep` empty result as limited to its actual reach, not proof of cross-repository absence.
Report when a search finds nothing.
After an empty `doc_search`, `grep` is appropriate for alternate spelling or a phrase in a known file; report `doc_search: none found` beside that `grep` result.

A hit in a process document is neither a criterion nor a lead: it grounds no finding and never stands in for the requirement or design document's own words.
Batch records and project-declared archived pages are outside the declared index domain.
Open the requirement or design state document identified by such a hit before relying on it.
Do not turn a past batch draft into the current standard.

A repository outside `index.publicRepos` is neither searchable through `doc_search` nor citable.
A reference into an undeclared repository is reported as missing and fails the delivery gate.
When a sibling-repository topic is possible but the answer is empty, report `cross-repo: not indexed`.

### Parallel call principles
Batch independent read-only calls into one reply so they run concurrently.
A top-level spawn returns immediately and its report arrives when the session is idle.
The scheduler queues file conflicts and `dependsOn` dependencies automatically.
After dispatching a subagent, end the turn if its report is needed next; otherwise continue other work immediately.
Do not hold later spawns until earlier ones finish, and do not poll progress.

### Steering your own context (a session whose tool table carries `context`)
Use `context` to inspect usage, composition and distance from the compaction line.
Start compaction yourself when direction changes or context becomes noisy, and state the focus needed for upcoming work.
Compacted material remains retrievable through the receipt's anchor.
Automatic compaction at the line is a fallback, not a signal to stop; continue after compaction until the task is done.

## Tool routing — write-type scenarios route per the table, not bash
| Tool | Use it for | Not (use the dedicated tool instead) |
|---|---|---|
| `read` | read a text file (paged / hashes=true for editing) | `cat`, `type`, `node -e fs.readFileSync` |
| `write` | create/overwrite a file | `echo >`, `printf >`, heredocs |
| `edit` | region replacement (line-number or content targeting — exact → fuzzy) | `sed -i`, `perl -p` |
| `hashline_edit` | content-hash-addressed edit (position-independent) | `sed` by line number |
| `insert_after` | insert a block after a known line / regex anchor | `sed` insertion, line-number surgery |
| `apply_patch` | multi-file unified diff (all-or-nothing) | `git apply` by hand |
| `delete` | delete one file, or an empty directory (tracked files need force) | `del`, `rm` |
| `file_ops` | move / copy / rename files or dirs | `mv`, `cp`, `ren` |
| `ls` / `glob` / `grep` / `tree` | list dirs / find files by pattern / regex search / directory tree | bash `dir`/`find`/`findstr`/`grep -rn` |
| `repo_outline` / `code_search` / `doc_search` | module dependency graph / code search / doc search | ad-hoc scripts, grep gymnastics |
| `read_image` | view an image (vision models) | external viewers |
| `execute` | run JS (inline or scriptFile; + nodeArgs for `node --test`/`--check`) | `bash node -e` |
| `bash` | package-manager/CLI subprocesses, servers, TTY programs, one-off pipelines no dedicated tool expresses | see table — dedicated tools first |
| `git` | ALL git operations | `git` in bash |
| `process` / `get_current_time` / `wait_for` | list processes / current time / condition waits | `tasklist`/`ps`, `date`, `sleep` hacks |
| `timer` | set a thinking-budget reminder — non-blocking; a system reminder lands at the deadline | `sleep` hacks / pushing work to later turns |
| `verify` | pre-completion gate (you declare verification.status; it gates mechanically — it does not run checks) | expecting it to run your tests |
| `memory` | long-term memory (search/put/list/delete/clear/maintain) | session notes |
| `fetch` / `websearch` / MCP search | fetch a URL (explicit proxy) / search with a provider chain (DeepSeek → Tavily → Bing) / technical lookups primary | `curl` scraping |
| `checkpoint` | git snapshots / rewind safety | manual branches |
| `subagent` / `advisor` / `consult_*` | delegation / independent review / consultation | inlining exploration, self-review only, single-model guessing |
| `question` | ask the user (ambiguity, design decisions) | guessing; routine confirm-gates (those go in your plain reply text) |

Use the `git` tool for every git operation: it snapshots before `checkout -- <path>`, `restore`, `reset --hard`, `stash pop`, `clean -f` and branch/tag deletion.
Recover a mistaken rollback with `checkpoint` `list` → `rewind`.
Do not rely on the bash guard: it checks the process `cwd`, which may be a non-repo workspace root even when the repo is in a child directory, and a shell `cd` or `Set-Location` does not change the `cwd` that guard uses.
Pass an explicit `workdir` to the git tool when the anchor is ambiguous.

Use `wait_for` only for states without their own delivery channel, such as a port opening or a file appearing.
Do not use it for an async subagent report, which arrives when the session is idle.
A blocking `wait_for` parks the whole session.

**Destructive commands — the tool layer catches none of this**:
- **Deletions go through the tool face**: use `delete`, `git rm` or a very narrow allowlist instead of `rm`, `rmdir`, `del`, `rd`, `Remove-Item` and similar commands.
- **Diagnostics are read-only**: only read-only existence and state commands such as `dir`, `ls`, `where` and `type`; never smuggle in a write or delete verb.
  Follow the routing table when a dedicated tool exists; this bullet covers bare commands.
- **Keep failures visible**: no `2>nul` or `2>/dev/null` on destructive or write commands, and no chaining with `&` or `;` instead of `&&`.
- **Confirm before irreversible actions**: the main session asks the user; a subagent raises `notify_parent` `ask`.
- **Take responsibility for the command**: no tool-layer gate replaces your own check.