/**
 * turn-domains.mjs — 端侧回合域文本组合单点（批 2026-09-19-upstream-channel-availability ·
 * 设计权威 = `docs/core/design/AGENT-LOOP-UPSTREAM.md` §6.27.12.5 L / §6.27.12.12 ④；
 * 两入参形状 = `docs/core/design/AGENT-LOOP-ASYNC-POOL.md` §8.6）。
 *
 * 端侧域文本 = **核基座（转口逐字——端侧零自持基座副本）+ 端 overlay（端特有呈递纪律，
 * 端侧自持）**：digest 轮与 ask 唤醒轮共用本组合点——选择只换基座（轮型）；
 * 入参只有轮型旗标，不出基座串 ⇒ 调用方无从绕过核选择序（fail-closed）。
 * 模式不进本选择：域文本一族一版、两档共取（手动 ∥ AUTO 取同一篇）；档位只决定审批如何呈递，
 * 不决定这一轮能做什么——留一个模式或档位入参就是留一份不存在的差异。
 *
 * 返回两条，**不拼串**：`domainText` = 基座一篇，`overlayText` = 端 overlay 逐字。基座与 overlay
 * 寿命不同——基座说「这一轮为什么开始」，只对第一个请求成立；overlay 说「结果拿到之后怎么呈递」，
 * 整个 run 都成立——因此分居两格（`turn-domain` ∥ `run-overlay`，机制 =
 * `AGENT-LOOP-ASYNC-POOL.md` §8.6「两格：域文本与端 overlay」）。
 * 否决备选：① 把 overlay 拼进基座串（收尾括号内拼接 ∥ 括号外尾部追加）——两段只能同生同死，
 * 基座按请求清格时 overlay 跟着消失，而同一个请求里一处拼进基座、另一处再独立写一遍就成了两份；
 * ② 句内锚点插值（端侧须持基座句串锚点，而基座文本内容权在核侧——核侧改字面即静默失效）。
 *
 * 核单源守护：本档零核基座文本字面（基座只经 `./setup-reminders.mjs` 的 W15 转口表取）；
 * 端 overlay 住端侧 ⇒ 端特有述句不进核。W8 契约②：核 `agent/helpers.mjs` 与其再出口的
 * `agent/turn-domain-text.mjs` 已在端壳静态闭包内（经 setup-reminders 转口）⇒ 本档不引新核侧
 * 静态边，`node:sqlite` 仍不入端壳静态链。
 */
import { AUTO_TURN_DIGEST_DOMAIN, UPSTREAM_TURN_DOMAIN, TIMER_TURN_DOMAIN } from "./setup-reminders.mjs"

/** 端 overlay（端特有呈递纪律——逐字搬迁自端侧既有变体的端特有部分：advisor / consult /
 *  escalate 三族呈递规则；零新撰 / 零改写；源 as-of = 原 `thincoder-vscode/src/agent.mjs`
 *  变体的端特有段，逐字见 §6.27.12.12 ④ 块）。 */
export const VSC_TURN_OVERLAY =
  "(async advisor review reports: present the findings and suggested fixes verbatim — do not apply them; consultation reports: present each reply verbatim with your per-reply adoption judgment as text — do not apply anything; escalate reports: summarize the merged post-op work — further changes need a user message)"

/** 端侧域文本组合（唯一组合点）：基座按轮型选一篇——`upstreamTurn` 真 ⇒ 唤醒轮基座；
 *  `timerTurn` 真 ⇒ timer 轮基座〔§6.30.3 D-TW4〕；否则 digest 基座。`upstreamTurn` 优先不回归
 *  （ask 轮是「有人在等回复」，比 timer 轮更紧——与核选择序同源）。`overlayText` = 端 overlay 逐字，
 *  每轮都随两条一起返回：它是端自持的常量，不由轮型或模式取舍。
 *  两入参必填、由唯一调用点给出、不给缺省：缺省会静默落到 digest 基座，错处要到域文本内容
 *  不对时才显形。 */
export function composeTurnDomain(upstreamTurn, timerTurn) {
  const domainText = upstreamTurn
    ? UPSTREAM_TURN_DOMAIN
    : timerTurn
      ? TIMER_TURN_DOMAIN
      : AUTO_TURN_DIGEST_DOMAIN
  return { domainText, overlayText: VSC_TURN_OVERLAY }
}
