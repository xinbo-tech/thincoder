# 批档：动手前先想清下一步与三端「规划下一步」态（Planning next move）

- 日期：2026-11-27
- 范围：通用行为提示词（`thincoder-core/prompts/common.md`）+ 核词表（`thincoder-core/i18n.mjs`）+ 共享渲染核（`thincoder-render-core/flow/reasoning.mjs`）+ 三端显示面（VS Code Webview / Desktop Renderer / CLI TUI）与 WebUI 词表同步。

## 1. 目标与分工

用户希望 ThinCoder 在每次动手前先想清楚下一步，并具备类似「Planning next move」的可视态。本批按「行为层 + 呈现层」双层落地：

1. **行为层**：在 `thincoder-core/prompts/common.md`（`# 二、行为准则`）新增常驻节 `## 动手前先想清下一步`，要求在首轮动工与每次收到工具结果后先停一拍推演：核对结果与证伪换向、独立只读信息一次并发查齐、写盘前明确改点/影响面/验收命令（开启思考时落思考流，未开思考时在工具调用前用一两句点明意图）。
2. **呈现层（三端对齐）**：
   - **单源词键与格式化**：`thincoder-core/i18n.mjs` 新增 `status.planningNext`、`status.thoughtFor`、`status.plannedNextFor` 三键（同步 `thincoder-vscode/locales/{en,zh}.json`、`thincoder-server/public/i18n-{en,zh}-core.mjs`；Desktop 自动继承核字典投影）。`thincoder-render-core/flow/reasoning.mjs` 导出单源 `formatReasoningSecs`、`reasoningSummaryText`，`renderReasoning` 扩展接受 `{ phase?, durationMs? }` 并返回 `{ el, content, summary }`（默认 `open = true` 保持不变）。
   - **VS Code Webview**：`thincoder-vscode/webview/streaming.js`、`chat-messages.js`、`status-bar.js` 按当前回合是否已执行工具区分为首轮 `thinking` 与工具后 `planning`；推理结束后（`onToken` / `toolCall` / `onTurnBreak` / `finish`）即时定格摘要为「已思考 / 已规划下一步 · Ns」。
   - **Desktop Renderer**：`thincoder-desktop/renderer/events-blocks.mjs`、`events.mjs`、`views/chat-text.mjs`、`core.css` 从当前回合块列纯推导 `phase`（`hasPriorToolInTurn`）并记 `startedAt`，于 `onToken` / `onToolCall` / 回合终局 / `onError` 经 `settleReasoning` 写入 `durationMs`；视图经 `reasoningSummaryText(..., { ellipsis: false })` 渲染，终态挂 `data-settled="true"` 使 `.reasoning-summary::after` 省略号自动隐退。
   - **CLI TUI**：`thincoder-cli/src/tui/agent-turn.mjs`、`tool-events.mjs`、`render-conversation.mjs` 维护回合内 `_hadToolInTurn` / `_reasoningPhase` / `_reasoningStartedAt`，工具后推理将状态栏切为 `Planning next move…`、活折叠框头切为 `▶ planning next move · N lines`，并于 `onToken` / `onToolCall` / `flushStream` 即时收束为 `▶ planned next move · Ns · N lines` / `▶ thought · Ns · N lines`。

## 2. 同步更新的状态档

- `docs/core/design/PROMPT-COMMON.md` §2「现况清单」：补登 `8b | ## 动手前先想清下一步`，常驻节计数 24 → 25。
- `docs/render-core/design/RENDER-CORE.md` §2.2「会话流、工具卡与面板」：同步 `flow/reasoning.mjs` 新增导出与摘要定格契约。

## 3. 验收

- 新增单测：`test/unit/planning-next-move.test.mjs`（5/5 PASS）。
- 回归验证：
  - `test/unit/prompt-and-cache-stability.test.mjs` + `test/integration/tiny-mode.test.mjs`
  - `thincoder-vscode/test/2026-10-19-vsc-reasoning-expanded.test.mjs` + `2026-10-20-vsc-subagent-think-label.test.mjs` + `2026-10-21-vsc-stateword-flicker.test.mjs`
  - `cd thincoder-desktop && npm test`
  - `doc_check(mode="gate")` 与 `node scripts/prompt-refs-check.mjs`（维持基线 17 处不上升）。
