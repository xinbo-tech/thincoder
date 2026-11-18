# 2026-11-18 · remove-summarize-prompt
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-18 · 来源 = 来源 = 用户 2026-11-18 14:58 原话「把 SUMMARIZE_PROMPT 整个去掉，不要注入了。走流程就走流程。」。
> 台账 = #2533（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：进行中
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

## §4 用户批准（主 agent）
## §5 实施记录（eng-coder）
## §6 验证与收口（父代理）
