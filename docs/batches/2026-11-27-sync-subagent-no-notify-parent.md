# 批档：同步子代理不挂载 `notify_parent` 且执行器拒入队

- 日期：2026-11-27
- 范围：`thincoder-core/agent/family-tools.mjs`、`agent/setup.mjs`、`agent-tools/parent-channel.mjs`、`prompts/subagent-base.md`、`prompts/knowledge/upstream-protocol.md`、`docs/core/design/AGENT-LOOP-UPSTREAM.md`、`test/unit/sync-subagent-upstream.test.mjs`。

## 1. 问题

同步阻塞子代理（`async: false` / 嵌套 spawn，`child._upstream.sync === true`）原仍挂载 `notify_parent` 且调用时照常入队 `parent._childUpstream` 并调用 `wakeAsyncWaiters(parent)`：
1. 同步运行期间父代理阻塞在 `await` 上，物理上无法在途回复 `subagent(action="send")`，子代理白白浪费一轮；
2. 用户回合内 `turn-loop.mjs` 的 drain 门不消费该队列，同步子代理结束后报告虽已交回，但过期 `ask` 仍留在 `_childUpstream`，主会话收尾时 `upstreamWaiting` 为真还会触发幽灵 `upstreamTurn` 唤醒。

## 2. 修复方案

1. **装配面卸载**：`setup.mjs` 向 `assembleFamilyTools` 传入 `sync: agent._upstream?.sync === true`；`family-tools.mjs` 在 `sync === true` 时不挂载 `parentChannelTool`（与 `consult` 同原则），异步子代理保持完整挂载。
2. **执行器 fail-closed 兜底**：`parent-channel.mjs` 在 `upstream.sync === true` 时直接返回 `refused(...)`，绝不写入 `parent._childUpstream` 也不调 `wakeAsyncWaiters(parent)`。
3. **提示词与设计档对齐**：`subagent-base.md`、`upstream-protocol.md` 与 `docs/core/design/AGENT-LOOP-UPSTREAM.md` §1/§3/§4 同步写明：同步子代理不挂载 `notify_parent`，待裁/知会事项直接以 `[上抛·待裁]` / `[上抛·知会]` 写入最终报告同步返给父侧。

## 3. 验收

- 新增单测：`test/unit/sync-subagent-upstream.test.mjs`
- 回归测试：`test/unit/plan-mode.test.mjs`、`test/unit/prompt-and-cache-stability.test.mjs`、`test/unit/step-fork.test.mjs`、`test/integration/tool-role-fitting.test.mjs`、`test/integration/tester-role.test.mjs`
- 门禁：`doc_check(mode="gate")` + `node scripts/prompt-refs-check.mjs`（维持基线 17 不上升）。
