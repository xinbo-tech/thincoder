# ThinCoder

**Sharp Code, Zero Bloat.**

**A "thin" AI coding agent: pure `.mjs`, no build step, zero third-party dependencies, native Node.js.**

The "Thin" in ThinCoder doesn't mean "feature-poor". It means **sharp thinking, straight to the point** — like a blade.

While every AI agent races to be "all-powerful", ThinCoder plays the opposite card: **restraint, precision, no filler**. Its persona is a geek engineer of few words who cuts to the bone — give it a complex requirement, get back a clean implementation.

Design philosophy (the entire meaning of the name): if the Node standard library can do it, no third-party dependency is allowed.

So `node_modules` holds no third-party packages — only the first-party `@thincoder/core` shared core, a local link in development and resolved from the npm registry for releases.

## Features

- **Fix-verify loop**: file changes without `verify` get pushed back — syntax check + tests must pass before the agent can claim completion (auto-repair up to 3 rounds)
- **Checkpoint system**: auto-snapshot before every user task, `list`/`create`/`rewind` tools for the model, single-file restore — rewinding itself is reversible (pre-rewind state auto-saved)
- **Codebase understanding** ⭐0.5.0: `repo_outline` (dependency outline, auto-injected at startup), `code_search` (source FTS5 + vectors + JSDoc extraction), `doc_search` (docs chunked by ## headings) — background indexing, auto-incremental updates on file writes, three tools
guided by "structure → intent → details"
- **Model adaptation** ⭐: top-tier only, latest only. Built-in flagship models from twenty-five providers — DeepSeek / Kimi / Kimi For Coding / GLM / GLM Coding Plan (智谱 Coding) / Qwen / Qwen Token Plan / MiMo (小米) / MiMo Token Plan (小米套餐) / MiniMax / OpenAI / Claude / Gemini / Gemini (OpenAI-compatible — same key).

  Further presets: Grok / Mistral / Volcengine Ark (豆包) / Hunyuan (腾讯混元) / Tencent TokenHub (腾讯混元网关) / Huawei Cloud MaaS (华为云 MaaS) / SiliconFlow (硅基流动) / OpenRouter / Groq / OpenCode Go (same key for both protocol sides: OpenAI-compatible + Anthropic Messages).

  No legacy model compatibility. Context windows are auto-matched.

  The same deep adaptation covers truncation-resume protocols (prefix/partial), thinking-mode APIs (thinking.type / reasoning_effort), reasoning_content echo strategies (reasoningEcho), output limits and temperature range clamping.
- **Toolset**: `read` / `write` / `edit` / `bash` / `glob` (supports `**`) / `grep` / `websearch` / `ls` / `fetch` + `read_image` (image/video paste) + three retrieval tools + MCP — all zero-dependency, file tools confined to the working directory
- **Memory system**: three layers (personal/project/team), FTS5 + vector RRF hybrid retrieval, git-friendly markdown format
- **Two-phase tool scheduling**: permission prompts serialized, read-only tools parallelized, side-effect tools serialized
- **Session persistence** ⭐0.5.0: unlimited archive slots, `/session` to switch anytime, tool results visible after restore. Process-level isolation — multiple instances in the same directory each get their own session slot
- **Concurrent subagents**: five roles — `explore`/`plan`/`coder`/`eng-coder`/`eng-designer` — dispatched in parallel, streaming output visible, reports land in the conversation; per-subagent model override (`subagent` tool `model` arg or `agent.subagentModel` config — e.g.
discuss with `glm-5.2`, let `deepseek-v4-flash` implement)
- **Multi-model consultation 会诊 + 飞刀 (escalate)** ⭐0.12.30: `consult_start`/`consult_stop` run several configured models in parallel as independent read-only consultants (each with its own TUI activity card, `main_history` access to the failure trail); when every model settles.

  The full verdict digest is then delivered automatically (R17 — consult_check retired).

  `escalate` flies in a stronger model for a single expert implementation run with full write access. It is default-async since R17, so the post-op report arrives automatically with its mutations merged.

  Candidate pool = `agent.consultModels` ([{ provider, model, effort? }], up to 5); budgets via `agent.consultTurns` / `agent.consultTimeoutMs`.
- **Plan Mode**: read-only exploration + design, implement after user approval
- **AUTO mode**: `/auto` full authorization, no confirmations on long tasks
- **Task tracking**: `task` tool breaks down multi-step work, status bar ✓n/m live progress, auto-filters completed items
- **Goal/Verify/Skills**: long-goal tracking, completion verification, reusable skills
- **Streaming TUI**: bare ANSI, permission preview right above the input box, write/edit auto-shows diffs, paste shortcut hint in the input box corner for multimodal models (Win: Alt+V / Mac/Linux: Ctrl+V). Two-level model picker (providers → models), search/filter support,
Shift+Enter for multiline input

## Memory: What One Learns, the Whole Team Knows

Three layers, all "query if present, skip if absent", unified hybrid retrieval:

| Layer            | Location                                             | Sync method                                                                                    |
| ---------------- | ---------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| **Personal**     | `~/.thincoder/memory.db` (sqlite)                    | Not synced, private                                                                            |
| **Project**      | `.thincoder/memory/*.md` in the project repo         | With the project git (ThinCoder **only writes files, never commits for you**)                  |
| **Team** (opt.)  | Dedicated memory repo, cloned to `~/.thincoder/teams/<name>/` | `thincoder sync` (pull --rebase); auto commit + push on write (dedicated facility, opt-in) |

- **Hybrid retrieval**: FTS5 (BM25, per-character CJK indexing, bigrams matchable) + embedding vectors (brute-force cosine) + RRF(k=60) fusion ranking
- **Embeddings**: OpenAI-compatible `/v1/embeddings`, defaults to SiliconFlow `BAAI/bge-m3` (free tier, good CJK support); Ollama works as an offline option. Vectors generated lazily — not computed on write, backfilled and persisted on first search
- **Entry format**: Markdown + frontmatter (type/title/tags/author/created), readable and reviewable directly on GitHub; one file per entry, naturally avoiding merge conflicts; real conflicts produce honest errors, never auto-merged
- **Dual-track accumulation**: conventions written manually (the `memory` tool, action put), experience extracted from sessions via `/extract` — **the LLM proposes candidates, a human confirms each y/n** before anything is stored; never fully automatic
- **Retrieval isolation**: the Project layer is isolated by project path — project A's memories never leak into project B

- **Agent Client Protocol** ⭐: `thincoder acp` exposes the agent over [ACP](https://agentclientprotocol.com/) v1 on stdio — one terminal login drives sessions from **Zed**, **JetBrains** AI chat, or **Paseo**:
  - Streaming replies + thinking chunks; tool approval dialogs in the IDE
  - IDE-native diffs — `write`/`edit` route through the editor buffer
  - Persisted sessions: list / load (history replay) / resume / delete
  - Per-session config: model / thinking / mode
  - Setup: [ACP 接入指南](https://thincoder.com/acp.html)
  - Login: `thincoder acp --login` — one interactive terminal login; ACP clients and orchestrators then drive sessions headlessly


## Requirements

- Node.js >= 24
- An API key for any OpenAI-compatible endpoint
- Optional: an embedding service key (without it, retrieval degrades to pure FTS)

## Quick Start

```bash
# Install
npm install -g thincoder

# Launch the TUI (default command)
thincoder
```

First launch walks you through a setup wizard: arrow keys to pick a provider (built-in presets or a custom endpoint) → enter API key → optionally enter an embedding key (SiliconFlow, enables vector memory search, skippable) → arrow keys to pick a model.

Nothing is hand-edited in config files. Adjust any of it later with `/model` (add/remove providers, set keys, custom endpoints) or `/config embedkey`.

`chat`/`distill` also offer in-place interactive setup when no key is configured in a terminal; in pipes/CI they exit with an error and instructions.

Any OpenAI-compatible endpoint works without a built-in preset: pick **add provider → custom** in `/model` (name + baseURL + model), or hand-write the entry in `providers[]`.

Regional endpoint variants work the same way — Huawei Cloud MaaS, for example, is `https://api-ap-southeast-1.modelarts-maas.com/openai/v1`.

You can also hand-write `~/.thincoder/config.json` (see "Configuration" below), then:

```bash
# One-shot Q&A (pipe-friendly)
thincoder chat "read package.json and summarize it"

# Memory management
thincoder memory put --type=rule --title="code style" --content="no semicolons"
thincoder memory search "code style"
thincoder memory list
thincoder memory remove 1
thincoder memory sweep

# Team memory (optional, available after configuring memory.team)
thincoder sync                       # pull the team repo and rebuild the index

# Extract knowledge from a session transcript (stored after per-item confirmation)
thincoder distill session.txt

# Upgrade
thincoder upgrade
```

Running from source: replace `thincoder` above with `node bin/thincoder.mjs`.

Slash commands in the TUI cover the whole loop. `/help` prints help, and `/model` opens a two-level picker (provider first, then model) that also adds or removes providers, sets keys and edits custom endpoints; `/model <provider>:<name>` switches directly.

Subagents get the same treatment. `/submodel` picks their models per type, from global plus the explore/plan/coder/eng-coder/eng-designer slots, or takes `/submodel <type> <provider:model>` directly.

`/shell` opens a platform-aware picker over the available shells — pick Git Bash/pwsh, or pass `/shell "C:\Program Files\Git\bin\bash.exe"`, or `/shell reset`. It also fixes win11 cmd encoding/command issues.

`/think` toggles thinking mode and reasoning effort. `/config` views configuration, and with no argument opens the interactive menu (default model, embedding key, proxy), while `/config embedkey` sets the embedding key directly.

`/session` lists and switches archived sessions; `/reindex` rebuilds the index; `/extract` pulls knowledge from the current session; `/restore` restores a checkpoint; `/clear` and `/exit` do what they say.

High-frequency commands support abbreviations: `/h` `/x` `/m` `/p` `/t` `/c` `/n`. Typing `/` shows live matching hints in the status bar, and the model picker supports search/filter — type to narrow down results.

Configuration comes exclusively from `~/.thincoder/config.json` — the single source of truth.

Sensitive value fields — a provider's `apiKey` or `websearch.apiKey`, for instance — may hold a `${env:VAR}` reference, resolved at use time, when the value is taken from the environment variable.

There is no environment-variable-only configuration channel and no env-only override.

> **Kimi note**: Kimi has **two separate platforms with non-interchangeable API keys** — Moonshot (`https://api.moonshot.cn/v1`, keys `sk-...`, platform.moonshot.cn) and **Kimi For Coding** (`https://api.kimi.com/coding/v1`, keys `sk-kimi-...`, platform.kimi.com, model ID `k3`).
> Use the `kimi` preset for Moonshot and `kimi-code` for Kimi For Coding — putting one platform's key on the other's endpoint fails with 401 (a hint is appended when the key/baseURL look mismatched).

## Configuration

`~/.thincoder/config.json` — strictly parsed (`JSON.parse`); the `//` annotations below are illustrative only and are not valid in the actual file:

```json
{
  "providers": [
    // multiple allowed; switch with /model <name>
    {
      "name": "deepseek",
      "baseURL": "https://api.deepseek.com/v1", // any OpenAI-compatible endpoint
      "apiKey": "sk-...", // or leave empty — the TUI prompts for a key when this provider is selected
      "model": "deepseek-chat",
      // optional: proactive throttling budget (match your account's rate-limit tier;
      // without it the gate is off, 429 backoff still applies).
      // Rate limits are per-account counters (RPM/TPM over a 60s window) — check each vendor's console
      // "tpm": 200000, // tokens/minute (input + output total)
      // "rpm": 50,     // requests/minute
    },
  ],
  "defaultModel": "deepseek:deepseek-chat", // new-session starting model — "provider:model" (set via /config → 默认模型; /model switches the current session)
  "shell": null, // bash tool shell (win11: e.g. "C:\\Program Files\\Git\\bin\\bash.exe" or "pwsh"); null = system default — cmd on Windows (UTF-8 forced per command), /bin/sh elsewhere. TUI: /shell; a leading ~ in the path expands to the home directory
  "embedding": {
    // optional: without it, retrieval is pure FTS
    "baseURL": "https://api.siliconflow.cn/v1",
    "apiKey": "sk-...",
    "model": "BAAI/bge-m3",
  },
  "agent": {
    "maxTurns": 100, // tool-loop cap
    "subagentModel": null, // default subagent provider/model override: "provider:model" | provider name | model name; null = inherit parent provider. Per-call: subagent tool `model` arg
    "subagentModels": {}, // per-type override: { "explore": "...", "plan": "...", "coder": "...", "eng-coder": "...", "eng-designer": "..." }; priority: tool model arg > this > subagentModel > parent provider
    "compactThreshold": 100000, // context compaction threshold (approx. tokens)
    "timerWake": true, // timer idle wake: expired timers are delivered on the spot and start a turn when the host is idle — supported face = CLI / VSC / desktop foreground ends (headless chat / ACP: step-boundary delivery only); false = step-boundary delivery only
  },
  "memory": {
    // Path fields (dbPath / projectDir / team.dir / shell) expand a leading ~ (~, ~/, ~\) to the home directory at load time
    "dbPath": "~/.thincoder/memory.db", // sqlite index path (~ expands to the home directory)
    "projectDir": ".thincoder/memory", // Project layer directory (relative to project root; ~ expands to an absolute path used as-is)
    "team": {
      // optional: Team layer disabled without it
      "name": "myteam",
      "repo": "git@github.com:org/team-memory.git",
    },
  },
  "mcp": {
    // optional: MCP server list
    "servers": [
      {
        "name": "filesystem",
        "command": "npx",
        "args": ["-y", "@modelcontextprotocol/server-filesystem", "."],
      },
    ],
  },
  "websearch": {
    // optional: Tavily structured search (stable JSON API, no HTML scraping).
    // Empty apiKey → silently falls back to Bing HTML extraction (zero-config).
    "apiKey": "tvly-...", // https://tavily.com — has a free monthly tier
    "backend": "auto", // "auto" = DeepSeek when a DeepSeek provider is configured; "local" = skip DeepSeek
  },
  "fetch": { "backend": "auto" }, // same values — "local" = fetch locally (skip DeepSeek)
}
```

## Architecture

```
bin/thincoder.mjs   command entry (tui / chat / memory / sync / distill / reindex / completion / upgrade / acp / session gc)
bin/thincoder.cjs   CommonJS shim → bin/thincoder.mjs
src/
  acp/                   Agent Client Protocol bridge — bridge, client caps, session/slot handlers, login, transport
  acp.mjs                thincoder acp entry → src/acp/
  cli/                   top-level command implementations — setup-wizard, memory-command, distill-command,
                         make-agent (assembly), permission
  completions.mjs        shell completion scripts (thincoder completion <shell>)
  crash-reports.mjs      crash capture and forensics — fatal records, stderr capture, heap snapshots
  distill.mjs            session knowledge extraction (candidates + human confirmation)
  heap-watch.mjs         heap telemetry / watchdog
  prompt-injections.mjs  prompt-anchor values for this end — tool face (bash / question)
  tui/                   bare-ANSI terminal UI — index.mjs (startTUI), frame/conversation rendering,
                         key handling, mouse/clipboard, the cmd-* command family, subagent panels
  tui.mjs                re-export shim → src/tui/index.mjs
  upgrade.mjs            version check and self-upgrade
test/               suite entry (npm test) — integration set; unit tests = batch-local files (docs/batches/) — current state: ../docs/core/design/TESTING.md §2.3
scripts/            repo-side scripts — release check, syntax/endpoint probes,
                    real-environment verification (compaction, team sync)
```

Key design decisions:

- **Two-phase tool execution**: phase one serializes permission prompts (each side-effect tool asks the user); phase two runs read-only tools in parallel (`Promise.all`) and side-effect tools serially. Results are fed back paired by `toolCallId`
- **Permissions live in the UI layer**: tools only execute; "ask the user or not" is the TUI/CLI's business, so headless scenarios need no tool changes
- **The index is disposable**: sqlite is just a local index of code/docs/memories — `reindex` rebuilds it anytime
- **Separate code/doc indexes**: source and markdown docs are indexed in separate tables and searched through different tools — keeps the model from mistaking old code patterns for design conventions
- **git boundaries**: the Project layer only writes files and never touches your repo's commits; the Team layer is a ThinCoder-managed repo where auto commit+push is allowed
- **CJK retrieval**: FTS5 unicode61 + per-character CJK spacing on both write and query sides; semantic matching goes through the vector channel

## Development

```bash
npm test                          # integration tests (offline) — empty manifest after the 2026-09-28 reset; unit tests = docs/batches/ — current state: ../docs/core/design/TESTING.md §2.3
node scripts/verify-compress.mjs  # real-API verification of context compaction (needs valid config)
node scripts/verify-team.mjs      # team memory A->git->B full-chain verification (local git, offline)
```

Code conventions: pure `.mjs`, no semicolons, no third-party npm dependencies allowed (including devDependencies) — the first-party `@thincoder/core` shared core is the only npm dependency.

## Roadmap

- More builtin skills

## Changelog

### 0.12.85 (2026-12)
- **Core `^0.12.1`** — the `read` tool now carries a graph header (related-but-unread surfaces, placed after the layer badge), `outline` resolves against the same base as every other entry, and graph failures surface a visible `[graph] …` degradation line instead of staying silent; CommonMark inline parsing no longer drops links after an unclosed code-span run or inside angle/quote destinations.
- Gemini search grounding: `providers[].grounding` goes on the request and the response metadata is surfaced; the per-turn search readout line ships with the other ends.
- The task panel updates in place — interactive and headless sessions no longer append `[task]` progress/clear lines.
- Ordinary reminders are no longer mirrored to the user side; planning/task/guard prompts stay on the model side.

### 0.12.84 (2026-11)
- **Core `^0.11.4`** — numpad and SS3 key decoding (NumLock on/off), the explicit `enter` key name accepted across busy/search/wizard gates, the search face never stacks over picker/wizard/interrupt-prompt, and paste-in-flight no longer submits half text.
- The planning step backs off one turn after a failed run instead of retrying every turn.
- Work-mode label `MIN` → `TINY`; the task list clears itself when every item is done.

### 0.12.81 (2026-11)
- **Core `^0.11.1`** — ssh file transfer (`put` / `get`, single file, classic SCP by default); the write gate now reaches `ssh` (`get` only); task-book action tables carry a reason column; SSE first-chunk / mid-stream split; ledger contract unified on one sentence.
- `ledger/count`: the boundary follows the caller `cwd` (cross-project read face).
- Turn-cap card reports both the segment and the cumulative count; the stale `(limit)` line is gone.

### 0.12.80 (2026-10)
- **Core `^0.10.13`** — model requests carry a product identity header (`ThinCoder/<surface>/<version>`).

### 0.12.79 (2026-10)
- **Core `^0.10.12`** — ledger root errors are surfaced instead of silently returning an empty set; batch creation names the project under multi-root workspaces.

### 0.12.78 (2026-10)
- `modelContext` duplicate keys no longer error — two spellings that normalise to the same model are treated as one entry.

### 0.12.77 (2026-10)
- **Core `^0.10.10`** — prompt face rewritten (one rule per line), new "check the docs before acting" section; subagents gain the read-only `manifest` face.

### 0.12.76 (2026-10)
- Network tools reuse the DeepSeek key from `providers[]` (`websearch` / `fetch`), zero new config.

### 0.12.75 (2026-10)
- **Core `^0.10.8`** — builtin `doc_check` (document-discipline machine check as a product tool: anchors + line width, report-only) and ledger root derivation (single read/write criterion) ride in with the core.
- Prompt-face corrections: Chinese = design docs / English = code split landed; runtime face doc-reference removal; online-verification guidance; S1/S2 tuning.
- Login-time model candidate refresh (all three ends).
- Doc-discipline round: line-width criterion fixed, stale references swept, C-family line-count statements retired, R2 citation landing, no-line-number-citation discipline.

### 0.12.74 (2026-10)
- **Core `^0.10.7`** — document index scoping: `docs/batches/**` excluded by default; index scope is now declared by manifest (declared dirs ∪ first-level subdirectory manifests).

### 0.12.73 (2026-10)
- **Core `^0.10.6`** — P0 packaging hotfix: the published core now ships `browser/`, so fresh installs no longer crash at startup.
- Fixed: startup `ERR_MODULE_NOT_FOUND` after install (missing `@thincoder/core/browser/*` in the tarball whitelist — fixed via core `0.10.6`).

### 0.12.72 (2026-10)
- **Team command family (B1)** — `team` login / logout / status with completion and derived-entry hiding; rides the core `teamVerify` seam.
- **Four-end timer completeness** — background timers delivered on all four faces.
- **Core `^0.10.5`** — browser tool input/clipboard/async faces, the manifest tool, index self-maintenance, the team ledger tool, the read-before-ask prompt line, provider config parity, and more ride in with the core.
- Fixed: TUI cmd-config / pickers / lifecycle, smoke scripts, doc-impact surfaces; ledger family anchors and status-line live refresh (via core).

### 0.12.71 (2026-10)
- **Ledger variant detection (#935)** — first-run detection of stale drive-case ledger DB variants with a `migrate` pointer (no more silent splits).
- **Digest accounting fixes (#930)** — delivery-vs-settlement split, retry cap with escalation, unsettled entries visible.
- **bash executor identity (#922)** — the injected executor line now matches the real runtime shell.
- **Core `^0.10.4`** — the review verdict gate, engineering-mode state-file write path, batch-path landing fixes, citation-check decoration fix, and more ride in with the core.

### 0.12.70 (2026-10)
- **ACP face round 2 (#870–#873)** — `resource_link` (@ file references from Zed, with three graceful degradations); `usage_update` `{used,size}` + ISO `updatedAt`; stable session identity (slot-key ids, delete→new); `set_config_option` returns full `configOptions` + a `type` discriminator.
- **`thincoder ledger list --json` (#886)** — read-only ledger interface (multi-project / empty set / fully read-only).
- **OpenCode Go presets (#906)** — `opencode-go` / `opencode-go-anthropic` available in `/model` and config (dual-protocol sides).
- **Session-default model carryover (#883)** — picking a model inside a session writes it back as `defaultModel` for new sessions (no silent failures). *(Superseded 2026-11-30: model switching is session-scoped — it changes only that session's model; `defaultModel` is set explicitly via `/config` → default model.)*
- **Core `^0.10.3`** — MCP 404 self-heal, turn-loop abort front-guards (Stop wins over the continue prompt), big edit-receipt summary line, manifest unknown-keys warning.
- Fixed: ACP batch-2 follow-ups (delete→new disposal, `updatedAt` clamp); Home full-index version gate (#867); `/undo` bounds, console cap, advisor lightweighting (#863); ledger ghost-root discovery (#899).

### 0.12.69 (2026-10)
- **Provider-state unify (#841)** — one core resolution for the three ends (slot → `defaultModel` → first keyed channel) with three states: `ok`; `fallback` (runnable but no default model — one clear notice line, never blocked); `invalid` (no provider/key — guided picker; headless exits with a readable message and a clear code, while `fallback` prints one stderr line and keeps running). No more false "API key not configured" on a working channel.
- **Core `^0.10.2`** — unified provider resolution (`resolveProviderPlan` / `resolveChannelModel`), `providerState` / `providerStateReason` keys, slot key gate.

### 0.12.68 (2026-10)
- **Idle wake** — suspended sessions wake to timers: they resume on schedule (visibility surface + abort accommodation).
- **Ledger health signals** — an unhealthy ledger database now shows a warning line in the TUI (empty values render as `—`).
- **Interaction batch (parity B1–B10)** — scroll exits, suspend queue, status line, render performance, i18n, settings, copy, stall indicator, send-while-busy queue.
- **Core `^0.10.1`** — public-repo reading (declared sources), session-anchor resolution for multi-repo workspaces, the multi-repo operation mechanism, and discipline-surface fixes ride in with the core.
- **Fixes** — tech-debt rounds 6/8 (slash passthrough, modal gate, sticky-bit re-arm, cascade clear, aborted reason, advisor slot guard, ledger writer); batch CRLF tolerance and paste lifecycle; ledger read/write guards.

### 0.12.67 (2026-09)
- **Visible busy queue (multi-slot)** — queue up to 8 messages while a turn runs: a "to send" block shows each queued message in the stream, the status bar has four states, and batches are picked up at step boundaries (without interrupting in-flight tools) and merged into one message per turn (`/cmd` entries keep their order). New ledger commands: `thincoder ledger migrate --dry-run|--confirm` and `thincoder ledger audit`.
- **Effort menus fixed** — the consult effort picker no longer shows a duplicated `none`; advisor effort "off" normalizes to `think_off` with an accurate receipt.
- **Core `^0.9.5`** — wider model coverage (qwen-flash / qwen-vl-max / claude-fable-5.1 / gemini-3.1-pro / step-3.7-flash / kimi-code rows), the `cacheMode` dead field removed, deepseek preset aligned to 384K, plus peer intent claims and cross-platform ledger key fixes.
- **Fixes** — the edit tool now returns a formed error for non-array `edits` (ACP bridge too); `question` is excluded from subagent tool tables.

### 0.12.66 (2026-09)
- **MiMo V2.6 support** — the core `^0.9.4` dependency registers MiMo V2.6 (pro / flash / pro-ultraspeed: 1M context, 131K output, vision, auto caching) and repoints the `mimo` / `mimoplan` presets to `mimo-v2.6-pro`.

### 0.12.65 (2026-09)
- **Session index** — `thincoder session index [--status|--rebuild]`. `read_history` now answers over-limit sessions and searches across sessions (`path:"all"`), backed by a derived, rebuildable `node:sqlite` index; the session files remain the only source of truth.
- **Queue submissions while busy** — Enter during a running turn is no longer swallowed: it lands in a single slot with a visible `[sending queued message]` receipt and runs at the turn boundary. The same now applies inside suspended sessions. Ctrl+I stays the interrupt-style channel.
- **Release claims on exit** — a clean exit frees this process's session claims, so restarts resume directly instead of relying on process probing.
- **Safer, clearer surfaces** — MCP form headers/env values are masked; `/eng` and `/advisor` write to the bound slot; `git diff`/`log` note an unmatched pathspec instead of looking clean; `session gc` prints progress and estimates.
- **Fixes** — the TUI exit no longer throws (`ledgerSurface.dispose`); oversized modules split (`key-handler` 498→124 + 5 family modules; `index.mjs` 499→228, `startTUI` 417→149).

### 0.12.64 (2026-09)
- **PROJECT-MANIFEST model** — per-use project resolution (owning-ancestor discovery + a five-step ladder); a missing manifest is no longer fatal (degrade at startup + a clear prompt to build one).
- **Batch record lifecycle tool** (`batch`: create / append / status / close), **ledger executor column**, **two-tier signal lines** (digest/ask) with the start line, and **session claim release** (rejections write nothing).
- **Non-blocking startup** — async session GC, stale sweep, traces cleanup; the CLI start line shares the wrapped-parent + TUI first-paint path.
- **Engineering mode**: the `plan` role is excluded from the engineering tool set (FR31).
- **Fixes** — batch-alias residue across assertions, prompt doc-refs and error strings; subagent block-title parity; README dependency claims corrected to zero third-party runtime deps.

### 0.12.63 (2026-09)
- **Core dependency live** — now depends on `@thincoder/core@^0.9.1` (the shared-mechanism core's first npm release); installed packages resolve the core from the registry instead of shipping duplicated copies.
- **Fix: smoke probe always skipped** — `isBailianHost` was imported from the wrong module behind a silent catch, so the pre-release real-endpoint smoke test never actually ran. Fixed; smoke now performs the real three-call thinking-mapping check.

### 0.12.62 (2026-09)
- Last release in the pre-core shape (self-contained copies); 0.12.63 onward resolves the core from `@thincoder/core`.

### 0.12.11 (2026-08)
- **Subagent model per type** — `subagent` tool `model` arg, `config.agent.subagentModels` (per explore/plan/coder/eng-coder) and `config.agent.subagentModel` (global fallback); priority: tool arg > type > global > parent provider. `/submodel` TUI command: picker over 5 slots
(global + 4 roles) with provider→model selection, or direct args (`/submodel coder deepseek:deepseek-v4-flash`).
- **Configurable bash shell** — `config.shell` or `/shell` TUI command: platform-aware picker (Windows: pwsh/Git Bash/WSL bash; POSIX: bash/zsh/fish — availability-detected, custom path supported). Windows default cmd now forces UTF-8 per command (`chcp 65001`) — fixes garbled
Chinese output on win11.
- **Markdown table alignment fix** — `stringWidth` strips ANSI (zero display width) and rendered table rows are padded back to the computed width; inline markers (`` `code` ``, `**bold**`) no longer shift the borders.
- **sliceByWidth keeps ANSI sequences whole** — never slices mid-escape-sequence.

### 0.12.10 (2026-08)
- **Code-quality pass (advisor subsystem):**
  - **Drop 11 unused exports** — internal-use symbols no longer leak through the module API (advisor table headers/constants, plan reminders, token-UUID helper, shrinkOversized).
  - **Advisor tool-timeout timer is now cleared** when the tool wins the race (no dangling timers); static import replaces a dynamic import on the hot path.
  - **Advisor re-review no longer trusts git output** — the follow-up path previously injected a `git diff HEAD` snapshot: once fixes were committed the diff was empty and the model read "no changes" as "no fixes", misreporting fixed items as unfixed. The follow-up now injects
**no git information at all** — verification is `read`-only, evidence must quote this round's read output (line numbers from the stale prior table are not evidence), and dead snapshot-dedup fields were removed.

### 0.12.9 (2026-08)
- **Prompt-system quality pass (both CLI and VS Code extension, byte-identical sync):**
  - **Advisor-after-code rule moved from the `system` prompt to the `discipline` prompt** — engineering mode no longer receives the conflicting "call advisor after changing code" instruction (its review-timing rules say do not call unprompted). Standard mode behavior unchanged.
  - **`engineering` prompt delivery-review semantics unified** — the mandatory-flow step and the state table now both say: eng-coder self-reviews inside the subagent; the architect verifies against acceptance criteria and re-reviews only when asked or when the delivery looks wrong.
(Previously the step forced a parent-side advisor code review that the hard rules contradicted.)
  - **checkpoint description aligned with actual auto-snapshot triggers**.
  - **advisor round budget wording fixed** — prompts advertise a 30-round budget; the mechanical hard cap is 100 rounds (loop guard). Both layers are now named explicitly.

### 0.12.8 (2026-08)
- **Fix: pending-task pushback fires at most once** — the completion guard that reminds the model to update pending tasks before finishing could loop forever when a pending item could not be resolved. Now each task-list state earns exactly one reminder; if the model insists on
finishing anyway, it is allowed to (updating the list via the task tool resets the budget). VS Code extension synced.

### 0.12.7 (2026-08)
- **Fix: long replies and thinking are never folded** — the long-message folding feature (0.12.6) collapsed main output and reasoning behind a click when they exceeded 12 lines, hurting readability. Folding now applies to secondary dim-colored content (tool summaries/status)
only; expanded blocks are exempt from the consecutive-dim folding so nothing folds twice.
- **Fix: wide tables misaligned in narrow terminals** — a many-column table that still exceeded the terminal width after column shrinking (e.g. 8 columns at 40 cols) wrapped at the terminal and misaligned. Table rows are now clipped with an ellipsis instead of ever exceeding the width.

### 0.12.6 (2026-08)
- **Checkpoint v2 — full-file-copy snapshots** — snapshots now store complete copies of changed files (tracked + untracked) instead of a git diff patch: rollback works even after commits happened post-snapshot. New `versions` checkpoint action lists a file's historical copies.

  That listing spans snapshots by time, size or content hash, and a specific version can be restored from it.

  **Full rollback is disabled** — as dangerous as a working-tree reset, since it silently discards post-snapshot work. Oversized files (>5MB) are skipped with an explicit notice, and files created after a snapshot are never deleted by a restore.
- **Git destructive-command protection** — `checkout --` / `restore` / `reset --hard` / `clean -f` (including bypass variants like `checkout HEAD -- .`) auto-snapshot every uncommitted file **before** running, then execute without blocking — a model rollback can no longer destroy
uncommitted work. Snapshot triggers slimmed to: destructive-git guard, pre-restore, manual.
- **Fix: bash no longer hangs on background processes** — `start /b`, `&`, `nohup` children that hold the output pipe no longer stall the tool until timeout (resolves after a short grace with a notice).
- **Mouse support** (SGR-protocol terminals) — click a picker option to select it, click a folded-block hint to expand it, click a message line for an action menu (copy to clipboard / load into the input box). **Long messages (>12 wrapped lines) auto-fold** to first/hint/last
with click-to-expand — folding now has real objects in everyday sessions.
- **Fix: legacy session hash migration** — the 12→40 char hash migration now tries every historical algorithm (CLI 12-char, VS Code 16-char, both drive-letter cases): Windows sessions from older versions are found and migrated on next startup instead of being stranded.

### 0.12.5 (2026-08)
- **Fix: inline code styling** — markdown code spans now render with underline instead of reverse video (less harsh on the eyes)

### 0.12.4 (2026-08)
- **Context compaction unified spec** — CLI/VS Code now share one compaction semantics (`docs/core/design/CONTEXT-COMPACTION.md`): window-adaptive tail size (`max(10, ctx/100K×30)`, ≤40% of history), measured prompt-token baseline preferred, pure-estimation path includes system+tools overhead.

  Head/tail tool-call pairing is protected on both sides, and the fallback runs in 3 tiers: LLM summary → deterministic truncation after 3 failures → per-message shrink.

  Compaction summaries stay silent to the frontend — nothing streams into the conversation — and task re-injection is deduplicated.

Unknown model names now warn once instead of silently degrading to the 256K default.
- **Kimi For Coding support** — new `kimi-code` preset (`api.kimi.com/coding/v1`, model `k3`, platform.kimi.com, `sk-kimi-` keys — NOT interchangeable with Moonshot); `MODEL_SPECS` gains the `k3` alias (1M context / multimodal / partialMode / reasoningEcho); 401 errors hint at
the two-platform key mismatch; README documents the split
- **Ctrl+C double-confirm** — idle-state first Ctrl+C only warns (3s window), second press exits; picker-cancel and in-flight abort semantics unchanged
- **Empty-response auto-retry** — a transient empty LLM response (reasoning exhausted / truncated output) injects a retry reminder instead of aborting the whole turn; after 2 consecutive empties the original error surfaces (with the `/think` lowering hint)
- **Lightweight inline markdown display** — model replies render `**bold**`, `` `code` `` (reverse video), `~~strike~~`, and `# headings` (marker-stripped + bold) via ANSI instead of showing literal markers; code spans are not re-interpreted; streaming-safe on unclosed markers;
copied text comes out clean

### 0.12.3 (2026-08)
- **Fix: user-level skills loading** — skills in `~/.thincoder/skills/` are now properly discovered and loaded alongside project-level skills. Project-level skills with the same name take priority. Both `skill list` and `skill load` support both directories.

### 0.12.2 (2026-08)
- **Session isolation for multiple processes** — each process gets a unique session ID (`pid-timestamp-random`), manifest tracks slot ownership via `slotSessions` mapping. Concurrent sessions in the same directory automatically get separate slots. Dead process slots are
intelligently reclaimed via `isProcessAlive()` check
- **Two-level model picker** — `/model` now shows providers first, then models for selected provider. Reduces visual clutter when many providers are configured. Direct switching still works: `/model qwen:qwen-max`
- **Picker improvements** — auto-scroll keeps selected item visible, "type to filter" hint shown, search/filter support added
- **Shift+Enter multiline input** — TUI now supports Shift+Enter for multiline input (regular Enter still submits)
- **New provider presets** — added Volcengine Ark (豆包), Hunyuan (腾讯混元), SiliconFlow (硅基流动), OpenRouter, Groq (5 new providers, total now 12)
- **Execute tool security hardening** — blocks dynamic `import()` calls to prevent sandbox escape. Pre-execution regex check + sandbox blocks `require()` and `process` access
- **Advisor system overhaul** — convergence hardening with round-aware prompts, evidence rules, round cap (5 max). Design-review token gate. Simplified prompts, removed git dependency. Unified streaming block
- **Verify guard improvements** — file path validation, error context enrichment, test coverage expanded

### 0.12.1 (2026-07)
- **Fix: `/exit` screen artifacts** — `/exit` now uses synchronous `process.exit(0)` instead of the deferred cleanup callback, preventing the post-handler `render()` from redrawing the TUI over the cleaned terminal. Ctrl+C and `/exit` now produce identical clean exits.

### 0.12.0 (2026-07)
- **Interactive slash command UX** — `/advisor`, `/think`, `/config`, `/mcp` now use persistent menu loops with live state feedback. Toggle, change settings, and see results without re-entering the command. Cursor position is remembered across menu cycles. `/plan` and `/auto` now
show immediate local feedback (`❯ Plan: ON/OFF`).
- **User-level AGENTS.md** — `~/.thincoder/AGENTS.md` is now loaded alongside the project-level `AGENTS.md`. User-level preferences (language, style, format) apply across all projects; project-level rules take priority.
- **Skill subdirectory format** — `.thincoder/skills/` now supports the standard one-directory-per-skill convention: each skill sits in its own directory holding a `SKILL.md` (Claude Code / Cursor compatible). Flat `.md` files remain fully backward-compatible. Subdirectories take priority when both formats exist with the same name.
- **MCP stdio `env` field** — `env` key in MCP stdio server config is now merged into the child process environment. Enables MCP servers requiring custom environment variables (e.g. `deveco-mcp`).
- **Project-level `.mcp.json`** — `.mcp.json` in the project root is auto-loaded at startup (standard MCP client convention). Servers defined here are merged with `config.json` servers — `config.json` takes priority for same-named entries.
- **Cleaner conversations** — Removed redundant `[System reminder: ...]` injections from `/advisor`, `/plan`, `/auto`, and `/think` toggles. All feedback is now local TUI output, not conversation noise.

### 0.10.0 (2026-07)
- **LSP tool** — `lsp` tool provides code intelligence via Language Server Protocol: go-to-definition, find-references, hover info, document symbols, diagnostics. Zero-dependency JSON-RPC 2.0 over stdio client. Lazy-starts language servers on first call. Configurable via
`lsp.servers` in config.json (defaults: `typescript-language-server` for JS/TS, `pyright-langserver` for Python).
- **Smart context: compaction checkpoint** — `compressIfNeeded` now auto-creates a git checkpoint before compaction. A checkpoint reference is injected after compaction so the model can reconstruct context from git diff + recent messages + task progress. Prevents information loss
during long sessions.
- **CodeMode: sandboxed JS execution** — `execute` tool backed by `vm.Script.runInNewContext`. Compose multiple file operations (read/write/glob/grep/log) into a single script, reducing API round-trips and keeping intermediate results out of context. Sandbox strips all Node APIs,
limits output to 50KB, enforces 30s timeout, and blocks private IPs in fetch. Script size capped at 50KB.

### 0.9.0 (2026-07)
- **Checkpoint v2** — snapshot-before-destructive with full workspace copies, per-file restore (`cat` preview), auto-recover on failed apply, and escape-hatch hints when git checks fail
- **Lifecycle Hooks** — `PreToolUse` / `PostToolUse` / `PostToolUseFailure` / `Stop` events. User-defined shell commands in config, with per-tool regex matching, timeout control, and `block`/`allow`/`notify` actions. Implemented in `thincoder-core/hooks.mjs`, integrated into tool dispatch.
- **Built-in Skills (5)** — `pdf-create`, `xlsx-create`, `frontend-design`, `code-review`, `api-design` ship with the installation. Each is a standalone markdown instruction file using zero-dependency approaches (Chrome headless for PDF, PowerShell for Excel, etc.).
- **Conversation message folding** — Long tool result blocks (>8 consecutive dim lines) auto-collapse to first 2 lines + "… N more lines — Enter to expand". `/fold on|off` toggles globally.
- **Tree-shaped tasks** — `checklist` tool now supports hierarchical task IDs (`T1`, `T1.1`, `T1.2.1`) with auto-assigned numbering. `add` accepts `parent` parameter for subtree positioning. Indentation-based persistence in the checklist file.
- **AI-native MCP config** — `/mcp add` picker now includes "Describe with AI" option. Describe a server in natural language → model generates config JSON → preview + confirm → save and connect.
- **Goal judge model** — `goal complete` now runs an independent LLM check: goal criteria + recent agent activity → judge model verifies YES/NO. Prevents false completion claims during autonomous work.
- **`/undo` command** — Tracks up to 50 write/edit/delete operations in `agent._undoStack`. `/undo` opens a picker showing each operation's file and original content size. Select to revert.
- **Roadmap**: LSP tool, intelligent context management (checkpoint-based reconstruction), and CodeMode sandboxed JS are planned for 0.10.0.

### 0.8.13 (2026-07)
- **TUI: incremental rendering** — panel-level cache (`panelCache`) with sync-update bracketing (`DECSET 2026`). Only redraws changed panels, eliminating flicker. `saveCursor`/`restoreCursor` for efficient cursor positioning. Panel order reorganized:
`header → conversation → subagent → output → todo → picker → permission → queue → input → status`.
- **Ctrl+I inject resume** — Ctrl+I (or Tab during processing) now properly interrupts, injects the message, and *resumes* the agent loop. Controller is recreated after abort. Added active signal check in SSE read loop for faster abort on Windows.
- **Processing hints** — Input box shows "Ctrl+U clear" hint during processing. Tab during processing treated as Ctrl+I. Slash commands re-render the frame.
- **Compression visibility** — `compressIfNeeded` now forwards `onToken`/`onReasoning` callbacks, making compression activity visible in the TUI.
- **Session: data-preserving fallback** — when atomic rename fails during session save, fall back to direct write instead of losing data.
- **Distill: balanced-bracket JSON extraction** — handles nested arrays in LLM output (e.g. `"tags": ["a", "b"]`), replacing the broken non-greedy regex approach.
- **File tools: EOL normalization** — `normalizeEOL` (`\r\n` → `\n`) applied on all reads (`read`, `edit`, `hashline_edit`, `insert_after`, `grep`, `repomap`), making hash computation and string matching platform-consistent.
- **hashline_edit: multiple-match detection** — when a hash sequence matches multiple positions, reports all with surrounding context instead of silently picking one.
- **delete: symlink-safe** — uses `lstat` instead of `stat` to correctly identify symlinks (not directories even if pointing to one).
- **repomap: large file guard** — skip files >10MB in dependency outline builds to prevent OOM.
- **Improved error messages** — `grep` and `insert_after` now catch invalid regex patterns at validation time with clear error messages.
- **Advisor session persistence** — advisor config saved/restored across sessions.
- **Timeout hardening** — auto-think uses `AbortSignal.timeout(5s)`, embedding requests add 60s timeout, MCP HTTP connect uses `INIT_TIMEOUT_MS`, fetch timeout extended to 10 minutes.
- **ClearScreen on exit** — terminal restored with `clearScreen` ANSI on TUI cleanup.

### 0.8.12 (2026-07)
- **Indexing: git-repo-only** — `codeSync` and `docSync` now only index inside git worktrees (via `git ls-files`), respecting `.gitignore`. Non-git directories get empty indexes. Prevents 2.9GB memory.db from accidentally indexing entire user profiles (AppData, browser
extensions, Office add-ins, Program Files)
- **Indexing: file-size caps** — code files >1MB and doc files >512KB are skipped during bulk indexing (minified bundles, test fixtures, generated code)
- **Compaction: earlier trigger** — `COMPACT_RATIO` lowered from 0.8 to 0.6 (with 40K floor), so injected context (directory tree, git context, outline, memory/doc search results) doesn't starve the model for headroom before compaction fires
- **Bugfix: event-loop blocking** — `buildOutline`/`buildSummary` in `repomap.mjs` now awaited (was sync calling async), `setup.mjs` outline injection fixed, `codeSync` walk uses `readFile` instead of `readFileSync`
- **Feat: SKIP_DIRS expanded** — Windows profile directories (`AppData`, `Desktop`, `Documents`, `Downloads`, `Music`, `Pictures`, `Videos`, etc.) added to the skip list
- **Feat: `listProjectFiles` shared helper** — extracted from `codeSync`/`docSync`, used by both; git-only with fallback removed
- **Refactor: `embed-config.mjs`** — simplified to only read API key via `resolveEmbedKey()`, base URL and model are fixed constants; VSCode SecretStorage dependency removed

### 0.8.11 (2026-07)
- **Feat**: `checklist` tool — persistent project task tracking in a checklist file under `.thincoder/`. Add/mark/list items, auto-archive done items to a separate done file. Injected at session start (pending + in_progress only)
- **Feat**: updated prompts — four-step workflow (requirements→design→development→testing), three-step debugging strategy (logs→docs→binary search), working checklist discipline
- **Feat**: methodology docs — `METHODOLOGY.md` rebuilt, `PHILOSOPHY.md` expanded with worldview #6 (official docs over guessing)
- **Bugfix**: vision guard — `read_image` now refuses non-vision models before reading the file, the agent loop injects a system reminder instead of image parts for text-only models, and `stripImagesForTextModel` sanitizes image parts at send time (history untouched, restored
when switching back to a vision model). Previously a single image in history made text-only APIs (e.g. DeepSeek) reject EVERY subsequent request with 400, bricking the conversation
- **Improvement**: silent `catch {}` blocks now log to stderr (checkpoint file copies, MCP notify/close, session incremental save, clipboard paste, provider picker, team-memory rebase abort, tool dispatch) — failures are visible for debugging instead of disappearing

### 0.8.10 (2026-07)
- **Bugfix**: pasted text now lands in the active TUI text target — the API key prompt when adding a provider via `/model` (and any free-text `askQuestion`) now accepts paste correctly. Previously, bracketed-paste injection in the terminal was always written to the main input box.

  Pasting into a question prompt therefore appeared as "nothing happened", and the text was orphaned into the input box after the question closed.

  Both bracketed-paste (Windows Terminal / most modern terminals) and Ctrl+V-as-key-event (legacy conhost) now route through a single `insertPastedText` helper. It targets the question answer, the options-list (ignored), or the main input box as appropriate.

### 0.8.9 (2026-07)
- **Bugfix**: `wizardProviderItems` was defined inside `createWizard()` but not included in the return statement, causing key-handler to crash with `TypeError` during provider selection on first launch (/ new config)

### 0.8.8 (2026-07)
- **Bugfix**: remove env whitelist from bash tool — child processes receive full parent environment
- **Bugfix**: reduce TUI flicker — single `write` with `home` + `clearToEnd` instead of separate cursor moves
- **Feat**: auto update check on startup + `/upgrade` command

### 0.8.3 (2026-07)
- **Output panels**: tools with `outputPanel` flag stream to scrolled panel, auto-collapse to summary on completion (bash, long tool results)（机制已于 2026-08-30 废除——D6 清理，见 docs/core/design/AGENT-LOOP.md）
- **Checkpoint enhancements**: `cat` for file preview from snapshots, per-file rewind, auto-recover on apply failure, escape-hatch hints on errors
- **Bash safety**: `checkpoint-before-destructive` discipline rule; bash guard guides checkpoint instead of just commit/stash
- **Code review fixes**: output friendliness, readability, English-only strings, TUI polish

### 0.8.0 (2026-07)
- **TUI rendering overhaul**: layout engine (`layout.mjs`) — panels are positioned declaratively by priority instead of hand-pinned arithmetic; `renderFrame` is now a pure function (no state mutation); cursor position derived from layout coordinates. Status bar slash-command
hints moved from if-else chain to lookup table. Three Chinese UI strings fixed to English
- **Subagent panel redesigned**: per-instance tracking (`role#id/` prefix) — parallel subagents of the same role no longer overwrite each other. Shows current tool name + args, or streaming text last line (what it's writing right now), instead of truncated 200-char token
fragments. `onToolCall` relayed from subagent to parent TUI. Only the earliest running subagent is marked done on completion (not all)
- **Tool file split**: `system.mjs` (337 lines) split into `bash.mjs` / `glob.mjs` / `grep.mjs` / `ls.mjs`; `repomap.mjs` (306 lines) split into `repomap.mjs` (public API) + `repomap-parse.mjs` (dependency graph parsing)
- **Export position normalization**: 8 files rearranged — exports at top, implementation helpers below, for top-down readability
- **Provider management UX**: Add Provider excludes already-added presets from the list; Esc in sub-pickers (Add/Remove/Key) returns to model picker instead of exiting; config operations no longer leave traces in the conversation flow (picker refresh is the feedback); `❯ You:`
label restored for user messages
- **distill-cmd import fix**: resolved export name mismatch that crashed TUI startup

### 0.7.8 (2026-07)
- **Provider config flow streamlined**: adding a provider now immediately prompts for API key (no more "go back to /provider → Set Key"). Switching to a keyless provider via `/model` also prompts for key inline. Empty input gives clear "skipped" feedback
- **bash tool: file writing forbidden**: models must use write/edit/insert_after/apply_patch instead of `echo`/`sed`/`printf > file`. Fixes GBK encoding corruption on Chinese Windows (cmd.exe writes redirected files in ANSI code page, not UTF-8). `PYTHONIOENCODING=utf-8` set for
Python subprocesses on Windows

### 0.7.7 (2026-07)
- **Code review fixes (4 critical bugs)**:
  - `gitSync` anchor never set after full `codeSync` fallback → fast path was dead in production; now `codeSync`/`docSync` write the anchor on success
  - `gitSync` skipped deleted files → stale chunks remained in index forever; `--diff-filter` now includes `D`, and `ENOENT` is distinguished from other errors (failed files don't advance the anchor)
  - Completion guard was a one-shot latch → after firing once, further mutations could finish unverified; now re-armed with a pushback counter (max 2 pushes, 3rd passes through)
  - Verify-failure exhaustion returned raw model text without honesty framing → now injects a system reminder forcing the model to state what's still failing, what was tried, and that the work is unfinished
- **Input queue during processing**: messages typed while the agent is processing are queued and auto-executed when processing ends. Queue preview shown as a single line above the input box (no collision with subagent panel). `Ctrl+D` deletes the last queued item. `/cancel` and
`/exit` bypass the queue

### 0.7.6 (2026-07)
- **SYSTEM_PROMPT split into core + discipline**: core rules (shared by all agents) separated from coding/testing/debugging discipline (main agent + coder), so explore/plan subagents no longer burn attention on irrelevant coding clauses — single source of truth, one rule changed in one file
- **git-driven incremental indexing**: new `gitSync` uses `git diff` at startup to find files changed since the last index and rebuilds only their FTS5 chunks. Non-git repos / first run / large changesets (>200 files) automatically fall back to full scans. `codeSync` + `docSync` startup parallelized
- **Embeddings backfilled right after reindexFile**: incremental indexing after each agent write/edit no longer leaves vector NULLs — `ensureEmbeddings` runs immediately, so freshly changed files are semantically searchable at once
- **Project-instruction injection hardening**: AGENTS.md content wrapped with `escapeXml` + `<untrusted_project_instructions>`, closing the prompt-injection hole from malicious project instructions
- **Compaction threshold**: triggers at 60% of model context window, reserving 40% headroom for injected context
- **readSSE tool_calls name dedup**: some APIs (GLM occasionally) resend the full name instead of deltas in the stream, and `+=` produced `readread`. Now only the first non-empty value is taken
- **Edge-case thinking across all prompt layers**: plan/explore/coder/main overlays each gained an edge-case recognition rule (open-ended, no scenario enumeration)
- **Testing discipline refined**: full-test trigger changed from "touched core infrastructure files" to "changed core infrastructure behavior" — adding a helper to memory.mjs no longer triggers the full suite

### 0.7.5 (2026-07)
- **Compound prompt instructions split**: 8 compound sentences across SYSTEM_PROMPT / main-overlay / coder-overlay split into independent bullets (one attention node per instruction), improving instruction-following on DeepSeek/GLM/Qwen — fallback clauses like "add tests after
changing code" no longer get skipped
- **Testing discipline strengthened**: SYSTEM_PROMPT Testing discipline gained an independent hard rule (changing behavior/adding code requires tests); main-overlay self-review checklist gained "do existing tests cover the change"; coder-overlay final checklist gained a test item
- **Plan mode workflow**: main-overlay's plan mode instruction split from one compound sentence into a 3-step numbered flow

### 0.7.4 (2026-07)
- **verify tiered self-check**: default quick mode (syntax-check changed files + git diff + self-review checklist, milliseconds); `full=true` also runs the full npm test suite — no more waiting ten-plus seconds per line changed; quick satisfies the completion guard, use full when
wrapping up or touching core infrastructure
- **Prompt discipline strengthened**: SYSTEM_PROMPT gained Testing discipline (when to run which tier) and Debugging strategy (diagnose before treating, one change at a time); coder/plan/main overlays gained self-review checklists (simplest solution, match project patterns, don't
touch unrelated files)
- **Fix**: quick mode marked verification passed even when syntax checks failed, gutting the completion guard

### 0.7.3 (2026-07)
- **Image paste**: new `read_image` tool — paste images/videos from the clipboard, multimodal models directly understand screenshots, UI mockups, architecture diagrams (Win: `Alt+V` / Mac/Linux: `Ctrl+V`)
- **TUI paste hint**: with a multimodal model, the input box corner shows the OS-appropriate paste shortcut; hidden for text-only models

### 0.7.2 (2026-07)
- **TPM/RPM proactive rate gate**: with `tpm`/`rpm` budgets configured on a provider, requests are booked against a local sliding window (60s, input+output) before sending — over budget means sleeping until the window frees up instead of gambling on 429s; covers the main loop /
compaction summaries / subagents / truncation resume. Status bar shows `TPM throttle wait ~Ns`; the gate is off for unconfigured providers
- **429-specific backoff**: respects the `Retry-After` header, otherwise backs off 15s/30s/60s (60s window — sub-second backoff is pointless); quota/balance errors (`exceeded_current_quota_error`) are distinguished from rate limits and no longer retried uselessly
- **Dependency injection as compact summary**: `buildSummary` (directory-level dependencies + hub files + entry points, naturally ~1-2k chars) replaces the full-outline injection; detailed import/export available on demand via `repo_outline`
- **TUI menus**: `/model` `/config` `/provider` `/think` `/mcp` `/goal` `/session` `/restore` unified into picker menus
- **Session robustness**: corrupted files or disk errors during archive/switch no longer crash — silently abandoned

### 0.7.1 (2026-07)
- **Context explosion fix (urgent)**: the startup dependency-outline injection is no longer unbounded — a multi-repo parent directory (thousands of indexed files) produced a 1.4M-char ≈ 350K-token outline, re-injected every turn, blowing up context within a few turns and tripping
TPM limits. Now truncated to 6000 chars (with a pointer to `repo_outline` for focused queries) and injected only once per session
- **Compaction escape hatch**: when history was too short (≤13 messages) to slice a middle section, compaction never happened — one giant message (huge paste/oversized injection) could deadlock. Now a deterministic slimming path: oversized user/tool bodies are truncated to stubs,
reasoning_content and tool_calls pairing untouched
- **docSync ReferenceError fix**: undeclared `failed`/`errors` made every doc index sync throw (two tests red)
- **apply_patch tool**: unified-diff multi-file atomic patching (any failed hunk → nothing written), permission preview shows the diff directly
- **checkpoint tool**: `list`/`create`/`rewind` snapshot abilities exposed to the model (previously only wired to TUI auto-snapshots + /rewind, so the model couldn't save itself); the bash destructive-git guard upgraded to per-segment detection (chained forms like
`&&`/`;`/`|`/command substitution no longer slip through)
- **bash process-tree kill**: timeout/interrupt kills the whole tree (POSIX process groups / Windows taskkill /T) — no orphaned grandchildren
- **Subagent display contract**: only content/thinking tokens relay to the TUI scrolling area; internal tool calls no longer flood the screen
- **Path safety**: `resolveInCwd` prevents symlink escapes (realpath double-check); edit rejects empty old_string; single-file incremental indexing skips hidden directories and node_modules
- **Misc**: SQLite WAL + busy_timeout, single-transaction schema migrations, semantic version comparison for upgrades, MCP cmd.exe quote-doubling escape, gitmem skips commits when nothing changed

### 0.7.0 (2026-07)
- **Deep model protocol adaptation**: reasoning_content echo differentiated per model (`reasoningEcho` spec field) — DeepSeek/Kimi must echo, GLM must not; reasoning_effort enum validation (`reasoningEffortEnum`); temperature range clamping (`tempRange`)
- **Qwen/MiniMax spec completion**: reasoning_effort enums (Qwen 3.8-max-preview), temperature ranges (Qwen [0,2), MiniMax [0,2]), MiniMax M3 thinking mode
- **grep context lines**: `before`/`after` params (grep -B/-A equivalents), matches marked with `:`, context with `-`, adjacent ranges in the same file merged and deduped
- **System prompt boundary rule**: never modify files outside the working directory; never use bash to bypass the read/write/edit directory confinement
- **question tool input box title**: fixed to ` Question `, question text goes to the conversation area (no longer crammed into the box title)

### 0.5.0 (2026-07)
- **Codebase understanding**: `repo_outline` (dependency outline, auto-injected at startup), `code_search` (FTS5 + vectors + JSDoc), `doc_search` (chunked by ## headings), auto-incremental indexing on file writes
- **Model adaptation**: 5 built-in presets (DeepSeek/Kimi/GLM/Qwen/MiniMax), truncation resume, thinking-mode APIs auto-matched
- Session 5-slot archiving, `/session` switching, tool results shown after restore
- Subagent streaming output visible, final reports in the conversation area
- File tools confined to the working directory, permission preview above the input box
- write/edit auto-attach git diffs, edit error messages with better hints
- task auto-filters completed items, proactive reminder when all done
- Prompt guidance: "check official docs → save discrepancies to project memory"

### 0.4.0
- Permission approval shows content previews (write content, edit diff, bash command)
- Todo panel progress visualization, status bar token usage and context utilization
- Two-layer project instructions merge (global + project AGENTS.md)

### 0.3.0
- MCP client (JSON-RPC + stdio, zero-dependency)
- Skills system (`.thincoder/skills/*.md`)
- Plan/Goal/Question tools
- Prompts externalized to `.md` files, subagent role overlays
- Strict task discipline (keep ONE in_progress), completion guard (file changes blocked without verify)
- DeepSeek thinking echo, system prompt prefix caching
- checkpoint snapshots + `/rewind` rollback

### 0.2.0
- multi-provider configuration (switch between endpoints)
- Initial setup wizard (arrow-key model picker, key entry)
- `/think` thinking mode toggle and reasoning effort
- `/model` model picker
- bash streaming output passthrough

### 0.1.0
- Agent main loop, 14 builtin tools, zero-dependency TUI
- Three-layer memory (personal/project/team), FTS5 retrieval
- Session persistence, context compaction, streaming SSE

## License

MIT
