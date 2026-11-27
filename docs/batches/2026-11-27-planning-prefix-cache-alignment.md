# 批次档：Planning 规划步 KV 前缀缓存 100% 对齐与定型为 Agent Loop 固定步

**状态行**：`已收口` · 2026-11-27 · 来源 = 路线 1 vs 路线 2 真机 A/B 对比与前缀缓存对齐实测 · 无（独立批）

## §1 讨论与定位

- 真机对比两条路线：
  1. **路线 1（`plan_next` 并行只读工具 + B 段轻提醒）**：调用率虽达 4/4，但存在三个结构性缺陷——① 与业务工具同轮并行导致因果倒置与 `0.0s` 假卡（先思考/正文、执行期才补填卡片）；② 轻提醒被模型复述进用户正文（「收到检查点」「按检查点…」）；③ 参数拼写偏差静默丢段。
  2. **路线 2（Harness 独立规划步固定入环）**：因果与时序正确，但初版因传 `tool_choice: "none"` 且空丢 `onReasoning` 触发两个卡顿根因——服务端 `prompt_tokens` 恒差 ~177k tokens（`162,973` vs `339,259`，KV Radix Tree 分裂）+ 静默吞思考流 16–33s。
- 移除 `toolChoice: "none"` 并压紧检查单后真机复测（`6c286d231ad0-26.jsonl` ~ `39.jsonl`）：`planning` 与 `turn` 的 `prompt_tokens` 差值收敛至 **16–66 tokens（99.98% 共享前缀缓存）**，单次规划降至 **3.3s–4.1s**、`comp=255–387`、7/7 零误调工具。
- 用户裁定：**定型路线 2 为默认架构**，清理 `plan_next` 工具、dispatch 特殊相位分流与 B 段轻提醒，仅保留干净、确定性的 Harness 独立规划步。
- 库外 = B 类：无外部面。

## §2 任务与设计

- **KV 前缀缓存 100% 对齐 & 流式反卡顿**（`thincoder-core/agent/planning-step.mjs`、`thincoder-core/prompts/planning-next-moves.md`）：
  - 移除 `toolChoice: "none"`，确保 `planning` 与 `callModelTurn` 线上传参 100% 一致；代码层忽略任何返回 `toolCalls`（零副作用）；
  - 实时透传 `onReasoning` 与 `onToken` 到 `phase: "planning"` 通道，并压紧检查单为 4–6 行（≤ 200 字）。
- **定型路线 2 默认节拍 & 升级保留**（`thincoder-core/agent/planning-step.mjs`、`thincoder-core/config-defaults.mjs`）：
  - `PLANNING_DEFAULTS` 与 `config-defaults.mjs` 收敛为 `intervalTurns: 1, minCooldownTurns: 0, maxPerRun: 50`（保留 `onStart` / `onCompaction` / `onMilestone` / `probeThreshold: 3` / `errorThreshold: 2`）；
  - `runPlanningStep` 仅在命中 `probe` / `error` 时分别复位 `probeStreak` / `errorStreak`，保证每轮规划下连续盲探与连续报错仍能按阈值升级强提醒。
- **彻底清理 `plan_next` 工具与轻提醒**：
  - 删除 `thincoder-core/agent-tools/plan-next.mjs` 与 `thincoder-core/tool-docs/plan_next.md`；
  - 清理 `agent-tools.mjs`、`family-tools.mjs`、`dispatch.mjs`、`dispatch-run.mjs`、`post-turn.mjs`、`turn-loop.mjs`、`prompts/common.md`；
  - 回调 `thincoder-desktop/scripts/dist-resource-face.mjs` 与 `thincoder-vscode/scripts/check-vsix.mjs` 的 `tool-docs` 计数为 `71`；
  - 同步更新 `docs/core/design/AGENT-LOOP.md`（§7.3）、`docs/core/design/TOOLS.md`（§7.2）、`docs/core/design/PROMPT-COMMON.md`（8b 行）与 `test/unit/planning-next-move.test.mjs`。

## §3 评审

基于真机 A/B 轨迹数据收束，净删冗余抽象，同轮完成代码、提示词、资源计数、设计档与单测闭环。

## §4 实施记录

- `thincoder-core/agent/planning-step.mjs` & `thincoder-core/config-defaults.mjs`：移除 `toolChoice: "none"` 与 `evaluatePlanNextNudge`，补齐思考流透传，定型默认 `intervalTurns: 1 / minCooldownTurns: 0 / maxPerRun: 50`，保留 `probe`/`error` 升级计数。
- `thincoder-core/prompts/planning-next-moves.md` & `thincoder-core/prompts/common.md`：压紧独立规划检查单，清理 `common.md` 中 `plan_next` 段落。
- 删除 `thincoder-core/agent-tools/plan-next.mjs` 与 `thincoder-core/tool-docs/plan_next.md`，清理 `agent-tools.mjs`、`family-tools.mjs`、`dispatch.mjs`、`dispatch-run.mjs`、`post-turn.mjs`、`turn-loop.mjs` 引用，恢复资源计数 `tool-docs: 71`。
- 更新 `docs/core/design/AGENT-LOOP.md`、`docs/core/design/TOOLS.md`、`docs/core/design/PROMPT-COMMON.md` 与 `test/unit/planning-next-move.test.mjs`。

## §5 验证与收口

- 已执行验收：
  - `node --test test/unit/planning-next-move.test.mjs test/unit/web-search-nudge.test.mjs test/integration/tool-description-tiers.test.mjs thincoder-desktop/test/dist-resource-face.test.mjs` → **24/24 PASS**（含无 `toolChoice` 前缀对齐、思考流实时透传、`intervalTurns: 1` 下 `probe`/`error` 升级保留、CLI 50-4/50-5/50-7 与 `tool-docs: 71` 资源面核对）；
  - `node scripts/prompt-refs-check.mjs` → **17 hits**（持平基线）；
  - `doc_check(mode:"gate", docs:[AGENT-LOOP.md, TOOLS.md, PROMPT-COMMON.md, 2026-11-27-planning-prefix-cache-alignment.md])` → **PASS**。
- 交付说明：not integration-test verified — the parent-side closeout run is the only integration-test run.
