# 批次记录：盘中交互澄清与多题表单提问卡（含自由输入）

- 日期：2026-11-27
- 性质：工具面、提示词面与三端/Server 交互卡升级（问题诊断源自 `xinbo-network` 实测轨迹 `6c286d231ad0-137`～`160`）

## 1. 背景与问题

在 `xinbo-network` 实测轨迹中，模型早在第 5 轮规划步（`143`）就明确识别出决定架构路线的三个用户业务约束（单证种类、月处理量、数据能否出内网），并在随后的 6 次规划步（`143/146/149/152/155/158`）反复重申需要向用户确认，但始终没有在盘中调用 `question` 工具，而是盲查互斥分支多跑了 10 轮才在长文末尾反问。

根因有三：
1. `prompts/planning-next-moves.md` 只含「仓内项目文档 + 仓外上网检索」双面查证，未纳入「关键业务分叉向用户澄清」；
2. `prompts/knowledge/tool-question.md` 偏置过严（优先硬猜继续跑），且旧契约禁止一次合并问多个独立短问题；
3. 需要把 2–3 个正交关键决策合并进一张多题表单卡一次答完，并且每道题都必须提供自定义自由输入通道（不强迫用户局限于预设选项）。

## 2. 改动方案

### 2.1 Core 工具与提示词
- `thincoder-core/tools/question.mjs`：向后兼容 `{ question, options? }` 单题形，新增 `{ questions: [{ question, options? }, ...] }` 多题表单形（1–4 题，每题 ≤100 字 / ≤4 选项）；单元素数组直落单题通道，2–4 题经第三参 `ctx.onQuestion(summary, [], { questions })` 透传（前两参保留编号摘要以兼容旧桩）；导出 `formatMultiQuestionAnswers`。
- `thincoder-core/agent/planning-step.mjs`：`runPlanningStep` 探测 `canAskUser`（活工具表含 `question` 且 `typeof callbacks?.onQuestion === "function"`），仅在交互会话向 `buildPlanningPromptMessage` 注入盘中提问能力提示（headless/ACP 静默不提）。
- `thincoder-core/prompts/planning-next-moves.md`：第 2 项升级为「三面查证（项目文档 + 上网检索 + 关键分叉问用户）」。
- `thincoder-core/tool-docs/question.md` 与 `thincoder-core/prompts/knowledge/tool-question.md`：说明单题与 `questions` 多题表单用法、每题自由输入保证，并校准盘中提问时机（互斥路线分叉且无安全默认值时趁早盘中问清，能自查的事不问、例行确认不弹窗）。

### 2.2 四端渲染与交互面
- **共享 GUI 核卡 `thincoder-render-core/cards/question.mjs`**：支持 `model.questions[]` 多题表单渲染（`.question-form` / `.question-item`），每题保留预设选项按钮（点击切换 `.selected`）+ 常驻 `.question-input` 自由文本输入（输入自动切换为自定义答案，Enter 跳转下一题或提交，保留 IME 组字门），提交按钮文案保持常量以维持 Desktop `mountCards` 签名稳定、避免重绘丢草稿，提交后格式化为统一 Q&A 字符串经既有 `questionResponse` (`answer: string | null`) 回传。
- **Desktop**：`agent-bridge.mjs` → `suspensions.mjs` → `renderer/questions.mjs` → `renderer/views/question.mjs` 透传 `questions`；`chat-cards.css` 补多题表单与选中态样式。
- **VS Code**：`panel-callbacks.mjs` → `webview/chat-messages.js` → `webview/question.js` 透传 `questions`；`webview/base.css` 补多题表单与选中态样式。
- **Server WebUI**：`core-run.mjs` → `public/views-me-chat-cards.mjs` 透传 `questions`；`public/style.css` 补多题表单与选中态样式。
- **CLI TUI**：`tool-events.mjs` 透传 `meta`；`interaction.mjs` 新增 `applyQuestionStep` 驱动多题分步提问（复用单题 `options/selected/answer/cursor` 与 `QUESTION_CUSTOM`「✍ Custom answer…」自由输入通道及剪贴板粘贴）；`key-modes.mjs` 支持逐步确认、选项态 `←`/`Backspace` 与自由文本 `Esc` 回退上一题、末题汇总格式化回传；`render-frame.mjs` 与 `status-line.mjs` 显示 `Question i/N` 进度与按键提示。

### 2.3 同步文档
- `docs/core/design/AGENT-LOOP.md`（§7.3）
- `docs/core/design/TOOLS.md`（新增 §7.3）
- `docs/render-core/design/RENDER-CORE.md`（`cards/question.mjs` 契约行）
- `docs/desktop/design/IPC.md`（`ev:question` 载荷行）
- `docs/vsc/design/WEBVIEW-PROTOCOL.md`（`question` 消息行）

## 3. 验证

- `node --test test/unit/question-form.test.mjs`（覆盖 core 工具校验、GUI 核卡单题/多题/自由输入/部分填写/签名稳定、CLI TUI 分步与自定义输入/回退、Desktop `suspensions`/`questions` 归约、`planning-step` 交互能力门控）
- `node --test test/unit/planning-next-move.test.mjs`
- `node --test test/unit/plan-mode.test.mjs`
- `node --test thincoder-desktop/test/dist-resource-face.test.mjs`
- `node scripts/prompt-refs-check.mjs`（基线 17 hits 不涨）
- `doc_check(mode: "gate")` 对全部修改设计档 + 本批档通过
