# 2026-11-18 · remove-summarize-prompt
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-18 · 来源 = 来源 = 用户 2026-11-18 14:58 原话「把 SUMMARIZE_PROMPT 整个去掉，不要注入了。走流程就走流程。」。
> 台账 = #2533（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-18
批起 sha = 1c0f6990d3af4765d68b77a812af54e8bde34446
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

覆盖账 = #2533

- **已定决定（15:08，最终）**：`SUMMARIZE_PROMPT` 回退到 2026-11-16 之前的旧句——删掉 `WORK STILL IN FLIGHT` 整行与 `still in flight 的例外` 那句延伸；`anchors` 与 `NEVER cut` **不动**（旧版就有，长期没出事） · 用户原话：「不用砍那两句，原来没问题，就说明问题不在那里，应该是出在"工作状态的找回"这一节的需求上了，我们是压缩上下文，要把当前工作状态压缩进去，它给上纲上线了。」 · 时间：2026-11-18 15:08

- **作废链**：①「压缩摘要整体退场」（14:58） ②「删三行含 `anchors` ∥ `bullet-point`」（15:03）——两条都是我的读法，被用户依次推翻。

- **已定决定（15:12，流程约束）**：还原也必须走流程——需求档与设计档不改，下一轮设计会把它重新做进去，所以本批的改动面**必须含需求层与设计层**，不是只改代码 · 用户原话：「你不能一步还原，还原了需求和设计没改，下次还会做进去，就算要还原，也得走流程还原。」 · 时间：2026-11-18 15:12

### 需求层的条文（实读 `docs/core/requirements/CONTEXT-COMPACTION.md`）

- §4 摘要与双线，既有那句（2026-11-16 之前就在，未改）：「摘要保留当前任务、设计决策、文件、未决点和约束，区分已完成与进行中。」——简单、正确，不肇事。
- §4 同节新增一条（2026-11-16 那波加的）：「压缩后模型能看到机制回注的在飞工作状态块：在途批档的路径与其既定边界（`§1` 已定决定摘录）、台账未结项及其编号。块只给路径与继续点…」
- §11 验收同批新增一条：「压缩后回注块出现、二次压缩只留一份、台账读失败时压缩照常且该块不出现、台账库不存在时按空账处理并照出块。」
- **要害**：需求层这两条写的是**机制回注块**（`compaction-work-state.mjs`），不是提示词里那句 `WORK STILL IN FLIGHT`。提示词那句的出处只在设计层 §6.1——设计要求把「机制回注」升级成「两条载体各担一半」，于是又给摘要加了一条硬要求。

### 根因（用户判，本席核过后认同）

§6.1「工作状态的找回」把「压缩时顺手把当前工作状态带进去」上纲成了「必须逐条列出在飞批档路径、在途台账行号、各自未决项」的硬要求。

模型照它写，就变成数转数、数写盘次数、把已被推翻的裁定当锚点保留。用户要的只是：压缩上下文时把当前工作状态压进去。

### 版本对照（两版逐行比过的读数）

- 旧版 11 行，现在 12 行；差异只有两处：`用户最近请求` 那行结尾，以及新增 `WORK STILL IN FLIGHT` 整行。
- `anchors` 行与 `bullet-point`/1K 行两版完全一致——所以它们不是肇事者。
- `git show 16d5882a:docs/core/design/CONTEXT-COMPACTION.md` 搜不到 §6.1、`WORK STILL IN FLIGHT`、`两条载体` ⇒ 整节是 2026-11-16 那批新加的。

### 工作区状态（这条决定回退怎么做）

- 2026-11-16/17 整波**全部未提交**：139 文件、11019 增、1581 删。
- `compaction-work-state.mjs` = 新增已暂存；`CONTEXT-COMPACTION.md` = 暂存修改；`context.mjs` = 未暂存修改。
- `git log -S "WORK STILL IN FLIGHT" -- thincoder-core/context.mjs` 空 ⇒ 提示词那两处从没进过提交。
- 推论：**不能用 `git restore`**——`context.mjs` 那 271 行未提交改动里包着整个 `context-push.mjs` 重构，一还原全丢。回退是那两处的定点文本编辑。

### 要改的地方（四层，一层不改就会被下一轮重新做进去）

| 层 | 坐标 | 改什么 |
|---|---|---|
| 需求 | `docs/core/requirements/CONTEXT-COMPACTION.md` §4 | 那两条：既有那条「摘要保留当前任务…」按需收紧；新增那条「机制回注的在飞工作状态块」要不要留，随下述待定项 |
| 需求 | 同档 §11 验收 | 同上：那条「压缩后回注块出现、二次压缩只留一份…」随需求条一起定去留 |
| 设计 | `docs/core/design/CONTEXT-COMPACTION.md` §6.1 | 整节重写：去掉「两条载体各担一半」里「摘要自带指针」那一半，去掉「两句并存后的裁法」 |
| 代码 | `thincoder-core/context.mjs` | 提示词那两处（删 `WORK STILL IN FLIGHT` 整行、回退「用户最近请求」那句），其余一行不动 |
| 测试 | `docs/batches/2026-11-16-compaction-work-state.test.mjs` | 断言 §6.1 必须有 `WORK STILL IN FLIGHT` 句，改完必红；已收口批的单测档按用完即删本不该留 |

### 已定决定（15:15，载体取舍 = A）

走 **A**：保留 `thincoder-core/compaction-work-state.mjs`（机制回注那条载体），只去掉「摘要必须自带指针」那一半 · 用户原话：「A，开工。」 · 时间：2026-11-18 15:15

四层改动面据此定下：

- **需求层不动**：`docs/core/requirements/CONTEXT-COMPACTION.md` §4 那条「机制回注的在飞工作状态块」与 §11 验收那条，描述的都是**机制块本身**（路径、边界、台账编号、读失败的降级），一个字都没要求摘要列指针。实读原文见上节「需求层的条文」。所以这一层保留原样。
- **设计层要改**：`docs/core/design/CONTEXT-COMPACTION.md` §6.1——去掉「两条载体各担一半」里的「摘要自带指针」那一半；去掉逐字引用提示词两处的段落；去掉「两句并存后的裁法」。只留机制回注一条载体。
- **代码层要改**：`thincoder-core/context.mjs` 的 `SUMMARIZE_PROMPT` 两处回退到 2026-11-16 之前的旧句（删 `WORK STILL IN FLIGHT` 整行，回退「用户最近请求」那句延伸）。`anchors` 与 `bullet-point` 两行不动。其余 271 行未提交改动已于 `118ce922` 落库，本次只动提示词那两处。
- **测试层要删**：`docs/batches/2026-11-16-compaction-work-state.test.mjs`——它断言 §6.1 必须有 `WORK STILL IN FLIGHT` 句，设计改完必红；已收口批的单测档按用完即删本不该留。

### 不在本批范围

摘要机制本身保留：`compressIfNeeded` 照旧调模型、`applyCompression` 照旧写注记、`FALLBACK_NOTE` 不动、焦点块 F-CC2 与面板回调保留。

### 已定决定（15:18，评审把关口径）

评审意见**不照单全收**：每条都拿用户原话验一遍——「我们是压缩上下文，要把当前工作状态压缩进去」。对得上的才算缺陷；把摘要变回清单义务的一律按 `Not an issue` 驳回并给证据，不为迎合去 `Fixed` · 用户原话：「我怕它又把戏加回去，而且后面的设计/评审循环也要注意，这些加戏估计就是设计/评审来回碰撞加出来的，你要严格把关，不要评审说什么就什么。」 · 时间：2026-11-18 15:18

### 主席复核（设计席 #5 交稿后，四条硬核对）

| # | 判据 | 读数 |
|---|---|---|
| 1 | 「两条载体」字样已消失 | 设计档全域 grep `两条载体` 零命中 |
| 2 | 提示词逐字引用已消失 | grep `WORK STILL IN FLIGHT` ∥ `still in flight` ∥ `两句并存` 均零命中 |
| 3 | 机制回注那一半完整保留 | §6.1 仍逐条写着载体、块形状、取法、有界、注在哪里、不落槽 |
| 4 | 无新的清单式要求 | §6.1 明写「摘要不承担这条，也不该承担」，并写明清单义务为何被否 |

一条更正：设计席 §2 写的需求档节号「§10 验收」**是对的**，我先前的「§11」错——需求档只到 `## 10. 验收`，没有 §11。

### 已定决定（15:22，自动推进）

本批全程自动推进：评审过即发实施，中间不再停等启动词 · 用户原话：「这个修改尽快做完落地，然后我要重新加载代码，否则会一直被这个跑偏了的压缩环节困扰。」 · 时间：2026-11-18 15:22

### 设计评审裁定（第 1 轮 · 🔴 0 · 🟡 4 · 🔵 2）

评审 `VERDICT: pass`（§3）。六条逐条核过，不照单全收：

| # | Action | Detail |
|---|---|---|
| 1 | Deferred | §6.1 说「档内删 `stripWorkStateReinjection`、头注同改」——实测该符号在 `thincoder-core/` 全域零命中（只命中 `workStateBlock`），句子指向一件已经做完的事。真缺陷，但评审已过、设计档在零写窗口内，按规程记于此，落完实施由设计席定点改 |
| 2 | Deferred | §6.1 引「`if (compressFallback(agent)) return true`」——代码实为 `compressFallback(agent, workState)`，引文陈旧。同上处理 |
| 3 | Not an issue | 「§2 无先例条目」——本批不新增任何名字 ∥ 组件 ∥ 端点 ∥ 文案，只删；先例三问落的是「每处新落点一行」，无新落点即无此行。且这类证据的家在设计档与 §1，不在 §2 |
| 4 | Fixed | 勘察证据行落在本节下方（库内 ∥ 库外两行）——这条该落 §1，评审在 §2 里找，找错了面 |
| 5 | Not an issue | 「§2 E3 的『E1 落完必红』」——实测该测试档 L27 就 `import { stripWorkStateReinjection, … } from "…/compaction-work-state.mjs"`，而该导出已不存在，故它改前即红。E3 = 删档，结论不变 |
| 6 | Deferred | §6.1「`applyCompression` 因此只做三件事」——代码另有 `setInject(agent, "note", …)` 与 `rebaseMeasured`，计数陈旧。同上处理 |

上面三条 Deferred 是同一批收尾：实施交付后由设计席一趟定点修完，不拆多轮。

### 勘察（本批）

- 库内 = 已查：`SUMMARIZE_PROMPT` 全仓引用 ∥ `docs/core/design/CONTEXT-COMPACTION.md` §6.1 ∥ `docs/core/requirements/CONTEXT-COMPACTION.md` §4∥§10 ∥ `git log -S "WORK STILL IN FLIGHT" -- thincoder-core/context.mjs` → 提示词那两处从未入过提交；§6.1 整节由 2026-11-16 批新增（`git show 16d5882a:…` 无此节）。
- 库外 = B 类：改动面 = `thincoder-core/context.mjs`（一段提示词常量）∥ 删一个批档单测；外部断言 = 零。

### 实施后待修（设计档，交付已落，由设计席一趟修完）

实施已落（`6f24f3d2`）。下列七处在 `docs/core/design/CONTEXT-COMPACTION.md` §6.1 里与代码或与现状不符，一趟改完，不拆多轮：

| # | 位置 | 现在写的 | 实际 / 应为 |
|---|---|---|---|
| 1 | 「本节的函数与常量三问」 | 「档内删 `stripWorkStateReinjection`、头注同改」 | 该符号在 `thincoder-core/` 全域已零命中——句子把一件做完的事写成了待办 |
| 2 | 同节 | 「现成写法是三段相邻 push 内联在 `applyCompression` 里」 | `reinjectAfterCompaction(agent, workState)` 早已抽出 |
| 3 | 同节 | 「任务表那条前缀过滤器同批退场」 | 该过滤器已退场 |
| 4 | 「契约」 | 「`if (compressFallback(agent)) return true`」 | 代码是 `compressFallback(agent, workState)` |
| 5 | 「压缩的切点」 | 「`applyCompression` 因此只做三件事」 | 另有 `setInject(agent, "note", note)` 与 `rebaseMeasured` |
| 6 | 「不落槽」段末句 | 「摘要正文里的指针也还在」 | 本批回退后摘要不再携带指针，这半句已不成立；块的来源是机制回注，不是摘要 |
| 7 | §6.1 与 `context.mjs` 头注 | 「消费者表」 | 档内那张表叫「消费点表」，同一措辞在 `compaction-work-state.mjs` 头注沿用 |

第 6 条是本批落地造成的失真，处置 = 改设计档，不是改代码回去——回退正是本批的目的。

### 实施后待修（设计档里的反向指针，与上节同批）

设计档有 7 处把施工清单外挂到批档，句式都是「逐处清单在批档 §2『施工地图』」：

- L7（§0 读面收全的括注）
- L100（§1.1「连带面」）
- L218、L281、L294、L302（各节末句）
- L237（§1.1「写那一格即覆盖旧值」段末）

方向是反的：状态档引批档，而批档可整本删掉——删了指针就死，规则还在但读的人找不着施工清单。本批已改这本设计档（§6.1 七处），按「改了这份档就修它里面的问题」一并收。

处置 = 删掉指向子句、规则留在原地；不要改成「见某节」的相对指针。

另一处同类但在代码面：`thincoder-core/context.mjs` 与 `thincoder-core/compaction-work-state.mjs` 各有一处注释写「§6.1 消费者表」，档内那张表叫「消费点表」。同名两版是缺陷，由 eng-coder 单独一笔收，不在设计席笔上。

## §2 批次任务与设计（eng-designer）
**状态行**：设计完成

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内三列表（表头 | 档 | 分拆方案 | 行数 |、分隔行 |---|---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — | <该档在批起快照上的内容行数> |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。第三列：该档在批起快照上的内容行数（量法 = `countContentLines`），快照里没有这一档写 `新`>

## 一、本批条目（覆盖 #2533）

| # | 条目 | 层 | 落点 | 谁落 |
|---|---|---|---|---|
| E1 | 设计 §6.1 收成**一条载体**：删掉「摘要自带指针」那一半、两处提示词逐字引用、「两句并存后的裁法」；机制回注那部分全文保留 | 设计 | `docs/core/design/CONTEXT-COMPACTION.md` §6.1 | 本席（本轮已落） |
| E2 | `SUMMARIZE_PROMPT` 回退到 2026-11-16 之前的旧文：删 `WORK STILL IN FLIGHT` 整行，`most recent request` 那句回退旧句；其余各行一字不动 | 代码 | `thincoder-core/context.mjs` | 实施轮（eng-coder） |
| E3 | 删 `docs/batches/2026-11-16-compaction-work-state.test.mjs`——它断言设计 §6.1 必须有 `WORK STILL IN FLIGHT` 句，E1 落完必红；已收口批的单测档本就该删 | 测试 | 同档 | 实施轮 |
| E4 | 需求层核对 = **不改**（依据见二），不是漏改 | 需求 | `docs/core/requirements/CONTEXT-COMPACTION.md` §4 ∥ §10 | 无人 |

## 二、需求层核对（本批不改需求，核过为据）

需求 §4「摘要与双线」那条「压缩后模型能看到机制回注的在飞工作状态块：在途批档的路径与其既定边界……台账未结项及其编号」，与 §10「验收」那条「压缩后回注块出现、二次压缩只留一份、台账读失败时压缩照常且该块不出现……」，写的都是**机制块本身**（路径、边界、台账编号、读失败的降级），一个字都没要求摘要列指针。

本批删的是设计层给摘要加的那半条规则，需求层那两条因此原样成立——这一层不动不是漏改。

同节「摘要保留当前任务、设计决策、文件、未决点和约束，区分已完成与进行中」由 `SUMMARIZE_PROMPT` 的既有各条承载，回退一条不改：`Most important: preserve design decisions…`、`Distinguish COMPLETED vs IN-PROGRESS…`、`FILES CHANGED`、`UNRESOLVED ISSUES / TODOs` 四条都在旧文里。

实读 = `git show 118ce922^:thincoder-core/context.mjs` 的同一常量（1780 字符；比对的命令与读数口径见 §五 A1）。

五要素核对：模块目标（压缩之后模型仍知道有哪些活在飞）∥ 功能点（两条，措辞可读、逐条可判）∥ 边界（块只给指针与既定边界，未决项正文留在批档与台账）∥ 验收（需求 §10 那四条读数）∥ 依赖（台账库 ∥ 批档目录为可选事实源，读失败降级）——具体到可设计，**无需求缺口，本轮不向上抛需求**。

## 三、设计档落点（§6.1 现态）

本席本轮已在 `docs/core/design/CONTEXT-COMPACTION.md` §6.1 落下的规则，逐条一句话：

- **一条载体**：压缩动作把工作状态块写进 `agent._inject` 的 `work-state` 格，不落机读线；摘要是模型写的、写漏就是漏了，块是机制写的、压了就一定有。
- **摘要不承担**：摘要的篇幅给正文（§6 的 ~1K 目标）；「列出每个碰过的批档路径与台账行号、各自一条未决项」是清单义务，把「压多深」换成「数得全不全」，还会把已被推翻的裁定以「指针」的名义留下来。
- **块只给指针与既定边界**（`§1` 已定决定头两条摘录），未决项正文留在批档与台账里按路径读——需求 §4 的同一句。
- **`COMPACTION_PREFIX` 尾句整段保留**（`Check the batch record's §1 decided rulings and the ledger's open rows for any missing work state — memory search does not hold it.`）：它指的就是块列的那两个面，本批不动。
- **顺带修掉 §6.1 内两处与代码不符的现态句**（同属本节，本笔触碰即修）：注记「压在机读线最前」 → 实际写 `_inject` 的 `note` 格、装配时落在对话之后（§1.1「注记的位置」）；旧版尾句那段描述在代码里已不存在，删掉，只留规范措辞与理由。

**接口合同：本批无新增接口。** `workStateBlock` ∥ `applyCompression` ∥ `compressFallback` 的签名、格位与降级面一字不动；本批在设计面收掉半条规则，在代码面回退一段提示词文本。

**被否掉的候选（留档，别原样再提）**：「摘要自带指针」作第二载体——试验 = 2026-11-16 那批把它连同 `WORK STILL IN FLIGHT` 句做进提示词，产出是摘要去数转数、数写盘次数、把已被推翻的裁定当锚点保留（本档 §1「根因」）。留下的理由是它占的是正文预算，换来的却是机制本就能现读的事实。

## 四、受影响文件与测试覆盖

| 层 | 档 | 本批做什么 | 依据 |
|---|---|---|---|
| 设计 | `docs/core/design/CONTEXT-COMPACTION.md` | §6.1 重写（已落） | 条目 E1 |
| 代码 | `thincoder-core/context.mjs` | `SUMMARIZE_PROMPT` 两处回退；同档注释里指向已删小节的 `§6.1「摘要指令的改法」` 一并收正（该小节本批已不存在，留着是死指针） | 条目 E2 |
| 测试 | `docs/batches/2026-11-16-compaction-work-state.test.mjs` | 删档 | 条目 E3 |
| 需求 | `docs/core/requirements/CONTEXT-COMPACTION.md` | 不改 | 条目 E4 |

**测试覆盖**：本批不新建单测档。对象是一段提示词常量，判据是「与 2026-11-16 之前的旧文逐字相同」（命令见 §五 A1，现跑读数 = `DIFF 1780 2405`，红侧已在）。再立一个逐字抄同一段文本的单测档，等于给同一个判据开第二份会漂的抄本，而它到收口就要删。

**受影响文件（机读清单）**

```text
| 档 | 分拆方案 | 行数 |
|---|---|---|
| thincoder-core/context.mjs | — | 369 |
| docs/batches/2026-11-16-compaction-work-state.test.mjs | — | 477 |
```

**档位结论**：两档在批起快照 `1c0f699` 上的内容行数 = 369 ∥ 477（量法 = `countContentLines`，取数 = `git show 1c0f699:<档>`），**都不越设计时线 500**，故无分拆方案；本批动的是一段字符串常量与一次删档，没有 300 行以上的函数被动到。

## 五、验收对照（每条回指需求或本条决定，读者可判）

| # | 回指 | 判据（读者怎么判） | 读数 |
|---|---|---|---|
| A1 | 需求 §4 第二句 ∥ §1 决定 15:08 | `SUMMARIZE_PROMPT` 全文与 `118ce922^` 上同一常量**逐字相同**；命令 = `node -e "const fs=require('fs'),{execFileSync}=require('child_process');const pick=(s)=>{const i=s.indexOf('export const SUMMARIZE_PROMPT');return s.slice(i,s.indexOf('\n\x60\n',i)+3)};const old=pick(execFileSync('git',['show','118ce922^:thincoder-core/context.mjs'],{encoding:'utf8'}));const now=pick(fs.readFileSync('thincoder-core/context.mjs','utf8'));console.log(old===now?'SAME':'DIFF',old.length,now.length)"` —— 实施轮须报 `SAME` | 现跑 = `DIFF 1780 2405`（红侧成立：此刻多出 625 字符，正是要回退的那两处） |
| A2 | 条目 E1 ∥ §1 决定 15:15 | 读设计 §6.1 全文：不存在「摘要自带指针」「两条载体各担一半」「两句并存后的裁法」「`WORK STILL IN FLIGHT`」任一处（内置 `grep` 该节零命中，本席本轮实跑）；块形状、取法、有界、降级、零条、契约、三问各段与改前逐字一致 | 本轮 `grep` 四串零命中；改动只落在 §6.1 内部七处（本席 8 笔定点编辑） |
| A3 | 需求 §10 四条验收 | 逐条在 §6.1 找到对应规则：块出现（「块的形状」）∥ 压两次只留一份（「注在哪里」的按格覆盖）∥ 读失败降级（「降级」三环）∥ 空账照出（「库不存在不在此列」∥「零条」） | 四段原文都在，本批一字未改 |
| A4 | 条目 E3 | `docs/batches/2026-11-16-compaction-work-state.test.mjs` 不在盘；该目录下无残留用例 | 实施轮报删档结果 |
| A5 | §1「不在本批范围」∥ 需求 §2 ∥ §8 | `compressIfNeeded` ∥ `applyCompression` ∥ `FALLBACK_NOTE` ∥ 焦点块 F-CC2 ∥ 面板回调节点字节不变；`git diff thincoder-core/context.mjs` 只出现提示词常量与那条注释 | 实施轮报 diff 面 |

## 六、集成增量（对 `test/RTM.md`）

**零行**：本批不改任何业务可观测结果——回注块的内容、落点、降级、零条四条读数与改前逐字相同，所以 `CLI 56`（压缩后带得回在飞工作状态：压两次只留一份，台账读不到时照常压缩）不改写、不删除、不新增。

摘要正文的措辞变化没有用例断言，也不该由用例去断言一段模型输出。

## 七、上抛项

1. **[上抛·待裁] 台账 #2522 落在这本设计档上**：它是 `docs/core/design/CONTEXT-COMPACTION.md` §1.1 ∥ §1.2 的四处在飞债，`resume_when` = 「下次改动 `docs/core/design/CONTEXT-COMPACTION.md` 的批次同笔修正」，并入 #2526（`docs/batches/2026-11-17-context-usage-reading.md`）。本批正是「下次改动」，条件成立；但那四处在 §1.1 ∥ §1.2，不在本批改动面 §6.1 上，且 #2526 的批档仍在途。**本席不改它，也不代它裁**：并到本批还是留给 #2526，请主 agent 定。
2. **[上抛·知会] spawn 声明的档路径不存在**：`D:\teamcode\docs\core\design\CONTEXT-COMPACTION.md` 不在盘（`D:\teamcode\docs` 无此目录），实际档 = `D:\teamcode\thincoder\docs\core\design\CONTEXT-COMPACTION.md`（带 `PROJECT-MANIFEST.json` 的那一层）。本席按实际档落笔，无第二个候选。
3. **[上抛·知会] 代码注释里的死指针**：`thincoder-core/context.mjs` 的 `compressIfNeeded` 头注指向 `§6.1「摘要指令的改法」`，该小节本批已不存在。已写进 §四 的 E2 行，实施轮同笔收正。

### 设计档收尾（定点七处 · §1「实施后待修」全数落笔）

七处的证据各在 `thincoder-core/` 源码上；下表给改后的现态句。

| # | 原句（失真点） | 实读依据 | 改后 |
|---|---|---|---|
| 1 | 「档内删 `stripWorkStateReinjection`、头注同改」 | 本席实跑 `grep stripWorkStateReinjection` 于 `\*\*/\*.mjs` = 零命中——一件做完的事被写成待办 | 「块文本只在这一档生成，摘旧由 `agent._inject` 的格位覆盖接手，因此不新立模块、不搬家。」 |
| 2 | 「`existing but unusable:` 现成写法是三段相邻 push 内联在 `applyCompression` 里」 | 实读 `thincoder-core/context.mjs`「function reinjectAfterCompaction(agent, workState) {」 | 答案改 `existing:`：住该档、档内不导出、三段各写 A 段一格、唯一调用点 = 同档 `applyCompression` |
| 3 | 「任务表那条前缀过滤器同批退场」 | 同档「setInject(agent, "tasks", agent.tasks.length > 0」——任务表那段写格、不扫线 | 「线上已无按前缀扫旧版本的读取，任务表那段同样写格（§1.1「连带面」）」 |
| 4 | 引文「`if (compressFallback(agent)) return true`」 | 同档「if (compressFallback(agent, workState)) return true」——原引文漏参 | 按代码原文补参，并写明 `workState` 由 `compressIfNeeded` 自己算 |
| 5 | 「`applyCompression` 因此只做三件事」 | 实读函数体：`cutTurns` ∥ `setInject(agent, "note", note)` ∥ `reinjectAfterCompaction` ∥ `_compactCheckpoint = …` ∥ `rebaseMeasured` | 去掉计数、改成五项列表（计数会再漂），补「`workState` 的契约检查在函数体开头（`assertWorkState`）」 |
| 6 | 「摘要正文里的指针也还在」 | 本批回退后摘要不再携带指针，块的来源是机制回注 | 「下一次压缩会重新生成同一块。摘要不携带指针（上文「摘要不承担这条」），块的来源是机制回注，不在摘要正文里。」 |
| 7 | 「消费者表」 | 本席实跑 `grep 消费者表`：设计档全域零命中（档内该表名「消费点表」，§6.1 引用处已写作「与 §2.3 那张消费点表同形」） | 设计档半边已是现态；残留只在代码注释两处，见上抛项 1 |

**同趟收的两处**（第 4 ∥ 5 条触碰引出）：`compressFallback` 的调用点引文与契约段同步（第 4 条）；`reinjectAfterCompaction` 契约行原写「唯一调用点 = 同档 `applyCompression` 的**末尾**（切元素、写检查点之后调它一次）」——实读调用点在写检查点与 `rebaseMeasured` **之前**，改为「（切完元素、写好 `note` 格之后调它一次）」。

**机检**：`doc_check` gate 模式、本档 = `DOC-CHECK GATE: PASS`。首笔写入被写闸拒过一次，读数「第 176 段 370 字，超过 300」；处置 = 把那段拆成一句规则 + 五条列表，不是加空行绕过。

**测试覆盖**：本批不新建单测档（对象是一段提示词常量，判据 = §五 A1 的逐字比对，实施轮读数 `SAME 1780 1780`）。本轮改的是设计档文字，无代码面变动，无新覆盖面。

**集成增量**：零行，§六 不变——回注块的内容、落点、降级、零条四条读数与改前逐字相同。

## 八、上抛项（收尾轮追加）

1. **[上抛·待裁] 第 7 条的代码半边不在本席笔上**：残留两处同一措辞，`thincoder-core/context.mjs`「// 工作状态块（§6.1「消费者表」）：计算点绑在可达性门之后、摘要请求之前」与 `thincoder-core/compaction-work-state.mjs`「\* 两个坐标（§6.1 消费者表）：`cwd` = 推导项目根的起点…」。改法 = 两处「消费者表」→「消费点表」，纯措辞、零语义；需代码面的一笔（eng-coder ∥ 主 agent）。
2. **[上抛·待裁] 台账 #2529 也落在这本设计档上**：`docs/core/design/CONTEXT-COMPACTION.md` §1.1 两处 + `SESSION.md` §2 一处 + `AGENT-LOOP-ASYNC-POOL.md` §9.1（清副本重投语义与需求 §4.3 相反），状态 = 待讨论，`resume_when` 写「本批交付后派 eng-designer 改这四处」。与本轮改动面（§6.1、§1.1「压缩的切点」）不重叠，本席不动它；并进本批还是单开，请主 agent 定。
3. **[上抛·待裁] 台账 #2533 的 evidence 与 §1 裁定已不符**：该行写「本批消的是压缩摘要整体退场」，而 §1 15:15 定 A = **保留**摘要机制、只回退提示词两处。台账不是本席的面，请主 agent 改这一行的描述。
4. **[上抛·待裁] 上抛项 1（#2522）仍未获裁**：它落在本档 §1.1 ∥ §1.2 四处，`resume_when` = 「下次改动 `docs/core/design/CONTEXT-COMPACTION.md` 的批次同笔修正」——本批正是那次改动，条件成立；四处不在本轮改动面上。
5. **[上抛·知会] 设计档里两处指向批档的指针**（状态档 → 批档，方向戒）：§1.1「连带面」段末「逐处清单在批档 §2「施工地图」六」，与本档 §1.1 另一处「（逐处清单与处置在批档 §2「施工地图」六，本节只留规则）」。批档可整本删除，指针随它一起死。处置属措辞取舍（删 ∥ 改写成规则句），本轮未动，报给主 agent 定。

## 九、反向指针收口（§1「实施后待修（设计档里的反向指针）」· 本轮七处全数落笔）

处置按 §1 那条：**删掉指向子句，规则留在原地**；不改成「见某节」的相对指针。方向戒 = 状态档不引批档（批档可整本删掉，指针随它死）。

| # | 位置 | 改前 | 改后 |
|---|---|---|---|
| 1 | §0 读面收全括注 | 「…收敛进 §1.1「读面」一节的判据，逐处清单记在批档 §2「施工地图」；其余是注释…」 | 「…收敛进 §1.1「读面」一节的判据；其余是注释…」 |
| 2 | §1「这是哪一条」段 | 「…随之退场（逐处清单与处置在批档 §2「施工地图」六，本节只留规则）。」 | 「…随之退场（本节只留规则）。」 |
| 3 | §1「三段互斥」后 | 整行「逐处的施工清单（哪个文件的哪一处落哪一段）记在批档 §2「施工地图」；本节只定上面这条规则。」 | 删行（该行除指针外只有一句空话） |
| 4 | §1.1「连带面」 | 「…逐处清单在批档 §2「施工地图」六。」 | 「…都按这一条规则判——写那一格即覆盖旧值，读不再扫线。」 |
| 5 | §1.1 轮界段 | 「逐个改写点（…八项…）的施工清单在批档 §2「施工地图」，本节只留规则。」 | 「逐个改写点（…八项…）都按这一条改，本节只留规则。」（八项名字留住，是本节的现态内容） |
| 6 | §1.1「读面」收法段 | 「一次性读点与跨调用水位两种收法见上，没有第三类；逐个读点的施工清单在批档 §2「施工地图」。」 | 「一次性读点与跨调用水位两种收法见上，没有第三类。」 |
| 7 | §1.1「结构：留 ∥ 合 ∥ 删 ∥ 换」 | 「逐档的处置（换 ∥ 合 ∥ 删 ∥ 留）与各档的结构动作是这一批的活，记在批档 §2「施工地图」；…」 | 「逐档的处置（换 ∥ 合 ∥ 删 ∥ 留）与各档的结构动作按上面那条判据逐档定；…」 |

**读数（两侧都跑，绿不是自证的）**：

- 改前 `grep '施工地图\|批档 §2'` 于本档 = 7 行命中（与 §1 列的七处一一对上）。改后同一条查询 = 零命中。
- 同趟复核上一轮七处：`grep '两条载体\|WORK STILL IN FLIGHT\|still in flight\|两句并存\|stripWorkStateReinjection\|只做三件事\|摘要正文里的指针也还在\|消费者表\|摘要指令的改法\|compressFallback\(agent\)'` 于本档 = 零命中——上一轮落笔的七处没有被本轮改动带回来。
- `doc_check` gate 模式、本档 = `DOC-CHECK GATE: PASS`。

**边界**：本轮只动这本设计档的七处措辞，不新增规则、不改判据、不动代码面。`test/RTM.md` 增量仍为零行（§六 不变）。

**仍未裁、本席不动**（与 §七 ∥ §八 同一批，等主 agent 定）：#2522（本档 §1.1 ∥ §1.2 四处在飞债，属 #2526 面）· #2529（清副本重投语义，跨三本档）· 代码面两处「§6.1 消费者表」→「消费点表」（§八 第 1 条，需 eng-coder 一笔）。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：已签发（pass）· 2026-11-18

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | §6.1「本节的函数与常量三问」 「档内删 `stripWorkStateReinjection`、头注同改」/「现成写法是三段相邻 push 内联在 `applyCompression` 里」/「任务表那条前缀过滤器同批退场」 × `compaction-work-state.mjs` 导出面 × `context.mjs` 的 `function reinjectAfterCompaction(agent, workState)` |
    | 2 | 🟡 | New | §6.1「契约」 「`if (compressFallback(agent)) return true`」 × `context.mjs` 「`if (compressFallback(agent, workState)) return true`」 |
    | 3 | 🟡 | New | 批档 §2 一–七无「先例」条目（全文检索 先例/勘察/调研/公开 零命中） |
    | 4 | 🟡 | New | 批档 §2 无勘察证据行（同一检索零命中；证据全部在库内） |
    | 5 | 🔵 | New | 批档 §2 E3 「E1 落完必红」 × `2026-11-16-compaction-work-state.test.mjs` 「`stripWorkStateReinjection, workStateBlock,`」 |
    | 6 | 🔵 | New | §6.1「压缩的切点」 「`applyCompression` 因此只做三件事」 × `context.mjs` 「`setInject(agent, "note", note)`」/`rebaseMeasured` |
    VERDICT: pass
    计数：🔴 0 · 🟡 4 · 🔵 2 · 未标 0

### 轮次 2（评审子代理）

### 实施轮代码评审（E2 ∥ 头注死指针收正）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🔵 | New | `context.mjs`「工作状态块（§6.1「消费者表」）：计算点绑在可达性门之后、摘要请求之前」 × 设计 §6.1「`workState` 谁算、用哪两个坐标（与 §2.3 那张消费点表同形）：」——设计档全域 `消费者表` 零命中，该表在档内叫「消费点表」；同措辞已在 `compaction-work-state.mjs` 头注沿用，故只作卫生项 |

已核（本席实读，非转述）：
- E2 落地 = `SUMMARIZE_PROMPT` 现文与 2026-11-16 之前逐字相同。两处独立见证：① `thincoder-desktop/dist-r4/.../app.asar` 内置的旧版 `context.mjs`「- The user's most recent request defines the current task — anchor on it. Earlier requests are likely already completed and only need the one-line recap; do NOT preserve them at full fidelity」（该副本仍引 `COMPACTION_PLACEHOLDER`，早于 2026-11-16 那批）；② `docs/batches/2026-11-16-compaction-work-state.md`「证据一」同一句逐字。现文 11 行正文，与批档 §1「旧版 11 行」一致。
- 删除项：`WORK STILL IN FLIGHT` ∥ `still in flight` 在 `thincoder-core/context.mjs` 全域零命中；`anchors` 行（「These are the anchors the subsequent code must not deviate from」）与 `NEVER cut` 行逐字未动。
- 死指针：`§6.1「摘要指令的改法」` 在本档零命中；替换后的三处 `§6.1` 引用（「工作状态的找回」∥「注在哪里」∥「契约」）在设计档 §6.1 各有对应小节。
- 无关联断裂：`test/` 全域引 `SUMMARIZE_PROMPT` 的只有首句识别锚（`context-overflow-guard.test.mjs` ∥ `fixtures/anthropic-endpoint.mjs`），首句未改；全仓 `.mjs` 无任何断言旧改写句的用例。
- 需求回指：需求 §4「摘要保留当前任务、设计决策、文件、未决点和约束，区分已完成与进行中」仍由现文四条承载；需求 §4 另一条写的是机制回注块，不涉提示词，与 §2「E4 不改」一致。

未核（本席无 shell，未跑）：A1 的 `git show 118ce922^` 逐字比对读数 `SAME 1780 1780` —— 由上述两处见证侧面支持，读数本身请以 §5 记录为准。

VERDICT: pass
计数：🔴 0 · 🟡 0 · 🔵 1 · 未标 0

## §4 用户批准（主 agent）

### 批准记录

- 2026-11-18 15:15 · 用户原话：「A，开工。」——载体取舍定 A（保留机制回注 `compaction-work-state.mjs`，只去掉「摘要必须自带指针」那一半），同时给出启动词。
- 2026-11-18 15:22 · 用户原话：「这个修改尽快做完落地，然后我要重新加载代码，否则会一直被这个跑偏了的压缩环节困扰。」——授权全流程自动推进至落地，中间不停等启动词。
- 2026-11-18 15:29 · 用户原话：「等流程跑完。」「继续吧。」——授权收尾。

设计评审已过（§3 · `VERDICT: pass` · 🔴 0），实施已交付（§5 · 状态行「实施完成」）并经代码评审（🔴 0 · 🟡 0 · 🔵 1）。

## §5 实施记录（eng-coder）
**状态行**：实施完成



### 实施交付（eng-coder）

**改动面（两处，同一档）**

- `thincoder-core/context.mjs` · `SUMMARIZE_PROMPT`：删掉 `WORK STILL IN FLIGHT: list it as pointers, not prose …` 整行；`The user's most recent request defines the current task — anchor on it. …` 那句回退旧句（`… Earlier requests are likely already completed and only need the one-line recap; do NOT preserve them at full fidelity`）。`anchors` 行、`bullet-point`/1K 行与其余各行一字未动。
- `thincoder-core/context.mjs` · `compressIfNeeded` 头注：指向已删小节 `§6.1「摘要指令的改法」` 的死指针收正为「`SUMMARIZE_PROMPT` 文本零改」（§四 E2 行要求的那笔同笔修正）。

**条目状态**

| # | 条目 | 状态 | 说明 / 读数 |
|---|---|---|---|
| E2 | `SUMMARIZE_PROMPT` 回退旧文 | ✅ 已落 | 见下「A1 读数」 |
| E3 | 删 `docs/batches/2026-11-16-compaction-work-state.test.mjs` | ✅ 父代理已删 | 本席实跑 `delete`（force）被写闸拒绝，拒绝原文「write refused — cross-batch batch-record write: this child is bound to 2026-11-18-remove-summarize-prompt.md; 2026-11-16-compaction-work-state.test.mjs belongs to a different batch … the parent agent handles other batch records」。未绕过闸，上抛父代理；父代理删除后本席实读该档不在盘 |
| E4 | 需求层不改 | ✅ 未动 | `docs/core/requirements/CONTEXT-COMPACTION.md` 不在改动面 |

**A1 读数（两个尺子，各带量法）**

- 本席实跑（§2 §五 A1 原命令：取 `export const SUMMARIZE_PROMPT` 起到闭引号，与 `118ce922^` 比）：`SAME 1780 1780`；改前红侧为 `DIFF 1780 2405`。
- 父代理独立比对（对 `16d5882a`、只量常量正文）：`SAME`，1744 = 1744。
- 两数之差 = 量法差（本读数含 `export const SUMMARIZE_PROMPT = ` 头与闭引号），结论同一：常量与 2026-11-16 之前逐字相同。

**A5 diff 面**：`git diff -- thincoder-core/context.mjs` 只有两个 hunk —— `@@ -42,8 +42,7 @@`（提示词两行→一行）与 `@@ -270,8 +269,8 @@`（头注两行）。`compressIfNeeded` ∥ `applyCompression` ∥ `FALLBACK_NOTE` ∥ 焦点块 F-CC2 ∥ 面板回调节点零字节变动。

**测试读数**：本批不新建单测档（§四 已说明：给同一段提示词开第二份会漂的抄本不划算，判据是 A1 的逐字比对）。改动面邻近的既有用例实跑 `node --test test/integration/context-overflow-guard.test.mjs` = `tests 10 / pass 10 / fail 0`（该组按 `SUMMARIZE_PROMPT` 首句识别摘要请求，首句未改）。集成集本批零行（§六），整集不在本席跑——收口跑在父代理一侧。

**审计与评审轮次**：库内偏差审计 1 轮（explore，只读）= 无偏离；代码评审 1 轮（advisor code）= `VERDICT: pass`，🔴 0 · 🟡 0 · 🔵 1（蓝项：头注改后的「§6.1「消费者表」」这个名字在设计档 §6.1 里不存在，档内叫「消费点表」；指向的小节与表都对，属卫生项）。自修轮次 0。终态 = `clean`。

**落地核对**：`docs/core/design/CONTEXT-COMPACTION.md` §6.1「**不落槽**」段末句与本次落地不符 —— 「这一处不要紧：块缺席不等于工作消失，批档与台账都在盘上，摘要正文里的指针也还在。」回退之后摘要正文不再携带指针，该句末一分句失真。是「代码该改」还是「目标已移动」，由收口裁定；设计档不进本席的笔。

**改动档清单**：`thincoder-core/context.mjs`（实际项目根 `D:\teamcode\thincoder` 下；spawn 声明的 `D:\teamcode\thincoder-core\context.mjs` 不在盘，与 §七 上抛项 2 同一件事）。无清单外改动。

## §6 验证与收口（父代理）

### 验收读数

| 判据 | 改前 | 改后 | 怎么跑的 |
|---|---|---|---|
| A1 提示词逐字比对 | `DIFF 1780 2425` | `SAME 1744 1744` | `git show 16d5882a:thincoder-core/context.mjs` 提 `SUMMARIZE_PROMPT` 与工作区逐字节比 |
| `WORK STILL IN FLIGHT` | 1 行命中 | 0 | grep `thincoder-core/context.mjs` |
| 设计档反向指针 | 7 处 | 0 | grep `批档 §2` ∥ `施工地图` |
| 上一轮七处无回归 | — | 0 命中 | grep `两条载体` ∥ `WORK STILL IN FLIGHT` ∥ `stripWorkStateReinjection` ∥ `只做三件事` ∥ `消费者表` |
| 集成测试集 | — | `tests 230 · pass 230 · fail 0` | 仓库根 `node test/run.mjs`（`test/integration/*.test.mjs` 67 档），126.4 s |

A1 改前是红的（多 625 字符），改后转 `SAME`——判据有失败侧，这个绿不是自证。

### 落地核对

§5 记「§6.1『不落槽』段末句与本次落地不符」：原句「摘要正文里的指针也还在」在本批回退后不成立。处置 = **改设计档**，不是改代码回去——回退正是本批的目的。已落 `1bb62a7e`，现文「摘要不携带指针（上文『摘要不承担这条』），块的来源是机制回注，不在摘要正文里」。

### 文档检查门

`doc_check(mode:"gate", docs:["docs/core/design/CONTEXT-COMPACTION.md"])` → `DOC-CHECK GATE: PASS`。

### 台账

`#2533` 在途 → 待核销 → 已核销。

### 本批新债 1 条

`#2534`「代码注释表名与设计档不一致（消费者表 ∥ 消费点表）」——`thincoder-core/context.mjs` 与 `thincoder-core/compaction-work-state.mjs` 两处注释，`trigger = 条件`，`resume_when` = 下次改动该两档的批次同笔修正。本批曾派实施席收，被设计令牌封印拒绝（评审过完后设计档又改过两轮，令牌与被审字节绑定），故未落。

### 提交

- `6f24f3d2` 代码面：提示词两处回退 + `compressIfNeeded` 头注死指针收正 + 删陈旧单测
- `1bb62a7e` 设计档 §6.1 七处陈旧句收正
- `a0054678` 设计档七处反向指针删除
