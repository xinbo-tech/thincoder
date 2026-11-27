# 批档：`step` 增加可读短标题并贯穿三端标题栏与活动块头

- 日期：2026-11-27
- 范围：
  - Core：`thincoder-core/agent-tools/step.mjs`、`agent/spawn-child.mjs`、`tool-args.mjs`、`prompts/knowledge/tool-step.md`
  - Render-Core：`thincoder-render-core/subblocks/relay.mjs`、`subblocks/state.mjs`、`subblocks/activity-view.mjs`、`flow/tool-card.mjs`、`flow/tool-card-restore.mjs`
  - CLI：`thincoder-cli/src/tui/subagent-blocks.mjs`、`subagent-panel.mjs`、`render-segments.mjs`、`tool-events.mjs`、`lifecycle-records.mjs`
  - Desktop & VS Code：`thincoder-desktop/renderer/subagent-reduce.mjs`、`renderer/page-read.mjs`、`thincoder-vscode/webview/activity.js`
  - Docs & Tests：`docs/core/design/STEP-FORK.md`、`docs/render-core/design/RENDER-CORE.md`、`test/unit/step-fork.test.mjs`

## 1. 问题

用户连续观察到多次 `step` 调用时，活动块头栏只显示 `[▶/✓ step-ro#1 · sync · ...]`（无任务说明），且 VS Code 工具卡与桌面历史恢复卡显示裸 JSON 前缀，看不出每一步正在干什么。

## 2. 方案

1. **工具参数面**：`stepTool` 与 `stepReadTool` 均新增 `title`（3–8 词人类可读短标题，`required: ["title", "goal"]`），并在 `executeStep` 中提供 `normalizeStepTitle(args?.title, goal)` 兜底（缺 `title` 时自动取 `goal` 首行截断），兼顾老调用与测试零破坏。
2. **中继元数据零新增前缀**：`emitRelayModel(emit, relayPrefix, model, title)` 在 `title` 非空时发射 `[model]<model>\x1e<title>`，空时保持原 `[model]<model>` 逐字节不变；三端与沙盒/ACP 既有的 `[model]` 识别与剥除逻辑零泄漏兼容。
3. **三端标题栏对齐**：
   - 活动块头（运行态 / 冻结态 / 历史恢复）：CLI（`subagent-panel.mjs` / `render-segments.mjs` / `lifecycle-records.mjs`）与 render-core（`relay.mjs` / `state.mjs` / `activity-view.mjs` + Desktop `subagent-reduce.mjs` + VSC `activity.js`）均在 `step#N` / `step-ro#N` 后紧接 ` · <title>`。
   - 工具卡头：Core `describeToolArgs("step", ...)` 优先取 `title`（回落 `goal`）；render-core `formatCardArgs` 与 Desktop `page-read.mjs` 将 `step` JSON 格式化为 `[ro] <title>`，同时保留悬停 `title` 与卡片正文中的完整 JSON；CLI 状态栏同步优先取 `title`。

## 3. 验收

- 单测：`test/unit/step-fork.test.mjs`、`test/unit/sync-subagent-upstream.test.mjs`、`test/unit/plan-mode.test.mjs`、`test/unit/prompt-and-cache-stability.test.mjs`
- Desktop 渲染测试：`thincoder-desktop/test/`
- 门禁：`doc_check(mode="gate")` + `node scripts/prompt-refs-check.mjs`（维持基线 17 不上升）。
