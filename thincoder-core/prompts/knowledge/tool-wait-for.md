aliases: 等待, 轮询, 等条件
Polls every interval_ms and returns as soon as the condition holds or timeout_ms passes.

**Use it only for states that cannot announce themselves**: a file appearing, a port opening, a background bash or browser task finishing. Nothing delivers those into the session, so a blocking wait is the only way to learn about them.

**Never wait for a subagent, a review report or a timer.** Those arrive on their own when the session is idle, so waiting costs the whole budget and learns nothing. Before calling it, ask: will this state announce itself to me anyway? If yes, end the turn.

Parameters:
- condition (required), one semantic expression:
  - `advisor settled` — an in-flight advisor review finished. Discouraged: the report is delivered automatically, so end the turn instead.
  - `subagent id:N done` — async subagent N (the id from the spawn ack) settled. Discouraged, same reason.
  - `consult done` — every consult_start session drained. Wait only when a synchronous caller cannot proceed without the verdict.
  - `bash id:N done` — background bash task N (id from the ack, `bash#N`) finished, or already left the pool.
  - `browser id:N done` — background browser task N (id from the ack, `browser#N`) settled, or already left the pool.
  - `file exists:path` — the file at path exists (relative to cwd).
  - `port open:N` — something is listening on 127.0.0.1 port N.
  - The agent-internal conditions (advisor / subagent / consult / bash) apply to ASYNC sessions only — a synchronous call already completed before it returned.
  - An unknown condition is an explicit error (`wait_for: unsupported condition "..."`), never a silent wait.
- interval_ms: poll interval (default 1000, floor 100 — polling never busy-spins).
- timeout_ms: overall ceiling (default 30000; config.json `agent.waitForTimeoutMs` overrides it; hard cap 600000 like execute).

Returns:
- `wait_for: condition satisfied after Nms (N checks): "<condition>"` — condition held.
- `wait_for: timed out after Nms waiting for "<condition>" ...` — ceiling passed, condition still false; it never burns beyond the ceiling.
- Interrupts (Ctrl+C / cancel) exit immediately; malformed conditions and unsupported syntax error out explicitly.