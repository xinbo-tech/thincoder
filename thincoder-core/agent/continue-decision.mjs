/**
 * continue-decision.mjs — 续跑判定（核单源 · #677 · I10）。
 * 同形重复族 #127 ④（续跑循环双写——CLI `thincoder-cli/src/tui/agent-turn.mjs` ∥ VSC
 * `thincoder-vscode/src/extension/panel-turn-loop.mjs`）收口：端壳循环只接线本函数，
 * 零第二分支；判定口径改一处 ⇒ 两端同轮生效（原双改纪律退役）。
 * 三格判定（口径 = `docs/core/design/TURN-CAP-CONTINUE.md` §2 ∥ §6 D-TC20）：
 *   ① ContinueError（撞帽）——`autoApprove` 真（AUTO 档：用户已授权无人值守继续）⇒ "resume"，
 *      续期不再询问；假（手动档）⇒ "ask"（问「Continue?」，与用户回合问出同一句话）。
 *      轮次类型不进这一支，此刻有没有人可问也不进——判据轴是批准档。
 *   ② 中止（AbortError ∥ reason 在场）——带注入消息的 interrupt（Ctrl+I）⇒ "resume"；其余 ⇒ "stop"。
 *   ③ 其余错误 ⇒ "error"；无错误（正常完成）⇒ "done"。
 * `reason` = 调用方解析后的中止 reason（两端同式 = 回合 controller `signal.reason` 单源——#677 修正轮对齐；
 * 核不臆测宿主 signal 源）。
 * `autoApprove` = 必填布尔（本端批准档）：缺参 ∥ 非布尔在边界拒收并点名参数——缺省 false 会让
 * 无人值守回合静默停在无人可见的询问上。它是主 agent 回合的判定点；异步子执行体的续跑走父侧
 * 检查点，同步子执行体撞帽由用户卡裁定，都不经本函数（`docs/core/design/TURN-CAP-CONTINUE.md` §2）。
 */
import { ContinueError } from "./helpers.mjs"

/** @returns {"done"|"resume"|"ask"|"stop"|"error"} */
export function continueDecision(error, { autoApprove, reason = null } = {}) {
  if (typeof autoApprove !== "boolean") {
    throw new Error("continueDecision: autoApprove is required and must be a boolean — pass this end's approval tier (the caller's `autoApprove`); an absent default would park an unattended turn on a question nobody sees")
  }
  if (error == null) return "done"
  if (error instanceof ContinueError) return autoApprove ? "resume" : "ask"
  if (error.name === "AbortError" || reason != null) {
    return reason?.interrupt && reason?.message ? "resume" : "stop"
  }
  return "error"
}