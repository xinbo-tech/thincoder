# 批次记录：规划步主目标锚定与防支线偏航

- 日期：2026-11-28
- 性质：规划步目标防漂移修复（源自 `D:\xinbo-network` 实测轨迹 `2026-11-28/6c286d231ad0-5`～`94` 用户复盘）

## 1. 根因诊断

在 90 轮、27 分钟的岛1 性能调优会话中，agent 单步表现很专业，但拿到 B 组实验权限后连续 ~30 轮沉迷在支线技术问题里（4 版基线脚本打磨、追查线上 87 个 `DSV41_*` 与旧文档不一致、解释 73.9 vs 88.14 的旧数差异、跑 10 分钟热压实验），直到结束**没有执行哪怕一轮实质的参数调优 A/B**。

直接诱因在于原 `prompts/planning-next-moves.md` 的结构偏置：
1. 第 1 项原为「反常与真信号」，每 2 轮就在顶部奖励模型去追逐局部异常，缺乏**主目标对齐与防偏航检查**；
2. 中后段上下文膨胀到 150K–280K 后，规划步没有把用户的原始诉求与已耗轮数重新钉在眼前，模型极易忘记主任务。

## 2. 改动方案

- **`thincoder-core/agent/turn-loop.mjs`**：调用 `runPlanningStep` 时传入 `input: initialUserInput`。
- **`thincoder-core/agent/planning-step.mjs`**：
  - 新增 `PLAN_DRIFT_WARN_TURN = 8` 与 `summarizeGoalForAnchor(input, maxChars = 160)`；
  - `runPlanningStep` 与 `buildPlanningPromptMessage` 在 `turn > 0` 时于尾部提示注入 `主任务锚点（本回合已执行 N 轮工具）：「<诉求>」`（不改共享前缀，零 KV Cache 损失）；满 `PLAN_DRIFT_WARN_TURN` 轮追加防偏航检查提醒；
  - `TRIGGER_REASONS.interval` 与 `shortCadence` 将「主目标对齐与防偏航」置于首位，强调非阻塞旁枝只记备忘、基线够用即切入实质行动。
- **`thincoder-core/prompts/planning-next-moves.md`**：
  - 第 1 项改为「**主目标对齐与防偏航（首要）**」，强制区分**硬阻塞**与**旁枝**，旁枝只记 1 句备忘或用 `question` 让用户决定是否切换，不擅自深挖抢占主线；
  - 第 2 项 `关键分叉问用户` 补充「发现值得深挖但会明显偏离原目标/耗时较长的支线时，用 `question` 让用户拍板要不要切过去」。
- **`docs/core/design/AGENT-LOOP.md`**（§7.3）：同步登记主任务锚点、`PLAN_DRIFT_WARN_TURN` 与防偏航检查单。
- **`test/unit/planning-next-move.test.mjs`**：新增单测验证 `summarizeGoalForAnchor`、`turn > 0` 注入主任务锚点、`turn >= 8` 触发偏航提醒、`turn === 0` 不重复回显及新检查单首项口径。

## 3. 验证

- `node --test test/unit/planning-next-move.test.mjs test/unit/question-form.test.mjs`
- `node scripts/prompt-refs-check.mjs`（基线 17 条不涨）
- `doc_check(mode: "gate")` 对 `docs/core/design/AGENT-LOOP.md` 与本批档通过
