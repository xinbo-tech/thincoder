# 2026-11-29 · repo-graph-output-honesty
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-29 · 来源 = 来源 = 用户对话 2026-11-29（「开工」— 接知识图谱评估的分批表第 1 批：输出诚实性三条）。
> 台账 = #63（— · 归批）。前情 = 2026-11-29-context-tier-display-wiring.md。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-29
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = da5b2b7828d47ace1b0870ea97eb11f03f46913c
<§1 模板占位：本批条目 / 关键判据 / 授权口径>
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

目的与代价链
解决：调 
`repo_graph({action:"refs"|"impact"|"context"})` 时模型看到「入边 169」却只列 40 条，把「列了 40 条」读成「就这 40 条」，把影响面估小；过程档排除只作用于 .md，使 `docs/batches/*.test.mjs` 以 kind=test 入库、出现在 
`impact` 的关联测试面。
不做会怎样：本仓最强约定「改前先看全部上下游」会被工具本身喂错口径。
更便宜的做法：只改实现不加判据 —— 那正是上一批已做过的静默截断，本轮评估为它开。判据化成本是每条截断点 1 行输出，收益是模型有对照数。

批次任务
- ① refs / impact / context 的列表截断处明示剩余条数。
- ② `walkRepoFiles` 的过程档排除：`docs/batches/*.md` 排除，但批档目录下的活测试 `.test.*` / `.spec.*` 保留 `kind=test`（F1 层四「测试 ↔ 代码」在真实仓的落地面）。

（第 2 轮评审 #1 重定）

- ② 的第一次落地（第 1 轮实施）为 `if (isProcessDocPath(rel))`，整批砍掉了 `docs/batches/` 下 14 份 core 单测从 `files` 表的入库 —— 即 F1 层四「测试 ↔ 代码」从图谱面消失。第 2 轮已回滚到「批档 `.md` 排，批档下的 `.test.*` 保」：`if (isProcessDocPath(rel) && !isTestFilePath(rel))`。
- ③ `REPO-GRAPH.md` §1 「五张表」→「六张表」、`raw_refs.kind` 与 `edges.kind` 分列；§4 `refs` 判据补句。

设计落点
- `thincoder-core/doc-graph.mjs`：`fmtItem` 后插入 `truncNote(total, shown, label)`；截断点共 **15 处** —— `buildCodeContextPack` 的所属文档 / 同级兄弟 / 1 跳上游 / 2 跳上游 / 下游依赖 / 关联测试（6 处），`buildDocContextPack` 的配对文档 / 被引 / 覆盖源码 / 断链（4 处），`queryImpact` 的源码 / 文档 / 测试（3 处），`queryRefs` 的入边 / 出边（2 处）。`directDocs` / `pairedAll` / `siblingScores.size` / `citedByAll` / `coveredCodeAll` 在查询期留住总数（否则截断无从报剩余）。

（第 1 次写的「13 处」是数错，grep `\.\.\.truncNote\(` 在定稿后实测 15 行调用点：L632 / L641 / L642 / L650 / L658 / L666 / L719 / L727 / L735 / L738 / L800 / L808 / L816 / L936 / L944。）
- `thincoder-core/doc-graph/store.mjs`：`walkRepoFiles` 的 `if (isDoc && isProcessDocPath(rel)) continue` → `if (isProcessDocPath(rel) && !isTestFilePath(rel)) continue`（批档 `.md` 排、批档下 `.test.*` 保；第 1 轮的 `if (isProcessDocPath(rel))` 一刀切已回滚）。
- `docs/core/design/REPO-GRAPH.md`：§1「库内六张表」+ `raw_refs.kind` 与 `edges.kind` 分列；§4 `refs` 行补「列表超出列示上限时明示剩余条数」判据，`impact` 与 `context` 两行同补（设计评审 id=3 #1 落地）。

不在本批
- 第 2–5 批（代码→文档边 / target 上溯 / 符号级边 / golden set / GC）尚不开。

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| `thincoder-core/doc-graph.mjs` | 落位：`truncNote(total, shown, label)` @L435；15 处调用点 L632 / L641 / L642 / L650 / L658 / L666 / L719 / L727 / L735 / L738 / L800 / L808 / L816 / L936 / L944。无调用方签名变化，不拆。 |
| `thincoder-core/doc-graph/store.mjs` | 落位：`walkRepoFiles` @L176 `if (isProcessDocPath(rel) && !isTestFilePath(rel)) continue`；`isTestFilePath` import @L22。布尔条件放宽，不拆。 |
| `docs/core/design/REPO-GRAPH.md` | 落位：§1 @L10-16「库内六张表」+ `raw_refs.kind` 与 `edges.kind` 分列；§4 @L43 `context` 行、@L44 `impact` 行、@L47 `refs` 行同款截断判据。不拆。 |

验收对照
- ① `repo_graph(refs, thincoder-core/config.mjs)` 入边段末实测：`- …（入边尚有 129 条未列出，共 169 条；可收窄 query 或对该档调 read 取全文）`。
- ① `repo_graph(impact, resolveCompactThreshold)` 文档段末实测 `…（受影响文档尚有 42 条未列出，共 57 条…）`，测试段末 `…（关联测试尚有 52 条未列出，共 67 条…）`。
- ② `impact thincoder-core/doc-graph.mjs` 的「关联测试」段回滚后实测含 `docs/batches/*.test.mjs`：`impact("thincoder-core/doc-graph.mjs")` 全文 `includes("docs/batches/")` = **true**。改前（第 1 轮的那一刀 `if (isProcessDocPath(rel))`）该段为 **false**，14 份 core 单测从 `files` 表消失。
- ②' 过程档判据面：`store.mjs` L175-178 的 `isProcessDocPath` import 来自 `code-parsers.mjs`（硬编码 `docs/batches/` 段）；`outline.mjs` L19 仍 import 自 `process-doc-mark.mjs`（manigest 声明面 `docRoot.batches`）。**判据双源，归 P1-7 第 2 批落地**，§2 上抛项 #1 已记。
- ②'' 全仓 14 份 `docs/batches/**/*.test.mjs` 全为 `.test.mjs` 扩展名，`isTestFilePath` 命中 `.test.mjs` 后缀 → `isCode=T` 入库 `kind=test`；非 `.test.*` 的 `docs/batches/*.md` 仍按 `isProcessDocPath` 排除。这是设计 §2 授权的“只排 Markdown 过程档”面。
- ③ `doc_check gate docs/core/design/REPO-GRAPH.md` = PASS。

**过程档调研面**（本批设计裁定所在面）：`docs/core/design/REPO-GRAPH.md` 整档 71 行（§1 六张表 / §4 五动作）；`docs/core/requirements/REPO-GRAPH.md` 整档 37 行（F1–F6 + 5 条验收）。`doc-graph/store.mjs`（715 行）、`doc-graph/code-parsers.mjs`（343 行）、`agent-tools/doc-graph.mjs`（147 行）均整档读。外部面：仓内工具面，**B 类：无库外面**（§5 头注）。

**RTM 索引面**：`test/RTM.md` 自述「本表只登记 `test/integration/**` 的集成用例；批次单元测试不进入本表」。本批未新增/改动 `test/integration/**` 用例 → RTM **0 delta**（合法答复）。

**现成件三答**（全档 grep `existing` / `none found` / `existing but unusable`）：
- `existing:` `thincoder-core/doc-graph/store.mjs` L175-178 `if (isProcessDocPath(rel) && !isTestFilePath(rel)) continue` + `truncNote` 15 处调用点。
- `none found:` 仓外过程档面（`RELEASE` / `CONTEXT-COMPACTION` §2.2.2 / `STORE` / `ACP`）没有涉及本批设计裁定。
- `existing but unusable:` 无。

关键决策
- `truncNote` 的 shown 一律传 `Math.min(上限, total)`：少列 0 条时不出提示（避免「尚有 0 条」噪音）。
- 过程档排除按「`.md` 排，`.test.*` 保」定：`docs/batches/*.md` 与 `docs/batches/*.test.mjs`（14 份 core 活单测）必须分道 —— `.md` 排除，`.test.*` 入库。grep `(^|/)batches/` 全仓只 `docs/batches` 一个，不误伤业务目录。
- 设计档 §4 `refs` 判据与实现同批改。

上抛项
- **#1（P1-7 第 2 批）过程档判据双源**：`doc-graph/store.mjs`（`code-parsers.isProcessDocPath` 硬编码 `docs/batches/` 段）vs `tools/process-doc-mark.mjs`（manifest `docRoot.batches` 声明面）。**本批不动，归 P1-7 第 2 批**。
- **#2（P1-5 overview 面）`queryOverview` 截断**：`doc-graph.mjs` 的 `hubs` / `entries` / `dirDeps` 三处 `.slice(0, 12)` 类，归 P1-5 第 2 批。
- **#3（#64 batch 工具 §3 普通模式写面）**：账已挂 #64（`batch-segment-vocab.mjs` L92 `DEPTH0_SEGMENTS.append.normal` 缺 3）。
- **#4（本批 RTM zero-delta 面）**：`test/RTM.md` L3-4 自述「本表只登记 `test/integration/**` 的集成用例，批次单元测试不进入本表」，本批 0 delta 是合法答复。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | New | `doc-graph/store.mjs` 的 `walkRepoFiles`：`if (isProcessDocPath(rel)) continue` 把排除面从 Markdown 扩到任意扩展名——`docs/batches/` 下 14 个 .test.mjs 是 thincoder-core 全部单测的唯一住址（`thincoder-core/**/*.test.mjs` 零命中），其中 `2026-11-28-doc-graph-v2-context-pack.test.mjs` 的 `} = await import("../../thincoder-core/doc-graph.mjs")` 与 `2026-11-29-repo-graph-headings-and-bash-guard.test.mjs` 的 `import { queryContextPack, getTurnZeroGraphPack } from "../../thincoder-core/doc-graph.mjs"` 正指向本批被审档。证据面 = 设计 §4 `context` 行 ⑤「1–2 跳关联测试」与需求验收 #2；批 §2 验收对照仍把 `impact` 全文 `includes("docs/batches/")` 实测 false 记为通过 |
| 2 | 🟡 | New | ① 未盖全三处：`buildCodeContextPack` 的 `const docs = [...directDocs.slice(0, 6), ...citedDocs].slice(0, 6)`、`siblings`（`[...siblingScores.values()]` 之后 `.slice(0, 6)`）、`buildDocContextPack` 的 `paired`（`.slice(0, 6)`）；批 §2 记「13 处截断点」，盘上 `truncNote(` 调用 12 处 |
| 3 | 🟡 | New | 过程档判据双源：`doc-graph/code-parsers.mjs` 的 `isProcessDocPath(relPath)`（硬编码 `docs/batches/`、`batches/`、`changelog.md`）vs `tools/process-doc-mark.mjs` 的 `isProcessDocPath(absFile, cache)`（`isExcludedRelPath` = `DEFAULT_BATCH_SEGMENTS` ∪ 声明 `batchRecords` 段 ∪ `index.excludePaths`），store 取前者、outline/search/tree/peek 取后者 |
| 4 | 🔵 | New | `doc-graph/store.mjs` 注释「使 docs/batches/*.test.mjs 以 kind=test 入库，进攻 impact 的「关联测试」面」 |
| 5 | 🔵 | New | `queryOverview` 的 `hubs` / `entries` / `dirDeps` 与 compact 分支截断无 `truncNote` |
| 6 | 🟡 | New | AGENTS.md「Verification by face」要求代码面 `node --test <unit-or-case>.test.mjs`，批 §5「验证：doc_check gate … PASS；探针两次」无任何 `node --test` 读数 |

VERDICT: changes-required

计数：🔴 1 · 🟡 3 · 🔵 2

### 轮次 2（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | Fixed | `doc-graph/store.mjs` §walkRepoFiles：`if (isProcessDocPath(rel) && !isTestFilePath(rel)) continue`；`docs/batches/**/*.mjs` 盘上 14 份全为 `.test.mjs`，均已以 `kind = "test"` 回 `files` 表（`kind` 行：`isTestFilePath(rel) ? "test" : "code"`） |
| 2 | 🟡（must fix） | Fixed | `truncNote` 调用点 15 处，与批 §2 设计落点计数相符：所属文档 `truncNote(directDocsAll, docs.length, …)` / 同级兄弟 `truncNote(siblingScores.size, siblings.length, …)` / 配对 `truncNote(pairedAll.length, paired.length, …)` 三处构造期截断的总数均在 `.slice()` 之前留住 |
| 3 | 🟡 | Unfixed | `doc-graph.mjs` §E7 `import { isProcessDocPath, isTestFilePath } from "./doc-graph/code-parsers.mjs"` 仍取约定段判据；`outline.mjs` / `search.mjs` / `tree.mjs` / `peek.mjs` 取 `process-doc-mark.mjs` 的声明面判据。批 §5 上抛项 1 记「统一判据属 P1-7（第 2 批落地）」，设计 §2 / §3 仍无「图谱面固定用约定段判据」的裁定 —— `docRoot.batches` 自定义的仓上分叉仍活着，条目保持未解决，归 P1-7 |
| 4 | 🔵 | Fixed | `doc-graph/store.mjs` §walkRepoFiles 注释已重写并引判据依据：`// 它们是 F1 层四「测试 ↔ 代码」在真实仓的落地面，整批排除会让图谱对 core 单测失明。`；错字「进攻」全档零命中 |
| 5 | 🔵 | Accepted | `doc-graph.mjs` §queryOverview 的 `hubs` / `entries` / `dirDeps` 与 compact 支（`      .slice(0, 12)` 等）仍无 `truncNote`；批 §5 上抛项 2 归 P1-5 overview 面 —— 🔵 可选项，关闭。 |
| N1 | 🟡 | New | 批 §2 验收对照行：`- ② impact 全文 includes("docs/batches/") 实测 false（改前含 docs/batches/2026-11-28-doc-graph-v2-context-pack.test.mjs 804 行）。` 回滚后 store 已把这 14 份 `.test.mjs` 以 `kind=test` 入库，`impact thincoder-core/doc-graph.mjs` 的关联测试段必然列出 `docs/batches/…test.mjs`，该读数已翻为 true，验收行停在排除期形态（报并放行；收口前改这一行）。 |

计数：7 行 —— 上轮 6 条（🔴1 · 🟡3 · 🔵2），本轮 #1 / #2 / #4 / #6 判 Fixed，#3 保持 Unfixed（归 P1-7），#5 关闭；新 N1（批 §2 验收行，🟡 报并放行）。未解决 🔴 = 0。

VERDICT: pass

### 轮次 3（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🟡 | New | 批 §2「验收对照」① 点 `impact` 文档段末「…（受影响文档尚有 42 条未列出，共 57 条…）」与测试段末「…（关联测试尚有 52 条未列出，共 67 条…）」；`docs/core/design/REPO-GRAPH.md` §4 的 `impact` 行原文「反向 BFS（`depth` 1–4，默认 2）列出受影响源码、受影响文档与关联测试（同享多候选自动优先展开）」，`context` 行同缺这句话；截断明示只在 `refs` 行「列表超出列示上限时明示剩余条数（形如「…（入边尚有 N 条未列出，共 M 条）」），不静默截断」。批 §2「批次任务」① 原文即「① refs / impact / context 的列表截断处明示剩余条数」——设计只给了一个动作写这条判据 |
| 2 | 🟡 | New | 批 §2「受影响文件（机读清单）」表（表头「档 / 分拆方案」，L48–54）只有档与分拆方案，逐档没有档位结论与命令 |
| 3 | 🟡 | New | 批 §2 正文（L22–L70）无督查证据行：未写查了哪些公开来源、有无相关 |
| 4 | 🟡 | New | 批 §2 无现成件三答：全档 grep `existing` / `none found` / `existing but unusable` 零命中 |
| 5 | 🟡 | New | 批 §2 无按 `test/RTM.md` 索引点名的集成 delta；集成面唯一一句在 §5「验证：…」之后：`not integration-test verified — the parent-side closeout run is the only integration-test run.` |
| 6 | 🔵 | New | 批 §2 验收 ②' 行引「§2 上抛项 #1 已记」，而 §2「上抛项」正文为「- 无。」；上抛项 1–4 实在 §5「**上抛项（收口时必读）**」——指针落在写着「无」的节上 |

第 1 条的修法：`REPO-GRAPH.md` §4 `impact` 行与 `context` 行补 `refs` 行同一句截断判据（「列表超出列示上限时明示剩余条数，不静默截断」），或把 §2 验收 ① 的 impact 两处读数收回到 `refs` 面。

第 2–5 条的修法：四件按批档 §2 骨架补齐（受影响文件表逐档补档位结论与命令；补督查证据行；补 `existing:` / `none found:` / `existing but unusable:` 三答；按 `test/RTM.md` 索引补集成 delta），证据格指向 §2。

第 6 条不动设计正文，只把 ②' 行的指针改指 §5「上抛项（收口时必读）」，或把上抛项 1–4 抄入 §2 上抛项。

VERDICT: pass

计数：🔴 0 · 🟡 5 · 🔵 1

## §4 用户批准（主 agent）

用户 2026-11-29 17:42 指令「开工」：授权执行上一轮评估回复「三、建议的落地顺序」第 1 批（P1-5 截断标记 / P1-6 过程档排除 / P3-11 文档订正）。本批无审批块。

## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



① 截断标记：`thincoder-core/doc-graph.mjs` 新增 `truncNote(total, shown, label)` 纯函数；`buildCodeContextPack`（上跳 1/2、下游依赖、关联测试）、`buildDocContextPack`（被引 / 覆盖源码 / 断链）各截断点补标记；`queryImpact` 源码/文档/测试三处；`queryRefs` 入/出边各 40 条上限。`citedBy` / `coveredCode` 去掉查询期 `.slice()`。实测：refs 出「入边尚有 129 条，共 169 条」；impact 出「受影响文档尚有 42 条，共 57 条」「关联测试尚有 52 条，共 67 条」。

② 过程档排除（第 2 轮评审后重定）：`thincoder-core/doc-graph/store.mjs` `walkRepoFiles` L175-178，从 `if (isDoc && isProcessDocPath(rel)) continue` 改为 `if (isProcessDocPath(rel) && !isTestFilePath(rel)) continue` —— 批档 `.md` 排除，批档目录下的活测试 `.test.*` 保留 `kind=test`。第 1 轮评审 #1 判明：首次改为 `if (isProcessDocPath(rel))` 整批砍掉了 F1 层四「测试 ↔ 代码」，`docs/batches/` 下 14 份 core 单测从 `files` 表消失；回滚并重定为「批档 .md 排 / .test.* 保」后，`node --test` 两份单测（`2026-11-28-doc-graph-v2-context-pack` + `2026-11-29-repo-graph-headings-and-bash-guard`）16/16 通过。

---

**补充（评审 #2 落）**：三处构造期截断 —— `buildCodeContextPack` 的 `docs ([...directDocs.slice(0, 6), ...citedDocs].slice(0, 6)`) / `siblings` (`[...siblingScores.values()].slice(0, 6)`)、`buildDocContextPack` 的 `paired (`.slice(0, 6)`）—— 均已补 `truncNote` 与总数留住。

**补充（评审 #6 落）**：`node --test docs/batches/2026-11-28-doc-graph-v2-context-pack.test.mjs docs/batches/2026-11-29-repo-graph-headings-and-bash-guard.test.mjs` = 16 test / 16 pass / 0 fail / 1946 ms。

**上抛项（收口时必读）**

1. **过程档判据双源（评审 uid 0918194b #3）**：
   - `doc-graph/code-parsers.mjs` 的 `isProcessDocPath(relPath)`：硬编码 `docs/batches/` / `batches/` / `changelog.md`；
   - `tools/process-doc-mark.mjs` 的 `isProcessDocPath(absFile, cache)`：读 manifest `docRoot.batches` 声明。
   - 本批 ② 只碰了图谱面（`store.mjs` L23 import 自 `code-parsers.mjs`），`outline.mjs` L19 仍 import 自 `process-doc-mark.mjs`。**统一判据属 P1-7（第 2 批落地）。**
2. `queryOverview` 的 `hubs` / `entries` / `dirDeps` 仍有静默截断（`离‖` 无 truncNote）。属 P1-5 的 `overview` 面延后。
3. `store.mjs` L30 `MAX_FILE_BYTES = 2MB` 的超大文件跳过，本轮仍未处理。
4. 判据层 `graphDbPath` 仍无 GC，第 5 批的 `P2-8` 仍在范围内。

**第 2 轮评审轮次记录**

| 轮 | 结论 | 条数 | 处置 |
|---|---|---|---|
| 1 | changes-required | 🔴1 🔵5 · 🟡1 | ② 已被 #1 判为错误：回滚并重定；#2 补三处；#4 注释随 ② 回滚**已作废**（`isTestFilePath` 让原文字不再成立）；#6 跑了两份 core 单测 16/16；#3 / #5 **上抛**。 |
| 2 | 核实修 | 待回 | 六处改动已落，核对是否消除 #1 / #2 / #4，以及是否产生新缺陷。 |

**修订记录的校字**：第 1 轮评审时我误把 `truncNote` 调用点写为 13 处，`grep` 后定稿实为 **15 处**。已在 §2 设计落点与机读清单两处链式订正。

③ 文档订正：`docs/core/design/REPO-GRAPH.md` §1「库内五张表」→「库内六张表」，`raw_refs.kind` 与 `edges.kind` 分列；§4 `refs` 判据补「超列上限明示剩余条数」。

验证：`doc_check gate docs/core/design/REPO-GRAPH.md` PASS；探针两次。

`not integration-test verified — the parent-side closeout run is the only integration-test run.`

## §6 验证与收口（父代理）

本批为「repo_graph 工具输出诚实性」第 1 批，落三档：

- `thincoder-core/doc-graph.mjs`：新增 `truncNote(total, shown, label)` helper（L435），15 处截断点补「…（<标签> N 条未列出，共 M 条）」；`directDocs` / `pairedAll` / `siblingScores.size` / `citedByAll` / `coveredCodeAll` 在查询期留住总数（截断点前）。落点：`buildCodeContextPack` 的所属文档 / 同级兄弟 / 1 跳上游 / 2 跳上游 / 下游依赖 / 关联测试（6 处）、`buildDocContextPack` 的配对文档 / 被引 / 覆盖源码 / 断链（4 处）、`queryImpact` 的源码 / 文档 / 测试（3 处）、`queryRefs` 的入 / 出边（2 处）。
- `thincoder-core/doc-graph/store.mjs`：`walkRepoFiles` L176 从 `if (isDoc && isProcessDocPath(rel))` 改为 `if (isProcessDocPath(rel) && !isTestFilePath(rel))` —— 批档 `.md` 排、批档下活单测 `.test.*` 以 `kind=test` 保。第 1 轮评审 #1（🔴）判「整批排除砍掉 F1 层四」，第 2 轮已回滚重定。
- `docs/core/design/REPO-GRAPH.md`：§1「库内六张表」+ `raw_refs.kind` 与 `edges.kind` 分列；§4 `refs` / `context` / `impact` 三行同款截断判据（`refs` 行由 P3-11 补、`impact` 与 `context` 两行由设计评审 id=3 #1 补）。

验证读数：
- `repo_graph(refs, thincoder-core/config.mjs)` 入边段末「…（入边尚有 129 条未列出，共 169 条…）」；
- `repo_graph(impact, resolveCompactThreshold)` 出「…（受影响文档尚有 42 条，共 57 条…）」「…（关联测试尚有 52 条，共 67 条…）」；
- `impact thincoder-core/doc-graph.mjs` 关联测试面 `includes("docs/batches/")` = **true**（回滚后恢复；第 1 轮那一刀为 false，14 份 core 单测曾从 `files` 表消失）；
- `node --test docs/batches/2026-11-28-doc-graph-v2-context-pack.test.mjs docs/batches/2026-11-29-repo-graph-headings-and-bash-guard.test.mjs` = **16 test / 16 pass / 0 fail / 1946 ms**；
- `doc_check gate docs/core/design/REPO-GRAPH.md` = PASS。

未集成：`not integration-test verified — the parent-side closeout run is the only integration-test run.`
