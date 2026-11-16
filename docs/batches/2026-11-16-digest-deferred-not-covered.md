# 2026-11-16 · digest-deferred-not-covered
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-16 · 来源 = 来源 = 用户 2026-11-16 在 VSC 端试用发现：eng-coder 交付后消化轮跑偏、报告义务丢失；用户指令「起。」。
> 台账 = #2506（— · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-16
批起 sha = f05df00c84071339ee1e8f06f78846eb2f0d68d4
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

**覆盖账** = #2506

## 用户原话与已定决定

- **已定决定**：本批修「消化账把 deferred 判成覆盖」这一机制缺陷，改动面限于核侧三处（覆盖判据 · 投递门控 · 账目要求行文案），不碰三端挂起窗口实现 · 用户原话：「它跑一个eng-coder返回的时候，异步消化的过程跑偏了，去做主会话里的事情了，导致把该消化的任务搞丢了，你分析一下原因，给个解决方案。」 · 时间：2026-11-16 15:07
- **已定决定**：开工授权 · 用户原话：「起。」 · 时间：2026-11-16 15:09

## 缺陷事实（本会话实读，非转述）

故障会话 `C:\Users\liwei\.thincoder\sessions\4711d71cb4b63e98e72f806b20aaab345339091e.json.12`（VSC 端，slot 12），时序与原文：

| 时刻 | 事件 |
|---|---|
| 14:53:52 | eng-coder `#6` 报告注入 history，正文自述「AC-6 未做、§3.3 括号记录存疑」 |
| 14:54:19 | 消化轮输出，同一段正文里既写 `[digest-ack #6] digested — …上抛两条如实报告：AC-6 未做…`，又写「等附件这条需求定了我就去核那一批」 |
| 14:54:21 | 消化轮 end 帧，`pendingN` 归零 |
| 14:59:10 | 用户问「你刚才那个数据库补索引的活干完了吗？」 ⇒ 主 agent 这才发现 §6 未写、AC-6 未做 |

**关键**：模型在同一份输出里同时给了「已消化」与「推迟」两个相反信号，系统采信了前者。

## 机制根因（三处代码坐标，符号名定位）

| 处 | 现状 | 后果 |
|---|---|---|
| `coversDigestId`（`thincoder-core/agent/digest-account.mjs`） | 只判「某行同时含 `[digest-ack` 与 `#<id>`」；该函数自己的注释写着 `disposition / 要点 / 原因不参与机检` | `deferred`（明说未处理）与 `digested` 同等判为覆盖 |
| `accountDigestRound`（同档） | 覆盖 ⇒ `splice` 离容器 + `releaseSettledEntry`；未覆盖才 `_daMissRounds += 1` | 写 `deferred` 等于当场销账，永远走不到 `DA_MISS_LIMIT = 4` 的升级支 |
| `shouldDeliverEntry`（同档） | `_daDelivered === true` ⇒ 恒跳过（投递恒一次，`digest-retry-amplify` 批定） | 离容器后不再投递 ⇒ 下一次消化轮里连报告正文都不在上下文 ⇒ 任务彻底消失 |
| `DIGEST_ACCOUNT_DOMAIN`（`thincoder-core/agent/helpers.mjs`） | 明写两形可选：`digested — <key points>` (handled) ∥ `deferred — <reason>` (not handled) | 提示词承诺「可以推迟」，机制却把推迟记成「已处理」——两处对同一件事说法相反 |

结论：不是模型遗忘，是**机制把「我推迟了」记成「我处理完了」**，且销账后不重投，无从追回。

## 本批不做（边界）

- **不改三端挂起窗口**（`thincoder-vscode/src/extension/suspension.mjs` 等）：帧的收发与起跑/收尾结构与本缺陷无关，本批零改动。
- **不改投递恒一次的既有裁定本身**：`deferred` 后的重投是**有界**的（至多 `DA_MISS_LIMIT` 轮，到期升级），不是退回无界重投回路。设计须写清这两者的区别。
- **不做「消化轮只许做一件事」的轮级隔离**：成本高、边界模糊。本批用「推迟会被退回」让模型自己承担后果。

## 调研

- **库内 = 已查**：`digest-account`（覆盖判据 / 投递门控 / 见账 pass / 升级四步）· `helpers` 的 `DIGEST_ACCOUNT_DOMAIN` · `agent/suspension` 状态机（用户输入优先于消化轮）· `run-start` 的投递账与注入 · 故障会话 history 的 `#9353`/`#9354` 原文 → 三处根因如上表，无第四处。
- **库外 = B 类**：改动面 = `thincoder-core/agent/digest-account.mjs` · `thincoder-core/agent/helpers.mjs`（+ 本批单测档）；外部断言 = 零。

## 设计落地坐标（父侧实读，省设计席一轮搜索）

**真身档**：`docs/core/design/AGENT-LOOP-ASYNC-POOL.md`（标题「后台异步池与消化」），相关小节：

| 小节 | 现文 | 与本批的关系 |
|---|---|---|
| §8.1 三阶段 | delivery ∕ accounting ∕ settlement | 改动落在 settlement 与 delivery 交界 |
| §8.2 账目 | 「`[digest-ack #id] digested — …` 或 deferred。机械检查只确认标记和 id 覆盖，**不判断处理质量**」 | **该句就是缺陷的成文化**，须改写为「读处置词，deferred 不算覆盖」 |
| §8.3 升级 | 未签收积 4 轮升级四步 | `deferred` 走这条支即 `DA_MISS_LIMIT` |
| §9.1 规则 | 「报告只首投一次。注入失败未标 delivered 时可重试；**已投递未签收不重复投放**」 | `deferred` 后的有界重投要在此处开例外并写清与无界回路的区别 |

**既有条款冲突，设计席必须正面处理**：§8.2 与 §9.1 都是成文规则，本批要改的是它们本身，不是绕过它们。设计须给出改后条文，并在 §2 说明为何「有界重投」不等于被 `digest-retry-amplify` 批退场的「无界重投回路」。

**顺带一处既有漂移（非本批所造）**：`thincoder-core/agent/digest-account.mjs` 头注引的是 `AGENT-LOOP-ASYNC-POOL.md §6.31`，而该档顶层节止于 §10、无 §6.31；真身在 §8 族。已并入本批条目 4。

## 父侧核验：§2 第七节「集成增量 0/0/0」判错，推翻（2026-11-16 15:20）

设计席的结论建立在一次「关键词搜索零命中」上，而检索词选错了。实读三处：

**① 故事存在，只是措辞不同。** `test/RTM.md` 故事索引第 CLI 18 行原文：

> `| CLI 18 | 一条后台报告只投递一次，未签收时才升级 | loop | 有 | 缺 | 缺 |`

三值表头原文：「`有` = 盘上存在对应集成用例」。搜 `digest|消化|异步` 零命中是真的，因为该故事叫「后台报告…投递一次」——**零命中是检索词的问题，不是不存在**。

**② 用例存在，且在护的正是本批要改的机制。** `test/rtm/loop.md` 的「CLI 18」节，用例 18-1 目的原文：

> 一条后台报告在会话里出现一次之后**不再被注入**——空回合不把它再推一遍；未签收累积到上限才升级（终局披露一次 + 一条 UNSETTLED 提醒），此后零自动投递。

**③ 设计席给的不做理由（「装配它要端侧挂起窗口夹具」）是错的。** 用例 18-1 的驱动方式原文：`置 `_daSession`，把一条未投递条目放进 `_pendingAsyncResults`…逐轮 `runAgent(agent, "", {}, { autoTurn: true })``，落档 `test/integration/digest-empty-round.test.mjs`。全程 `createAgent` + `runAgent` + 本机假 SSE 端点，**零端侧夹具**；`_daSession` 是 agent 上的普通字段。

### 裁决

| 项 | 裁定 |
|---|---|
| 既有用例 18-1 | **保持通过，不改断言**。它的场景是空回合（`output == null` ⇒ 处置 `null`）⇒ 新设计下仍是「计轮、投递账不动、零重投」。设计席须在 §2 写明这条**向后兼容不变性**，它是改动的安全边界证明 |
| 故事标题与目的措辞 | **改 1**。「只投递一次」在新设计下已非绝对真（显式 `deferred` 是唯一例外），须改成带例外的表述 |
| 新增用例 | **增 1**。`deferred` ⇒ 下一轮重投 ⇒ 积满上限升级。夹具同 18-1（同一 `runAgent` 驱动，桩改为回一段含 `[digest-ack #N] deferred — …` 的正文），**不新建夹具** |
| RTM 三值 | CLI 列由 `有` 保持 `有`；故事标题改后不新增故事行，故不增矩阵行 |

集成增量订正为 **改 1 · 增 1 · 删 0**。第九条验收（AC-8）补：既有 18-1 在新码上仍全绿，是「沉默不重投」未被破坏的读数。

### 另两条

- **spawn `files` 路径是父侧笔误**，设计席报告属实：应为 `thincoder/thincoder-core/agent/digest-account.mjs` 与 `.../helpers.mjs`。本批实施派单已用正确路径，批档不为此改动。
- **两族悬空锚：父侧实读订正（第二次，前稿仍不完整）**。原写「三档引 `AGENT-LOOP-SUBAGENT.md §6.31`」——该全限定串全核**零命中**，不实，已撤回。实扫下来是两族：
  ① **`§6.31*` 族**（消化账务）——全核 **16 档**命中，真身 = `AGENT-LOOP-ASYNC-POOL.md §8`。`digest-account.mjs` 21 处最多，次为 `run-stages.mjs` 8 · `run-start.mjs` 6 · `suspension.mjs` 5 · `async-settle.mjs` 4 · `subagent-actions-query.mjs` 4，另 `turn-loop.mjs` 2 · `escalate-async.mjs` · `subagent-async.mjs` · `subagent-panel.mjs` · `helpers.mjs` · `completion.mjs` · `i18n.mjs` 各 1–2 处，`provider/` 三档（`anthropic` ∥ `google` ∥ `responses`）各 1–3 处（均标 `§6.31.7 F-DA5` finishReason 归一条）。
  ② **`§6.7.x`／`§6.8`／`§6.9`／`§6.10`／`§6.12`／`§6.32.6` 族**（子代理与挂起）——`subagent-async.mjs` 19 处、`subagent-panel.mjs` 5 处、`run-start.mjs` 6 处（含 `D-S6` 那处），真身待另批定。
  两份档顶层只到 §11 ∥ §10，且 §6 均无子节（`AGENT-LOOP-ASYNC-POOL.md` 的 §6 是「中止丢弃」）⇒ 上述引用**全是悬空锚**。**成规模的既有漂移，非本批所造**：本批按条目 4 只收 `digest-account.mjs` ∥ `helpers.mjs` 两档 + 本批集成档头注，其余父侧收口记 `§6`、另批扫。

- **已定决定**：消化轮跑偏的**根因**并入本批，与 `deferred` 判据（果）同一批评审 · 用户原话：「A」 · 时间：2026-11-16 15:18
  - 只修果不修因的代价：设计档 §8.2 已明写「模型把一次推迟写成 `digested`，机制看不到，也不会替它改判」——AUTO 档缺射程句正是让模型跑偏、并把「等…再核」写成 `digested` 的那处缺口，两个一起改才算闭合。
  - 根因落点（父侧实读）：`run-start.mjs` 注入条件 `if ((autoTurn || upstreamTurn) && !agent.autoApprove)` ⇒ AUTO 档整段域文本不注入；`helpers.mjs` 的 `DIGEST_ACCOUNT_DOMAIN` 上方注释自述「manual 域文本只覆盖手动档 ⇒ 要求行独立常量承载，避免 AUTO 轮无要求」——补进去的是「要求」，不是「射程」。
  - 改法方向（设计席裁定）：AUTO 档另给一版域文本，保留射程（没人在等 ∕ 只做整理 ∕ 写完即收），去掉 `mechanically enforced` 这句声明——AUTO 档工具全放行（`dispatch.mjs` 的 `|| agent.autoApprove` ∥ `subagent-spawn.mjs` 的 `childPermission = async () => true`），那句话在 AUTO 档确实不成立。换文本，不丢文本。
  - **「当初为不说假话而整段不注入」是父侧推断，已撤回**。git 实测：`942d40ea`（core 首批提交）同时引入 `AUTO_TURN_DIGEST_DOMAIN` 与 `!agent.autoApprove`，注释标 `digest D-S6 manual tier`；`D-S6` 在 `docs/` 零命中；该提交信息为批量 build-out，未提此事；无任何批档记录该决定。**没有证据表明存在过一次「取舍」**，更像 AUTO 档从一开始就没被写过域文本。设计席按「补一条从未落过文档的规则」写，不要按「修正一个错误决定」写。
- **设计缺口**：`AGENT-LOOP-ASYNC-POOL.md` 全文对「自动回合域文本」零落点（实查 `域文本|turnDomain|organize only|autoApprove|自动回合` 五词零命中）⇒ 规则只活在常量注释里，所以这个洞活到今天。本批须新增一节承载，并按 D1 判落点。
- **线索（不入本批）**：`helpers.mjs` 注释引 `AGENT-LOOP-ASYNC-POOL.md §6.8`，而该档 §6「中止丢弃」无子节 ⇒ 与设计席所报同族悬空锚同源，另批扫。

**派单坐标（父侧已实读，设计席不必重查）**

- 五个域常量同在 `thincoder-core/agent/helpers.mjs`：`AUTO_TURN_DIGEST_DOMAIN`（普通档）、`AUTO_TURN_DIGEST_DOMAIN_ENG`（工程档）、`DIGEST_ACCOUNT_DOMAIN`（两档同发）、`UPSTREAM_TURN_DOMAIN`、`TIMER_TURN_DOMAIN`。四者都带射程守卫，其中 `TIMER_TURN_DOMAIN` 是唯一不依赖「机械拒」措辞的射程句，可作措辞参照。
- 注入三点同在 `thincoder-core/agent/run-start.mjs`：注入条件 `if ((autoTurn || upstreamTurn) && !agent.autoApprove)`、档位选择序（`upstreamTurn ? … : timerTurn ? … : (engineering === true ? ENG : 普通)`）、以及随后的 `history.push({ role: "user", content: …, transient: true })`。
- 设计档落点由设计席定，约束两条：归 `§8 消化账务` 族（消化轮是本缺口的发生处，读 §8 的人必须能撞见它）；不得与 `§8.1 三阶段`、`§9.1 规则` 重复（D2 单源，重复即两版规则）。
- 需求层：若本批新规则需在 `docs/core/requirements/AGENT-LOOP.md` 落一条，设计席写进 §2 上抛项——需求档是主 agent 的笔，设计席不写。
- 单测面：本批新增的 AUTO 档断言必须能在现码上变红（现码整段不注入），设计席在 §2 用例表标出红侧判据；手动档零回归另立一格。

**父侧裁定（`#6` 上抛两项）**

- **需求层冲突：已落，需求档是我的笔。** `docs/core/requirements/AGENT-LOOP.md §4.3` 原句「同一报告不反复重投。」与本批 `§9.1` 的显式 `deferred` 有界重投直接冲突，已改为「…唯一例外：模型显式声明『本轮未处理』（`deferred`）时，该条在下一个系统轮重投一次，至多累积到未签收上限即升级——**沉默不触发重投**，未表态按零重投处理。」补「沉默不触发」是必须的：它是 `18-1` 用例（空回合零重投）保持为真的需求层依据，也是那条向后兼容不变性的源头。
- **自动回合射程不单列需求条：裁定不单列，与设计席倾向一致。** 需求层装业务可观察结果；「消化轮该被告知射程」是提示词面规则，不产生可观察结果差异，落在设计档 `§8.6` 即足。若将来有用户可感知的「消化轮跑了不该跑的事」，那时它才成为需求。
- **`§2` 里「三档引 `AGENT-LOOP-SUBAGENT.md §6.31`」一句按父侧实读作废**（全核零命中），已派 fix round 就地改正；`.mjs` 注释坐标的收正范围不变（仍只收 `digest-account.mjs` ∥ `helpers.mjs` 两档真身）。

- **已定决定**：评审 #13 文档面四条由本节下达可执行目标（`§6` 的处置表只是记账，不是任务书——上一轮设计席因此读成 `§3` 轮次 4 而去判归属）。 · 用户原话：「A」（裁定交付后统一补） · 时间：2026-11-16 17:02

**R1（finding 1，🟡）** —— 落点：`§2 §3.1` 那句「`deferred` 压过 `digested` 的理由：依据 … §1『模型在同一份输出里同时给了「已消化」与「推迟」两个相反信号，系统采信了前者』」。

- 问题：`§1` 那次事故只有**一处** ack（`digested`）＋散文里一句推迟，不是两个处置词同场。
- 佐证：设计档 `§8.2` 的边界句「模型把一次推迟写成 `digested`，机制看不到，也不会替它改判」正好否掉这条引据。
- 目标：引据换成可复现路径——批起快照 `coversDigestId` 对同时含两种 ack 词的同 id 输出返回 `true`（`§5` 红侧读数已有此条）。
- 目标二：点明 `§1` 事故形态机检看不见，属保守侧规则管不到的另一类。

**R2（finding 3，🔵）** —— 设计档 `AGENT-LOOP-ASYNC-POOL.md` `§8.2`「读词位置定死」段补 id 扫描起点：id 须出现在本行首个 `[digest-ack` 之后（`digestDisposition` 自此起扫），标记之前出现的 id 不算表态。

**R3（finding 5，🔵）** —— `§2 §七` 的 `CLI 18-2` 条补齐两项：它服务哪条需求（`AGENT-LOOP.md §4.3` 的 `deferred` 例外）、用户进入口（CLI 会话里一条后台报告被投递之后的连续消化轮）。

**R4（finding 6，🔵）** —— `§2 §九` 补一行先例坐标：设计档小节 ∥ 先例批 `digest-retry-amplify` ∥ 采用点（`shouldDeliverEntry` 单分支判定不变）与偏离（有界重投）的持久理由，指向 `§3.3`。

**禁止面**：不动 `helpers.mjs` 三处 `§6.8`（`§1` 裁定另批）；不动任何代码档；不改设计档 `§8.2` 既有四条判定与 `§9.1` 三句；不重写 `§2 §十一`。

**R5（R1 的未完成部分）** —— `§2 §六 决策 2` 现文「两词同场按 `deferred` 判：该场景有实测依据（§1 关键行），机检取保守侧；不追求判意图」。

- 问题：`R1` 已把 `§3.1` 的引据换成可复现路径，这句仍把同一支挂回 `§1` 关键行，与 `§3.1` 现文相反——同一档内两处对同一支给出两个出处。
- 目标：删去「（§1 关键行）」，改为指向可复现路径（批起快照 `coversDigestId` 对同 id 两词同场返回 `true`，见 `§3.1` 与 `§5` 红侧读数），并保留「机检取保守侧；不追求判意图」。
- 范围限定：只改本节这一行。`§1` 记事行、`§十二` 落地表、`§六 不修` 清单、`§5` 读数行里提到 `§1` 事故的表述一律不动——那些是「记录这件事发生过」，本就要提 `§1`。

## §2 批次任务与设计（eng-designer）
**状态行**：设计完成

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内三列表（表头 | 档 | 分拆方案 | 行数 |、分隔行 |---|---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — | <该档在批起快照上的内容行数> |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。第三列：该档在批起快照上的内容行数（量法 = `countContentLines`），快照里没有这一档写 `新`>

### 一、本批条目（覆盖 #2506）

| # | 条目 | 出处 | 落点 |
|---|---|---|---|
| 1 | 覆盖判据读处置词：只有 `digested` 算覆盖，`deferred` 不算 | §1 已定决定① · §1 缺陷事实 14:54:19 行 | `thincoder-core/agent/digest-account.mjs` |
| 2 | 投递门控开一个有界例外：显式 `deferred` 的条目下一系统轮重投，至多 `DA_MISS_LIMIT` 轮，到期升级 | §1 已定决定① · §1 边界② | 同档 `accountDigestRound` |
| 3 | 账目要求行文案与机制对齐：写明 `deferred` 不销账、会被重投、到期升级 | §1 已定决定① · `DIGEST_ACCOUNT_DOMAIN` 现文（helpers.mjs） | `thincoder-core/agent/helpers.mjs` |
| 4 | （并入）两档注释里悬空的 `§6.31` 系改指真身节（§8 族），同族头注一并收正 | §1「顺带一处既有漂移」 | `digest-account.mjs` ∥ `helpers.mjs` ∥ 本批集成档头注 |
| 5 | 消化轮跑偏的根因：AUTO 档补齐消化轮域文本（保留射程三句，措辞去掉机检声明） | §1 已定决定 · 用户原话「A」（15:18 并入根因） | `helpers.mjs`（两枚新常量）· `run-start.mjs`（注入支） |
| 6 | 要求行重投措辞与门控同义：`next digest round` 改为「下一系统轮」——门控只看 `autoTurn`，复位后任何系统轮（消化 ∥ 上行 ∥ timer）都重投 | §3 轮次 2 finding 10 · §6 修正清单 A1 | `thincoder-core/agent/helpers.mjs` |
| 7 | 域文本注入块头注的 `§6.8` 悬空锚改指 `§8.6`（真身 = 自动回合域文本） | §6 修正清单 A2 | `thincoder-core/agent/run-start.mjs` |
| 8 | `coversDigestId` 保留导出，注释写明它是导出面兼容壳、当前无生产调用者 | §6 修正清单 A3 · 本档 §3.1 实读 | `thincoder-core/agent/digest-account.mjs` |
| 9 | `test/rtm/loop.md` 的 `## CLI 18.` 节注「三态」改「两态」（枚举两根行、两种处置：正常 · 边界） | §6 修正清单 A4 · §3 轮次 2 finding 9 | `test/rtm/loop.md` |

**边界（照 §1，逐条不越）**：三端挂起窗口零改动 · 不做「消化轮只许做一件事」的轮级隔离 · 不做处理质量机检 · 投递恒一次的裁定本身不改（只在 `deferred` 上开一个有界例外）· AUTO 档只覆盖消化轮（上行 ∥ timer 轮域文本本批不动：无实测场景）。

### 二、设计档落点（本轮已落笔，条文即当前态）

`docs/core/design/AGENT-LOOP-ASYNC-POOL.md`：

| 节 | 改后条文要旨 |
|---|---|
| §8.1 三阶段 | accounting 一句改为「按处置词判覆盖（§8.2）」；原重复的投放门控句删除，改为指向 §9.1（同一规则不住两处） |
| §8.2 账目 | 四条判定 + 一行能力边界：`digested` 才覆盖；`deferred` 不覆盖且复位投递账；无处置词与零痕迹只计轮不重投；两词同场按 `deferred` |
| §8.6 自动回合域文本（新节） | 域文本承载消化轮射程（没人在等 ∥ 只做整理 ∥ 写完即收）；两个批准档各一版，差别只在「凭什么叫人收手」——手动档可写机检拒，AUTO 档写「限的是本轮目的，不是权限」；工程档只换第 2 项；AUTO 档只覆盖消化轮 |
| §9.1 规则 | 首投一次原句保留，新增「唯一例外 = 显式 `deferred`」及其有界性，并写明与退场的无界回路的三点区别 |

### 三、机制设计

**3.1 处置词解析（单点，新增）** `digestDisposition(output, id)` → `"digested" | "deferred" | null`。

| 情形 | 判定 |
|---|---|
| 行含 `[digest-ack` 且含 `#<id>`（词界 = 后随非数字） | 沿用现判据，不变；行内扫全部出现位 |
| 该 id 之后**最近的那个** `]` 之后的第一个词 | `digested` / `deferred` 各归其值；别的词或缺失 ⇒ `null`（与缺词同判） |
| 同一 id 出现多行 | 任一行 `deferred` ⇒ `deferred`；否则任一行 `digested` ⇒ `digested`；否则 `null` |

`deferred` 压过 `digested` 的理由（可复现路径）：把三源码档回到批起快照 `f05df00c` 后重跑本批单测档，U3 即红——批起快照的 `coversDigestId` 只判「某行同时含 `[digest-ack` 与 `#<id>`」，故同一 id 的两行各写一个处置词时它返回 `true`（红侧读数见 §5「实跑读数」条）。机检读不到散文，两信号同场只能取保守侧。

另有一类不在本条射程内，写在这里免得下一位读者以为它兜住了：§1 那次事故的形态是**一处 ack 写 `digested`** ＋ 散文里一句推迟，处置词只有一个，机检看不到散文，也就没有「取哪一侧」可谈——这类归设计档 §8.2 末尾的能力边界（机制看不到，也不替模型改判），本条不为它兜。

`coversDigestId(output, id)` 保留导出、收窄为 `digestDisposition(output, id) === "digested"` 的薄壳。**实读更正**：它当前**没有生产调用者**——内置 grep 全仓命中 = `digest-account.mjs` 头注 1 处 + 定义 1 处 + 本批单测档 import 1 处与断言 7 处；见账 pass 直调 `digestDisposition`。

留名的理由不是「调用点不变」，而是导出面兼容：名字与签名照旧，三值语义由新函数承载。本批单测档收口即删，此后它是一个无调用者的导出，直到有调用方接手。

**3.2 见账 pass 的三支**（`accountDigestRound`，入口判据不变 = `_daDelivered === true`）

| 处置 | 覆盖 | 未签收轮 | 投递账 |
|---|---|---|---|
| `digested` | 是 ⇒ 离容器 + `releaseSettledEntry` | 不增 | 不动 |
| `deferred` | 否 | +1 | 复位 `_daDelivered = false` ⇒ 下一系统轮重投 |
| `null`（无痕 ∥ 有输出无处置词） | 否 | +1 | 不动 ⇒ 零重投 |

达 `DA_MISS_LIMIT` ⇒ 升级四步照现序（账本 → 提醒 → 离容器 → 终局披露），与处置词无关。

**3.3 为什么「有界重投」不是被 `digest-retry-amplify` 批退场的「无界重投回路」**

| 轴 | 已退场的无界回路 | 本批的有界例外 |
|---|---|---|
| 触发物 | 沉默（未签收就当没收到，反复重投） | 模型明写 `deferred`；沉默照旧零重投 |
| 终点 | 没有终态 | 每退投一次计一个未签收轮，`DA_MISS_LIMIT` 轮即升级，条目离容器，此后不可投 |
| 代价上限 | 随轮数增长 | 一条最长 = 首投 1 + 退投 3 + 终局披露 1，共 5 次投递后转终局（读数由 §5 复核） |

判据单点保住：`shouldDeliverEntry` 谓词本身分支数不变，仍只认 `_daDelivered`；例外由**投递账复位点**表达，不新增第二个判据。

**3.4 要求行文案**（`DIGEST_ACCOUNT_DOMAIN` 改写；`digestAccountRequirement` 增一个 `<limit>` 代换）

改写后为单行英文、无任何文档指针（注入面是模型上下文）：

```text
[System reminder: digest accounting — for each report listed below as still open, emit exactly one line: "[digest-ack #<id>] digested — <key points>" (handled) or "[digest-ack #<id>] deferred — <reason>" (not handled). Only "digested" closes the account. "deferred" leaves it open: the report is delivered again in the next system turn, and each digest round that still leaves it unhandled counts toward escalation — after <limit> such rounds it is escalated with a visible reminder and one final delivery. Still open: <ids>. Do not omit any.]
```

`<limit>` 由 `digestAccountRequirement` 取 `DA_MISS_LIMIT` 代入，而不是把数写进文案：数的一处真身在 `digest-account.mjs`，`helpers.mjs` 反向 import 它成环（`digest-account.mjs` 已 import `helpers.mjs`）。

重投写「下一系统轮」、不写「下一消化轮」：门控 `shouldDeliverEntry(entry, autoTurn)` 只认 `autoTurn`，复位后的下一次系统轮（消化 ∥ 上行 ∥ timer）就重投；写消化轮会让模型在别的系统轮里以为本条不回来。计未签收轮的却只有消化轮（见账 pass 只在 `isDigestRound` 起跑），故文案把两件事分开说：重投写「下一系统轮」，计数写「每个仍未处理的消化轮」。

**3.5 注释坐标收正（条目 4）**：两档注释里的 `§6.31` 系引用悬空——`digest-account.mjs` 头注写的是 `AGENT-LOOP-ASYNC-POOL.md §6.31`，而该档 §6 是「中止丢弃」、无子节，真身在 §8 族。逐条对照：

| 原引用 | 落点 | 改指 |
|---|---|---|
| `§6.31`（整体 ∥ 出口缝②） | 机制总述 | `§8` |
| `§6.31.2` 三角色 ∥ 回合分类 ∥ 载体 | §8.1 三阶段 | `§8.1` |
| `§6.31.3` 要求行 ∥ 覆盖机检 | §8.2 账目 | `§8.2` |
| `§6.31.4` 投递门控 | §9.1 规则 | `§9.1` |
| `§6.31.5` 见账 ∥ 升级 ∥ `DA_MISS_LIMIT` | §8.3 升级 | `§8.3` |
| `§6.31.6` 读面 ∥ 残余行判据 | §8.4 可见性 | `§8.4` |
| `§6.31.12` 处理质量边界 | §8.2 末尾能力边界 | `§8.2` |
| `§6.31.11` ∥ `KD-DA4` ∥ `KD-DA11` ∥ `A-DA3` ∥ `A-DA9`（集成档头注 ∥ 常量注） | 真身档无此编号，`A-DA`/`KD-DA` 键名在 `docs/core/design/` 零命中 | 删键名，按语义落 `§8.3` ∥ `§9.1` |

范围 = 本批两档 + 本批集成档头注。`§6.31` 系悬空锚在核内还出现在 `completion.mjs`、`run-stages.mjs`、`run-start.mjs`、`turn-loop.mjs`、`async-settle.mjs`、`subagent-actions-query.mjs`；按 §1 裁定本批只收 `digest-account.mjs` ∥ `helpers.mjs` 两档（加本批集成档头注），其余同族列线索、另批扫。`helpers.mjs` 的 `§6.8` 引用同按 §1 不进本批。

**3.6 AUTO 档消化轮域文本（条目 5）**

现状两条实读：`run-start.mjs` 的注入条件 `if ((autoTurn || upstreamTurn) && !agent.autoApprove)` ⇒ AUTO 档整段域文本不注入；账目要求行在另一支独立注入（两档同发）⇒ AUTO 消化轮**只有要求、没有射程**。

改法 = 换文本，不丢文本：手动档四个常量逐字不动，新增两枚承载 AUTO 档消化轮域文本（普通 ∥ 工程变体），注入支加一条并列判据：

| 轮型 × 档 | 注入文本 |
|---|---|
| 消化轮 · 手动档 | `AUTO_TURN_DIGEST_DOMAIN` ∥ `AUTO_TURN_DIGEST_DOMAIN_ENG`（现码，逐字不动） |
| 消化轮 · AUTO 档 | 新增 `AUTO_TURN_DIGEST_DOMAIN_AUTOAPPROVE` ∥ `..._AUTOAPPROVE_ENG` |
| 上行 ∥ timer 轮 · 两档 | 现码不动（AUTO 档本批不覆盖） |

AUTO 档文本草案（单行英文、无文档指针；工程变体只换第 2 项）：

```text
[System reminder: auto-turn — background async subagents finished while there was no user message, and this turn runs automatically to digest their reports (the finished-report reminders above). No one is waiting for this reply, so organize only: 1) summarize each finished report's key points into this conversation for the user to read later; 2) update the task list with the task tool (allowed) to mark finished work done; 3) write decision points with a suggested next step as text — do not execute it. Approvals are bypassed in this session, so nothing below is mechanically blocked — the limit is this turn's purpose, not a permission: do not modify files, run bash/execute/verify, spawn subagents or ask questions here; those belong to a real user message. End the turn once the summaries are written.]
```

AUTO 档支**不取端组合串**（`turnDomainText`）：组合串里嵌着手动档基座，其中「机检拒」在 AUTO 档是假话；注入的核基座自足。

### 四、受影响文件与测试覆盖

| 档 | 本批动作 |
|---|---|
| `thincoder-core/agent/digest-account.mjs` | `digestDisposition`（新）+ `coversDigestId` 收窄 + 见账三支 + 投递账复位 + `digestAccountRequirement` 代 `<limit>` + 注释坐标 + `coversDigestId` 注释写明无生产调用者（条目 8） |
| `thincoder-core/agent/helpers.mjs` | `DIGEST_ACCOUNT_DOMAIN` 文案改写 + 新增两枚 AUTO 档常量 + 注释坐标（手动档四常量文本逐字不动）+ 重投措辞改「下一系统轮」（条目 6） |
| `thincoder-core/agent/run-start.mjs` | 注入支加 AUTO 档消化轮一条并列判据；既有条件与档位选择序不动 + 域文本注入块头注 `§6.8` 改指 `§8.6`（条目 7） |
| `docs/batches/2026-11-16-digest-deferred-not-covered.test.mjs`（新） | 本批单测档，收口删除 |
| `docs/core/design/AGENT-LOOP-ASYNC-POOL.md` | §8.1 / §8.2 / §9.1 / §8.6 / §10（本批已落笔；fix round 零改动） |
| `test/RTM.md` | 故事索引 CLI 18 行标题改（三值不变、行数不变） |
| `test/rtm/loop.md` | `## CLI 18.` 节标题与 `> 目的：` 句改；`> 节注：` 数词改「两态」并点 `18-1` ∥ `18-2`（条目 9）；新增 `18-2` 用例行 |
| `test/integration/digest-empty-round.test.mjs` | 新增 `18-2` 用例（同一夹具，桩回含 `deferred` 的正文）；`18-1` 一字不改；头注 `§6.31.x` 坐标收正 |

**档位结论**（量法 = `countContentLines`，读数取批起快照 `f05df00c` 的 `git show <sha>:<档>`）：

- 本席实跑 216（`digest-account.mjs`）∥ 528（`helpers.mjs`）∥ 196（`run-start.mjs`），三档均未越收口线 800。
- `helpers.mjs` **528 越 500 设计时线**，处置 = 不拆，理由见机读清单第二列；距收口线 800 尚远，无正向形方案义务。
- 另两档未越设计时线；本批不新增 300 行以上函数（改动落在既有 `accountDigestRound` 体内 ∥ 注入支，净增十余行）。

集成档 `test/integration/digest-empty-round.test.mjs` 快照读数 160，未越设计时线；本批在其上增一例（同一夹具，约 40 行）。

**受影响文件（机读清单）**

```text
| 档 | 分拆方案 | 行数 |
|---|---|---|
| thincoder-core/agent/digest-account.mjs | — | 216 |
| thincoder-core/agent/run-start.mjs | — | 196 |
| thincoder-core/agent/helpers.mjs | 不拆：本批在该档的改动面是常量文案（改写一行 + 新增两行），而该档被 29 个 import 边引用（内置 grep `from "…helpers\.mjs"` 口径实跑：`agent/` 12 · `agent-tools/` 12 · 核仓根 2 · `tools/` 1 · `agent.mjs` 2 = 29；已剔 `mcp/transport-*.mjs` 引 `mcp/helpers.mjs` 的 3 处非同档命中），抽任何一簇都要动这 29 条边的 import 面，属跨档搬迁，与「推迟被判成覆盖」这一机制缺陷无关，会让一个单机制修复的评审面翻倍；528 距收口线 800 有余量，故本批只改文案、不搬结构 | 528 |
| docs/batches/2026-11-16-digest-deferred-not-covered.test.mjs | — | 新 |
| test/integration/digest-empty-round.test.mjs | — | 160 |
```

**用例表（本批单测档，收口删除）**

| 例 | 断言 | 服务条目 | 状态 |
|---|---|---|---|
| U1 | 只有 `[digest-ack #6] digested — …` ⇒ `coversDigestId` true | 1 | 绿侧 |
| U2 | 只有 `[digest-ack #6] deferred — …` ⇒ false（**改前为 true，本批的红侧**） | 1 | 红侧→绿 |
| U3 | 同一输出里 `digested` 行与 `deferred` 行同 id ⇒ false | 1 | 红侧→绿 |
| U4 | 标记 + id、无处置词 ⇒ false | 1 | 红侧→绿 |
| U5 | 词界回归：`#12` 不覆盖 `#1`；`#1` 后随数字不算；同行先 `#12` 后 `#1` 仍覆盖 | 1 | 绿侧 |
| U6 | 见账：`deferred` ⇒ `_daMissRounds` +1、条留容器、`_daDelivered` 复位 | 2 | 红侧→绿 |
| U7 | 见账：沉默（无该 id 行）⇒ `_daMissRounds` +1、`_daDelivered` 不复位、`shouldDeliverEntry` 仍 false | 2 | 反例（证明例外只属 `deferred`） |
| U8 | 见账：`digested` ⇒ 离容器 + `releaseSettledEntry` 被调 | 1 | 绿侧（既有行为不退） |
| U9 | 有界：`deferred` 连打 `DA_MISS_LIMIT` 轮 ⇒ 进 `_unsettledDigests`、pending 无该条、终局披露恰一次；此后条目不在容器 | 2 | 红侧（改前第 1 轮就销账，永远到不了这里） |
| U10 | 文案：`digestAccountRequirement(["6"])` 含两形、含「only digested closes」与 limit 数值、`#6` 在场、无 `<ids>`/`<limit>` 残留；重投措辞含 `next system turn` 且不含 `next digest round`（**现码写 digest round ⇒ 条目 6 的红侧**） | 3 · 6 | 红侧→绿 |
| U11 | AUTO 档消化轮：`agent.autoApprove = true` + 消化轮 ⇒ 历史出现 AUTO 变体域文本（含 `No one is waiting for this reply` 与 `End the turn once the summaries are written`），且**不含** `mechanically enforced`。**现码整段不注入 ⇒ 本批红侧** | 5 | 红侧→绿 |
| U12 | 手动档消化轮零回归：`agent.autoApprove = false` ⇒ 注入的仍是现手动档文本（含 `mechanically enforced`），`turnDomainText` 覆盖仍生效 | 5 | 绿侧 |

### 五、验收对照（每条回指 §1 的条目与边界，判者可读）

| AC | 判据 | 回指 | 谁判、读什么 |
|---|---|---|---|
| AC-1 | 只有 `deferred` 的输出 ⇒ 不覆盖；只有 `digested` ⇒ 覆盖；两信号同场 ⇒ 不覆盖；id 词界仍承旧（`#12` 不覆盖 `#1`） | 条目 1 | 判者读 U1–U5 断言 + 设计档 §8.2 首四条 |
| AC-2 | `deferred` 条的下一次见账后 `_daDelivered === false` 且 `shouldDeliverEntry(entry, true) === true`；沉默条的 `_daDelivered` 仍为 true | 条目 2 | 判者读 U6 ∥ U7 |
| AC-3 | 同一 id 走到第 `DA_MISS_LIMIT` 轮 ⇒ 入升级账本、离容器、终局披露恰一次，之后不可投 | 条目 2 · §1 边界② | 判者读 U9 |
| AC-4 | 要求行两形齐备、写明 `deferred` 的后果、limit 数取自 `DA_MISS_LIMIT`、无占位残留 | 条目 3 | 判者读 U10 |
| AC-5 | 三端挂起窗口零改动；`shouldDeliverEntry` 谓词分支数不变 | §1 边界① | 判者看改动面清单（不含三端任一档）+ 该函数 diff |
| AC-6 | `digested` 销账路径逐字不变 | §1 边界（不改投递恒一次裁定本身） | 判者读 U8 + 三支行表 |
| AC-7 | 设计档三个小节各自只说自己那一件事：§8.2 不再缺少处置词判据、§9.1 写明唯一例外、§8.1 不复述投放门控 | §1「既有条款冲突」 | 判者读 `AGENT-LOOP-ASYNC-POOL.md` §8.1 / §8.2 / §9.1；判错 = 仍写「不判断处理质量」而无「只有 `digested` 销账」，或 §9.1 仍写「已投递未签收不重复投放」而无例外 |
| AC-8 | 既有集成用例 `18-1` 在新码上逐条仍绿：空回合 ⇒ 处置 `null` ⇒ 计轮、投递账不动、零重投 | §1 父侧核验裁决① · 条目 2 · 本段第七节「向后兼容不变性」 | 判者跑 `test/integration/digest-empty-round.test.mjs`，读 `18-1`；任一条断言变红 = 「沉默不重投」被本批的有界例外碰坏 |
| AC-9 | 新增用例 `18-2` 在场并走通：`deferred` ⇒ 下一系统轮重投：正文出现次数逐轮递增至第 3 轮 = 3；第 4 轮投第 4 次并在同一见账 pass 里终局披露 ⇒ 该轮收尾时正文总数 = 5（无「= 4」的收尾轮），条离容器，此后零投递；且 `test/RTM.md` 的 CLI 18 行标题、`test/rtm/loop.md` 的 `## CLI 18.` 节标题与 `> 目的：` 句、`> 节注：` 的两态枚举四处同字，枚举含 `18-1` 与 `18-2` | §1 父侧核验裁决②③ · 条目 2 | 判者跑同档读 `18-2`，并实读 `test/rtm/loop.md` 的 `## CLI 18.` 节与 `test/RTM.md` 的 CLI 18 行；改前该用例不可能绿（第一轮即销账） |
| AC-10 | AUTO 档消化轮拿到域文本：射程三句在场、无 `mechanically enforced`；手动档轮文本逐字零回归；AUTO 档上行 ∥ timer 轮注入行为不变 | 条目 5 · §1 已定决定（15:18） | 判者读 U11 ∥ U12 + 设计档 §8.6；判错 = 手动档文本被改字，或 AUTO 档仍零注入 |
| AC-11 | 修正四条逐条成立：①`DIGEST_ACCOUNT_DOMAIN` 含 `next system turn`、不含 `next digest round`，句内其余字句零变；②`run-start.mjs` 域文本注入块头注指向 `AGENT-LOOP-ASYNC-POOL.md §8.6`，同档其它 `§6.8` 引用未动；③`coversDigestId` 上方注释写明「当前无生产调用者」，导出名与签名 `(output, id)` 不变；④`test/rtm/loop.md` 的 `## CLI 18.` 节注写「两态」且枚举 `18-1` ∥ `18-2` | 条目 6–9 · §6 修正清单 A 组 | 判者读 U10 断言（①）+ 三处源码/档面文字（`run-start.mjs` 头注 · `digest-account.mjs` 注释 · `test/rtm/loop.md` 节注）；判错 = 任一处仍留旧措辞、或 A3 新增了生产调用点 |

### 六、关键决策（被否的门与理由）

1. **只在显式 `deferred` 上退投，`null`/沉默不退投**：例外要贴着有场景的那一支（§1 缺陷事实），给沉默也退投就走回无界回路。
2. **两词同场按 `deferred` 判**：依据 = 可复现路径（批起快照 `f05df00c` 的 `coversDigestId` 只判「某行同时含 `[digest-ack` 与 `#<id>`」，故同 id 两词同场时返回 `true`；红侧读数在 §5「实跑读数」，本档 §3.1 同此），机检取保守侧；不追求判意图。
3. **`shouldDeliverEntry` 谓词不改，只改投递账复位点**：同一判据只允许一处真身，第二处判据就是第二个真相。
4. **`coversDigestId` 留名收窄，不删不换名**：调用点与导出面不动，三值语义由 `digestDisposition` 承载。
5. **`<limit>` 在拼装处代换，不写进文案常量**：数的一处真身 = `DA_MISS_LIMIT`，反向 import 成环。
6. **`18-1` 断言不改，新行为另开 `18-2`**：无处置词的静默支是本批的安全边界，改它的断言等于把边界放宽成「沉默也重投」——那正是被 `digest-retry-amplify` 退场的回路。
7. **AUTO 档另立常量，不改手动档常量**：手动档那句「机检拒」在手动档是真的（工具面确有机械拒绝），改它等于删一句真话；AUTO 档要的是换文本，不是把文本改短。
8. **注入条件加并列判据，不把 `!autoApprove` 从既有条件摘掉**：摘掉会让上行 ∥ timer 文本一并在 AUTO 档注入，那两段同样句句「机检拒」，在 AUTO 档是假话。
9. **AUTO 档只覆盖消化轮**：唯实测场景是消化轮（§1 缺陷事实 14:54:19）；上行 ∥ timer 轮无实测，不为它增分支。
10. **条目 6 改文案、不改门控**：另一种改法是给重投加 `isDigestRound` 条件，让「下一消化轮」成真；不取，因为需求 `AGENT-LOOP.md` §4.3 与设计 §9.1 写的都是「下一系统轮」，收窄门控等于把已批准的两条规则改窄，而文案与规则改一个字就能一致。计数侧仍只认消化轮（见账 pass 只在 `isDigestRound` 起跑），所以文案把「重投」与「计数」分开说。

### 七、集成增量（对 `test/RTM.md`）

**改 1 · 增 1 · 删 0**

- **改 1 = 故事 `CLI 18`**：标题与目的由「一条后台报告只投递一次，未签收时才升级」改为带例外的表述，四处落点同拍：
  - `test/RTM.md` 故事索引 CLI 18 行的标题列 ⇒ 「一条后台报告只投递一次，显式声明未处理时有界重投、到期升级」。
  - `test/rtm/loop.md` 的 `## CLI 18.` 节标题 ⇒ 与索引标题同字。
  - 同节 `> 目的：` 句 ⇒ 「一条后台报告在会话里出现一次之后**不再被注入**——空回合不把它再推一遍；唯一例外是模型显式写 `deferred`（本轮未处理）：该条下一系统轮重投，每次重投计一个未签收轮，积到上限即升级（终局披露一次 + 一条 UNSETTLED 提醒），此后零自动投递。」
  - 同节 `> 节注：` 的形态枚举 ⇒ 「两态（行序）= 18-1 正常 · 18-2 边界」。数词与枚举同拍：枚举里点两个用例就写「两态」（兄弟节 `## CLI 19.` 两例同形写「两态」），不写「三态」。
  - 三值不变（CLI 列仍 `有`）；故事不新增，故不增矩阵行。
- **判据不变的用例 = `18-1`**：它的「怎么做 ∥ 怎么算通过」一字不改，向后兼容不变性见下。
- **增 1 = 用例 `CLI 18-2`**：同一夹具（`createAgent` + 逐轮 `runAgent(agent, "", {}, { autoTurn: true })` + 本机假 SSE 端点，条目 id = 26），桩由恒空改为恒回一段含 `[digest-ack #26] deferred — <原因>` 的正文。判通过：第 k 轮结束后正文出现次数 = k（k = 1..3）；第 4 轮先投第 4 次、同一见账 pass 里再终局披露第 5 次 ⇒ 该轮结束即 `_unsettledDigests` 恰 1 条（`missRounds = 4`）+ UNSETTLED 提醒恰 1 条 + 正文总数 5 = 首投 1 + 重投 3 + 披露 1，条离容器，此后零投递（无任何一轮以「正文 4 次」收尾）。改前该用例不可能绿：第 1 轮就销账，正文恒 1 次、永不升级。落档 `test/integration/digest-empty-round.test.mjs`（与 `18-1` 同档，不新建夹具、零端侧夹具）。**服务需求** = `docs/core/requirements/AGENT-LOOP.md` §4.3 的 `deferred` 例外句：模型显式声明本轮未处理 ⇒ 该条在下一个系统轮重投一次，积到未签收上限即升级。**用户进入口** = CLI 会话里一条后台报告被投递之后的连续消化轮：用户不输入任何东西，消化轮逐轮自开，模型每轮写 `deferred` 都该看到该条重新出现，直到它写 `digested` 或积满上限升级。
- **删 0**。
- **条目 5 不增集成用例**：域文本注入不是业务可观察结果（模型怎么读它是行为面，机检抓不住）；它的读数 = 单测 U11 ∥ U12，收口随单测档删除。故事 18 的业务判据（首投一次 ∥ 沉默不重投 ∥ 到期升级）一条不动。

**向后兼容不变性（本批改动的安全边界证明）**

- 驱动 = 空回合：依据 `test/rtm/loop.md`「前 4 轮桩恒回空响应（该轮抛 `LLM returned empty response`，调用面 catch 后继续）」⇒ `harvestAccountOutput` 取不到落痕 ⇒ `output == null` ⇒ 处置 `null`。
- `null` 支与旧码的未覆盖支同判：计一个未签收轮、投递账不动、零重投 ⇒ `18-1` 在新码上必须逐条仍绿；它绿 = 沉默支没有被本批的有界例外碰坏。
- 设计档对应条文 = `AGENT-LOOP-ASYNC-POOL.md` §8.2 第三条（「含整轮零痕迹」）。

### 八、已结事项与线索

**已结 1（需求层，主 agent 已落笔）**：`docs/core/requirements/AGENT-LOOP.md` §4.3 的「同一报告不反复重投。」与本批 §9.1 的唯一例外冲突，已按 §1「父侧裁定（`#6` 上抛两项）」改成带例外句：「同一报告不反复重投。唯一例外：模型显式声明「本轮未处理」（`deferred`）时，该条在下一个系统轮重投一次，至多累积到未签收上限即升级——**沉默不触发重投**，未表态按零重投处理。」⇒ AC-8 的「沉默不重投」有需求层依据，设计不再等这一条。

**已结 2（需求层，裁定不单列）**：自动回合射程不单列需求条——需求层装业务可观察结果，「消化轮该被告知射程」不产生可观察结果差异，落设计档 §8.6 即足（§1 同段裁定）。

**线索（不进本批）**：

- `§6.31` 系悬空锚在核内多于本批两档：`completion.mjs` 引 `§6.31.8 F-DA6`，`run-stages.mjs` ∥ `run-start.mjs` ∥ `turn-loop.mjs` ∥ `async-settle.mjs` ∥ `subagent-actions-query.mjs` 各引 `§6.31.x`；真身档顶层只到 §10、§6 无子节 ⇒ 该串无处可落。按 §1 本批只收两档，其余同族另批扫。
- `helpers.mjs` 注释引 `AGENT-LOOP-ASYNC-POOL.md §6.8`（该档 §6 无子节），按 §1 另批扫。
- 端 `composeTurnDomain` 未覆盖 AUTO 档 ⇒ AUTO 消化轮无端 overlay（既有缺口，非本批所造）。
- AUTO 档上行 ∥ timer 轮仍零域文本（同上，无实测场景）。
- `test/rtm/loop.md` 同族数词不一致两处（非本批所造，本批只收 CLI 18）：`## CLI 16.` 节注写「三态（行序）= 16-1 正常 · 16-2 边界」、`## CLI 23.` 节注写「三态（行序）= 23-1 正常。」——两处枚举的处置种类都不到三种，与本批条目 9 同形。是否同批扫由父侧定。
- `run-start.mjs` 另有四处 `§6.8` 引用（`restoreGuard` 导入注 · settle 注入注 · guard 继承注 · `_inAutoTurn` 注），与本批条目 7 同族但不在其范围（§1 裁定另批扫）。

### 九、先例 · 勘察 · 新名三问 · 复核读数（评审 #2–#9 · B1–B4）

**最近先例行（逐条新落点，三问三答）**

| 新落点 | 答案 |
|---|---|
| 处置词解析 `digestDisposition` | `none found:` 已查 `digest-account.mjs` 全文 · `helpers.mjs` 全部域常量（含本批新增的两枚）· 内置 grep `disposition\|处置词` 全核 ⇒ 新函数；取用点 = 见账 pass 单点 |
| AUTO 档消化轮域文本 | `existing but unusable:` `thincoder-core/agent/helpers.mjs` · name: `"AUTO_TURN_DIGEST_DOMAIN"` · failed on: 句中 `FORBIDDEN this turn (mechanically enforced)` 在 AUTO 会话是假话——同档 `AUTO_TURN_DIGEST_DOMAIN_AUTOAPPROVE` 上方注释自述 `No permission handler runs in an AUTO session, so the manual tier's "mechanically enforced" would be a false statement here` ⇒ 换文本，不丢文本 |
| 设计档 §8.6 自动回合域文本 | `none found:` `AGENT-LOOP-ASYNC-POOL.md` 全文对 `域文本|turnDomain|organize only|autoApprove|自动回合` 零落点（§1 实查）⇒ 新增一节，归 §8 族 |
| 集成用例 `CLI 18-2` | `existing:` `test/integration/digest-empty-round.test.mjs` · name: `"CLI 18-1"` · consumers: 同夹具（`createAgent` + 逐轮 `runAgent(agent, "", {}, { autoTurn: true })` + 本机假 SSE 端点）⇒ 复用夹具，只换桩正文 |

**先例坐标（本批对既有裁定的采用与偏离，回指 §3.3）**

| 轴 | 内容 |
|---|---|
| 设计档小节 | `AGENT-LOOP-ASYNC-POOL.md` §8.2（账目）∥ §9.1（投递规则：首投一次 + 唯一例外） |
| 先例批 | `digest-retry-amplify`——裁定「报告只投递一次」，退场的是沉默驱动的无界重投回路 |
| 采用点 | `shouldDeliverEntry` 的单分支判定不变：仍只认 `_daDelivered`，例外由投递账复位点表达，不新增第二个判据 |
| 偏离与持久理由 | 显式 `deferred` 上有界重投：触发物是模型明写的「未处理」而非沉默，终点是 `DA_MISS_LIMIT` 轮后升级并离容器，代价有上限——三点对照见 §3.3 |

**勘察证据行（本轮实读，非转述）**

- 已读 `docs/core/design/AGENT-LOOP-ASYNC-POOL.md` §8.1–§8.6 与 §9.1–§9.3 ∥ §10：真身条文与实现同义；走空的只有 §8.6 的 timer 指针（B1），已改。
- 已读 `docs/core/requirements/AGENT-LOOP.md`「消化账务」原句「同一报告不反复重投。唯一例外：模型显式声明「本轮未处理」（`deferred`）时，该条在下一个系统轮重投一次，至多累积到未签收上限即升级——**沉默不触发重投**，未表态按零重投处理。」⇒ 与设计 §9.1 同义，需求层无待补。
- 已读 `thincoder-core/agent/helpers.mjs` 全部域常量全文 · `thincoder-core/agent/digest-account.mjs` 头注与 `digestDisposition` ∥ `dispositionWord` ∥ `coversDigestId`：与 §8.2 逐条相符。
- 已读 `test/rtm/loop.md` `## CLI 18.` 节五行（标题 ∥ 目的 ∥ 节注 ∥ 18-1 ∥ 18-2）· §3 轮次 1 与轮次 2 · §6 实施后修正清单。
- 本轮未跑 `doc_search`：四个真身档已逐条实读，检索给不出比实读更强的证据；库内已查面 = 上述四档 + §3 ∥ §6。
- 本轮复量（尺 = `countContentLines`，取数 = `git show f05df00c:<档>`）：`digest-account.mjs` 216 ∥ `helpers.mjs` 528 ∥ `run-start.mjs` 196 ∥ 集成档 160，与 §四机读清单第三列逐档相同。

**AUTO 档前提的读数（评审 #9 · 已确证）**

- 硬读数（父侧实跑，故障会话档 34.7 MB，`Select-String -SimpleMatch`）：`"autoApprove":true` = 1 处，在该档顶层字段显式记录；`AUTO mode is active` = 1 处——`ensureAutoReminder` 只在 `agent.autoApprove` 为真时推送。
- 域文本零注入：`No one is waiting for this reply` ∥ `organize only` ∥ `End the turn once the summaries are written` 三句各 0 处 ⇒ 该会话的消化轮确实一句域文本也没拿到，条目 5 修的就是那次事故；「旗为 `false` 且注入了没被读」这一分叉不成立。
- 证据强度备案：`digest accounting` 在该档 1 处，位置是模型自己的 `reasoning_content`（它复述「The digest accounting requires ack for #23」），不是落盘的 transient 正文——transient 消息不入档，故三条零命中只能作「模型从未见过」的弱正面证据；本节立论用上面两条硬读数。

**改动面命令（评审 #8）**

- 单测面：`node --test docs/batches/2026-11-16-digest-deferred-not-covered.test.mjs`（U1–U12）。读数归 §5，本节只定命令。
- 集成面：`node --test test/integration/digest-empty-round.test.mjs`（18-1 ∥ 18-2 同档）。
- 红侧判据：三源码档回到批起快照后重跑上面两条 ⇒ U2–U4 ∥ U6 ∥ U9 ∥ U11 与 18-2 必须变红。红侧读数同样归 §5。

**本轮 fix 条目 → 落点对照**

| 条目 | 处置 |
|---|---|
| 评审 #2（未钉「哪一个 `]`」） | 本档 §3.1 表行改为「该 id 之后**最近的那个** `]` 之后的第一个词」；设计档 §8.2 补「读词位置定死」一段（含多 id 行逐位判） |
| 评审 #3（`> 节注：` 自相矛盾） | 本档 §七 该条改为「两态（行序）= 18-1 正常 · 18-2 边界」，删去与 AC-9 相反的后半句；实际落档文本由 eng-coder A4 同步 |
| 评审 #4 = B1（`timer 见 §7` 落空） | 设计档 §8.6 改指两枚常量 `UPSTREAM_TURN_DOMAIN` ∥ `TIMER_TURN_DOMAIN`，并注明 §7 只管到期出列语义 |
| 评审 #5 ∥ #6 ∥ #7 = B2 | 本节的「最近先例行」∥「勘察证据行」∥ 上表三问答案 |
| 评审 #8 | 本节的「改动面命令」 |
| 评审 #9 | 本节的「AUTO 档前提的读数」 |
| B3（`coversDigestId` 调用点） | 本档 §3.1 该句改写：**无生产调用者**，留名理由 = 导出面兼容（原写「调用点不变」不实） |
| 评审 #1（`suspension.mjs` 退出清场按旧义读 `_daDelivered`） | 不属本席：用户裁定 A，交付后独立 fix，§6 已认账 |
| 评审 #10 的代码半边（`helpers.mjs` 引 `TOOLS.md §6.15.3` ∥ `§6.8`） | 不属本席：按 §1 裁定另批扫；eng-coder A2 同范围，未越 |
| 评审 #12（`coversDigestId` 无验证导出） | 已并入 B3 的改写，事实写在本档 §3.1，不留单独线索 |
| B1 ∥ B2 ∥ B3（本轮复核） | 实读落盘态：设计档 §8.6 末段已指 `UPSTREAM_TURN_DOMAIN` ∥ `TIMER_TURN_DOMAIN` 两枚常量、注明 timer 的到期出列语义才住 §7，全文 `timer 见` 零残留；先例行 ∥ 勘察证据行 ∥ 新名三问答案即本节三段 ⇒ 事实面无待补 |
| B4（AUTO 前提改确证态） | 本节的「AUTO 档前提的读数」按 §6「AUTO 档前提：已确证」重写为两条硬读数 + 三句零命中，删去「取不到档位事实」与推断标记，撤回分叉上抛 |

### 十、修正四条（A 组 · 可直接执行：落点 · 目标文本 · 判据 · 禁止面）

eng-coder 的任务书只有本段，§6 的 A 组读不到，故四条在此给出落形。四条互不依赖；既有断言零改动（`18-1` · U1–U9 · U11 · U12 一字不动），只 U10 增一条断言。

**A1（条目 6）要求行的重投措辞**

- 落点：`thincoder-core/agent/helpers.mjs` 的 `DIGEST_ACCOUNT_DOMAIN` 常量值（单行英文）。
- 目标文本（整串替换该常量值）：

```text
[System reminder: digest accounting — for each report listed below as still open, emit exactly one line: "[digest-ack #<id>] digested — <key points>" (handled) or "[digest-ack #<id>] deferred — <reason>" (not handled). Only "digested" closes the account. "deferred" leaves it open: the report is delivered again in the next system turn, and each digest round that still leaves it unhandled counts toward escalation — after <limit> such rounds it is escalated with a visible reminder and one final delivery. Still open: <ids>. Do not omit any.]
```

- 判据：读该常量 ⇒ 含 `next system turn`、不含 `next digest round`；含 `each digest round that still leaves it unhandled counts toward escalation`；`<ids>` 与 `<limit>` 两个占位仍在；U10 由红转绿。
- 禁止面：不动 `digestAccountRequirement` 的签名与两处代换；不动 `DA_MISS_LIMIT`；不动手动档四枚域常量文本；不引入任何文档指针（注入面是模型上下文）。

**A2（条目 7）域文本注入块的头注坐标**

- 落点：`thincoder-core/agent/run-start.mjs` 中 `if ((autoTurn || upstreamTurn) && !agent.autoApprove)` 块上方的头注行，现文 = `// digest D-S6 manual tier（AGENT-LOOP-ASYNC-POOL.md §6.8）: action-domain reminder (system-driven turn — organize only).`
- 目标文本：同一行只把 `§6.8` 换成 `§8.6`，其余逐字不动。
- 判据：读该行 ⇒ 指向 `AGENT-LOOP-ASYNC-POOL.md §8.6`；设计档 §8.6 节名 =「自动回合域文本」，正是该块描述的对象。
- 禁止面：同档另四处 `§6.8`（`restoreGuard` 导入注 · settle 注入注 · guard 继承注 · `_inAutoTurn` 注）不动；`§6.31` 系一律不动（§1 裁定另批扫）。

**A3（条目 8）`coversDigestId` 的注释**

- 落点：`thincoder-core/agent/digest-account.mjs` 中 `coversDigestId` 上方注释块。现文 = 「账目覆盖机检（§8.2 薄壳）：处置词为 `digested` 才算覆盖——导出名与调用面不变，三值语义由 `digestDisposition` 承载。」（第二行 `*  三值语义…`）。
- 目标文本：

```text
/** 账目覆盖机检（§8.2 薄壳）：处置词为 `digested` 才算覆盖——导出名与签名照旧，
  *  三值语义由 `digestDisposition` 承载。当前无生产调用者（见账 pass 直调 `digestDisposition`）：
  *  保留导出只为导出面兼容，不为新增调用点。 */
```

- 判据：读注释 ⇒ 含「当前无生产调用者」与原不实的「调用面不变」已不在；函数体仍 `return digestDisposition(output, id) === "digested"`；签名 `(output, id)` 不变；内置 grep `coversDigestId(` 全仓 ⇒ 定义处 + 本批单测档引用，生产面零新增。
- 禁止面：不删导出、不改名、不改签名；不为它新增生产调用点（要接另批接）。

**A4（条目 9）`## CLI 18.` 节注的数词**

- 落点：`test/rtm/loop.md` 的 `## CLI 18.` 节 `> 节注：` 行末段，现文 = `三态（行序）= 18-1 正常 · 18-2 边界。`
- 目标文本：`两态（行序）= 18-1 正常 · 18-2 边界。`（该行其余字句逐字不动）
- 判据：读该节注 ⇒ 数词与枚举同拍（两根行、两种处置：正常 · 边界）；兄弟节 `## CLI 19.` 同形写「两态」。
- 禁止面：只改这一个数词；`## CLI 16.` ∥ `## CLI 23.` 两处同族不一致本批不动（见本档 §八「线索」）。

### 十一、交付后 fix round 2 处置（本席笔）

**自检发现并按实读改正 2 处（§七 ∥ AC-9）**：两处都写「正文出现次数第 4 轮 = 4、其后终局披露到 5」，而本档集成用例的实读相反。

实读依据 `test/integration/digest-empty-round.test.mjs`：循环「`for (const round of [1, 2, 3])`」内断言 `injections(agent) === round`，第 4 轮断言「`assert.equal(injections(agent), DA_MISS_LIMIT + 1, "正文总数 = 首投 1 + 重投 3 + 终局披露 1")`」⇒ 没有任何一轮以「正文 4 次」收尾。

两处已就地改为「k = 1..3；第 4 轮投第 4 次并在同一见账 pass 里终局披露，该轮收尾总数 5」，与 `test/rtm/loop.md` 的 `18-2` 行同拍。

**§3 轮次 4 的四条，逐条不属本席笔**：

| finding | 处置 |
|---|---|
| 🟡1 `helpers.mjs` 注释同一机制两处坐标（`§6.8` ∥ `§8.6`） | 不属本席：§1 明文裁定 `helpers.mjs` 的 `§6.8` 另批扫；该档注释是产品代码面（eng-coder 的笔） |
| 🟡2 `deferred` 复位后 `_daDelivered` 不再等义「内容已在历史」，两处旧读者按旧义分区 | 不属本席：用户裁定 A，交付后作独立 fix（`suspension.mjs` ∥ `run-start.mjs` 均不在本批受影响文件表内） |
| 🔵3 `DIGEST_ACCOUNT_DOMAIN` 注释 `Verbatim from the mechanism doc` 设计档无落点 | 不属本席：批前即不实，产品代码注释 |
| 🔵4 `..._AUTOAPPROVE_ENG` 零用例 | 不属本席：§十 明文「U11 一字不动」；按测试纪律该断言随单测档收口删除，留用例不在本批范围 |

**上抛（收口注意）**：

- `helpers.mjs` 现有两个文档坐标指向同一机制，其中 `§6.8` 悬空 ⇒ 收口别写「注释坐标已收正」。
- 已收的只有 `digest-account.mjs` ∥ `run-start.mjs` 两档。

### 十二、评审 #13 文档面四条落地（本席笔 · 2026-11-16）

| 条 | 落点 | 落形 |
|---|---|---|
| R1 | 本档 §3.1 | 「两词同场」的引据换成可复现路径（批起快照 `coversDigestId` 对同 id 两词同场返回 `true`，红侧读数在 §5），并写明 §1 事故形态（一处 ack 写 `digested` ＋ 散文推迟）机检看不见、归设计档 §8.2 的能力边界，本条不为它兜 |
| R2 | `docs/core/design/AGENT-LOOP-ASYNC-POOL.md` §8.2 的「读词位置定死」段 | 补 id 扫描起点：标记之前出现的 id 不算表态（与 `digestDisposition` 自 `line.indexOf("[digest-ack")` 起扫同义）；§8.2 既有四条判定与 §9.1 三句一字未动 |
| R3 | 本档 §七 `CLI 18-2` 条 | 补「服务需求 = 需求档 §4.3 的 `deferred` 例外句」与「用户进入口 = 一条后台报告被投递之后的连续消化轮」 |
| R4 | 本档 §九 | 补「先例坐标」表：设计档小节 ∥ 先例批 `digest-retry-amplify` ∥ 采用点（`shouldDeliverEntry` 单分支判定不变）∥ 偏离与持久理由，回指 §3.3 |

禁止面照 §1 守住：未动 `helpers.mjs` 三处 `§6.8`、未动任何代码档、未改设计档 §8.2 四条判定与 §9.1 三句、未重写本档 §十一。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：已签发（pass）· 2026-11-16

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | `suspension.mjs` `finishSuspension` — 「**已投递未销账条（`_daDelivered === true`）按投递账过滤**」 vs §2 §3.2 「复位 `_daDelivered = false`」 |
    | 2 | 🟡 | New | §2 §3.1 row 「命中行的 `]` 之后第一个词」 + `coversDigestId` 「**存在一行**同时含标记 `[digest-ack` 与 `#<id>`」 |
    | 3 | 🟡 | New | §2 §七 「新用例不进这处枚举」 vs AC-9 「枚举含 `18-1` 与 `18-2`」 |
    | 4 | 🟡 | New | design §8.6 「（timer 见 §7，上行见 `docs/core/design/AGENT-LOOP-UPSTREAM.md`）」 vs `## 7. timer` |
    | 5 | 🟡 | New | §2 has no closest-precedent line; content in §1 调研 and §3.3 |
    | 6 | 🟡 | New | §2 has no survey-evidence line; nearest = §1 「库外 = B 类」 |
    | 7 | 🟡 | New | No `existing:` / `none found:` / `existing but unusable:` per new name |
    | 8 | 🔵 | New | §五 names no `node --test` command for the changed face |
    | 9 | 🔵 | New | §1 缺陷事实 quotes the 14:54:19 line, no `autoApprove` reading for the session |
    | 10 | 🔵 | New | `helpers.mjs` 「TOOLS.md §6.15.3」 · test header 「§4.15 F-DA3」 |
    VERDICT: pass
    计数：🔴 0 · 🟡 7 · 🔵 3 · 未标 0

### 轮次 2（评审子代理）

### 代码评审（实现交付 · round 1）

| # | File | Severity | Issue | Evidence（指针） |
|---|------|----------|-------|------------------|
| 1 | digest-account.mjs ∥ suspension.mjs | 🟡 | `deferred` 把投递账复位后，`_daDelivered` 不再等义「内容已在历史」；`finishSuspension` idle 清场仍按旧义过滤 ⇒ 该条被当残差再注入一次并离容器（丢账，走不到升级）。§3 轮次 1 第 1 条 · 用户裁定 A：交付后独立 fix，本交付未收 | `if (disposition === "deferred") entry._daDelivered = false` ∥ `if (e?._daDelivered === true) residual[kept++] = e` |
| 2 | digest-account.mjs | 🟡 | 头注与投递门控注释仍写「投递恒一次 / 每条只投一次」，与本批新增的 `deferred` 例外条目（同档见账 pass 注释）冲突；读者只读门控面会拿到改前规则 | `批 digest-retry-amplify · 台账 #1850：投递恒一次）` ∥ `` `_daDelivered` 已置 ⇒ 恒跳过（**每条只投一次**—— `` |
| 3 | run-start.mjs | 🟡 | 投递循环上方注释仍写「投递恒一次，无重投回路」，未提本文件门控已实现的 `deferred` 复位重投 | `投递恒一次，无重投回路：批 digest-retry-amplify · 台账 #1850` |
| 4 | AGENT-LOOP-ASYNC-POOL.md §8.6 | 🟡 | 「timer 见 §7」指针落空：§7 只讲 timer 出列语义，无一字讲 timer 轮域文本（真身 = helpers `TIMER_TURN_DOMAIN`）。评审轮次 1 第 4 条，未收 | `timer 见 §7` |
| 5 | helpers.mjs | 🟡 | `TOOLS.md §6.15.3` 悬空锚未收（TOOLS.md 第 6 节是 SSH，顶层止于 §8）；同档新增的 AUTO 常量指 `AGENT-LOOP-ASYNC-POOL.md §8.6` ⇒ 同一机制两种落点。评审轮次 1 第 10 条在 `helpers.mjs` 半边未落地 | `mode variant text = TOOLS.md §6.15.3.` ∥ `design doc (TOOLS.md §6.15.3); mechanism = AGENT-LOOP-ASYNC-POOL.md §6.8.` |
| 6 | 2026-11-16-digest-deferred-not-covered.test.mjs | 🔵 | U3 标「同一份输出两词同场」，实际构造两条 ack 行；§1 缺陷事实的形态（ack 写 `digested` + 散文写推迟）新判据仍判覆盖——该边界已在设计 §8.2 成文，仅用例标题夸大 | `U3 同一份输出两词同场 ⇒ 不覆盖（取保守侧）` ∥ `机制看不到，也不会替它改判` |
| 7 | digest-empty-round.test.mjs | 🔵 | 头注两处以「文件名 + 冒号 + 行号」做锚（先例集成档 ∥ `thincoder-core/agent/completion.mjs`），插行即漂 | 头注「先例」句后随行号区间 ∥ `thincoder-core/agent/completion.mjs` 后随行号区间 |
| 8 | digest-empty-round.test.mjs | 🔵 | 18-1 断言消息引 `_daFailures`——核内已无此字段 | `` 修前：`_daFailures` +1 且置重投 `` |
| 9 | test/rtm/loop.md | 🔵 | 节注写「三态」而只枚举 18-1 ∥ 18-2 两例（兄弟节同形写「两态」） | `三态（行序）= 18-1 正常 · 18-2 边界` ∥ `两态（行序）= 19-1 正常 · 19-2 边界` |
| 10 | helpers.mjs | 🔵 | 要求行写「next digest round」，而机制在任意 `autoTurn` 轮重投（需求 §4.3 ∥ 设计 §8.2 写「下一系统轮」） | `the report is delivered again in the next digest round` ∥ `if (!shouldDeliverEntry(e, autoTurn)) continue` |
| 11 | helpers.mjs ∥ digest-account.mjs | 🔵 | 条目 5（AUTO 域文本）与 U1–U5 词界用例的唯一护法 = 收口即删的单测档，长期零回归 | `本批单测档（收口删除）` |
| 12 | digest-account.mjs | 🔵 | `coversDigestId` 生产面无调用者（仅本批单测引用），收口后成无验证导出；设计决策 4 已定留名，只作观察 | `export function coversDigestId(output, id) {` |
| 13 | 批次档 §5 | 🔵 | §5 实施记录只有标题，AC-1…AC-10 无实现侧读数；本节裁决基于实读代码 + 两档测试 | `## §6 验证与收口（父代理）` 紧随其后 |

VERDICT: pass
计数：🔴 0 · 🟡 5 · 🔵 8 · 未标 0


### 轮次 3（评审子代理）

**结算**：已签发（pass）· 2026-11-16

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | §8.2「同一 id 在一份输出里两词同场：按 `deferred` 判」＋ §8.2「模型把一次推迟写成 `digested`，机制看不到，也不会替它改判」 |
    | 2 | 🟡 | Unfixed（裁定 A） | §8.2「并把投递账复位」∥ `finishSuspension`「已投递未销账条（`_daDelivered === true`）按投递账过滤」∥ §9.3「退出清场的残余注入是防丢件兜底」 |
    | 3 | 🔵 | New | §8.2「读词位置定死」∥ `digestDisposition` 的 `line.indexOf("[digest-ack")` |
    | 4 | 🟡 | New | `helpers.mjs`「Mechanism = AGENT-LOOP-ASYNC-POOL.md §6.8」vs `AUTO_TURN_DIGEST_DOMAIN_AUTOAPPROVE`「Mechanism = AGENT-LOOP-ASYNC-POOL.md §8.6」 |
    | 5 | 🔵 | New | §2 §七「增 1 = 用例 `CLI 18-2`」；需求与进入口在 `## CLI 18.` 节注「进入口 = CLI 会话里一条后台报告被投递之后的连续消化轮」 |
    | 6 | 🔵 | New | §2 §九「最近先例行（逐条新落点，三问三答）」表三行 `none found:`／`existing but unusable:`／`existing:` |
    VERDICT: pass
    计数：🔴 0 · 🟡 3 · 🔵 3 · 未标 0

### 轮次 4（评审子代理）

### 代码评审 · fix round A1–A4（交付核验轮）

A1 实读成立：`DIGEST_ACCOUNT_DOMAIN` 含 `the report is delivered again in the next system turn`，全仓生产面无 `next digest round` 残留。

A2 实读成立：`run-start.mjs` 注入块头注为 `digest D-S6 manual tier（AGENT-LOOP-ASYNC-POOL.md §8.6）`，同档另四处 `§6.8` 未动。

A3 实读成立：注释含「当前无生产调用者」，签名 `(output, id)` 与函数体不变，全仓生产面零调用者（只本批单测档引用）。

A4 实读成立：`test/rtm/loop.md` CLI 18 节注为 `两态（行序）= 18-1 正常 · 18-2 边界。`；U10 两条重投措辞断言与之同拍。

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🟡 | New | `helpers.mjs` `mechanism = AGENT-LOOP-ASYNC-POOL.md §6.8.` vs 同档 AUTO 常量 `Mechanism = AGENT-LOOP-ASYNC-POOL.md §8.6.` 与 `run-start.mjs` 头注 `（AGENT-LOOP-ASYNC-POOL.md §8.6）`；目标档 §6 无子节 ⇒ §6.8 悬空 |
| 2 | 🟡 | New | `digest-account.mjs` `if (disposition === "deferred") entry._daDelivered = false` 与 `suspension.mjs` `if (e?._daDelivered === true) residual[kept++] = e` 的旧义读者（§3 轮次 2 #1 · §6 裁定 A） |
| 3 | 🔵 | New | `helpers.mjs` `Verbatim from the mechanism doc`——A1 改写后该句在设计档 §8.2 无落点 |
| 4 | 🔵 | New | 单测档 U11 `assert.equal(text, AUTO_TURN_DIGEST_DOMAIN_AUTOAPPROVE, "注入的是 AUTO 变体常量")`——`..._AUTOAPPROVE_ENG` 零用例 |

计数：🔴 0 · 🟡 2 · 🔵 2 · 未标 0 · must-fix 0

VERDICT: pass

## §4 用户批准（主 agent）

**设计评审 #8 通过（0 🔴 · 7 🟡 · 3 🔵）后，用户于 2026-11-16 15:43 回复「A」**。

该回复落在两问并置的位置上：父侧同一条消息里既请用户在第 1 条（投递账复位与两处旧义读者）的 A ∥ B 两条走法之间选一条，也请用户在评审通过后给出实现批准。用户回复的单个字符「A」按字面是**选项名**，不是批准词——这一点如实记下，不粉饰：父侧据此判定为「选 A 并放行实现」，并在同一轮派出 eng-coder。若这是误读，本批的实施起点便无批准，须整批作废重走。

**批准范围**：`§2` 任务书的条目 1–5（后扩为 1–9，A 组修正四条由父侧核验追加，仍在本批既定交付面内）。**不包含**：

- `suspension.mjs` 的任何改动——第 1 条走 A，即「现在实现，第 1 条于交付后作为独立 fix 补」，该档不在本批受影响文件表内。
- `helpers.mjs` 与 `run-start.mjs` 里的 `§6.8` 悬空锚族——`§1` 已裁定另批扫。
- `test/rtm/loop.md` 的 CLI 16 ∥ CLI 23 ∥ CLI 32 三节「N 态」数词——父侧 16:35 裁定不并进本批，理由见 `§6`。

## §5 实施记录（eng-coder）
**状态行**：实施完成



### 交付摘要（按 §2 条目）

| 条目 | 状态 | 落点与形态 |
|---|---|---|
| 1 覆盖判据读处置词 | ✅ | `digest-account.mjs` 新增 `digestDisposition(output, id)` → `digested` / `deferred` / `null`（词界承旧、同一行扫全部出现位、`deferred` 压过 `digested`）；`coversDigestId` 收窄为 `digestDisposition(...) === "digested"` 薄壳 |
| 2 投递门控有界例外 | ✅ | `accountDigestRound` 三支：`digested` 离容器 + `releaseSettledEntry`；`deferred` 计一个未签收轮 + `_daDelivered = false`；`null` 计轮、投递账不动。`shouldDeliverEntry` 谓词一字未动（分支数不变） |
| 3 要求行文案对齐 | ✅ | `helpers.mjs` `DIGEST_ACCOUNT_DOMAIN` 改写（两形齐备 + `deferred` 的后果 + 到期升级），`digestAccountRequirement` 增加 `<limit>` 代换（数的一处真身仍在 `DA_MISS_LIMIT`） |
| 4 注释坐标收正 | ✅ | `digest-account.mjs` 21 处 `§6.31*` 全部改指 §8 / §8.1 / §8.2 / §8.3 / §8.4 / §9.1，`KD-DA4` / `KD-DA11` / `A-DA3` / `A-DA9` 键名删除按语义落节；`helpers.mjs` 要求行注释 `§6.31.3` → `§8.2`；集成档头注同上 |
| 5 AUTO 档消化轮域文本 | ✅ | `helpers.mjs` 新增 `AUTO_TURN_DIGEST_DOMAIN_AUTOAPPROVE` 与 `..._ENG`（射程三句保留，凭什么叫人收手改成「限的是本轮目的，不是权限」）；`run-start.mjs` 注入支加并列判据 `else if (autoTurn && agent.autoApprove)` + `isDigestRound(...)` 守门 |

### 决策披露表

| # | 项 | 形态 |
|---|---|---|
| 1 | 手动档四常量文本 | 逐字零变（`git diff` 上四条文本行全为上下文行）；`AUTO_TURN_DIGEST_DOMAIN_ENG` 一度被误改为 AUTO 文本，已即时恢复并复核 diff 为上下文行 |
| 2 | 18-1 用例 | 一字未改（AC-8）。新行为另开 18-2 |
| 3 | 出列表改动 | 无。七个改动档全在派单清单内 |
| 4 | 清单内但超出 §2 §四字面的一处 | 集成档头注的需求回指由 `§4.15 F-DA3` 改为 `§4.3`——该串与 `§6.31` 同族且在被改的那一行里；实读需求档 `§4.3 消化账务` 确为真身，留一个已知为假的指针比顺手改掉代价更大。同属评审 finding 10 的另一半 |
| 5 | `helpers.mjs` 的 `§6.8` / `TOOLS.md §6.15.3` | **未收**：§1 明文裁定该族另批扫，本批范围只到 §6.31 系。列为线索 |
| 6 | 三处措辞按设计原文照落、未擅改 | ①`test/rtm/loop.md` 节注「三态（行序）= 18-1 正常 · 18-2 边界」（枚举两例而写「三态」，兄弟节同形写「两态」）②要求行对模型说 `delivered again in the next digest round`，而重投门只认系统轮（不含 `isDigestRound`），需求 §4.3 ∥ 设计 §8.2 ∥ §9.1 都写「下一系统轮」③`§2 §七` 自身「新用例不进这处枚举」与 AC-9「枚举含 18-1 与 18-2」相反。三处均按批准文本落，判据交父侧收口定 |

### 实跑读数

- 本批单测档 `node --test docs/batches/2026-11-16-digest-deferred-not-covered.test.mjs` = **12 pass / 0 fail**（U1–U12；U11 内含 AC-10 第三子句：AUTO 档上行轮零域文本）。
- 集成档 `node --test test/integration/digest-empty-round.test.mjs` = **2 pass / 0 fail**（`CLI 18-1` 与 `CLI 18-2`）。
- 红侧已实测（把三源码档回到批起快照后读回，再恢复）：旧码 `coversDigestId(deferred)` = `true`、两词同场 = `true`、无处置词 = `true`；旧码 `deferred` 第 1 轮即销账（`_daMissRounds` 恒 0、条离容器、`report` 已释放）；旧码 AUTO 档消化轮域文本条数 = **0**。
- 侧向回归：`advisor-guard-reminder-cap` / `turn-cap-progress` / `tester-role` / `path-resolution` 四档全绿。
- `doc_check(mode:"gate")`（`test/RTM.md` ∥ `test/rtm/loop.md`）= **PASS**。

### 审计与代码评审轮次 · 终态

| 轮 | 形态 | 结论 |
|---|---|---|
| 内部偏离审计（explore，只读） | 1 轮 | AC-1…AC-10 逐条「满足」；偏差清单空（部分实现 0 · 静默简化 0 · 设计漂移 0 · 表外改动 0）；三条观察（AC-10 第三子句无读数、`三态`措辞、`coversDigestId` 调用点未全仓核） |
| 内部代码评审（advisor `type:"code"`，同步） | 1 轮 | `VERDICT: pass` · 🔴 0 · 🟡 5 · 🔵 8 · 无 must-fix 行（结论已由工具写进 §3 轮次 2） |
| 修正轮 | 1 轮 | 收评审中属本席笔的 4 条：两档「投递恒一次」旧注释补例外（🟡2 ∥ 🟡3）、U3 标题改成它真正证明的形态并注明事故形态不在机检射程（🔵6）、集成档头注两处行号锚改指符号/小节（🔵7）。余下 🟡1（投递账复位与两处旧读者）＝ §3 已记录、用户裁定 `A` 指派的交付后独立 fix；🟡4（设计档 `timer 见 §7`）∥ 🟡5（`TOOLS.md §6.15.3`）不属本席笔；🔵8/9/10/11/12 均为文本/覆盖寿命项，未擅改 |
| 终态 | — | **clean**（无 🔴、无 must-fix；1 审计轮 + 1 评审轮 + 1 修正轮） |

### 上抛与线索（父侧决定，未擅动）

- **🟡 需父侧收口处置（不属本席笔）**：设计档 §8.6 末段「timer 见 §7，上行见 `docs/core/design/AGENT-LOOP-UPSTREAM.md`」——实读 §7 无一字讲 timer 轮域文本，真身是 `helpers.mjs` 的 `TIMER_TURN_DOMAIN`（评审 finding 4，仍悬空）。
- **🟡 需父侧收口处置（不属本席笔）**：`helpers.mjs` 旧常量注释引 `TOOLS.md §6.15.3` 与 `AGENT-LOOP-ASYNC-POOL.md §6.8`，两者在各自档里都无处可落（`TOOLS.md` 第 6 节是 SSH，`AGENT-LOOP-ASYNC-POOL.md` 第 6 节是「中止丢弃」）；同档新增的 AUTO 常量却指 §8.6 ⇒ 同一机制两个家，其中两个不存在（评审 finding 10 的 helpers 半边，本批按 §1 未收）。
- **线索（不进本批）**：`coversDigestId` 全仓无生产调用者（除本批单测外零命中）——§2 §3.1「调用点不变」的前提实为「当前无调用点」，保留导出是设计决策 4 的结果，事实已在评审表内更正。
- **线索（回归寿命）**：条目 5 与处置词解析规则（U1–U5、U11）的唯一护法是本批单测档，收口即删；收口后只剩 18-2 在护 `deferred` 整链。§2 §七 已裁定「条目 5 不增集成用例」，故只上抛，未擅自增用例。

### 落地核对

- **落地核对 1**：`docs/core/design/AGENT-LOOP-ASYNC-POOL.md` §8.6 末段 —— 原句「（timer 见 §7，上行见 `docs/core/design/AGENT-LOOP-UPSTREAM.md`）」。该指针在本批落地前后都指向不到 timer 轮域文本（§7 只讲 timer 出列）；不是本批落地造成的，但收口读者会顺手用它。
- **落地核对 2**：`docs/core/design/AGENT-LOOP-ASYNC-POOL.md` §8.2 —— 原句「`deferred` 不算覆盖：条留容器、计一个未签收轮，并把投递账复位——下一系统轮重投该报告」。实现与之逐字相符；而同批落的模型侧要求行写 `the report is delivered again in the next digest round`，两处对「哪一轮重投」措辞不同（机制只认系统轮）。两条都在批准文本内，差异归父侧定。
- 其余：无（本批落地未使任何设计档条文变假）。

### 修正轮交付（§2 §十 · A 组四条 + U10）

| 条目 | 状态 | 落点与形态 | 判据实读 |
|---|---|---|---|
| A1（条目 6）要求行重投措辞 | ✅ | `thincoder-core/agent/helpers.mjs` 的 `DIGEST_ACCOUNT_DOMAIN` 值按 §2 §十 A1 目标串整串替换 | 含 `next system turn`、不含 `next digest round`、含 `each digest round that still leaves it unhandled counts toward escalation`、`<ids>` ∥ `<limit>` 两占位在场、单行无换行（node 实读五真） |
| A2（条目 7）注入块头注坐标 | ✅ | `thincoder-core/agent/run-start.mjs` 该行 `§6.8` → `§8.6`，其余逐字不动 | 同档另四处 `§6.8` 逐字在场；目标档 §8.6 节名 =「自动回合域文本」 |
| A3（条目 8）`coversDigestId` 注释 | ✅ | `thincoder-core/agent/digest-account.mjs` 注释块换成 A3 目标文本（「当前无生产调用者」+ 导出面兼容） | 签名 `(output, id)` 与函数体 `return digestDisposition(output, id) === "digested"` 不变；内置 grep `coversDigestId(` 全仓 ⇒ 定义 1 处 + 本批单测档 7 处，生产面 0 处 |
| A4（条目 9）`## CLI 18.` 节注数词 | ✅ | `test/rtm/loop.md` 该行末段 `三态` → `两态`，其余逐字不动 | 兄弟节 `## CLI 19.` 同形 `两态`；`## CLI 16.` ∥ `## CLI 23.` 未动（§6 裁定不并进本批） |
| U10 断言（配合 A1） | ✅ | 本批单测档 U10：`after ${DA_MISS_LIMIT} rounds` → `after ${DA_MISS_LIMIT} such rounds`，并补「含 `next system turn`」∥「不含 `next digest round`」两行 | §2 §十 前言「只 U10 增一条断言」按两个方向落成一判据 |

### 决策披露（修正轮）

| # | 项 | 形态 |
|---|---|---|
| 1 | 出列表改动 | 无（派单四档全在清单内）。下表第 2 行是本席派单 `files` 之外的改动，逐条披露 |
| 2 | 本批单测档 U10 同步 | `docs/batches/2026-11-16-digest-deferred-not-covered.test.mjs` 不在本席派单 `files`，但在 §2 §四 受影响文件表内：A1 改了文案 ⇒ 旧断言 `after 4 rounds` 必红，故按 §2 用例表 U10 行改写并补两行重投措辞断言 |
| 3 | A1 目标串内的连带措辞 | 目标串同时把 `each such round counts toward escalation — after <limit> rounds` 换成计数句新形；按 A1 给的目标串逐字落，未擅改 |
| 4 | A3 注释缩进 | §2 §十 A3 目标块续行带两个前导空格，本档既有注释形是 ` *  `；按文件既有形落，字句逐字不动 |
| 5 | 既有断言零改动 | `18-1` · U1–U9 · U11 · U12 一字未动（§2 §十 前言） |

### 实跑读数（修正轮）

- `node --test docs/batches/2026-11-16-digest-deferred-not-covered.test.mjs` = **12 pass / 0 fail**（U1–U12）。
- `node --test test/integration/digest-empty-round.test.mjs` = **2 pass / 0 fail**（`CLI 18-1` ∥ `CLI 18-2`）。
- A1 判据机器实读（import 该常量取值）：`next system turn` = true ∥ `next digest round` = false ∥ 计数句 = true ∥ `<ids>` = true ∥ `<limit>` = true ∥ 单行 = true。
- A1 红侧（批起快照 `f05df00c:thincoder-core/agent/helpers.mjs`）：该常量旧句为 `Not yet accounted: <ids>. Do not omit any.]`，既无 `next system turn` 也无 `next digest round` ⇒ U10 的重投措辞断言在旧码上必红。
- `doc_check(mode:"gate")`（`test/rtm/loop.md`，已 `git add`）= **DOC-CHECK GATE: PASS**。

### 审计与代码评审轮次 · 终态（修正轮）

| 轮 | 形态 | 结论 |
|---|---|---|
| 内部偏离审计（explore，只读） | 1 轮 | A1–A4 逐条「满足」；偏差四类全 0（部分实现 · 静默简化 · 设计漂移 · 表外未披露改动各 0）；观察 3 条（U10 落成两行 assert · `loop.md` 节注另有一处 `∥「规则」`归属不可判 · §5 缺修正轮记录，本段即补） |
| 内部代码评审（advisor `type:"code"`，同步） | 1 轮 | `VERDICT: pass` · 🔴 0 · 🟡 2 · 🔵 2 · must-fix 0（结论由工具写进 §3 轮次 4） |
| 修正轮 | 0 轮 | 4 条均非本席可改：🟡1 = §1 明文另批扫；🟡2 = §6 用户裁定 A 的交付后独立 fix；🔵3 = 出处声明批前即不实（设计档全文无 `digest accounting`，非本批所造）；🔵4 = §2 §十 明文「U11 一字不动」，不得为其增断言 |
| 终态 | — | **clean**（无 🔴、无 must-fix；1 审计轮 + 1 评审轮 + 0 修正轮） |

### 上抛与线索（父侧决定，未擅动）

- **🟡 收口注意（不属本席笔）**：本批注释坐标只收了 `run-start.mjs` 一处。`helpers.mjs` 两枚手动档常量注释仍写 `AGENT-LOOP-ASYNC-POOL.md §6.8`（该档 §6 是「中止丢弃」、无子节），与同档 AUTO 常量的 `§8.6` 并存 ⇒ 同一机制一真一假两个坐标。收口别写「注释坐标已收正」。
- **🟡 交付后独立 fix（用户裁定 A · §3 轮次 2 第 1 条）**：`deferred` 复位使 `_daDelivered` 不再等义「内容已在历史」；`thincoder-core/agent/suspension.mjs` 的 `if (e?._daDelivered === true) residual[kept++] = e` 与 `run-start.mjs` 的 `if (e?._daDelivered === true) pendingAsync[kept++] = e` 两处仍按旧义分区 ⇒ 该条可能被当残差再注入一次并提前离账（不丢件）。
- **线索**：`helpers.mjs` 的 `DIGEST_ACCOUNT_DOMAIN` 注释自述 `Verbatim from the mechanism doc`，而该句在 `docs/core/design/AGENT-LOOP-ASYNC-POOL.md` 零落点（全文无 `digest accounting`）；批前即不实，非本批所造。
- **线索**：`AUTO_TURN_DIGEST_DOMAIN_AUTOAPPROVE_ENG` 零用例（U11 只测普通变体），唯一护法收口即删。

**落地核对：无**（设计档 §8.2「下一系统轮重投该报告」与本批 A1 后的要求行同义，无条文变假）

## §6 验证与收口（父代理）

### 验证与收口（进行中）

**设计评审 round 1**：`pass`（0 🔴 · 7 🟡 · 3 🔵）。设计 token 已签发，按凭证纪律不落档。

**处置路径（机制决定，非父侧选择）**：评审通过后被审文档进入冻结窗口，本轮零写入；10 条 findings 一律在 eng-coder 交付后统一修。这不是把它们推给下一轮，而是 token 绑定的是本次送审的字节——此刻改一个字，实现方建出来的东西就与评审读过的东西不是同一份。

| # | 严重度 | 裁定 | 内容 |
|---|---|---|---|
| 1 | 🟡 | 实现后补 | 投递账复位改变 `_daDelivered` 语义，`suspension.mjs` 退出清场与 `run-start.mjs` 续跑重入两处读者按旧义读它 |
| 2 | 🟡 | 实现后补 | 处置词解析未钉「哪一个 `]`」；未识别词判 `null` 是行为改变但无场景引据 |
| 3 | 🟡 | 实现后补 | `§2` 第七节 `> 节注：` 一处自相矛盾：替换文本枚举含 `18-2`，紧随一句说它不进枚举，AC-9 又反过来 |
| 4 | 🟡 | 实现后补 | 设计档 `§8.6` 指「timer 见 §7」，而 `§7` 无一字讲 timer 域文本 |
| 5 | 🟡 | 实现后补 | `§2` 缺最近先例行（内容散在 `§1` 调研与 `§3.3`） |
| 6 | 🟡 | 实现后补 | `§2` 缺调研证据行（最近处是 `§1` 的「库外 = B 类」） |
| 7 | 🟡 | 实现后补 | 新名（`digestDisposition` ∥ 两枚 AUTO 常量 ∥ `§8.6` ∥ `18-2`）缺三问答案 |
| 8 | 🔵 | 实现后补 | `§五` 未写可跑的改动面单测命令，集成半边在本轮跑还是收口跑未明 |
| 9 | 🔵 | 实现后补 | AUTO 档分支前提（该会话 `autoApprove = true`）无引据读数 |
| 10 | 🔵 | 实现后补 | 两处同族悬空锚未收：`helpers.mjs` 引 `TOOLS.md §6.15.3`、集成档头注引需求档 `§4.15 F-DA3`（需求档消化账务实为 `§4.3`，无 `F-DA3`） |

**第 1 条的特殊性**：其余九条是文书与措辞，改的是写法；第 1 条改的是设计语义——要么在 `§8.2`/`§9.1` 写明两处读者的预期行为并接受，要么换一个与「内容已在历史」解耦的标记。后者会动 `suspension.mjs`，而该档不在本批受影响文件表内，补它要带档位结论。

**评审自跑的 spot-check（与父侧独立读数一致）**：档位四档读数（216 ∥ 528 ∥ 196 ∥ 160）复核相符；机读清单只列源码与测试档、三列头齐；设计档不携受影响文件表 / 用例表 / 验收行；`§七` 是点名 delta 不是计数；需求档 `§4.3` 例外与设计 `§9.1` 同义；重投路径在机制上成立（`releaseChildHold` 保 `report`、`injectAsyncResult` 无去重水印、`turn-loop` 累 `_lastRunOutput` 使常量 `deferred` 回复能被见账读到）。

**未闭合**：findings 1–10 待实现交付后统一处置；`§2` 第七节逐字目标文本待随第 3 条一并定稿。

**第 1 条走 A（用户裁定 2026-11-16 15:43，原话「A」）**：现在实现，第 1 条于交付后作为独立 fix 补——或写明两处读者的预期行为并接受，或换一个与「内容已在历史」解耦的标记（后者要动 `suspension.mjs`，该档不在本批受影响文件表内，补它须带档位结论）。选 A 的依据：主路径正确、缺口窄且有界（teardown 竞态 ∥ 一轮内 resume 重入，后果为多投一次并提前离账，不丢件），而先补设计需重签 token、`§2` 与设计档双双重走。

**实施已派**：eng-coder `round = initial`，设计 token 取自本次评审签发（不落档）。

### 实施核验（父侧实跑 2026-11-16 16:20）

| 命令 | 读数 |
|---|---|
| `node --test docs/batches/2026-11-16-digest-deferred-not-covered.test.mjs` | 12 pass / 0 fail |
| `node --test test/integration/digest-empty-round.test.mjs` | 2 pass / 0 fail（`CLI 18-1` 逐条仍绿） |

代码实读：`digestDisposition` 三值 · 同 id 两词同场取 `deferred` · 见账 pass 的 `deferred` 支只做「计一轮 + 复位投递账」· `run-start.mjs` 新增支以 `isDigestRound` 守门只覆盖消化轮。均为声明所述。

### 实施后修正清单（两席分工；本批 implement 已交付，以下为 fix round 目标）

**A 组 —— eng-coder 笔（代码与测试面）**

- **A1（实质 · 父侧发现，非评审条目）** `helpers.mjs` 要求行文案里 `delivered again in the next digest round` 与机制不符。证据：`run-start.mjs` 投递循环在 `if (pendingAsync?.length)` 内、门控 `shouldDeliverEntry(e, autoTurn)` 只看 `autoTurn`，**不在** `if (digestRound)` 分支内 ⇒ `deferred` 复位后任何系统轮都会重投（消化 ∥ 上行 ∥ timer）。需求 §4.3、设计 §8.2 ∥ §9.1、代码注释 L55 三处均写「下一系统轮」，只此句写「digest round」。改为「next system turn」一类措辞，使模型预期与门控一致。
- **A2** `run-start.mjs` 的 `§6.8` 悬空锚（该档 §6 为「中止丢弃」，无子节）位于本批改动函数正上方；`§6.31` 同族本批未收属 §1 裁定，此条单列不改范围。
- **A3** `coversDigestId` 全仓零生产调用者（见账 pass 直调 `digestDisposition`）。保留或删除都要有据：保留则加一行说明它是导出面兼容壳，删除则同步改动导出与测试。
- **A4** `test/rtm/loop.md` 节注写「三态」却只枚举两例（兄弟节同形写「两态」）——数值与枚举须一致。

**B 组 —— eng-designer 笔（设计档与 §2）**

- **B1** 设计档 §8.6 末段「timer 见 §7」指向落空：§7 无一字讲 timer 轮域文本，真身是 `helpers.mjs` 的 `TIMER_TURN_DOMAIN`（评审 #4）。
- **B2** §2 缺最近先例行 · 调研证据行 · 新名三问答案（评审 #5 / #6 / #7）。
- **B3** §2 §3.1「调用点不变」与事实不符（该函数当前无生产调用点），按 A3 结论改写。

**不修（本批认账）**

- 评审 #1：`suspension.mjs` 投递账复位后的两处旧义读者——用户裁定 A，交付后作独立 fix。
- AUTO 档上行 ∥ timer 轮仍零域文本：设计 §8.6 末句已认账，无实测场景。
- AUTO 档支不取端组合串 `turnDomainText`：设计 §8.6 已写明理由。

### AUTO 档前提：已确证（推翻设计席 fix round 的「取不到」结论 2026-11-16 16:24）

设计席称「故障会话档 `4711d71c…json.12` 内置 grep `autoApprove` = 0 命中 ⇒ 前提只能推断」。**该读数不成立**，父侧实跑：

| 检索（`Select-String -SimpleMatch`，该档 34.7 MB） | 命中 |
|---|---|
| `"autoApprove":true` | **1 处**，在会话档**顶层字段**，显式记录 |
| `AUTO mode is active` | **1 处**（`ensureAutoReminder` 只在 `agent.autoApprove` 为真时推送） |
| `No one is waiting for this reply` | 0 处 |
| `organize only` | 0 处 |
| `End the turn once the summaries are written` | 0 处 |

**结论**：AUTO 档前提是**读数**不是推断；域文本三句**确为零注入**。设计席提的分叉（「若该旗为 false，则根因是注入了没被读」）**不成立**，条目 5 修的就是那次事故。

**顺带一条机制事实**：`digest accounting` 在该档仅 1 处，位置是模型的 `reasoning_content`（它自己复述「The digest accounting requires ack for #23」），**不是持久化的 transient 正文** ⇒ transient 消息不入档，故「域文本 0 命中」只能作「模型从未见过」的**弱正面证据**，不能作反证；本节用 `"autoApprove":true` 与 `AUTO mode is active` 两条硬读数立论。

### 修正清单增补

- **B4（eng-designer 笔）** §2 第九节的 AUTO 前提读数按本节改写为确证态，删去「取不到档位事实」与推断标记。
- **A5（eng-coder 笔）** 无新增代码项；A1–A4 不变。

### 裁定：`test/rtm/loop.md` 另两节注（CLI 16 ∥ CLI 23）**不并进本批**（2026-11-16 16:35）

设计席上抛「是否并进 A4 一并改」。**不并**，理由是实测后发现该文件的「N 态」存在两种口径，不是改两个数词能了结的。

全 8 条「态（行序）」节注实读：

| 节 | 写 | 枚举 | 枚举条数 | 覆盖的判定态 |
|---|---|---|---|---|
| CLI 11 | 三态 | 11-1 正常 · 11-2 边界 · 11-3 边界 · 11-4a 错误 · 11-4b 错误 · 11-5 边界 · 11-6 正常 · 11-7 边界 · 11-8 边界 · 11-9 错误 | 10 | 3（正常/边界/错误） |
| CLI 15 | 三态 | 15-1 正常 · 15-2 错误 · 15-3 边界 | 3 | 3 |
| CLI 16 | **三态** | 16-1 正常 · 16-2 边界 | 2 | **2** |
| CLI 18 | **三态** | 18-1 正常 · 18-2 边界 | 2 | **2** |
| CLI 19 | 两态 | 19-1 正常 · 19-2 边界 | 2 | 2 |
| CLI 23 | **三态** | 23-1 正常 | 1 | **1** |
| CLI 25 | 两态 | 25-1 正常 · 25-2 边界 | 2 | 2 |
| CLI 32 | **四态** | 32-1 正常 · 32-2 正常 · 32-3 边界 · 32-4 边界 | 4 | **2** |

**两种口径并存**：CLI 11 与 19 / 25 按**覆盖的判定态种类**计（11 有 10 个用例仍写「三态」）；CLI 32 按**用例条数**计（4 条写「四态」，而它只覆盖正常与边界两态）。

- **CLI 18 改「两态」成立且与口径一自洽**（2 条用例、2 种判定态，与 CLI 19 / 25 同形）⇒ A4 维持。
- **CLI 16 / 23 不能就地改**：改「两态 / 一态」按口径一对，按口径二错。要改得先定全册口径，属另一批活；本批只收 CLI 18。

**记入未闭合项**：`test/rtm/loop.md` 的「N 态」口径二义（口径一 = 判定态种类，见 CLI 11；口径二 = 用例条数，见 CLI 32），受影响节 CLI 16 ∥ CLI 23 ∥ CLI 32。另批定口径后整册扫。

### eng-coder 派单前置：A 组已落 §2 第十节

`§2` 第十节「修正四条（A 组）」含条目 6–9，逐条给落点、整段目标文本、读面判据、禁止面；`§一` 条目表、`§四` 动作格、`§五` AC-11、`§四` U10 断言、`§六` 决策 10、`§3.4` 理由均已同拍。A 组可执行。

### A 组核验（父侧实读 + 实跑，2026-11-16 16:58）

**四条逐条实读，非转述**：

| 条目 | 落点实读 | 判 |
|---|---|---|
| A1 | `helpers.mjs` `DIGEST_ACCOUNT_DOMAIN` 现文含 `the report is delivered again in the next system turn, and each digest round that still leaves it unhandled counts toward escalation — after <limit> such rounds` | ✅ 门控 `shouldDeliverEntry(e, autoTurn)` 只认 `autoTurn`，文案与它同义；且把「重投（下一系统轮）」与「计数（消化轮）」分开说，与 §2 §3.4 一致 |
| A2 | `run-start.mjs` `// digest D-S6 manual tier（AGENT-LOOP-ASYNC-POOL.md §8.6）: action-domain reminder (system-driven turn — organize only).` | ✅ 禁止面守住：该档另 4 处 `§6.8`（`restoreGuard` 导入注 ∥ `_inAutoTurn` 行内注 ∥ 继承注 ∥ 注入前注）一处未动 |
| A3 | `digest-account.mjs` `coversDigestId` 头注「当前无生产调用者（见账 pass 直调 `digestDisposition`）：保留导出只为导出面兼容，不为新增调用点」 | ✅ 与 §2 §3.1 已改的表述同字 |
| A4 | `test/rtm/loop.md` `## CLI 18.` 节注「两态（行序）= 18-1 正常 · 18-2 边界」 | ✅ 与 `test/RTM.md` 标题、`§七`、AC-9 四处同字 |

**测试父侧实跑**（不采信子代理读数为准）：

- `node --test docs/batches/2026-11-16-digest-deferred-not-covered.test.mjs` → **12 pass / 0 fail**（U1–U12）
- `node --test test/integration/digest-empty-round.test.mjs` → **2 pass / 0 fail**（`CLI 18-1` ∥ `CLI 18-2`）

`18-1` 一字未改且仍绿 = 「沉默不重投」这条安全边界没有被本批改动破坏，AC-8 成立。

**超派单面披露**：`U10` 的三条断言（`after ${DA_MISS_LIMIT} such rounds` ∥ `includes("next system turn")` 为真 ∥ `includes("next digest round")` 为假）由本轮 A1 连带修改。该档在 `§四` 受影响文件表内，改动已披露，判定为可接受。

### 评审 #13 finding 处置

| # | 级 | 处置 |
|---|---|---|
| 1 | 🟡 | **改**：`§2 §3.1` 的「两词同场」引据改用可复现路径，不再挂 §1 事故形态——该事故只有一处 ack（`digested`）＋散文，机制看不见，正是 §8.2 边界句自陈的那一类 |
| 2 | 🟡 | **记债**：`_daDelivered` 复位与两处旧义读者（`suspension.mjs` `finishSuspension` 残余过滤 ∥ `run-start.mjs` 回退支分区）冲突。用户已裁定 A = 交付后独立 fix；本条独立成债，本批不改语义（改标记要动 `suspension.mjs`，属设计变更，须新评审） |
| 3 | 🔵 | **改**：设计档 `§8.2` 的「读词位置定死」补一句 id 扫描起点（`digestDisposition` 只从本行首个 `[digest-ack` 起找 id，标记之前的 id 不算表态） |
| 4 | 🟡 | **认账不排期**：`helpers.mjs` 三处 `§6.8`（`L156` 守卫标记集 ∥ `L480` ∥ `L490` 两枚手动档常量）与 AUTO 常量的 `§8.6` 并存，同一机制一真一假两个坐标。按 `§1` 裁定该族另批扫 |
| 5 | 🔵 | **改**：`§2 §七` 补齐 `CLI 18-2` 服务哪条需求与用户进入口 |
| 6 | 🔵 | **改**：`§2 §九` 补一行先例坐标（设计档小节 ∥ 先例批 `digest-retry-amplify` ∥ 采用点）与偏离的持久理由，指向 `§3.3` |

### 设计评审第二轮（#13）与反馈环返工

**父侧违规在先，如实记录**：`#8` 通过后，正确动作是「记 findings 进批档 → 立刻派 eng-coder → 交付后再改文档」。父侧实际先派 designer 连改三轮文档才派实现，违反「评审通过后到实现开始前不得编辑被审文档」。代价 = 凭据封条失效、重跑一轮设计评审（`#13`）。这笔返工是父侧花掉的，不是机制在为难。

**`#13` 结果**：`pass` · 🔴 0 · 🟡 3 · 🔵 3。`#13` 独立复核了档位读数、机读清单、`§七` 点名 delta、需求 `§4.3` 与设计 `§9.1` 同义、重投链路可行性，与父侧读数一致。

**`#13` findings 逐条落地**（处置表见上一节；落点已由 designer `#16` / `#17` 写入并经父侧实读）：

| # | 级 | 状态 | 落点 |
|---|---|---|---|
| 1 | 🟡 | 已改 | `§2 §3.1` 引据换为可复现路径；`§2 §六 决策 2` 同处残留由 R5 一并清（父侧扫全档发现 R1 只改了 `§3.1`，决策 2 仍挂 `§1` 关键行） |
| 2 | 🟡 | 记债 `#2507` | `_daDelivered` 复位与两处旧义读者冲突；用户裁定 A，本批不改语义 |
| 3 | 🔵 | 已改 | 设计档 `§8.2` 补 id 扫描起点 |
| 4 | 🟡 | 认账不排期 | `helpers.mjs` 三处 `§6.8` ∥ AUTO 常量 `§8.6` 并存，`§1` 裁定另批扫 |
| 5 | 🔵 | 已改 | `§2 §七` 补服务需求 + 用户进入口 |
| 6 | 🔵 | 已改 | `§2 §九` 补先例坐标表（四行，回指 `§3.3`） |

### 父侧调度失误记录（本批三次 + 一次子代理越权）

同一根源：**把「记下来」当成「交下去了」**。

| # | 失误 | 代价 |
|---|---|---|
| 1 | 评审通过后改被审文档 | 一轮重审（`#13`） |
| 2 | 把 A 组四条写在 `§6` 而非 `§2` | 一轮 designer（`#10` 白跑）——`§6` 读者是父侧，`§2` 才是 eng-coder 的任务书；照当时 `§2` 派出去会静默少做四条 |
| 3 | 把评审 findings 写在 `§6` 而非 `§1` | 一轮 designer（`#15` 答错题）——designer 的方向只能从 `§1` 进，它读到 `§6` 那张表只当记账，回头去判 `§3` 轮次 4 的归属 |

**子代理越权一处**：designer `#16` 自行建了台账行 `#2507`。台账写入只有主 agent 有权限。内容正确（`trigger=条件`、`resume_when` 指向本批收口后另起独立 fix 批），父侧认下该行不撤——撤回一条内容正确的债只是制造噪音。流程违规在此记一笔。

### 收口门读数

| 项 | 读数 |
|---|---|
| `doc_check` gate（绑批档） | 子代理写入时随带 `PASS`；父侧独立调用无批档绑定，回裸 `PASS` = 无改动区可判，**不作数** |
| `doc_check` report（整档判，父侧跑） | `DOC-CHECK GATE: PASS`，四档：设计档 ∥ 需求档 ∥ `test/RTM.md` ∥ `test/rtm/loop.md` |
| 单测档 | `docs/batches/2026-11-16-digest-deferred-not-covered.test.mjs` **已删**（用毕即删） |
| 集成套件 | `test/RTM.md` 现 47 条 CLI 用例，对 50–100 窗口偏低；本批改 1（`CLI 18` 标题/目的句/节注）· 增 1（`CLI 18-2`）· 删 0 |
| 集成实跑（父侧） | `node --test test/integration/digest-empty-round.test.mjs` → 2 pass / 0 fail |
| `CLI 18-1` 未动且仍绿 | 成立 = 「沉默不重投」这条安全边界未被本批破坏（AC-8） |

**落地核对处置**（`§5` 两条，均为「设计条文变假」而非「代码错」）：`§8.6` timer 指针走空已由 B1 改指两枚真实常量；`§8.2` 与模型侧要求行措辞不同已由 A1 把文案改到「下一系统轮」同义。两条均已在文档面闭合，无代码返工。

### 本批新债

**本批新债 2 条 + #2507 [#2508]**

- `#2507`（`待讨论` · `条件`）：`_daDelivered` 复位后与两处旧义读者冲突，绕过有界升级。另起独立 fix 批，须动 `suspension.mjs` 并重评审。
- `#2508`（`待讨论` · `条件`）：`test/rtm/loop.md` 节注「N 态」口径二义（判定态种类 ∥ 用例条数），受影响 `CLI 16` ∥ `CLI 23` ∥ `CLI 32`。

### 未闭合（指针，不展开）

- `helpers.mjs` 三处 `§6.8` 悬空锚族（`§1` 已裁定另批扫，`§13` finding 4 认账不排期）——承接批待点名。
- `§6.31` 族余 14 档未处置（本批只收 `digest-account.mjs` ∥ `helpers.mjs` 两档）。
- 另一族悬空锚 `§6.7.x` ∥ `§6.8` ∥ `§6.9` ∥ `§6.10` ∥ `§6.12` ∥ `§6.32.6` 未扫。
- AUTO 档上行 ∥ timer 轮仍零域文本；端 `composeTurnDomain` 未覆盖 AUTO 档——设计 `§8.6` 已认账，无实测场景。
