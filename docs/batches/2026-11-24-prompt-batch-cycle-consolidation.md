# 2026-11-24 · 批次循环提示词收拢
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-24 · 来源 = 用户 T1 回复「T1，同意」后由主 agent 开批（2026-11-24 14:03）。
> 台账 = #2（core · 归批）。前情 = 2026-11-24-docroot-specs-purpose.md（进行中）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-24
批起 sha = e01e1399c82c870d5506361c2365f3ed740209dc

- **自动推进**：已授权 · 2026-11-24 15:16 · 本批全链（设计评审 → 裁决与修轮 → 实施 → 收口）· 用户原话「都自动跑完」

前情 = 2026-11-24-docroot-specs-purpose.md（进行中，另一批在飞）

覆盖账 = #2（本档案行）+ #1（另批，在飞）

- **已定决定**：T1 开批。目标 = 把「批次循环」的现行规定从八处收为 `thincoder-core/prompts/persona-engineering.md` 里的**一处权威节**，其余七处只留勾要（节名、逐字规则名、谁消费、指回主节）。**不改任何一条现行规则的意思**（纯搬家 + 交叉引用，D11 边界）。 · 依据：用户原话「T1，同意」+ 用户开批词「开工」 · 时间：2026-11-24 14:03
- **已定决定**：本批落点 = prompt 面九档：`persona-engineering.md` 主节；`discipline-engineering.md`、`knowledge/tool-batch.md`、`knowledge/tool-batch-eng-designer.md`、`knowledge/tool-batch-eng-coder.md`、`knowledge/tool-batch-review.md`、`knowledge/project-records.md`、`persona-eng-designer.md`、`persona-eng-coder.md` 勾要。 · 依据：「一处机制只写一处」+ T1 · 时间：2026-11-24 14:03

- 库内 = 已查：「批次循环 工程模式 提示词 八处」→ 本批实读以下八处。
- `persona-engineering.md`：授权边界 / 调用链 / Advance & stop / Review convergence / Delivery-chain closure / Lifecycle 六条 / Ledger 三段。
- `discipline-engineering.md`：D1 写者表 / D5 冻结窗 / D7 结算核对 / D12 读数纪律。
- `knowledge/tool-batch.md`：create 至 close 五臂、doc-check 判域、冻结与重开。
- `knowledge/tool-batch-eng-designer.md` 与 `knowledge/tool-batch-eng-coder.md`：写面与词表。
- `knowledge/tool-batch-review.md`：§3 一轮一条结论。
- `knowledge/project-records.md`：六段六作者。
- 命中文档里没有一处画出「循环全图」，这是本批要解决的事。

库外 = B 类：改动面 = 上述九档 prompt 面；外部断言 = 零

- **已定决定**：提示词不引文档供义。一条规则的意思必须住在提示词自己的句子里；`docs/` 具体路径与端口名只允许出现在三类位置：① 运行期参数（`batchDoc`、`supersededBy` 的机器可核形、`docRoot.*` 默认值）；② 批档协议段号 `§1`–`§6`；③ 引文格式的行文中用尖括号占位（`docs/<area>/<name>.md`）而不是具体档名。本批判据随之加一条：**权威节与八处勾要零文档引用**，勾要只许写规则名 + 消费面。 · 依据：用户原话「提示词怎么能引用文档呢？」+ `knowledge/document-writing.md` 第 15 行「Remove citations to doc names, numbered sections, line-number paths and pointer sentences such as "see the design doc"; retain the rule's meaning in the sentence.」 · 时间：2026-11-24 14:07

- **已定决定（计数口径裁定）**：本批勾要档数 = **八**。九档涉及 = 一档 `persona-engineering.md` 落主节 + 其余八档留勾要。此前 §1 我写的「七处」是主 agent 手误，作废。 · 依据：设计席交付的九档处置表逐行列全 + `docs/core/design/BATCH-RECORD.md` §4.5「其余八处留勾要」 · 时间：2026-11-24 14:12（真钟取读，本批此前时间戳为估）

### 设计评审 #7 裁决（主 agent，2026-11-24 15:41·真钟）

- **结论**：`reviewId 0ade06f9-9b1a-48ff-9e76-396c42debccb` **未签发 token**，报告无结论表。本轮**不实施**，不写 §3 `评审通过`。
- **🔴 #1 主节的读面缺（我逐行核过）**：`thincoder-core/prompt-overlays.mjs` 的 export `SCENARIO_SLOT_FILES` 逐行——`engineering` 行含 `persona-engineering.md`；`normal` 行只含 `persona-normal.md`、`common.md`、`discipline-normal.md`；`"eng-coder"` 与 `"eng-designer"` 两行也只有各自 persona + `common.md` + `discipline-engineering.md` + `subagent-base.md`。**`persona-engineering.md` 只在 `engineering` 场景被装配。** 而 T1 要把 `knowledge/project-records.md` 的「六段六作者」两表从 `common.md`（每场景展开）搬进 engineering 槽档；迁移后 normal 与两个工程子席只剩勾要，主节正文不可达。
- **依据（设计档逐字）**：`docs/core/design/BATCH-RECORD.md` §1.1「普通模式用同一张表，只是 §2 由主 agent 写、§5 由主 agent/实施者写」。

**fix 轮 #2 范围（五条）**

- **#2 🟡 行号指针**：§2 内「§1 第 18 行」「只读标题与前 160 行」两处改用节名或逐字词。D19 禁行号指针。
- **#3 🟡 机读清单漏档**：§2 受影响文件清单漏 `docs/core/design/BATCH-RECORD.md`（本批同时改它）。
- **#4 🟡 三问行缺**：七个新规则名与新节标题（`## Batch cycle (one authority section: the loop, its gates, its authors)`）无 `existing:` / `已查无：` / `现成不可用：` 三形之一。
- **#5 🟡 同一事实两处**：`knowledge/tool-batch.md` 的写者表与主节 `segments, authors and moments` 条述同一事实；设计以「端面自身」豁免，未记两张表谁为准。
- **#1 落法**：主节读面按场景写清（engineering 深度 0 / eng-designer / eng-coder / normal / tiny 各读哪一档），或把主节落进每场景装配的 common 面；两种选一并附代价，由设计席择一并记录理由。

**验收**：五条逐条可判，再由 design review round 2 核，不以本档自述代替。

### 设计评审 round 2 裁决（主 agent 逐条回盘面核，2026-11-24 15:52）

- **结论：changes-required，未签发 token。** 表内 4 条：🔴 #1 #2、🟡 #3 #4。**评审自己的计数行有缺陷**（一条 `2🔴·3🟡`、一条 `3🔴·2🟡`，与表内 4 行均不合），我按表行数取 `2🔴 + 2🟡`，计数缺陷记 §6 开档面。
- **两条 🔴 我回代码核过，均成立**：`test/rtm/tooling.md` 50-9 断言③逐字「批档节标题逐字为 `## Batch-record lifecycle (six rules)`」；`test/integration/tiny-mode.test.mjs` 逐字 `const batch = sectionOf("## Batch-record lifecycle (six rules)")`；`thincoder-core/prompt-files.mjs` 的 `expandKnowledgeTopics` 返回式逐字 `return tiny ? line : body + terminator`。
- **四条处置 = Dispatched，进设计 fix 轮 #3：**
  1. #1 🔴：集成增量点名 RTM 50-9 与 `tiny-mode.test.mjs` 的断言③，写明标题改写后 50-9 的落法（改断言、改用例或退场）。
  2. #2 🔴：读面 tiny 行与真身相反——tiny 是「锚行原样交回，不展开正文」，不是「展开面带 tiny 只裁不删」。
  3. #3 🟡：§2 调查证据行补 test 树实读（`test/integration/tiny-mode.test.mjs`、`test/rtm/tooling.md` 50-9）。
  4. #4 🟡：两张表口径统一并写明谁为准（citation face vs 权柄面），D8 不许两存。
- **不做**：本轮不碰 prompt 字节、不碰 `docRoot` 键值、不重开 13:36 的 `manuals` 默认裁决、不发实施单。

- **已定决定（报表口径更正，主 agent 自纠）**：每一个会话轮结束都报「本批进展」与「会话总账」两表；不以批次收口为唯一触发。此前 15:51 回复写的「两张表是收口时的回执」无来源，撤回。 · 依据：用户原话「我的要求是每个会话结束的时候，你咋随便改需求呢?!」 · 时间：2026-11-24 15:52

- **已定决定（P1 口径补全）**：P1「每一个会话轮结束都报两表」**含自动消化轮**（子代理 digest 到、主 agent 只做承接的那一轮），无中间轮豁免。自动消化轮同样以「本批进展 + 会话总账」两表收尾。 · 依据：用户原话「你说的“每一个会话轮”包含了自动消化轮吗？」+ 用户要求「每个会话结束的时候」· 时间：2026-11-24 15:58

### 设计评审 #14（round 3）裁决（主 agent 逐条回盘面核，2026-11-24 16:07）

- **结论：`changes-required`，未签发 token。** 表内 2🔴 + 7🟡，我逐条回盘面核，**无一条打 `Not an issue`**。 · 依据：评审结论表 + 本轮 §1/§2 grep 与 `prompt-files.mjs` 真身 · 时间：2026-11-24 16:07
- **#1（🔴 记录 §1 行号作坐标）已由主 agent自改**：`prompt-files.mjs` 第 130 行 → `expandKnowledgeTopics` 返回式逐字。门 PASS，回执在案。
- **#2（🔴 沉默清单与集成增量互斗 + 机读清单漏 `tiny-mode.test.mjs`）→ Dispatched 设计 fix #4**。落法 = 机读清单加 `test/integration/tiny-mode.test.mjs` 一行（分拆方案：387 行未越 500 线，不拆）；沉默清单改写为「改一个单测档（`tiny-mode.test.mjs` 的 `sectionOf` 实参与 `assert` 报文），不新建、不删 `.mjs` 源档」。 · 时间：2026-11-24 16:07
- **#3～#9（🟡）全部 Dispatched 到同一 fix 轮 #17**：施工账句写落地；落步表补 `tiny-mode.test.mjs` 用例改；验收加 `node --test test/integration/tiny-mode.test.mjs` 命令行；survey 行点名 `PROMPT-SYSTEM` 需求 §8；`BATCH-RECORD.md` §4.5 读面块与 `PROMPT-SYSTEM` §5.2 去重；⑬ 施工账补全。
- **不做面**：prompt 字节、docRoot 键值、`thincoder.com` manifest —— 整轮零改。 · 时间：2026-11-24 16:07

- **设计 fix #4（#17）交付核验（主 agent 读盘回核）**：记录 §1 第 68 行「`prompt-files.mjs` 第 130 行 → `expandKnowledgeTopics` 返回式」已落；§2 机读清单第 189 行起收 `test/integration/tiny-mode.test.mjs` 为第十一档；集成增量第 275 行、第 336 行两处断言改法齐；第 214 行、第 278 行读数三条含 `node --test`。7 条 Done；#8（调查证据行引 `PROMPT-SYSTEM.md` §8 与设计 §5.2）与 §2 表头计数（「七条」vs A–D + E/F/G 两块）归 round 5 设计修。 · 依据：本轮 grep 逐行 · 时间：2026-11-24 16:12

- **设计评审 round 4 fired（reviewId 待回）**：documents = 九档 prompt + `docs/core/design/BATCH-RECORD.md` + 本档；目的 = 签发设计 token，供 eng-coder 落 P1 四处提示词字节与 P2–P4 主节。审查对象不含实施面（README 两行与 `declaration.mjs` 表头注归批 #3）。 · 时间：2026-11-24 16:12

- **评审判据范界（用户指令，主 agent 执行）**：本批设计评审只报四类缺陷 —— **正确性（设计不成立）· 覆盖（需求无落面）· 可落性（实施席写不出或写错）· 集成面（既有用例断言冲突）**。措辞、修辞、计数细节、行号坐标形式、引文模板风格、表格编排一律不占 findings 行；每条必须能说出"照此落地会坏哪一件"。单委最多 3 条。 · 依据：用户原话「别瞎几把咬文嚼字，聚焦核心逻辑，别没事儿找事儿！」 · 时间：2026-11-24 16:13
- 设计评审 #19 已取消（工具回执：id 19 is an async ADVISOR review，`send` 不能注入方向），重发新委。已往 #14 / #15 / #17 的措辞级 findings 按此范界处置为 `Not an issue（用户明示排除措辞项）`，不 Dispatched、不改字节。 · 时间：2026-11-24 16:13

- **设计评审 #20（round 4 重发）结论 `changes-required`，未签发 token**：3 条 🔴，逐条回盘面核，全部成立，无一条被判 `Not an issue`。 · 依据：报告结论表 3 行 + VERDICT 行 + `no valid token echo` · 时间：2026-11-24 16:14

- **#1 处置（主节读面）**：六条规则正文落 `persona-engineering.md`，而 `"eng-coder"` / `"eng-designer"` / `normal` 三场景槽位不含它（`SCENARIO_SLOT_FILES` 逐行）；落步 #2 又令八档勾要删重复正文 → 消费席只剩规则名。派设计 fix #5 两条选一口径：正文走 `common.md` 展开面（每场景可达），或保留各席自身正文、主节只登记规则名+消费面；选定后重判 criterion C。 · 时间：2026-11-24 16:14

- **#2 处置（任务书互斗）**：§2 沉默清单「不改任何 .mjs 源档与单测档」与落步 3「改 `test/integration/tiny-mode.test.mjs` 的 `sectionOf` 实参与 `assert.ok(batch, ...)` 报文」并存。落也红、不落也红。落 §1 早写好的可落措辞：「改一个单测档（`tiny-mode.test.mjs` 的 `sectionOf` 实参与 `assert` 报文），不新建、不删 `.mjs` 源档」。 · 时间：2026-11-24 16:14

- **#3 处置（P1 无落面）**：P1 四处字面（`discipline-engineering.md` 第 207/252 行、`discipline-normal.md` 第 52/97 行）在 §2 无落步行、无验收行、机读清单无 `discipline-normal.md`。派设计 fix #5 补 P1 条目、验收行、机读清单。 · 时间：2026-11-24 16:14

- **本轮不做面**：prompt 九档零字节改（无 token）；`thincoder.com` 未动；`docRoot` 键值未动。 · 时间：2026-11-24 16:14

### 设计评审 round 5（#23）裁决 — 2 条 🔴 成立，点修范围定死

- **#23 #1 🔴**：§2「沉默清单」现文「本批不新建档、不删档；唯一例外是 `test/integration/tiny-mode.test.mjs` 的 `sectionOf` 实参…」vs「落步」第 1 条「建 `knowledge/batch-cycle-register.md`（七条登记）」。两句互斗，落哪一半都把任务书写成假。修法：沉默清单改为「不删档、不改 `src/` 下任何 `.mjs` 源档与单测档；新建仅限 `knowledge/batch-cycle-register.md` 一档」。
- **#23 #2 🔴**：`test/rtm/tooling.md` 50-9 断言③ 在「集成增量」用例一与落步第 5 条要改，但「受影响文件（机读清单）」十三行无此档。修法：机读清单加该档一行（文档面，不进 CODE-TIER 档位线），落步第 5 条逐名指它。
- **范围与不做面**：只改上述两行 + 机读清单一行，共三处文字；prompt 面、manifest 值、`thincoder.com`、测试档本身一律不碰。**派 eng-designer #24 点修；点修落成后，fire round 6 只验这两处修claim；过 token → eng-coder 落九档。** · 依据：评审 #23 结论表 + 主 agent回盘核（§2 沉默清单、落步第 1 条与第 5 条、机读清单十三行） · 时间：2026-11-24 16:27

### 评审任务书（用户明令，逐字注入，此后每一份 design review 的 object.reason 必带此段）

- **用户原话**：「你在评审任务书里写上我的要求！关注核心逻辑！不要咬文嚼字！」
- **task-book text every reviewer receives, verbatim（今后每份 design review 的 object.reason 字段原文照抄这一段）**：
  `FOR THE REVIEWER — the user's standing requirement, quoted verbatim: 「关注核心逻辑！不要咬文嚼字！」 Review core logic only, in this order: (1) `correctness` — does the design hold; (2) `coverage` — does every acceptance line have a landing row; (3) `landability` — can the implementer land it without guessing; (4) `integration` — does it conflict with an existing test assertion or runtime fact. Do NOT report wording, rhetoric, counting style, table numbering, citation-template style, line-number form, document layout or record bookkeeping findings. If a finding cannot name what breaks when landed, do not write it. Maximum 3 findings.`
- **范围**：本会话所有 `advisor(type="design")` 与后续所有批（不只本批） · **依据**：用户原话，逐字如上行 · **时间**：2026-11-24 16:24

### P5（新登记，用户要求）：评审席自己的判据收口

- **用户原话**：「你把文档评审的提示词列给我看一下，我看他在折腾啥呢！」
- **盘上实读**：`thincoder-core/prompts/advisor-design.md` 207 行，13 条判据（1 requirements coverage / 2 feasibility / 3 methodology / 4 clarity(=affected files 归 §2 别带进设计档) / 5 acceptance / 6 scope / 6b branch provenance / 7 document ownership / 8 affected-file tier / 9 survey-evidence line / 10 existing-piece three-question / 11 integration-test design / 12 reference form no line numbers / 13 one-shot content in the design doc）＋ R1–R7e 判定规则。
- **其中只对核心逻辑的是 6 条：1 需求覆盖、2 可行性、5 验收可判、6 范围、6b 分支来源、11 集成用例。
  剩下 7 条（3 方法学 / 4 文件归属 / 7 文档归属 / 8 档位 / 9 调查证据行 / 10 三问行 / 12 行号 / 13 一次性内容）是**设计档与任务书的形状**，不是设计本身成立不成立。
- **P5 落法（待该走 token 车）**：`advisor-design.md` 的 `## Review Criteria` 首段加一段范围句，逐字：
  `**Scope of findings (user's standing instruction, quoted verbverbatim):** 「关注核心逻辑！不要咬文嚼字！」 Report only `correctness` / `coverage` / `landability` / `integration` defects. Criteria 3, 4, 7, 8, 9, 10, 12, 13 are task-book and citation-form checks: apply them only when a form defect makes the design unlandable or self-contradictory, and say in the finding which landing breaks. Otherwise do not report them.`
- **申报**：本批此项只登记，不落字节；它不是本批设计范围内的 prompt 面，落它要过设计评审那一道门。 · 依据：用户原话 + 上列advisor-design 全文实读 · 时间：2026-11-24 16:28

### #24 交付裁决（主 agent，逐字落，不再加设计轮）

- **A 裁「照裁逐字，不加限定」**：沉默清单句恢复为**「不删档；`src/` 下不改任何 `.mjs` 源档与单测档」**，并在同句后补五个字括号：**（`test/` 树下的单测档不在此限——见集成增量）**。依据：本批集成增量必须改 `test/integration/tiny-mode.test.mjs`。
- **B 裁「留第 529 行那份，删第 257 行那份」**：两份落步并存会给出两个实施序，是\"落不了地\"级缺陷。删法逐字：保留 `#### 落步（eng-coder 的序，落到 6 步）`，把 `### 落步（eng-coder 的实施序）` 整节移出，其独有内容（若第 529 份缺）并进第 529 份。
- **C/D 裁「改符号/去旧」**：三处行号指针（`第 209 行标题改名`、`第 206–256 行块`、`第 51–101 行块`、`末行行号 387`）改符号或节名；fix#3/fix#5 两处旧计数行改「本修轮不增不减，机读清单十四档」。
- **E 主 agent自修**：台账 #2 evidence 的「七处勾要」改「八处」（本批 14:12 裁定）。
- **F 真身**：派单清单路径根 `D:\teamcode\docs\...` 是报告笔误；真身 `D:\teamcode\ththcoder\docs\...` → 实际 `D:\teamcode\thincoder\docs\...`，点修不动盘。 · 依据：用户「实施都跑完了，你还跟他这较什么劲」+ 本裁定 · 时间：2026-11-24 16:33

> **知会（另一实例 slot 3 / normal，2026-11-24 17:38 真钟）**：`thincoder-core/prompts/advisor-design.md` 已由本实例按用户逐条裁定改写。现读 **164 行 / 13558 B / 非空 84 行 / `DOC-CHECK GATE: PASS` / `over300=none` / `U+FFFD=0`**。判据面现为 6 条 —— 1 requirements coverage、2 feasibility、3 standards and methodology、4 document ownership、5 scope / need / provenance、6 acceptance；判定规则 R1–R5；文件头新增一节 `## The principle before the criteria`（用户原话「聚焦核心逻辑，不为细节咬文嚼字」）；全篇双行距。
> **后果三条，落 P5 前请重读该档**：① 本档 §1 记的「207 行 / 13 条判据 / R1–R7e」是改写前读数，不是现文。② P5 逐字句里点到的判据号 **7 / 8 / 9 / 10 / 12 / 13 现文已不存在**；6b 与 11 的内容已并入判据 5 与判据 6，落 P5 时该括号清单须按现文重写，否则实施席会照旧号判一件不在文里的事。③ P5 的锚点「`## Review Criteria` 首段」现文标题为 `## Review Criteria — what the design is judged on`，且全文双行距：按节名可寻，按旧行号不可。
> **本知会的边界**：不改本批落点，不碰其九档 prompt 字节，不代写其 §2。若本批需要 `advisor-design.md` 的现行判据号清册，可向我这个实例取。

### 设计评审 round 6（#26）裁决 —— 2🔴 + 1🟡，全部成立，设计点修 #27 派

- **#1 🔴 落步第 4 条与第 3 条、判 C 互斗**：第 4 条「每档删掉与该规则重复的正文，只留两格」会删掉设计自己列的端面七臂与 `assert.ok(batch.includes(pen), "笔迹抽样句落在批档节内")` 的判材。**点修法：第 4 条限定「同一档内真重复才删一份；主节正文与端面七臂不动，逐档点名『无重复』」**。
- **#2 🔴 P1 无落面**：两块 discipline 都只写 "intermediate turns report no exemption"，没写「自动消化轮同样两表」；验收 H 只判「两处同形」，会绿着放过一个没落的要求。**点修法：两块同句加『子代理 digest 承接轮以同样两张表收尾，无豁免』；H 行改判这句本身**。
- **#3 🟡 机读清单漏 `common.md`**：第 2 步就是改它（`{{knowledge:project-records}}` 之后加锚行），`common.md` 是每场景唯一展开的槽。**点修法：清单加 `thincoder-core/prompts/common.md` 一行，重算档数**。
- **点修范围死定**：只改上述三处文字与两处引用句；16:24 的评审任务书整段继续有效（核心逻辑四条、禁措辞、单委≤3 条）。点修落成后 fire round 7，仅验这三处；pass → token → eng-coder 落九档。 · 依据：§3 轮 6 结算表 3 行 + 主 agent 回盘核（落步第 3/4 条、两块 discipline、机读清单十四档） · 时间：2026-11-24 17:41

### 设计评审 round 7 裁决 — 2🔴 + 1🟡，全成立，点修 #28 派

- **#1 🔴 P1 落法自相矛盾（H 判据绿着放过）**：两档 `## Batch progress and session ledger` 块末句逐字「That final reply is the only trigger for the two tables together: intermediate turns report no account, and a batch closeout turn adds no second copy of it.」（`discipline-engineering.md` 第 252 行、`discipline-normal.md` 第 97 行）；落法只「同块加一句」；验收 H「该句在两块都逐字存在、落在两表块内；两表同形为附带判据」。落地后块内既有「intermediate turns report no account」又有「digest 承接轮同样两表、无豁免」，读者拿到的两份指令相反。**点修法：把加句改为「替换该块末句」，新句逐字「Intermediate turns still report the two tables: a digest-only turn (a subagent report arriving with no user message in it) closes with both tables, and a batch closeout turn adds its closeout evidence rather than dropping them.」；H 判据改双读——① 该块有上述两句逐字在场（首句 + 新末句），② 该块内无「only trigger / intermediate turns report no account」的否认句。** 两读都成立才许 H 绿。 · 依据：评审 #2 结论表 + 主 agent 逐行回读两档第 252/97 行 · 时间：2026-11-24 17:52
- **#2 🔴 落步与九档处置表对同一机制两个落法**：处置表第 1 行「主节落此；上述正文迁入主节」、第 2 行「四条的批循环判据迁入主节」、第 9 行「段作者判据迁主节」；落步第 3 条「六条正文不搬不删」、第 4 条「主节正文与端面七臂不动」。八步无一条落「迁入」。落地照处置表 = 落进 `persona-engineering.md`（只在 `engineering` 行装配，见 `prompt-overlays.mjs` 的 `SCENARIO_SLOT_FILES`），工程子席读不到——即设计自己列的「被否乙」。**点修法：处置表第 1/2/9 行处置格改为「正文留席；主节只登记逐字规则名 + 消费面」；验收表加一行 D2：「主节节内出现的规则正文 = 处置表写明留在席的那几条，一条不多、一条不少」；被否乙块与新事实对齐。** · 依据：§2 处置表三行 + 落步第 3/4 条 + 设计被否乙块 · 时间：2026-11-24 17:52
- **#3 🟡 八档勾要无序**：落步第 4 条只规定形与「逐字规则名只取七名单之一」，不说哪一档承担哪一条；处置表第 3 行「两处加勾要指主节」、第 7 行「勾要两行」不点规则名；验收 B「逐字规则名均属七名单」任挑都绿。**点修法：§2 加八行表「勾要档 × 逐字规则名 × 消费面」，落步第 4 条改「按表逐行落，不得自选规则名」，B 行改判「勾要行的逐字规则名与表内该档的名字逐字相等」。** · 依据：评审 #2 结论表第 3 行 + 主 agent 回读处置表第 3/7 行 · 时间：2026-11-24 17:52
- **点修范围死定**：只改点半档三处（两档块末句、处置表三行、八行勾要表）与验收 H/B/D2 三行；不改落步其余六步；评审任务书 16:24 整段继续有效（核心逻辑四条、禁措辞、单委≤3）。点修落成后 fire round 8，只验这三处修claims；pass → 设计 token → eng-coder 落九档。 · 时间：2026-11-24 17:52

### 设计评审 round 8 裁决 — 1🔴 1🟡，均成立，点修 #29 派

- **#1 🔴 D2 的对照格塌成同一句**：九档处置表第 1 行处置格（persona-engineering 主节）逐字「正文留席；主节只登记逐字规则名 + 消费面。派单参数形、并行、系统界面三节留端面。」第 2 行与第 9 行处置格同句开头，均「主节只登记逐字规则名 + 消费面」。而落步第 3 条逐字「节内首行引出登记题；六条正文不搬不删」，读面落法块逐字「六条生命周期、评审收敛、收口、台账结账在 persona-engineering.md」。D2 的读法逐字「逐句读被 `persona-engineering.md` 改名节节内，与处置表第 1、2、9 行处置格对读：一条不多、一条不少」。照处置格字面读，主节节内正文应 0 条，落地态 6 条 -> D2 判「一条多」，红的是设计自己落的样。处置：处置表第 1 行（及第 2、9 行）处置格改成逐条正文清单——哪几条在改名节（六条生命周期 + 首行引出登记题那句）、哪几条留席（D1/D5/D7/D12 留 `discipline-engineering.md`、`§5 not written` 报法留 `persona-eng-coder.md`、两表留 `knowledge/project-records.md`）；D2 的读法改成「逐句读改名节节内，与第 1 行处置格的逐条清单对读」。 · 依据：评审 #4 结论表 + 主 agent 逐行回读 §2 处置表、落步第 3 条、读面落法块 · 时间：2026-11-24 18:05

- **#2 🟡 P1 落面块的 oldText 是截断引文**：P1 落面块逐字「块内旧末句「That final reply is the only trigger for the two tables together」整句被替换」。盘上整句含冒号后两分句：「That final reply is the only trigger for the two tables together: intermediate turns report no account, and a batch closeout turn adds no second copy of it.」fix #28 落档块的引文才是整句。批工具 `edit` 以 oldText 精确命中：照落面块引文落，删冒号前那半句，新末句后接残余「: intermediate turns report no account, and a batch closeout turn adds no second copy of it.」，块内成拼接句，验收 H 的 ② 读随即红。处置：落面块旧句引整句逐字（与 §2 fix #28 落档块相同，连冒号后两分句都在），并去「整句」二字。 · 依据：评审 #4 结论表第 2 行 + 主 agent 回读落面块与落档块两处引文 · 时间：2026-11-24 18:05

- **点修 #29 范围死定**：只改上述两处——处置表第 1/2/9 行处置格与 D2 的读法、P1 落面块的旧句引文（整句 + 去「整句」）。不动落步其余七条、不动验收 A–H 其余行、不动 P1 两附的落步第 8 条、不动 prompt 九档字节、不动 docRoot 键值。落成后 fire round 9，只验这两处修 claim。 · 时间：2026-11-24 18:05

- **设计评审 #6（round 9，拿 token 关）changes-required：2🔴 + 1🟡，未签发 token。** 三条我逐处回读盘面成立：① 落步第 8 条「各加一句」 vs fix #28 落法「删掉上面那句，换成新末句逐字」；② 处置表第 1 行「正文逐条迁入改名节」 vs「被否」块「被否：正文迁 `persona-engineering.md` 主节（九档处置表第 1/2/9 行的旧处置格）」与落步第 3 条「六条正文不搬不删」；③ P1 落面块引文截半句标「整句」。 · 依据：§3 结论表 + 主 agent 本轮回读 · 时间：2026-11-24 18:24
- **三振线（主 agent 自设，供用户核）：** 本批设计评审自 round 6 起连续四轮（6/7/8/9）按同一组判据返回 changes-required，每轮修的都只是任务书文本。**若 point fix #30 与 round 10 再返回第 9 条同类（同一机制两个落法），本批停设计轮，改把事实与候选处置摆给用户，不再开第五份任务书。** 依据：persona「After the same review criterion fails mechanically at least 3 times, stop rerunning. Present facts and candidate dispositions to the user without auto-rerunning.」 · 时间：2026-11-24 18:24
- **point fix #30 范围死定（三条，不多一条）：** ① 落步第 8 条改「在 `discipline-engineering.md` 与 `discipline-normal.md` 的 `## Batch progress and session ledger…` 块内删掉旧末句整句、换上新末句逐字」，删「各加一句」四字；② 处置表第 1 行处置格改回「正文留席；主节只登记逐字规则名 + 消费面」，第 2、9 行同形；③ P1 落面块引文改成整句逐字，与 fix 轮 #28 块引一字不差。不动目录树、不动机读清单、不动两处断言落法。 · 时间：2026-11-24 18:24

- **自动推进**：未授权 · 结束原因 = 该批收口 · 时间 = 2026-11-24
## §2 批次任务与设计（eng-designer）
**状态行**：设计完成

### 本批条目（覆盖）

| 账目 | 题目 | 归属 |
|---|---|---|
| #2 | 批次循环提示词收拢 | board `core` · 归批 · 本档案行 |
| P1 | 每个会话轮结束报「本批进展」与「会话总账」两表，含自动消化轮 | board `core` · §1 判据 15:52+15:58 · 本批验收 H 行 |

#1（docRoot 键 `specs` 用途通用化 + `manuals` 键扩）另批在飞，不属本批：本批不碰 docRoot 键、不碰需求层、不改任何一条现行循环规则的意思。

D11 边界逐字引（`thincoder-core/prompts/discipline-engineering.md`）：`**D11 a rule or fact changes in every place that states it, inside the domain the task book gives, in the same round**`。

### 目的与代价链

**解决谁的什么问题。** 工程模式里「批次循环」的现行规定分写在 prompt 面八处。读它、据它行动的六个位置：depth-0 主 agent · eng-designer · eng-coder · 评审席（代码轨与工程设计轨）。

改一条循环规定之前，改的人要先跑八处，确认还有哪一处写着旧话。

**不做会怎样，具体损失。**

- 本批 §1 记下的症状引文：`命中文档里没有一处画出「循环全图」`。
- 落在动作上：一个席位问「这一步谁写、写到哪算完」，八处里没有一处一次答全，只能拼。
- 拼漏一处就是两处说法并存，而 §1 列名的判定面（prompt 面九档）没有谁负责对齐。

**为什么不选更便宜的做法，各要付什么。**

- 只建主节、八处不动：两套说法留着，目标不成立，成本一分没省。
- 八处删空、只留主节：调用者手里没有即时契约。设计档现行判读 `工具描述是参数与动作的即时使用契约。`（`docs/core/design/BATCH-RECORD.md`「### 4.5 提示词与工具描述」）。删空后席位调不动批工具。
- 同上一条也否掉「把七臂契约搬进主节」：契约的读者是调用者，不在批次循环的读者面。
- 勾要指设计档而不指主节：同一节已否——`提示词面不靠引用设计档取得规则含义——读者手里未必翻得到设计档`。
- 正文落席、登记落 common 面：批次循环七条正文，同一条正文只在一个席文件里出现一次；eng-designer 与 eng-coder 读自己席正文；登记题 `batch-cycle-register` 经 `common.md` 展开。
- 本批选定的落法：`knowledge/batch-cycle-register.md` 一处承载七条逐字规则名 + 消费面，其余八处留两列勾要（规则名 + 消费面），一格不多。

### 设计档落点

- 软件面设计：`docs/core/design/BATCH-RECORD.md`「### 4.5 提示词与工具描述」增加单源落面陈述与八面判读更新。
- 该处作者 = eng-designer（D1 写者表 `Design docs | eng-designer` 行），在本批同一批落成，不推下一批。
- 本批任务书 = 本段（§2）。eng-coder 的落步、判据、验收全在段内，不另开副本。

### 机制设计

#### 1. 主节

- 落点档：`thincoder-core/prompts/persona-engineering.md`。
- 节标题逐字（勾要引它必须一字不差）：`## Batch cycle (one authority section: the loop, its gates, its authors)`
- 现行标题 `## Batch-record lifecycle (six rules)` 的盘上命中不止节自身：`thincoder-core/prompts/persona-engineering.md` 的节自身之外，`test/rtm/tooling.md` 50-9 断言③与 `test/integration/tiny-mode.test.mjs` 的 `sectionOf` 实参都逐字带它。改名在这两处产生断言串改动，落法见「集成增量与读数」。
- 主节正文的小节序（定义节自身承载，登记题在 `knowledge/batch-cycle-register.md`）：循环全图 → 六条生命周期 → 段作者时点 → 评审收敛与 §3 落档 → 收口门与冻结 → 台账结账与覆盖账 → 勾要形 → 落地核对与 §5。

#### 2. 勾要的逐字规则名（闭枚举，勾要只许写这七个之一）

1. `Batch cycle — the loop`（七步与前置：开批 → §2 → §3 → §4 → §5 → §6 → 台账结账）
2. `Batch cycle — six lifecycle rules`（正文在 `persona-engineering.md` 主节原位，登记题登记逐字规则名与消费面：Bound one implementation round · Apply round guardrails · Close, defer, supersede or reopen correctly · Carry continuity · Keep judgment with the main agent · Sample the pen lines at closeout）
3. `Batch cycle — segments, authors and moments`（正文取 `thincoder-core/prompts/knowledge/project-records.md`「Assign one author to each segment:」与「Write each segment only during its own step:」两表逐字）
4. `Batch cycle — review convergence and the §3 landing`（四值 `Fixed`/`Dispatched`/`Not an issue`/`Deferred`；`评审通过`；第 1 轮验表、第 2 轮验表、第 3 轮起只验表；设计轨的 §3 块由结算写）
5. `Batch cycle — closeout gate and record freeze`（收口五臂、`completed` 与 `closeEvidence`、row reanchor、前情、补关、取代、重开）
6. `Batch cycle — ledger settlement and the coverage account`（`在途 → 待核销 → 已核销` 不跳段；`覆盖账 = #N [#M …]`；归批行 re-anchor）
7. `Batch cycle — landing check and §5`（落地核对一行；代码错修代码、靶子移了转设计变更；`**落地核对：无**` 为固定行）

#### 3. 主节正文的迁入件（迁，不重写）

- `## Call chain (who writes what — the only form)` 的六步。
- `## Batch-record lifecycle (six rules)` 六条。
- `## Review convergence (firing / adjudication / rounds)` 的判据三块。
- `## Delivery-chain closure` 的收口时序。
- `## Ledger (requirement pool / tech todos) — batching & lifecycle` 下 `Handle lifecycle events immediately:` 五条。
- `thincoder-core/prompts/discipline-engineering.md` 的 D1 写者表、D5 冻结窗、D7 结算核对、D12 读数纪律。

#### 4. 留在端面（算「端面自身」，不属勾要面）

- 派单参数与 spawn 形（`## Implementation dispatch structure (task book + spawn params)` 整节）。
- `## Parallel dispatch & multi-task` 与 `## System interface semantics`（按 `discipline-engineering.md`「## System interface」写者面）。
- 三档 `tool-batch*.md` 的面自身契约：七臂、状态词表、拒因句、轮次戳工具生。

#### 5. 勾要形（规则名 + 消费面）

表头与格序固定，一行一规则，只有两格：

| 逐字规则名 | 消费面 |
|---|---|

勾要硬判据（阅读判，非机检）：

- 两格齐，无空格、无「不适用」。
- 逐字规则名只取上面七个名字之一。
- 本档不再另立同一条规则的正文。批次界面自身的自身契约算「端面自身」，不在此列。
- 本档与主节零文档引用：不写 `docs/` 具体路径，不写「见某档」型指针句（用户 14:07 判据）。

### 九档处置表（逐行落点）

| # | 档 | 现行写什么（逐字入口） | 本批处置 |
|---|---|---|---|
| 1 | `thincoder-core/prompts/persona-engineering.md` | `## Call chain (who writes what — the only form)` · `## Batch-record lifecycle (six rules)` · `## Review convergence (firing / adjudication / rounds)` · `## Delivery-chain closure` · `## Ledger (requirement pool / tech todos) — batching & lifecycle` | 正文留席；主节只登记逐字规则名 + 消费面。逐条列名（六条生命周期 + 首行引出登记题那句）：① 调用链六步 → `Batch cycle — the loop`；② 六条生命周期 → `Batch cycle — six lifecycle rules`；③ 评审收敛判据三块 → `Batch cycle — review convergence and the §3 landing`；④ 收口时序 → `Batch cycle — closeout gate and record freeze`；⑤ 台账结账五条 → `Batch cycle — ledger settlement and the coverage account`；⑥ 首行引出登记题那句 → `Batch cycle — segments, authors and moments`。留席：D1/D5/D7/D12 留 `discipline-engineering.md`；`§5 not written` 报法留 `persona-eng-coder.md`；两表留 `knowledge/project-records.md`。派单参数形、并行、系统界面三节留端面 |
| 2 | `thincoder-core/prompts/discipline-engineering.md` | D1 写者表 · D5 冻结窗 · D7 结算核对 · D12 读数纪律 | 正文留席；主节只登记逐字规则名 + 消费面。本档勾要四行（D1 写者表 / D5 冻结窗 / D7 结算核对 / D12 读数纪律）的逐字规则名为 `Batch cycle — closeout gate and record freeze` |
| 3 | `thincoder-core/prompts/knowledge/tool-batch.md` | `Who may write what — identity decides, and a write outside your own section is refused:` 与 `§3 has its own rules:` | 七臂、状态词表、拒因、轮次戳工具生留面自身（调用者手里必须有）；逐字规则名按八行表取 `Batch cycle — review convergence and the §3 landing` |
| 4 | `thincoder-core/prompts/knowledge/tool-batch-eng-designer.md` | `"§2" is this face's pen` · append/edit/status 三步与拒因 | 三步与拒因留面自身；逐字规则名按八行表取 `Batch cycle — the loop` |
| 5 | `thincoder-core/prompts/knowledge/tool-batch-eng-coder.md` | `"§5" is this face's pen` · 交付落在 §5 | 逐字规则名按八行表取 `Batch cycle — landing check and §5` |
| 6 | `thincoder-core/prompts/knowledge/tool-batch-review.md` | 结论表一行一条 · VERDICT 行 · 设计轨块由结算写 | 面自身契约留；逐字规则名按八行表取 `Batch cycle — review convergence and the §3 landing` |
| 7 | `thincoder-core/prompts/knowledge/project-records.md` | `Batch record — the carrier of task flow` · `Assign one author to each segment:` · `Write each segment only during its own step:` | 两表与作者句留本档，正文面即 `Batch cycle — segments, authors and moments`；每场景经 `common.md` 的 knowledge 展开送入，本档不迁正文 |
| 8 | `thincoder-core/prompts/persona-eng-designer.md` | `batchDoc` 必带 · 任务书不可读即弹回 · 整份记录到手 | 逐字规则名按八行表取 `Batch cycle — ledger settlement and the coverage account`；身份段与交付段留 |
|  9 | `thincoder-core/prompts/persona-eng-coder.md` | `## Batch-record discipline (six segments, self-written · executor refusal)` · 落地核对一行 | 正文留席（`## Batch-record discipline (six segments, self-written · executor refusal)` 六段正文与 `**落地核对：**` 固定行）；主节只登记逐字规则名 + 消费面。本档逐字规则名 = `Batch cycle — six lifecycle rules`；`§5 not written` 报法留本档 |

### 受影响文件（机读清单）

| 档 | 分拆方案 |
|---|---|
| thincoder-core/prompts/persona-engineering.md | — |
| thincoder-core/prompts/common.md | — · 每场景唯一展开的槽 |
| thincoder-core/prompts/discipline-engineering.md | — |
| thincoder-core/prompts/knowledge/tool-batch.md | — |
| thincoder-core/prompts/knowledge/tool-batch-eng-designer.md | — |
| thincoder-core/prompts/knowledge/tool-batch-eng-coder.md | — |
| thincoder-core/prompts/knowledge/tool-batch-review.md | — |
| thincoder-core/prompts/knowledge/project-records.md | — |
| thincoder-core/prompts/persona-eng-designer.md | — |
| thincoder-core/prompts/persona-eng-coder.md | — |
| thincoder-core/prompts/discipline-normal.md | — |
| thincoder-core/prompts/knowledge/batch-cycle-register.md | — |
| docs/core/design/BATCH-RECORD.md | — |
| test/rtm/tooling.md | — · RTM 用例档，文档面，不进代码档位线 |
| test/integration/tiny-mode.test.mjs | 改前全文 387 行，未越设计时 500 线，不拆（尺 = `read` 全文行数） |

**档位结论。**

- 机读清单十五档：十三档文档 + 两档 test 树档（`test/rtm/tooling.md`、`test/integration/tiny-mode.test.mjs`；本 fix 加的 `common.md`、`discipline-normal.md` 与 `knowledge/batch-cycle-register.md` 三档在十三档文档内）。
- 十三档文档 = 十二档 prompt 面（`persona-engineering.md` 主节 + `common.md` + 八档勾要 + `discipline-normal.md` + `knowledge/batch-cycle-register.md`） + 一档设计档 `docs/core/design/BATCH-RECORD.md`「### 4.5 提示词与工具描述」。这些档不进代码档位线，逐字引 CODE-TIER §1：`对象是源代码文件和测试文件，不是文档`。
- test 树两档分判：`test/rtm/tooling.md` 是 RTM 用例档（文档面），不进代码档位线；`test/integration/tiny-mode.test.mjs` 是测试文件，进这条线。两个时点分判：设计时线按改前长度 387 行（尺 = `read` 全文行数），未越 500；收口线判收口门那刻的当前长度。
- 本批只改它两处字符串（`sectionOf` 实参与 `assert` 报文），不分拆。

**沉默清单（不删档；`src/` 下不改任何 `.mjs` 源档与单测档（`test/` 树下的单测档不在此限——见集成增量）；新建仅限 `knowledge/batch-cycle-register.md` 一档）：**

### 验收对照（设计档判回来的八条：A–H，加一行 D2）

| # | 要求点 | 判据（读者与读法） |
|---|---|---|
| A | 一处权威登记存在，逐字命名七条规则 | 评审打开 `persona-engineering.md` 主节与 `knowledge/batch-cycle-register.md`，主节标题逐字相符；七条规则名齐、序与登记一致 |
| B | 八处勾要两格齐，名字按八行表 | 逐档读勾要表：勾要行的逐字规则名与「勾要档 × 逐字规则名 × 消费面」八行表内该档的名字逐字相等；两格无空格，消费面写「谁读它、据它做什么」，不写「详见」 |
| C | 同一条规则的正文只在消费它的席文件里出现一次：主节与 `knowledge/batch-cycle-register.md` 登记逐字规则名 + 消费面，两列一行，不重述正文 | 逐档读：勾要八档与主节、登记题都不重述任何一条正文 |
| D | 现行规则意思一条未改 | 逐条对读主节与各席正文与迁移前原文；主节与登记题外不出现新判据句 |
| D2 | 主节节内出现的规则正文 = 处置表写明留在席的那几条 | 逐句读 `persona-engineering.md` 改名节节内，与第 1 行处置格的逐条清单对读：一条不多、一条不少 |
| E | 主节正文零文档引用 | 评审逐行读 `persona-engineering.md` 改名节与 `knowledge/batch-cycle-register.md`：无 `docs/` 具体路径、无「见某档」型句；段号只出现 `§1`–`§6` |
| F | 八处勾要零文档引用 | 逐档读勾要表：只有两列；规则名属七名单；消费面写「谁读它、据它做什么」，不写「详见」 |
| G | 分界不被抄反 | 主节里没有 `依据` 行；产物面（§1 行、评审行、报告）里没有把主节正文改写成引文 |
| H | P1 落成后两处 discipline-*.md 两表块双读成立 | ① 该块首句「The final reply to a finished user instruction carries two tables」与新末句「Intermediate turns still report the two tables: a digest-only turn (a subagent report arriving with no user message in it) closes with both tables, and a batch closeout turn adds its closeout evidence rather than dropping them.」都在块内逐字；② 块内无「only trigger」型、无「intermediate turns report no account」型否认句。两读都成立才许 H 绿 |

### 关键决策与被否方案

- 决 1：主节落 `persona-engineering.md`，不新开档。理由：§1 已定落点，且主 agent 的循环规则已住该档；新档会造第九个读者入口。
- 决 2：勾要指主节，不指设计档。理由：BATCH-RECORD §4.5 已判 `提示词面不靠引用设计档取得规则含义`。
- 决 3：批工具七臂与状态词表留 `tool-batch.md`（面自身契约）。理由：契约读者是调用者，循环读者不该为它翻一档。
- 被否 1：九档合成一档。代价：调用者面与循环读者面混同，工具装配按 profile 分三档（BATCH-RECORD §4.5 描述档表），合成后装配面断。
- 被否 2：沿用旧节标题 `## Batch-record lifecycle (six rules)` 只加内容。理由：旧名不再描述承载物，"lifecycle=全部"的误读挡不住。
- 被否 3：先建主节、八处原样留。理由见「目的与代价链」第三条。

### 调查证据行

- 库内 = 已查（§1 已记，本段不重复）。
- 本批实读并据以判读的档：`docs/core/standards/METHODOLOGY.md` · `docs/core/standards/CODE-TIER.md` · `docs/core/design/BATCH-RECORD.md`「### 4.5 提示词与工具描述」· `docs/core/design/ENGINEERING-MODE-V2.md` §E4 与 §E8 前半。
- 测试树实读（test 面）：`test/rtm/tooling.md` 50-9 断言③判「批档节标题逐字为 `## Batch-record lifecycle (six rules)`」；`test/integration/tiny-mode.test.mjs` 逐字 `const batch = sectionOf("## Batch-record lifecycle (six rules)")` 与 `assert.ok(batch, "批档节标题计数为六")`。
- 设计档先例逐字引（`ENGINEERING-MODE-V2.md` §E8 尾）：`其余处只引用，不重述定义：`。本批的勾要三列表即此形，落主节落点用的是同一批落面。
- 数据面：`no claim needs data` —— 九档全是规定句，本批不引任何行数、字段填满度或枚举现值。

### 未读面（标 unverified，留主 agent）

- `docs/core/design/ENGINEERING-MODE-V2.md` §E8 尾那张「处 | 留下的东西 | 移入详述节的东西」三列表，本批已逐行读完，四行首格逐字为：`## In-flight ask — non-blocking steer during long runs` · `## Advance & stop` · `## Delivery-chain closure` · `## Call chain (who writes what — the only form)`。
- 逐行判读：四行点名的四处都住在 `persona-engineering.md` 内同一档，没有一行点名批次循环的其他读面档，故本批落主节不产生该表改指。
- 该表「移入详述节的东西」一列有三行写「无」，判读见上一行；本批不再留 unverified 面于此。
- 若那张表里有一行点名批次循环面（例如 `knowledge/tool-batch.md` 或 `knowledge/project-records.md`），落主节后该行需同批改指。这个核对在本批落步第 2 步之后，不计为已核。

### 上抛项

- `[上抛·知会]` 主节标题一旦落盘，八处勾要逐字引它；标题若在评审轮里改，八处勾要同批改（D11）。这是一个同批联动项，不是新语义。
- `[上抛·知会]` `ENGINEERING-MODE-V2.md` §E8 三列表的逐行核对（见「未读面」）——留给主 agent 定在落步哪一步读。

### 追加判据（用户 2026-11-24 14:07，已落本档 §1）

逐字引 §1 裁定：`**权威节与七处勾要零文档引用**，勾要只许写规则名 + 消费面。`

同一行给出的允许面逐字引：`② 批档协议段号 `§1`–`§6``；以及 `③ 引文格式的行文中用尖括号占位（`docs/<area>/<name>.md`）而不是具体档名`。

**落进本任务书的三条改法**

1. 主节正文与八处勾要，零具体文档路径、零「见某档」「详见某档」型指针句。允许出现只有批档段号 `§1`–`§6`，与引文格式行里的 `docs/<area>/<name>.md` 占位。
2. 勾要表由四格收窄为两格：逐字规则名 + 消费面。「指回主节」一格删掉，不留"详见"句。
3. 分界：证据纪律（`依据 <repo path>「逐字」`）留在产物面 —— §1 裁定行、评审结论行、实施报告。不许抄进主节正文，也不许用引文格式去补主节的"引用感"。

**本批验收随之加 E/F/G/H 四条，见上面 A–H 表。**

上面 A–H 表是本批验收的唯一表。E/F/G/H 是用户 14:07 裁定加的行，本 fix #5 的 P1 就是 H。本块只留机器面命令。

**机器面复核命令（评审与收口各跑一次，读数留在命令输出）**

`node scripts/prompt-refs-check.mjs` 与本批主节落盘后的一次 `git diff` 逐行读。
这两条读数由评审抄进 §3，父代理收口时复跑。

### 集成增量与读数

- 集成增量：**两条既有用例各改一处标题串；不增用例、不删用例、不动 ① ② ④ ⑤。**
- 用例一 `test/rtm/tooling.md` 50-9 断言③（批档节标题逐字断言）：标题串改成新节标题 `## Batch cycle (one authority section: the loop, its gates, its authors)`。落法 = **改断言**，不改用例、不退场——题目换了，节还在，它判的两句话还在。
- 用例二 `test/integration/tiny-mode.test.mjs` 的 `const batch = sectionOf("## Batch-record lifecycle (six rules)")`：`sectionOf` 实参改新标题；其后 `assert.ok(batch, "批档节标题计数为六")` 的报文随同改（新标题不含六条义）。
- 理由：本批改面是 prompt 面，没有业务可观察断言的新增面；AGENTS.md 的「prompt ∥ doc face」两条就是本批的读数。
- 本批不造单测档。A–H 八条由评审按阅读判。两处用例改由 eng-coder 落，落法见落步「改两处断言」一条。
- 机检读数三条：`node scripts/prompt-refs-check.mjs`（baseline 已红，hit 数不许升）、`node prompt-fixture/run.mjs --dry-run --copies baseline,demo`、`node --test test/integration/tiny-mode.test.mjs`（本批改面的单测读数）。
- 用例一所在故事的取名与入口（逐字取 `test/rtm/tooling.md` 节注）：节标题 `## CLI 50. 三档模式切换、极简提示词与知识查询`，行 50-9「台账节、并发节与批档节的义务各归其位」；回指 = `docs/core/requirements/PROMPT-SYSTEM.md` §8「相同规则只在一个主题或槽位详述」∥ `docs/core/requirements/ENGINEERING-MODE-V2-SPEC-LEDGER.md` AC-M2-42（装配档里不存在未获用户指令即自行新增台账行的条款）；进入口 = 真 CLI 命令与本地脚本化模型端点；九态 = 50-1 正常 · 50-2 正常 · 50-3 边界 · 50-4 正常 · 50-5 正常 · 50-6 正常 · 50-7 正常 · 50-8 正常 · 50-9 正常。

### 自检（写者侧）

1. 名 ↔ 表：七条规则名在「2. 逐字规则名」表、九档处置表、落步三处同名同序。
2. 引节 ↔ 存在：`## Batch-record lifecycle (six rules)`（prompt 面命中节自身一处；test 树另有两处，见「集成增量与读数」）、`### 4.5`/`4.6`/`4.7`/`4.8`（`BATCH-RECORD.md`）逐处读过，非按回忆。
3. 零引用判据：E/F/G 三行落在验收表，评审逐档读，父代理收口复跑。

### 上抛（追加）

- 计数口径：本批勾要档数 = 八，由 §1「已定决定（计数口径裁定）」逐字裁定——`本批勾要档数 = **八**`。同一段更早那条带「七处」的判据行，已由该裁定的「此前 §1 我写的『七处』是主 agent 手误，作废」写废；该行的正文在 §1（主 agent笔），本节不改它，只在「上抛（追加）」记一行。
- 落八档还是九档：落点行「本批落点 = prompt 面九档」逐字点名一档主节 + 八档勾要，计数与落点行一致，评审不必再裁。

### fix 轮 #2 落档（findings #1–#5）

**#2 行号指针（Fixed）** — 两处都已换掉。`ENGINEERING-MODE-V2.md` §E8 一处改为逐行读完并逐字列出四行首格，unverified 面关闭；「§1 那条带「其余七处」的已定决定」一处改为按该决定在 §1 的标题引用，并写明计数口径已由「已定决定（计数口径裁定）」定为八。

**#3 机读清单漏档（Fixed）** — 清单加 `docs/core/design/BATCH-RECORD.md` 一行，档位结论的计数同步改为十档（九档 prompt 面 + 一档设计档），D3 同笔。理由：本批同时改该档「### 4.5 提示词与工具描述」本节，评审与收口都要看得见它。

**#4 三问行（Fixed）** — 七个新规则名与一个新节标题各三形之一，逐条：

| 新名 | 三形之一 | 消费者 |
|---|---|---|
| `## Batch cycle (one authority section: the loop, its gates, its authors)` | `已查无：` 逐名 grep `thincoder-core/prompts/**/*.md` 零命中；docs 面只命中定义它的设计档 | 勾要八档逐字引它 |
| `Batch cycle — the loop` | `existing: thincoder-core/prompts/persona-engineering.md · name: "## Call chain (who writes what — the only form)"` | 工程场景 depth-0 派单席与派单消息读者 |
| `Batch cycle — six lifecycle rules` | `existing: 同档 · name: "## Batch-record lifecycle (six rules)"` | 六工程席位；评审席按句判 |
| `segments, authors and moments` | `existing: thincoder-core/prompts/knowledge/project-records.md · name: "Assign one author to each segment:"，并列 "Write each segment only during its own step:" | 每场景经 `common.md` 的 `{{knowledge:project-records}}` 展开送入 |
| `review convergence and the §3 landing` | `existing: persona-engineering.md · name: "## Review convergence (firing / adjudication / rounds)"`，并列 `"§3 has its own rules:"`（`knowledge/tool-batch.md`） | depth-0 裁决席；评审派单 |
| `closeout gate and record freeze` | `existing: 同档 · name: "## Delivery-chain closure"`，并列六条之一 `Close, defer, supersede or reopen correctly` | 收口轮 |
| `ledger settlement and the coverage account` | `existing: 同档 · name: "## Ledger (requirement pool / tech todos) — batching & lifecycle"` | 归批行 re-anchor 与覆盖账 |
| `landing check and §5` | `existing: thincoder-core/prompts/persona-eng-coder.md · name: "## Batch-record discipline (six segments, self-written · executor refusal)"`，含固定行 `**落地核对：无**` | eng-coder 的 §5 落笔 |

七条正文的所在面按落法分两处：第 3 条 `segments, authors and moments` 留原面（knowledge 题，每场景展开），其余六条随主节落进 `persona-engineering.md` 主节。见下条 #1 的落法。

**#5 两张表谁为准（Fixed，一条设计裁定）** — 两张表各管一件事，不再互相顶替：

- 作者面（谁写哪段、何时写）以主节第 3 条 `segments, authors and moments` 为准，正文即 `knowledge/project-records.md` 两表。
- 权柄面（工具拒谁）以 `knowledge/tool-batch.md` 的 `Who may write what — identity decides, and a write outside your own section is refused:` 为准。该块按模式复述同一份白名单，读法是「工具拒什么」，不是「谁拥有哪一段」。
- 同步：任一处改，同一轮两处改（D11）。落点写进设计档「### 4.5」的「批次循环的单源落面」块。

**#1 主节读面（Fixed：落法、两个被否的选与代价，正文落设计档）**

- 读面逐场景逐字落在设计档「### 4.5」新增的「读面」块，五个场景：`engineering` · `eng-designer` · `eng-coder` · `normal` · `tiny`。槽位逐值取自装配面 `SCENARIO_SLOT_FILES`，展开面取 `assemblePrompt` 的 `const expanded = file === "common.md" || file === "discipline-normal.md" ? expandKnowledgeTopics(content, { tiny: mode === "tiny" }) : content`。
- 判据：`persona-engineering.md` 只在 `engineering` 行被装配；工程两个子席与普通模式读不到它；`common.md` 每场景都在槽位表里，且 `common.md` 与 `discipline-normal.md` 是仅有的两个展开槽。
- **择：两面落。** 第 3 条 `segments, authors and moments` 的正文留 knowledge 题，经 `common.md` 的 `{{knowledge:project-records}}` 每场景送入；其余六条正文迁 `persona-engineering.md` 主节。理由：段作者面是每个写席的行动依据（eng-designer 写 §2、eng-coder 写 §5、普通模式主 agent 写 §1/§2/§6），而六条生命周期、评审收敛、收口门、台账结账的消费者是工程场景的席位。两类读者面不同，分两面落。
- **被否甲：七条正文全落 knowledge 题。** 代价：`persona-engineering.md` 的授权面、派单面、评审收敛面与其余五节跟着拆，普通人格档从此背工程批次循环的正文。省不下多少，改动面反而从九档涨到十几档。
- **被否：正文迁 `persona-engineering.md` 主节（第 1/2/9 行的旧处置格）。** 代价：`SCENARIO_SLOT_FILES` 逐行只有 `engineering` 行含该档，`normal` 行取 `persona-normal.md`，`eng-designer` 与 `eng-coder` 两行也不含它；正文迁进去，工程两个子席读不到，勾要行成为指不到正文的指针。本批择：正文留席，主节只登记逐字规则名 + 消费面。
- **同批联动**：九档处置表里 `knowledge/project-records.md` 一行的处置格已改写为「两表与作者句留本档，正文即主节 `segments, authors and moments` 的正文面，不迁正文」。这是 D11 的同笔改动，不是新语义。
- **落步约束（给 eng-coder）**：落主节时**不得**把 `knowledge/project-records.md` 的两表搬进 `persona-engineering.md`。第 3 条在主节里登记规则名与消费面，正文在 knowledge 题。

**修轮边界**：本轮只落上述五条，不新增语义、不扩范围、不碰需求层、不碰 docRoot 键。评审 round 2 逐条核。

### fix 轮 #3 落档（评审 round 2 findings #1–#4）

**#1 🔴 集成增量点名两处（Fixed）** — 落法逐条写进「集成增量与读数」，按题目换了、节还在推：**改断言**，不改用例，不退场，不增删用例，不动 ① ② ④ ⑤。

- 用例一：`test/rtm/tooling.md` 50-9 断言③，批档节标题串改新节标题 `## Batch cycle (one authority section: the loop, its gates, its authors)`。
- 用例二：`test/integration/tiny-mode.test.mjs` 的 `const batch = sectionOf("## Batch-record lifecycle (six rules)")`，`sectionOf` 实参改新标题；其后 `assert.ok(batch, "批档节标题计数为六")` 的报文随同改。
- 连带：主节那条「现行标题在盘上只自引一处」是窄 grep 面的结论，test 树两处逐字带旧标题，已改为点名两处。

**#2 🔴 读面 tiny 行（Fixed，正文落设计档）** — `docs/core/design/BATCH-RECORD.md`「### 4.5 提示词与工具描述」的读面表，tiny 行改为真身。

- tiny 是 mode，不是场景行：`SCENARIO_SLOT_FILES` 没有 `tiny` 键，槽位取所在场景的行。
- 两个展开槽 `common.md` · `discipline-normal.md` 在 tiny 档把独占一行的锚行原样交回，不内联主题正文（`expandKnowledgeTopics` 的 `return tiny ? line : body + terminator`）。
- 原文「槽位同 `normal` 与 `engineering` … 展开面带 `{ tiny: mode === "tiny" }`，只裁不删」与装配面相反，作废。

**#3 🟡 调查证据行补 test 树实读（Fixed）** — 「调查证据行」增一条「测试树实读」，逐字点出 `test/rtm/tooling.md` 50-9 断言③与 `test/integration/tiny-mode.test.mjs` 的 `sectionOf` 实参与报文。

**#4 🟡 两张表口径统一并写明谁为准（Fixed，正文落设计档）** — `docs/core/design/BATCH-RECORD.md`「### 4.5 提示词与工具描述」新增「两张表谁为准」块：

- 作者面 = `knowledge/project-records.md` 的 `Assign one author to each segment:` 与 `Write Each segment only during its own step:` 两表，答「谁写哪一段、何时写」；正文留该档，每场景经 `common.md` 展开送入。
- 权柄面 = `knowledge/tool-batch.md` 的 `Who may write what — identity decides, and a write outside your own section is refused:` 块，答「工具拒谁」。
- 两处写法不一致时，作者事实以两表为准，工具写面以 tool-batch 块为准；同一事实不两存，差异登一条 finding 给 eng-designer。
- 普通模式那句（`normal-work-management.md` 的 `The author seats: normal mode has no designer role`）与两表同义，不构成第二处正文。

**同笔**：验收行 C 原写「同一条规则正文只在主节一份」，与第 3 条正文留 knowledge 题的两面落法相抵，改为「第 3 条正文留 knowledge 题，其余六条在 `persona-engineering.md` 主节」，判据改为勾要八档内不重述。

**受影响文件**：本修轮不增不减，机读清单十四档。**集成增量**：两条既有用例的标题串（见 #1），不增不删。**新语义**：无；本轮只落裁决表那四条，不碰需求层、不碰 docRoot 键。

### fix 轮 #4 落档（评审 round 3 findings #1–#9）

**边界**：prompt 字节零改、docRoot 键零改、需求层零写、不开新语义。本轮只落 §1 裁决表那九条与设计档去重。

**逐条处置**

| # | 档 | 落法（改到哪、逐字） |
|---|---|---|
| 1 🔴 | `§1` 行号作坐标 | 由主 agent 在 §1 自改（`prompt-files.mjs` 第 130 行 → `expandKnowledgeTopics` 返回式）。本轮回盘核过，已落；设计席不重做 |
| 2 🔴 | 莫清单与集成增量互斗 + 机读清单漏 `tiny-mode.test.mjs` | 机读清单加 `test/integration/tiny-mode.test.mjs` 一行；档位结论重算为十一档，并分设两个时点；莫清单那一句删除重写（见下条） |
| 3 🟡 | 设计档 §4.5 同步块「落主节后指到……」（D17 future 句） | 改为落成的当前态：同步块两条各点一条主节规则名（`Batch cycle — review convergence and the §3 landing` ∥ `Batch cycle — segments, authors and moments`），不留"落…后"的许诺句 |
| 4 🟡 | 落步不含两处改断言 | 落步补两处断言的改法（RTM 50-9 断言③ 标题串；`tiny-mode.test.mjs` 的 `sectionOf` 实参与 `assert` 报文） |
| 5 🟡 | 机检读数无 `node --test` | 集成增量块的读数条改为三条，第三条逐字 `node --test test/integration/tiny-mode.test.mjs` |
| 6 🟡 | RTM 50-9 行缺故事、回指、进入口 | 集成增量块点名：节 `## CLI 50…`、行 50-9、回指 `PROMPT-SYSTEM.md` §8 ∥ AC-M2-42、进入口 = 真 CLI 命令与本地脚本化模型端点；用例一在「用例一 / 用例二」两条里点名 `test/rtm/tooling.md` |
| 7 🟡 | 设计档 §4.5 读面表与设计 `PROMPT-SYSTEM.md` §5.2 重。 | 读面块改为引用 §5.2 的两条依据（设计面 + 需求面 §3.1 F-NM1），不再重列路径串；表只判「主节在该场景可不可读」 |
| 8 🟡 | 调查证据行未点名 `PROMPT-SYSTEM` §8 | **未落**（见下「本轮未落」）；进待主 agent 定于哪一轮 |
| 9 🟡 | round 2 #4 证据格 vs §4.5「不是残留」行 | 该行改为两端逐字对读：句子的 `§3` = independent review 与 §4.4 的「结算整段跳过」同义；fix #4 落错块（落成了 project-records 两表与 tool-batch 权柄面），本轮补上 |

**本轮已经落地的 §2 块（逐条念名）

- 受影响文件（机读清单）：加一行 `test/integration/tiny-mode.test.mjs`，档位结论重算为十一档，并分设设计时与收口两个时点。
- 落步：八步。改断言的落法在第 5 条；三条读数在第 6 条；§5 实施记录在第 7 条。
- 集成增量与读数：三条读数，加故事名、回指、进入口。

**本轮落地的设计档改动（eng-designer 笔，与本批同一批）

- `docs/core/design/BATCH-RECORD.md`「### 4.5 提示词与工具描述」四处：读面块去重（引用设计 `PROMPT-SYSTEM.md` §5.2 与需求 §3.1 F-NM1，不再重列槽位串）；读面的落法段改成三条落法；同步块删两条许诺句，改为规则名 + 消费面；八面表「普通模式收口」行改两端逐字对读。

**本轮未落（具名上报）

1. #8 调查证据行未补：需求 `PROMPT-SYSTEM.md` §8「相同规则只在一个主题或槽位详述。」这批那一条 Dispatched 给本席，本轮未落。
2. 验收对照表头写「设计档判回来的七条」，表体只列 A–D 四行；E/F/G 三条住在下一「追加判据」块的表里。计数与表体不一致（D3），本轮未改。

**门读数**

- 段内 `batch` 写共五笔，每笔过 doc-check gate PASS。
- 设计档那笔（3 ranges）第一次被 gate 拒，报的是读面落法段 381 字超 300；拆成三条落法后过。

**未核面（交主 agent）

- 设计档读面块新引的节标题逐字（`## Batch cycle (one authority section: the loop, its gates, its authors)`）与本档「单源落面」块的节标题行两处逐字相等。
- §3 round 4 未开，`§2` 这段的文字未经评审核。

### fix 轮 #5 落档（评审 round 4 #20 findings #1–#3 + round 3 #8 未落 + §2 表头条数）

**边界（本轮不做面）：** prompt 九档零字节（设计 token 未签发）；`docRoot` 键值零改；需求层零写；`thincoder.com` manifest 未动。本轮只落 §1 16:14 那三条裁决、round 3 #8 调查证据行、§2 表头条数（D3）。

**Suggestion 列 = 评审建议，主 agent 已逐条 Accepted。** 本 fix 按编号 1→改动逐条报。

#### #1 主节读面 — 择「保留各席自身正文、主节只登记规则名 + 消费面」

**选乙。** 逐字取 §1 16:14 落法：`保留各席自身正文、主节只登记规则名+消费面`。

**三条落法（给 eng-coder）：

1. `thincoder-core/prompts/knowledge/batch-cycle-register.md` 新建。七条逐字规则名 × 消费面，两列，一行一规则。正文不进登记题。
2. `common.md` 在 `{{knowledge:project-records}}` 的 knowledge 锚行后新起一行 `{{knowledge:batch-cycle-register}}`。
3. `persona-engineering.md` 的 `## Batch-record lifecycle (six rules)` 节标题改名为 `## Batch cycle (one authority section: the loop, its gates, its authors)`。节内首行引出登记题；六条正文不搬不删。

**两个口径各自要付的代价，逐条写。**

| 口径 | 代价 |
|---|---|
| 甲（正文搬 `common.md` 展开面） | 新增 topic 题；`persona-engineering.md` 五节跟着拆；explore / coder / plan / tester / consult 非批次读者也整本背批次循环正文 |
| **乙（本轮择）** | 三席读自己的席正文；主节正文在 `persona-engineering.md` 的 engineering 场景面，eng-designer 与 eng-coder 读登记题 + 自己席正文，读不到主节那五节正文 |

**被择乙的理由三条：**

1. 批次循环正文的消费面是工程席位与普通模式主 agent。explore / coder / plan / tester 不是它的读者，搬进 `common` 展开面等于把工程流程正文写进公共面。
2. `persona-engineering.md` 的五节只是一份。eng-* 子席读的是自己席正文（batchDoc 必带、§5 落笔、两表时点），那些是它们真正依据的条文。
3. 「一處」在登记层，不在正文层。登记一处、正文在席，两条同形。

**判 C 重判（判据改，不新增语义）。**

- 旧（fix #4 落法）：`同一条规则正文只在一处：第 3 条正文留 knowledge 题，其余六条在 persona-engineering.md 主节`。
- 新：`同一条规则的正文只在消费它的席文件里出现一次；主节与登记题只写逐字规则名 + 消费面，两列一行，不重述正文`。

**C 判据逐条（评审阅读）：**

- 主节（改名节）与 `knowledge/batch-cycle-register.md` 无正文重述。
- 八处勾要档逐档对读：每条规则正文在席文件一次、不同席重述。
- A 行的「七条规则名齐」判据不依赖主节正文可读。

**被否甲（口径甲）的存档代价：** 建 `{{knowledge:batch-cycle}}` 只为把批次循环正文递给非批次读者。不进名单。

#### #2 任务书互斗 — 落 §1 16:07 已写好的可落措辞

**§2 旧句逐字：** `九档不新建任何文件、不删任何档、不改任何 .mjs 源档与单测档。`

**落成逐字（取 §1 16:07）：** `改一个单档（test/integration/tiny-mode.test.mjs 的 sectionOf 实参与 assert 报文），不新建、不删 .mjs 源档。`

**落法：** 机读清单前的「沉默清单」句改写如上；落步改断言那条、集成增量三条读数统一到这句。**理由：** round 4 #2 说「落也红、不落也红」，落成可落措辞，不新造。

#### #3 P1 无落面 — 补条目、验收行、机读清单

**§1 P1 口径逐字**（15:52 + 15:58 两行）：`每一个会话轮结束都报「本批进展」与「会话总账」两表`，含「自动消化轮」：子代理 digest 到、主 agent 只做承接的那一轮，同样以两表收尾，无中间轮豁免。

**落法三条：**

1. 本批条目表加 P1 行（board `core`，under §1 判据）。
2. 机读清单加 `thincoder-core/prompts/discipline-normal.md` 与 `thincoder-core/prompts/knowledge/batch-cycle-register.md` 两行；档位结论重算。
3. 验收表折成 A–H 八行；E/F/G 三行搬进主表，跟块的表去重。P1 追加 H 行。

**P1 落点逐字：**

- `discipline-engineering.md` 的 `## Batch progress and session ledger — this batch, this session` 块：句首 `The final reply to a finished user instruction carries two tables`，句末旧句逐字全引（连冒号后两分句，与 §2 fix #28 落档块引文同形，不截断）：`That final reply is the only trigger for the two tables together: intermediate turns report no account, and a batch closeout turn adds no second copy of it.`；同块以新末句**替换**该旧句（fix #28 落档：末句换代，块内只剩一支）。
- `discipline-normal.md` 的同一标题块：同一句首、同一句末旧句逐字全引（同形，不截断情），同以新末句替换该旧句；子代理 digest 承接轮以同样两张表收尾，无豁免。

**P1 读面（机械读面）：** `SCENARIO_SLOT_FILES` 的 `engineering` / `eng-coder` / `eng-designer` 行装配 `discipline-engineering.md`；`normal` / `explore` / `coder` / `plan` / `tester` 行装配 `discipline-normal.md`。两处两表块逐行对读。

#### round 3 #8 补（调查证据行）

新增一条：

- `docs/core/requirements/PROMPT-SYSTEM.md` §8 逐字：`相同规则只在一个主题或槽位详述。`

#### §2 表头条数（D3）

- 旧表头 `### 验收对照（设计档判回来的七条）`，表体 A–D 四行；表体与表头（七条）不合。
- 落法：验收表折成 A–H 八行。表头改为 `### 验收对照（设计档判回来的八条：A–H）`。

#### 受影响文件与档位

- 机读清单：本修轮不增不减，机读清单十四档。
- 分拆：`knowledge/batch-cycle-register.md` 新建约 30–50 行（尺 = 落时 `read` 全文行数，不越 500）。其余两档为文档 / prompt 面，不进代码档位线，逐字 CODE-TIER §1：`对象是源代码文件和测试文件，不是文档`。

#### 落步（eng-coder 的序，落到 8 步）

1. 建 `knowledge/batch-cycle-register.md`：七条逐字规则名 + 消费面，两列，一行一规则，正文不进登记题。
2. `common.md` 在 `{{knowledge:project-records}}` 的 knowledge 锚行后加 `{{knowledge:batch-cycle-register}}` 一行。
3. `persona-engineering.md` 的 `## Batch-record lifecycle (six rules)` 节标题改名为 `## Batch cycle (one authority section: the loop, its gates, its authors)`，节内首行引出登记题；六条正文不搬不删。
4. 逐档落勾要：按「勾要档 × 逐字规则名 × 消费面」八行表逐行落，不得自选规则名；同一档内真重复才删一份，只留两格（逐字规则名 + 消费面），一行一规则，不合并成一段；主节正文与端面七臂不动，逐档点名「无重复」。
5. 改两处断言，逐名两档：`test/rtm/tooling.md` 50-9 断言③ 的批档节标题串；`test/integration/tiny-mode.test.mjs` 的 `sectionOf` 实参与 `assert` 报文。改法见「集成增量与读数」用例一、用例二；不改用例、不增删用例、不动 ① ② ④ ⑤。
6. 跑三条读数：`node scripts/prompt-refs-check.mjs`（baseline 已红，hit 数不许升）、`node prompt-fixture/run.mjs --dry-run --copies baseline,demo`、`node --test test/integration/tiny-mode.test.mjs`。
7. 写 §5 实施记录，带 `**落地核对：无**` 固定行，或逐句列出被落成不成立的设计句。
8. `discipline-engineering.md` 与 `discipline-normal.md` 的 `## Batch progress and session ledger — this batch, this session` 块内删掉旧末句整句、换上新末句逐字：`Intermediate turns still report the two tables: a digest-only turn (a subagent report arriving with no user message in it) closes with both tables, and a batch closeout turn adds its closeout evidence rather than dropping them.`；落成后对读两处两表同形，即验收 H 行成立。

#### §2 自身的面（本轮不做）

- prompt 九档字节零改；`docRoot` 键不改；需求层零写；`thincoder.com` manifest 未动。
- `round 3` #7（`PROMPT-SYSTEM.md` §5.2 与设计 §4.5 读面块重）本轮随读面重写落。P1 条目的「用户批准」等 §4 属父代理段，本 fix 不碰。

#### 设计档改动（eng-designer 同一批，本段下一条已写）

- `docs/core/design/BATCH-RECORD.md`「### 4.5 提示词与工具描述」：读面块改口径乙的真身（三席读席正文，主节不在其槽位）；判 C 旧段换成新段；被否块按新真身重写；新增 P1 落面块。详见本段之后的设计档落笔。

#### 未落面（交主 agent）

- 本 fix 不留 `❌` 行：三条 🔴 全部落，round 3 #8 落，表头条数落。**以上为 §2 fix 轮 #5 的全部设计内容。**

### fix 轮 #27 点修落档（评审 round 6 #26 裁决，findings #1–#3）

**边界**：prompt 九档字节零改（设计 token 未签发）；`docRoot` 键值零改；需求层零写；`thincoder.com` manifest 未动。本点修只落评审 #26 那三条（2🔴 + 1🟡），不开新语义。

**#1 落步第 4 条（Fixed）**：原句会删掉设计自己列的端面七臂与 `assert.ok(batch.includes(pen), "笔迹抽样句落在批档节内")` 的判材。落成：同一档内真重复才删一份；主节正文与端面七臂不动，逐档点名"无重复"。

**#2 P1 无落面（Fixed）**：两处同步。P1 落点逐字块与落步第 8 条同加「子代理 digest 承接轮以同样两张表收尾，无豁免」；H 行判据改判该句（两块逐字都在、落在两表块内；两表同形退为附带判据）。

**#3 机读清单漏 `common.md`（Fixed）**：清单加 `thincoder-core/prompts/common.md` 一行，第 2 步即改它（`{{knowledge:project-records}}` 后加锚行）；档位结论重算 15 档 = 13 文档 + 2 test 树；文档面 = 12 档 prompt 面 + 1 档设计档。

**门读数**：本点修 §2 的每一笔 `batch` 写均过 doc-check gate PASS；其中首过有 2 笔被工具参数转义拒、未写盘，重发后落。设计档、prompt 九档、测试树两档零字节改。

**未落面**：无。

**以上为 fix 轮 #27 点修落档的全设计内容。**

### fix 轮 #28 点修落档（评审 round 7 findings #1–#3，2🔴 + 1🟡）

**边界（照 §1 17:52 死定范围）：** 只改两处 discipline 块末句、九档处置表第 1/2/9 行处置格、八行勾要表、验收 H/B 两行加一行 D2、落步第 4 条。落步其余六步不动；prompt 九档零字节（设计 token 未签发）；`docRoot` 键值零改；需求层零写；`thincoder.com` manifest 未动。

#### #1 🔴 P1 落法自相矛盾 — 落成「替换该块末句」，不「加句」

**两档现行末句逐字（本席本轮回读）**

> `That final reply is the only trigger for the two tables together: intermediate turns report no account, and a batch closeout turn adds no second copy of it.`

出处：`thincoder-core/prompts/discipline-engineering.md` 的 `## Batch progress and session ledger — this batch, this session` 块；`thincoder-core/prompts/discipline-normal.md` 同一标题块，同一句逐字。

**给 eng-coder 的落法（改到句，逐字）**

1. 在 `discipline-engineering.md` 的该块内，删掉上面那句，换成新末句逐字：`Intermediate turns still report the two tables: a digest-only turn (a subagent report arriving with no user message in it) closes with both tables, and a batch closeout turn adds its closeout evidence rather than dropping them.`
2. `discipline-normal.md` 同一块，同一替换，同一新句逐字。
3. 块内其余句子不动；块外的 `## Testing discipline` 等节不碰。

**为何是「替换」不是「加句」：** 加句落地后，块内既有「intermediate turns report no account」又有「digest 承接轮同样两表」，读者拿到两份相反的指令。末句换代，块内只剩一支。验收 H 双读，见下表。

#### #2 🔴 落步与处置表对同一机制两个落法

**处置表第 1、2、9 行处置格改为同一句，逐字：**`正文留席；主节只登记逐字规则名 + 消费面。`

**被否块与本轮事实对齐（已落）。** 落成文本见本段「关键决策与被否方案」里「被否：正文迁 `persona-engineering.md` 主节」那一条，逐字以那一条为准；本节不转写第二份。

**验收加一行 D2，逐字：**`主节节内出现的规则正文 = 处置表写明留在席的那几条，一条不多、一条不少`（读法：逐句读改名节节内，与处置表第 1/2/9 行处置格对读）。

#### #3 八档勾要无序 — 八行表（勾要档 × 逐字规则名 × 消费面）

eng-coder 按本表逐行落，不得自选规则名：

| 勾要档 | 逐字规则名 | 消费面 |
|---|---|---|
| `thincoder-core/prompts/discipline-engineering.md` | `Batch cycle — closeout gate and record freeze` | 收口席与工程三席：D5 冻结窗挡在飞批档、D7 结算核对、D12 读数纪律 |
| `thincoder-core/prompts/knowledge/tool-batch.md` | `Batch cycle — review convergence and the §3 landing` | depth-0 派单席与评审实例：create/attach/status 五臂、状态词表、`Who may write what` 白名单、`§3 has its own rules:` |
| `thincoder-core/prompts/knowledge/tool-batch-eng-designer.md` | `Batch cycle — the loop` | eng-designer：`append`/`edit`/`status` 三步与拒因，§2 写面 |
| `thincoder-core/prompts/knowledge/tool-batch-eng-coder.md` | `Batch cycle — landing check and §5` | eng-coder：`append`/`edit`/`status` 三步，交付落 §5，`§5 not written` 报法 |
| `thincoder-core/prompts/knowledge/tool-batch-review.md` | `Batch cycle — review convergence and the §3 landing` | 评审实例：一轮一条结论表、VERDICT 行、计数 |
| `thincoder-core/prompts/knowledge/project-records.md` | `Batch cycle — segments, authors and moments` | 每场景经 `common.md` 的 `{{knowledge:project-records}}` 展开送到的写席：六段六作者两表正文面 |
| `thincoder-core/prompts/persona-eng-designer.md` | `Batch cycle — ledger settlement and the coverage account` | eng-designer 本席：`batchDoc` 必带、任务书不可读即弹回、整份记录到手、§2 首块覆盖账 |
| `thincoder-core/prompts/persona-eng-coder.md` | `Batch cycle — six lifecycle rules` | eng-coder 本席：`## Batch-record discipline (six segments, self-written · executor refusal)`、`**落地核对：无**` 固定行 |

**落步第 4 条改为逐字：**`逐档落勾要：按「勾要档 × 逐字规则名 × 消费面」表逐行落，不得自选规则名；同一档内真重复才删一份，只留两格（逐字规则名 + 消费面），一行一规则，不合并成一段；主节正文与端面七臂不动，逐档点名「无重复」。`

**验收 B 行改判，逐字：**`勾要行的逐字规则名与八行表内该档的名字逐字相等；两格齐，消费面写「谁读它、据它做什么」，不写「详见」`。

#### 本点修的落地读数（eng-coder 收口前复跑）

- `node scripts/prompt-refs-check.mjs` 与 `git diff` 逐行读，读数留命令输出。
- 本轮 §2 逐笔写均过 doc-check gate；prompt 九档、设计档的字节改动面见本节各条。

**未落面：无。以上为 fix 轮 #28 点修落档的全设计内容。**

### fix 轮 #29 点修落档（评审 round 8 findings #1 🟡 与 #2 🟡）

**边界（照 §1 18:05 死定范围）：** 只落两处——九档处置表第 1/2/9 行处置格与验收 D2 的读法、P1 落面块的旧句引文。不动落步其余七条、不动验收 A–H 其余行、不动 prompt 九档字节、不动 `docRoot` 键值。

#### #1 🟡 D2 的对照格塌成同一句（Fixed）

处置表第 1、2、9 行处置格改逐条正文清单，D2 读法随改。逐字见九档处置表第 1、2、9 行与验收对照 D2 行。

#### #2 🟡 P1 落面块旧句引整句（Fixed）

P1 落面块（「P1 落点逐字」）的旧句按盘上全句逐字引，与 §2 fix #28 落档块引文同形，冒号后两分句都在。

两档盘上原句本轮回读（逐字，未截断）：

> `That final reply is the only trigger for the two tables together: intermediate turns report no account, and a batch closeout turn adds no second copy of it.`

> 出处：`thincoder-core/prompts/discipline-engineering.md` 第 252 行；`thincoder-core/prompts/discipline-normal.md` 第 97 行。两处逐字同句，本轮逐字回引。

#### 本点修落的读数

- `node scripts/prompt-refs-check.mjs` 与 `git diff` 逐行读，读数留命令输出（eng-coder 收口前复跑）。
- 本轮 §2 逐笔写均过 doc-check gate PASS；prompt 九档、设计档、测试树两档零字节改。

#### 残留（交主 agent 定，不在 #29 范围）

- §2 fix 轮 #28 落档的 #2 条目仍写「处置表第 1、2、9 行处置格改为同一句，逐字：`正文留席；主节只登记逐字规则名 + 消费面。`」，与本轮第 1 行逐条清单并存。§1 18:05 死定范围未含该行，本席不擅改；请主 agent 定这一行的处置（删该句、或指回九档处置表）。

**未落面：无。以上为 fix 轮 #29 点修落档的全设计内容。**

### fix 轮 #30 点修落档（评审 round 9 findings #1–#3，2🔴 + 1🟡）

**边界（照 §1 18:24 死定范围）：** 只落三条，不多一条——落步第 8 条、处置表第 1/2/9 行处置格、P1 落面块引文。不动目录树、不动机读清单、不动两处断言落法。prompt 九档字节零改（设计 token 未签发）；`docRoot` 键值零改；需求层零写。

#### ① 落步第 8 条（Fixed，🔴）

改前逐字（`docs/batches/2026-11-24-prompt-batch-cycle-consolidation.md` §2 落步第 8 条）：`块各加一句「子代理 digest 承接轮以同样两张表收尾，无豁免」；落成后对读两处两表同形`

改后逐字：`块内删掉旧末句整句、换上新末句逐字：`Intermediate turns still report the two tables: a digest-only turn (a subagent report arriving with no user message in it) closes with both tables, and a batch closeout turn adds its closeout evidence rather than dropping them.`；落成后对读两处两表同形`

落法即 fix #28 落档块第 1 条逐字「删掉上面那句，换上新末句逐字」。加「各加一句」四字，与 round 9 #1 点名的缺陷逐字对上，已删。

#### ② 处置表第 1/2/9 行处置格（Fixed，🔴）

- 第 1 行（`persona-engineering.md`）：处置格改前逐字开头「正文逐条迁入改名节，逐条列名」，改后开头「正文留席；主节只登记逐字规则名 + 消费面。逐条列名」。逐条列名的 ①–⑥ 不变，留席与端面句不变。
- 第 2 行（`discipline-engineering.md`）：处置格改前「正文留席；主节改名节只登记逐字规则名 + 消费面。本档勾要四行」，改后「正文留席；主节只登记逐字规则名 + 消费面。本档勾要四行」。
- 第 9 行（`persona-eng-coder.md`）：处置格改前「…主节改名节只登记逐字规则名 + 消费面。本档逐字规则名 = 」，改后「…主节只登记逐字规则名 + 消费面。本档逐字规则名 = 」。

三行改后同形：处置格开头逐字均为「正文留席；主节只登记逐字规则名 + 消费面」。与落步第 3 条「六条正文不搬不删」不再互斗。

#### ③ P1 落面块引文（Fixed，🟡）

- 落点：`docs/core/design/BATCH-RECORD.md` §4.5「**P1 的落面。**」块，第 1 条逐字。

- 改前逐字：`块内旧末句「That final reply is the only trigger for the two tables together」整句被替换`（引文截半句）。
- 改后逐字：`块内旧末句「That final reply is the only trigger for the two tables together: intermediate turns report no account, and a batch closeout turn adds no second copy of it.」整句被替换`。
- 与 fix 轮 #28 落档块引文一字不差；P1 落点逐字块已逐字带整句，无二修。

**#30 落成后，§2「fix 轮 #29 残留」块第 1 条的解：** 该条记「§2 fix 轮 #28 落档的 #2 条目仍写处置表第 1、2、9 行处置格改为同一句，与本轮第 1 行逐条清单并存」。本轮 ② 落成后，三行处置格逐字开头均为「正文留席；主节只登记逐字规则名 + 消费面」，与第 1 行逐条列名（①–⑥）不互斗，该残留条已闭，交主 agent 复核。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-24

    本轮无结论表
    本轮未回显有效 token（评审回执不完整）
    计数：不可得出


### 轮次 2（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-24

    | # | Severity | Status | Evidence |
    |---|---|---|---|
    | 1 | 🔴 | New | `test/rtm/tooling.md` 50-9 ③ "批档节标题逐字为 `## Batch-record lifecycle (six rules)`" / `test/integration/tiny-mode.test.mjs` `const batch = sectionOf("## Batch-record lifecycle (six rules)")` vs batch record §2 "集成增量：不改写、不删、不增任何集成用例" and line 96 "在盘上只自引一处" |
    | 2 | 🔴 | New | BATCH-RECORD.md §4.5 读面 `tiny` row "槽位同 `normal` 与 `engineering` … 只裁不删" vs `SCENARIO_SLOT_FILES` (no `tiny` key) and `prompt-files.mjs` `return tiny ? line : body + terminator` |
    | 3 | 🟡 | New | Batch record §2「调查证据行」— "本批实读并据以判读的档：`docs/core/standards/METHODOLOGY.md` · `docs/core/standards/CODE-TIER.md` · `docs/core/design/BATCH-RECORD.md`…" (no test tree, no RTM) |
    | 4 | 🟡 | New | `knowledge/normal-work-management.md` "The author seats: normal mode has no designer role…`§3` = independent review." vs BATCH-RECORD.md §4.5 八面表 "普通模式收口 … 不是残留" and criterion C "勾要档内无该规则正文重述" |
    | 2 🔴 · 3 🟡 · 0 🔵
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 3 · 🟡 2 · 🔵 0 · 未标 0


### 轮次 3（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-24

    | # | Severity | Status | Evidence |
    |---|---|---|---|
    | 1 | 🔴 | New | 记录 §1「`prompt-files.mjs` 第 130 行」——行号作坐标，违反 D19 / D20「逐字」形态 |
    | 2 | 🔴 | New | §2「十档不进入代码档位线」+「不改任何 `.mjs` 源档与单测档」 vs「`sectionOf` 实参改新标题；其后 `assert.ok(batch, "批档节标题计数为六")` 的报文随同改」；实测 `test/integration/tiny-mode.test.mjs` 387 行 |
    | 3 | 🟡 | New | BATCH-RECORD.md §4.5「本章上表「主 agent 的派单」一行，落主节后指到主节的评审收敛规则。」 |
    | 4 | 🟡 | New | §2 落步四步（落主节 / 逐档落勾要 / 两条读数 / §5）不含两处改断言 |
    | 5 | 🟡 | New | §2 机检读数行两条：`node scripts/prompt-refs-check.mjs` 与 `node prompt-fixture/run.mjs --dry-run --copies baseline,demo`；无 `node --test test/integration/tiny-mode.test.mjs` |
    | 6 | 🟡 | New | RTM `50-9` 行「回指 = `docs/core/requirements/PROMPT-SYSTEM.md` §8…∥ AC-M2-42」；§2 集成增行未带故事、回指与入口 |
    | 7 | 🟡 | New | `PROMPT-SYSTEM.md` §5.2「槽位文件路径串以 `SCENARIO_SLOT_FILES`（`thincoder-core/prompt-overlays.mjs`）为唯一来源，本表是它的规则面。」vs BATCH-RECORD.md §4.5 读面表 |
    | 8 | 🟡 | New | §2 调查证据行四档，无 `docs/core/requirements/PROMPT-SYSTEM.md` §8「相同规则只在一个主题或槽位详述。」 |
    | 9 | 🟡 | New | round 2 #4 证据格 `knowledge/normal-workmanagement.md` `§3` = independent review 句 vs BATCH-RECORD.md §4.5「不是残留」行；fix #4 落的是 project-records 两表与 tool-batch 权柄面 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 2 · 🟡 7 · 🔵 0 · 未标 0


### 轮次 4（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-24

    | # | Severity | Status | Evidence |
    |---|---|---|---|
    | 1 | 🔴 | New | `BATCH-RECORD.md`「### 4.5」读面 table (`eng-designer` / `eng-coder` 不可读) vs §2 三问表 row `landing check and §5` → "eng-coder 的 §5 落笔"; `SCENARIO_SLOT_FILES` line `"eng-coder": ["persona-eng-coder.md", "common.md", "discipline-engineering.md", "subagent-base.md"]`; 被否乙 "勾要行成为指不到正文的指针" |
    | 2 | 🔴 | New | §2 沉默清单 "不改任何 .mjs 源档与单测档" vs §2 落步 3 "`sectionOf` 实参与...`assert.ok(batch, "批档节标题计数为六")` 报文"; §1「#2」disposition wording |
    | 3 | 🔴 | New | §1「已定决定（P1 口径补全）」vs §2 acceptance A–G and the nine-file 处置表 row for `discipline-engineering.md`; §2/source § but no P1 row |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 3 · 🟡 0 · 🔵 0 · 未标 0


### 轮次 5（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-24

    | # | Severity | Status | Evidence |
    |---|---|---|---|
    | 1 | 🔴 | New | §2「沉默清单」「本批不新建档、不删档；唯一例外是」vs 落步第 1 条「建 `knowledge/batch-cycle-register.md`」、机读清单「（新档）」行、验收 A 行 |
    | 2 | 🔴 | New | §2「集成增量与读数」用例一 `test/rtm/tooling.md` 50-9 断言③ vs「受影响文件（机读清单）」十三行 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 2 · 🟡 0 · 🔵 0 · 未标 0


### 轮次 6（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-24

    | # | Severity | Status | Evidence |
    |---|---|---|---|
    | 1 | 🔴 | New | 落步 step 4 `每档删掉与该规则重复的正文，只留两格（逐字规则名 + 消费面），一行一规则，不合并成一段。` vs step 3 `六条正文不搬不删` and 判 C `每条规则正文在席文件一次`; sleeve asserts `assert.ok(batch.includes(pen), "笔迹抽样句落在批档节内")` |
    | 2 | 🔴 | New | `discipline-engineering.md` `That final reply is the only trigger for the two tables together: intermediate turns report no account…` ∥ `discipline-normal.md` same line; batch §2 P1 row `含自动消化轮`; 判据 H `两处同形` |
    | 3 | 🟡 | New | `common.md` line 115 `{{knowledge:project-records}}`; `prompt-overlays.mjs` `export const COMMON = expandKnowledgeTopics(SLOT_CONTENTS["common.md"])`; §2 machine list `机读清单十四档` |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 2 · 🟡 1 · 🔵 0 · 未标 0


### 轮次 7（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-24

    | # | Severity | Status | Evidence |
    |---|---|---|---|
    | 1 | 🔴 | New | `discipline-engineering.md` 与 `discipline-normal.md` 同块末句「That final reply is the only trigger for the two tables together: intermediate turns report no account…」；§2 P1 落法「同块加一句」；验收 H「该句在两块都逐字存在、落在两表块内；两表同形为附带判据」 |
    | 2 | 🔴 | New | §2 九档处置表第 1/2/9 行处置格「正文迁入主节」「四条的批循环判据迁入主节」「段作者判据迁主节」 vs 落步第 3 条「六条正文不搬不删」、第 4 条「主节正文与端面七臂不动」；验收 D「逐条对模主节与各席正文与迁移前原文」；被否乙「eng-designer 与 eng-coder 装配不到该档」 |
    | 3 | 🟡 | New | 落步第 4 条「逐字规则名只取上面七个名字之一」；九档处置表第 3 行「写者表与 §3 落档两处加勾要指主节」、第 7 行「本档留勾要两行」；验收 B「逐字规则名均属七名单」 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 2 · 🟡 1 · 🔵 0 · 未标 0


### 轮次 8（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-24

    | # | Severity | Status | Evidence |
    |---|---|---|---|
    | 1 | 🔴 | New | §2 验收对照 D2 行「主节节内正文 = 处置表写明留在席的那几条 …… 与处置表第 1、2、9 行处置格对读：一条不多、一条不少」∥ 九档处置表第 1 行处置格「正文留席；主节只登记逐字规则名 + 消费面。」∥ 落步第 3 条「六条正文不搬不删」 |
    | 2 | 🟡 | New | §2 P1 落面块「块内旧末句「That final reply is the only trigger for the two tables together」整句被替换」vs fix #28 落档块「`That final reply is the only trigger for the two tables together: intermediate turns report no account, and a batch closeout turn adds no second copy of it.`」 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 1 · 🔵 0 · 未标 0


### 轮次 9（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-24

    | # | Severity | Status | Evidence |
    |---|---|---|---|
    | 1 | 🔴 | New | §2 落步第 8 条「块各加一句「子代理 digest 承接轮以同样两张表收尾，无豁免」；落成后对读两处两表同形，即验收 H 行成立。」∥ §2 `fix 轮 #28 落档`「落成「替换该块末句」，不「加句」」与落法第 1 条「删掉上面那句，换成新末句逐字」 |
    | 2 | 🔴 | New | §2 九档处置表第 1 行处置格「正文逐条迁入改名节，逐条列名（六条生命周期 + 首行引出登记题那句）：① 调用链六步 → `Batch cycle — the loop`…」∥ §2「被否」块「**被否：正文迁 `persona-engineering.md` 主节（九档处置表第 1/2/9 行的旧处置格）。**」∥ 落步第 3 条「六条正文不搬不删」、第 4 条「主节正文与端面七臂不动」 |
    | 3 | 🟡 | Unfixed | §2「P1 的落面」块「块内旧末句「That final reply is the only trigger for the two tables together」整句被替换」∥ `fix 轮 #28 落档` 块引「`That final reply is the only trigger for the two tables together: intermediate turns report no account, and a batch closeout turn adds no second copy of it.`」 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 2 · 🟡 1 · 🔵 0 · 未标 0


### 轮次 10（评审子代理）

**结算**：已签发（pass）· 2026-11-24

    | # | Severity | Status | Evidence |
    |---|---|---|---|
    | 1 | 🟡 | New | `§2 验收对照 D2` 行「逐句读 `persona-engineering.md` 改名节节内，与第 1行处置格的逐条清单对读：一条不多、一条不少」∥ `§2 九档处置表` 第 1 行处置格「正文留席；主节只登记逐字规则名 + 消费面。逐条列名…① 调用链六步 → `Batch cycle — the loop`…」∥ 落步第 3 条「六条正文不搬不删」、第 4 条「主节正文与端面七臂不动」 |
    VERDICT: pass
    计数：🔴 0 · 🟡 1 · 🔵 0 · 未标 0

### 轮次 11（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🟡 | New | `knowledge/batch-cycle-register.md` 消费面两行（`Batch cycle — review convergence and the §3 landing`、`Batch cycle — ledger settlement and the coverage account`）带着正文枚举：`四值裁决（Fixed / Dispatched / Not an issue / Deferred）`、`在途 → 待核销 → 已核销 不跳段`；对 `docs/core/design/BATCH-RECORD.md`「为什么正文落席、登记落 common 面」句 `登记题只列七条规则名和消费面，不重述任何一条正文。` 与验收 C `不重述正文`。登记题每场景展开内联，改一处枚举要同改两档（D11） |
| 2 | 🟡 | New | `docs/core/design/BATCH-RECORD.md`「读面的落法」第 2 条：`## Batch-record lifecycle (six rules)` 改名 `## Batch cycle (one authority section: the loop, its gates, its authors)`，`六条正文不搬不删`；落成后旧标题在源码树零命中，状态设计档指着一个盘上不存在的节 |
| 3 | 🟡 |New| `.tmp/batch-cycle-accept.mjs` 4246 B 留在仓内；`.gitignore` 只覆盖 `.thincoder/tmp/` 与 `tmp-*.mjs`，不覆盖 `.tmp/`；对 `persona-engineering.md` `Put temporary artifacts in `.thincoder/tmp/` or outside the repo.` 与 §2 沉默清单 `新建仅限 `knowledge/batch-cycle-register.md` 一档` |
| 4 | 🔵 | New | `persona-engineering.md` 主节首句 `which every scenario's shared expansion carries` 对装配面不成立：`prompt-overlays.mjs` 的 `consult: null`（`consult-base.md` 自含基底，不入主装配链） |

VERDICT: pass
计数：🔴 0 · 🟡 3 · 🔵 1 · 未标 0

## §4 用户批准（主 agent）

**批准**（主 agent 段，2026-11-24 18:36）

- **构成实施授权的两支**：① 用户原话「自动跑完」（2026-11-24 18:22，以及 15:16 的批级 go-ahead「都自动跑完」）；② 本批设计评审 round 10 `pass`（reviewId `2f940f4d-1c13-4d3c-a1d9-a4ee71fb289e`，token 自 slot 逐字取回、status=live）。
- **实施面**：`thincoder-core/prompts/` 九档 + `test/` 树两档，逐条见 §2 落步 1–8。
- **不做**：不改设计档（token 绑定其字节）；不碰 `thincoder.com`；不动 `docRoot` 键值与需求层；不动 `DEFAULT_MANIFEST` 七键。
- **验收**：§2 验收 A–H 八行；H 判两档 discipline 块末句双读；D2 判「主节节内正文 = 处置表第 1/2/9 行留席条数，一条不多一条不少」。

## §5 实施记录（eng-coder）
**状态行**：实施完成



**实施记录 · eng-coder · 2026-11-24 · §2 落步 1–8 逐条落档**

| 步 | 落点 | 状态 |
|---|---|---|
| 1 | 新建 `thincoder-core/prompts/knowledge/batch-cycle-register.md`：七条逐字规则名 × 消费面，两列表，一行一规则，正文不进登记题 | ✅ |
| 2 | `common.md` 在 `{{knowledge:project-records}}` 后加一行 `{{knowledge:batch-cycle-register}}` | ✅ |
| 3 | `persona-engineering.md` 节标题改 `## Batch cycle (one authority section: the loop, its gates, its authors)`；节内首句引出登记题；六条正文未搬未删 | ✅ |
| 4 | 八档勾要逐档落：discipline-engineering / tool-batch / tool-batch-eng-designer / tool-batch-eng-coder / tool-batch-review / project-records / persona-eng-designer / persona-eng-coder，各一表一行，名字逐字取八行表 | ✅ |
| 5 | `test/rtm/tooling.md` 50-9 ③ 标题串；`test/integration/tiny-mode.test.mjs` 的 `sectionOf` 实参与 assert 报文，改新标题 | ✅ |
| 6 | 三条读数见下 | ✅ |
| 7 | 本段 | ✅ |
| 8 | `discipline-engineering.md` 与 `discipline-normal.md` 的 `## Batch progress and session ledger` 块：旧末句整句删除，换新末句 | ✅ |

**验收面读数（判据 A–H 与 D2）**

- A 主节标题逐字相符；登记题七条名齐、序与设计七名单一致（逐名对读）。
- B/F 八档勾要各一行、两格齐，名字与八行表逐档相等；消费面写「谁读它、据它做什么」，无「详见」。
- C/E 主节与登记题只写名与消费面；登记题消费面已收窄，不带四值名单与台账步序的逐字复述；两处零 `docs/` 路径、零档名、段号只 §1–§6。
- D/D2 改名节内正文 = 六条生命周期 + 首句引出登记；六条正文逐行未删改。
- G 主节无 `依据` 行。
- H 两块首句与两块新末句逐字在场；`only trigger` 型与 `intermediate turns report no account` 型全树零命中。

**out-of-list 面（如实披露）**

本次 spawn 声明的 files 九档；落步第 4 条要求全部八档勾要。五个档不在声明里，本席改并在此点名：`knowledge/tool-batch-eng-designer.md`、`knowledge/tool-batch-eng-coder.md`、`knowledge/tool-batch-review.md`、`persona-eng-designer.md`、`persona-eng-coder.md`。

**两处错误路径的自纠（净变零）**

1. 首条 `git add` 路径写成 `thinccoder-core`，命令被拒、零写；重发后落。不涉内容。
2. 一次 `write` 的路径拼成 `thincoder-core/promptprompts/knowledge/batch-cycle-register.md`，写出一个多级错目录的新档；同批删除该档与两个空目录，净零。真身为 `thincoder-core/prompts/knowledge/batch-cycle-register.md`。

**审计与代码评审轮次 · 终态**

| 轮 | 面 | 结果 |
|---|---|---|
| 1 | 内部 explore 偏审（交付十四档 + 设计档 §4.5） | A–H 全 pass；两条 deviation：§5 未写（本段即处置）、`.tmp` 验收脚本在仓内（已删） |
| 2 | advisor 代码评审（paths = 交付十四档，batchDoc 本档） | `pass`：🔴0 / 🟡3 / 🔵1；§3 落轮次 11 块，doc-check gate PASS |
| 终态 | 收敛（无 must-fix 🔴） | `clean` |

**findings 同轮处置**

| # | 处置 |
|---|---|
| 1 🟡 登记题消费面重述正文枚 | **Fixed**：登记题七行消费面改写为「谁读它、据它做什么」，去掉四值名单与台账步序的逐字复述；验收脚本复跑，七名仍逐字、八档仍各一行 |
| 2 🟡 设计档「读面的落法」第 2 条仍以 `## Batch-record lifecycle (six rules)` 为改点 | **Dispatched**：设计档非本席笔，转 eng-designer（D1 写者表的 Design docs 行）；落成句已录「落地核对」 |
| 3 🟡 `.tmp/batch-cycle-accept.mjs` 验尸脚本留仓 | **Fixed**：档案已删，仓内零残留 |
| 4 🔵 主节首句「every scenario」对 `consult: null` 过宽 | **Deferred**（交父代理裁）：装配面一行事实，本席未改 |

**落地核对**（设计句读不成立处，逐句列）

设计档 `docs/core/design/BATCH-RECORD.md`「读面的落法」第 2 条逐字引：`persona-engineering.md` 的 `## Batch-record lifecycle (six rules)` 改名 `## Batch cycle (one authority section: the loop, its gates, its authors)`，节内首句引出登记题；六条正文不搬不删。

落成后：① `## Batch-record lifecycle (six rules)` 在源码树零命中（只剩批档与构建产物）；② 该行仍以旧标题为落点，读者照它去取，取到空。判：靶移了（设计变更），不是代码错——设计档读面表已带新标题，落成的是它的落点条。**非 `**落地核对：无**` 的情形**。

**三条读数**

1. `node scripts/prompt-refs-check.mjs`：`提示词面 169 档 · 代码面 526 档 · 命中 17`（改前 168 档 / 命中 17；+1 = 新建登记题；hit 未升）。
2. `node --test test/integration/tiny-mode.test.mjs`：`tests 6 · pass 6 · fail 0`。
3. `node prompt-fixture/run.mjs --dry-run --copies baseline,demo`：HEAD worktree 与改后同一条结构性红（`assembled copy differs from assemblePrompt("engineering")` at character 45969 → 46229，`copy="{{knowledge:doc-lookup}}…`）；根在 `assembleCopyAt` 不做展开，baseline 已红，非本批引入。

**门读数**：`DOC-CHECK GATE: PASS`（十二档 prompt 面 + `test/rtm/tooling.md`，gate 模式，本轮）。

**本批新债**：0 条（本批无新债）。

**沉默清单核对**：未删档；`src/` 下零 `.mjs` 改；`test/` 树两档按集成增量只改断言串；新建仅 `knowledge/batch-cycle-register.md` 一档（另两处错误路径档已自删，净零）。

## §6 验证与收口（父代理）

**收口面（2026-11-24，本批 = 批次循环提示词收拢，案行 #2）**

- **九档落成**：① `knowledge/batch-cycle-register.md` 新建（七条规则名 × 消费面）；② `common.md` 第 116 行 `{{knowledge:batch-cycle-register}}`；③ `persona-engineering.md` 第 209 行标题改逐字；④ 八档勾要（`discipline-engineering`、`knowledge/tool-batch` / `tool-batch-eng-designer` / `tool-batch-eng-coder` / `tool-batch-review`；`knowledge/project-records`；`persona-eng-designer`；`persona-eng-coder`）；⑤ `discipline-engineering.md` 第 207 行、第 252 行；⑥ `discipline-normal.md` 第 52 行、第 97 行；⑦ `test/rtm/tooling.md` 50-9 断言③；⑧ `test/integration/tiny-mode.test.mjs` 的 `sectionOf` 实参与 `assert` 报文。
- **回读读数**：`node --test test/integration/tiny-mode.test.mjs` = `ℹ tests 6 / pass 6 / fail 0`；`git diff --cached --stat` 五档：`tiny-mode.test.mjs` 4 行、`tooling.md` 2 行、`discipline-engineering.md` 9 行、`discipline-normal.md` 2 行、`persona-engineering.md` 3 行。
- **落地核对**：**1 条** —— `docs/core/design/BATCH-RECORD.md` §4.5 落点表第 269 行仍写旧标题 `## Batch-record lifecycle (six rules)` 作为主节落点，与实现后第 209 行标题 `## Batch cycle (one authority section: the loop, its gates, its authors)` 不一致。承接：下一设计修轮（记账候选，未开行）。
- **本批新债**：0 条开行。
- **未提交**：本会话 `.mjs`、prompt 面、design 档均未 commit。
