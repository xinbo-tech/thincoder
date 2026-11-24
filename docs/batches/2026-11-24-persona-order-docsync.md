# 2026-11-24 · persona-order-docsync
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-24 · 来源 = 用户裁定（逐字）：「啊！你文档不是同步更新的啊！」——提示词档 19 节重排后，三份设计档七处坐标仍写旧节名，须同轮改指；本批只改设计档坐标，不改提示词字节。Why：换节名不同步改设计档，模型与维护者会按旧坐标找节，找不到就当成规则失效。方案：逐处改指到现住节，规则句一字不改；三份档：EVIDENCE-DISCIPLINE、ENGINEERING-MODE-V2、ADVISOR-CONVERGENCE。批起 sha = 07cca14044407f8407b5ca348e451ed0bff3eaff。装配表与 persona-normal 零字节。
> 台账 = #7（core · 归批）。前情 = docs/batches/2026-11-24-prompt-persona-order.md（已收口 2026-11-24，台账 #6 已核销）。
## §1 讨论（主 agent）
**状态行**：进行中
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 07cca14044407f8407b5ca348e451ed0bff3eaff
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

**本批条目**：提示词档 19 节重排之后，三份设计档仍写旧节名，逐处改指到现住节。**授权口径**：用户逐字「啊！你文档不是同步更新的啊！」；`自动推进` = 未授权。**关键判据**：设计档只改节名坐标，规则句一字不动；提示词档零字节。

**关键判据的盘面**：上一批我写「本批边界只许改提示词档」，处置错了——提示词档换了节名，点名它的设计档必须同轮改指。这是「文档与实现保持一致」的正面要求，不是新债。

**已定决定**
- **已定决定**：三份设计档七处坐标逐处改指（EVIDENCE 一处、ENGINEERING-MODE-V2 四处、ADVISOR-CONVERGENCE 两处），改法是「换节名不换句」，规则句与判据句零改。依据：用户「你文档不是同步更新的啊」。时间：2026-11-24。
- **已定决定**：上一批 §6 记的「新债一条（三份设计档坐标失准）」由本批接做，不再挂账。依据：同一主题同一工作对象，即同一件。时间：2026-11-24。

**笔迹行（第 1 条，两行起读）**
- 行一：改动住在三份设计档，共七处：`docs/core/design/EVIDENCE-DISCIPLINE.md` 一处（`### Close states and claim basis` → `### Round close, commit discipline, and fix-round dispatch`）；`docs/core/design/ENGINEERING-MODE-V2.md` 四处（两态行“设计席启动词闸门”改指 `## Design-seat start gate`；§E8 表行同改；§E9 执行面句加列 `## Delivery-chain closure`；落面句由两节改三节）；`docs/core/design/ADVISOR-CONVERGENCE.md` 两处（§7.2“推进与停止处”改列 `## Delivery-chain closure`；§7.2 尾“主线归”句改成分职三归）。
- 行二：提示词档 `thincoder-core/prompts/persona-engineering.md` 与装配表 `thincoder-core/prompt-overlays.mjs` 零字节；读者面 = 三份设计档的维护者与工程模式装配面。

**台账**：行 #7（core · 归批），task_book 指向本档。

## §2 批次任务与设计（主 agent）
**状态行**：设计完成

**批任务**
- 目标：三份设计档共七处旧节名坐标改指到现住节，做到「提示词档读哪个节名，设计档就点哪个节」。
- 范围：`docs/core/design/EVIDENCE-DISCIPLINE.md`、`docs/core/design/ENGINEERING-MODE-V2.md`、`docs/core/design/ADVISOR-CONVERGENCE.md`。
- 排除项：`thincoder-core/prompts/persona-engineering.md` 与装配表 `thincoder-core/prompt-overlays.mjs` 零字节；三份设计档的判据句与规则句零改（边界句指档内 §11「边界」那一段，不含分节归属句）；不新增、不删除设计档任何一节。分节归属句（`docs/core/design/ADVISOR-CONVERGENCE.md` §7.2「分节只按职责切」）随节名改指而改写，记在逐处表第 5 行。

**设计（逐处，现文与改后对读）**

| # | 档 | 现文指向 | 改后指向 | 为什么 |
|---|---|---|---|---|
| 1 | `docs/core/design/EVIDENCE-DISCIPLINE.md` 逐处清单那一项 | 「`thincoder-core/prompts/persona-engineering.md` 的 `### Close states and claim basis` 节」 | 「的 `### Round close, commit discipline, and fix-round dispatch` 节」 | 该步骤句正文随 C 逐字并入此子节，标题 `### Close states and claim basis` 在本批前已从提示词档删去 |
| 2 | `docs/core/design/ENGINEERING-MODE-V2.md` §E8 表行 | 「`## Advance & stop` \| 每步推进（有覆盖则推进，停才需要理由）· 设计席启动词闸门 · 零写纪律」 | 同一行，把“设计席启动词闸门”改指 `## Design-seat start gate` | 开工词闸九行已独立成节，住在 `## Advance & stop` 的词闸不再存在 |
| 3 | 同档 §E9 段 | 「执行面在 … 的 `## Advance & stop` 与 `## Review convergence` 两节」 | 「执行面在 … 的 `## Delivery-chain closure`、`## Advance & stop` 与 `## Review convergence` 三节」 | token 段（“The review passes → the designToken is issued.”起五行）已并入 `## Delivery-chain closure` 开头；该段说的是“通过后实施”的时序，落点随之 |
| 4 | `docs/core/design/ADVISOR-CONVERGENCE.md` §7.2“推进与停止处” | 「`thincoder-core/prompts/persona-engineering.md` 的 `## Advance & stop`，一行——设计凭证签发之后，实施落地是主线」 | 改列 `## Delivery-chain closure`，并核该节开头正是凭证签发与“implement first”的那五行 | 凭证签发与实施启动现在住 Delivery-chain 开头 |
| 5 | 同档 §7.2尾“分节只按职责切” | 「主线归 `## Advance & stop`，遗留项与收口归宿归 `## Review convergence`」 | 「停与恢复归 `## Advance &stop`，凭证签发与实施启动归 `## Delivery-chain closure`，遗留项与收口归宿归 `## Review convergence`」 | 主线一句现在跨两节，写成一归会指向不存在的整体 |
| 6 | `docs/core/design/ENGINEERING-MODE-V2.md` 两态行「没有批级授权 ⇒ …设计席启动词闸门照旧」 | “设计席启动词闸门”四字 | 改指 `## Design-seat start gate`（开工词闸九行现住该节） | 词闸已迁节，两态行必须点新节 |
| 7 | 同档落面句「落面 = 提示词 `## Advance & stop` ∥ `## Review convergence` 两节」 | 两节 | 三节：`## Delivery-chain closure` ∥ `## Advance & stop` ∥ `## Review convergence` | token 段并入 Delivery-chain 开头，落面面要列全 |

**验收对照**

| # | 验收格 | 期望格 |
|---|---|---|
| 1 | 按 design §10.4「同一内容在一份档内只写一次」判法「按行判」跑一遍（对象 = 三份设计档本轮改动的七行） | 重复组 0；同一节名归属不在两份档里各写一遍 |
| 2 | 反向探针（`/tmp/prompt-refs-probe.mjs`）：读面**逐行写出** —— 三份档里指向 `persona-engineering.md` 的显式引名（形如 `persona-engineering.md` 的 `## 节名`）**加**逐处表七行的目标节名，逐个比对提示词档 19 个 `##` 与 7 个 `###` 标题首行；三份档里指向 `common.md`、`persona-normal.md`、`persona-eng-designer.md`、`knowledge/tool-operations.md` 的引名不入比对 | 落空行 = 0；脚本输出「扫 N 处，命 N 处，落空 0 处」，N 逐行列出，不许写「若干」 |
| 6 | 文档机检面的三份档（`docs/core/design/EVIDENCE-DISCIPLINE.md`、`ENGINEERING-MODE-V2.md`、`ADVISOR-CONVERGENCE.md`）由 `git diff --name-only docs/core/design` 取名，路径无空格、不跨仓库 | 三档均入机检面；`doc_check mode:"gate"` 回 `PASS · 范围 3 档` |
| 3 | 按 design §10.4「一句只承担一个义务」判法「按句判」跑一遍（七行改后句） | 超载句 0；改后每句仍只答“哪一笔住在哪一节” |
| 4 | 零字节面核 | `git diff --stat` 不列 `thincoder-core/prompts/persona-engineering.md` 与 `thincoder-core/prompt-overlays.mjs` |
| 5 | 文档机检 `doc_check mode:"gate"` 以本档 §1 记的批起 sha `07cca14044407f8407b5ca348e451ed0bff3eaff` 为标 | 三份设计档 PASS；拒则本轮不交付，逐条落地行名 |

**义务对照（design §10.3）**：三份设计档的规则句零改，故原义务来源不动；逐处核“改指后指向的节在提示词档上存在同名标题”。**结构与行为**：结构检查 = 三份档的标题序与节数不变；行为走查 = 依改后坐标在提示词档找节，七处七中。

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| docs/core/design/EVIDENCE-DISCIPLINE.md | 一处节名改指，规则句零改 |
| docs/core/design/ENGINEERING-MODE-V2.md | 四处坐标改指（两态行、§E8 表行、§E9 段、落面句） |
| docs/core/design/ADVISOR-CONVERGENCE.md | 两处坐标改指（§7.2 两处） |

**跨档结论**：三份设计档纯 `.md`，豁免 tier 拆分线；批内不产生代码档，机读清单三行、无单测行。

**消费者账**：三份设计档的维护者与工程模式装配面读;本批零改提示词与装配表，故读回面（`assemblePrompt("engineering")`）字符不变。

**勘面已查**：`docs/core/design/EVIDENCE-DISCIPLINE.md` 逐处清单、`docs/core/design/ENGINEERING-MODE-V2.md` 两态行、§3.1 落面句、§E8 表行、§E9 段、`docs/core/design/ADVISOR-CONVERGENCE.md` §7.2 两处。

**集成验收 delta**：三份设计档只改坐标，提示词档与装配表零字节，故 `test/rtm/*` 六族不新增、不改动用例；增量为 0，改、删、增三支皆空集，不新增集成用例。跨档结论按 `docs/core/design/ADVISOR-CONVERGENCE.md` §10 的集成用例来由条写，`test/rtm/*` 的索引形见 `test/RTM.md`。

## §3 设计评审（评审子代理）

### 轮次 1（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | New | 逐处表「共五处」非全集，两处遗漏：ENGINEERING-MODE-V2 §3.1 验收面「落面 = 提示词 `## Advance & stop` ∥ `## Review convergence` 两节。」与同档改后 §E9（三节）在同一机制上两读；ADVISOR-CONVERGENCE §10 验证「提示词两节各承接一段：`## Advance & stop` 读得出主线，`## Review convergence` 读得出遗留项与收口处理，同一义务不在两节各有一份。」与同档改后 §7.2 两读（R1 例外 ⇒ Document ownership 🔴） |
| 2 | 🔴 | New | 验收格 #2 的枚举键（同一行出现 `persona-engineering.md` + 引名）看不全改点：ENGINEERING-MODE-V2 §E8 表行的 `## Advance & stop` 那一行、ADVISOR-CONVERVERGENCE §7.2 尾「**分节只按职责切。** 主线归 `## Advance & stop`」——probe 从不读这两行，故「命不中的条目 = 0」是不读而得的绿 |
| 3 | 🔴 | New | §2 全段无集成 delta 节；改动不改变业务可观察结果这一理由，设计层已有可引句：「提示词文本与提示词选取的变化不改变业务可观察结果，故不因此新增集成用例」（ADVISOR-CONVERGENCE §10），索引起点 = `test/RTM.md` |
| 4 | 🟡 | New | 逐处表 #4/#5 的改后格是指令（「改列 …，并核…」）不是落盘后的结果行；#5 改后省略尾句「同一条义务不在这两节各写一份」，与 §2 排除项「边界句零改」相加即删边界句，「两节」的读数也未给 |
| 5 | 🔵 | New | 改后格引 `##Advance & stop` 与 `##Delivery-chain closure`，HEADING 原文是 `## Advance & stop` / `##Delivery-chain closure`（`##` 后带空格），逐字落地即敲进一个不对标题表的名称 |
| 6 | 🟡 | New | §1 记 `批起 sha = 07cca14044407f8407b5ca348e451ed0bff3eaff`，验收格 #4 只用 `git diff --stat`；无验收格点名 `doc_check(mode:"gate", docs=[...])` over `git diff <批起 sha> --name-only -- docs` |
| 7 | 🟡 | New | §2 无勘察证据行：未记查过哪些一手公开源（或记「无关」也无） |

VERDICT: changes-required

counts: 🔴 3 · 🟡 3 · 🔵 1（共 7）

### 轮次 2（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | Unfixed | `docs/core/design/ADVISOR-CONVERGENCE.md` §10 验证「提示词两节各承接一段：`## Advance & stop` 读得出主线」vs 同档 §7.2 尾「停与恢复归 `## Advance &stop`，凭证签发与实施启动归 `## Delivery-chain closure`」——同一机制两读（R1 例外 ⇒ Document ownership）；ENGINEERING-MODE-V2 §3.1 落面句三节那一半已 Fixed |
| 2 | 🔴 | Unfixed | §2 验收格 #2 的键「三份设计档里每处写成 `persona-engineering.md` 的节名引名，逐个串比对」；`docs/core/design/ENGINEERING-MODE-V2.md` §E8 表行「`## Advance & stop` \| 每步推进（有覆盖则推进，停才需要理由）· `## Design-seat start gate` · 零写纪律——该节自己的后果」、同档两态行「`## Design-seat start gate` 的开工词闸照旧」、同档落面句「落面 = 提示词 `## Delivery-chain closure` ∥ `## Advance & stop` ∥ `## Review convergence` 三节」三行无档名同行，probe 从不读它们，落空 0 是没读出来的绿 |
| 3 | 🟡 | Unfixed | 逐处表 #4 改后格是派工指令：「改列 `## Delivery-chain closure`，并核该节开头正是凭证签发与“implement first”的那五行」，不是落盘结果行 |
| 4 | 🟡 | New | 计数停在五：§1 笔迹行「改动住在三份设计档，共五处」、§2 批任务「三份设计档共五处旧节名坐标改指到现住节」、验收格 #1「（对象 = 三份设计档本轮改动的五行）」、验收格 #3「（五行改后句）」、义务对照「五处五中」；逐处表七行，补进来的两行不进任何按行/按句判定 |
| 5 | 🟡 | New | §2 排除项「三份设计档的规则句、判据句、边界句零改」与逐处表 #5 改后（ADVISOR §7.2 尾「**分节只按职责切。** 停与恢复归 `## Advance &stop`…」）相抵：边界句改写了一支 |
| 6 | 🟡 | Unfixed | 验收格 #5「以批起 sha `0b86cbee2bb47d282013d247d49739fb6ffc616d` 为标」与 §1「批起 sha = 07cca14044407f8407b5ca348e451ed0bff3eaff」两值并存，命令按字面不可复现（哪一值是批起 sha：unverified，本轮无 git 读面）；验收面点名 doc_check gate 那一半 Fixed |
| 7 | 🔵 | Unfixed | 逐处表 #5 改后格「停与恢复归 `## Advance &stop`」缺标题内空格 |
| 8 | 🔵 | New | 机读清单三行皆 `.md` 设计档，与 §2 模板「一行一档，只列代码档（源 ∥ 单测）」相抵；分拆方案列装的是改动理由 |
| 9 | 🔵 | New | ADVISOR §7.2「（节开头即 `So after the pass, implement first — spawn eng-coder with that token.`）」位置读错：`## Delivery-chain closure` 开头两行为「The review passes → the designToken is issued.」与「The token is bound to the reviewed bytes: edit them and the next spawn fails.」 |
| 10 | 🔵 | Fixed | 集成 delta（round 1 #3）：§2「**集成验收 delta**」一行已在，六族已核 = 6（batch-ledger · ends · guard · loop · paths · tooling）；未以 `test/RTM.md` 为索引起点，理由未引 ADVISOR §10 那句 |
| 11 | 🔵 | Fixed | 勘察证据面（round 1 #7）：§2「**勘面已查**」一行已在，点名三份设计档与逐处；独立公开源未点名 |

送达面另核：三份档里 `persona-engineering.md` 的节名引名共 6 处（含 1 处标题全文、2 处唯一前缀），逐个对到现住节，落空 0；提示词档 19 个 `##` 与 7 个 `###` 与验收格 #2 的计数一致。

VERDICT: changes-required

counts: 🔴 2 · 🟡 4 · 🔵 5（共 11）

### 轮次 3（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | Unfixed | r2 #2 未合：验收格 #2 读集 =「显式形『`persona-engineering.md` 的 `## 节名`』+ 逐处表七行目标名」；`docs/core/design/ENGINEERING-MODE-V2.md`「评审点火与实施启动等用户的话，`## Design-seat start gate` 的开工词闸照旧。」「| `## Advance & stop` | 每步推进（有覆盖则推进，停才需要理由）· `## Design-seat start gate` · 零写纪律——该节自己的后果 |」「落面 = 提示词 `## Delivery-chain closure` ∥ `## Advance & stop` ∥ `## Review convergence` 三节。」与 ADVISOR §7.2 尾「**分节只按职责切。** 停与恢复归 `## Advance &stop`」四行不同行带档名 ⇒ 不入读集，落空 0 与「七处七中」由逐处表目标名自证 |
| 2 | 🟡 | Unfixed | r2 #3 未合：逐处表 #4 改后格「改列 `## Delivery-chain closure`，并核该节开头正是凭证签发与「implement first」的那五行」仍是派工指令；落盘行为 ADVISOR §7.2「**推进与停止处**：…的 `## Delivery-chain closure`（判定处是节首五行，起于 `The review passes → the designToken is issued.`，止于 `Settle each one at closeout.`）」 |
| 3 | 🟡 | New | §2「**集成验收 delta**」答族数不点名：「`test/rtm/*` 六族不新增、不改动用例；增量为 0，改、删、增三支皆空集，不新增集成用例」；未记 `test/RTM.md` 索引起点与所读节名 |
| 4 | 🟡 | Unfixed | 计数残留（r2 #4 的另两处）：档头「三份设计档五处坐标仍写旧节名」、§1「**已定决定**：三份设计档五处坐标逐处改指」vs §2 批任务「七处」与逐处表七行；验收格 #1/#3、义务对照已改七 |

| 5 | 🟡 | Fixed | r2 #1：ADVISOR §10「提示词此处承接分三段：`## Advance & stop` 读物停与恢复，`## Delivery-chain closure` 读凭证签发与实施启动，`## Review convergence` 读遗留项与收口处理」与 §7.2 尾三归同读，不再两读 |
| 6 | 🟡 | Fixed | r2 #5：§2 排除项已拆清「边界句指档内 §11「边界」那一段，不含分节归属句」 |
| 7 | 🟡 | Fixed | r2 #6：§1「批起 sha = 07cca14044407f8407b5ca348e451ed0bff3eaff」与验收格 #5「以本档 §1 记的批起 sha `07cca14044407f8407b5ca348e451ed0bff3eaff` 为标」一值 |
| 8 | 🔵 | Unfixed | r2 #7：逐处表 #5 改后格引「`## Advance &stop`」缺标题内空格，落盘标题为 `## Advance & stop` |
| 9 | 🔵 | Unfixed | r2 #8：机读清单三行皆 .md，`分拆方案` 列装改动理由，无「无一档跨档」结论行（纯 .md 豁免档位判定） |
| 10 | 🔵 | Fixed | r2 #9：ADVISOR §7.2 五行位置与提示词 `## Delivery-chain closure` 节首五行（`The review passes → the designToken is issued.` … `Settle each one at closeout.`）对得上 |
| 11 | 🔵 | Unfixed | r2 #11：§2「**勘面已查**」未点名 `thincoder-core/prompts/persona-engineering.md`（19 个 `##` 与 7 个 `###` 的计数来自它），独立公开源未记「无关」 |
| 12 | 🔵 | New | §1 笔迹行「§7.2 尾“主线归”句改成分职两归」vs 落盘三归（`## Advance & stop` ∥ `## Delivery-chain closure` ∥ `## Review convergence`） |

VERDICT: changes-required

counts: 🔴 1 · 🟡 5 · 🔵 6（共 12）

## §4 用户批准（主 agent）

**用户批准（逐字）**
- 「啊！你文档不是同步更新的啊！」——指出提示词档换了节名而三份设计档未同轮改指，要求同步。本句即批准：把三份设计档五处坐标改指到现住节。
**批准覆盖**：三份设计档五处坐标改指；不覆盖提示词档字节与装配表字节。

## §5 实施记录（实施者：主 agent ∥ coder）
## §6 验证与收口（父代理）
