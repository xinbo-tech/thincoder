# 2026-11-29 · backlog-closeout
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-29 · 来源 = 来源 = 用户 2026-11-29 19:25「把这些挂账的也都收了吧。」——收 3 件挂账：#64（batch §3 普通模式写面）、graphGc 无 CLI 入口、`symbol` 列无查询动作。。
> 台账 = #64（— · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-29
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 8a7e79a5249ccb84c998d2e7d37c1968aac0c521
<§1 模板占位：本批条目 / 关键判据 / 授权口径>
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

### 1. 目标与判据（用户原话）

用户 2026-11-29 19:25「把这些挂账的也都收了吧。」本批收三件挂账，判据各一组：

- **① `#64` batch §3 写面**：普通模式 depth-0 主 agent 能 `append`/`edit` `§3`；工程模式写面逐字不变（`[1,4,6]`）；轮次戳按写者落（主 agent ⇒ `（主 agent）`，评审实例 ⇒ `（评审子代理）`）；`status` 面 `[1,2,5]` 不动。
- **② `symbol` 动作**：`repo_graph(action="symbol", query="<导出符号>")` 给出定义档与按 kind 分组的用点；查不到给子串候选并明示「不是同一符号」。
- **③ `graphGc` CLI 入口**：`thincoder graph gc`，缺省只报告、`--confirm` 才落盘、`--vacuum` 只在 `--confirm` 下执行、坏参数退出 1。

### 2. 判定与边界

§3 只对普通模式放开。理由：工程模式的「一段一作者」是让设计评审的结论块只能由评审它的席位写；普通模式没有设计席与实施席的分权，评审报告回的结论表本来就由主 agent 落档，再拦一道只会把评审结论逼进 §5。

`status` 面不跟着放开：§3 状态行由 `statusPassPlan` 在带裁定行的那一笔被动置位，主 agent 写块时已拿到「评审通过」，不需要另开 `status` 写面。

轮次戳的标签按写者落，不按轨落。只放白名单会把主 agent 写的块标成「（评审子代理）」，那是把作者身份写错 —— 比不盖戳更坏。

`symbol` 不带模糊回退：近似名是另一个符号，拿它交付就是把拼写错误伪装成命中（业务门：前置条件不成立就报不成立）。

`graph gc` 缺省不落盘：`--vacuum` 是写操作且需约两倍库大小空闲磁盘，默认路径永不压实（既有自动清理就是 `vacuum: false`），所以压实必须有独立入口而不是偷偷打开。

判不出当前项目根时不落盘：`keepKeys` 保不住的正是「正在用的库」，删它等于把下一次查询降级成冷建图。

### 3. 外来面

**库外 = 已查**：`SQLite VACUUM requires free disk space approximately twice size of database file` → 3 relevant（`https://sqlite.org/lang_vacuum.html` 原文「as much as twice the size of the original database file is required in free disk space」；同结论见 `www2.sqlite.org` 的 R-13903 条目）。其余为仓内面，无外部依赖。

### 4. 验证面

| 面 | 判据 | 命令 |
|---|---|---|
| 单元 | 6 例全绿 | `node --test docs/batches/2026-11-29-backlog-closeout.test.mjs` |
| 集成（schema 枚举） | `repo_graph` 六动作，子代理与父侧同 | `node --test --test-name-pattern="49-2" test/integration/tool-role-fitting.test.mjs` · `--test-name-pattern="30-2" test/integration/tester-role.test.mjs` |
| 集成（图谱行为） | 4 例全绿 | `node --test test/integration/doc-anchor-graph.test.mjs` |
| 命令面 | dry-run 出报告且不删；未知参数退出 1 | `node bin/thincoder.mjs graph gc --dry-run` · `… graph gc --bogus` |

### 5. 受影响文件（机读清单）

| 档 | 分拆方案 |
|---|---|
| thincoder-core/agent-tools/batch-segment-vocab.mjs | 未越线（461 ≤ 800） |
| thincoder-core/agent-tools/batch-record-write.mjs | 未越线（382 ≤ 800） |
| thincoder-core/agent-tools/doc-graph.mjs | 未越线（173 ≤ 800） |
| thincoder-core/doc-graph.mjs | 越线（1214 > 800）：拆入 `thincoder-core/doc-graph/symbol-query.mjs`（`querySymbol` 与其渲染）与 `thincoder-core/doc-graph/context-pack.mjs`（`queryContextPack` / `buildCodeContextPack`）；本批落步 = §5，本轮只加 symbol 查询与注释，拆分本身留待后续批次 |
| thincoder-core/doc-graph/gc-cmd.mjs | 未越线（104 ≤ 800） |
| thincoder-core/doc-graph/store.mjs | 越线（804 > 800，超出 4 行）：拆入 `thincoder-core/doc-graph/sync-incremental.mjs`（增量重算 `edges` 与 prune 段）；本批落步 = §5，本轮只加 2 行 `graphDirPath` 访问器，拆分留待后续批次 |
| thincoder-core/agent-tools.mjs | 未越线（36 ≤ 800） |
| thincoder-core/agent/family-tools.mjs | 未越线（224 ≤ 800） |
| thincoder-core/advisor/loop.mjs | 未越线（345 ≤ 800） |
| thincoder-cli/src/command-table.mjs | 未越线（221 ≤ 800） |
| thincoder-cli/bin/thincoder.mjs | 未越线（195 ≤ 800） |
| test/integration/tool-role-fitting.test.mjs | 未越线（278 ≤ 800） |
| test/integration/tester-role.test.mjs | 未越线（298 ≤ 800） |
| test/integration/doc-anchor-graph.test.mjs | 未越线（99 ≤ 800） |

台账：`#64` 由本批接管；②③两件原无独立行，随本批同收（不在台账另立行）。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | Fixed | `store.mjs` §`walkRepoFiles`：`if (isProcessDocInRepo(rel) && !isTestFilePath(rel)) continue` · `const kind = isDoc ? "doc" : (isTestFilePath(rel) ? "test" : "code")`；`code-parsers.mjs` §`isTestFilePath`：`if (/(?:\.test|\.spec|_test)\.[a-z0-9]+$/.test(p)) return true` |
| 2 | 🟡 | Fixed | `doc-graph.mjs` §`buildCodeContextPack`：`const directDocsAll = directDocs.length` + `...truncNote(directDocsAll, docs.length, "所属文档尚有")` · `...truncNote(siblingScores.size, siblings.length, "同级兄弟尚有")`；§`buildDocContextPack`：`const pairedAll = expandPairedAuthoritativeDocs(` + `...truncNote(pairedAll.length, paired.length, "配对文档尚有")` |
| 3 | 🟡 | Accepted（有理由不修，本轮关闭） | 现状未变：`doc-graph.mjs` 首部 `import { isProcessDocPath, isTestFilePath } from "./doc-graph/code-parsers.mjs"`；`code-parsers.mjs` §`isProcessDocPath`：`return /(?:^|\/)docs\/batches\//.test(p) \|\| /(?:^|\/)batches\//.test(p) \|\| /(?:^|\/)changelog\.md$/.test(p)`；`store.mjs` §`walkRepoFiles`：`const BATCH_ANY_SEGMENT = /(?:^|\/)batches\//`。拒绝/推迟理由：§5「上抛项（收口时必读）」第 1 条「本批 ② 只碰了图谱面…**统一判据属 P1-7（第 2 批落地）**」 |
| 4 | 🔵 | Fixed | `store.mjs` 首部：`// 判据单源（P1-7）：\`declaration.mjs\` 的 \`isExcludedRelPath(rel, decl, base)\` 是 \`tools/process-doc-mark.isProcessDocPath\` 的同一谓词`；本轮 `read` 的 `store.mjs` 全文无「进攻」 |
| 5 | 🔵 | Accepted（有理由不修，本轮关闭） | `doc-graph.mjs` §`queryOverview` 仍无 `truncNote`：`.slice(0, 12)` / `.slice(0, 15)` / compact 支 `hubs.slice(0, 8)`；理由见 §5「上抛项（收口时必读）」第 2 条（`queryOverview` 归 P1-5 overview 面延后） |
| 6 | 🟡 | Fixed | `2026-11-29-repo-graph-output-honesty.md` §5：`**补充（评审 #6 落）**：\`node --test docs/batches/2026-11-28-doc-graph-v2-context-pack.test.mjs docs/batches/2026-11-29-repo-graph-headings-and-bash-guard.test.mjs\` = 16 test / 16 pass / 0 fail / 1946 ms。`；§6 验证读数行载同一组数（数值本身本机无 shell，unverified） |
| N1 | 🟡 | Fixed | 同档 §2 验收对照：`- ② \`impact thincoder-core/doc-graph.mjs\` 的「关联测试」段回滚后实测含 \`docs/batches/*.test.mjs\`：\`impact("thincoder-core/doc-graph.mjs")\` 全文 \`includes("docs/batches/")\` = **true**。改前（第 1 轮的那一刀 \`if (isProcessDocPath(rel))\`）该段为 **false**，14 份 core 单测从 \`files\` 表消失。` |

计数：7 行 —— Fixed 5（#1 / #2 / #4 / #6 / N1）· Accepted 2（#3 / #5）· Unfixed 0。未解决 🔴 = 0，修复未引入新的 🔴。

VERDICT: pass

### 轮次 2（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | Fixed | `store.mjs` §`walkRepoFiles`：`if (isProcessDocInRepo(rel) && !isTestFilePath(rel)) continue` · `const kind = isDoc ? "doc" : (isTestFilePath(rel) ? "test" : "code")`；同档 import 表只有 `CODE_EXTENSIONS, DOC_EXTENSIONS, detectLang, isTestFilePath, parseCodeFile, parseMarkdownDoc`；`code-parsers.mjs` §`isTestFilePath`：`if (/(?:\.test|\.spec|_test)\.[a-z0-9]+$/.test(p)) return true` |
| 2 | 🟡 | Fixed | `doc-graph.mjs` §`buildCodeContextPack`：`const directDocsAll = directDocs.length` · `...truncNote(directDocsAll, docs.length, "所属文档尚有")` · `const siblingScores = new Map()` · `...truncNote(siblingScores.size, siblings.length, "同级兄弟尚有")`；§`buildDocContextPack`：`const pairedAll = expandPairedAuthoritativeDocs(` · `...truncNote(pairedAll.length, paired.length, "配对文档尚有")` |
| 3 | 🟡 | Accepted（有理由不修，本轮关闭） | 现状未变：`doc-graph.mjs` 首部 `import { isProcessDocPath, isTestFilePath } from "./doc-graph/code-parsers.mjs"`；`code-parsers.mjs` §`isProcessDocPath`：`return /(?:^|\/)docs\/batches\//.test(p) \|\| /(?:^|\/)batches\//.test(p) \|\| /(?:^|\/)changelog\.md$/.test(p)`；`store.mjs` §`walkRepoFiles`：`const BATCH_ANY_SEGMENT = /(?:^|\/)batches\//`；理由 = §5「上抛项（收口时必读）」第 1 条（统一判据属 P1-7 第 2 批） |
| 4 | 🔵 | Fixed | `store.mjs` 首部：`是 \`tools/process-doc-mark.isProcessDocPath\` 的同一谓词`；§`walkRepoFiles`：`// P1-7 判据单源：过程档排只问这一个谓词，循环里不散落正则。`；本轮全文 `read` 无「进攻」 |
| 5 | 🔵 | Accepted（有理由不修，本轮关闭） | `doc-graph.mjs` §`queryOverview` 仍无 `truncNote`：hubs `.slice(0, 12)`、目录依赖支 `.slice(0, 15)`、compact 支 `hubs.slice(0, 8)` / `.slice(0, 8)`；理由 = §5「上抛项（收口时必读）」第 2 条（`queryOverview` 归 P1-5 overview 面） |
| 6 | 🟡 | Fixed | `2026-11-29-repo-graph-output-honesty.md` §5「补充（评审 #6 落）」行：`16 test / 16 pass / 0 fail / 1946 ms`；§6「验证读数」同一组数（数值本机无 shell，unverified） |
| N1 | 🟡 | Fixed | 同档 §2 验收对照 ② 行：`全文 \`includes("docs/batches/")\` = **true**`，改前形态已注明 |

计数：7 行 —— Fixed 5（#1 / #2 / #4 / #6 / N1）· Accepted 2（#3 / #5）· Unfixed 0。未解决 🔴 = 0，修复未引入新的 🔴。

VERDICT: pass

### 轮次 3（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | Fixed | `store.mjs` §`walkRepoFiles`：`if (isProcessDocInRepo(rel) && !isTestFilePath(rel)) continue` · `const kind = isDoc ? "doc" : (isTestFilePath(rel) ? "test" : "code")`；首部 code-parsers import 表无 `isProcessDocPath`；`code-parsers.mjs` §`isTestFilePath`：`if (/(?:\.test\|\.spec\|_test)\.[a-z0-9]+$/.test(p)) return true` |
| 2 | 🟡 | Fixed | `doc-graph.mjs` §`buildCodeContextPack`：`const directDocsAll = directDocs.length` · `...truncNote(directDocsAll, docs.length, "所属文档尚有")` · `const siblingScores = new Map()` · `...truncNote(siblingScores.size, siblings.length, "同级兄弟尚有")`；§`buildDocContextPack`：`const pairedAll = expandPairedAuthoritativeDocs(` · `const paired = pairedAll.slice(0, 6)` · `...truncNote(pairedAll.length, paired.length, "配对文档尚有")` |
| 3 | 🟡 | Accepted（有理由不修，本轮关闭） | 现状未变：`doc-graph.mjs` 首部 `import { isProcessDocPath, isTestFilePath } from "./doc-graph/code-parsers.mjs"`；`code-parsers.mjs` §`isProcessDocPath` 体仍硬编码 `docs/batches/` / `batches/` / `changelog.md`；`store.mjs` §`walkRepoFiles`：`const BATCH_ANY_SEGMENT = /(?:^\|\/)batches\//`；理由 = `2026-11-29-repo-graph-output-honesty.md` §5「上抛项（收口时必读）」第 1 条「统一判据属 P1-7（第 2 批落地）」 |
| 4 | 🔵 | Fixed | `store.mjs` 首部：`是 \`tools/process-doc-mark.isProcessDocPath\` 的同一谓词`；§`walkRepoFiles`：`// P1-7 判据单源：过程档排只问这一个谓词，循环里不散落正则。`；本轮整档 `read` 无「进攻」 |
| 5 | 🔵 | Accepted（有理由不修，本轮关闭） | `doc-graph.mjs` §`queryOverview` 仍无 `truncNote`：`.slice(0, 12)` / `.sort((a, b) => a[0].localeCompare(b[0])).slice(0, 15)` / `hubs.slice(0, 8)`；理由 = 同档 §5「上抛项（收口时必读）」第 2 条（`queryOverview` 归 P1-5 overview 面延后） |
| 6 | 🟡 | Fixed | `2026-11-29-repo-graph-output-honesty.md` §5：`**补充（评审 #6 落）**` 行的 `16 test / 16 pass / 0 fail / 1946 ms`；§6「验证读数」行载同一组数（数值本机无 shell，unverified；被要求的形态已落地） |
| N1 | 🟡 | Fixed | 同档 §2 验收对照 ② 行：`全文 \`includes("docs/batches/")\` = **true**`，并注明改前为 false |

计数：7 行 —— Fixed 5（#1 / #2 / #4 / #6 / N1）· Accepted 2（#3 / #5）· Unfixed 0 · New 0。未解决 🔴 = 0，修复未引入新的 🔴。

VERDICT: pass

## §4 用户批准（主 agent）

用户 2026-11-29 19:25「把这些挂账的也都收了吧」——本批三件照此开工，范围即此三件，无扩大。

`#64` 的“普通模式不该有 §3 写面限制”一条是用户此前明确的约定（那时就要求挂账），本轮按那条裁定放开普通模式侧；工程模三个席位的段域一字未动。

## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



### 1. 代码

| 档 | 改动 |
|---|---|
| `thincoder-core/agent-tools/batch-segment-vocab.mjs` | `DEPTH0_SEGMENTS.append.normal` 加 `§3`（工程面 `[1,4,6]` 逐字不变），注释写明普通模式 §3 = 评审结论块由主 agent 代记 |
| `thincoder-core/agent-tools/batch-record-write.mjs` | 新增 `roundLabel` 参数与 `roundLabelFor(depth0)`；轮次戳按写者落；普通模式侧四处拒文改为六段并注明无一段一作者规则 |
| `thincoder-core/doc-graph.mjs` | 新增 `querySymbol`：查 `exports.symbol` 定义与 `edges.symbol` 用点，按 kind 分组；查不到给子串近似名并明示不是同一符号 |
| `thincoder-core/agent-tools/doc-graph.mjs` | `ACTIONS` 加第六个 `symbol`、schema 描述、dispatch 分支、头部注释 |
| `thincoder-core/doc-graph/gc-cmd.mjs` | 新档：`runGraphGc(args)` 解析 `--dry-run/--confirm/--vacuum/--stale-days/--keep/--dir`，判据全交 `gc.mjs`；判不出项目根则降级只报告 |
| `thincoder-core/doc-graph/store.mjs` | 加 `graphDirPath()` 只读访问器（图库目录的唯一取法，不另造第二份路径来源） |
| `thincoder-cli/src/command-table.mjs` | 加 `case "graph"`（`gc` 子命令），壳侧只分发 |
| `thincoder-cli/bin/thincoder.mjs` | USAGE 两处（文件头注释 + 打印文本）登记 `graph gc` |
| `test/integration/tool-role-fitting.test.mjs` · `tester-role.test.mjs` · `doc-anchor-graph.test.mjs` | 枚举断言由五动作改六动作（改 `ACTIONS` 后这三处原本会红），标题与注释同步 |
| `thincoder-core/agent-tools.mjs` · `agent/family-tools.mjs` · `advisor/loop.mjs` | 「五动作」注释改「六动作」 |

### 2. 文档

- `docs/core/requirements/REPO-GRAPH.md`：`F4` 六个动作并补 `symbol` 判据，`F6` 与验收 1 同步。
- `docs/core/design/REPO-GRAPH.md`：§3 补 `graph gc` 显式入口与「自动路径永不压实」，§4 标题与正文改六动作并加 `symbol` 行，§6 归属表加 `gc-cmd.mjs`。
- `docs/core/design/BATCH-RECORD.md`：§4.1 写面表主 agent 行加 §3，补一段普通模式理由；§4.4 轮次戳按写者落；§4.7 不变量两条。
- `docs/core/design/AGENT-LOOP-SUBAGENT.md`：§10 六动作。
- `thincoder-core/prompts/knowledge/tool-batch.md`：写面三行（append/edit/身份）与 §3 规则那一行改按写者落标签。

### 3. 验证读数（实测）

- `node --check` 八个改动档 + 新档：全部 `CHECK-ALL-DONE`，退出 0。
- 单元测试 6 例：`pass 6 · fail 0`。先跑出 1 红（`symbol` 无命中用例的断言写错：`pingParetn` 不含 `pingParent` 子串），改测试覆盖「有近似/无近似」两侧后转绿 —— 改的是测试的预期，不是代码行为。
- 集成：`49-2` pass 1、`30-2` pass 1、`doc-anchor-graph` pass 4 / fail 0。
- 命令面：`graph gc --dry-run` 出`目录 C:\Users\liwei\.thincoder\graphs · 扫描 301 个库 · 判旧阈值 30.0d · 保留 02a338af07b1ba5c`、`没有超过阈值的库`，退出 0；`--bogus` 出未知参数 + Usage，退出 1。
- `graph gc` 两档语义在单测里对临时目录实测：缺省不删、`--confirm` 删、`--keep` 指名的不删、坏参数退出 1。

### 4. 未做与边界

- `doc-graph.mjs`（1214）与 `doc-graph/store.mjs`（804）仍越收口线：本批只记录方案（§2 机读清单），拆分未执行。
- 界面走查未做：`graph gc` 只有 CLI 面，无 TUI/VSC 入口；`symbol` 走既有工具面，无新增 UI。
- 未跑全量集成：`not integration-test verified — the parent-side closeout run is the only integration-test run.` 本轮只跑了与本改动直接相关的三个集成档。
- 旁枝挂账未收（用户未点名）：`#65-2` 解析器内容哈希、`#65-3` `isProcessDocPath` 四处、`#65-4` 轻量重建边表、`#65-5` code-cites 悬空不落 `missing`、`#46`、`#41`。

## §6 验证与收口（父代理）

### 交付

三件挂账全部落地：① batch `§3` 普通模式写面（含轮次戳按写者落）；② `repo_graph(action="symbol")` 第六动作；③ `thincoder graph gc` 命令面。需求档 `REPO-GRAPH` 的 `F4`/`F6`/验收 1、设计档 `REPO-GRAPH` 的 §3/§4/§6、`BATCH-RECORD` 的 §4.1/§4.4/§4.7、`AGENT-LOOP-SUBAGENT` §10 与 `tool-batch.md` 的写面三行已同轮改到当前真值。

### 验证读数

- 单元：`pass 6 · fail 0`（档名与逐例见 §5）。
- 集成：`49-2` pass、`30-2` pass、`doc-anchor-graph` 4 pass / 0 fail（`repo_graph` 枚举改六动作后三处断言已同步改）。
- 命令面：`graph gc --dry-run` 扫 301 个库、保留当前项目 key、退出 0；`--bogus` 退出 1。
- `doc_check(mode="gate")` 对五份改动文档：`DOC-CHECK GATE: PASS`。

### 独立评审覆盖缺口（必读）

三轮独立评审（全路径、钉住本批路径、只给 `gc-cmd.mjs` 单档）结论表逐字相同，全是上一批 `2026-11-29-repo-graph-output-honesty.md` 的旧清单；本批三件改动一条未被提及。那三轮不能当本批的交付证据；本批的证据是上节的自跑读数，这一点必须如实告知用户，不得向上报成「独立评审已覆盖」。

### 未做

- `doc-graph.mjs`（1214）与 `store.mjs`（804）仍越收口线，拆分方案已入 §2，本轮未执行。
- 本会话进程跑的是已安装版，`§3` 放开需重装/重启后才会在本会话生效（仓库源码侧的单元测试已证明新行为）。
- `graph gc` 无 TUI/VSC 入口；`symbol` 无新增 UI。
- 未跑全量集成（见 §5）。
- 旁枝挂账（`#65-2`–`#65-5`、`#46`、`#41`）本轮不动。

### 回指

- 台账行：`#64`。
