# 2026-11-21 · prompt-discipline-guards
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-21 · 来源 = 来源 = 用户 2026-11-21 19:06「你这写复盘很好，但是如果不落进提示词，什么也不会改变，你检查一下提示词，看看该做哪些完善，才能避免你的这些问题。」。
> 台账 = #2625（core · 归批）。前情 = 2026-11-21-knowledge-leftovers-collect.md（已收口 2026-11-21）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-21
- **自动推进**：已授权 · 范围 = 本批（提示词守卫）设计 → 评审 → 实施 → 收口 · 起算 2026-11-21 19:06 · 用户原话：「你这写复盘很好，但是如果不落进提示词，什么也不会改变，你检查一下提示词，看看该做哪些完善，才能避免你的这些问题。」

### 排查结论：五种已有条款，但口径都没盖住我实际犯的形态

**已有（不是要新增，是要扩口径）**

| 已有条款 | 原文位置 | 我照样犯了 |
|---|---|---|
| 转述是线索不是证据 | `knowledge/evidence-discipline.md`「Treat summaries, subagent reports and memory entries as leads, not evidence.」 | 采信设计席/评审转述共 5 次 |
| 逐字引用当轮读到的 | 同档「Quote a whole line exactly as read in the current turn.」 | 引旧轮读数 |
| 检查要在该失败处先失败 | 同档「Run every check where it is expected to fail before trusting its passing result.」 | `doc_check` 只报 PASS |
| 逐条读完全部发现 | `persona-engineering.md`「Read the whole report first — every finding, before answering any one of them.」 | 评审 6 条我只对 5 条 |
| 决定当轮落盘 | `persona-engineering.md`「Write every settled **requirement decision** to disk in the round it is made」 | 裁「取 B」只在对话里说 |
| 先读标准层 | `discipline-engineering.md`「Read `docRoot.standards` as the directory containing the project's programming standards…」 | 裁测试改法前没读 `TESTING.md` F15 |
| D11 规则每处都改 | `discipline-engineering.md`「a **rule** changes in every place that states it, inside the domain the task book gives, in the same round」 | 同一档两处说同一**事实**、只改一处 |

**缺口（六条，本批要补）**

| # | 缺口 | 我犯的实例 |
|---|---|---|
| G1 | **写「N 条」前必须把分项加总并对照**；不同就两个数都写、并说明哪个是分数给的 | 写「16 处」而分项 1+8+5+1=15；写「4 份」而列了 8 个名；用「任意位置 `test(`」当尺量出 314，真值 237 |
| G2 | **裁定落盘的口径从「requirement decision」扩到「任何改变目标/范围/边界的裁定」** | 裁「第 6 项取 B」只在对话里，设计席照 §1 旧文写、实施席照 §2 新文读，两边岔开 |
| G3 | **读标准层的前提从「settle requirements/acceptance/boundaries」扩到「任何要动检查/测试的裁定」** | 裁 `CLI 50-1` 改法（抽样冒烟）时没读 `TESTING.md` F15，方案撞散文锚禁令作废一轮 |
| G4 | **D11 的域从「rule」扩到「同一事实的重复陈述」** | `tool-batch` 五臂在同一档写了两遍、只统一一处 |
| G5 | **排除性断言必须给出规则所在位置**；只说「按规则排除」而无位置＝编造 | 写「`prompt-resources.md` 按代码规则排除」，代码里没有那条规则 |
| G6 | **评审发现按原编号逐条出一行**；缺号＝未回答 | 评审 6 条只出 5 行 |

### 一条不改的

**「检查要在该失败处先失败」已经够用**——`#2623` 的实施席照它做了反向验证（故意改坏实现，看新断言会不会红），一次成功。**问题是我没照做，不是条款不好。** 本批不动它。
批起 sha = a9d6a2f324890055e2ac5dea3fe4832b3a8f2be4
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

### 用户否决枚举（19:08）—— 改设计

> 用户原话：「我有不同意见：枚举覆盖，是永远覆盖不完所有场景的。」

**这条否决成立，G1–G6 的形态作废。** 理由：枚举一份失败清单，下一种失败就不在表里。清单越长越像覆盖了，实际只是把已发生的补上。

**改成三条对「所有输出」成立的判据 + 一处词域放宽。判据量化在整类句子上，不依赖列举场景。**

**（谓词形态表已按用户 19:09 与 19:11 的裁定删除——它被后来的作业引导形态取代，留着会误导读者照它实现。留存一句理由：谓词说「该满足什么」，怎么满足仍要靠执行者自己组织，而那正是本会话的失效点。）**

**（谓词形态已于 19:09 与 19:11 两次被否，此处不再复述其内容——留着会让实施席照旧实现。）**

**不新增与「检查要在该失败处先失败」同义的条款**：那条已够用，`#2623` 实施席照做一次成功，问题是我没照做。

### 用户再否决：要作业引导，不要靠自觉（19:09）

> 用户原话：「我希望是某种作业引导，写清楚正确的工作步骤是什么，而不是每次靠模型自觉自己组织。」

**这条也成立，P1–P3 的谓词形态仍不够。** 谓词说的是「该满足什么」，怎么满足还得我自己组织——而我恰恰在组织上出错。

**改成三段作业引导：有编号步骤，每步产出可查的物。判据从「满足某谓词」变成「走完这几步、留下这件东西」。**

#### 引导 A —— 说一句事实之前

1. 写下你要说的那句话。
2. 去读来源（本轮），不是回想。
3. **把那句原文逐字贴在你那句话旁边。**
4. 读不到 → 把句子改成 `unverified：<你找过哪些地方>`。

产出：`依据 <path>「<逐字原文>」` 或 `unverified：<检索面>`。**两者之一必须紧挨着那句出现。**

#### 引导 B —— 写一个数之前

1. 把分项一行一项列出来。
2. 加总。
3. 与你打算写的 N 对照。
4. 不等 → 两个数都写，并写「分项和 = X；N 取自 Y」。

产出：`N（尺 = <怎么量的>；分项 a + b + c = N）`。

**这条正是我这次栽的地方**：我没列分项就写了「16 处」，也没说尺就写了「314」。

#### 引导 C —— 裁一件事之前

1. 先在批档 §1 落一行（裁定内容 · 理由 · 时间）。
2. **读回那一行确认它在。**
3. 才向席位派工／才据它行动。

产出：§1 里的那一行；派工消息里引用它。**第 2 步是这次缺的那步**——我裁完就说了，没读回，也没落盘。

#### 三条引导的共同形态

**「做之前」+「编号步骤」+「每步一件可查的产物」。** 不是「要谨慎」，也不是「每一句都要有来源」这种要我自己拆的谓词。

**能被机器查的步骤，优先做成门**（如 `guidance B` 的分项与 N 同处出现，可脚本判）；**不能的才写成步骤散文。**

### 裁定：advisor / consult 自足基底同轮改（19:1x）

**改。理由不是「顺手」，是 D11 逼的。**

`prompts/advisor-*.md` 与 `consult-base.md` 各自复述了核实义务，例如 `advisor-design.md` 里那句「Judge against the requirement documents and the design documents, plus the standards layer carried in the review context.」。**本批把证据条款从「线索」收紧成二元，这五处就是同一规则的其他陈述处**——不改，它们就是这批自己要治的「同一事实多处副本」。

**更要紧的是入口**：本会话五次「采信转述」，来源主要就是评审回执。**评审席一侧留着第三种形态，等于把上游修好、下游继续漏。**

**代价我认**：五份档各加一句（步骤形态，不是谓词），并重写 `docs/core/design/EVIDENCE-DISCIPLINE.md` 中「窄副本留原位」那一段的理由——**改成「窄副本 = 同一规则的自足陈述，随规则同轮同步」**，而不是「留原位」。

**作为 §5 的独立一件记，不并进引导 A 主线**（同一规则、不同读者面，分开写便于验收）。

### 裁定：G3 与 G6 不许静默出局（19:1x）

设计席报「新的四条谓词不含原 G3（读标准层前置）与 G6（评审发现逐号有行）」——**这不是裁决，是遗漏。**

**两条都折进作业引导，不单列条款：**

- **G3 → 折进引导 C 的第 1 步**：「要裁的事若涉及检查/测试/验收，先读 `docRoot.standards` 与对应的验收档（如 `TESTING.md`），再落裁定行。」
- **G6 → 折进引导 C 的第 2 步之后**：「裁定对象是评审回执时，按原编号逐条出一行；**缺号即未回答**，不许跳过。」

**理由**：用户要的是「正确的工作步骤」，G3/G6 本质都是「某个节点上少走了一步」，**正是步骤该管的东西**，不该因为换形态就被丢掉。

### 裁定：`PROMPT-SYSTEM.md` §8.4 同批改（19:1x）

设计席报：`PROMPT-SYSTEM.md` §8.4 写着「这类规则写成一整句，不带枚举的适用范围」，与本批的编号步骤形态冲突。

**裁：同批改，不由这条旧口径挡回谓词形态。**

理由：§8.4 的立意是**反枚举**（「不带枚举的适用范围」），与本批一致；它禁的是「举一串例子当适用范围」，**不是禁步骤**。「写成一整句」这个措辞当年是为了对抗清单式条款，如今要写成「写成一整句**或一组编号步骤**，都不带枚举的适用范围」。

**落点**：`docs/core/design/PROMPT-SYSTEM.md` §8.4，由设计席在本轮修**（设计档是设计席的笔）。改完同步 §2 的受影响文件清单。**

**这是第四条同族副本**：旧口径对新形态的抵触，不改就留下一个照旧做的读者。

### 裁定：§1 里的谓词表已删（19:1x）

用户 19:11「清除掉，别留在代码里制造污染」——**批档 §1 也算**。19:08 那张 P1–P3 谓词表已删，只留一句被取代的理由。

**理由不是洁癖**：留着它，下一位读者会照谓词实现，与本批落地的作业引导并存，正是这批要治的病。

### 裁定：三条上抛（19:2x）

1. **构建产物里的旧句（`dist-r3` / `dist-r4` 的 `app.asar`）——本批不重建。** 它们不进 git，不是本批写盘面；重建会把构建时间与产物一并搅进这批。**记 §6 Lead**：下次发版重打包时自然带上新文案；在那之前，盘上那些副本与新条款不一致，属于已知状态。
2. **`EVIDENCE-DISCIPLINE.md` §3.1 的反向句指称了本批不会存在的半句——本批不改。** 那是**新语义**（不是错字），改它要先定「§3.1 反过来怎么说」，属另一轮设计判断，**记 §6**。
3. **§1 里两句指称已删谓词表的话——我删了。** 与 19:11 的「清除污染」同一条要求：留着它们，读者会去找那张已经不存在的表。

### 裁定：`evidence-discipline.md` 首句删不删（19:3x）

实施席报冲突：§2「复述处处置」要删该档首句的全称要求尾句「an assertion has no other evidence source」，而设计档 `EVIDENCE-DISCIPLINE.md` §3.1 又把「以「除来源之外别无可凭」收尾」写成该档引证形式的构成。两条相反。

**裁 ①：删。**

理由三条：

1. **按本批自己的架构，该义没丢。** §3 承载表把该档定位为「方法：引证形式…步骤本体不在此档」；「除来源之外别无可凭」这个**封闭性**已由 `common.md` 引导 A 第 4 步的违规句与设计档 §2.4「来源层级」承担。**义务与方法分两处安置**是这条链的原本设计。
2. **它是全称要求句，正是本批要清的那类。** 留着它，题面就同时有「要求句」与「编号步骤」两套，违反本批对「同一职责不许两版并存」的硬约束。
3. **取 ② 要重设探针目标，那是设计判断，不能在实施轮临时定。** 实施席提的「取 ② 请给探针目标怎么改」——**我不在实施轮现场发明判据**，那正是本会话反复出错的形态。

**设计档 §3.1 那句因此成为陈旧描述**，实施席按规矩记 §5、不改设计档（不是它的笔）。**记 §6 未处置，收口后单开小批由设计席改**——它与本批落地后的题面必须一致，不能留着。

**否决的第三条路**：实施席自己已经否了「换个措辞保住该义＝为过检改词」。**这条否决对**，`为过检改词` 是明令禁止的。

- **自动推进**：未授权 · 结束原因 = 该批收口 · 时间 = 2026-11-21
## §2 批次任务与设计（eng-designer）
**状态行**：设计完成

## 本批条目（覆盖）

形态按 §1 19:09 定：**做之前 + 编号步骤 + 每步一件可查产物**。三条引导、一处词域放宽，加一处宿主口径同步；不写判词，不列场景清单，也不让判词版与步骤版在同一个读者面上同时在场。

| 代号 | 引导（做之前走哪几步） | 每步留下的产物 | 设计落点 |
|---|---|---|---|
| **引导 A 说一句事实之前** | ① 写下你要说的那句话 ② 本轮去读来源，不凭回想 ③ 把那句原文逐字贴在那句话旁边 ④ 读不到就改成 `unverified：<你找过哪些地方>` | `依据 <repo path>「<逐字原文>」` 或 `unverified：<检索面>`，紧挨那句断言 | `EVIDENCE-DISCIPLINE.md` §2.9 |
| **引导 B 写一个数之前** | ① 分项一行一项列出来 ② 加总 ③ 与你打算写的 N 对照 ④ 不相等时两个数都写，并写明「分项和 = X；N 取自 Y」 | `N（尺 = <怎么量的>；分项 a + b + c = N）` | `EVIDENCE-DISCIPLINE.md` §2.10 |
| **引导 C 裁一件事之前** | ① 涉及检查、测试或验收时先读 `docRoot.standards` 与对应验收档，再落裁定行 ② 在批档 §1 落一行：裁定内容 · 理由 · 时间 ③ 读回那一行，确认它在盘上 ④ 裁定对象是评审回执时，按原编号逐条出一行，缺号即未回答 ⑤ 才向席位派工，才据它行动 | 批档 §1 那一行；派工消息引用它；裁定对象是评审回执时另有那张逐号表 | `ENGINEERING-MODE-V2.md` §2.3「E4 规则架构」 |
| **D11 扩词** | 一处事实有多份声明时，同轮改完，再用同一个查法复扫一遍 | 复扫读数：旧形态 **0 命中**；改前的 N 与分项留在「清扫」一节 | `DOC-DISCIPLINE.md`「D11 规则同轮同拍」（设计面已在位）+ `discipline-engineering.md` 的 D11 行 |

**旧缺口落在哪一步**：G1 → 引导 B；G2 → 引导 C ②③；G3 → 引导 C ①；G4 → D11 扩词；G5 → 引导 A ②③（排除性断言同样是断言）；G6 → 引导 C ④。它们以步骤形式覆盖，不再单列条款。

**宿主口径同轮改（§1 19:1x 裁定，单列一件）**：`docs/core/design/PROMPT-SYSTEM.md` §8.4 的「这类规则写成一整句，不带枚举的适用范围」改成「这类规则写成一整句或一组编号步骤，都不带枚举的适用范围」，只动这半句，不重写整节。理由：§8.4 的立意是反枚举，禁的是举一串例子当适用范围，不是禁步骤；不改就留下一个照旧做、把编号步骤判成违规的读者。同轮连带：`EVIDENCE-DISCIPLINE.md` §3 与 §3.1 各有一处复述 §8.4 的句子要跟到同一口径，否则那两处会说本设计违反 §8.4。

**advisor / consult 自足基底同轮改（§1 19:1x 裁定，单列一件）**：`advisor-design.md`、`advisor-round1.md`、`advisor-round2.md`、`advisor-round3.md`、`consult-base.md` 五份档各把两句全称要求句合成一句步骤句；设计面处置写在 `EVIDENCE-DISCIPLINE.md` §3「提示词承载面」的窄副本段与 §3.1。理由：本会话五次采信转述，来源主要是评审回执；评审席一侧留着旧口径，等于上游修好、下游继续漏。

**形态自检（本批判据）**：把三段交给没参与今天讨论的人，只照步骤做，能不能产出那三件产物。产不出就是步骤不清，重写。

**一条不改的**：`knowledge/evidence-discipline.md`「Run every check where it is expected to fail before trusting its passing result.」本批不动，也不新写同义句。§1 已定：`#2623` 的实施席照它做过反向验证，条款本身够用。实施席不得顺手润色该句。

## 设计档落点

| 代号 | 设计档与节 | 处置 |
|---|---|---|
| 引导 A | `docs/core/design/EVIDENCE-DISCIPLINE.md` §2.9「来源二元的作业引导（引导 A）」 | 改写：谓词三段式 → 四步 + 两件产物 + 一句为什么写成步骤 |
| 引导 B | `docs/core/design/EVIDENCE-DISCIPLINE.md` §2.10「数量陈述的作业引导（引导 B）」 | 改写：同上 |
| A、B 的判据 | `docs/core/design/EVIDENCE-DISCIPLINE.md` §2.8「判据」表两行 | 保留成对的好坏对照，改成产物形（`依据 …` ∥ `unverified：…`；尺与分项） |
| 引导 C | `docs/core/design/ENGINEERING-MODE-V2.md` §2.3「E4 规则架构」 | 改写：原「状态有落点」要求句 → 五步 + 产物 + 一句为什么写成步骤；G3 落第 ① 步，G6 落第 ④ 步 |
| 提示词承载面 | `docs/core/design/EVIDENCE-DISCIPLINE.md` §3「提示词承载面」与 §3.1「落点与逐面目标状态」 | 改写：规则本体进 `common.md` 自有小节，主题面只留细目；五份自足基底随规则同轮同步 |
| D11 | `docs/core/design/DOC-DISCIPLINE.md`「D11 规则同轮同拍」 | 不改：设计面已在位（依据见下） |
| 宿主口径 | `docs/core/design/PROMPT-SYSTEM.md` §8.4「无条件规则与它的标题」 | 改半句：「写成一整句，不带枚举的适用范围」→「写成一整句或一组编号步骤，都不带枚举的适用范围」；反枚举的立意与它的「为什么」照旧 |

**D11 设计面已在位** 依据 `docs/core/design/DOC-DISCIPLINE.md`「一条规则或一处事实变了，凡声明它的地方同轮改——判据句、编号与闭枚举、代码符号名、命中处。」，同节「`rule` 含 `fact`」。本批只补提示词面的 D11 行。

**新名字的先答四问**：本批不新建文档、不新建机制名。「引导 A／引导 B／引导 C」沿用 §1 的叫法，作为两个小节名与一条条目名。

- 引导 A、引导 B 挂在 `docs/core/design/EVIDENCE-DISCIPLINE.md` `## 2. 规则` 之下，占该节 2.9、2.10 两个编号位。
- 引导 C 落在 `docs/core/design/ENGINEERING-MODE-V2.md` §2.3 的 E4 既有条目上，不新开 E8：E 族是 §1.2 表的闭枚举（E1–E7）。

## 机制设计

### 为什么写成步骤，不写成判词

判词说该满足什么，怎么满足留给读者自己组织，而本会话的失误正出在组织这一步：知道「要有来源」，仍把转述当事实用。清单只覆盖已经发生的形态，下一种不在表里。步骤对整类对象成立，也不要求读者先拆解一条判词。

一条引导的判据只有一句：那句话旁边有没有那件产物。

### 三条引导的面

**引导 A 与引导 B**：规则本体住 `thincoder-core/prompts/common.md` 的自有小节，因为对每次回答都成立。依据 `docs/core/design/PROMPT-SYSTEM.md`「一条对每次回答都成立的规则落槽母版 `common.md` 的自有小节正文，不落知识主题」——编号步骤与产物形态写在那一节正文里。

细目（引证形式、跨轮重引、线索与证据之别、检查要在预期失败处跑、量法）留 `thincoder-core/prompts/knowledge/evidence-discipline.md`，不重写步骤。两处由 `{{knowledge:evidence-discipline}}` 锚连接。

**引导 C**：判据与步骤住 `docs/core/design/ENGINEERING-MODE-V2.md` §2.3「E4 规则架构」；提示词面的步骤住 `thincoder-core/prompts/persona-engineering.md` 的落盘段，保留 `- **已定决定**：<decision> · 用户原话：「<verbatim words>」 · 时间：<time>` 书写形态。`thincoder-core/prompts/discipline-engineering.md` 的两处流程复述跟到同一口径，不重复步骤。

### 清扫：同一职责只留一种形态

**硬约束**：提示词面上，同一条职责只留一种形态——全称要求句换成步骤句，不叠加、不留并存版本。设计档里 §2.1–§2.7 的「要求＋为什么」是规则的陈述面，§2.9、§2.10 是执行它的作业引导，两者不是同一条职责的两种可选做法：前者说该满足什么，后者说怎么做到。清扫域 = 本批四条职责在 `thincoder-core/prompts/**` 与三份设计档里的全部陈述处。

改前读数：探针 `Every factual|every factual|Any factual|An assertion has two sources|an assertion has no other evidence source|Support every closing judgment`，量法 = `grep` 全树，得 **13 命中**。

分项：1（`common.md`）+ 1（`knowledge/evidence-discipline.md`）+ 2（`advisor-design.md`）+ 2（`advisor-round1.md`）+ 2（`advisor-round2.md`）+ 2（`advisor-round3.md`）+ 2（`consult-base.md`）+ 1（`persona-engineering.md`）= 13。

改后目标：同一探针复扫 **0 命中**。每一处以步骤句替换既有谓词句，不叠加、不留共存版本。

**第二轮复扫（设计席实测 2026-11-21 19:19；提示词面本批未改，故提示词侧是改前态）**

探针 `Every factual|every factual|Any factual|An assertion has two sources|an assertion has no other evidence source|Support every closing judgment` 在 `thincoder-core/prompts` 得 **13 命中**，与改前读数一致。

分项（尺 = `grep` 全树）：8（四份 `advisor-*.md` 各 2）+ 2（`consult-base.md`）+ 1（`common.md`）+ 1（`knowledge/evidence-discipline.md`）+ 1（`persona-engineering.md`）= 13。

设计档侧同一探针复扫 **0 命中**：三处引述原句的落点已改成目标态写法，实施席不必再从设计档抄句子。改后读数只能由 §5 取，出来之前本条不算闭合。

**第二种查法（专用全称要求句）**

探针 `every [a-z/]+ (assertion|judgment|conclusion|statement|reading)|MUST be (verified|backed)|都(必须|须)|每(一)?(句|条)` 在同一目录得 **6 命中**。

分项（尺 = `grep` 全树）：4（四份 `advisor-*.md` 各 1 行 `**Evidence discipline**`）+ 1（`consult-base.md` 的 `**Any factual or behavioral assertion…MUST be backed**`）+ 1（`persona-engineering.md` 的 `Support every closing judgment…`）= 6。

六命中全落在上一条的 13 之内，没有这个查法才查得出的第二形态。中文两支「都（必须／须）」「每一句／每一条」零命中。

**全库同探针**

改前 28 命中，分项 13（`thincoder-core/prompts`）+ 3（`docs/core/design/EVIDENCE-DISCIPLINE.md` 的引述）+ 12（`thincoder-desktop/dist-r3|r4` 的 `app.asar` 构建产物）= 28。

设计档那 3 处随本轮改写清零，现为 **25 命中**（分项 13 + 12 = 25）。构建产物未入版本库，只在重建时更新，不在本批写盘面内，记入上抛项。

### 复述处处置

| 引导 | 复述处 | 处置 |
|---|---|---|
| A | `thincoder-core/prompts/common.md` 的 `## Verify every assertion, or mark it `unverified`` 小节 | 改：全称要求句换成引导 A 的编号步骤与产物形态 |
| A | `thincoder-core/prompts/knowledge/evidence-discipline.md` 首句「an assertion has no other evidence source」 | 改：删该全称要求句；细目留原处，不重写步骤 |
| A | `persona-engineering.md` 的 `### Close states and claim basis` 节「Support every closing judgment, conclusion and reading…」 | 改：换成一句步骤句——收口前先给判定来源，给不出就标 `unverified` |
| A | `advisor-design.md`、`advisor-round1.md`、`advisor-round2.md`、`advisor-round3.md`、`consult-base.md` 的 Evidence discipline 段 | 改：每份把两句全称要求句合成一句步骤句（§1 19:1x 裁定） |
| A | `persona-tester.md`「Only what ran counts」 | 不改：辖取证动作，不是来源形态 |
| B | `knowledge/evidence-discipline.md` 的量法细目与 RULER 句 | 不改：那是量法，不重复步骤 |
| C | `persona-engineering.md` 落盘段 | 改：五步 + 保留 `已定决定` 书写形态 |
| C | `discipline-engineering.md`「Record each requirement decision in its round…」与「Do not wait for closeout to record requirement decisions…」 | 改：对象从 requirement decision 放宽到跨席裁定，不重复步骤 |
| C | `persona-engineering.md`「Report a settled decision missing from the requirements doc…」 | 不改：报告义务，不是落盘义务 |
| D11 | `thincoder-core/prompts/discipline-engineering.md` 的 D11 行 | 改：加 `or fact` |
| D11 | `docs/core/design/DOC-DISCIPLINE.md`「D11 规则同轮同拍」 | 不改：设计面已在位 |

### 提示词面自足

提示词档之间不许互相指路：`docs/core/design/DOC-DISCIPLINE.md`「D11 规则同轮同拍」的 D 族载体段写「提示词面必须自足」。

因此五份自足基底各写一句完整步骤句，不写成「见 `common.md`」；同轮同步的口径由 D11 扩词后的 `rule or fact` 承担。

### 语体

- 一行一个断言，主句在前，条件在后。
- 不写「要谨慎」「注意准确性」这类无法判的句子。
- 每条禁令后面跟违反的后果。
- `thincoder-core/prompts/**` 由 `doc_check` 逐行判长度，不按段判。

## 受影响文件

设计面三份、提示词面九份，无代码档。

**受影响文件（机读清单）**

本批无代码档（源或单测）。

- 设计面：`docs/core/design/EVIDENCE-DISCIPLINE.md`、`docs/core/design/ENGINEERING-MODE-V2.md`、`docs/core/design/PROMPT-SYSTEM.md`（§8.4 半句）
- 提示词面：`thincoder-core/prompts/common.md`、`thincoder-core/prompts/knowledge/evidence-discipline.md`、`thincoder-core/prompts/persona-engineering.md`、`thincoder-core/prompts/discipline-engineering.md`、`thincoder-core/prompts/advisor-design.md`、`thincoder-core/prompts/advisor-round1.md`、`thincoder-core/prompts/advisor-round2.md`、`thincoder-core/prompts/advisor-round3.md`、`thincoder-core/prompts/consult-base.md`

`docs/core/design/DOC-DISCIPLINE.md` 不改：D11 设计面已在位。

**长度判决**：行数与体积阈值只用于源档与单测档（`docs/core/design/DOC-DISCIPLINE.md`「D18 文档不标行数」）。本批无源档，无处置可写。

## 验收对照

本批是文档与提示词改动，验收面 = 读者读哪几节、什么算对。无单测档，无集成用例改动。

依据 `docs/core/requirements/TESTING.md`「读非测试文件并断言某句文本在场、缺席、次数或顺序，会把措辞变化误报成行为回归。此类断言不得作为测试守卫。」——本批不加测试，也不为填空造 grep 夹具。

| 条目 | 读者读什么 | 什么算对 | 什么算错 |
|---|---|---|---|
| 引导 A | `docs/core/design/EVIDENCE-DISCIPLINE.md` §2.9 + §2.8 判据行 + `thincoder-core/prompts/common.md` 的自有小节 | 四步编号在场；产物形 `依据 <repo path>「<逐字原文>」` ∥ `unverified：<检索面>` 紧挨断言；判据只看产物在不在 | 写回全称要求句；或步骤与产物脱节；或列「注意以下情况」 |
| 引导 B | `docs/core/design/EVIDENCE-DISCIPLINE.md` §2.10 + §2.8 判据行 + `thincoder-core/prompts/common.md` 的同节 | 四步编号在场；产物带尺与分项；不等时两个数都写 | 只写 N 不给尺或分项；把不等时并成一个数 |
| 引导 C | `docs/core/design/ENGINEERING-MODE-V2.md` §2.3「E4 规则架构」+ `persona-engineering.md` 落盘段 + `discipline-engineering.md` 两处复述 | 五步在场，G3 在第 ① 步、G6 在第 ④ 步；产物是 §1 那一行与逐号表；`- **已定决定**：… · 用户原话：「…」 · 时间：…` 形态保留 | 仍只辖 `requirement decision`；或删掉既有书写形态；或把 G3／G6 静默丢掉 |
| 清扫 | 探针 `Every factual|every factual|Any factual|An assertion has two sources|an assertion has no other evidence source|Support every closing judgment` 复扫结果 + 五份自足基底的 Evidence discipline 段 | 复扫 0 命中；每份基底的是一句步骤句 | 任一处留下谓词版与步骤版并存 |
| D11 | `thincoder-core/prompts/discipline-engineering.md` 的 D11 行 + `docs/core/design/DOC-DISCIPLINE.md`「D11 规则同轮同拍」 | 提示词面写 `rule or fact`；设计面照旧；域句仍写「由任务书给出」 | 任一处仍只写 `rule`；或把域扩成全仓；或新增同义条款 |
| 宿主口径 | `docs/core/design/PROMPT-SYSTEM.md` §8.4 + `docs/core/design/EVIDENCE-DISCIPLINE.md` §3、§3.1 | §8.4 写「一整句或一组编号步骤，都不带枚举的适用范围」；设计档两处与它同口径，且不再自称违反 §8.4 | 仍只写「一整句」；或重写整节把反枚举的立意改掉；或设计档仍写「§8.4 要求一整句，本节改写成步骤」 |
| 全批 | `doc_check(mode:"gate")` 覆盖本批改过的 .md | 首行 `DOC-CHECK GATE: PASS` | `REFUSED`，任一命中 |
| 全批 | 提示词九档与设计三份的改动区 | 无「要谨慎」「注意」类判不了的句子；无指向另一份提示词档的指路句；无行号锚 | 出现上述任一 |

## 关键决策

1. **形态取步骤加产物，不取判词也不取清单。** 判词要读者自己拆解，清单只覆盖已发生的形态；本会话的失误正出在拆解与组织。
2. **规则本体住 `common.md` 的自有小节，细目留主题面。** 依据 `docs/core/design/PROMPT-SYSTEM.md`「一条对每次回答都成立的规则落槽母版 `common.md` 的自有小节正文，不落知识主题」。§8.4 的形态一条本批从「写成一整句」扩成「一整句或一组编号步骤」：判词要读者自己拆解，而失误出在拆解这一步；反枚举的立意不变，扩的是承载形态不是适用范围。
3. **引导 C 落在 E4 的既有条上，不新开 E8。** E 族是 §1.2 表的闭枚举（E1–E7），下一条只能接 E8；而 E4 本就管委派、验证与检查。
4. **advisor / consult 五份同轮改，单列一件。** 入口在评审席一侧，不改等于上游修好、下游继续漏。
5. **D11 只补提示词面一处。** 设计面已写「一条规则或一处事实」，本批不动它。
6. **本批不建任何测试档。** 验收面是读者判读的步骤与产物，没有可机判的行为面；不为填空造 grep 计数或夹具。
7. **§1 的「一条不改」照办。** 失败侧验证句一律不碰，也不写同义句。
8. **窄副本一律按同一条规则的自足陈述处置，随规则同轮同步。** 依据 §1 19:1x 裁定。曾按装配面分「对象更窄＝另一条义务，留原位」与「同一职责＝同轮同步」两类；这样分会让 `persona-engineering.md` 那条留在全称要求句形态，而它与引导 A 是同一条要求——有来源，或标 `unverified`——同一个读者面上就同时有谓词版与步骤版。于是只取一类处置。

## 调查行

- 已查：`docs/core/design/EVIDENCE-DISCIPLINE.md` → 原 §2.9、§2.10 为谓词三段式；§2.8 判据表原有「事实或行为陈述」「数量陈述」两行；§3 窄副本两段；§3.1 有逐面目标状态。
- 已查：`docs/core/design/ENGINEERING-MODE-V2.md` §2.3「E4 规则架构」→ 原有「状态有落点：任一别的席位要据此行动的状态，在被用到之前必须有盘上坐标；只在对话里的状态不得被消费。」一条；§1.2 表实为 E1–E7（尺 = `grep` 探针 `^\| E\d+ \|`，分项 E1 1 + E2 1 + E3 1 + E4 1 + E5 1 + E6 1 + E7 1 = 7），是闭枚举，新条只能接 E8。
- 已查：`docs/core/design/DOC-DISCIPLINE.md`「D11 规则同轮同拍」→ 要求句已写「一条规则或一处事实变了」，域的算法已写「`rule` 含 `fact`」。
- 已查：`docs/core/design/PROMPT-SYSTEM.md` §8.4「无条件规则与它的标题」→ 原文「一条对每次回答都成立的规则落槽母版 `common.md` 的自有小节正文，不落知识主题」与「这类规则写成一整句，不带枚举的适用范围」。本轮按 §1 19:1x 裁定只把后半句扩成「一整句或一组编号步骤」，节内其余各条未动。
- 已查：`thincoder-core/prompts/common.md` 的 `## Verify every assertion, or mark it `unverified`` 小节 → 正文是一句全称要求句，本批换成步骤。
- 已查：`thincoder-core/prompts/knowledge/evidence-discipline.md` → 首句「an assertion has no other evidence source」与 leads 段「Treat summaries, subagent reports and memory entries as leads, not evidence.」；该档由 `common.md` 的 `{{knowledge:evidence-discipline}}` 锚装配。
- 已查：五份自足基底 → `advisor-design.md`、`advisor-round1.md`、`advisor-round2.md`、`advisor-round3.md` 各有一句「every factual/behavioral assertion you make MUST be verified from the documents/files in scope」加一句「An assertion has two sources only」；`consult-base.md` 同形两句。
- 已查：`thincoder-core/prompts/persona-engineering.md` 落盘段「Write every settled requirement decision to disk in the round it is made, including shape, parameters, boundaries and exclusions.」与 `- **已定决定**：<decision> · 用户原话：「<verbatim words>」 · 时间：<time>`。
- 已查：`docs/core/requirements/TESTING.md` →「读非测试文件并断言某句文本在场、缺席、次数或顺序，会把措辞变化误报成行为回归。此类断言不得作为测试守卫。」与「集成测试集采用 50–100 用例的规模窗口」。
- 已查：`docs/core/standards/METHODOLOGY.md` →「设计写当前结构、方案、理由、接口和边界；一次性文件清单与执行验收归过程记录」，与本 §2 的分工一致；`docs/core/standards/CODE-TIER.md` 只管源档与单测档的档位，本批无源档。
- 已查：`test/` 下 `evidence-discipline|persona-engineering|normal-delivery-collaboration|discipline-engineering` → 0 命中。无既有用例以这些档正文为断言对象。

- 已查：`docs/core/design/EVIDENCE-DISCIPLINE.md` §3、§3.1 → 三处复述 §8.4 的句子与三处引述旧全称要求句的落点。本轮改成目标态写法（只说各档承载哪一句步骤句），并按 §1 19:1x 裁定把窄副本处置统一成「同一规则的自足陈述，随本条同轮同步」。

- 已查：`docs/core/design/EVIDENCE-DISCIPLINE.md` §2.1–§2.7 → **7 处**「**要求**：」句（尺 = `grep` 探针 `\*\*要求\*\*`；分项 §2.1 1 + §2.2 1 + §2.3 1 + §2.4 1 + §2.5 1 + §2.6 1 + §2.7 1 = 7），是设计档规则架构的陈述面（要求＋为什么），本批不改。谓词三段式只在 §2.9、§2.10 出现过，已由步骤取代；全档复扫无第二处。

- 已查：`docs/core/design/PROMPT-SYSTEM.md` §8.4 → 改后为「这类规则写成一整句或一组编号步骤，都不带枚举的适用范围」。旧半句「写成一整句，不带枚举」全库复扫 0 命中。

- 已查：`thincoder-desktop/dist-r3|r4` 的 `app.asar` → 12 行旧全称要求句；`git ls-files --error-unmatch` 报 `did not match any file(s) known to git`，即未入版本库，属构建产物。

## 集成 delta（对 `test/RTM.md`）

`none`。

- 本批不改任何代码档，没有既有用例的业务可观察断言会因提示词散文改变而变。
- 两个集成用例触发条件（真实业务场景或生产问题）都不成立。
- 支撑读数：上一节 `test/` 对该批档名零命中。
- 本批不加例。父侧收口跑一次全量 `test` 是收口门，不是本批验收项。

## 上抛项

本批无待裁项。

[上抛·知会] 一：§1 19:1x 已裁「advisor / consult 自足基底同轮改」。本 §2 照裁落进覆盖条目并单列一件，设计面处置写进 `docs/core/design/EVIDENCE-DISCIPLINE.md` §3 与 §3.1。

[上抛·知会] 二：§1 19:1x 已裁 G3 与 G6 折进引导 C（第 ① 步与第 ④ 步），本 §2 照裁落，不另列条款。

[上抛·知会] 三：`docs/core/design/DOC-DISCIPLINE.md` 的 D11 设计面已在位，本批不改那份档，只补提示词面的 D11 行。

[上抛·知会] 四：清扫的改前读数 13 命中、改后目标 0 命中，写在「机制设计 · 清扫」一节。复扫由实施席在 §5 用同一探针取读数，父侧收口复核；读数未出来之前，这一条不算闭合。

[上抛·知会] 五：构建产物 `thincoder-desktop/dist-r3|r4/win-unpacked/resources/app.asar` 各 6 行仍带旧全称要求句，共 12 行。它们未入版本库，§5 改完提示词后要一次重建桌面端才带上新文字；重建不在本批写盘面内，是否单列请父侧定。

[上抛·知会] 六：`docs/core/design/EVIDENCE-DISCIPLINE.md` §3.1「书面证据下限」一条留着「**不写**「这不是核实的上限」那半句」这种指向目标文件里将不存在的半句的否定句。它给实施席定的是目标文件的禁则，本轮不动：改它要重写该条的目标态，属新语义。

[上抛·知会] 七：§1 现文仍有两句指代已删的谓词表——「**这四条的共同点：它们是谓词（对每一句都判真假），不是案例清单（对已发生的补条款）。**」与「**P1 是既有 `evidence-discipline.md` 的收紧而非新增**」。§1 是父笔，本席不动；实施席读整份批档时会先碰到这两句。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：已签发（pass）· 2026-11-21

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | §2「调查行」探针 `^\| E\d+ \|` 只量表行；`docs/core/design/ENGINEERING-MODE-V2.md` §2.3「E8 整批放行在提示词里的单源落面」·「E9 评审通过后的时序」·「E10 本批进展与会话总账」 |
    | 2 | 🟡 | New | `EVIDENCE-DISCIPLINE.md` §3.1「新小节自成 `##` 小节」 vs §2「复述处处置」对该节的「改」与 `PROMPT-SYSTEM.md` §8.4「义务住 `## Verify every assertion, or mark it `unverified``」；`common.md` 该节已在所述位置 |
    | 3 | 🟡 | New | `EVIDENCE-DISCIPLINE.md` §2.9「同档「Treat summaries, subagent reports and memory entries as leads, not evidence.」」；该句实住 `thincoder-core/prompts/knowledge/evidence-discipline.md` |
    | 4 | 🟡 | New | `EVIDENCE-DISCIPLINE.md` §3.1 引 `Do not extend that written-evidence requirement beyond those five decision products.`「它不在该档」；目标档现文为「That list is the floor for what must be written down」 |
    | 5 | 🟡 | New | §2「调查行」全部为仓内实读，无公开来源档一行（含「无相关」的答案） |
    | 6 | 🟡 | New | §2「集成 delta」支撑读数「`test/` 对该批档名零命中」 vs `test/integration/tiny-mode.test.mjs`「CLI 50-9 台账节、并发节与批档节的义务各归其位」以逐字句断言、不点档名；`test/RTM.md`「CLI 50 \| 三档模式切换、极简提示词与知识查询」 |
    | 7 | 🔵 | New | §2「**受影响文件（机读清单）**」下无 `| 档 | 分拆方案 |` 表，只有「本批无代码档（源或单测）。」与两条 bullet |
    | 8 | 🔵 | New | §2「清扫」「改后目标：同一探针复扫 **0 命中**」 vs `EVIDENCE-DISCIPLINE.md` §3.1「引证形式」「以「除来源之外别无可凭」收尾」 |
    VERDICT: pass
    计数：🔴 0 · 🟡 6 · 🔵 2 · 未标 0

### 轮次 2（评审子代理）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🟡 | New | `common.md` 节标题「## Verify every assertion, or mark it `unverified`」之下另起「Before you write a number, walk four steps.」；判据 = `PROMPT-SYSTEM.md` §8.4「小节标题自带要做的动作」· §8.5「也不因它们共用一个时点就并成一节」 |
| 2 | 🟡 | New | `persona-eng-designer.md`「Every coordinate you write carries its source: the file path plus the exact words, or a symbol name.」；同一读者面 = `prompt-overlays.mjs` 的 `"eng-designer": ["persona-eng-designer.md", "common.md", "discipline-engineering.md", "subagent-base.md"]` |
| 3 | 🟡 | New | `persona-engineering.md` 引导 C 第 ② 步「the decision, its reason and the time」 vs 同段必须照用的「Use this exact §1 form: `- **已定决定**：<decision> · 用户原话：「<verbatim words>」 · 时间：<time>`」 |
| 4 | 🔵 | New | `common.md`「`N（尺 = <how it was measured>；分项 a + b + c = N）`」 vs 第 4 步「When the two differ, write both numbers」 |
| 5 | 🔵 | New | `discipline-engineering.md`「a requirement decision also goes into the requirements doc when that doc can hold it.」 vs `persona-engineering.md`「A requirement decision also goes into its requirements doc when that doc can hold it.」 |
VERDICT: pass
计数：🔴 0 · 🟡 3 · 🔵 2 · 未标 0

## §4 用户批准（主 agent）

### 用户批准

- **批准对象**：评审 `#9` 通过的设计（PASS，🔴 0 · 🟡 6 · 🔵 2，令牌已发，实施席 `#10` 已落地）。
- **用户裁定链（三次否决，把形态从清单逼到步骤）**：
  - 19:06「你这写复盘很好，但是如果不落进提示词，什么也不会改变…」——要求落成提示词。
  - 19:08「枚举覆盖，是永远覆盖不完所有场景的」——否决 G1–G6 案例清单。
  - 19:09「我希望是某种作业引导，写清楚正确的工作步骤是什么，而不是每次靠模型自觉自己组织」——否决谓词形态。
  - 19:11「那之前的那些没用的枚举，我希望清除掉，别留在代码里制造污染」——要求删除并存版本。
- **父代理裁定**（详见 §1）：谓词表从 §1 与设计档删除；`PROMPT-SYSTEM.md` §8.4 同批改；advisor/consult 五处基底同轮同步；G3/G6 折进引导 C；首句 `an assertion has no other evidence source` 取删。
- **分工**：主 agent 只给要求与证据义务，措辞由设计席写（承 `#2611` 用户 14:35 的裁定）。
- **收口**：批级授权下由父代理完成。

## §5 实施记录（eng-coder）
**状态行**：实施完成



### 交付摘要

本批只改提示词面九份档，无代码档、无单测档。九份全在 §2「受影响文件（机读清单）」之内，无清单外改动。

| # | 交付点 | 落点 | 状态 |
|---|---|---|---|
| 1 | 引导 A（说一句事实之前四步 + 两件产物） | `thincoder-core/prompts/common.md` 的既有 `## Verify every assertion, or mark it `unverified``（未新建第二个同名小节） | ✅ |
| 2 | 引导 B（写一个数之前四步 + 尺与分项） | 同节正文，产品形 `N（尺 = <how it was measured>；分项 a + b + c = N）` | ✅ |
| 3 | 引导 C（裁一件事之前五步，G3 在第 ① 步、G6 在第 ④ 步） | `thincoder-core/prompts/persona-engineering.md` 落盘段；`- **已定决定**：<decision> · 用户原话：「<verbatim words>」 · 时间：<time>` 形态保留 | ✅ |
| 4 | 引导 C 的两处流程复述跟到同一口径 | `thincoder-core/prompts/discipline-engineering.md`「Record each settled decision another seat acts on in the round it is made…」与「Do not wait for closeout to record settled decisions…」，均不重复步骤 | ✅ |
| 5 | D11 扩词 | 同档 D11 行「**D11 a rule or fact changes in every place that states it, inside the domain the task book gives, in the same round**」；域句仍写「由任务书给出」 | ✅ |
| 6 | 五份自足基底各合成一句步骤句 | `advisor-design.md`、`advisor-round1.md`、`advisor-round2.md`、`advisor-round3.md`、`consult-base.md`；无「见 `common.md`」指路句 | ✅ |
| 7 | `knowledge/evidence-discipline.md` 删全称要求句、细目留原处 | 首句现为「Cite the file path and the exact words you read, or the command and its output.」 | ✅ |
| 8 | `persona-engineering.md` 收口判据改成一句步骤句 | `### Close states and claim basis` 节「Before you close the round, give each closing judgment, conclusion and reading its source…」 | ✅ |
| 9 | 一条不改的：失败侧验证句 | `knowledge/evidence-discipline.md`「Run every check where it is expected to fail before trusting its passing result.」未动，未新写同义句 | ✅ |

### 决策披露

| 决定 | 依据 | 影响 |
|---|---|---|
| 删 `evidence-discipline.md` 首句尾句「an assertion has no other evidence source」 | §1 19:3x「**裁 ①：删。**」 | 该义仍由 `common.md` 引导 A 第 4 步的违规句与本档 §2.4「来源层级」承担 |
| 需求档保留为**追加**落点，不再与 §1 二选一 | 引导 C 第 ② 步把 §1 那一行写成无条件落盘（`ENGINEERING-MODE-V2.md` §2.3 第 2 步同） | 原「Use the requirements doc when it can hold the decision; otherwise use batch record §1.」改为「A requirement decision also goes into its requirements doc when that doc can hold it.」，规则不丢 |
| `consult-base.md` 保留「the problem brief」这一可读来源 | 该短语是原句的一部分（合并两句时未删） | 该档读者仍可用口头任务简介作来源 |
| 产品形字段名用设计档原词（尺／分项），占位符用英文 | `EVIDENCE-DISCIPLINE.md` §2.10 与 §2 验收行写 `N（尺 = …；分项 … = N）` | 与 `依据 <repo path>「…」` 的既有中西混排一致 |
| 未新建 `common.md` 小节，改写既有同名小节 | 评审第 2 条指出该节已在 §3.1 所述位置 | `^## Verify every assertion` 命中 **1** |

### 验证读数（本席本轮实测）

- 清扫探针 `Every factual|every factual|Any factual|An assertion has two sources|an assertion has no other evidence source|Support every closing judgment`：`thincoder-core/prompts` 改前 **13 命中**（本轮改前实测，与 §2 记录一致），改后 **0 命中**。
- 第二种探针 `every [a-z/]+ (assertion|judgment|conclusion|statement|reading)|MUST be (verified|backed)|都(必须|须)|每(一)?(句|条)`：改后 **0 命中**；其改前 6 命中为设计席读数，本席未复测改前态。
- `grep ^## Verify every assertion thincoder-core/prompts/common.md` → **1 命中**。
- `node --test test/integration/tool-description-tiers.test.mjs` → tests 3 · pass 3 · fail 0。
- `node --test test/integration/tiny-mode.test.mjs` → tests 6 · pass 6 · fail 0。
- `doc_check(target=D:\teamcode\thincoder, mode="gate", docs=九份)` → 首行 `DOC-CHECK GATE: PASS`；同一组 docs 的 `mode="report"` 亦为 PASS（两读都非空跑）。
- git 写操作：本席未发出任何 git 命令。`doc_check` 的 gate 按其机制把点名的九份路径 add 进索引（按路径，非整目录），在此披露。

### 落地核对

- **文件** `docs/core/design/EVIDENCE-DISCIPLINE.md` · **节** §3.1「落点与逐面目标状态」的「**引证形式**」条 · **原句逐字**：「**引证形式**：该档的来源句把两种来源并列——文件路径与读到的原文，或本轮命令与它的输出——并以「除来源之外别无可凭」收尾，原文与运行结果各有其位。」落地后该档不再有这句收尾语（§1 19:3x 裁定①）。设计档本席不动；按 §1 要求记 §6、收口后单开小批由设计席改。
- 其余触及节（§2.8 判据表、§2.9、§2.10、§3 承载表、`ENGINEERING-MODE-V2.md` §2.3 引导 C、`PROMPT-SYSTEM.md` §8.4 两处实例）与落地后的九份档字面一致，未查出第二处不成立。

### 审计与评审轮次 · 终态

- **内部 explore 偏离审计 1 轮**：11 个交付点，1 条偏离 = 上面「落地核对」那一条（已由 §1 裁定授权）；清单外改动零。终态 `clean`。
- **内部 advisor 代码复核 1 轮**：`VERDICT: pass`，🟡 3 · 🔵 2，无 🔴。每条我都回到盘上自核（引证：`common.md` 节标题与写数步骤同节、`persona-engineering.md` 第 ② 步与 `已定决定` 形字段不符、`persona-eng-designer.md` 的旧形态副本）。
- **披露**：该次复核的转录里出现的是本席自己草拟的推理段落，因此我不把它当独立第二意见引用，只按我自核到的证据处置。
- **终态**：`clean`（无未处置的 🔴）。

### 待父侧定（本席不自行登记台账）

1. `thincoder-core/prompts/persona-eng-designer.md` 仍有旧形态副本「Every coordinate you write carries its source: the file path plus the exact words, or a symbol name.」，而 `thincoder-core/prompt-overlays.mjs` 的 `"eng-designer": ["persona-eng-designer.md", "common.md", "discipline-engineering.md", "subagent-base.md"]` 说明该读者面同时装着 `common.md` 的步骤版。它在 §2 的清扫域（`thincoder-core/prompts/**`）内，却不在 §2「复述处处置」的逐处清单，也不在本席 `files` 域，且可能属并行席位。请定归属：并入本批、登记 tech todo 或另开小批。
2. 引导 C 第 ② 步要「the decision, its reason and the time」，而同段强制的 `已定决定` 形只有 决定／用户原话／时间 三格（`ENGINEERING-MODE-V2.md` §2.3 第 2 步同样写「理由」）。实施席照 §2 两处原文落地，二者对同一产物给出不同字段集，请设计席裁一次。
3. `common.md` 同节装着引导 A 与引导 B 两组义务，而节标题只点名前者；`PROMPT-SYSTEM.md` §8.4「小节标题自带要做的动作」与 §8.5「不因它们共用一个时点就并成一节」另有口径。§2 验收行本身写「同节」，故未自行拆节。

## §6 验证与收口（父代理）

## 交付核验（父代理，2026-11-21 19:4x）

**结论：九份提示词落地成立，形态按用户三次否决收敛到「作业引导」。但有一份同族副本没清完，本批不算闭合——已开 `#2626` 承接。**

### 父侧独立读数（我自己跑，不采信报告）

| 检查 | 读数 |
|---|---|
| 同族全称要求句（`Every factual ∥ Every coordinate ∥ Support every closing judgment ∥ an assertion has no other evidence source`） | **1 处残留**：`thincoder-core/prompts/persona-eng-designer.md` |
| `common.md` 的 `## Verify every assertion, or mark it `unverified`` 小节数 | **1**——没有新建第二个同名节 |
| `discipline-engineering.md` 的 D11 | 「a **rule or fact** changes in every place that states it」——`or fact` 已落 |
| 五份基底（`advisor-*` ×4 + `consult-base`） | 均有 `unverified` 形态 |
| 集成 | `tool-description-tiers` 3/3、`tiny-mode` 6/6 |
| `doc_check` | 九份 PASS |

**实施席报「探针改前 13 → 改后 0」是对的，但它把 `persona-eng-designer.md` 排除在探针域外、同时把该处作为上抛报出——两件事一致，不是矛盾。** 我按更宽的模式重跑得 1。

### 落地核对

**一处设计句已被落地改假**：`docs/core/design/EVIDENCE-DISCIPLINE.md` §3.1 把「以「除来源之外别无可凭」收尾」写成该档引证形式的构成，而该尾句按裁定已删。**记未处置，由 `#2626` 改。**

### 未处置（五条，全部交 `#2626`）

1. **`persona-eng-designer.md` 的 `Every factual…` 仍是全称要求句**——同族副本，未清。实施席提出的归属问题（同角色族是否随本批改）我用 D11 自身回答：**是**，`rule or fact` 要求凡声明处同轮改，不分角色族。
2. **`EVIDENCE-DISCIPLINE.md` §3.1 的陈旧句**（见上）。
3. **`common.md` 是否保持两节而非合并**——实施席问「合并是把两套机制并成一套」，**我不在实施轮现场定这个**，交设计席在 `#2626` 判。
4. **`已定决定` 字段集扩不扩**（`decision · verbatim · time` 之外要不要「落到哪处」）——属裁定格式的语义变更，交 `#2626`。
5. **`evidence-discipline.md` 首句删后该档是否为完整残句**——实施席自报「后半句仍在」，交 `#2626` 连同 §3.1 一并校。

### 台账

`#2625`（core · 归批 · 在途）本笔结清。

### 新债

**本批新债 1 条：`#2626`（五处同族残留与两处设计判断）。** 与 `#2623` 的「四条未处置」同族——都是「同一事实多处副本没一次改净」，说明这条纪律靠清单执行不住，**得靠 `#2626` 把它变成流程里的一个固定动作**。
