aliases: 远程, 网络设备, 登录
A session survives across tool calls. Password hosts get a credential window, or reuse a saved credential silently — the value never appears in tool args or results.

**Route to ssh instead of bash:**
- a one-shot non-interactive command over ssh on a key / ssh-agent host → `bash` with `ssh host <command>` (cheaper, no session); a password host takes the session's long wait instead
- an interactive shell that must survive several calls (network device CLI, interactive prompts) → ssh
- one file to or from a host you already have a session on → `put` / `get` (they reuse the session's host and credential chain, which `bash scp` cannot reach)
- a whole directory tree, a resumable transfer or a progress bar → not this tool (single file only)
- port forwarding (`ssh -L` / `-R`) → `bash`

**Long waits:**
- Two triggers: the wait is expected to run past 30 seconds, or two consecutive reads of the same observation show no change.
  Either one means change shape — never send the next identical read of that observation.
- Key or ssh-agent host (a connect that showed no credential window and reused no saved credential): run the wait as a `bash` background task (`async`).
  It returns an ack at once and opens a round with the result when the process exits.
- Password host (a connect that showed the credential window, or one that reused a saved credential): keep the session and wait once — `send` with a large enough `timeoutMs`.
  `timeoutMs` bounds that wait, so give the remote command a hard bound of its own that makes it return.
- Never run `bash ssh` against a password host: that shell has no terminal, the password prompt has nowhere to answer, and the process hangs.
- The auth face is known only after the first connect: reach an untouched host with the session `connect`, then split by auth face from its next wait on.

**Session reuse:**
- `list` before `connect`: reuse the live session for that host through its `ssh#N`, and `connect` only when `list` shows no session for the host.
- Never keep a second session on a host that already has one.
- `close` when the task ends; do not leave it to the idle sweep.
- When the session id is lost, take it back from `list` instead of reconnecting.
- A `connect` refused because the pool is full names every live session: `close` one of those and continue.
  A retry meets the same refusal and frees nothing.
- When a long wait outlives the round, end the round with user-facing text that says what you are waiting for and what wakes you.
  A long wait is no exception to that close.
- A subagent has neither this tool nor the background channel: hand the long wait up to the parent instead of polling in its own layer.

Parameters:
- action (required): connect | send | read | secret_input | close | list | credentials | forget | put | get
- host: connect / forget — target host (IP or name)
- user: connect — login user (optional: your local ssh config decides, else the user recorded for this host locally)
- port: connect / forget — TCP port (optional, default 22)
- label: connect — short human label for this session (optional); secret_input — label for the value being sent
- promptPattern: connect — regex marking the shell prompt as ready (optional). Give it when the device's prompt does not look like a shell prompt, or every command waits out the full timeout. Left out, a line ending in `#` `>` `$` `%` counts as the prompt.
- identityFile: connect — private-key path to offer as `-i` (`~` expands); remembered for this host and reused when omitted (optional)
- id: send / read / secret_input / close / put / get — session id from connect (`ssh#N`)
- data: send — text to type into the session (a trailing newline is passed as-is; otherwise Enter is sent as `\r`)
- settle: send — wait for the ready verdict before returning (default true); false returns right after the bytes are written
- timeoutMs: send / read — wait budget override (default 60000; the wait ends as soon as the device waits for input — a prompt, `--More--`, a y/n or password prompt); put / get — transfer budget override (default 600000; on expiry the process tree is killed)
- maxChars: read — return-window override (default 8000): head 60% + a note + tail 40%, and the omitted middle stays in the session for the next read
- localPath: put / get — local file path (`~` expands; a file, never a directory)
- remotePath: put / get — path of that file on the session host (e.g. `/flash/img.bin`)
- overwrite: get — replace an existing local file (default false: an existing target is refused, never overwritten silently). put follows scp's own semantics: a same-named remote file is replaced
- protocol: put / get — `scp` (classic SCP protocol, the default, what network devices speak) | `sftp` (for hosts that only offer that). No automatic fallback between them
- ledger: the in-flight ledger row this call serves — `"#N"` or `"N"`. `ledger` is needed on `get` only — `get` writes into the project, `put` writes the remote host.

Output:
- connect / send / read / secret_input / close / list / put / get start with the session status line: `[ssh (ssh#3) 10.0.0.5 — ready · idle 3s]`
- connect returns the first screen; send returns the round's output plus the ready verdict (answer prompt such as `--More--` | prompt matched | timeout); read returns what arrived since the last read
- put / get return the status line, then exactly one more line — `put <localPath> → <remotePath> · N bytes · exit 0` (mirrored for get). The file's content never enters context: the bytes travel over the disk only, never through a result, a log or a message. On failure you get an `Error:` line plus the tail of scp's stderr — its last 600 characters, absent when stderr is empty, and escaped for markup after the cut, so the tail you read can run past 600 characters. The exit code is named only when the failure matches no known class — an auth failure or another recognised class reports that class's message instead.

Notes:
- Key-first: keys, your ssh config and ssh-agent are always tried before any saved credential, so a connect succeeds without a window when a key works. To make a password host prompt-free, install a key once: `ssh-keygen -t ed25519` (if you have none), then `ssh-copy-id user@host`, then reconnect.
- Credential discipline: the password is asked for in a window and reaches ssh only through its child-process environment — never echoed in a result, never stored in plaintext. Any captured output containing that value (or a value given to secret_input) is scrubbed from the returned text and the session log.
- Saving a credential is opt-in and belongs to `connect`: the window carries a `save` checkbox (off by default). When checked and authentication succeeds, the password is stored encrypted under your OS user account in a per-user file outside the repository and reused silently — the next connect skips the window, and only after key authentication fails. Another process running as the same logged-in user could decrypt it. Saving is Windows-only for now; elsewhere the checkbox does not appear.
- Fail-soft: an unreadable or undecryptable entry, a damaged store or a missing backend falls back to the credential window (the connection is not broken, and undecryptable entries are kept). If the server rejects a saved credential it is deleted and the window is shown. A failed save never affects the connection.
- secret_input is for device prompts (enable password, sudo, key passphrases): it opens the same kind of window, writes the value plus Enter, and returns only the output — the value is never shown.
- Sessions: at most 4 live at once (a connect beyond the cap is refused — close one first). A session idle for 600s with no send/read closes automatically. `close` ends it. Ctrl+I (interrupt) does not kill sessions; a user Stop does.
- Output is a cleaned text stream: terminal escape sequences and CRLF noise are stripped. Each return is a window (8000 chars: head + a note + tail); the omitted middle stays in the session, so another read collects it and a large configuration comes back in full.
- Not for full-screen terminal UIs (vim/top/screen): output is read as a text stream — paged output such as `--More--` is shown as-is, not driven for you.
- Transfers are binary safe and single-file: no recursive directory sync, no resume, no progress bar, and the parameters take files only (a directory is not a valid `localPath` / `remotePath`).
- `get` never overwrites silently and never creates directories: an existing local file is refused unless you pass `overwrite:true`, and the local parent directory must already exist.
- `put` on a password host runs the same credential decision as connect: keys first, then the saved credential (no window), then the credential window. That window asks for user / password only and carries no save checkbox; a session built by typing a password without saving keeps no password, so the next transfer asks again.
- A transfer killed at `timeoutMs`: a `get` removes the partial local file only when that transfer wrote it (an existing file scp never touched is kept, and the receipt says so); after a `put` the remote host may keep a partial file — resend the whole file with `overwrite:true`, or delete it on the host.
- Ready means the device waits for you, not that output stopped: a prompt or an answer prompt (`--More--`, y/n, password) ends the wait, and a slow operation that goes quiet keeps waiting instead of returning half its output.
- Host keys follow your local ssh config — the tool never rewrites known_hosts. A changed or untrusted key stops the connect with a readable error before any credential is asked for.
- read / list / credentials are read-only (no approval prompt); connect / send / secret_input / close / forget / put / get pass the approval gate like any side-effecting tool, and secret_input shows a masked placeholder — the value itself is never in the approval text. A transfer's approval text names both ends (`localPath` → `remotePath`), never the file's content.
- credentials lists saved entries (host / user / saved / last used — never a value); forget deletes the entry for a host (and optional port) and is idempotent — the next connect asks in the window again.

Availability: where the end has no UI to collect a credential (headless / ACP), connecting to a password host fails with a readable error — use keys or an ssh-agent there.