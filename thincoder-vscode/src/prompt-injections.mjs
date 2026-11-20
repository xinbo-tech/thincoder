/**
 * prompt-injections.mjs — the VSC end's prompt-anchor value table.
 *
 * The core's single resolution face (`@thincoder/core/prompt-files.mjs`) owns the anchors
 * (`{{inject:<name>}}` in `thincoder-core/prompts/` + `thincoder-core/tool-docs/`); this end
 * supplies the values. The table is registered ONCE at the extension entry (`extension.mjs`
 * `activate()`, before any assembly) via `configurePromptInjections`.
 *
 * 2026-09-17 消端差：提示词面（persona / discipline / common）注入锚全消——端特有段
 * （收尾验收 / R14 池规则 / eng-coder Guidelines）通用化并入核内正文；导航注记删（正文自足）；
 * 文档地图路径统一写死 `docs/README.md`。
 * 2026-11-21：工具面只剩一个锚 `question-ui-face`。执行器声明行退役——身份与版本写进会话头块
 * （机制权威 = `docs/core/design/BASH-EXECUTOR-FACE.md` §1「规则与理由」∥ §2「接口契约」）。
 * VSC 独有的 `terminal` 参数语义不是执行器身份，跟着参数走：住
 * `thincoder-vscode/src/tools/shell.mjs` 的 `terminal` 参数 `description`。
 */

export const VSC_PROMPT_INJECTIONS = {
  // question 面板可用性行（替换位——核 `tool-docs/question.md` 的 Notes 段）
  "question-ui-face": "- Availability: this tool renders in the chat panel (inline question card). Subagent children (depth>0) never get it — the depth>0 tool table excludes it; put the question in your reply text instead.",
}