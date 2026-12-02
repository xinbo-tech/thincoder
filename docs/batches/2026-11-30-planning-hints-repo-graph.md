# 2026-11-30 · planning-hints-repo-graph
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-30 · 来源 = 会话用户授权（2026-11-30 15:14）：「检查 planning next moves 各阶段提示词，通过它提高 repo_graph 使用率」——检查发现 6 处阶段提示只点名 read/grep 未给图谱起手位，逐处补齐。
> 台账 = #96（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-30
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = d6bee71d2e98f3864362c3ad878c227dbe4df733
<§1 模板占位：本批条目 / 关键判据 / 授权口径>
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

批级授权 = 会话用户 2026-11-30 15:14「检查 planning next moves 各阶段提示词，通过它提高 repo_graph 使用率」（AUTO 模式）。

**检查结论**（改动前已整档读入 `agent/planning-step.mjs` 892 行、`prompts/planning-next-moves.md`、`AGENT-LOOP.md` 需求与设计 §7.3-7.4；grep 核实 test/ 无提示文案断言）：
- 已覆盖：检查单第 2 项三面查证（repo_graph context 起手已写）∥ advisorHint（read/grep/repo_graph 三件套）∥ graphHint（图谱护栏产出本身）∥ 代码侧 recordPlanningTurnOutcome 已把 repo_graph 计入 usedProperLookup 并回填 primaryTargetFiles。
- 缺口（6 处阶段提示只给 read/grep 未给图谱起手位）：①TRIGGER_REASONS.start（L94，开局最高频，且 Turn 0 图谱预热已跑完却没接住）②TRIGGER_REASONS.error（L99）③TRIGGER_REASONS.probe（L100）④codeReadHint（L590，纠偏后只说改 read 没说怎么知道该读哪些）⑤readinessHint 三分支（L600/602/604，动笔前闸门三要素没有可达路径）⑥TRIGGER_REASONS.compaction（L101，「尚未核查的项目文档」无定位手段）。

**改法**（全部措辞级，一行内补图谱起手位，零行为/零判据改动）：

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| thincoder-core/agent/planning-step.mjs | TRIGGER_REASONS 6 处 + codeReadHint + readinessHint 3 分支，措辞补 `repo_graph` 起手位 |
| docs/core/design/AGENT-LOOP.md | §7.3 检查单描述段同步（提及各阶段提示含图谱起手引导） |

**验收**：① lint/语法通过；② 既有 planning 相关测试回归绿（无文案断言，但防意外）；③ 每处新句 grep 落盘核对；④ doc_check PASS。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🔵 | New | TRIGGER_REASONS.milestone（「先对照主目标、项目文档与实盘核验关键结论」无图谱定位手段）与 readinessHint 两个 ⚠️ 分支（「未完整读码即动笔预警」「未核原有文档即改源码提醒」均只指 `read`）仍缺 repo_graph 起手位——§2 已圈定 8 处范围（milestone 与 ⚠️ 分支不在其中），属与批目标同向的可选拓展，非本批缺口 |

核过：8 处措辞改动逐处对照 §2 清单全数落盘（TRIGGER_REASONS.start/error/probe/compaction 四处、codeReadHint、readinessHint 三分支，均含 `repo_graph` 的 `context` 起手位）；字符串引号/模板串转义逐处核过（双引号串内裸反引号、模板串内 `\`read\`` 转义形），未复现上轮的未转义反引号切断；test/ 全仓 grep `buildPlanningPromptMessage|TRIGGER_REASONS|readinessHint|codeReadHint` 零命中——无文案断言可踩；AGENT-LOOP.md §7.3 同步句（「场景提示与动笔前闸门各分支统一给出 `repo_graph` 的 `context` 起手位…」）与代码逐处对得上；doc_check（AGENT-LOOP.md）无命中；零行为面改动确认（仅字符串字面量内文案）。

VERDICT: pass

计数：🔴 0 · 🟡 0 · 🔵 1

### 轮次 2（主 agent）

### 评审轮次 1（advisor code review · 2026-11-30）

| # | 严重度 | 状态 | 证据 |
|---|---|---|---|
| 1 | 🔵 | 核实通过（0 遗漏） | 8 处措辞逐处对照落盘；同向可选拓展 2 处（milestone 提示 ∥ readinessHint 两个 ⚠️ 分支）为 §2 未圈定项，留后续协同 |

核验明细：正确性（引号形态全对，前次转义失误未复现）∥ 测试断言面零命中（声明成立）∥ AGENT-LOOP §7.3 同步与代码逐处对上 ∥ 零行为面确认（纯字符串字面量）∥ doc_check PASS。

VERDICT: pass

## §4 用户批准（主 agent）

实施记录（2026-11-30）：
- `agent/planning-step.mjs` 8 处措辞落盘（零行为/判据改动）：TRIGGER_REASONS.start（L94，repo_graph context 起手 + query 传文件/符号/关键词）/ error（L99）/ probe（L100）/ compaction（L101，各补「用 repo_graph 的 context 动作定位核对」）；codeReadHint（L590，纠偏后先 context 拿清单再 read，模板串内转义反引号形态与同行一致）；readinessHint 三分支（L600 拿齐三面清单 / L602 定位归属档 / L604 拿齐上下游清单，各补 context 起手位）。首盘一次转义失误（未转义反引号切断模板串，lint 即时报 Syntax FAILED）当场修复。
- `docs/core/design/AGENT-LOOP.md` §7.3 L378：检查单描述段括注同步一句——场景提示与动笔前闸门各分支统一给 repo_graph 的 context 起手位，与 REPO-GRAPH.md 需求 F4/F5 护栏口径一致。
- 验证读数：planning-step.mjs Syntax OK；`repo_graph` 提及面 grep 核对 12 处（8 处新句全部在盘）；test/ 无提示文案断言（glob 全测试目录核实）；相关主循环回归 turn-cap-progress 3/3 ∥ empty-response-retry ∥ turn-cap-auto-resume 全绿；doc_check gate PASS。改码后图谱护栏提示（所属设计 + 上游 turn-loop.mjs/run-start.mjs）已按点名补读 turn-loop.mjs 整档（L240-246 确认规划步接线零改动）。

## §5 实施记录（实施者：主 agent ∥ coder）
## §6 验证与收口（父代理）

### 验证与收口结论（2026-11-30）

- 8 处规划步阶段提示（TRIGGER_REASONS×4 ∥ codeReadHint ∥ readinessHint×3）+ 设计档 §7.3 同步句全部落盘；纯措辞级，零行为/判据/接线改动（turn-loop.mjs L240-246 与 post-turn.mjs 已核对）。
- 验证：Syntax OK ∥ 回归 turn-cap-progress 3/3 + 空响应/续跑面全绿 ∥ doc_check PASS ∥ 新句 grep 逐处在盘。
- 无新增单测（纯文案，test/ 无文案断言面）；无临时测试文件。
