# 2026-11-25 · advisor-report-narration-strip
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-25 · 来源 = 来源 = 用户 2026-11-25 13:49 逐字「我真服了，我现在的要求很明确，过程流水不要拼进report，代码从头开始就不要进。」；前置读数见 2026-11-25-advisor-digest-length-verification 批（新进程首评 68,630 字符仍以过程叙述开头；本仓无剥离实现）。
> 台账 = #17（— · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-25
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 45f1b5ec0eba4d8894b6747919163cdaead30791
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

- **自动推进**：已授权 · 2026-11-25 13:49 用户逐字「我真服了，我现在的要求很明确，过程流水不要拼进report，代码从头开始就不要进。」· 范围 = 本批全程（设计 → 设计评审 → 实现 → 收口），落点限于 report 产生侧的代码剥离 · 起于 2026-11-25 13:50

- **对象（用户要求，逐字）**：过程流水**不要拼进 report**；**代码从头开始就不要进**。即：剥离发生在 report 被确定的那一刻之前，不是在 digest 注入时裁剪。

- **已查事实（本会话实读，作为设计输入）**
  - 注入器 `injectAsyncResult`（`agent-tools/subagent-async.mjs`）里 `const body = entry.error ?? entry.report ?? "(no report)"` 后接 `offloadToolResult(raw, …, { force: true })`，advisor 分支拼接 `preview` ⇒ **全文搬运 `entry.report`**。
  - `agent-tools/advisor-async.mjs` 的 `.then((report) => { entry.report = report })` ⇒ **report 在此处定形**；settle 分支随后写回 `entry.report`。
  - `settleAdvisorRun`（`agent-tools/advisor-settle.mjs`）全函数只做 `stripApprovedSuffix`（剥 token 后缀）与前缀文案，**无叙述剥离**。
  - `looksLikeReviewOutput`（`advisor/run.mjs`）只判 `/\|.*\|.*\|/` 或 `length>=200`，**不裁剪**。
  - 读数：新进程首次评审 digest = 68,630 字符，开头 `I'll start by reading the review target and the batch record.`；旧进程 8 条 29,709–71,205，同区间。

- **判据（可机判，收口由主 agent 跑）**
  1. 造一个含过程流水的 report 输入，经剥离后**第一个非空白字符**属于结论面（结论表头 `|` 或判词行 `VERDICT:`）；不满足即失败。
  2. 剥离后内容**不丢结论**：结论表行数与判词行仍在（用现成 advisor 报告样本回归）。
  3. 无过程流水可剥时**原样返回**（不得把正常报告切空）。
  4. 剥离点位于 `entry.report` 定形之前（`advisor-async.mjs` 的 `.then` 之前或同一处），**不改注入器 `injectAsyncResult`**。
  5. `node test/run.mjs` 全绿；`node --check` 对改动档 OK。

- **禁止面**
  - 不改 `advisor-design.md` / `advisor-round1/2/3.md` 的措辞（措辞另议，本批只做代码）。
  - 不改 VSC 端渲染（`thincoder-vscode/**`）。
  - 不改 digest 注入器 `subagent-async.mjs`（若设计认为必须改，先在 §2 说明理由并停下等我裁）。
  - 不动 `#16` 批档（另案，其读数已交付）。

- **设计评审（2026-11-25 14:38，reviewId 4 交回）**：**评审通过**（🔴 0 · 🟡 3 · 🔵 2）。token 已签出并封给实施轮，槽记逐字核过（live）。
  - **五条逐号裁决：全部接受，全部进 §6 收口面，不改设计档**——评审已过的字节即 token 绑定面，评审后任何设计档编辑都会让 token 失效（纪律：评审通过后实施先动，未修的进批档不进设计档）。
  - **#1 🟡 宿主尾锚点切掉散文发现，与 `timeoutTail` 的「partial findings (if any) are above」自相矛盾**：成立（父代理独立复核 `compaction.mjs` 的 `timeoutTail` 首行 + §4.4 第三条锚点 + KD3）。**本批不改尾文案**，作 §6 遗留记明。
  - **#2 🟡 验收 E 用 `node test/run.mjs`（全量），本批用例在 `docs/batches` 单测档不进该收集面**：成立（`AGENTS.md` 明写 full suite；仓根 `test/run.mjs` 头注只收 `test/integration/*.test.mjs`）。**实施轮按评审建议跑 `node --test <单测档>`**，并另跑全量作回归读数。
  - **#3 🟡 §2 机读清单漏 `thincoder-core/advisor/timeline.mjs`**：成立（§2 影响面明说要改它注释）。**实施轮把该档纳入改动面**，§6 记明清单补一行。
  - **#4 🔵 §4.4「六条出口由这一处覆盖」但 `loop.mjs` 的 `renderTimeline(timeline) || response.content.trim()` 兜底支不过装配器**：成立。**实施轮照 §2 机制设计 2 把兜底支也过 `stripProcessNarration`**。
  - **#5 🔵 需求档无对应需求点**：成立于事实（`docs/core/requirements/ADVISOR-CONVERGENCE.md` 无报告形态需求点）。来处 = 用户 2026-11-25 13:49 原话 + 台账 #17，本批不动需求档，§6 记明。

- **自动推进**：未授权 · 结束原因 = 该批收口 · 时间 = 2026-11-25
## §2 批次任务与设计（eng-designer）
**状态行**：设计完成


**覆盖账**

- 覆盖：#17「advisor-report-narration-strip」（tech_todo · 在途）——本段即其任务书；授权与五条判据见 §1，2026-11-25 13:49 起，范围到收口。
- 明确不在本批：#16「advisor-digest-length-verification」——其读数已交付，批档不动。两行对象不同（#16 取 digest 长度读数，本批改 report 产生侧的代码），不合并、不重开。
- 台账查过（`ledger query` 两页，本仓 17 行）：同一落点上还有 #9「advisor digest 只留结论」（已核销 2026-11-24）——它在提示词面（`advisor-design.md` 的 Output Format 与 round1/2/3 的 Verdict Line）落过同向规则，代码面零改。本批是它的代码面执行半：不改它落的提示词、不重开该行、不判其存废。本席不处置任何台账行；结算与改状态归主 agent。

**E1 · 报告定形只载结论面**

- 解决谁的什么问题：评审报告要整篇进父会话的 digest；过程流水把结论挤到后面，读报告的人（主 agent 与用户）得先翻过长长一段会话记录才见到结论表。
- 不做会怎样：每轮评审的 digest 都以叙述开场（§1 已记读数：新进程首次评审 digest 68,630 字符，开头 `I'll start by reading the review target and the batch record.`）；结论不在首位，报告读起来像会话记录而不是判决。
- 为什么不选更便宜的做法：① 只改提示词——本批禁止面，且提示词不保证模型行为；② 在 digest 注入处裁剪——用户逐字要求剥离发生在 report 被确定之前，且同步回执仍会带流水；③ 只丢 think / tool 两类时间线块——模型的叙述文本仍在，判据 1 不成立。

**设计档落点**

- `docs/core/design/ADVISOR-CONVERGENCE.md` §4.4（新增「报告定形：只载结论面」）：判据、锚点集、边界。
- 同档 §4.3：prior 的口径改成「上一轮定形后的报告（结论面，见 §4.4）」——报告本体变了，prior 取的就是它，不能留一句读作「含过程的原文」。
- 同档 §10 验证：验证项里加上报告定形的锚点判据；§11 边界补一句剥离与不完整族的分工（判定族只产尾，不产报告正文）。

**机制设计**

1. 报告装配点 = `thincoder-core/advisor/compaction.mjs` 的 `renderTimeline(timeline, tail)`：`runAdvisorToolLoop` 的每条出口都经它收尾（结论、空回复、中断、超时、轮帽、上下文上限），故剥离放在它里面，一处覆盖全部出口。它返回的值就是报告正文——`runAdvisorReview` 的 `final` 与异步的 `entry.report` 都取这个值（`run.mjs` 本批不改，只消费），早于 `.then` 定形（判据 4），注入器 `injectAsyncResult` 一字不改。
2. 剥离本体 = 同档新增导出 `stripProcessNarration(report)`：纯函数、零状态，与 `renderTimeline` 同档，不新建模块；`renderTimeline` 收尾时调用它。loop 里 `renderTimeline(timeline) || response.content.trim()` 的兜底支同样过它（该支可能拿到未经时间线的成稿）。
3. 结论锚点（三选一，闭集）：按行扫描，围栏内的行不参与；行必须是块首行（第 1 行，或上一行为空行），且满足其一——行首为 `|`（结论表头行）；以 `VERDICT:` 开头（判词行）；以 `ADVISOR_INCOMPLETE_PREFIXES` 任一条开头（宿主尾：超时 / 中断 / 空回复 / 轮帽 / 上下文上限 / 评审失败）。前缀表复用同档既有闭枚举，不另立第二份。
4. 行为：锚点在第 i 行且 i > 0 ⇒ 返回自第 i 行起的原文（去尾空白）；i = 0 或无锚点 ⇒ 原样返回（判据 3 的这一支）。锚点之后一字不改（判据 2）。
5. 只剥一次：结算面追加的宿主文案（陈旧前缀、D1 提示、失败结论块）晚于定形，不再过剥离函数；否则宿主文案会被当流水切掉。

**受影响文件（机读清单）**

```text
| 档 | 分拆方案 |
|---|---|
| thincoder-core/advisor/compaction.mjs | — |
| thincoder-core/advisor/loop.mjs | — |
| docs/batches/2026-11-25-advisor-report-narration-strip.test.mjs | — |
```

**分档核对**

- 量法 = `countContentLines`（`thincoder-core/agent-tools/batch-tier-gate.mjs`），本席实跑：`thincoder-core/advisor/compaction.mjs` 201 行、`thincoder-core/advisor/loop.mjs` 327 行（改前读数，均 ≤ 500 设计时线）。本批单测档为新建，落盘时按落盘长度计。两档都不越收口线 800，故机读清单第二列全为 —。
- 函数档：新增的 `stripProcessNarration` 是单函数外包一层行扫描，按 CODE-TIER §3 设计为 ≤ 50 行；`renderTimeline` 收尾多一次调用、loop 的兜底支多一次同样的调用，都不加分支。

**验收对照**

- A（判据 1）：本批单测档用例 1——喂「叙述 + 工具进度行 + 结论表 + 判词行」，断言结果首个非空白字符是 `|`。
- B（判据 2）：用例 2——用现成评审报告样本（结论表 + VERDICT 行）跑剥离，断言表行数与判词行逐字仍在。
- C（判据 3）：用例 3——已是结论面的输入与完全没有锚点的输入，两者都原样返回（字符串相等）。
- D（判据 4）：用例 4——直接驱动 `_runAdvisorToolLoop` 的 `seams.chat` 假实现（先叙述一轮且带工具调用，再给结论表），断言返回值首个非空白字符是 `|` 且不含叙述首句；并以 `git diff --name-only` 断言 `thincoder-core/agent-tools/subagent-async.mjs` 不在改动清单。
- E（判据 5）：`node test/run.mjs` 全绿；`node --check` 对两个改动代码档 OK。

**关键决策**

- KD1 剥离点 = 报告装配器 `renderTimeline`（`thincoder-core/advisor/compaction.mjs`），不在注入器。理由：用户逐字要求「代码从头开始就不要进」；装配器是全部出口的唯一收拢点，注入器留作纯搬运，异步与同步两条路一并覆盖。
- KD2 结论面按锚点切，不按启发式判「哪句像叙述」。理由：切错就丢结论（判据 2 的反面）；锚点是闭集、可机判，无锚点即不动（fail-open）。
- KD3 宿主尾也算锚点。理由：超时 / 中断的报告同样进 digest，前面同样挂满流水；尾行本就是结算面读的那一行。
- KD4 只剥一次，结算文案不再过剥离。理由：陈旧前缀与 D1 提示由宿主在定形后追加，二次剥离会把它们当流水删掉。

**影响面（如实记）**

- 剥离后以宿主尾开头的报告不再进 `runAdvisorReview` 的 `!startsWith("Advisor:")` 分支（引文校验与 `_lastAdvisorOutput` 写回）——超时 / 中断报告先前可能被写成下一轮的 prior，现在不会。方向与 `docs/core/design/ADVISOR-CONVERGENCE.md` §4.3「只有评审形态输出才作为 prior」一致。
- `settleAdvisorRun` 与 `design-token.mjs` 的清洗顺序不变：它们收的是已定形的报告，只加前缀与后缀，不再剥。
- `renderTimeline` 与 `thincoder-core/advisor/timeline.mjs` 的注释按新语义改写（原文写着「按真实位置保留评审过程」）——注释是产品文本，旧话留下就是第二份规则。

**边界（本批不做）**

- 不改提示词（`advisor-design.md` / `advisor-round1/2/3.md` 的措辞另议），不改 VSC 渲染，不改注入器与 `settleAdvisorRun` 的文案。
- 不追模型行为：模型若把叙述写进最后一条消息、且整篇没有锚点（纯散文结论），报告原样返回。「无结论可锚 ⇒ 不动」是这一支的处置，不猜切口。
- 重排报告内部顺序、压缩结论面、去重，都不在本批。

**扫查证据与新增面**

- 已查（本会话实读）：`advisor/loop.mjs` 的 `runAdvisorToolLoop` 以 `renderTimeline(timeline, tail)` 收尾；`advisor/timeline.mjs` 的 timeline 只记 think / text / tool 三 kind；`advisor/compaction.mjs` 的 `renderTimeline`、`advisorIncompleteMarker`、`ADVISOR_INCOMPLETE_PREFIXES`；`advisor/run.mjs` 的 `final` 出口；`agent-tools/advisor-settle.mjs` 的 `settleAdvisorRun`。
- 已查无：`docs/**` 内没有「叙述剥离 / 过程流水」的既有规则（`grep 过程流水|叙述|narration` 零命中）；`thincoder-core/advisor/**` 内没有同类剥离函数。
- existing：`thincoder-core/advisor/compaction.mjs` · name: `renderTimeline` · consumers: `advisor/loop.mjs`（报告装配）。existing：同档 `ADVISOR_INCOMPLETE_PREFIXES` · consumers: `advisorIncompleteMarker`。本批只在该档新增一个纯函数，不新立模块、不新立第二份前缀表。
- 数据断言：本设计的断言全部由源码与 §1 已交付读数判定，无需新取数据；本批不写任何新读数进状态文档。

**上抛项**

- 无待裁项。一条如实边界交设计评审：无锚点即原样返回，意味着纯散文结论的报告仍带流水。这是「不丢结论优先」的取舍，不是遗漏。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：已签发（pass）· 2026-11-25

    | # | Severity | Status | Evidence |
    |---|---|---|---|
    | 1 | 🟡 | New | `ADVISOR-CONVERGENCE.md` §4.4「以宿主尾前缀开头的行（超时、中断、空回复、轮帽、上下文上限、评审失败六族…）」；`compaction.mjs` `timeoutTail` 首行「partial findings (if any) are above」 |
    | 2 | 🟡 | New | 批档 §2「验收对照」E；仓根 `test/run.mjs` 头注「单元测试档住 `docs/batches/`、`node --test <档>` 直达，不进本收集面」；`AGENTS.md`「npm test # full suite (node test/run.mjs)」 |
    | 3 | 🟡 | New | 批档 §2「受影响文件（机读清单）」三行 vs 同段「影响面」的「`thincoder-core/advisor/timeline.mjs` 的注释按新语义改写」 |
    | 4 | 🔵 | New | `ADVISOR-CONVERGENCE.md` §4.4「六条出口由这一处覆盖」 vs `loop.mjs`「return renderTimeline(timeline) \|\| response.content.trim()」 |
    | 5 | 🔵 | New | `requirements/ADVISOR-CONVERGENCE.md` §2.1–2.4、§3、§7 无报告正文形态的需求点；§4.4 为唯一落点 |
    VERDICT: pass
    计数：🔴 0 · 🟡 3 · 🔵 2 · 未标 0

### 轮次 2（评审子代理）

**轮次（代码交付验证）**

    | # | Severity | Status | Evidence |
    |---|---|---|---|
    | 1 | 🟡 | New | `compaction.mjs` `isConclusionAnchor`「if (line.startsWith("|")) return true」 vs `stripProcessNarration` 的块首判定「lines[i - 1].trim() !== ""」；本批档 §3 轮次 1 表行 `| 1 | 🟡 | New |`（4 列缩进） |
    | 2 | 🟡 | New | `compaction.mjs` `timeoutTail`「partial findings (if any) are above」 vs `stripProcessNarration`「return i === 0 ? text : lines.slice(i)」——§1 已裁（#1，进 §6），此处只留痕，不重开 |
    | 3 | 🟡 | New | 本批档「## §5 实施记录（eng-coder）」下无正文（下一行即「## §6 验证与收口（父代理）」），验收 E 与判据 4 的运行读数无记录 |
    | 4 | 🔵 | New | 单测档「判据 4 补」用 `["diff", "--name-only", "HEAD"]`：提交后为空、未跟踪档不进 diff |
    | 5 | 🔵 | New | `loop.mjs`「renderTimeline(timeline) \|\| stripProcessNarration(response.content.trim())」；单测档判据 4 的假 chat 恒走 `req.onToken(TABLE)`，兜底支无用例 |
    | 6 | 🔵 | New | 单测档头注「批次单测档（收口随批删除）」——新行为无长寿覆盖 |
    VERDICT: pass
    计数：🔴 0 · 🟡 3 · 🔵 3 · 未标 0

## §4 用户批准（主 agent）

- **批准对象**：`thincoder-core/advisor/compaction.mjs` 新增 `stripProcessNarration` 与 `isConclusionAnchor`、`renderTimeline` 定形调用；`thincoder-core/advisor/loop.mjs` 兜底支同过剥离；`thincoder-core/advisor/timeline.mjs` 注释改写。注入器 `subagent-async.mjs` 与 `advisor/run.mjs` 零改动。设计逐字见 §2 与 `ADVISOR-CONVERGENCE.md` §4.4「报告定形：只载结论面」。
- **用户原话（逐字）**：「我真服了，我现在的要求很明确，过程流水不要拼进report，代码从头开始就不要进。」（2026-11-25 13:49，本批开批依据）；「自动跑完」（2026-11-25 14:10，批级授权范围 = 本批全程）。
- **批准链（判据源）**：开批 #17 → eng-designer #3 交 §2 与设计档 → 设计评审 reviewId 4 **通过**（🔴 0 · 🟡 3 · 🔵 2，token 签出）→ eng-coder #5 交回 `clean`（§5 3785 字符，`实施完成`）。
- **批准结论**：批准本批设计为实施依据，本段由主 agent 于收口补记。§4 只此一处内容。

## §5 实施记录（eng-coder）
**状态行**：实施完成



**交付摘要**：在报告装配器 `renderTimeline`（`thincoder-core/advisor/compaction.mjs`）收尾处新增纯函数 `stripProcessNarration(report)`。

它按行扫描、围栏内行不参与、只看块首行，命中闭集锚点（行首 `|` / 行首 `VERDICT:` / `ADVISOR_INCOMPLETE_PREFIXES` 任一前缀）即从该行起返回原文；锚点在首行或整篇无锚点则原样返回。`loop.mjs` 的成稿兜底支同样过它。

注入器 `subagent-async.mjs`、`run.mjs`、`settleAdvisorRun`、`design-token.mjs` 一字未改。

**改动清单（声明面核对）**

| 档 | 改动 | 声明面 |
|---|---|---|
| `thincoder-core/advisor/compaction.mjs` | 新增 `stripProcessNarration` + 私有判定 `isConclusionAnchor`；`renderTimeline` 收尾调用剥离；头注与 `renderTimeline` 注释按新语义改写；删掉一段悬空的 `describeToolArgs` 旧注释（该函数已不在本档，旧文紧贴新注释会读成同一函数的第二份说明） | §2 机读清单 ✓ |
| `thincoder-core/advisor/loop.mjs` | import `stripProcessNarration`；兜底支 `renderTimeline(timeline) ‖‖ response.content.trim()` 改为 `‖‖ stripProcessNarration(response.content.trim())`，并补三行注释说明该支从未过时间线 | §2 机读清单 ✓ |
| `thincoder-core/advisor/timeline.mjs` | 注释按新语义改写（旧句「the persisted record must show the review process … at its real positions」退场） | **声明面外**：`§1` 评审裁决 #3 明确把本档纳入改动面，`§6` 需在机读清单补一行 |
| `docs/batches/2026-11-25-advisor-report-narration-strip.test.mjs` | 新建批次单测档，7 例（A / B / C / D / D 补 2 例 / 宿主尾锚点 1 例） | §2 机读清单 ✓ |

**读数（可复跑）**

- `node --test docs/batches/2026-11-25-advisor-report-narration-strip.test.mjs` → `tests 7 · pass 7 · fail 0`。
- `node test/run.mjs` → `tests 273 · pass 273 · fail 0`（三个代码档定稿后跑的一次；其后只改批次单测档，该档不进 `test/integration` 收集面）。
- `node --check` 四档（`compaction.mjs` / `loop.mjs` / `timeline.mjs` / 单测档）→ 全 `Syntax: OK`。判据 E 的措辞按**三个代码档**读：评审 #3 让 `timeline.mjs` 入面，原文写「两个改动代码档」已不足数。
- `countContentLines`（`thincoder-core/agent-tools/batch-tier-gate.mjs`）：`compaction.mjs` 225 · `loop.mjs` 330 · `timeline.mjs` 26 · 单测档 89 —— 收口线 800 之下；函数档 `stripProcessNarration` 12 行、`isConclusionAnchor` 5 行（≤ 50）。
- 反向读数（先证明改造前会红）：同一「叙述 + 工具进度行 + 结论表」输入，改造前首字符 = `I`，改造后 = `|`；兜底支同形读数 `{"preChangeFirst":"I","nowFirst":"|"}`。
- `git diff --name-only HEAD` 内无 `thincoder-core/agent-tools/subagent-async.mjs`；单测档另有一条结构断言：注入器源码不含 `stripProcessNarration`。

**决定披露（实现轮自裁点）**

| 决定点 | 处置 | 依据 |
|---|---|---|
| 剥离点只在装配器 | `renderTimeline` 收尾一处，六个出口同收 | KD1 / §2 机制 1 |
| 锚点判定用**未 trim** 的原始行（列 0 起判） | 按 §4.4「行首为 `\|`」的字面实现 | 设计 §4.4；见边界 ① |
| 兜底支也剥 | `stripProcessNarration(response.content.trim())` | §2 机制 2 + §1 评审 #4 |
| 空回复文案不另剥 | 它是宿主串、本身即结论形态，产生点在 `renderTimeline` 之外 | KD4（只剥一次） |
| 悬空旧注释删除 | 注释是产品文本，留下即第二份规则 | §2 影响面「注释按新语义改写」同一条理 |
| `i > 0` 起保留、去尾空白 | `lines.slice(i).join("\n").trimEnd()` | §2 机制 4 |

**已知边界（如实记，本批不改）**

1. **缩进结论表不锚**：锚点判据用原始行 `line.startsWith("|")`，同一函数的块首判据那条却用 `lines[i - 1].trim()`。

   模型若把结论表整体缩进（1–3 空格），表行不成锚点 ⇒ 循环走完 ⇒ 原样返回，报告仍以叙述开场。方向安全（不切内容）但静默。

   内部代码评审提为 🟡、未判 must-fix。改成 `trimStart()` 会放宽评审已封的锚点语义，属**设计变更**，本席不擅自改 —— 交主 agent 裁（要改则走设计档一次修订 + 再评审，不动本段代码）。

2. **超时 / 中断的散文式部分发现被切**：模型只写了散文（没有表）就撞墙时，唯一锚点是宿主尾，`lines.slice(i)` 只留尾，而尾文案本身写着「partial findings (if any) are above」。

   `§1` 评审 #1 已裁「本批不改尾文案，作 §6 遗留记明」，故本批不改代码，只在此记明。

3. **长期覆盖为零**：批次单测档在 `docs/batches/**`，收口随批删除、也不进 `test/integration` 收集面 ⇒ 新行为无长期用例。是否需要长期用例交 `§6` 决定，本席不擅自新增永久测试。

**内部审计与代码评审（同一会话内闭环）**

- **探索式偏离审计（explore 子代理，1 轮）**：0 阻断 · 1 PARTIAL（判据 D 的 `git diff --name-only` 当时只跑成一条命令读数、没写进单测档）· 4 条 note（判据 E 措辞按两档读、`timeline.mjs` 属裁决 #3 入面、`§5` 尚空、`§4.4` 未提兜底支这第七个点）。处置：git 断言 +「注入器不引剥离函数」结构断言写进单测档；另补兜底支用例（原无覆盖）；`§4.4` 不提兜底支交 `§6`（设计档评审后冻结，不在本席笔面）。
- **代码评审（advisor `type="code"`，1 轮）**：`VERDICT: pass` · 🔴 0 · 🟡 3 · 🔵 3。
  - #1 🟡 缩进表不锚 — 未 must-fix，未改代码，见边界 1，交主 agent 裁。
  - #2 🟡 超时散文部分发现被切 — `§1` #1 已裁，见边界 2。
  - #3 🟡 `§5` 当时为空 — 本段即应答。
  - #4 🔵 git 断言在收口后被提交掏空 — 已补结构断言（读注入器源码不含 `stripProcessNarration`）。
  - #5 🔵 兜底支无用例 — 已补「兜底支（成稿没进时间线）同样过剥离」，并取反向读数。
  - #6 🔵 批次单测档收口删除 ⇒ 长期零覆盖 — 见边界 3，交 `§6`。
- **终态**：`clean` —— 2 轮（审计 1 + 代码评审 1），同轮内修完 #4 / #5 与那条 PARTIAL，复跑 `7/7` 绿；剩余 3 条全部落在设计变更或收口决定面，已逐条登记，无「待修未修」项。

**落地核对：无**

## §6 验证与收口（父代理）

- **验收判据读数（父代理独立跑，2026-11-25 14:50）**
  - **A 剥离函数在位且被调用**：`compaction.mjs` 导出 `stripProcessNarration` 与内部 `isConclusionAnchor`；`renderTimeline` 末尾 `return stripProcessNarration([body, tail].filter(Boolean).join("\n\n"))` —— 实测该行文本确在。
  - **B 报告以结论面为首**：分批单测「判据 1 剥掉流水后首个块首行以竖线开头」通过。
  - **C 无锚点时原样返回（fail-open，不丢结论）**：分批单测「判据 3：已是结论面 / 无锚点 / 只有围栏内表行的报告原样返回」通过。
  - **D 注入器未被改**：`git diff --name-only HEAD` 对 `subagent-async`、`advisor/run.mjs`、`advisor-settle`、`design-token` 四串 **NOT_TOUCHED**；分批单测另有「判据 4 补：注入器 `subagent-async.mjs` 不在改动清单，且不引剥离函数」通过。
  - **E 分层验证**：分批单测 `node --test docs/batches/2026-11-25-advisor-report-narration-strip.test.mjs` = **tests 7 / pass 7 / fail 0**（593.8ms）；全量回归 `node test/run.mjs` = **tests 273 / pass 273 / fail 0 / duration_ms 112085.8329 / exit 0**（日志 `.thincoder/tmp/parent-close-17.log`）。
  - **F 语法**：`node --check` 三档（`compaction.mjs` / `loop.mjs` / `timeline.mjs`）全部 OK。
- **改动面（`git diff --numstat HEAD`）**：`compaction.mjs` 37+/13−、`loop.mjs` 5+/2−、`timeline.mjs` 4+/4−；分批单测档 1 个（本批新增，收口删除）。
- **评审五条的落处（全部未改设计档，按纪律进本段）**
  - **#1 🟡 尾锚点会切掉散文结论、与 `timeoutTail` 的「partial findings (if any) are above」措辞矛盾**：成立，**本批不改该文案**，进遗留。
  - **#2 🟡 验收 E 应跑分批单测而非全量**：已照办，两个都跑（见判据 E）。
  - **#3 🟡 §2 机读清单漏 `timeline.mjs`**：实施已纳入改动面（4+/4−），此处补记受影响文件清单加入 `thincoder-core/advisor/timeline.mjs`。
  - **#4 🔵 `loop.mjs` 兜底支不过装配器**：已接，`return renderTimeline(timeline) || stripProcessNarration(response.content.trim())`；分批单测「判据 4 补：兜底支（成稿没进时间线）同样过剥离」通过。
  - **#5 🔵 需求档无对应需求点**：成立于事实；来处 = 用户 2026-11-25 13:49 原话与台账 #17，本批不动需求档。
- **实施席上抛的一条边界（父代理裁定：接受，记为边界）**：`isConclusionAnchor` 用 `line.startsWith("|")` 判锚，块首则用 `lines[i-1].trim() !== ""`；**缩进 1–3 空格的 Markdown 表格因此不被锚定，报告原样返回**。接受理由：这是 fail-open（不切即保留原文，不丢结论）；扩展锚点等于改已封判据面、须重走复评；实测样本的结论表均顶格。遗留一条：缩进表格不剥离。
- **本批单测档**：`docs/batches/2026-11-25-advisor-report-narration-strip.test.mjs`（7 例）已随收口删除。
- **落地核对：无** —— 本批未使任何设计句为假；`ADVISOR-CONVERGENCE.md` §4.4 新增段即本批设计，代码与之相符。
- **文档机检**：`doc_check(mode:"gate")` 于本档与 `ADVISOR-CONVERGENCE.md` → PASS。
- **遗留清单（交用户裁是否开行）**：① 缩进 1–3 空格的结论表不剥离；② `timeoutTail` 的「above」措辞与尾锚点切散文结论的组合；③ 批 #16 档仍 `进行中`（读数已交付，收口方式待定）。
