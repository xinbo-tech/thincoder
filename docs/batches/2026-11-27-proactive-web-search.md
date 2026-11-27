# 批档：强化外部排障主动联网检索与运行期轻提醒

- 日期：2026-11-27
- 范围：`thincoder-core/prompts/common.md`、`thincoder-core/prompts/knowledge/normal-coding-workflow.md`、`thincoder-core/prompts/knowledge/tool-websearch.md`、`thincoder-core/agent/setup-reminders.mjs`、`thincoder-core/agent/post-turn.mjs`、`thincoder-core/agent/turn-loop.mjs`、`docs/core/design/PROMPT-COMMON.md`、`docs/core/design/AGENT-LOOP.md`、`test/unit/web-search-nudge.test.mjs`。

## 1. 动机

基于 `D:\xinbo-network` 会话（slot 13）实测复盘，用户累计 19 次被迫提醒 ThinCoder 上网搜索：
1. 原 `common.md` 的 `## 碰到问题先搜，不等提醒` 把搜索写成「不要在脑子里编」的对立面，模型手头有 `ssh`/`bash`/`read_history` 时误将「打本地探针」视为不猜，连续 8–33 轮不搜网；
2. `tool-websearch.md` 未把「有 MCP 搜索工具时直接优先用 MCP」置顶，导致主动搜索时先踩 Bing 垃圾结果；
3. 长会话排障缺乏低打扰的运行期兜底提醒。

## 2. 设计与改动

1. **提示词层**：强化 `common.md` 的 `## 动手前先想清下一步` 与 `## 碰到问题先搜，不等提醒`，明确外部软件/框架/引擎/模型/驱动/系统异常、性能调优、本地信息解释不了或连续 2 轮探针未定位时必须主动上网搜（可与本地取证并行，MCP 搜索优先）；同步更新 `normal-coding-workflow.md` 调试策略。
2. **工具描述层**：在 `tool-websearch.md` 顶部置顶「MCP 搜索优先」说明，减少先踩弱引擎的无效轮次。
3. **运行期兜底**：在 `setup-reminders.mjs` 导出单源谓词 `isWebSearchTool` / `preferredWebSearchTool`；在 `post-turn.mjs` 新增 `evaluateWebSearchNudge`，每 run 至多 1 次、通过 B 段 `pushInject` 一次性投递，仅在 `depth=0` 且活工具表有搜索工具时于「连续 3 轮纯探针」或「连续 2 轮工具报错」且未搜网时点名首选搜索工具提醒。
4. **文档同轮同步**：更新 `docs/core/design/PROMPT-COMMON.md` 与 `docs/core/design/AGENT-LOOP.md` §7.2。

## 3. 验收

- 新增单测：`test/unit/web-search-nudge.test.mjs`
- 门禁：`doc_check(mode="gate")` + `node scripts/prompt-refs-check.mjs`（基线 17 不上升）。
