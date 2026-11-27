# 批次档：Planning 规划步篇幅收敛、有界注入与每 2 轮默认节拍调优

**状态行**：`已收口` · 2026-11-27 · 来源 = `xinbo-network` 新版提示词真机轨迹复盘（`6c286d231ad0-112` ~ `136`） · 无（独立批）

## §1 讨论与定位

- 真机复盘 `6c286d231ad0-112.jsonl` ~ `136.jsonl`（4 分 34 秒，12 轮规划 + 13 轮执行）：
  - **正向效果**：双面查证生效，第 2 轮主动查出 `docs/requirements/cluster-compute.md §3`（「不做训练与微调，只做推理服务」）并纠正 Qwen3.6 参数错误；前缀缓存继续 99.9%+ 对齐；无检查点口癖泄露。
  - **四个待修问题**：
    1. 去掉篇幅上限后，12 次规划有 11 次在 `1,717–3,001` tokens，单次耗时飙至 `13.4s–26.2s`（占整趟 80% 耗时），且连续 4 轮重复感叹同一旧发现；
    2. 缺少比例收敛尺，把简单选型提问推成 12 轮发散调研（上下文涨 +63k）；
    3. `131` 号规划步空正文回退原始 `reasoning` 未做截断，将 8,315 字英文草稿整坨塞进下轮 B 段注入；
    4. `intervalTurns: 1` 在连续取证中途也每轮硬停复盘。
- 用户决策：1+2+3 全修，并将默认节拍调为每 2 轮规划（`intervalTurns: 2`）。
- 库外 = B 类：无外部面。

## §2 任务与设计

- `thincoder-core/prompts/planning-next-moves.md`：恢复紧凑增量甜点区（4–8 行、约 250–350 字以内，禁长草稿、禁复述旧发现），保持双面查证，并在第 4 条加入比例收敛尺（只补会直接影响结论或改盘的关键缺口）。
- `thincoder-core/agent/planning-step.mjs` & `thincoder-core/config-defaults.mjs`：
  - 默认节拍调整为 `intervalTurns: 2, minCooldownTurns: 0, maxPerRun: 50`（`intervalTurns <= 2` 统一使用 `下一步规划` 标题与轻量增量场景提示）；
  - 新增 `capPlanTextForInject`（`PLAN_INJECT_MAX_CHARS = 1200`、`PLAN_REASONING_FALLBACK_MAX_CHARS = 900`），正文过长取头部、空正文回退思考取尾部，彻底防止大段草稿灌爆下一执行轮。
- `docs/core/design/AGENT-LOOP.md`（§7.3）与 `test/unit/planning-next-move.test.mjs` 同步更新。

## §3 评审

基于真机实测数据做闭环收敛调优，同轮完成代码、提示词、设计档与单测。

## §4 实施记录

- `thincoder-core/prompts/planning-next-moves.md`：重写紧凑增量版双面查证与比例收敛尺。
- `thincoder-core/agent/planning-step.mjs` & `thincoder-core/config-defaults.mjs`：默认 `intervalTurns` 调为 `2`，新增 `capPlanTextForInject` 并在 `runPlanningStep` 中强制截断 B 段注入。
- `docs/core/design/AGENT-LOOP.md`：同步更新 §7.3 默认节拍、篇幅口径与注入截断约束。
- `test/unit/planning-next-move.test.mjs`：更新默认配置断言，新增 `capPlanTextForInject` 与超长 `reasoning` 回退截断单测。

## §5 验证与收口

- 已执行验收：
  - `node --test test/unit/planning-next-move.test.mjs test/unit/context-caps-config.test.mjs` → **15/15 PASS**（含 `intervalTurns: 2` 默认值、`capPlanTextForInject` 头/尾截断及 8,000 字空正文思考回退有界保护）；
  - `node scripts/prompt-refs-check.mjs` → **17 hits**（持平基线）；
  - `doc_check(mode:"gate", docs:[AGENT-LOOP.md, 2026-11-27-planning-cadence-and-cap.md])` → **PASS**。
- 交付说明：not integration-test verified — the parent-side closeout run is the only integration-test run.
