# 2026-11-29 · tiny-planning-step

## 改动原因与决策

用户裁定 `tiny` 模式下同样应保留独立规划步（`Planning next moves`）：此前 `resolvePlanningConfig` 显式拦掉了 `mode === "tiny"`，导致极简档主会话缺失开局/压缩/连错/周期规划步护栏。

## 改动范围

- `thincoder-core/agent/planning-step.mjs`：`resolvePlanningConfig` 移除 `mode === "tiny"` 跳过判断，使 `tiny` / `normal` / `engineering` 三档主会话（`depth === 0`）均默认启用规划步（仍保留子代理 `depth !== 0`、`planMode`、`upstreamTurn` 与显式 `planningNextMoves: false` / `enabled: false` 关闭逻辑）。
- `thincoder-core/config-defaults.mjs`：同步更新 `agent.planningNextMoves` 默认说明注释。
- `docs/core/design/AGENT-LOOP.md`：同步 §7.3 配置面与生效范围表述。
- `docs/batches/2026-11-29-tiny-planning-step.test.mjs`：新增 `tiny` 模式启用与 `planMode`/显式关闭回归单测。

## 验证记录

- `node --test docs/batches/2026-11-29-tiny-planning-step.test.mjs docs/batches/2026-11-28-planning-step-task-sync.test.mjs docs/batches/2026-11-28-planning-async-digest-and-eng-designer.test.mjs docs/batches/2026-11-28-planning-full-read-and-arch-align.test.mjs test/integration/tiny-mode.test.mjs`：**36/36 PASS**。
- `node scripts/prompt-refs-check.mjs`：维持基线 **17**，零新增命中。
