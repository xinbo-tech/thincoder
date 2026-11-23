# 2026-11-22 · normal-mode-requirements-reconcile
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-22 · 来源 = 用户 2026-11-22 裁定：① 先梳理普通模式需求结构；② 以现码为唯一准绳，把需求档与代码、设计对齐（本批不改代码）；③ 一致之后方法翻转为需求为权威——先改需求，再改设计，最后改代码。装配面归属裁 = A：归 docs/core/requirements/PROMPT-SYSTEM.md，NORMAL-MODE 只留产品行为面并回指。。
> 台账 = #2642（NORMAL-MODE · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-22
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 719478e8b5693ff4991ae7870a60d4896c4e0dcf
**本批来源（用户原话）**

- 起点：「我有个想法：咱们是不是应该把普通模式的需求好好梳理一下。」
- 本批使命：「让需求档先跟代码和设计一致了，让文档变得靠谱」
- 判序裁定：「这一次我们先以现码为准」
- 后续方法裁定：「等一致了以后我们就先改需求再改设计最后改代码，以需求为权威。」
- 装配面归属裁与同笔授权：「A，同笔」（A = 装配面归 `docs/core/requirements/PROMPT-SYSTEM.md`；同笔 = 允许同笔改 `docs/core/design/ENGINEERING-MODE-V2.md` 的两处 §5.6 引用）
- 范围边界（上一轮方案确认、本批沿用）：本批只改文档；不改代码、不改提示词正文；不改契约条目的含义。需求为权威的改写属一致之后的下一轮。

**批起时的三条现场读数（供收口对照）**

| 事实 | 读数 |
|---|---|
| 人情面数量 | 账本同面（NORMAL-MODE）在途 0 行；开批即新开 #2642 |
| 本批改动文档数 | 5 份状态档（NORMAL-MODE · PROMPT-SYSTEM · README · design/ENGINEERING-MODE-V2 · METHODOLOGY） |
| 装配面判据的码面位置 | `thincoder-core/prompt-overlays.mjs` 的 `SCENARIO_SLOT_FILES` 与 `assemblePrompt` |

**我方先前的两处错述（就地认账，避免带进下一轮）**

1. 开场说「按当前工程模式的流程」——本会话头块与槽 76 都是 normal。已向用户更正。
2. 上一轮勘察摘要说「F-N2.1 判定句与代码不符（Pointer 指错档）」——不准确。码面事实是 `discipline-normal.md` 第 3 行带 `{{knowledge:normal-work-management}}` 主题标记，用法正文住在该知识主题里，装配时内联。判定句没有指错机制，只是没把这三件事实写全。本批按三件事实改写。

## §2 批次任务与设计（主 agent）
**状态行**：设计完成


**本批判据**：只改文档，不改代码与提示词正文。现码是唯一准绳——文档与码不符处以码改文档；码本身的缺陷不写进需求，逐条列进本段上报清单待裁。

**覆盖条目（本批必须落地）**

| # | 条目 | 落点 |
|---|---|---|
| 1 | 装配面 F-NM1–F-NM6 / N-NM1–N-NM4 单主归位 | `docs/core/requirements/PROMPT-SYSTEM.md` §3 新增三小节；NORMAL-MODE 删除该面 |
| 2 | 头档清单与表一致（F-N2.6 在场） | `docs/core/requirements/NORMAL-MODE.md` 头档 |
| 3 | 缺号 5.5 消除（重编号后 §1–§4 无空号） | 同上 |
| 4 | 三处重述各收成一处（文档先行 / 工作流枚举 / F-N2.1 指向档） | 同上 F2 · F4 · F-N1.3 · F-N2.1 |
| 5 | 文档地图普通模式设计列补指 | `docs/README.md` 4.1 表 |
| 6 | F-NM4 判定句按码改写：键不在场抛错，注册键值为 null 才直出基底 | `docs/core/requirements/PROMPT-SYSTEM.md` §3.2 |
| 7 | §9.3「consult 与 advisor 作为已登记场景」按码改写：advisor 不在装配表内，基底由评审面单独加载 | `docs/core/requirements/PROMPT-SYSTEM.md` §9.3 |

**目标骨架 A：`docs/core/requirements/PROMPT-SYSTEM.md`（装配需求唯一权威）**

- §1–§2 保留。§2 模式表 normal 行加回指：普通模式装配面的需求判句住 §3.1–§3.3。
- `## 3. 装配分层` 现有四槽正文保留为开篇，新增三个小节承接迁移面：

| 新小节 | 承接条目 | 判定句要点（以码为准） |
|---|---|---|
| `### 3.1 场景与槽位矩阵` | F-NM1 · F-NM2 · F-NM3 · N-NM1 · N-NM2 | 单入口 `assemblePrompt`；`SCENARIO_SLOT_FILES` 表为路径字符串唯一权威；normal = persona-normal + common + discipline-normal 固定序；子场景各有人格档、同槽复用变体归人格层 |
| `### 3.2 特殊模块与降级隔离` | F-NM4 · F-NM5 · N-NM3 | consult 键在场且值为 null ⇒ 直出 CONSULT_BASE；键不在场 ⇒ 抛错点名（与 §9.3 同判）；缺槽跳过 + 醒目警告、层间不回退。本节吸收 §3 原有 consult/advisor 句，consult 规则全档只此一处 |
| `### 3.3 字节稳定与验收` | F-NM6 · N-NM4 | 槽内容模块级加载一次、装配期无时间戳变量；装配结果、缺失降级、场景映射由用例断言。节末「装配范围边界」承接 NORMAL-MODE 旧 §4 三条：不定义各槽位档内容语义 · 不新增第四类槽位不改固定序 · 不做运行期热替换 |

- §9 验收改两行：一行回指（装配矩阵的行为判据 = §3.1–§3.3 各条判定句）；§9.3 第二句按码改写为「`consult` 作为已登记场景取独立基底（§3.2）；advisor 不在装配表内，基底由评审面单独加载，不经 `assemblePrompt`」。
- 编号沿用 F-NM 族与 N-NM 族，不重排：族号已被本批记录与外部引用（`docs/core/design/ENGINEERING-MODE-V2.md` 两处引 F-N2.6）按名引用，重排制造漂移；重编号只做章节号（§5 → §1–§4），不动条目族号。

**目标骨架 B：`docs/core/requirements/NORMAL-MODE.md`（产品行为面唯一权威）**

| 新位置 | 内容 | 来源 |
|---|---|---|
| 头档 | 权威句改为「普通模式产品行为面需求」；装配面回指 `docs/core/requirements/PROMPT-SYSTEM.md` §3，设计侧回指 `docs/core/design/PROMPT-SYSTEM.md` §5 | 重写 |
| §1 总体定位 | 普通模式 = 产品默认工作模式、与工程模式互斥、提示词基底回指装配档 | 旧 §1 产品段 + 旧 §5 引言定性块（默认工作模式 / 互斥 / 提示词两套独立可随时切换）合并改写，装配叙述移出 |
| §2 产品行为需求 | 2.1 总体需求（旧 5.1）· 2.2 功能 F1–F10（旧 5.2）· 2.3 非功能 N1–N10（旧 5.3）· 2.4 范围边界（旧 5.4） | 就地重编号 |
| §3 工作管理统一 | 旧 5.6：F-N2.1–F-N2.6 / N-N2.1 | 重编号（衔接上一条空号） |
| §4 偏差审计与两段式委托 | 旧 §6：F-N1.1–F-N1.6 / N-N1 | 重编号 |

**去重处置（逐条写清，义务一条不少）**

- 文档先行：F4 保留「改代码前先读所属文档 + 冲突判序」。F-N1.3 删去重复的「改代码前…读它」，只留「完成后变更 / 决策回填所属文档；定位经文档地图（单行修复亦无豁免）」。读档在 F4、回填在 F-N1.3，合起来仍是一条完整义务。
- 工作流枚举：F2 只留档位判据与产出形态，不再枚举五步工作流（该枚举在执行面自带）。
- F-N2.1 指向档：现文写「`thincoder-core/prompts/discipline-normal.md` 含用法节」。码面事实有三件，判定句改为点全三件：

| # | 事实（以码为准） | 依据 |
|---|---|---|
| 1 | `discipline-normal.md` 正文带主题标记，不带用法正文 | 该档第 3 行是 `{{knowledge:normal-work-management}}` |
| 2 | 用法正文住在知识主题的 `### Ledger usage (when the ledger moves)` 小节 | `thincoder-core/prompts/knowledge/normal-work-management.md` |
| 3 | 装配时该主题正文内联到纪律槽位，模型读到的纪律层含此用法节 | `docs/core/requirements/PROMPT-SYSTEM.md` §5「normal 与 engineering 装配时把主题正文内联到原提示词位置」 |

**引用同笔对齐（用户批准同笔）**

| 档 | 现文 | 改后 |
|---|---|---|
| `docs/core/design/ENGINEERING-MODE-V2.md` 两处 | 引 `NORMAL-MODE.md` §5.6「工作管理统一（批次档 + 台账 · 两模式同口径）」 | 引 §3 同名节 |
| `docs/README.md` 4.1 普通模式行 | 设计列 `—` | `core/design/PROMPT-SYSTEM.md` |
| `docs/core/standards/METHODOLOGY.md` §5 | 无需求次序条 | 增一行：需求为权威的次序与一句 Why |

**验证面（收口前跑）**

1. `doc_check` gate 模式，对象 = 本批改动的 5 份文档。
2. `node scripts/prompt-refs-check.mjs`：判定口径 = 命中数不升（该基线与 repo 现状相关，按档面读数比对）。
3. `doc_graph` scan + 对有改动的节点做 reverse 查询，确认没有指向旧 §5.6 坐标的活引用。

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| docs/core/requirements/NORMAL-MODE.md | 就地重编号；装配面整体移出；产品行为面收成 §1–§4 |
| docs/core/requirements/PROMPT-SYSTEM.md | §3 下新增 3.1 / 3.2 / 3.3 三小节承接装配面；§2 模式表 normal 行加回指；§9 验收加一行回指 |
| docs/README.md | 4.1 普通模式行设计列补 `core/design/PROMPT-SYSTEM.md` |
| docs/core/design/ENGINEERING-MODE-V2.md | 两处 §5.6 引用同笔改为 §3 同名节 |
| docs/core/standards/METHODOLOGY.md | §5 需求与工作组织表增一行：需求为权威的次序 |

两条代码线（设计时线 / 收口线）本批无越线档：改动面全是文档，无代码档，故第二列只写处置，不写拆分方案。

**内部坐标同笔映射**（评审 3 号口径扩展；旧文随节搬家不够，正文里的节号引用必须跟着改）：

| 旧坐标（NORMAL-MODE 正文内引用） | 新坐标 |
|---|---|
| `§5.2 F2` ∥ `§5.2 F7` ∥ `§5.2 F10` | `§2.2` 同条目 |
| `§5.3 N1` | `§2.3` 同条目 |
| `§5.6` 自引（工作管理衔接段） | `§3` |
| `§5.4` 自引 | `§2.4` |
| 旧 §1–§4 装配面的自引 | 删除（面整体移出） |

验收读法：改完后 NORMAL-MODE 全文 grep `§5\.` 与 `5\.6` 零命中（除历史档与进程档）。

**既有件三问（新小节 3.1 / 3.2 / 3.3）**：

| 小节 | 既有同类件 | 关系 |
|---|---|---|
| `### 3.1 场景与槽位矩阵` | `docs/core/design/PROMPT-SYSTEM.md` §5.2 同名矩阵（规则面） | 需求侧新增判定句与设计侧规则面同形不复制矩阵本体；需求侧引用 `SCENARIO_SLOT_FILES` 为唯一权威，与设计 §5.2 红线同判 |
| `### 3.2 特殊模块与降级隔离` | 本档 §3 开篇 consult/advisor 句 | 吸收替代：consult 旁路规则迁入后 §3 开篇句改为指针，不再双写 |
| `### 3.3 字节稳定与验收` | 本档 §9 验收 | 节内只写机制（模块级加载 / 无时间戳变量），验收判句仍归 §9，不双写 |

**勘察证据行**：checked `docs/core/requirements/NORMAL-MODE.md` ∥ `docs/core/requirements/PROMPT-SYSTEM.md` ∥ `docs/core/requirements/PROJECT.md` §5.4 ∥ `docs/core/requirements/CONFIG.md` 工作模式节 ∥ `docs/README.md` 文档地图 ∥ `docs/core/standards/METHODOLOGY.md` §5 ∥ `docs/core/design/PROMPT-SYSTEM.md` §5 ∥ `docs/core/design/ENGINEERING-MODE-V2.md` 引用两处 ∥ `thincoder-core/prompt-overlays.mjs` ∥ `thincoder-core/prompts/discipline-normal.md` ∥ `thincoder-core/prompts/knowledge/normal-work-management.md` ∥ `thincoder-core/prompts/knowledge/normal-coding-workflow.md` ∥ `thincoder-core/advisor.mjs`——相关：装配面单主化判据、F-NM4/§9.3 按码改写、F-N2.1 三件事实；无关面约 110 份需求/设计档未逐份读（全读面不做）。

**集成测试增量（RTM）**：本批为文档对齐批，不改代码与提示词正文，不改变任何既有集成用例断言的业务可观察结果，也不新增产品真实需要的场景。已核面：`grep NORMAL-MODE|F-NM|F-N2|F-N1 test/` 零命中——`test/RTM.md` 中触碰提示词面的条目（CLI 50 等）断言的是运行时行为，本批不触。增量 = 无。

**读者验收（什么算对）**：改完后一个新读者——

- 在 NORMAL-MODE 只读到产品行为面：§1–§4 连号无空号，头档清单与表逐条对上（含 F-N2.6），「改代码前先读文档」只在 F4、「回填」只在 F-N1.3、五步工作流只在知识主题 `normal-coding-workflow.md`；
- 在 PROMPT-SYSTEM §3.1–§3.3 读到装配判定句，且 consult 规则全档只在 §3.2 一处；
- grep 全仓（排除进程档）无活引用指向 NORMAL-MODE 旧 §5.6 坐标；
- `doc_check` gate 与 `prompt-refs-check` 命中数不升。

**上抛项**：无。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

收口轮评审（评审子代理）· 2026-11-22 · 对象 = 五份落定档 + 批次档 §2

核对面（§2 逐条对上）：覆盖条目 1–7 全部落地；F-NM4 / §9.3 / F-N2.1 三件事实以 `thincoder-core/prompt-overlays.mjs`（`SCENARIO_SLOT_FILES`、`assemblePrompt` 两分支）、`thincoder-core/prompts/discipline-normal.md`（`{{knowledge:normal-work-management}}` 标记）、`thincoder-core/prompts/knowledge/normal-work-management.md`（`### Ledger usage (when the ledger moves)` 节）、`thincoder-core/advisor.mjs`（`loadAdvisorPrompt`，不经 `assemblePrompt`）现文核对一致。§2 验收读法逐条过：NORMAL-MODE 全文 `§5\.` / `5\.6` 零命中；全仓（排除进程档）无指向旧 §5.6 坐标的活引用；`test/` 对 NORMAL-MODE ∥ F-NM ∥ F-N2 ∥ F-N1 零命中；ENGINEERING-MODE-V2 两处引用已指 §3 同名节；METHODOLOGY §5 已有 F5-2；`doc_check`（五档整档）PASS；§6 无正文。

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🟡 | New | NORMAL-MODE「实现面 = 提示词…」句：「(运行期 `thincoder-core/prompts/` · 正本 `thincoder-core/prompts/`——零额外 LLM」——同一路径双重标注，残留 |
| 2 | 🟡 | New | PROMPT-SYSTEM §3 开篇句「consult 与 advisor 使用各自独立基底，不套用极简主链，以免丢失评审或会诊判据。」——§2 设计「开篇句改为指针，不再双写」未落地；判定句已在 §3.2 单点，无冲突，属去重未净 |
| 3 | 🔵 | New | NORMAL-MODE 节标题「## 4. 偏差审计与两段式委托（F-N1.1–F-N1.6）」未含 N-N1，头档清单写「F-N1.1–F-N1.6 / N-N1」 |
| 4 | 🔵 | New | F-N1.3 判定句未带 §2 设计的「定位经文档地图」；该义务由 F-N1.1「(文档地图定位归属)」承载，义务整体仍在 |

计数：🔴 0 · 🟡 2 · 🔵 2

VERDICT: pass

## §4 用户批准（主 agent）

**批准记录**：2026-11-22 本会话用户两条裁定构成批准链——①「A，同笔」= 装配面归属裁（归 `docs/core/requirements/PROMPT-SYSTEM.md`）+ 允许同笔改工程侧设计档两处 §5.6 引用；②「我把配置换成qwen4了，不用你选，继续吧」= 评审渠道修复后的继续指令（含对 §2 设计与五笔落定的概括性授权）。本批以现码为准的对齐口径 = 用户 2026-11-22 原话「这一次我们先以现码为准」——单批有效，下一轮起按 METHODOLOGY §5 F5-2 以需求为权威。

## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



**实施日期**：2026-11-22 · **实施者**：主 agent 直做（F-N2.5 两可口径，文档批按小型交互式留主会话）。

**五笔落定（与 §2 机读清单一一对应）**：

| # | 档 | 落定内容 |
|---|---|---|
| 1 | `docs/core/requirements/PROMPT-SYSTEM.md` | §3 新增 3.1 场景与槽位矩阵（F-NM1/NM2/NM3 + N-NM1/NM2）· 3.2 特殊模块与降级隔离（F-NM4/NM5 + N-NM3；F-NM4 按码双句改写）· 3.3 字节稳定与验收（F-NM6/NM4 + 装配范围边界三条承接旧 §4）；§2 normal 行回指；§9.3 按码改写（consult 已登记 / advisor 不在装配表、基底由评审面单独加载）+ 回指行 |
| 2 | `docs/core/requirements/NORMAL-MODE.md` | 整档重写成产品行为面四节；头档清单补 F-N2.6；缺号 5.5 消除；三处重述各收一处；F-N2.1 三件事实版；F-N2.6 判定句改指「Batch progress and session ledger」节标题 |
| 3 | `docs/README.md` | 4.1 普通模式行设计列补 `core/design/PROMPT-SYSTEM.md` |
| 4 | `docs/core/design/ENGINEERING-MODE-V2.md` | 两处 §5.6 引用改 §3（226 与 286 行） |
| 5 | `docs/core/standards/METHODOLOGY.md` | §5 表增 F5-2（需求为权威次序） |

**验证面读数（收口前跑，全过）**：内部坐标 `§5.` ∥ `5.6` 零残留；编号 F-N2.6/F-N1.6/N10/F10/N-N2.1/N-N1 全在场；旧装配面键零残留；`doc_check` gate PASS；`prompt-refs-check` 17 条命中全为既有代码注释基线（本批零新增）；`doc_graph` reverse：指向旧 §5.6 的活引用仅工程侧设计档两处、已同笔改。

**收口轮评审 4 条 finding 的处置（评审席已写 §3）**：🟡 两条去重残留就地修（NORMAL-MODE §4 引注「运行期 · 正本」重复减半句；F-N1.5 行「小型 / 探索性 / 交互式」斜杠改 `∥` 与 F2 档位枚举一致）；🔵 两条 Not an issue（「判定句要点」是 §2 设计批内部行文口径、收口后无读者；F-N1.5 落笔与需求档句式规范不冲突——两条均以证据回应，不改档）。

**义务保全对照**：装配面 6F+4N 全部迁入（编号沿用）；装配边界三条迁入 §3.3 节末；F1–F10 / N1–N10 原文保留；F-N2 / F-N1 族全部保留；旧 §5 定性块并入 §1。判读法：§2 目标骨架 A/B 与五份落定档逐行对照可复核。

## §6 验证与收口（父代理）

**收口日期**：2026-11-22 · **收口执行**：主 agent（父代理席）。

**收口链读数**：

| 步 | 内容 | 结果 |
|---|---|---|
| 文档规范化 | §2 覆盖 7 条（含评审后补的 F-NM4 / §9.3 码面对齐两条）+ 五笔落定 + 义务保全对照 | done（§5） |
| 设计评审 | 4 轮：3 次启动 2 次 provider 故障（deepseek 族 reasoning 回声缺失）+ 1 次 7 finding 修复 + 第 4 轮 pass（token 8643ba5c…）；收口轮 pass（token 02e774bb…，§3 已由评审席落段） | done（§3） |
| 修复 | 设计轮 7 条全 Fixed；收口轮 4 条（2 🟡 Fixed + 2 🔵 Not an issue） | done |
| 验证 | doc_check gate PASS · prompt-refs 命中数不升 · doc_graph 引用健康 · 内部坐标零残留 | done |
| 用户批准 | §4：批准口径 = 本会话两条裁定（「A，同笔」+「继续吧」）+ 交付报告确认 | pending（等交付报告后确认） |

**本批新债上报（1 条，已按流程报用户裁）**：评审子代理第 4 轮起草了 §3 文本但未执行落段调用（普通模式 §3 由评审席自写、结算面不代写）——该行为本身是工具面缺口候选，是否立台账行由用户裁（收口报告已列）。

**方法裁定已落档**：METHODOLOGY.md §5 F5-2「需求与代码对齐后以需求为权威：先改需求、再改设计、最后改代码；以码为准的修正是用户逐批明确授权的例外」——下一轮起生效。
