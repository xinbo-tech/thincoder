# 2026-11-27 提示词卫生与 KV Prefix Cache 加固

**状态**：已收口 2026-11-27

## §1 目标与依据

对标 `deepseek-harness` 提示词与上下文工程实践，收敛 ThinCoder 当前三处高收益且零侵入的缓存与提示词卫生缺口：

1. **修复 `time` 格多轮工具调用缓存击穿**：`setup-reminders.mjs` 原先以秒级精度在每次工具回合头（`injectTurnReminders`）覆写 `_inject["time"]`；由于 `assembleRequestMessages` 将 A 块贴在最后一条 `role: "user"` 消息上（位于同一 run 内第 2..N 轮工具轨迹之前），每次工具调用都会改写该条 user 消息并击穿后续整段前缀缓存。改为分钟精度、每 run 起点（`prepareRun`）写一次、run 内多轮工具调用保持冻结（`injectTurnReminders` 传 `{ ifMissing: true }` 仅在格为空时补齐）。
2. **`toolSchemas` 确定性按名排序**：在 `agent/setup.mjs`（`sortToolsByName`）与 `advisor/loop.mjs` 中按 UTF-16 码点对工具表排序，消除 MCP/插件注册顺序波动导致的 KV Prefix Cache 失效。
3. **按已注册工具裁剪 `## 工具路由` + 三档渲染稳定性单测**：`prompt-overlays.mjs` 新增 `filterToolRouting(prompt, tools)` 并在 `prepareRun` 传入 `toolByName`，对子代理剔除未挂的 `step` 及写/执行工具子句、对工程模式只读 `stepReadTool` 切换为只读路由句；配套落地 `test/unit/prompt-and-cache-stability.test.mjs`。

## §2 改动面

- 代码：`thincoder-core/agent/setup-reminders.mjs`、`thincoder-core/agent/run-stages.mjs`、`thincoder-core/agent/setup.mjs`、`thincoder-core/advisor/loop.mjs`、`thincoder-core/prompt-overlays.mjs`
- 文档：`docs/core/design/CONTEXT-COMPACTION.md`、`docs/core/design/TOOLS.md`、`docs/core/design/PROMPT-SYSTEM.md`、本批档
- 测试：`test/unit/prompt-and-cache-stability.test.mjs`

## §3 验证读数

- `node --test test/unit/prompt-and-cache-stability.test.mjs test/unit/step-fork.test.mjs`：PASS
- `node --test test/integration/session-head-block.test.mjs test/integration/tiny-mode.test.mjs test/integration/tool-description-tiers.test.mjs test/integration/tool-role-fitting.test.mjs`：PASS
- `doc_check(mode="gate")`：PASS
- `node scripts/prompt-refs-check.mjs`：17 命中（基线持平，零新增）
