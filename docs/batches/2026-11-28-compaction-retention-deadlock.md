# 2026-11-28 · 上下文压缩保留窗锁死修复

## 1. 现象与根因

实盘会话 `38478126a2c4`（slot 97，`mode = normal`，`agent.keepToolTurns = 2`，有效窗口 512K，压缩线 `threshold = 314,572`）在 `11:24:54` 跨过 `317,451` tokens 后，连续 45 轮一路涨到 `391,237` tokens 仍未触发一次自动压缩，最终导致 H20 推理端超长 prefill 触发 CUDA device-side assert 重启报 502。

复现定位到两处压缩机制缺陷：

1. **保留窗硬钳制锁死压缩**：
   - 当 `agent.keepToolTurns = N` 且外层轮数 `history.length === N`（例如 2 轮长任务，单轮内含上百条工具消息）时，`retentionWindowStart(agent)` 返回 `{ turn: 0, msg: 0 }` ⇒ `protectFrom = 0` ⇒ `splitHistory` 返回 `null` ⇒ `pruneStaleToolOutputs` 0 条 ⇒ `compressIfNeeded` 转 `shrinkOversized` 又被 `at >= protectFrom (0)` 全跳过，返回 `false`；连 `compressFallback` 与 `enforceContextFit(force: true)` 也同步锁死。
   - 当 `history.length > N` 但最近 N 轮自身已超 `threshold` 时，`protectFrom` 钉死在保留窗起点，只压窗前消息后 `postCompactionTotal > threshold`，被可达性门永久拦截。
2. **`tailBudgetTokens` 忽略显式 `agent.compactThreshold`**：
   - `tailBudgetTokens` 固定读 `policyBudget(provider).threshold`，当用户配置更小的显式 `agent.compactThreshold` 时尾部不按显式线收紧，易被可达性门拦截导致无法在显式线及时压缩。

## 2. 改动清单

- `thincoder-core/context.mjs`：新增 `selectCompactionSplit`，压缩切分（`compressIfNeeded` / `compressFallback`）优先按保留窗 `protectFrom` 切分；当保留窗导致无中段（`split === null`）或压后仍超 `threshold` 时放宽 `protectFrom = flat.length` 按尾部预算切分。放宽后仍无中段时以 `{ ignoreRetention: true }` 调用 `shrinkOversized`。
- `thincoder-core/token-window.mjs`：`tailBudgetTokens` 新增可选第 4 参 `thresholdOverride = null`，`context.mjs` 传入当前生效 `threshold`。
- `thincoder-core/context-degrade.mjs`：`shrinkOversized` 新增可选 `{ ignoreRetention = false }` 选项，默认保持原行为。
- 规范同步：`docs/core/requirements/CONTEXT-COMPACTION.md`（§5）、`docs/core/design/CONTEXT-COMPACTION.md`（§4）。
- 回归测试：`docs/batches/2026-11-28-compaction-retention-deadlock.test.mjs`。

## 3. 验证

- `node --test docs/batches/2026-11-28-compaction-retention-deadlock.test.mjs test/integration/context-overflow-guard.test.mjs test/integration/context-window-derivation.test.mjs test/integration/context-caps-config.test.mjs test/integration/compaction-work-state-block.test.mjs`
- `node scripts/prompt-refs-check.mjs`（维持基线 17）
