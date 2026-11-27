# 2026-11-27 · Planning next moves 双层融合（`plan_next` 结构化换档 + Harness 安全网联动）

## 1. 背景与目标

长会话中模型天然呈现「一串工具调用 → 一两行阶段小结 → 下一串工具调用」的自然换档节奏。单纯依赖外部固定轮数（`intervalTurns: 8`）强插规划步容易与模型自身换档节奏错位；而单靠纯自然语言提示词约束，轻量推理模型在长上下文后段容易敷衍跳过「事实 vs 假设 / 外部检索检查 / 下一步验证判据」。

本轮将 `Planning next moves` 升级为**双层融合**：
1. **常态主动换档层**：新增只读、可并行的结构化工具 `plan_next`，以必填 JSON Schema 约束模型在每个自然阶段切换点过一遍检查单，并直接融合进三端统一的 `Planning next moves` 块（不画冗余工具卡）；
2. **Harness 安全网联动层**：模型成功调用 `plan_next` 时自动复位 `planningState` 的 `turnsSincePlan` / `probeStreak` / `errorStreak` / `justCompacted` 且不消耗 `maxPerRun` 额度；仅当模型忘记自检或陷入盲探/连错/刚压缩时，现有 `toolChoice: "none"` 强制规划步才接管兜底。

## 2. 本轮改动

- 新增 `thincoder-core/agent-tools/plan-next.mjs` 与全英文描述档 `thincoder-core/tool-docs/plan_next.md`，在 `agent-tools.mjs` 导出并在 `family-tools.mjs` 的 `depth === 0` 段装配（子代理不装配；`tiny`/`normal` 工具数量与 schema 一致）。
- 更新 `thincoder-core/agent/dispatch.mjs` 与 `dispatch-run.mjs`：对声明 `uiPhase: "planning"` 的工具，在 Phase 1 按调用序直接调用 `emitUi` 写入 `callbacks.onReasoning(..., { phase: "planning" })` 并跳过冗余 `onToolCall` / `onToolResult` 卡片，确保同批并行调用时规划块稳定排在后续工具之前。
- 更新 `thincoder-core/agent/planning-step.mjs`、`turn-loop.mjs`、`config-defaults.mjs`：
  - `recordPlanningTurnOutcome` 识别成功的 `plan_next` 调用并联动复位防跑偏/盲探/连错/拐点计数且不消耗 `runsUsed`；
  - 基于 `D:\repos` 长会话真机实测调优 Harness 触发精度：① 长会话续跑（`hasHistory === true` 且输入 `继续`/`continue` 等）纳入 `onStart` 触发；② 新增 `onMilestone: true`（同步 `advisor` / `step` / 同步阻塞 `subagent` 返回结论后触发阶段结果复盘，异步启动 ack 不误触）；③ `intervalTurns` 默认由 `8` 降至 `5`。
- 更新 `thincoder-core/prompts/common.md`（`## 动手前先想清下一步`）：引导模型在自然阶段换档或换向时调用 `plan_next`。
- 同步打包资源档数口径：`thincoder-desktop/scripts/dist-resource-face.mjs` 与 `thincoder-vscode/scripts/check-vsix.mjs` 的 `tool-docs` 由 `71` 更新为 `72`。
- 同轮更新 `docs/core/design/AGENT-LOOP.md` §7.3、`docs/core/design/TOOLS.md` §7.2，扩展 `test/unit/planning-next-move.test.mjs`。

## 3. 验证结果

- `node --test test/unit/planning-next-move.test.mjs test/integration/tool-description-tiers.test.mjs test/integration/tool-role-fitting.test.mjs`：全绿。
- `cd thincoder-desktop && npm test`：全绿（含 `dist-resource-face.test.mjs` `tool-docs: 72`）。
- `doc_check(mode="gate")`：`DOC-CHECK GATE: PASS`。
- `node scripts/prompt-refs-check.mjs`：命中数与基线持平（17）。
