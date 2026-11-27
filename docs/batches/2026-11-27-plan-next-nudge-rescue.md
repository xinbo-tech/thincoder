# 批次档：plan_next 提示词强化与零额外轮次轻提醒唤醒

**状态行**：`已收口` · 2026-11-27 · 来源 = 用户真机实测反馈（144 轮中 `plan_next` 0 次调用） · 无（独立批）

## §1 讨论与定位

- 真机轨迹复盘确认：此前 `plan_next` 在开启原生思考（`think: high`）的推理模型会话中 0 次调用，根因有二：
  1. `thincoder-core/prompts/common.md` 第 71 行写着「开启思考时推演落在思考流内」，给开着思考的模型留了逃生舱，且第 72 行与 `thincoder-core/tool-docs/plan_next.md` 均为软性可选措辞；
  2. 只读无新信息回包的工具在 260 行静态系统提示词深处权重过低，长会话后段易被忽略。
- 用户选择路线 A：**强化静态提示词 + `post-turn` 零额外轮次 `[System reminder:]` 轻提醒唤醒 `plan_next`**，与现有 Harness 独立规划步（`agent/planning-step.mjs`）严格错峰分工。
- 库外 = B 类：无外部面。

## §2 任务与设计

- 静态提示词面（`thincoder-core/prompts/common.md`、`thincoder-core/tool-docs/plan_next.md`、`docs/core/design/PROMPT-COMMON.md`）：
  - 拆除「开启思考时推演落在思考流内」逃生舱，显式声明原生思考只作内部草稿、不替代 `plan_next` 规划检查点；
  - 给出三类可观测硬节点（调研转写盘/变更命令前、工具报错/假设证伪换向时、改完转验证/收口前），强调与下批工具同轮并行零额外往返，并明确「已可直接给最终答复时跳过」；
  - `tool-docs/plan_next.md` 保持纯英文（满足 CLI 50-5 无未登记 CJK 规则）。
- 动态轻提醒面（`thincoder-core/agent/planning-step.mjs`、`thincoder-core/config-defaults.mjs`、`thincoder-core/agent/post-turn.mjs`、`thincoder-core/agent/turn-loop.mjs`、`docs/core/design/AGENT-LOOP.md` §7.3、`docs/core/design/TOOLS.md` §7.2）：
  - 新增纯函数 `evaluatePlanNextNudge(state, cfg, { turn })` 与配置键 `nudgeInterval: 2`、`nudgeCooldownTurns: 2`、`maxNudgesPerRun: 6`；
  - 仅在 `depth === 0`、规划配置启用且活工具表含 `plan_next` 时，在 `post-turn` 经 B 段 `pushInject` 注入 1 行一次性 `[System reminder:]`（零额外 LLM 轮次、不写永久历史、不破前缀缓存）；
  - 触发两类早期节点：① 单轮工具报错（`errorStreak === 1`，早于安全网 `errorThreshold`）；② 距上次规划满 `nudgeInterval` 个工具轮（明确「准备直接答复则跳过」）；
  - 严格错峰：调用 `pickPlanningTrigger(state, cfg, { turn: turn + 1 })`，若下一轮已命中 Harness 独立规划步则本轮静默不发；受冷却与单 run 上限保护，成功调用 `plan_next` 或执行安全网规划步后重新武装。

## §3 评审

本批为单面增量调优，同轮完成代码、提示词、设计档与单测闭环。

## §4 实施记录

- `thincoder-core/agent/planning-step.mjs`：新增 `nudgeInterval` / `nudgeCooldownTurns` / `maxNudgesPerRun` 默认值、`turnsSinceNudge` / `nudgesSent` 状态跟踪、`evaluatePlanNextNudge` 纯函数，并在 `recordPlanningTurnOutcome` 与 `runPlanningStep` 中联动复位。
- `thincoder-core/config-defaults.mjs`：同步补齐 `agent.planningNextMoves` 新增 3 个配置键。
- `thincoder-core/agent/post-turn.mjs` & `thincoder-core/agent/turn-loop.mjs`：将 `planningCfg` / `planningState` 传入 `injectPostTurn`，在 `depth === 0 && toolByName?.has("plan_next")` 时按需推送 B 段 `plan_next` 轻提醒。
- `thincoder-core/prompts/common.md` & `thincoder-core/tool-docs/plan_next.md`：拆除逃生舱、落定三类硬触发节点与并行调用说明。
- `docs/core/design/AGENT-LOOP.md`、`docs/core/design/TOOLS.md`、`docs/core/design/PROMPT-COMMON.md`：同步更新设计真值。
- `test/unit/planning-next-move.test.mjs`：补充 `evaluatePlanNextNudge` 行为单测（单轮报错、阶段节奏、与安全网错峰、冷却/上限、`plan_next` 重武装、`nudgeInterval: 0` 关闭）与 `runTurnLoop` B 段注入集成单测。

## §5 验证与收口

- 已执行验收：
  - `node --test test/unit/planning-next-move.test.mjs test/unit/web-search-nudge.test.mjs test/integration/tool-description-tiers.test.mjs test/unit/context-caps-config.test.mjs` → **25/25 PASS**（含 CLI 50-5 写门与 CJK 约束、`evaluatePlanNextNudge` 全部触发/错峰/冷却/重武装与 `injectPostTurn` B 段注入用例）；
  - `node scripts/prompt-refs-check.mjs` → **17 hits**（持平基线，未涨）；
  - `doc_check(mode:"gate", docs:[AGENT-LOOP.md, TOOLS.md, PROMPT-COMMON.md, 2026-11-27-plan-next-nudge-rescue.md])` → **PASS**。
- 交付说明：not integration-test verified — the parent-side closeout run is the only integration-test run.
