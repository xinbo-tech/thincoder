/**
 * agent/turn-domain-text.mjs — 回合域文本与工程模式提醒一族（文本单源）。
 *
 * 2026-11-19 拆档（`docs/batches/2026-11-19-engineering-task-consult.md` §2）：本族自
 * `agent/helpers.mjs` 整体迁出——helpers.mjs 越过 CODE-TIER §2 的设计时线。处置沿用 2026-09-05
 * 同族先例：原档再出口，导入面零改（`agent/helpers.mjs` → `agent.mjs` → eng.mjs / cmd-eng.mjs /
 * 测试，八处消费者一个 import 都不动）。
 *
 * 机制单源 = `docs/core/design/AGENT-LOOP-ASYNC-POOL.md` §8.6「自动回合域文本」：域文本承载这一轮的
 * 输入（为什么开始、接着做什么），一族一版、两档共取——档位只决定审批如何呈递，不决定这一轮能
 * 做什么，也不进文本选择。工程模式与普通模式、手动档与 AUTO 档取到的都是同一篇。
 */
import { pushInject, setInject } from "../context.mjs"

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

/** Auto-turn digest domain — the finished reports are this turn's input. One version for both
 *  approval tiers: tiny / normal / engineering and manual / AUTO read the same text.
 *  Mechanism = AGENT-LOOP-ASYNC-POOL.md §8.6; injected at the run start of an auto-turn run. */
export const AUTO_TURN_DIGEST_DOMAIN =
  "[System reminder: auto-turn — background async subagents finished while there was no user message, so their reports are this turn's input (shown in the finished-report reminders above). This turn is an ordinary agent loop: read each finished report, ack it per the digest-account line when one is present, and then carry on with the in-flight work those reports interrupted.]"

/** Up-stream wake-turn domain (AGENT-LOOP-UPSTREAM.md §6.27.12.8): a running subagent sent
 *  an in-flight message and is waiting for the reply — the wake turn's trigger source differs from
 *  the digest turn's, so it says its own.
 *  Verbatim from the design doc (single line — no newlines). Content basis = the mechanism doc; landing = eng-coder. */
export const UPSTREAM_TURN_DOMAIN =
  "[System reminder: auto-turn — a running subagent sent you an in-flight message (shown below). No user message is waiting. Decide it now and reply with subagent action:'send' (id + message) — the child consumes the reply at its next turn boundary and keeps working on the unaffected parts; if the message needs no answer, say so in one line and move on. If finished subagent reports are also present above, digest them as usual in the same turn, then carry on with the work in flight.]"

/** Timer wake-turn domain (AGENT-LOOP-ASYNC-POOL.md §8.6「自动回合域文本」· §7「timer」): a pending
 *  timer expired while the session was idle and the end's latch opened this turn automatically —
 *  neither the digest domain (reports delivered) nor the up-stream domain
 *  (a subagent waiting for a reply) fits: the timer's own semantics is "act on what the
 *  timer was for". Verbatim from the mechanism doc (single line — no newlines).
 *  Content basis = the mechanism doc; landing = eng-coder. */
export const TIMER_TURN_DOMAIN =
  "[System reminder: auto-turn — a timer you set earlier has expired (reminder above). No user message is waiting. Act on what the timer was for now: pull the data or run the check rather than continuing to reason in the abstract. Wrap up as soon as the action is done or blocked.]"

/** Digest-accounting requirement line (AGENT-LOOP-ASYNC-POOL.md §8.2 · batch digest-accounting ·
 *  2026-10-05)：消化轮账目要求——两档同发（手动 / AUTO），域文本一族一版；域文本说「这一轮为什么
 *  开始、接着做什么」，要求行说「怎么签收」⇒ 要求行独立常量承载（两件事，不互相包含）。两个占位 = 未销账 id 清单 `<ids>` ∥ 未签收上限 `<limit>`
 *  （动态代换 = digest-account.mjs `digestAccountRequirement`；上限数的一处真身 = 该档 `DA_MISS_LIMIT`——
 *  本档反向 import 它成环）；注入面 = transient（机器线独有）。Verbatim from the mechanism doc
 *  (single line — no newlines). Content basis = the mechanism doc; landing = eng-coder. */
export const DIGEST_ACCOUNT_DOMAIN =
  "[System reminder: digest accounting — for each report listed below as still open, emit exactly one line: \"[digest-ack #<id>] digested — <key points>\" (handled) or \"[digest-ack #<id>] deferred — <reason>\" (not handled). Only \"digested\" closes the account. \"deferred\" leaves it open: the report is delivered again in the next system turn, and each digest round that still leaves it unhandled counts toward escalation — after <limit> such rounds it is escalated with a visible reminder and one final delivery. Still open: <ids>. Do not omit any.]"

/** 域文本那一格的存活期，判据一（`docs/core/design/AGENT-LOOP-ASYNC-POOL.md` §8.6「回合头的判据一」）：
 *  这一格只活一个请求——从第二个请求起（`turn ≥ 1`）一律清 `turn-domain`，三族同判。投递物进 B 段、
 *  第一个请求之后就离场，域文本进 A 段格、每个请求都在场；不清就成了「指着上方那份已经不在了的东西说话」。
 *  **只清不写**：run 起点写的是核基座或端域文本，端 overlay 另住 `run-overlay` 格（`AGENT-LOOP-ASYNC-POOL.md`
 *  §8.6「两格：域文本与端 overlay」）——本条只写 `turn-domain`，两条写入路径因此不重叠。
 *  @param {object} agent 主 agent（A 段 `_inject` 载体）
 *  @param {number} turn 本回合在 run 内的序号（必填，无缺省；非数 ⇒ 抛——缺它会静默不清）
 */
export function clearTurnDomainIfEmpty(agent, turn) {
  if (typeof turn !== "number") {
    throw new Error("clearTurnDomainIfEmpty: turn（本回合在 run 内的序号）必填且必为数——缺它这一格就静默不清，第一个请求之后模型仍在读指向上方投递物的域文本")
  }
  if (turn < 1) return
  setInject(agent, "turn-domain", null)
}

/** 域文本那一格的存活期，判据二（`docs/core/design/AGENT-LOOP-ASYNC-POOL.md` §8.6「回合头的判据二」，
 *  上行一侧的事实住 `docs/core/design/AGENT-LOOP-UPSTREAM.md` §5.1）：域文本只对 drain 投到的那一个
 *  回合成立——投到（`delivered > 0`）⇒ 一格不动；未投到（`delivered === 0`）⇒ 清 `turn-domain` 格。
 *  只有上行族有 drain，消化与 timer 两族不经过本条，也不给它们伪造一个件数。
 *  **本条不判 `turn`**：调用点在回合头，`turn ≥ 1` 时判据一已先把这一格清成 `null`，再判一次写的是同一个值——
 *  两条判据因此不各立一份 turn 口径（缺省一个入参就是替调用方决定它判什么）。
 *  **只清不写**：同判据一，两条写入路径不重叠——只写 `turn-domain`，端 overlay 那一格不在本条射程内。
 *  @param {object} agent 主 agent（A 段 `_inject` 载体）
 *  @param {number} delivered 本回合 `drainChildUpstream` 的消费条数（必填，无缺省；非数 ⇒ 抛）
 */
export function clearUpstreamDomainIfEmpty(agent, delivered) {
  if (typeof delivered !== "number") {
    throw new Error("clearUpstreamDomainIfEmpty: delivered（本回合 drain 的消费条数）必填且必为数——缺它会静默不清，指空位的旧文本就在请求里留下")
  }
  if (delivered !== 0) return
  setInject(agent, "turn-domain", null)
}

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
