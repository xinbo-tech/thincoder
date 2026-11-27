# 批次档：重构 Planning 规划步提示词（反早停与分场景提智）

**状态行**：`已收口` · 2026-11-27 · 来源 = `xinbo-network` 真机轨迹复盘（41 次规划中 40 次为 `interval`，提示词诱导过早收口） · 无（独立批）

## §1 讨论与定位

- 真机轨迹复盘（`6c286d231ad0-88.jsonl` ~ `111.jsonl`）：
  1. 41 次规划步中 40 次（97.6%）命中 `interval`（`everyTurn`），1 次命中 `start`；
  2. 旧 `everyTurn` 场景提示与 `prompts/planning-next-moves.md` 在 200 字内两次重复带引号的收尾口令「停止探测，直接答复」且强压字数上限，导致模型频繁提前建议收口（甚至在刚指出仍需查证或批档未落时喊停）；
  3. 执行轮经常把「按检查点执行/收口」复述到给用户的正文里。
- 决定：将规划提示词从「催收口表单」重构为「分场景提智军师」，聚焦反常信号、一手证据盲区、对照实验/高杠杆路径与防早停门槛，并禁止执行轮向用户暴露内部规划步措辞。
- 库外 = B 类：无外部面。

## §2 任务与设计

- `thincoder-core/prompts/planning-next-moves.md`：重构为 4 项思考框架（反常与真信号 / 双面查证：仓内查项目文档 + 仓外上网查一手文档与 issue / 更优路径与杠杆动作 / 下一步与判据），去掉带引号的收尾模板与硬字数压迫，明确未查项目文档/未搜外部一手依据/未核实假设/未完落盘验证前不提前收口。
- `thincoder-core/agent/planning-step.mjs`：
  - 按六类场景（`start` / `interval`（含 `everyTurn`） / `milestone` / `probe` / `error` / `compaction`）重写差异化提智提示；
  - B 段注入提醒新增「do not mention any checkpoint/planning step」，消除执行轮正文的「按检查点…」露馅口癖。
- `docs/core/design/AGENT-LOOP.md`（§7.3）：同步更新检查单与分场景提示规格。
- `test/unit/planning-next-move.test.mjs`：验证防早停与六场景提示构造及 B 段防露馅约束。

## §3 评审

单面提示词与注入文案重构，同轮完成代码、提示词、设计档与单测闭环。

## §4 实施记录

- `thincoder-core/prompts/planning-next-moves.md`：重写四项反盲区/反早停检查单。
- `thincoder-core/agent/planning-step.mjs`：重写 `TRIGGER_REASONS`、`everyTurn` 场景提示与 B 段注入提醒。
- `docs/core/design/AGENT-LOOP.md`：同步 §7.3 检查单规格。
- `test/unit/planning-next-move.test.mjs`：新增场景提示与防早停/防露馅行为断言。

## §5 验证与收口

- 已执行验收：
  - `node --test test/unit/planning-next-move.test.mjs` → **14/14 PASS**（含分场景提示差异与无催收口口令行为断言）；
  - `node scripts/prompt-refs-check.mjs` → **17 hits**（持平基线）；
  - `doc_check(mode:"gate", docs:[AGENT-LOOP.md, 2026-11-27-planning-prompt-intelligence.md])` → **PASS**。
- 交付说明：not integration-test verified — the parent-side closeout run is the only integration-test run.
