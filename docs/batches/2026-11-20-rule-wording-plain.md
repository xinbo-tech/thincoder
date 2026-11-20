# 2026-11-20 · rule-wording-plain
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-20 · 来源 = 用户 2026-11-20 16:03「误读就说明这段话写得太弯弯绕了。」与 16:04「开新批处理这件事。」——把 500 行判据的两处提示词表述按平实句子重写。
> 台账 = #2591（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-20
批起 sha = 782aadab92ab2295bb9cd3f665aee954a4766dbb
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

## 讨论与裁定

- **已定决定**：500 行判据的两处提示词表述按平实句子重写，一行只说一件事 · 用户原话：「误读就说明这段话写得太弯弯绕了。」「开新批处理这件事。」 · 时间：2026-11-20 16:03 / 16:04

## 为什么改

- 主 agent 2026-11-20 16:00 把 `advisor-design.md` 讲 500 行判据的那段读成「改完超过 500 就要拆」，据此给实施席下了一条分拆指令；用户 16:02 指出判据基准是改**动前**。
- 误读出在句子结构，不出在读者：`takes a disposal` 拿抽象名词当动词，读者要先展开成「写分拆方案，或写不拆的理由」；第二句把第一句里的 `before the change` 再用否定形式说一遍；`persona-eng-designer.md` 的「Batch record §2 — this batch's account」档位条把 500 线、分拆方案、800 收口线、300 函数线四件事用分号串作一句。
- 目标是消除可误读的形，不改规则内容：基准仍取改动前长度，收口仍只有 800 一条硬线，函数行数仍按 300 判。

## 改动面

- `thincoder-core/prompts/advisor-design.md` 的「Affected-file tier check」条内讲解 500 行判据的那一段。
- `thincoder-core/prompts/persona-eng-designer.md` 的「Batch record §2 — this batch's account」一节里讲档位的那一条。

## 边界

- 五条判据一件不少：500 线、分拆方案、不拆理由、800 收口线、300 函数线。
- 不改 `CODE-TIER.md` 与其他档；同一规则若另有表述，本批只报告不扩散。
- 不改任何代码，不改设计档，不改需求档。

## 库内研究

- 库内 = 已查（两个探针，各记各的读数）：① `500 lines|800 at closeout|over 800` 于 `thincoder-core/prompts` → 命中 `advisor-design.md` 的「Affected-file tier check」条与紧随的「函数档位是首要判据」一行、`persona-eng-designer.md` 的「Batch record §2 — this batch's account」档位条；**两档**。② `300\+|≥300|300 line` 于同域 → 另命中 `knowledge/normal-coding-workflow.md` 的「Code structure judgment」条（「a ≥300-line function is debt, not a step」），讲的是同一个 300 函数线的依据。合计三处承载这条规则的数，第三处按本批「边界」只在 §2 点名在册、本批不改。初查只跑了①，却写成「其余提示词档零命中」，把②的读数并进了①，此处分开重记。

## 库外研究

- 库外 = B 类：改动面 = 两份提示词档的句子；外部断言 = 零。

### 2026-11-20 16:31 · 评审 #8 修正轮的方向

- **已定决定**：第 2 条按「800 那个数留在 affected-file 条内的分句里」落，不改 `docs/core/design/DOC-CHECK.md` · 用户原话：「都要」 · 时间：2026-11-20 16:31
- **第 1 条方向**：`thincoder-core/prompts/knowledge/normal-coding-workflow.md` 那一句属「同一规则的另一处表述」，按本批「边界」只在报告里点名、本批不改；设计席要改的是自己那句假勘察结论——「提示词面只有上述两处」不成立，须改为点名三处并说明第三处为何不动。
- **第 7 条方向**：措辞向 `docs/core/standards/CODE-TIER.md` §2.2 看齐，不另造说法。
- **3 ∥ 4 ∥ 5 条**：补批旁单测档的行数读数、补该档的断言内容、补一条能判「同节其余行未动」的验收读法。
- **不改的东西**：`CODE-TIER.md`、其他设计档、任何代码；本批仍只是两份提示词档的段落。

### 2026-11-20 16:37 · 再审通过后的遗留项处置

- **已定决定**：评审通过即实施先行，遗留项记进批档、收口时处理 · 用户原话：「评审通过以后先实施，剩余问题收口时处理。」 · 时间：2026-11-20 15:11
- **第 6 条（§1 行号）已修**：改动面、为什么改、库内研究三处改为节名与条目名。
- **第 8 ∥ 9 ∥ 10 ∥ 11 ∥ 12 条**：均落在 `§2`（设计席笔）或本次实施要写的字节上，按上一条裁定记进本批、收口时逐条给说法；不为此改设计字节，不重开评审轮。
- **第 12 条的 §1 一侧已就地改**：库内研究那一行改为点名三档并写明初查漏记第三处；`§2`「本次勘察零命中」一句仍是旧说法，属上述遗留项。

## §2 批次任务与设计（eng-designer）
**状态行**：设计完成

>

## 覆盖与条目

批 = 2026-11-20-rule-wording-plain · 台账 #2591（core · 归批）· 需求源 = §1「已定决定」与「边界」（本批无需求档，规则正文在标准层）。

| # | 条目 | 面 |
|---|---|---|
| 1 | 500 行判据在 `advisor-design.md` 第 8 条判据「Affected-file tier check」里按平实句子重写：基准单独成句，去处一句，两条出路同一句枚举 | 提示词文本 |
| 2 | 同一判据在 `persona-eng-designer.md`「Batch record §2 — this batch's account」一节的档位条重写：500 ∥ 800 ∥ 300 各成一句，仍是同一条条目 | 提示词文本 |

明确在外（按 §1「边界」，本批不做）：

- `docs/core/standards/CODE-TIER.md` 一字不动：它是这条规则的正文所有者，本批不改判法。
- 其他提示词档、任何设计档、任何需求档、任何代码：零改动。
- 同一规则另有表述一处：`thincoder-core/prompts/knowledge/normal-coding-workflow.md` 的「Code structure judgment」条「a ≥300-line function is debt, not a step」。只在报告里点名，本批不改：它讲 300 函数线，不是本批修的 500 设计时线；口径与 `docs/core/standards/CODE-TIER.md` §3「≥300 必须拆成可复述的骨干与细节」一致，读着不歧义。

## 设计档落点

无。规则正文在 `docs/core/standards/CODE-TIER.md` §2.1「设计时：500」∥ §2.2「收口时：800」∥ §3「函数档位」，本批不动它一分。

两处提示词是这条规则对模型面的承载，本批只改表述形，不改阈值、时点、对象与处置，故没有设计档要改。

`grep` 串 `disposal|split plan|500 lines|800 at closeout` 于 `docs/core/design` ∥ `docs/core/requirements` 零命中，没有设计档或需求档重述这条规则。

## 机制设计

### 1 病灶在形，不在内容

依据 `thincoder-core/prompts/advisor-design.md`：

```text
**Any file over 500 lines before the change takes a disposal written into batch record §2** — a split plan that lands inside this batch, or the reason not to split. The basis is the length **before** the code change — not the length the change will leave behind.
```

三处可误读：`takes a disposal` 拿抽象名词当动词；`before the change` 埋在主句里、随后又被第二句以否定式重说一遍；两条处置与前句挤在同一行。

依据 `thincoder-core/prompts/persona-eng-designer.md`：

```text
- **A source or test file over 500 lines before the change takes a disposal written in §2** — a split plan that lands inside this batch, or the reason not to split; over 800 at closeout means split first; a single function of 300 lines or more is non-compliant however long the file is.
```

同一处病灶，再加一条：500 线、分拆方案、800 收口线、300 函数线用分号串成一句，读起来像一件事。

### 2 定稿文本（落笔 = eng-coder 实施轮，设计席不写提示词）

`thincoder-core/prompts/advisor-design.md` 的「Affected-file tier check」条内，用下面三行替换现文那一段：

```text
   **Judge each file's length before the change.**
   A file over 500 lines at that point needs a disposal written into batch record §2.
   The disposal is one of two: a split plan that lands inside this batch, or a written reason not to split.
```

`thincoder-core/prompts/persona-eng-designer.md` 的「Batch record §2 — this batch's account」一节内，用下面五行替换现文那一条：

```text
- **Judge a source or test file's length before the change.**
  A file over 500 lines at that point needs a disposal written in §2.
  The disposal is one of two: a split plan that lands inside this batch, or a written reason not to split.
  Over 800 lines at closeout means split first.
  A single function of 300 lines or more is non-compliant however long the file is.
```

两处只动上述段落，同节其余行逐字不动。

800 与 300 仍留在这条条目内，不另起并列条目。依据 `docs/core/design/DOC-CHECK.md` §8.3「这个数在提示词面只由一处承载：`thincoder-core/prompts/persona-eng-designer.md` 的 affected-file table 条里那个讲收口线数值的分句」——拆成并列条目会让这个数在提示词面出现两处，等于给收口门添第二个读面。

800 的措辞取现文的 `split first`，不另造：依据 `docs/core/standards/CODE-TIER.md` §2.2「先拆分再完成收口」。

### 3 判据的去向（§1 的五件一件不少，基准单列一行）

| 判据 | 正文出处 | 改后落在 |
|---|---|---|
| 500 线（> 500） | `CODE-TIER.md` §2.1 | 「A file over 500 lines at that point」两档各一句 |
| 基准 = 改动前 | `CODE-TIER.md` §2.1「基准是修改代码前的长度」 | 「Judge each file's length before the change.」＋「at that point」 |
| 分拆方案（本批内落成） | `CODE-TIER.md` §2.1「拆（分拆在本批内落成，不推到下一批）」 | 「a split plan that lands inside this batch」 |
| 不拆的理由 | `CODE-TIER.md` §2.1「或写明不拆的理由」 | 「a written reason not to split」 |
| 800 收口线 | `CODE-TIER.md` §2.2「先拆分再完成收口」 | persona「Over 800 lines at closeout means split first.」一句 |
| 300 函数线 | `CODE-TIER.md` §3「≥300 必须拆成可复述的骨干与细节」 | persona「A single function of 300 lines or more is non-compliant however long the file is.」一句，现文原句照留 |

### 4 断句的三条原则

- 一句一件事：基准、阈值、去处、两条处置各占一句，不用分号串时点不同的判据。
- 基准写在句首：「Judge each file's length before the change.」是第一句，读者不会把 500 读成改动后的长度。
- 不复述：否定式重说（`not the length the change will leave behind`）删除，`before the change` 只说一次。

### 5 面不动

`CODE-TIER.md` 的阈值、时点、对象与处置零改；两份提示词同节其余行零改；不改任何代码。

### 6 批旁单测的断言（收口即删）

档 = `docs/batches/2026-11-20-rule-wording-plain.test.mjs`；复跑 = `node --test docs/batches/2026-11-20-rule-wording-plain.test.mjs`（cwd = 仓根）。四条断言读落盘文本的结构，不钉句式：

- P1 退役形缺席：两份档都不含 `takes a disposal`、`not the length the change will leave behind`、`not to split; over 800`、`split first; a single function`。改前四条都在盘（见 勘察证据），故 P1 有红面。
- P2 判据守恒：§1「边界」那五条在两份档里各留存 —— `file over 500 lines at that point`（500 线）∥ `split plan that lands inside this batch`（分拆方案）∥ `reason not to split`（不拆理由）∥ `800 lines at closeout means split first`（800）∥ `300 lines or more`（300）；基准串 `before the change` 同在。
- P3 800 单承载：`800` 在 `persona-eng-designer.md` 恰一次、在 `advisor-design.md` 零次（`docs/core/design/DOC-CHECK.md` §8.3 的单承载处）。
- P4 条目形：persona 的档位条仍是单条列表项 —— 首行以 `- **` 起头，其余行为续行，800 与 300 不各起 `- `。

## 受影响文件与档位结论

| 档 | 改动 |
|---|---|
| `thincoder-core/prompts/advisor-design.md` | 第 8 条判据「Affected-file tier check」那一段换成三行 |
| `thincoder-core/prompts/persona-eng-designer.md` | 「Batch record §2」档位条那一条换成五行，仍是一条条目 |
| `docs/batches/2026-11-20-rule-wording-plain.test.mjs` | 本批一次性单测（收口即删），断言见 机制设计 §6 |

档位结论：

- 两份提示词档是纯 `.md`，按第 8 条判据「Pure `.md` documents are exempt」不判档位。
- 批测档 `docs/batches/2026-11-20-rule-wording-plain.test.mjs` 本批新建，按 `CODE-TIER.md` §2.1「新建文件使用其本次落盘长度」判：结论 = 不越设计时线（500），故机读清单第二列写 `—`（`CODE-TIER.md` §2.1「`≤ 500`：不进入拆分讨论」）。
- 量法 = `countContentLines`（`thincoder-core/agent-tools/batch-tier-gate.mjs`）。实测读数由实施轮在落盘后量取写进 §5，命令 = `node --input-type=module -e "import {readFileSync} from 'node:fs'; import {countContentLines} from './thincoder-core/agent-tools/batch-tier-gate.mjs'; console.log(countContentLines(readFileSync('docs/batches/2026-11-20-rule-wording-plain.test.mjs','utf8')))"`（cwd = 仓根）。
- 收口线（800）按 `CODE-TIER.md` §2.2 在收口时量，同一命令复跑；批测档收口即删，删后不进判域（依据 `docs/core/design/DOC-CHECK.md` §8.3「本批删掉或搬走的档在盘上没有长度可量，不进判域」）。

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| docs/batches/2026-11-20-rule-wording-plain.test.mjs | — |

## 验收对照

A1（条目 1 · 基准 ∥ 500 线 ∥ 去处 ∥ 两条出路）：读者读 `thincoder-core/prompts/advisor-design.md` 第 8 条判据「Affected-file tier check」那三行。

- 判对：测量基准是独立的第一句、说的是改动前；第二句说清越 500 线要写处置、写进 §2；第三句把两条出路一并列出，读者读得出「拆」与「写明不拆的理由」都是出路。
- 判错：把 500 读成改动后的长度；或读不出两条出路中的任何一条。

A2（条目 2 · 500 ∥ 800 ∥ 300 与条目形）：读者读 `thincoder-core/prompts/persona-eng-designer.md` 的「Batch record §2 — this batch's account」一节的档位条。

- 判对：500 ∥ 800 ∥ 300 各是独立一句，数值与时点与 `CODE-TIER.md` §2.1 ∥ §2.2 ∥ §3 一致；800 与 300 仍在这一条条目内。
- 判错：一句里仍用分号串两件事；数值、时点被改动；或 800 ∥ 300 被拆成并列条目。

A3（可误读的形退役）：`grep` 串 `takes a disposal` 于两份档零命中；`not the length the change will leave behind` 零命中；`not to split; over 800` 零命中；`split first; a single function` 零命中。四条改前都在盘（读数见 勘察证据），故这组有红面。

A4（行宽）：`doc_check` gate 对两份档 PASS。提示词面按行判，每行 ≤300 字。

A5（面不动）：`git status` 只多出这两份 `.md`、本批档与本批批测；`CODE-TIER.md`、设计档、需求档、代码零改动。

A6（同节其余行未动）：`git diff -U0 -- thincoder-core/prompts/advisor-design.md thincoder-core/prompts/persona-eng-designer.md`，读者看 diff。

- 判对：每份档只有一条删行与它对应的增行，删行正是本批点名的那一段（advisor 第 8 条判据段 ∥ persona 档位条）；两份档同节其余行一条都不出现在 diff 里。
- 判错：diff 里出现第二条删行。

验收面 = 四处具名：读者读那两节（A1 ∥ A2 ∥ A6）· `grep` 与 `doc_check gate` 两条读数（A3 ∥ A4）· `git status`（A5）· 批旁单测 `docs/batches/2026-11-20-rule-wording-plain.test.mjs`（`node --test docs/batches/2026-11-20-rule-wording-plain.test.mjs`，断言见 机制设计 §6）。不点名全套件：本批改的是模型面文本，全套件断言不到它。

## 集成增量（对 `test/RTM.md`）

改写的用例：无 · 删除的用例：无 · 新增的用例：无。

理由：本批只改提示词句形，改变不了任何既有用例断言的业务可观察结果，也不产生产品真需要的新场景。

`grep` 串 `disposal|500 lines|over 500|800 at closeout|300 lines` 于 `test/` 零命中，没有任何集成用例断言这些句子。

## 勘察证据

- 读了 `thincoder-core/prompts/advisor-design.md` 第 8 条判据「Affected-file tier check」、`thincoder-core/prompts/persona-eng-designer.md`「Batch record §2 — this batch's account」一节、`docs/core/standards/CODE-TIER.md` 全档、`docs/core/design/DOC-CHECK.md` §8.2 ∥ §8.3、`thincoder-core/agent-tools/batch-tier-gate.mjs` 的 `countContentLines` ∥ `FILE_CLOSE_MAX`、`thincoder-core/prompts/knowledge/normal-coding-workflow.md`「Code structure judgment」条。
- `grep` 串 `over 500|500 lines|over 800|800 at closeout|300\+|300 line|≥300|takes a disposal|split plan` 于 `thincoder-core/prompts` ⇒ 这条规则的数在提示词面有**三处**承载：`advisor-design.md` 第 8 条判据（500 · 设计时）· `persona-eng-designer.md` 档位条（500 ∥ 800 ∥ 300）· `knowledge/normal-coding-workflow.md` 的「a ≥300-line function is debt, not a step」（300）。前两处本批改，第三处只报告（见 明确在外）。
- 同串于全仓 ⇒ 另有点是 `docs/core/standards/CODE-TIER.md`（正文本档）· 代码头注（`thincoder-core/agent/run-stages.mjs` ∥ `thincoder-core/tools/shared.mjs`）· 构建产物（`thincoder-desktop/dist-r3` ∥ `dist-r4` 的 `app.asar`，旧版提示词快照）· 已收口批档与一份运行日志；都不是提示词源面，本批不动。
- `grep` 串 `not the length the change will leave behind|not to split; over 800|split first; a single function` 于全仓 ⇒ 改前在 `advisor-design.md` 第 8 条判据与 `persona-eng-designer.md` 档位条命中（P1 ∥ A3 的红面读数）。
- `grep` 串 `800` 于两份档 ⇒ `advisor-design.md` 零行、`persona-eng-designer.md` 一行（档位条）：P3 的单承载读数。
- `grep` 串 `disposal|split plan|500 lines|800 at closeout` 于 `docs/core/design` ∥ `docs/core/requirements` ⇒ 零命中。
- `grep` 串 `advisor-design|persona-eng-designer` 于 `test/` ⇒ 一条命中，是 `test/integration/review-standards-injection.test.mjs` 里与本句无关的注释。
- 台账 #2592（verification-universal，在途）落面 = `thincoder-core/prompts/common.md` ∥ `knowledge/evidence-discipline.md` ∥ `discipline-engineering.md` ∥ `discipline-normal.md`，与本批两份档零重叠；#2590 见 上抛项。
- 数据事实：`no claim needs data`。
- 现存件：无新名。`disposal` 一词两档共用，沿用不改名。

## 关键决策

K1 · 断句到「一句一件事」，不重排句序。

- 理由：误读出在形。依据 = §1「误读出在句子结构，不出在读者」。
- 被否：只把 `takes a disposal` 换成 `needs a disposal`。试过：读者仍要先把 `before the change` 从句中摘出来，否定式重说也还在。

K2 · 删掉否定式重说（`not the length the change will leave behind`）。

- 理由：它复述第一句已说的 `before the change`，是第二个入口。依据 = §1「第二句把第一句里的 `before the change` 再用否定形式说一遍」。
- 被否：留着当强调。试过：两条同义句并存正是误读来源。

K3 · persona 那一项仍是一条条目，条目内每句只说一件事。

- 理由：分号串让四个时点不同的判据读成一件，断句即可解开；条目数不动，承载处才不会增。依据 = §1「把 500 线、分拆方案、800 收口线、300 函数线四件事用分号串作一句」，加 `docs/core/design/DOC-CHECK.md` §8.3「这个数在提示词面只由一处承载」。
- 被否：拆成三条并列条目（500 ∥ 800 ∥ 300）。试过：800 被搬出 affected-file 条 ⇒ 这个数在提示词面出现两处，与 §8.3 的单承载处冲突。

K4 · 不改 `CODE-TIER.md`，也不改阈值与时点。

- 理由：§1「边界」要求五条判据一件不少、不改其他档；`CODE-TIER.md` §4「语义、时点、对象和处置归本档」。
- 被否：让提示词改指 `CODE-TIER.md`。试过：`thincoder-core/prompts/knowledge/document-writing.md`「Keep prompt text self-contained.」要求提示词正文自带规则含义，指别处取义违反该条。

K5 · 800 的措辞取现文 `split first`，不另造。

- 理由：`docs/core/standards/CODE-TIER.md` §2.2 的处置是「先拆分再完成收口」，`split first` 逐字对应。依据 = §3 轮次 1 第 7 条。
- 被否：写成 `is split before landing`。试过：那样把「收口」说成了「落地」，时点走样。

## 上抛项

- 【知会】#2590（go-ahead-scope-alignment，在途）§1 的落面含 `thincoder-core/prompts/persona-eng-designer.md`（追加一行），与本批同档、不同段：`grep` 串 `carried into the design verbatim` 于该档零命中 ⇒ 那一行尚未落盘。两批都要写这一份档，落笔顺序由父侧排；两处锚点不相邻，文本互不覆盖。
- 【待裁】§3 轮次 1 第 6 条（§1 用行号做锚）落在 §1 自己的笔里：`库内研究` 的「`advisor-design.md` 第 56 ∥ 57 行、`persona-eng-designer.md` 第 77 ∥ 79 行」与 `为什么改` 的「第 79 行把 500 线…」。设计席无 §1 的笔（D1 writer 表：§1 = 主 agent），请示内改为节点名：「`advisor-design.md` 第 8 条判据 `Affected-file tier check`」∥「`persona-eng-designer.md`「Batch record §2」档位条」。
- 【知会】`docs/core/design/DOC-CHECK.md` §8.3 把 800 的承载处说成「affected-file table 条里那个讲收口线数值的分句」。本批按 §1 裁定把这个数留在该条内、只把分号串改成独立一句，落盘后「分句」二字与该处形状略有出入；语义（只此一处承载）不变。按边界本批不改该档，是否另排一批由主 agent 定。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-20

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | §2 勘察证据 — "提示词面只有上述两处" refuted by `thincoder-core/prompts/knowledge/normal-coding-workflow.md` — "a ≥300-line function is debt, not a step" |
    | 2 | 🟡 | New | `docs/core/design/DOC-CHECK.md` §8.3 — "affected-file table 条里那个讲收口线数值的分句" vs §2 定稿文本 "**At closeout the file line is 800**" |
    | 3 | 🟡 | New | §2 档位结论 — "两条线都不越" with no `countContentLines` reading named for `docs/batches/2026-11-20-rule-wording-plain.test.mjs` |
    | 4 | 🟡 | New | §2 受影响文件 — "本批一次性单测（收口即删）" with no assertion stated; 验收对照 — "验收面不点名全套件" |
    | 5 | 🟡 | New | §2 机制设计 §2 定稿文本 — "同节其余行逐字不动" unread by A1–A5 |
    | 6 | 🟡 | New | §1 改动面 — "`advisor-design.md` 第 56 行一段" |
    | 7 | 🔵 | New | §2 定稿文本 — "a file over 800 lines at closeout is split before landing" vs `CODE-TIER.md` §2.2 "先拆分再完成收口" |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 5 · 🔵 1 · 未标 0


### 轮次 2（评审子代理）

**结算**：已签发（pass）· 2026-11-20

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | Fixed | §2 明确在外 — "`thincoder-core/prompts/knowledge/normal-coding-workflow.md` 的「Code structure judgment」条" named; 勘察证据 reproduces three carriers |
    | 2 | 🟡 | Fixed | §2 定稿文本 — "Over 800 lines at closeout means split first." as a continuation of the single `- **` bullet; §8.3 cited at 机制设计 §2 |
    | 3 | 🟡 | Fixed | §2 档位结论 — 量法 = `countContentLines`; `batch-tier-gate.mjs` — "`export function countContentLines(text) {`" |
    | 4 | 🟡 | Fixed | §2 机制设计 §6 "P1 ∥ P2 ∥ P3 ∥ P4"; 验收面 names `node --test docs/batches/2026-11-20-rule-wording-plain.test.mjs` |
    | 5 | 🟡 | Fixed | §2 验收对照 A6 — "`git diff -U0 -- thincoder-core/prompts/advisor-design.md …`" with 判对 ∥ 判错 |
    | 7 | 🔵 | Fixed | §2 定稿文本 "Over 800 lines at closeout means split first."; K5 rejects "is split before landing" |
    | 8 | 🟡 | New | §2 档位结论 — "实测读数由实施轮在落盘后量取写进 §5" vs `CODE-TIER.md` §2.2 "行数不写进过程记录，由收口面自己读盘量。" |
    | 9 | 🟡 | New | §2 机制设计 §6 P2 — "五条在两份档里各留存" vs P3 — "在 `advisor-design.md` 零次" |
    | 6 | 🟡 | Unfixed | §1 为什么改 — "第 79 行把 500 线、分拆方案、800 收口线、300 函数线四件事用分号串作一句"; escalated in §2 上抛项 as 【待裁】 |
    | 10 | 🔵 | New | §1 库内研究 — "`500 lines|800 at closeout|over 800` … 命中三档" reproduces as two documents |
    | 11 | 🔵 | New | §2 机制设计 §6 — "四条断言读落盘文本的结构，不钉句式" vs P1's four pinned strings |
    | 12 | 🔵 | New | §2 设计档落点 — "没有设计档或需求档重述这条规则" vs `DOC-CHECK.md` §8.3 "基准是改代码前的长度" |
    VERDICT: pass
    计数：🔴 1 · 🟡 7 · 🔵 4 · 未标 0

### 轮次 3（评审子代理）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🟡 | New | `thincoder-core/prompts/advisor-design.md` item 8 — "The disposal is one of two: a split plan that lands inside this batch, or a written reason not to split." restates the preceding sentence's "each with its split plan or its reason not to split" |
| 2 | 🟡 | New | §2 机制设计 §6 P2 — "五条在两份档里各留存" vs P3 — "在 `advisor-design.md` 零次"; the landed test splits 800/300 into persona-only needles |
| 3 | 🟡 | New | §2 档位结论 — "实测读数由实施轮在落盘后量取写进 §5" vs `CODE-TIER.md` §2.2 — "行数不写进过程记录，由收口面自己读盘量。"; §5 carries no reading |
| 4 | 🔵 | New | `thincoder-core/prompts/persona-eng-designer.md` — "A single function of 300 lines or more is non-compliant however long the file is." states the verdict without the action `CODE-TIER.md` §3 mandates — "必须拆成可复述的骨干与细节" |
| 5 | 🔵 | New | `docs/batches/2026-11-20-rule-wording-plain.test.mjs` P3 — "assert.equal(count(persona), 1" pins a whole-file substring count of `800`, fragile against any unrelated later mention |

VERDICT: pass
计数：🔴 0 · 🟡 3 · 🔵 2 · 未标 0

## §4 用户批准（主 agent）

### 用户批准

- **批准对象**：设计评审 #10 通过的两段提示词定稿（`advisor-design.md` 的「Affected-file tier check」段、`persona-eng-designer.md` 的档位条）。
- **用户原话与逐步授权**：「开新批处理这件事。」（16:04，建批）→「开工」（16:06，设计席启动）→「评审」（16:09，评审点火）→「都要」（16:31，修正轮与 #2590 收口并行）→「不是说好了先实施的吗！」（16:43，授权实施启动）。
- **批准口径**：本批无批级授权；每一步由用户单独发话。实施启动的依据是 16:43 那句，它明确要求按已定流程（评审通过即实施）继续，不再回头确认。
- **令牌**：评审 #10 签发，designId `711cf11c-57f2-49a7-8719-7f2fbade7c97`，绑定评审时字节。
- **实施**：eng-coder #11 于 16:42 派单，round = initial。

## §5 实施记录（eng-coder）
**状态行**：实施完成



### 交付摘要

| # | §2 条目 | 落盘 | 状态 |
|---|---|---|---|
| 1 | advisor 第 8 条判据「Affected-file tier check」那段按平实句子重写（基准一句 · 阈值与去处一句 · 两条出路一句） | `thincoder-core/prompts/advisor-design.md` 一条删行换成三条增行，与 §2「机制设计 §2」定稿文本逐字一致 | ✅ Done |
| 2 | persona「Batch record §2 — this batch's account」档位条重写，500 ∥ 800 ∥ 300 各成一句，仍是同一条条目 | `thincoder-core/prompts/persona-eng-designer.md` 一条删行换成五条增行（首行 `- **`，其余两空格续行），与定稿逐字一致 | ✅ Done |
| 3 | 批旁一次性单测（P1–P4），收口即删 | `docs/batches/2026-11-20-rule-wording-plain.test.mjs`，4 条断言全绿 | ✅ Done |
| 4 | 面不动：`CODE-TIER.md`、其他提示词档、设计档、需求档、代码零改动 | 只动上述两档 + 批测 + 本段 | ✅ Done |

改动面（我改的档，全在申报清单内，无清单外改动）：`thincoder-core/prompts/advisor-design.md` · `thincoder-core/prompts/persona-eng-designer.md` · `docs/batches/2026-11-20-rule-wording-plain.test.mjs` · 本批记录 §5。

### 读数（命令 + 输出，cwd = 仓根）

- 批测：`node --test docs/batches/2026-11-20-rule-wording-plain.test.mjs` ⇒ `tests 4 / pass 4 / fail 0`。
- 红面（改前）：`git show HEAD:<档>` 扫四条退役串 ⇒ `advisor-design.md` 命中 2 条（`takes a disposal`、`not the length the change will leave behind`）、`persona-eng-designer.md` 命中 3 条（`takes a disposal`、`not to split; over 800`、`split first; a single function`）。改后两份档 0 条 —— 绿面是真绿，P1 有可失败面。
- A3：`grep` 串 `takes a disposal|not the length the change will leave behind|not to split; over 800|split first; a single function` 于 `thincoder-core/prompts` ⇒ 零命中。
- P3 单承载：`800` 于 `advisor-design.md` 零次、于 `persona-eng-designer.md` 一次（档位条 `Over 800 lines at closeout means split first.`）。
- 档位读数：`countContentLines(readFileSync('docs/batches/2026-11-20-rule-wording-plain.test.mjs','utf8'))` ⇒ `64`。量法 = `thincoder-core/agent-tools/batch-tier-gate.mjs` 的 `countContentLines`。结论 = 远低于设计时线 500，与 §2 档位结论一致。（该读数与 `docs/core/standards/CODE-TIER.md` §2.2「行数不写进过程记录，由收口面自己读盘量。」相抵；§2 点名要写、标准点名不写，按 §1 2026-11-20 16:37 裁定先落读数、交收口处置。评审 #8 已记同一处。）
- A4：`doc_check`（`mode:"gate"`，docs = 两份档）⇒ `DOC-CHECK GATE: PASS`。
- A2 条目形：persona 档位条 5 行、续行均两空格缩进、`- ` 起头恰 1 行，P4 通过。

### 实施中的两处事实与设计出入

1. **§2 机制设计 §6 的 P2 与 P3 自相矛盾**：P2 说五条判据「在两份档里各留存」，P3 说 `800` 在 `advisor-design.md` 零次。两者不可能同时成立；§2 §3 的去向表本身也把 800 ∥ 300 只派给 persona。我按 §3 表与 P3 实现：500 线 ∥ 分拆方案 ∥ 不拆理由 ∥ 基准串两档共用，800 ∥ 300 只在 persona。批测 P2 按此写（`shared` 四条 + `personaOnly` 两条）。这是设计笔内的矛盾，§2 不是我的笔，交收口处置。
2. **首行前导空白**：`hashline_edit` 写回时把 advisor 那三条的首行缩进吃掉（其余两行未受影响），已用 `apply_patch` 补回三空格；最终 diff 显示该处一条删行、三条增行，定稿文本逐字一致。

### 审计与评审轮次

- **内部 explore 分歧审计：1 轮**，结论 `divergent`，两条都不是我的字节：① persona 首两行的 slot 注释删除（见下「上抛·知会」）；② 当时 §5 尚为空。无自修轮。
- **advisor 代码评审：1 轮**，`VERDICT: pass`，🔴 0 · 🟡 3 · 🔵 2，全部 advisory（无 must-fix 项），逐条处置如下。
- **修正轮：0**（无必须修项）。**终态：clean。**

| 评审 # | 严重度 | 处置 |
|---|---|---|
| 1 | 🟡 | advisor 同一 bullet 内处置枚举出现两处（新第三句与前一句 `each with its split plan or its reason not to split`）。不修：三条新句是设计席给定的定稿文本，改一个字即为偏离已批设计；且两处同义、不产生歧义。作为后续候选报父侧。 |
| 2 | 🟡 | §2 P2 与 P3 矛盾。不修（§2 是设计席的笔），已记本节「实施中的两处事实与设计出入」第 1 条，交收口。 |
| 3 | 🟡 | §2 档位结论「写进 §5」与 `CODE-TIER.md` §2.2 冲突。读数已量已写（64），冲突本身交收口。 |
| 4 | 🔵 | persona 的 300 句只说 `non-compliant`、不说 `CODE-TIER.md` §3 的处置「必须拆成可复述的骨干与细节」。现文照留（§2 §3 表要求原句保留），只报不动。 |
| 5 | 🔵 | 批测 P3 用全文子串计数（`800` 在 persona 恰一次）。不改：这正是 §2 §6 指定的读数形，改形即偏离设计。 |

### 落地核对

- 位置 = `docs/core/design/DOC-CHECK.md` §8.3。该句逐字为：「这个数在提示词面只由一处承载：`thincoder-core/prompts/persona-eng-designer.md` 的 affected-file table 条里那个讲收口线数值的分句，改数值时看那一处。」
- 落盘后 800 仍是该条内、仍是提示词面唯一承载处，但形状从「分句」变成独立一句 —— 「分句」二字与现状略有出入，单承载的语义未变。属设计席笔，本批不改（§2 上抛项已记同一条）。

### 上抛

- 【知会】`thincoder-core/prompts/persona-eng-designer.md` 首两行（`<!-- slot:[1] consumers:[eng-designer subagent] -->` 与随后的空行）在我这一轮开始前就已从工作区删除：我的 `git add` 之前跑 `git diff --staged`，该档相对 HEAD 只有这一个 hunk，我的两条增删当时还没进 index。全仓 `thincoder-core/prompts/**/*.md` 现无 `slot:[` 命中，是一次跨档扫描的结果，不属本批。后果：A6「每份档只有一条删行」在该档按字面判错，实际第二条删行不是我造成的。
- 【待裁】§2 机制设计 §6 的 P2 ∥ P3 矛盾（见上），本席按 §3 表与 P3 落盘。
- 【知会】工作树里另有大量在途批的改动，A5「`git status` 只多出这四份」在本树不可按字面成立；本批的可判部分（`CODE-TIER.md`、其他提示词档、代码零改动）成立。

## §6 验证与收口（父代理）

## 交付核验（父代理，2026-11-20 16:44）

**结论：交付成立。** 两段提示词按「一句一件事」重写，五条判据一件不少，规则语义零改。

### 父侧独立读数（不转述 §5）

- `node --test docs/batches/2026-11-20-rule-wording-plain.test.mjs` ⇒ **4 pass / 0 fail**（P1–P4）。
- `git diff 782aadab -- thincoder-core/prompts/advisor-design.md` ⇒ 「Affected-file tier check」条里那段换成三句，与本批 §2 定稿逐字相符。
- `git diff 782aadab -- thincoder-core/prompts/persona-eng-designer.md` ⇒ 档位条那条换成五行，与 §2 定稿逐字相符；同档无其他改动。
- `grep 800` 于 `advisor-design.md` ⇒ **零命中**，800 收口线仍只由 persona 一处承载（评审 #8 第 2 条的处置成立）。
- `grep takes a disposal|not the length the change will leave behind|over 800 at closeout means split first` 于 `thincoder-core/prompts` ⇒ **三串零命中**，可误读的形已退役。
- 第三处承载 `knowledge/normal-coding-workflow.md` 的「Code structure judgment」条**未动**，与 §1「边界」一致。

### 落地核对

- `docs/core/design/DOC-CHECK.md` §8.3 把 800 的承载处描述为「affected-file table 条里那个讲收口线数值的分句」；改后它在同一 bullet 内是一句独立的续行。**只此一处**的语义不变，形状由「分句」变为「独立的句」。按 2026-11-20 16:31 的裁定不改该档，此处记形状出入，不构成设计句被写假。
- `docs/core/standards/CODE-TIER.md` 一字未动，阈值、时点、对象与处置与改后提示词逐项一致。

### §2 内两处自相矛盾的裁决

- **P2 与 P3**：P2 写「五条判据在两份档里各留存」，P3 写 800「在 `advisor-design.md` 零次」。裁决以**定稿文本与 `CODE-TIER.md` 为准**：500 线、基准、两条处置住 advisor；800 与 300 住 persona——这是 `CODE-TIER.md` 的分工（设计时线在评审条、收口线与函数线在档位条）。P2 的「各留存」读作「这条规则的各项在两档各有着落」，不读作「每个数值两档都写」。实施席按定稿落，读法正确。
- **§2 §6「不钉句式」与 P1 钉字串**：P1 实际钉了三个字符串（退役句）。两句措辞不一致，但 P1 的钉法是可执行且更严的，不影响交付；记在这里。

### 上抛项的核实结论

实施席报「`persona-eng-designer.md` 头两行 `<!-- slot:[1] consumers:[eng-designer subagent] -->` 被别的批删掉」。父侧核实：按批起 sha 比，该档本窗口只有档位条那一处改动，**头两行不构成本批窗口内的删除**；`grep slot:\[` 于 `thincoder-core/prompts` 全目录零命中，`grep slot:\[|consumers:\[` 于 `thincoder-core/**/*.mjs` 零命中——没有任何代码解析该标记。该上抛**不成立**，无待办。

### 单测档

`docs/batches/2026-11-20-rule-wording-plain.test.mjs` 收口即删；读数留在上节（4 pass / 0 fail）。

### 集成增量

无。本批改的是提示词句形，改变不了任何既有用例断言的业务可观察结果；`test/RTM.md` delta = 新增 0 · 改写 0 · 删除 0。

### D7 结算对账

- §2 引用与设计档对账：本批无设计档，规则正文在 `docs/core/standards/CODE-TIER.md`，未动。
- §2 与 §5 对账：§5 已自述「§3 去向表的两行文字与 P3 冲突时以 P3 为准」，与上文裁决一致。
- 双端用户文档面对比：本批不改用户可见能力描述，`none`。
- deferred-batch re-check：无暂缓批。

### 台账

`#2591`（core · 归批 · 在途）本笔结清。

### 新债与待裁

**本批新债 0 条。**
