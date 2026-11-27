# 批档：将 Planning next moves 升级为 Harness 独立规划步（A+B）

- 日期：2026-11-27
- 范围：`thincoder-core/prompts/planning-next-moves.md`、`thincoder-core/agent/planning-step.mjs`、`thincoder-core/agent/{turn-loop,post-turn,run-stages}.mjs`、`thincoder-core/{config-defaults,config,i18n}.mjs`、`thincoder-cli/src/tui/{agent-turn,tool-events,render-conversation}.mjs`、`thincoder-desktop/{src/main/agent-bridge,renderer/events-blocks}.mjs`、`thincoder-vscode/{src/extension/panel-callbacks.mjs,webview/chat-messages.js,webview/streaming.js,locales/en.json}`、`thincoder-server/public/i18n-en-core.mjs`、`docs/core/design/AGENT-LOOP.md`、`docs/render-core/design/RENDER-CORE.md`、`test/unit/planning-next-move.test.mjs`。

## 1. 动机

原实现仅根据回合内是否调过工具给原生 `reasoning_content` 换了「Planning next move」标题，没有独立思考约束，也容易把收尾答复前的思考误标为规划下一步。面对轻量推理模型（如 DeepSeek）思考容易潦草或陷入隧道视野的短板，需要由 Harness 在关键节点插入真正的独立规划步，把思考方向检查单掌握在 Harness 手中。

## 2. 设计与改动

1. **独立检查单提示词**：新增 `thincoder-core/prompts/planning-next-moves.md`，强制逐项作答：已证实事实 vs 假设、外部检索检查（优先 MCP 搜索）、仓内边界与风险、下一步 1–3 个具体动作。
2. **Harness 规划步引擎（`agent/planning-step.mjs`）**：
   - 新增 `agent.planningNextMoves` 配置块（默认开，支持 `onStart` / `intervalTurns` / `probeThreshold` / `errorThreshold` / `onCompaction` / `maxPerRun` / `minCooldownTurns`，以及可选独立 `model` 与 `reasoningEffort`）；
   - 覆盖 5 类高价值触发点：复杂任务开局（自动跳过问候与短确认）、压缩后重定锚、连续报错、连续纯诊断探针（`ssh` 剔除 `connect`/`put`/`get`/`disconnect`）、长循环每 8 轮防跑偏；
   - 默认复用当前 `provider` + 原 `systemPrompt` / `toolSchemas` + `toolChoice: "none"`，保持 KV 前缀缓存高命中并机械禁调工具；规划结论经 B 段 `pushInject` 喂给紧随其后的执行轮；非中止异常优雅降级。
3. **三端诚实呈现 + 复数文案**：英文统一改为 `Planning next moves` / `Planned next moves · Ns`；CLI / Desktop / VS Code 全部移除假的工具后启发式，改为仅在核显式传入 `onReasoning(chunk, { phase: "planning" })` 时渲染独立规划块，普通推理回归诚实的 `Thinking` / `Thought · Ns`，相位切换自动独立收束。

## 3. 验收

- 单测：`test/unit/planning-next-move.test.mjs`、`test/unit/web-search-nudge.test.mjs`
- 回归：Desktop 渲染测试 + session-head / compaction / advisor-guard 集成测试
- 门禁：`doc_check(mode="gate")` + `node scripts/prompt-refs-check.mjs`（基线 17 不上升）。
