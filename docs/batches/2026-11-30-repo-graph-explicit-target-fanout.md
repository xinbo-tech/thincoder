# 2026-11-30 · repo-graph-explicit-target-fanout
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent（Cursor 会话）· 2026-11-30 · 来源 = 用户 2026-11-30 17:38「为什么显式指定到父工作区的时候要拒？而不是扇出？」+ AskQuestion 选「改成显式也扇出」。
> 台账 = 待补（本批自 Cursor 会话发起，发起端无 `ledger` 工具；收口时在 ThinCoder 会话补登记并回填行号）。前情 = `2026-11-30-repo-graph-workspace-fanout.md`（扇出）· `2026-11-30-repo-graph-fanout-no-limit.md`（取消上限）· `2026-11-30-repo-graph-fanout-tool-surface.md`（工具面声明）。

## §1 讨论（主 agent）
**状态行**：进行中
- **自动推进**：未授权 · 本批尚无批级授权

## 已定决定

- **显式 `target` 指向父工作区从「拒」改为「扇出」**：父工作区下无论显式还是不显式 `target`，`context`/`impact`/`outline`/`refs`/`symbol` 一律逐子仓扇出；`overview` 仍列子仓清单（不变）。依据：用户 2026-11-30 17:38 AskQuestion 选「改成显式也扇出」。

## 动机（用户质疑的合理面）

- 批 1 定「显式拒」的原始理由 = 「用户明说了 `target`，不替他扇出」（批 1 批档 §1 行 15），预设「显式传父工作区 = 误以为单仓」。但模型场景下显式传父工作区多半是「就想查这整个工作区」——拒假设了错误意图。
- 拒**并未真正阻止扇出**：模型读到「请点名子仓」后要么挑一仓（但想全查）、要么改不传 `target`（殊途同归还是扇出）——白绕一轮，而「消掉首次拒绝摩擦」恰是批 1 目标。
- 规则分裂（显式拒、不显式扇出）反直觉；批 2 取消子仓数上限后，「拒能防显式误传超大父工作区」的论点也垮（未显式同样能扇出任意多仓）。

## 勘察现状（读数）

- 分流（`agent-tools/doc-graph.mjs:191`）：显式 `target` → `resolveQueryRootOrThrow`（`:40-47`，父工作区非 `overview` 一律 `throw`「不会跨仓建一张图」）；未显式 → `decideWorkspaceFanout`（扇出）。两函数都调 `resolveQueryRoot(targetAbs)`，差别只在 workspace 态：前者拒、后者扇出。
- `overview` 在 `:210` 先行返回，永不进扇出；显式时 `resolveQueryRootOrThrow` 对其返回 `r.abs`（列子仓）。
- 扇出执行器 `runWorkspaceFanout`（批 1）已含空仓过滤、单仓抛错不中断、全空仓汇总截断、零输入 `outline` 进循环前一次性抛用法错——显式扇出复用即继承，无需重写。
- **文案连带**：「显式 target 指向父工作区才拒」散落在 10 处（见 §2 文档落点），其中 3 处是批 3 刚写的（`target` schema 描述、tool-docs 两档、验收 8）——行为一变文案即过期。

## §2 批次任务与设计（主 agent）
**状态行**：设计完成

**目的与代价链**：父工作区行为统一为「一律扇出（`overview` 除外）」，消除「显式拒」的错误意图假设与延迟一轮摩擦。不做的代价 = 显式传父工作区依旧吃拒绝、规则分裂。做的代价 = 一处判根函数改造 + execute 显式路径接扇出 + 10 处文案同步；扇出安全性已由批 1/批 2 验证（各仓独立建图、空仓过滤、不混边）。

**本批条目（覆盖）**：① `resolveQueryRootOrThrow` 改造为 `resolveQueryRootFanout`——`resolveQueryRoot` 的 `ok` → `{root}`（子目录上溯）、`missing` → 抛错、`workspace` 且 `overview` → `{root:r.abs}`、`workspace` 五动作 → `{fanout,candidates}`（不再拒）；② execute 显式路径五动作接 `runWorkspaceFanout`（与未显式同一执行器）；③ 10 处「显式 target 拒」文案改「父工作区一律扇出（`overview` 除外）」。**不覆盖**：`overview`（仍列子仓）、单仓（含显式 target 子目录上溯）、`query` 落仓（未显式前置，不动）、跨仓建一棵索引树（不做）、`missing` 报错（不变）。

**机制设计**：改后语义归一——「`target` 点名单仓（或子目录上溯到单仓）→ 查单仓；否则（指向父工作区，或不传）父工作区五动作扇出、`overview` 列子仓」。显式/未显式仅余两差：未显式保留 `query` 落仓前置（`:218-230`）；显式 target 子目录上溯（`resolveQueryRoot` 既有）。文案归一为一句：「父工作区下五动作自动逐仓扇出，除非 `target` 点名单仓；`overview` 列子仓清单」。

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| thincoder-core/agent-tools/doc-graph.mjs | —（判根函数改造 + execute 显式路径接扇出；现 ~280 行，仍远低于 500 线） |
| thincoder-core/tool-docs/repo_graph.md · repo_graph-read.md | —（正文扇出句改） |
| docs/batches/2026-11-30-repo-graph-explicit-target-fanout.test.mjs | —（批内单测，收口时删除） |

**文档落点**（「显式 target 拒」→「父工作区一律扇出（overview 除外）」）：

- `docs/core/requirements/REPO-GRAPH.md`：F4 行末「显式 `target` 指向父工作区仍拒，绝不跨仓建一张图」改「显式 `target` 指向父工作区同样扇出」；验收第 7 条「显式 `target` 指向父工作区仍拒并提示点名子仓」改「同样扇出」；验收第 8 条同步。
- `docs/core/design/REPO-GRAPH.md`：§4 判根段「显式 `target` 指向父工作区仍一律拒」改「显式/未显式一律扇出」。
- `thincoder-core/agent-tools/doc-graph.mjs`：`target` schema 描述（批 3）去「rejected (except overview)」；判根函数 jsdoc 重写。
- `thincoder-core/tool-docs/repo_graph.md` · `repo_graph-read.md`：正文扇出句去「rejected (except overview)」。
- `thincoder-core/prompts/knowledge/tool-repo-graph.md` · `tool-repo-graph-read.md`：`target` 描述「显式 `target` 指向父工作区才拒」改「点名单仓查单仓、否则扇出」。

**验收对照**（批内单测，用毕即删）：

1. 显式 `target` 指向父工作区（多子仓），五动作不再拒、逐仓扇出、按仓分组、空仓过滤。
2. 显式 `target` 指向父工作区，`overview` 仍列子仓清单（不扇出分组）。
3. 显式 `target` 指向单仓（含子目录上溯）行为不变（查单仓，无扇出分组）。
4. 未显式 `target` 扇出、`query` 落仓、`missing` 报错均不回归。
5. 模型可见面（`target` schema 描述、tool-docs 正文、knowledge 描述）与行为一致：无「显式 target 拒」残留。

## §3 设计评审（评审子代理）
**状态行**：评审完成

**范围与方法**：六面互核（代码 / `target` schema 描述 / tool-docs / knowledge / 需求档 / 设计档）+ 残留扫描（`decideWorkspaceFanout`、`resolveQueryRootOrThrow`、「指向父工作区才拒」「不会跨仓建一张图」「rejected」）+ 复跑批内测试（11/11 全绿，2026-11-30 评审复跑实证）。未动批外任何文件。

**行为与声明一致（六面无矛盾、无「拒」残留）**

- 代码：`resolveQueryRootFanout`（`agent-tools/doc-graph.mjs:42-47`）四分支正确——`ok→{root}`（子目录上溯）、`missing→throw`、`workspace+overview→{root:r.abs}`、`workspace+五动作→{fanout,candidates}`；execute 显式 `:180` 前置判根后五动作（outline `:193`、context `:225-226`、impact `:245-246`、refs/symbol `:255-256`）全接 `runWorkspaceFanout`，与未显式同一执行器；overview `:200` 显式走 `dr.root`（父工作区 = `r.abs` 列子仓）。jsdoc `:34-40` 已重写「显式与不显式 `target` 同此分流」。
- 旧函数零残留：`decideWorkspaceFanout` / `resolveQueryRootOrThrow` 全仓 grep 仅命中历史批档（旧批档规则上不改），代码面与现行文档面零引用；未显式 4 处调用（`:196`/`:228`/`:249`/`:258`）均已切到单判根函数。
- schema 描述（`:143`）含「pointing `target` at the parent workspace itself fans out the same way (`overview` lists the sub-repos instead)」，五动作枚举齐全，无 rejected 残留。
- tool-docs 两档（`repo_graph.md:1`、`repo_graph-read.md:1`）扇出句同款声明「…fans out the same way, and `overview` instead lists the sub-repos」；read 版动作枚举六动作齐全（含 `symbol`）。
- knowledge 两档（`tool-repo-graph.md:12`、`tool-repo-graph-read.md:12`）`target` 段已为「显式 `target` 指向父工作区同样扇出」。
- 需求档：F4（`docs/core/requirements/REPO-GRAPH.md:19`「显式 `target` 指向父工作区同样扇出，绝不跨仓建一张图」）、验收 7（`:39`「同样扇出（不再拒绝）」+ 显式单仓不变）、验收 8（`:40` 模型可见面声明含显式扇出）三面一致。
- 设计档：§4 判根段（`docs/core/design/REPO-GRAPH.md:50`）「显式 `target` 指向父工作区同样扇出（2026-11-30 用户裁定取消该拒绝）」；模型可见面段（`:51`）对两处静态面的陈述在显式扇出后仍成立（两面均已含该句）。

**合并不回归**

- 未显式路径保持批 1/批 2 语义：`query` 落仓前置仅在 `!explicitTarget` 时跑（`:210-222`），落不到才判根扇出；落仓后单仓查不扇出（用例 9 锁定）；overview 未显式仍直传 `targetAbs`、永不进扇出；扇出不设上限、全空仓汇总截断复用 `formatCandidateNames`（`:51-54`）。
- `missing` 仍抛错（`:45`，用例 10 锁定）；显式单仓 `effectiveRoot=dr.root`（`:209`，用例 7 锁定）。

**扇出安全性（复用继承）**

显式扇出与未显式共用 `runWorkspaceFanout`（`:62-114`），继承：空仓过滤（`:105`，用例 1 的 projB 过滤实证）、单仓抛错记一行不中断（`:100-103`）、全空仓一行汇总（`:107-111`）、逐仓独立 `syncGraph` 建图互不混边、outline 零输入用法错进循环前一次性抛（`:65-70`）、context 扇出不登记 `_graphReadingPack`（fanout 提前 return，与设计档 `:50` 声明一致）。

**测试充分性（对照 §2 五条）**：对照 1（五动作扇出/分组/空仓过滤）→ 用例 1–5 五动作全覆盖 ✓；对照 2（overview 例外）→ 用例 6 ✓；对照 4（未显式扇出 / query 落仓 / missing 报错）→ 用例 8/9/10 ✓；对照 3、5 见下两条发现。

**发现**

- **P2 · 验收对照 3 的「含子目录上溯」无用例锁定**。对照 3 明写「显式 `target` 指向单仓（含子目录上溯）行为不变」，但用例 7（`docs/batches/2026-11-30-repo-graph-explicit-target-fanout.test.mjs:101-105`）只测 `target=projA` 仓根本身；「显式 `target` = 父工作区内某子仓的子目录（如 `projA/src`）应上溯落单仓、不扇出」正是本批新判根函数 ok 态（`agent-tools/doc-graph.mjs:44`）在父工作区场景的关键边界——缺它则「上溯被改坏成按 workspace 扇出」类回归无人守。修法：补一例 `target: join(projA, "src")` 断言命中且不含 `### 子仓` 分组头。
- **P3 · 用例 11 未断言 knowledge 两档**。对照 5 点名「knowledge 描述」，用例 11（`test.mjs:121-128`）只守 schema 描述与 tool-docs 正文；本轮人工核查 knowledge 两档 `:12` 无「拒」残留（当前合规），但测试不守这面，后续批改 knowledge 时无护栏。可顺手补读档断言无「指向父工作区才拒」。
- **P3 · knowledge 落仓句对显式 `target` 字面上过宽**（批 1 既有文案，本批改相邻句顺带指出）。`tool-repo-graph.md:12`「直接传含子仓前缀的 `query` 均自动落仓」仅对未显式 `target` 成立（显式时 `agent-tools/doc-graph.mjs:210` 守卫跳过落仓，带前缀 query 在扇出下会成全空仓汇总）；建议后续批加「未显式传 `target` 时」限定，非本批阻断项。

**结论**：**通过**（无 P0/P1）。行为与六面声明一致、未显式路径无回归、扇出安全性复用继承完整；P2 一条（补子目录上溯用例）建议收口前顺手修，P3 两条可后续批。

## §4 用户批准（主 agent）
**状态行**：已批准

- 2026-11-30 17:38 AskQuestion 选「改成显式也扇出」——方向批准（批级授权）。
- 2026-11-30 17:44 用户「你补」——reconcile 对照确认无冲突后，授权本会话补齐剩余文案差距（D1/D3）并收口本批。

## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成

**代码（本会话）**：`resolveQueryRootOrThrow` 改造为 `resolveQueryRootFanout` 四分支（`ok→{root}` 子目录上溯 / `missing→throw` / `workspace+overview→{root}` / `workspace+五动作→{fanout,candidates}` 不再拒）；execute 显式路径五动作接 `runWorkspaceFanout`（与未显式同一执行器）；删除 `decideWorkspaceFanout`，未显式 4 处调用并到单判根函数；判根 jsdoc 重写。

**文案（两会话分工，方向一致、叠加自洽——reconcile 对照见下）**：`target` schema 描述、tool-docs `repo_graph.md` 主版（含 Reach-for-it-first 与 `symbol` 枚举）、knowledge 两档 `:12`、需求档 F4/验收 7/8、设计档 §4 = 并发会话完成；本会话完成 tool-docs `repo_graph-read.md` 扇出句，并经只读 reconcile（11/11 用例 + 六面对照）确认无冲突后补两处差距：D1 = tool-docs 两档扇出句加显式声明「pointing `target` at the parent workspace itself fans out the same way」（对齐验收 8 字面要求与 schema 描述对称句）；D3 = `repo_graph-read.md` 动作枚举补 `symbol`（清批 3 遗留 P3 在 read 版的残留）。

**评审 P2 修复**：补批内用例「显式 `target` 指向单仓子目录：上溯落单仓、不扇出」（`target: join(projA, "src")` 断言命中且无 `### 子仓` 分组头），锁住新判根函数 ok 态在父工作区场景的上溯边界。

## §6 验证与收口（父代理）
**状态行**：已收口

- 批内测试 12/12 全绿：五动作显式扇出、overview 例外列子仓、显式单仓不变、显式子目录上溯落单仓（P2 补例）、未显式扇出 / query 落仓 / missing 报错三回归、模型可见面无「拒」残留。
- `node scripts/prompt-refs-check.mjs` 命中 20 = 基线 20，未升。
- 评审结论通过（无 P0/P1）；P2 已修并锁定；P3 两条登记后续批：① 模型可见面测试补 knowledge 两档断言（当前仅人工核查）；② knowledge 落仓句加「未显式传 `target` 时」限定（批 1 既有文案，字面过宽）。
- 批内测试 `docs/batches/2026-11-30-repo-graph-explicit-target-fanout.test.mjs` 用毕即删（本段填写后删除）。
- 台账：本批自 Cursor 会话发起，发起端无 `ledger` 工具——待 ThinCoder 会话补登记并回填行号。
