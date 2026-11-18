# 2026-11-18 · review-scope-bound
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-18 · 来源 = 用户 2026-11-18 17:10 提出两项问题（评审超出需求范围不断扩面 · doc_check 检查滥用），要求评估成因并整体规划；三项决定 = 1B（靶面取变更区档）· 2a（派发方传清单）· 3 只改提示词；随后裁定取消「相邻既有章节」条款，评审靶面即本批变更区。
> 台账 = #2538（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-18
批起 sha = 84132bc631695725ca2342abf7d730e2718ef54d
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

**覆盖账 = #2538**

### 问题（用户提出）

> 1. 评审会超出需求范围，导致工作不断扩面，失去焦点。2. doc_check文档检查滥用，我们明明已经明确了只查变更，但是主agent和子agent都有可能自己去查全量，导致工作扩面失焦。

### 已定决定

- **已定决定**：评审靶面 = 本批变更区，取消「与变更相邻的既有章节」这一档 · 用户原话：「那就别管相邻了，我非常不喜欢你这种不断扩散问题的行为，请专注本次工作的焦点，不要他妈的没事找事。」 · 时间：2026-11-18 17:15
- **已定决定**：变更区清单由派发方在评审消息里显式传入，不让工具自己算 diff · 用户原话：「1,B 2,a, 3.提示词。」 · 时间：2026-11-18 17:12
- **已定决定**：实施面只改提示词，不动工具代码（`doc_check` 的 `mode` 默认值保持原样） · 用户原话：「1,B 2,a, 3.提示词。」 · 时间：2026-11-18 17:12

### 成因（勘察结论，逐条带证据）

**结论：需求层已对，提示词层自相矛盾。**

`docs/core/requirements/DOC-CHECK.md` 的 F8 逐字：「**收口门只判本批变更区**：收口那一刻（`batch close` ∥ `status → 已收口`）与 `doc_check` 的 `gate` mode，判域 = 本批变更区；区内的命中照判，区外一个字都不出」。同档把 `report` 划在门外：「`report` mode 不在此列——它是诊断面，问的是「这份档现在有什么问题」，没有「本笔」可言，判整份。」

推翻它的两处：

- `thincoder-core/prompts/discipline-engineering.md` 的 D21 逐字：「judge a document's length with `doc_check` run in `mode` = `report`, which judges each named document whole.」——直接指向全量。
- `thincoder-core/prompts/knowledge/tool-doc-check.md` 逐字：「`mode`: `report` (default)」——漏传参数就全量。同档的禁用语只拦「当门用」：「Do not wire `report` mode as a gate or a CI step — that is what `mode:"gate"` is for.」全提示词没有一句写「批内不要跑 report」。

评审侧缺的是正向边界：`advisor-design.md` 逐字「your review target = the review-object declaration (type / target / status / reason / exclude) + the documents in the review scope」——按「档」定，不按「变更」定。四份 advisor 提示词 grep「changed region ∥ 变更区 ∥ batch-start ∥ start sha」零命中。

### 本轮已落的记录面改动

- `docs/core/requirements/ADVISOR-CONVERGENCE.md` 的 F36：目标域由「批档 §1–§3 与评审范围文档」改为「本批变更区：派发方在评审消息里显式给出本批改了哪些档、哪几段，评审只判这些面上的发现；清单外的既有内容不判、不算发现」。
- `docs/core/requirements/DOC-CHECK.md` 新增 F13：工程模式下有在途批档时，`doc_check` 只跑 `gate`；`report` 只在批外用来判整份档。

### 审查过的既有条款

| 条款 | 与本次改动的关系 |
|---|---|
| F37（设计评审不按轮次衰减） | 不冲突：变更区对每一轮是同一个常量，可报范围没随轮次缩 |
| N2（评审对象由显式参数定义，不遍历 git diff 猜范围） | 支持「派发方传清单」，并排除「让工具自己算 diff」 |
| N3（不为增加次数扩大评审面） | 同向 |

### 用户补充：提示词里确有「专注」要求（已核原文）

用户指出评审提示词里已明确要求专注、不要没事找事。核原文，确认存在，但它落错了单位、且被同档另一条抵消。

| 位置 | 逐字 | 问题 |
|---|---|---|
| `advisor-round1.md` 步骤段首 | Perform a **full-scope** review of the specified files. | 「full-scope」= 整份档 |
| 同上第 1 步 | **Focus on the review scope**: the files to review are listed there, and the scope defines exactly which files to inspect. | 单位是「档」，不是「变更」 |
| 同上紧接一句 | **Read design documents only in the sections relevant to this implementation** — a whole-document read spends the budget on context the verdict does not use. | 唯一收窄到节的一句，但理由是**预算**不是判据；且只在 round1 出现 |
| `advisor-design.md` 准则 6 | **Scope**: Is the scope appropriate? Are there opportunities to simplify? Is there scope creep? | **直接请评审对范围发言**，与本条相反 |

**结论不变，理由更硬**：不是没有「专注」这一句，是这句的单位定在「档」、理由定在「预算」，而准则 6 又把评审请回范围问题上。

要补的是**正向的判据边界**（靶面 = 变更区），不是再加一条禁止句——禁止句已经有两条（`advisor-design.md` 的「Out-of-scope is not looked at」与 round1 的「Unrelated modules add nothing」），都不管用。

### 评审 #4 的处置（2026-11-18 17:41）

用户对第 7 项（代码评审轨是否也按「靶面 = 变更区」）的指示：

> 评审靶面那个你参考不画蛇添足条款。

按 `docs/core/requirements/PHILOSOPHY.md` 4.3 第三段的界线「删掉它功能还在吗」：删掉代码轨的扩面，设计轨的靶面照样生效——那就是添足。

**裁定：代码评审轨不覆盖。** F36 保持只限设计评审轮，上抛项第 7 项就此结掉。

### 设计修正轮第 1 轮的范围

本轮只改评审 #4 的发现，逐条对号。

- **第 1 条（🔴）**：设计档档头写「§8.4 的三处提示词落点」，§8.4 自己写「落点合计五处」，两者都不等于本批实际改的三处（P1 Boundary · P2 Scope · P3 Important）。档头与 §8.4 对齐到同一份清单。
- **第 2 条**：§8.4 把 FR8 指向 `design/DOC-SYSTEM.md` §2，该节实际在 `requirements/DOC-SYSTEM.md`。改指向。
- **第 3 条**：档头的「`ADVISOR-GUARDS.md` 的宿主确定性判定」指不到任何节。改指 §1.1「单谓词」。
- **第 5 条**：两本设计档的验证节没随新增规则扩展——§10 清单补目标域与空间轴，§11 验收回指补 §6.4。
- **第 6 条**：「本批变更区」在两本同批设计档里是两种算法（派发方声明 vs `changedRegionsOf` 算 `git diff`），且「哪几段」的单位未定义。统一成一种并定义单位。

**本轮不做**：

- 不扩到代码评审轨（第 7 项已裁不覆盖）。
- 不改 F36 的文本——它已按「只限设计评审轮」写定。
- 不动第 8、9 两条以外的内容；那两条若动，只做最小形式修正。
- 不动 `docs/core/requirements/CONTEXT-COMPACTION.md` 与 `docs/core/design/CONTEXT-COMPACTION.md`——那是 #2539，评审 #5 正在跑，冻结中。

### 第 6 条的处置（2026-11-18 17:47）

设计席 #7 没有把两种算法字面合并，而是拆成两件不同的事：评审靶面 = 派发方声明的小节，`doc_check` 判域 = `git diff` 算出的行区间。

我的复核意见曾问是否要字面合并。用户的指示：

> 为什么搞这么复杂？我还是那话：别画蛇添足。

**裁定：不合并，按设计席 #7 的分法收下。** 两件事本来就不该共用同一个名字，为它们造一套统一算法是添足。

## §2 批次任务与设计（eng-designer）
**状态行**：设计完成

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内三列表（表头 | 档 | 分拆方案 | 行数 |、分隔行 |---|---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — | <该档在批起快照上的内容行数> |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。第三列：该档在批起快照上的内容行数（量法 = `countContentLines`），快照里没有这一档写 `新`>

### 本批条目（覆盖）

| # | 条目 | 依据／落点 |
|---|---|---|
| A | 评审靶面加「空间轴」：本批变更区之外不判——本批没改过的段、派发清单外的既有内容，不判、不算发现 | §1 已定决定 2026-11-18 17:15 · 需求 `docs/core/requirements/ADVISOR-CONVERGENCE.md` §2.3 的 F36 |
| B | 变更区清单由派发方在评审消息里显式传入，工具不自己算 diff | §1 已定决定 2026-11-18 17:12 · 需求 N2 |
| C | 评审提示词补正向判据边界：声明面 ∥ 判据面 ∥ 读入面 | 见「机制设计 P1–P3」 |
| D | `doc_check` 批内只跑 `gate`；`report` 只在批外判整份 | §1 已定决定 · 需求 `docs/core/requirements/DOC-CHECK.md` 的 F8 ∥ F13 |
| E | `doc_check` 的工具默认值不动（`mode` 仍默认 `report`），本条由提示词面承载 | §1 已定决定 2026-11-18 17:12「3.提示词」· 见「机制设计 P5」 |

### 设计档落点

**落点 1 — `docs/core/design/ADVISOR-CONVERGENCE.md` §8.4**：该节今天只讲「后阶段产物在域外」这一条轴。本批把它写成两条轴并列：时间轴（§4 ∥ §5 ∥ §6）与空间轴（本批变更区），定义「哪几段」的单位 = 文档小节，并把提示词落点按轴分开点名。同节补一句分界：机器按 `git diff` 算的行区间是 `doc_check` 的判域（`DOC-CHECK.md` §6.1），与评审靶面不是同一对象。

**落点 2 — `docs/core/design/DOC-CHECK.md` §6**：该节的表按调用面列判定范围，缺「批内 ∥ 批外」这一维。本批补 §6.4，写明批内只有 `gate`、`report` 归批外诊断，并点名两处提示词承载点；§11 验收回指补这一节一条，判据源 = 需求 F13。

**落点 3 — 与本批新规则相反的三处旧文**：`docs/core/design/DOC-DISCIPLINE.md` §1 的 D21 里有一段「取判定跑诊断面：`mode` = `report`」——它把交付面的工序挂到了写作纪律上。本批整段删除，连同它下面那段 `doc-check.mjs` 依据块：那段依据证的是「没有绑定就没有基线，逐档没有条目」，为它而设，它没了依据就悬空。

同批：`docs/core/design/DOC-CHECK.md` §6.4 的第一条原替 D21 规定「批内跑 `gate`，批外才跑 `report` 判整份」，改成只指判据源、不规定运行；§9 的收口时点行原列「`doc_check` 的两种 mode」，按 §6.4 改成只列 `gate`。

三处设计档面都只写「现在应当是什么」，本批的条目、受影响文件与验收读数列在本段，不进设计档。

**档头与 §8.4 是同一份清单**：`ADVISOR-CONVERGENCE.md` §8.4 列的五处是该机制提示词落点的全集，清单与原文单源都在那一节；档头只指过去、不再自带第二份。

五处里本批改三处（P1 Boundary · P2 Scope · P3 Important，都在 `advisor-design.md`）；`documentation-evaluation.md` 的 **D Evaluation domain** 组与 `document-writing.md` 的写作面是本批之前已落的（承载时间轴），本轮不动。P4 ∥ P5 不在 §8.4 的五处里——它们属 `doc_check` 那条机制，落点是 `DOC-CHECK.md` §6.4 点名的两处提示词。

### 机制设计

**P1 — 声明面：`thincoder-core/prompts/advisor-design.md` 的 **Boundary** 条**

现文把靶面定在「review-object declaration + the documents in the review scope」，单位是档，不含量。补一句收紧到变更区，判据仍由派发清单给。

- 新增：`**The target is capped at this batch's changed region** — the documents and the passages the dispatch list names as changed this round. Existing content the list does not name is not judged and is no finding.`

**P2 — 判据面：同档 **Review Criteria** 第 6 条**

现文逐字 `**Scope**: Is the scope appropriate? Are there opportunities to simplify? Is there scope creep?`——它直接请评审对范围发言，与 A 条相反。

- 新文：`**Scope**: is there anything inside the dispatch list that could be simplified — a branch, a step, a section the change does not need? **Do not rule on the scope itself**: the list belongs to the dispatch, and asking whether it should be bigger or smaller is a finding about the dispatch, not about this batch.`

**P3 — 读入面：同档 **Important** 段**

现文只说「Read the design document fully」，与空间轴相抵：整份读进来，可报的面就跟着整份走。

- 新增：`**Read the passages the dispatch list names, and read them fully**; a document the list does not name is not read for findings.`

**P4 — `thincoder-core/prompts/discipline-engineering.md` 的 D21 条**

现文逐字 `judge a document's length with doc_check run in mode = report, which judges each named document whole`——批内照它做，就是拿整份档的旧账判本笔。

- 新文：批内（有在途批档）跑 `gate`，判变更区；批外才用 `report` 判整份。保留它的原意「长度由工具判、不手量」。

**P5 — `thincoder-core/prompts/knowledge/tool-doc-check.md` 的 `mode` 段**

该段今天只写 `mode`: `report` (default)，禁用语只拦「当门用」，没有一句写「批内别跑 report」。

- 新增一句判据：工程模式下有在途批档时，交付判定只走 `gate`；`report` 是批外诊断面。

**P5 与工具描述是同一份原文**：`thincoder-core/tool-docs/doc_check.md` 的正文只有 `{{knowledge:tool-doc-check}}` 一行，模型调用 `doc_check` 时读到的参数说明即 `knowledge/tool-doc-check.md` 的原文。改 P5 一处即覆盖调用说明，不再另动工具描述档。

**默认值不改的理由**：用户裁定实施面只改提示词。默认值留在 `report` 是已知代价——漏传参数就整份判——所以纪律必须写在调用方读得到的地方，而不是靠默认值兜。

### 受影响文件与档位

| 档 | 处置 | 档位 |
|---|---|---|
| `docs/core/design/ADVISOR-CONVERGENCE.md` | §8.4 改写成两条轴 + 落点点名 | .md 面，档位判据不适用 |
| `docs/core/design/DOC-CHECK.md` | §6 补「批内 ∥ 批外」一节；§6.4 第一条改成只指判据源；§9 收口时点行的调用面只列 `gate` | 同上 |
| `docs/core/design/DOC-DISCIPLINE.md` | §1 的 D21 段整段删除，连同其依据块 | 同上 |
| `thincoder-core/prompts/advisor-design.md` | P1 + P2 + P3 | 同上 |
| `thincoder-core/prompts/discipline-engineering.md` | P4 | 同上 |
| `thincoder-core/prompts/knowledge/tool-doc-check.md` | P5 | 同上 |

档位结论：本批零代码档，全为 `.md` 面，档位判据不适用；无函数体新增，两条线都不越。

**受影响文件（机读清单）**

```text
| 档 | 分拆方案 | 行数 |
|---|---|---|
```

清单只列代码档（源 ∥ 单测）。本批没有代码档，故表体为空；`.md` 面按骨架不带读数。

### 验收对照

| # | 验收（可失败） | 判读者 ∥ 失败形 |
|---|---|---|
| A1 | `advisor-design.md` 的 Boundary 条写明靶面 = 本批变更区，且写明清单外不判 | 复审席读该条；该条仍只按「档」定义靶面即失败 |
| A2 | 同档准则 6 不再请评审对范围发言，改问「清单内有无可简化处」 | 复审席读准则 6；仍问 scope appropriate ∥ scope creep 即失败 |
| A3 | 同档 Important 段要求只读清单点名的段 | 复审席读该段；仍写「Read the design document fully」即失败 |
| A4 | `discipline-engineering.md` 的 D21 条批内指向 `gate`、批外指向 `report` | 复审席读 D21；仍把 report 当作长度判定唯一入口即失败 |
| A5 | `knowledge/tool-doc-check.md` 写明批内只跑 `gate`、`report` 归批外 | 复审席读 `mode` 段；无此句即失败 |
| A6 | 两本设计档：`ADVISOR-CONVERGENCE.md` §8.4 两条轴并列；`DOC-CHECK.md` §6 有批内 ∥ 批外一节 | 复审席读这两节；缺任一条轴或把纪律写成工具行为即失败 |
| A7 | `ADVISOR-CONVERGENCE.md` 档头不再自带提示词落点清单，只指向 §8.4；「最近先例」指到 `ADVISOR-GUARDS.md` §1.1「单谓词」 | 复审席读档头两行；仍列「几处提示词落点」或「宿主确定性判定」指不到节即失败 |
| A8 | `ADVISOR-CONVERGENCE.md` §8.4 的 FR8 指向 `docs/core/requirements/DOC-SYSTEM.md` §2 | 复审席读该句；仍写 `design/DOC-SYSTEM.md` 即失败 |
| A9 | `ADVISOR-CONVERGENCE.md` §10 验证含时间轴与空间轴；`DOC-CHECK.md` §11 有 §6.4 一条，且不再写死 AC 条数 | 复审席读两处；缺任一条即失败 |
| A10 | `ADVISOR-CONVERGENCE.md` §8.4 定义「哪几段」= 文档小节，并写明与 `DOC-CHECK.md` §6.1 的 `changedRegionsOf` 不是同一对象 | 复审席读 §8.4；「段」仍无单位、或与机器行区间混成一个东西即失败 |
| A11 | `DOC-DISCIPLINE.md` §1 的 D21 不再规定跑哪个 mode：那段「取判定跑诊断面」与它下面 `doc-check.mjs` 的依据块都不在盘，同节「要求」段原样保留 | 复审席读 D21 全节；该段或那段依据仍在盘、或被改写成指向某个 mode 即失败 |
| A12 | `DOC-CHECK.md` §6.4 第一条只指判据源（D21 管写的时候这段是不是一堵墙，判据见同节），不再替 D21 规定何时跑 `report` | 复审席读该条；仍写「批外才跑 `report` 判整份」即失败 |
| A13 | `DOC-CHECK.md` §9 收口时点行的调用面只列 `doc_check(mode:"gate")`，不再列两种 mode | 复审席读 §9 的表；该行仍写「两种 mode」即失败 |

提示词面与设计档面都是文本，判读面 = 复审席逐段读上列各处；本批面无从业务入口走得到的行为差，不设可跑用例。

### 关键决策

**D1 只加正向判据，不再加禁止句**：§1 已核，禁止句已有两条（`advisor-design.md` 的「Out-of-scope is not looked at」与 round1 的「Unrelated modules add nothing」），都不管用。

**D2 靶面按轴拆开写**：时间轴已有机制理由（§5 未完成即判，评审自己造死锁）；空间轴的机制理由是旧账与本笔无关。两轴理由不同，合成一句就丢一条。

**D3 清单由派发方传，不由工具算 diff**：与 N2 同一条判据；工具自己算等于把范围决定权从派发方手里拿走，且工具算出的区与派发方要判的面未必一致。

**D4 默认值不动、纪律上移到提示词**：用户裁定只改提示词。代价写进设计档 §6 那一节，不留给下一个人猜。

**D5 设计档只写规则与落点，不转录提示词原文**：与 `ADVISOR-CONVERGENCE.md` §8.5 对收口线常量的处置同形——原文归提示词档自己。

### 上抛项

**上抛 1（待裁）**：空间轴是否也覆盖代码评审轮。需求 F36 逐字「限设计评审轮：代码评审轮里实施记录已在盘上，判它属于正常射程」，而 §1 已定决定写的是「评审靶面 = 本批变更区」，未限轨。F36 的限定理由是时间轴（§5 已在盘上），不是空间轴。本席按 F36 落——本批只设计设计评审轮这一面；代码轨（`advisor-round1.md` 等）本轮不动。若裁定空间轴同覆盖代码轨，落点是 round1 的「Perform a full-scope review of the specified files」与第 1 步。

### 集成增量（对 `test/RTM.md`）

零条。理由 = 本改动不改变任何既有用例所断言的业务可观察结果，也不新增产品真正需要的业务场景：变的是评审席与主 agent 读到的规则措辞，没有用户从业务入口走得到的结果差。

### 勘察与前例

**库内**：已查 `docs/core/requirements/ADVISOR-CONVERGENCE.md` 的 F36 ∥ F37 ∥ N2 ∥ N3、`docs/core/requirements/DOC-CHECK.md` 的 F8 ∥ F13、两本设计档现状、`advisor-design.md` ∥ `advisor-round1.md` ∥ `discipline-engineering.md` 的 D21 ∥ `knowledge/tool-doc-check.md` 的 `mode` 段。

**库外** = B 类（改动面里没有外部面，也不对外部系统下断言）：改动面 = 提示词 `.md` 与两本设计档；外部断言 = 零。

**最近先例**：`existing: docs/core/design/ADVISOR-CONVERGENCE.md §8.4（射程天花板：评审侧与写侧）· name: "射程天花板" · consumers: advisor-design.md ∥ documentation-evaluation.md ∥ document-writing.md`。本批在同一节内加第二条轴，不新建节、不新建档。

**新造名三问**：本批不新增标识符、组件或端点；P1–P5 都是改既有句子，措辞按既有术语（changed region ∥ 变更区）落，不造新词。

### 设计修正轮第 1 轮处置（2026-11-18 17:41）

逐条对 §1 列出的发现，只动点名处；两本设计档的改写落在档头与 §8.4 ∥ §6.4 ∥ §11。

| 发现 | 处置 | 落点 |
|---|---|---|
| 1（🔴）档头三处 vs §8.4 五处 | 改档头：删掉自带的三处枚举——它既是 §8.4 的第二份，成分又不同；档头只留一句指向 §8.4。§8.4 的五处不动，它是该机制落点的全集 | `ADVISOR-CONVERGENCE.md` 档头 ∥ §8.4 |
| 2（🟡）FR8 指向 `design/DOC-SYSTEM.md` | 改指 `docs/core/requirements/DOC-SYSTEM.md` §2「功能性需求」。已核该标题在该档、`design/DOC-SYSTEM.md` 全文无此标题 | `ADVISOR-CONVERGENCE.md` §8.4 |
| 3（🟡）宿主确定性判定指不到节 | 改指 `docs/core/design/ADVISOR-GUARDS.md` §1.1「单谓词」，并把该节判据一句带上：只读宿主生成的失败尾，不读模型自报 | `ADVISOR-CONVERGENCE.md` 档头 |
| 5（🟡）验证节没随新规则扩展 | §10 清单补两轴；§11 补 §6.4 一条（判据源 = F13，正反两侧都写）；同节把写死的「AC-1–AC-19」改成「§4「验收」的各条 AC」，否则 F13 的 AC 行一落，这个范围就过期 | 两本设计档的验证 ∥ 验收节 |
| 6（🟡）变更区两种算法 ∥「段」无单位 | §8.4 定义单位 = 文档小节（含档首），同节把「段」统一成这个单位；并写明两件东西不同层：评审靶面由派发方声明，机器行区间是 `doc_check` 的判域、归 `DOC-CHECK.md` §6.1 | `ADVISOR-CONVERGENCE.md` §8.4 |
| 9（🔵）「B 类」无定义 | 最小形式修正：同句补「改动面里没有外部面，也不对外部系统下断言」 | 本段「勘察与前例」 |

**第 6 条没有合成一种算法**：合并等于让评审靶面按 `git diff` 算，与 §1 已定决定「不让工具自己算 diff」正面冲突。取的是同一条判据的另一面——一个名字只指一件东西，两种算法各自说清自己是谁。

**第 4 条不在本轮清单内，也不在本席写入域**：需求 `docs/core/requirements/DOC-CHECK.md` 的 F13 在 §4 验收里没有对应 AC 行。AC 行归主 agent 补；本席的 `DOC-CHECK.md` §11 已把 §6.4 的判据源指到 F13，AC 行一落即接上。

**第 8 条不在本席写入域**：需求档 §2 里 F10 ∥ F11 ∥ F12 ∥ F13 之间的空行，需求档归主 agent。

**第 7 条已结**：§1 裁定代码评审轨不覆盖，F36 文本不动。

**机检**：本轮每次段写入回执均为 `DOC-CHECK GATE: PASS`；一次字长 348 的段被拒写，拆成两段后复跑通过。

### 设计修正轮第 2 轮处置（用户裁定 2026-11-18 18:02 ∥ 18:04）

§6 交回本席笔域两处：D21 段与 §9 收口时点行。第一处的改法由用户 2026-11-18 18:02 重新裁定，覆盖 §6 的「改成批内 `gate`」；第三处由 18:04 的裁定补上——凡是要求运行 `report` 的地方都清掉。

用户 18:02 原话：「21 是写作纪律（「写的时候怎么判这段太长」），它要求运行 report；卧槽，怎么会要求运行 report！去掉去掉！别他妈的自作聪明！」——D21 管写作，不规定跑哪个 mode。用户 18:04 原话：「让他检查一下，还有什么地方要求运行report的，都要清理掉！」

| 项 | 处置 | 落点 |
|---|---|---|
| 一 | D21 那段整段删除，不改写成 `gate` 或别的措辞；它下面那段 `doc-check.mjs` 依据块同删——依据为那段而设，段没了就悬空。同节「要求」段与其余各段一字未动 | `docs/core/design/DOC-DISCIPLINE.md` §1 的 D21 |
| 二 | §6.4 第一条原替 D21 规定「批内跑 `gate`，批外才跑 `report` 判整份」，改成只指判据源、不规定运行 | `docs/core/design/DOC-CHECK.md` §6.4 |
| 三 | §9 收口时点行的调用面由「`doc_check` 的两种 mode」改成 `doc_check(mode:"gate")`，记法与 §6 表首行同形 | `docs/core/design/DOC-CHECK.md` §9 |

**为什么改而不是加注**：收口时点发生在状态行翻成已收口之前，那时仍有在途批档，按 §6.4 调用面只有一个 `gate`。一张表里两行给两个答案，读的人按哪行做全凭先后。

**同轮扫过的面**：删除后 `docs/core/design/DOC-DISCIPLINE.md` 一处也不提 mode；`docs/core/design/DOC-CHECK.md` 里要求运行 `report` 的只剩 §6.4 第一条，也已改。留在盘上的四处都只描述、不要求运行：§6 表首行的 mode→判域行、§6.4 正文的「`report` 归批外」、§6.4 的默认值代价句、§11 的反侧（批内用 `report` 判整份会怎样）。仓内其余命中全在批档（过程面）与需求档 AC-16（无项目目录一条，与本规则无关）。

**D11 三面同拍**：提示词面已由实施轮落定，本轮未动；逐字在盘的两处是：

- `thincoder-core/prompts/discipline-engineering.md` 的 D21 逐字：「With a batch record in flight, `doc_check` runs in `mode` = `gate`, judging this batch's changed region; `report` judges each named document whole and is the out-of-batch face — and with no batch record bound, `gate` has no region and judges nothing.」
- `thincoder-core/prompts/knowledge/tool-doc-check.md` 的 `mode` 段逐字：「**In engineering mode with a batch record in flight, the delivery verdict runs `gate` only**; `report` is the out-of-batch diagnostic face.」

需求面 = `docs/core/requirements/DOC-CHECK.md` 的 F13 与 AC-20，主 agent 笔，本轮未动。

**机检**：每次落盘后跑 `doc_check` `mode:"gate"`，判本轮改过的这两本设计档；删段与 §6.4 改完后的最后一次 → `DOC-CHECK GATE: PASS`。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-18

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | §8.4 档头「§8.4 的三处提示词落点」vs §8.4「提示词落点合计五处…五处同改」 |
    | 2 | 🟡 | New | §8.4「产物枚举归 `docs/core/design/DOC-SYSTEM.md` §2「功能性需求」的 FR8」——该节在 requirements 层 |
    | 3 | 🟡 | New | 档头「`ADVISOR-GUARDS.md` 的宿主确定性判定」——该档无此节，实质在 §1.1「单谓词」 |
    | 4 | 🟡 | New | requirements DOC-CHECK F13 在 §4 验收 AC-1–AC-19 中无对应行 |
    | 5 | 🟡 | New | design ADVISOR §10「验证…」清单与 design DOC-CHECK §11 验收回指均未含本批新增规则 |
    | 6 | 🟡 | New | §8.4「本批变更区」/「哪几段」vs `DOC-CHECK.md` §6.1「`changedRegionsOf` 解析 `git diff -U0`」 |
    | 7 | 🟡 | New | 批档 §1 已定决定（未限轨）vs 需求 F36「限设计评审轮」 |
    | 8 | 🔵 | New | requirements DOC-CHECK §2 中 F10 ∥ F11 ∥ F12 ∥ F13 之间的空行 |
    | 9 | 🔵 | New | 批档 §2「**库外** = B 类」——B 类无定义 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 6 · 🔵 2 · 未标 0


### 轮次 2（评审子代理）

**结算**：已签发（pass）· 2026-11-18

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | Fixed | 档头现文 "射程天花板的两条轴与它们的提示词落点列在 §8.4，落点原文归各提示词档自己。"——不再自带清单 |
    | 2 | 🟡 | Fixed | §8.4 "产物枚举归 `docs/core/requirements/DOC-SYSTEM.md` §2「功能性需求」的 FR8" |
    | 3 | 🟡 | Fixed | 档头 "`docs/core/design/ADVISOR-GUARDS.md` §1.1「单谓词」" |
    | 4 | 🟡 | Fixed | requirements DOC-CHECK §4 的 AC-20 "工程模式下有在途批档时 `doc_check` 只跑 `gate`" |
    | 5 | 🟡 | Fixed | design ADVISOR §10 "靶面两轴：时间轴…与空间轴…"；design DOC-CHECK §11 "**§6.4 批内只跑 `gate`**" |
    | 6 | 🟡 | Fixed | §8.4 "「哪几段」的单位 = 文档小节" ∥ "这一区由声明给出，不由 diff 算" |
    | 7 | 🟡 | Accepted | 批档 §1 "**裁定：代码评审轨不覆盖。** F36 保持只限设计评审轮，上抛项第 7 项就此结掉。" |
    | 8 | 🔵 | Unfixed | requirements DOC-CHECK §2 功能点表 F10 ∥ F11 ∥ F12 ∥ F13 四行之间各夹一个空行 |
    | 9 | 🔵 | Fixed | 批档 §2 "**库外** = B 类（改动面里没有外部面，也不对外部系统下断言）" |
    | 10 | 🟡 | New | design DOC-CHECK §9 "`doc_check` 的两种 mode" vs §6.4 "调用面只有一个：`gate`" |
    | 11 | 🔵 | New | design ADVISOR §8.4 "不复述它的判决面" vs 同节 "清单外的既有内容，都不判、不算发现" |
    VERDICT: pass
    计数：🔴 1 · 🟡 7 · 🔵 3 · 未标 0

### 轮次 3（评审子代理）

> 状态行重置：第 3 轮打回（changes-required）· 上一轮状态行 = 评审通过 → 进行中 · 2026-11-18

**结算**：交付验证（代码轨 round 1）· 2026-11-18

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🔴 | New | Boundary "the target is capped at what this round can judge — batch record §1–§3 plus the documents in the review scope" vs "**The target is capped at this batch's changed region**" |
| 2 | 🟡 | New | Important "a document the list does not name is not read for findings" vs Boundary "every file stays readable"；Review Criteria 7 ∥ 12 |
| 3 | 🟡 | New | "the list belongs to the dispatch" 无定义、无缺清单处置；design §8.4「清单的来源」未落提示词 |
| 4 | 🟡 | New | Review Criteria 6 "is a finding about the dispatch, not about this batch" vs identity "**Out-of-scope is not looked at**" |
| 5 | 🟡 | New | tool-doc-check "the delivery verdict runs `gate` only" ∥ "Nothing to judge and nothing judged read the same on purpose"——未写 bare PASS |
| 6 | 🔵 | New | D21 "With a batch record in flight, `doc_check` runs in `mode` = `gate`" vs tool-doc "the delivery verdict runs `gate` only" |
| 7 | 🔵 | New | `doc-check.mjs` 的 `mode` 参数说明 `"report" (default): the diagnostic face`——第二处模型可见副本无批内规则 |

已核为合规、不计发现：P1–P5 与 §2 设计新文逐字一致；被撤的两句已不在场；`doc_check` 默认值确为 `report`（`mode = args?.mode === undefined ? "report" : String(args.mode)`）；§6 无提前写入的正文。
计数：🔴 1 · 🟡 4 · 🔵 2 · 未标 0
VERDICT: changes-required

### 轮次 4（评审子代理）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🔴 | Fixed | Boundary 现存 "and inside those documents only the parts this batch changed"——两处上限已同为变更区，不再有整档在靶的读法 |
| 2 | 🟡 | Accepted | 批档 §2 P3 "a document the list does not name is not read for findings" 为设计派定原文；与 F36「读不受限」冲突已上抛，未被静默改写 |
| 3 | 🟡 | Accepted | design §8.4 五处落点不含「清单的来源」条，提示词无从承载，缺口归设计层 |
| 5 | 🟡 | Accepted | design §6.4 只派定「写明批内只走 `gate`」；回执段既有说明未改（本轮按声明不回读该档） |
| 6 | 🔵 | Accepted | design §6.4 两处落点本就按不同宽度派定："批内跑 `gate`，批外才跑 `report` 判整份" ∥ "写明批内只走 `gate`" |
| 7 | 🔵 | Accepted | design §6.4 "工具的 `mode` 默认值仍是 `report`，本规则不改代码"——工具代码在本批笔外 |
| 8 | 🟡 | New | Boundary "only the parts this batch changed" 以 diff 口径描述空间轴；design §8.4 "这一区由声明给出，不由 diff 算"、单位条 "被点名的小节整节在域内" |
| 9 | 🔵 | New | 批档 §2 P1 "补一句收紧到变更区，判据仍由派发清单给。" 只记新增句，未记本轮补进旧句的子句——记录面滞后 |
计数：🔴 0 · 🟡 1 · 🔵 1（本轮新增；#8 为 advisery，非 must-fix）
VERDICT: pass

## §4 用户批准（主 agent）

用户于 2026-11-18 在评审 #10（pass，token 已签发）之后指令：

> 开工

该指令即批准：设计经评审通过，用户批准进入实施。

批准范围 = §2 条目——四档提示词的判域收窄与正向边界。收口前那两处设计档修正（`DOC-DISCIPLINE.md` D21 段、`DOC-CHECK.md` §9 收口时点行）由用户 2026-11-18 18:02 / 18:04 两条追加指令授权：

> 21 是写作纪律（「写的时候这段是不是一堵墙」），它要求运行 report；卧槽，怎么会要求运行 report！去掉去掉！

> 你都检查一下，要求运行 report 的地方都要清掉！

## §5 实施记录（eng-coder）
**状态行**：实施完成



### 交付摘要

五个落点、三档提示词；两本设计档由设计席落盘，本席一字未改。

| 落点 | 档 | 内容 |
|---|---|---|
| P1 | `thincoder-core/prompts/advisor-design.md` Boundary | 靶面 = 本批变更区；清单外不判、不算发现 |
| P2 | 同档准则 6 | 只问清单内有无可简化处；不对范围本身发言 |
| P3 | 同档 Important | 只读派发点名的段；未点名的档不判、不算发现（用户裁定 B 改口径） |
| P4 | `thincoder-core/prompts/discipline-engineering.md` D21 | 批内跑 `gate`、批外跑 `report`；长度由工具判、不手量 |
| P5 | `thincoder-core/prompts/knowledge/tool-doc-check.md` 的 `mode` 段 | 批内交付判定只走 `gate`；默认值不改，代价写明 |

### 决策披露

| # | 事项 | 理由 |
|---|---|---|
| 1 | **偏离 §2 P3 逐字**：`a document the list does not name is not read for findings` ⇒ `a document the dispatch does not name is not judged and is no finding` | 用户裁定 B：需求 `docs/core/requirements/ADVISOR-CONVERGENCE.md` 的 F36 逐字「读不受限，文件与代码照读，挡的只是「对段的发现」」；同档 Boundary 仍有 `every file stays readable`；判据 7 ∥ 12 需读清单外的档 |
| 2 | 同批把 `the dispatch list` 统一成 `the dispatch`（P1 ∥ P2 ∥ P3 及两处回指句） | 用户裁定第 2 点：删掉 `list` 这个名词即可，不另写定义；一个名字只指一件东西 |
| 3 | Boundary 旧句尾补 `, and inside those documents only the parts this batch changed` | 评审第 1 条（🔴）：旧句把整份范围档当靶面，与新句并列就是两版靶面并存 |
| 4 | 本轮在仓库根建过一档 `tmp-doc-check-probe.md`，跑完即删、索引已清 | 取失败侧读数：同一把尺在失败侧跑出 REFUSED，盘上零留存 |
| 5 | `§2` 的 P4 ∥ P5 宽窄不一致未改 | 用户裁定：照 §2 交付，不再报 |

### 验收对照

| # | 状态 | 读数 |
|---|---|---|
| A1 | ✅ | Boundary 三句：限本批变更区 + 清单外不判 |
| A2 | ✅ | 准则 6 只问清单内可简化处，明写不对范围本身发言 |
| A3 | ✅ | Important 首条要求读点名的段，未点名的档不判 |
| A4 | ✅ | D21 批内 `gate`、批外 `report`，「不手量」保留 |
| A5 | ✅ | `mode` 段写明批内交付判定只走 `gate` |
| A6 | ✅（非本席笔） | 两本设计档由设计席落盘，设计评审轮 2 已 pass |
| A7–A10 | ✅（非本席笔） | 同上；本席只读核，未改一字 |

### 审计与评审轮次

- 内部勘察审计（explore）：1 轮，clean——A1–A5 逐条对上 §2 派定原文，旧句已下盘，无清单外落地。
- advisor 代码评审轮 1：changes-required（🔴 1 · 🟡 4 · 🔵 2）。
- 修正轮 1：闭合 🔴（Boundary 两版靶面并存），其余逐条给处置。
- advisor 代码评审轮 2：pass（只验修正声明）。
- 用户裁定 B → 修正轮 2：改 P3 口径 + 统一 `dispatch` 术语。此后未再跑评审轮：改动为用户逐字给定，已回读 + 机检核过。
- 终态：`clean`。

### 验证

- `doc_check` `mode:"gate"`，判三档提示词 → `DOC-CHECK GATE: PASS`（修正轮 2 后复跑）。
- 失败侧读数：临时档同一把尺跑 `gate` → `DOC-CHECK GATE: REFUSED`，次行 `tmp-doc-check-probe.md 第 1 段 401 字，超过 300`；该档已删。
- 无代码档，故无单测档；本批不设可跑用例（§2 已定）。

### 集成增量

零条，与 §2 同：本改动不改变任何既有用例所断言的业务可观察结果。

### 落地核对

`docs/core/design/DOC-DISCIPLINE.md` §1「D21 文字太长，标准挂在工具面」的「取判定跑诊断面」段逐字：「**取判定跑诊断面**：`mode` = `report`，它判整份档。`gate` 面只判本批变更区；没有绑定批档时它印一行裸 `PASS`、一档也没判——拿它当写作标准等于没量。」——本批把批内判定改指 `gate` 后，这段对批内不再成立。该档不属本席笔，未改。

### 线索（交主 agent 立行）

- `thincoder-core/agent-tools/doc-check.mjs` 的 `mode` 参数说明仍只写 `"report" (default)`，无批内规则；工具面本批不动。
- `docs/core/design/DOC-CHECK.md` §9 收口时点行仍写「`doc_check` 的两种 mode」，与 §6.4「调用面只有一个：`gate`」并存。

## §6 验证与收口（父代理）

### 收口前待修两处（设计席笔域）

**一、`docs/core/design/DOC-DISCIPLINE.md` §1 的 D21 段落被本批落地推翻。**

它写「取判定跑诊断面，`mode` = `report`……拿它当写作标准等于没量」。本批把批内判定改指 `gate` 后，这句对批内不成立。

改成：批内交付判定跑 `mode = "gate"`，判本批变更区；`report` 是诊断面，归批外，问的是「这份档现在有什么问题」，没有「本笔」可言。

**二、`docs/core/design/DOC-CHECK.md` §9 的收口时点行与同档 §6.4 矛盾。**

§6.4 写「有在途批档时，`doc_check` 的调用面只有一个：`gate`」；§9 收口时点行却列「`doc_check` 的两种 mode」。收口时点发生在状态行翻成已收口之前，那时仍有在途批档，两节给出两个答案。

按 §6.4 统一：§9 那行改成只跑 `gate`。

### 本轮不做

- 不动 `thincoder-core/agent-tools/doc-check.mjs` 的 `mode` 参数说明——代码档，另开台账。

### 收口前两处的落地核验（设计席 #15）

- **一、`docs/core/design/DOC-DISCIPLINE.md` 的 D21 段**：整段删除，全文 `report` 零命中。

  用户又追了一条「你都检查一下，要求运行 report 的地方都要清掉」，故扫描扩到全仓：

  - `docs/core/standards/` 零命中
  - `docs/core/requirements/` 只剩 F13 与 AC-20，两条都是**禁止**用 report
  - `thincoder-core/prompts/persona-engineering.md` 24 处全是「交付报告」，与 mode 无关
  - `knowledge/tool-doc-check.md` 的 `mode`: `report` (default) 是参数事实，第 19 行是禁止条

- **二、同档第 121 行**：改为「管的是「写的时候这段是不是一堵墙」，判据见同节」——不再替 D21 规定跑哪个 mode。
- **三、`docs/core/design/DOC-CHECK.md` §9 收口时点行**：现为 `doc_check(mode:"gate")`，与 §6.4 一致。

`doc_check(mode:"gate", docs=[DOC-DISCIPLINE.md, DOC-CHECK.md])` → `DOC-CHECK GATE: PASS`。

### 本批新债 1 条 + #2547

- **#2547** `thincoder-core/agent-tools/doc-check.mjs` 的 `mode` 参数说明仍只写 `report` 是 default，缺批内规则。代码档，不在本批笔域。

### 单测档

本批不建（纯提示词与设计档措辞改动，无代码档）。`docs/batches/2026-11-18-review-scope-bound.test.mjs` 不存在，无删除项。

### 台账结算

#2538 在途 → 待核销 → 已核销。

### 用户可见结果

批内判定只跑 `gate`（判本批改的行），`report` 退回批外诊断面；评审席只在派发点名的段里找发现，清单外的档不判；写作纪律不再被要求跑 `report`。
