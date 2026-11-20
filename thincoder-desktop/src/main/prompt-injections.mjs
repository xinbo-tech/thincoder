/**
 * prompt-injections.mjs — 桌面端提示锚取值表（R4 · 桌面功能对位批 · 台账 #519）。
 *
 * 核单源（`@thincoder/core` `prompt-files.mjs`「锚替换原语」）持锚文法位（`{{inject:<name>}}`）；本表供值。
 * 注册 = **进程入口一次、任何装配之前**（`src/main/main.mjs`）—— 先例 = CLI `configurePromptInjections`
 * ∕ VSC `activate`；漏配 ⇒ 锚字面静默进模型工具描述（核缝「缺键 ⇒ 抛」只在已配置表上生效）。
 *
 * 2026-11-21：工具面只剩一个锚 `question-ui-face`——桌面**有流内问题卡**
 * （`renderer/views/question.mjs` + `question:respond` 作答通道）⇒ 类 VSC 语义 ⇒ VSC 表字面逐字
 * （`thincoder-vscode/src/prompt-injections.mjs`）。执行器声明行退役：身份与版本写进会话头块
 * （机制权威 = `docs/core/design/BASH-EXECUTOR-FACE.md` §1「规则与理由」∥ §2「接口契约」），
 * 桌面本就无 `terminal` 参数（`bash` = 核缺省隔离子进程），这里不再有端侧执行器内容。
 */

export const DESKTOP_PROMPT_INJECTIONS = {
  // question 面板可用性行（替换位——有流内问题卡；子代理 depth>0 工具表不含该工具）
  "question-ui-face": "- Availability: this tool renders in the chat panel (inline question card). Subagent children (depth>0) never get it — the depth>0 tool table excludes it; put the question in your reply text instead.",
}