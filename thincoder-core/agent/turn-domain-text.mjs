/**
 * agent/turn-domain-text.mjs — 回合域文本与工程模式提醒一族（文本单源）。
 *
 * 2026-11-19 拆档（`docs/batches/2026-11-19-engineering-task-consult.md` §2）：本族自
 * `agent/helpers.mjs` 整体迁出——helpers.mjs 越过 CODE-TIER §2 的设计时线。处置沿用 2026-09-05
 * 同族先例：原档再出口，导入面零改（`agent/helpers.mjs` → `agent.mjs` → eng.mjs / cmd-eng.mjs /
 * 测试，八处消费者一个 import 都不动）。
 *
 * 机制单源 = `docs/core/design/AGENT-LOOP-ASYNC-POOL.md` §8.6「自动回合域文本」：域文本按批准档
 * （手动 ∥ AUTO）分版，不按工作模式分版——工程模式与普通模式的 digest 文本逐字相同。
 */
import { pushInject } from "../context.mjs"

/** Engineering mode reminder — shared with eng.mjs tool. */
export const ENG_ON_REMINDER =
  "[System reminder: engineering mode is ON (session-scoped) — design-before-code enforced. " +
  "Workflow: Requirements doc → Design doc → advisor(type='design') → " +
  "user approval → eng-coder implementation. Code changes go through eng-coder " +
  "subagents only. Advisor calls are NOT per-turn-mandatory — call only at " +
  "flow nodes or when the user asks.]"

/** Engineering mode OFF reminder — shared with the eng tool and the injector. */
export const ENG_OFF_REMINDER =
  "[System reminder: engineering mode is now OFF — standard discipline applies. " +
  "Changes go through the normal workflow: you may edit files directly, advisor/verify " +
  "guards apply per config.]"

/** Manual-tier auto-turn digest domain — organize-only. Mode is not a versioning axis for this
 *  family: tiny / normal / engineering select the same text. Mechanism = AGENT-LOOP-ASYNC-POOL.md §8.6.
 *  Injected per manual auto-turn run — writes/execute/spawns/questions are also
 *  mechanically denied (no permission handler + spawn gate); this steers first. */
export const AUTO_TURN_DIGEST_DOMAIN =
  "[System reminder: auto-turn — background async subagents finished while there was no user message, and this turn runs automatically to digest their reports (the finished-report reminders above). No one is waiting for this reply, so organize only: 1) summarize each finished report's key points into this conversation for the user to read later; 2) update the task list with the task tool (allowed) to mark finished work done; 3) write decision points with a suggested next step as text — do not execute it. FORBIDDEN this turn (mechanically enforced): modifying files, bash/execute/verify, spawning subagents, asking questions — those need a real user message. End the turn once the summaries are written.]"

/** AUTO-tier auto-turn digest domain (approvals bypassed for the whole session): same scope as
 *  the manual-tier text, different ground for stopping. No permission handler runs in an AUTO
 *  session, so the manual tier's "mechanically enforced" would be a false statement here — the
 *  stop is this turn's purpose. Mechanism = AGENT-LOOP-ASYNC-POOL.md §8.6. Injected per AUTO-tier
 *  digest run; the up-stream and timer wake turns keep their own texts unchanged (no observed
 *  scene for AUTO there yet). */
export const AUTO_TURN_DIGEST_DOMAIN_AUTOAPPROVE =
  "[System reminder: auto-turn — background async subagents finished while there was no user message, and this turn runs automatically to digest their reports (the finished-report reminders above). No one is waiting for this reply, so organize only: 1) summarize each finished report's key points into this conversation for the user to read later; 2) update the task list with the task tool (allowed) to mark finished work done; 3) write decision points with a suggested next step as text — do not execute it. Approvals are bypassed in this session, so nothing below is mechanically blocked — the limit is this turn's purpose, not a permission: do not modify files, run bash/execute/verify, spawn subagents or ask questions here; those belong to a real user message. End the turn once the summaries are written.]"

/** Up-stream wake-turn domain (AGENT-LOOP-UPSTREAM.md §6.27.12.8): a running subagent sent
 *  an in-flight message and is waiting for the reply — the digest domain's "No one is waiting
 *  for this reply" is the opposite of the truth, so the wake turn gets its own text.
 *  Verbatim from the design doc (single line — no newlines). Content basis = the mechanism doc; landing = eng-coder. */
export const UPSTREAM_TURN_DOMAIN =
  "[System reminder: auto-turn — a running subagent sent you an in-flight message (shown below). No user message is waiting. Decide it now and reply with subagent action:'send' (id + message) — the child consumes the reply at its next turn boundary and keeps working on the unaffected parts; if the message needs no answer, say so in one line and move on. If finished subagent reports are also present above, summarize them as usual in the same turn. Do not start new work: FORBIDDEN this turn (mechanically enforced): modifying files, bash/execute/verify, spawning subagents, asking questions — those need a real user message. End the turn once the reply is sent.]"

/** Timer wake-turn domain (AGENT-LOOP-ASYNC-POOL.md §6.30.3 D-TW4): a pending timer
 *  expired while the session was idle and the end's latch opened this turn automatically —
 *  neither the digest domain ("no one is waiting", organize-only) nor the up-stream domain
 *  (a subagent waiting for a reply) fits: the timer's own semantics is "act on what the
 *  timer was for". Verbatim from the mechanism doc (single line — no newlines).
 *  Content basis = the mechanism doc; landing = eng-coder. */
export const TIMER_TURN_DOMAIN =
  "[System reminder: auto-turn — a timer you set earlier has expired (reminder above). No user message is waiting. Act on what the timer was for now: pull the data or run the check rather than continuing to reason in the abstract. Stay within the work that was in flight when the timer was set; do not open unrelated new work. Wrap up as soon as the action is done or blocked.]"

/** Digest-accounting requirement line (AGENT-LOOP-ASYNC-POOL.md §8.2 · batch digest-accounting ·
 *  2026-10-05)：消化轮账目要求——两档同发（手动 / AUTO）；manual 域文本只覆盖手动档 ⇒ 要求行
 *  独立常量承载，避免 AUTO 轮无要求。两个占位 = 未销账 id 清单 `<ids>` ∥ 未签收上限 `<limit>`
 *  （动态代换 = digest-account.mjs `digestAccountRequirement`；上限数的一处真身 = 该档 `DA_MISS_LIMIT`——
 *  本档反向 import 它成环）；注入面 = transient（机器线独有）。Verbatim from the mechanism doc
 *  (single line — no newlines). Content basis = the mechanism doc; landing = eng-coder. */
export const DIGEST_ACCOUNT_DOMAIN =
  "[System reminder: digest accounting — for each report listed below as still open, emit exactly one line: \"[digest-ack #<id>] digested — <key points>\" (handled) or \"[digest-ack #<id>] deferred — <reason>\" (not handled). Only \"digested\" closes the account. \"deferred\" leaves it open: the report is delivered again in the next system turn, and each digest round that still leaves it unhandled counts toward escalation — after <limit> such rounds it is escalated with a visible reminder and one final delivery. Still open: <ids>. Do not omit any.]"

/** Engineering-mode status injection — one reminder on EVERY transition (2026-08-25:
 *  OFF is announced too — the model must know the gates lifted; silence after /eng-off
 *  left it guessing. Covers TUI /eng, resume, and any path bypassing the eng tool.)
 *  翻转是事件不是状态（§1.1 注入三段）：归 B 段待发队，下一轮看到就够；`mode` 格只留 AUTO 行，
 *  模式本身每回合由 `env` 格带出，不因翻转提示离开 A 而丢。 */
export function injectEngineeringReminder(agent) {
  const eng = agent.config?.agent?.engineering ?? false
  if (eng !== agent._lastEngState) {
    pushInject(agent, { role: "user", content: eng ? ENG_ON_REMINDER : ENG_OFF_REMINDER, transient: true })
  }
  agent._lastEngState = eng
}
