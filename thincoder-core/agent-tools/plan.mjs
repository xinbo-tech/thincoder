/**
 * plan tool: enter/exit plan mode with structured review approval and steady-state `plan` slot.
 * 描述面 = `tool-docs/plan.md`（DESC() 加载）。
 *
 * 设计要点：
 *  1. 稳态单槽（`agent._inject["plan"]`）替代旧的 2/5 轮周期 reminder 轰炸：开启时写入
 *     `PLAN_MODE_POLICY`（幂等，不每轮改写前缀、护住 KV Prefix Cache），关闭时置 `null`。
 *  2. `action="exit"` 须携带以 `# 标题` 开头的完整 Markdown `plan`，通过三端共用的 `ctx.onQuestion`
 *     审批通道呈交用户裁决；只有用户明确选择批准才退出 `planMode`，退回修订 / 取消 / 无 UI 均保持只读。
 *  3. 工具表在开关 `planMode` 时保持不变（由 `dispatch.mjs` 只读门禁 + `plan` 槽约束生效）。
 */
import { DESC } from "../tools/shared.mjs"
import { setInject } from "../context-push.mjs"

/** 审批通道的批准与继续规划选项字面（单源，供执行器与单测共用）。 */
export const PLAN_APPROVE_OPTION = "Approve & implement"
export const PLAN_REVISE_OPTION = "Keep planning (revise)"

/** 规划态稳态策略文案（单源写入 A 段 `plan` 格；回合头与压缩回注共用）。 */
export const PLAN_MODE_POLICY =
  "[System reminder: plan mode is ON (read-only). Stay in plan mode until the user approves your plan via plan(action='exit', plan=...) or manually turns plan mode off.\n" +
  "- Oral confirmation is NOT approval: a user's casual 'ok/yes' or answer to a clarifying question does not exit plan mode — fold it into the plan and submit via plan(action='exit', plan=...).\n" +
  "- Read-only verification (4 steps before finalizing): (1) break down every requirement and side condition; (2) inspect authoritative docs and in-repo precedents in parallel (read/grep/glob/repo_graph/step(readonly=true)/explore); (3) scan callers and sibling logic repo-wide so nothing is missed; (4) verify exclusions (what NOT to touch), edge cases/fallbacks, and targeted verification commands.\n" +
  "- Do not mutate files or pre-fill the task list during planning (the plan itself covers the steps; track execution with task only after approval).\n" +
  "- Decision-complete plan: submit a complete Markdown plan starting with a `# <Title>` heading covering goal & criteria, affected files (including docs to sync) & explicit exclusions, dependency-ordered concrete steps (cite real paths/symbols, never line numbers), edge cases/fallbacks/assumptions, and targeted verification commands.\n" +
  "- Single exit: call plan(action='exit', plan='<full markdown plan>') as your final review submission. Do not paste the final plan as plain text and ask 'should I proceed?'. If the user requests revisions, stay in plan mode, update the plan, and call plan(action='exit', plan=...) again.]"

/**
 * ENG-PLAN-EXCLUSION（FR31 ② · 设计 `docs/core/design/ENGINEERING-MODE-V2.md` §2.3 E7）：
 * 工程模式下 plan 面的**拒绝文案**——TUI `/plan`（`thincoder-cli/src/tui/cmd-plan.mjs`）与
 * ACP `session/set_mode` / `session/set_config_option`（`thincoder-cli/src/acp/handlers-session.mjs`）
 * 两面**共用一条**（D2 单源；VSC 面板面提示 = webview i18n 键 `toolbar.planDisabled`）。
 */
export const PLAN_ENGINEERING_REFUSED =
  "plan mode is disabled in engineering mode — engineering mode already runs design-before-code (design → review → approval → implementation)."

/** 兼容旧会话/待发队残留识别：清掉历史版本可能残留在 `_pendingInject` 的 plan reminder。 */
const isLegacyPlanInject = (m) =>
  typeof m?.content === "string" && (
    m.content.startsWith("[System reminder: plan mode is ON.") ||
    m.content.startsWith("[System reminder: plan mode still active") ||
    m.content.startsWith("[System reminder: plan mode is now OFF.")
  )

/**
 * 将 `agent.planMode` 同步到 A 段 `plan` 格（单写入方：`setInject(agent, "plan", ...)`）。
 * 开启 ⇒ 写入 `PLAN_MODE_POLICY`（幂等）；关闭 ⇒ `null` 清格。
 */
export function syncPlanSlot(agent) {
  if (!agent) return
  setInject(agent, "plan", agent.planMode === true ? PLAN_MODE_POLICY : null)
}

/**
 * ENG-PLAN-EXCLUSION（FR31 ③ / KD10——单点复用）：工程模式 ⇒ `planMode` 恒 false。
 * 清 `planMode` + 清 `plan` 槽 + 清旧计数与待发队任何残留 plan 提示语。
 * 五个挂点复用本函数：三翻转（核 `eng` 工具 / CLI `/eng` / VSC 面板开关）+ 两恢复 + 桌面旗标。
 * @param {object} agent — 会话 agent（就地改写）
 * @returns {boolean} 是否清掉了实况
 */
export function clearPlanMode(agent) {
  if (!agent) return false
  const queued = Array.isArray(agent._pendingInject) ? agent._pendingInject.filter(isLegacyPlanInject).length : 0
  const had = agent.planMode === true || queued > 0
  agent.planMode = false
  agent._planTurnsSinceReminder = 0
  agent._planTurnsSinceSparse = 0
  setInject(agent, "plan", null)
  if (Array.isArray(agent._pendingInject)) {
    agent._pendingInject = agent._pendingInject.filter((m) => !isLegacyPlanInject(m))
  }
  return had
}

/** 提取计划 Markdown 的首个 `# ` 标题（用于审批提问行的简短标题）。 */
function extractPlanTitle(markdown) {
  for (const line of markdown.split(/\r?\n/)) {
    const m = /^#\s+(.+?)\s*$/.exec(line.trim())
    if (m) return m[1].slice(0, 60)
  }
  return null
}

/** 判别作答是否属于用户取消/关闭提问卡（三端返回值归一：null / "" / "(user cancelled)"）。 */
function isDismissedAnswer(answer) {
  if (answer === null || answer === undefined) return true
  const trimmed = String(answer).trim()
  return trimmed === "" || trimmed === "(user cancelled)"
}

export const planTool = {
  name: "plan",
  description: DESC("plan"),
  parameters: {
    type: "object",
    properties: {
      action: { type: "string", enum: ["enter", "exit"], description: "Enter plan mode or submit the completed plan for approval to exit" },
      plan: { type: "string", description: "Required when action='exit': the complete Markdown plan starting with a `# Title` heading for user review" },
    },
    required: ["action"],
  },
  readonly: true,
  async execute(args, ctx) {
    const agent = ctx.agent
    if (args.action === "enter") {
      if (agent?.config?.agent?.engineering === true) {
        return `Error: ${PLAN_ENGINEERING_REFUSED}`
      }
      agent.planMode = true
      syncPlanSlot(agent)
      return "Plan mode activated (read-only). Explore the codebase with read-only tools, design a decision-complete plan, then call plan(action='exit', plan='# Title\\n...') to submit it for user approval."
    }

    if (args.action !== "exit") {
      return `Error: unknown action "${args.action}". Use "enter" or "exit".`
    }

    if (!agent?.planMode) {
      return "Plan mode is not currently active."
    }

    const planText = typeof args.plan === "string" ? args.plan.trim() : ""
    const title = extractPlanTitle(planText)
    if (!planText || !title) {
      return "Error: action='exit' requires a non-empty Markdown `plan` starting with a `# <Title>` heading. Plan mode remains active — provide the complete plan and call plan(action='exit', plan=...) again."
    }

    // 无交互审批 UI（headless / 自动化面）：安全失败，不擅自解除只读门禁。
    if (typeof ctx.onQuestion !== "function") {
      return "No interactive review UI is available to approve this plan — plan mode remains active. Present the plan in your reply and wait for the user to exit plan mode or approve before implementing."
    }

    // 先将完整计划正主流入运行中工具输出面，确保三端用户在点批准前可阅读全文。
    ctx.onOutput?.(planText)
    const prompt = `Approve plan "${title}" and start implementing?`
    const answer = await ctx.onQuestion(prompt, [PLAN_APPROVE_OPTION, PLAN_REVISE_OPTION])

    if (answer === PLAN_APPROVE_OPTION) {
      agent.planMode = false
      agent._lastApprovedPlan = planText
      syncPlanSlot(agent)
      return "Plan approved — plan mode exited. Carry out the approved plan starting now."
    }

    if (isDismissedAnswer(answer)) {
      return "Plan review dismissed by user — plan mode remains active. Stop and wait for the user's next message; do not implement yet."
    }

    const feedback = String(answer).trim()
    if (feedback === PLAN_REVISE_OPTION) {
      return "User chose to keep planning — plan mode remains active. Ask clarifying questions or revise the plan, then call plan(action='exit', plan=...) again."
    }

    return `User requested plan revisions (plan mode remains active): ${feedback}\nIncorporate this feedback, update the plan, and call plan(action='exit', plan=...) again.`
  },
}
