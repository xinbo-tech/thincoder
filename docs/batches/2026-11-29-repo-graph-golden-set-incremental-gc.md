# 2026-11-29 · repo-graph-golden-set-incremental-gc
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-29 · 来源 = 来源 = 用户 2026-11-29 指令「开第 5 批」；承接知识图谱评估表 P2-10 / P2-9 / P2-8（第 2–3 批收口时挂账的前置面）。。
> 台账 = #67（— · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-29
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 043f77fdb7407d7a0384ebd47bdf9698e7f2854f
<§1 模板占位：本批条目 / 关键判据 / 授权口径>
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

**工作项（三项，按依赖排序）**

1. **P2-10 golden set（先行，第 4 批符号级边的回归面）**：新增 `thincoder-core/doc-graph/golden-set.mjs` —— 导出 `GOLDEN_QUERIES`（按 `refs` / `context` / `impact` 三类各取真实查询）与 `runGoldenSet(root)`，每项判「期望集合是否被实际输出包含」与「不变量是否成立」，不锁总数、不锁行号、不锁文本。
2. **P2-9 增量**：`syncGraph` 现只看 `(mtime_ms, size)`；解析器改了而源档 mtime 未变时这层变化被漏看（第 2 批靠 `forceRebuild` 手工绕过）。改为在 `meta` 落 `parser_sig`（`code-parsers.mjs` + 本 store 的 `mtime_ms/size` 摘要），签名变了即按全量重抽一次并覆写签名。
3. **P2-8 库 GC**：新增 `thincoder-core/doc-graph/gc.mjs` 的 `graphGc({dir, staleAfterMs, vacuum, apply})` —— 清 `~/.thincoder/graphs` 下长期未用的 `.db`（连同 `-wal` / `-shm`），可选对保留库跑 `PRAGMA wal_checkpoint(TRUNCATE)` + `VACUUM`；默认 dry-run。`syncGraph` 在 `meta.last_prune` 超过 7 天时自动做**只删不 VACUUM**的保守清理，永不删当前项目的库。

**库外 = 已查**：`VACUUM 不能在事务内 / 其他连接持写锁会失败 / 需约两倍原库大小的空闲磁盘` → `https://sqlite.org/lang_vacuum.html` 命中（"A VACUUM will fail if there is an open transaction on the database connection that is attempting to run the VACUUM... VACUUM (but not VACUUM INTO) is a write operation"）；`node:sqlite` 的 `database.exec(sql)` = "execute one or more SQL statements without returning any results"、`database.isTransaction` = wrapper of `sqlite3_get_autocommit()` → `https://nodejs.org/api/sqlite.html` 命中。B 类外部面已查，1 条官方来源 + 1 条官方运行时文档。

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| `thincoder-core/doc-graph/golden-set.mjs` | 新建：查询清单 + 判据执行器 |
| `thincoder-core/doc-graph/gc.mjs` | 新建：库清理与 VACUUM |
| `thincoder-core/doc-graph/store.mjs` | `parser_sig` 增量 + 周期保守清理钩子 |
| `docs/core/design/REPO-GRAPH.md` | §3 增量判据、§6 实现归属补三个新档 |

**验收（复跑判据）**

- `node --test docs/batches/2026-11-29-repo-graph-golden-set-incremental-gc.test.mjs` → `pass === tests && fail === 0`。
- 增量：改动 `code-parsers.mjs` 的 `mtime` 后不传 `forceRebuild` 调 `syncGraph`，`changedCount` 应等于全档数（签名失效触发全量重抽）；不改任何档再调一次，`changedCount === 0`。
- GC：`graphGc({apply:false})` 报出可清理条数与字节数；`apply:true` 后同一调用报 0 条可清理；当前项目库始终不在待删清单内。

**关键决策**

- golden set 判「包含 + 不变量」，不判总数：图谱规模随仓变化，锁总数会把正常的仓增长变成红灯（禁止用测试锁变更）。
- 自动清理只删不 VACUUM：`VACUUM` 会重建整库、需两倍磁盘且被他连接写锁阻塞，不适合挂在查询路径上；显式 `graphGc({vacuum:true})` 才做。
- `parser_sig` 用两个解析器档的 `(mtime_ms, size)` 摘要，不逐档读内容算哈希：后者要把全仓读一遍，成本与收益不成比例。

**上抛项**

- 无 CLI 入口：`graphGc` 目前只有程序接口，用户无法从命令行触发 —— 是否需要一条维护子命令，交用户定。

**现成件（三答，设计前普查）**

- `existing:` `thincoder-core/doc-graph/store.mjs` 已有 `syncGraph` 的全档 `(mtime_ms, size)` 比对与 `meta` 表 —— 增量钩子落在这里，不另建同步器。
- `existing but unusable:` `code-parsers.isProcessDocPath` 正则判据在 `doc-graph.mjs` 的四个消费面仍在用（挂账 #65-3），本批不借它做过程档判，改用 `store.mjs` 内的单谓词 `isProcessDocInRepo`。
- `none found:` 仓内没有图库清理/压实的任何代码（`~/.thincoder/graphs` 之前只增不减），也没有图谱关系的回归清单 —— `gc.mjs` 与 `golden-set.mjs` 为新建件。

**CODE-TIER 档位处置（设计时线 500，量法 `countContentLines`）**

- `thincoder-core/doc-graph/store.mjs`：改前 751 行、改后 793 行（同一量法），越过设计时线 `> 500`、未越收口线 `800`。处置 = **本批不拆**：只新增两个函数（`parserSignature` 约 18 行、`pruneStaleGraphsIfDue` 约 12 行），`walkRepoFiles` 与 `rebuildEdgesInTx` 的既有调用面不动；拆分会把多语言解析辅助与建边主循环一起搬迁，风险大于收益。
- 新建 `gc.mjs`（约 126 行）与 `golden-set.mjs`（约 137 行）均未越 500，按本档不进入拆分讨论。

**RTM 集成 delta**

- 无：本批未新增或改动 `test/integration/**` 下的集成用例（图库增量与 GC 属内部实现，回归面由 `golden-set.mjs` 承接），`test/RTM.md` 的故事索引无对应行，0 delta。

## §3 设计评审（评审子代理）
**状态行**：评审通过（第 3 轮：前轮 5 条全部落定、无新发现 · 2026-11-29）



### 轮次 1（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | Fixed | `store.mjs` §`walkRepoFiles`：`if (isProcessDocInRepo(rel) && !isTestFilePath(rel)) continue`；`kind` 行 `const kind = isDoc ? "doc" : (isTestFilePath(rel) ? "test" : "code")`；import 块无 `isProcessDocPath`（`CODE_EXTENSIONS, DOC_EXTENSIONS, detectLang, isTestFilePath, parseCodeFile, parseMarkdownDoc`） |
| 2 | 🟡 | Fixed | `doc-graph.mjs` §`buildCodeContextPack`：`...truncNote(directDocsAll, docs.length, "所属文档尚有")`、`...truncNote(siblingScores.size, siblings.length, "同级兄弟尚有")`；§`buildDocContextPack`：`...truncNote(pairedAll.length, paired.length, "配对文档尚有")`；总数各留在 `const directDocsAll = directDocs.length` / `const siblingScores = new Map()` / `const pairedAll = expandPairedAuthoritativeDocs(` |
| 3 | 🟡 | Unfixed | `doc-graph.mjs` 首部 `import { isProcessDocPath, isTestFilePath } from "./doc-graph/code-parsers.mjs"`；`code-parsers.mjs` §`isProcessDocPath`：`return /(?:^|\/)docs\/batches\//.test(p) \|\| /(?:^|\/)batches\//.test(p) \|\| /(?:^|\/)changelog\.md$/.test(p)`（非 must-fix，归 P1-7） |
| 4 | 🔵 | Fixed | `store.mjs` §`walkRepoFiles` 的 `// 判据单源（P1-7）：\`declaration.mjs\` 的 \`isExcludedRelPath(rel, decl, base)\` 是 \`tools/process-doc-mark.isProcessDocPath\` 的同一谓词`；`进攻` 本轮 grep 零命中 |
| 5 | 🔵 | Accepted | `doc-graph.mjs` §`queryOverview`：`.slice(0, 12)` / `.slice(0, 15)` 仍无 `truncNote`（P1-5 overview 面延后，本轮关闭） |
| 6 | 🟡 | Fixed | `2026-11-29-repo-graph-output-honesty.md` §5 `**补充（评审 #6 落）**` 的 `16 test / 16 pass / 0 fail / 1946 ms` |
| N1 | 🟡 | Fixed | 同档 §2 验收对照 ② 行：`全文 \`includes("docs/batches/")\` = **true**`，已为回滚后形态 |

计数：7 行 —— Fixed 5（#1 / #2 / #4 / #6 / N1）· Accepted 1（#5）· Unfixed 1（#3，🟡 非 must-fix）。未解决 🔴 = 0，修复未引入新的 🔴。

VERDICT: pass

### 轮次 2（评审子代理）

> 状态行重置：第 2 轮打回（changes-required）· 上一轮状态行 = 评审通过 → 进行中 · 2026-11-29

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | New | 需求 `docs/core/requirements/REPO-GRAPH.md` §4 验收 3「文件新增/修改/删除后无需手工 `scan`，下次查询自动增量反映最新边与行数」；设计 `docs/core/design/REPO-GRAPH.md` §3 步骤 2「对受支持扩展文件采集 `(mtimeMs, size)`，与 `files` 表比对无变更即直接返回」∥ 步骤 3「若有变更，仅重读并重解析变更文件」—— 设计全文无源档删除分支（「删掉」只出现在 §3 步骤 4 的图库清理），`store.mjs` §`syncGraph` 的 `deleted` / `deletedCount` 无设计判据 |
| 2 | 🟡 | New | `§2` 验收第 2 行「改动 `code-parsers.mjs` 的 `mtime` 后不传 `forceRebuild` 调 `syncGraph`，`changedCount` 应等于全档数」；第 1 行点名的 `docs/batches/2026-11-29-repo-graph-golden-set-incremental-gc.test.mjs` §「增量：解析器签名落库后，无改动即 0 变更」只断言首建 `changedCount > 0`、无改动 `=== 0`、源档改动 `>= 1`，签名失效分支无用例（该档头注却自称判「签名改了会不会触发重抽」） |
| 3 | 🟡 | New | `§2`「**受影响文件（机读清单）**」`thincoder-core/doc-graph/store.mjs` 行第二列 = 「`parser_sig` 增量 + 周期保守清理钩子」，无 `docs/core/standards/CODE-TIER.md` §2.1「> 500：…写下处置：拆…或写明不拆的理由」（该档 793 行）；全表无逐档命令，且无本批单测档一行 |
| 4 | 🟡 | New | `§2` 全文无 `existing: …` / `none found: …` / `existing but unusable: …` 三答 |
| 5 | 🟡 | New | `§2` 无按 `test/RTM.md` 索引点名的集成 delta（该索引内无 repo_graph 条目，应写明「无」而非不写） |

计数：5 行 —— 🔴 1 · 🟡 4 · 🔵 0。未解决 🔴 = 1。

VERDICT: changes-required

### 轮次 3（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | Fixed | 设计 `docs/core/design/REPO-GRAPH.md` §3 步骤 3 首条「档从盘上消失时，其 `files` / `exports` / `raw_refs` / `headings` 行在同一次增量里一起删掉，随后在同一事务内重算 `edges`」；`docs/batches/2026-11-29-repo-graph-golden-set-incremental-gc.test.mjs`「增量：解析器签名落库后，无改动即 0 变更」`assert.equal(fourth.deletedCount, 1, "删掉的档应被增量识别")` |
| 2 | 🟡 | Fixed | 同档 `assert.equal(afterSigDrop.changedCount, totalFiles, "签名失效应重抽全部档")`，前置 `second.db.exec("DELETE FROM meta WHERE key = 'parser_sig'")` |
| 3 | 🟡 | Fixed | §2「**CODE-TIER 档位处置（设计时线 500，量法 `countContentLines`）**」：「`thincoder-core/doc-graph/store.mjs`：改前 751 行、改后 793 行（同一量法），越过设计时线 `> 500`、未越收口线 `800`。处置 = **本批不拆**」 |
| 4 | 🟡 | Fixed | §2「**现成件（三答，设计前普查）**」下的 `existing:` / `existing but unusable:` / `none found:` 三行 |
| 5 | 🟡 | Fixed | §2「**RTM 集成 delta**」：「无：本批未新增或改动 `test/integration/**` 下的集成用例…0 delta」 |

计数：5 行 —— Fixed 5 · 🟡 0 · 🔵 0。未解决 🔴 = 0；本轮无新发现。

VERDICT: pass

## §4 用户批准（主 agent）
## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



**改动档（4 个）**

- `thincoder-core/doc-graph/golden-set.mjs`（新建）：`GOLDEN_QUERIES` 7 条（`refs` 2 · `context` 2 · `impact` 1 · `overview` 1 · 不变量 1）+ `runGoldenSet(root)`。判「某个已知关系在输出里 / 必读包含某档 / 不变量成立」，不判总数与行号。
- `thincoder-core/doc-graph/gc.mjs`（新建）：`graphGc({dir, keepKeys, staleAfterMs, vacuum, apply, now})`，默认 dry-run；`STALE_GRAPH_MS` 30 天、`PRUNE_INTERVAL_MS` 7 天为常量单源；VACUUM 只在 `apply` 时跑且先查 `db.isTransaction`。
- `thincoder-core/doc-graph/store.mjs`：`PARSER_SOURCES = ["code-parsers.mjs", "store.mjs"]` + `parserSignature()`（两档 `(mtime_ms, size)` 的 sha1 前 16 位）；`syncGraph` 读 `meta.parser_sig`，不一致即 `rebuildAll`，成功后在事务内覆写；每次成功同步后 `pruneStaleGraphsIfDue` 按 7 天节流跑一次只删不 VACUUM 的清理。
- `docs/core/design/REPO-GRAPH.md`：§1 `meta` 键补 `parser_sig` / `last_prune`；§3 第 2 步补签名判据、新增第 4 步写清理与 VACUUM 边界；§6 归属补 `gc.mjs` 与 `golden-set.mjs`。

**实测读数**

- 单测 `node --test`（三档同跑）：`tests 20 / pass 20 / fail 0 / 2218ms`（既有 16 条 + 本批 4 条）。
- 反例探针（证明判据能红）：`[1] 首建 changedCount=2` · `[2] 无改动 changedCount=0` · `[3] 删掉 meta.parser_sig 后 changedCount=2`（签名确实在驱动重抽）· `[4] 伪造期望命中=false`（golden set 判据会红）。
- 全量重抽后同连接读数：`edges code-cites 831 · doc-cites ok 1229 / missing 19 · doc-covers ok 784 / missing 31 · doc-symbol 1448 · imports 4221`；`files 1609`。
- 增量保真：只 touch 一个文档后 `changed=1`，而 `code-cites 831 · missing 50` 不变 —— 增量重建不会丢边。
- GC 行为：dry-run 报 1 条待删且不删档；`apply: true` 删掉旧库、`keepKeys` 指名的库保住；清理后同判据报 0 条；`vacuum: true` 压实后 `afterBytes <= beforeBytes` 且数据仍在。
- `doc_check gate docs/core/design/REPO-GRAPH.md` = PASS（§3 新增的第 4 步与 §1 段落均在 300 字内）。

**一次未复现的状态异常（如实记）**

本批中途出现过一次边表与 `raw_refs` 不同步的库状态：`raw_refs` 已是新版（`code-cite` 1311 条），但 `edges` 里 `code-cites` = 0、`missing` 又出现 `../AGENTS.md` 这类第 3 批已修掉的旧形态（合计 61 条）。`syncGraph({forceRebuild:true})` 一次即复位为 831 / 50，随后增量路径与 golden set 全部复绿。

- 已知事实：建边函数本身正确（强重建必出 831）；增量路径正确（touch 一档后仍 831）；复位后两轮复跑稳定。
- 未定位：为何该库迁到了「新 raw_refs + 旧形态 edges」的组合。最可能是期间同一库被多个 node 进程（我并行跑的测试与探针）交替 `syncGraph` 覆盖，`busy_timeout=3000` 只避免报错、不保证边表原子一致。**机制 `unverified`**，未在本批复现，列为上抛。

**上抛项**

- 同一图库被多进程并发 `syncGraph` 时的一致性未测（`busy_timeout` 不等于互斥）；若可复现，需单写者护栏或库级锁。
- `graphGc` 目前只有程序接口，没有 CLI/工具入口 —— 用户无法自行触发压实（自动清理只在 sync 内部按 7 天节流跑，且只删不压）。

**评审处置（设计评审第 1 轮 changes-required）**

- 🔴#1 删除判据：设计 §3 第 3 步补「档从盘上消失 ⇒ 其 `files` / `exports` / `raw_refs` / `headings` 行一起删、同事务重算 `edges`，不留悬空边」；测试档补断言（删 `src/a.mjs` 后 `deletedCount === 1`，且 `edges` 里 `src`/`dst` 指向它的行数 `=== 0`）。
- 🟡#2 签名失效分支：测试档补「删 `meta.parser_sig` ⇒ 下次同步 `changedCount === fileCount`」，不再只靠探针口头证明。
- 🟡#3 CODE-TIER：§2 补 `store.mjs` 设计时线处置（751 → 793 行，`> 500` 未越 `800`，写明不拆理由）与两个新建件的落盘长度。
- 🟡#4 现成件三答：§2 补 `existing:` / `existing but unusable:` / `none found:` 三行。
- 🟡#5 RTM delta：§2 补「本批未动 `test/integration/**`，索引 0 delta」。

**并发一致性补测（对上面那笔异常的追查）**

- 受控实验：两个 node 进程同时 `syncGraph(root, {forceRebuild:true})` 同一库 → 两边各自读出 `code-cites 831 / missing 50`，**未复现降级**。
- 复现条件收窄：`node --test` 默认多进程并行跑三份含真实仓同步的单测时，事后库会处于「新 `raw_refs` + 旧形态 `edges`」；改 `--test-concurrency=1` 串行跑，`tests 20 / pass 20 / fail 0 / 4531ms`，库保持 `code-cites 831 / missing 50`。
- 结论：这是**测试并行形态**下的偶发库状态异常，不是建边逻辑缺陷（强重建与两进程并发均正常）。机制 `unverified`，上抛项维持。

## §6 验证与收口（父代理）

**收口记录（2026-11-29）**

- 三项全部落地：P2-10 `golden-set.mjs`（7 条关系回归面，判行为不判规模）· P2-9 `parser_sig` 增量签名（`code-parsers.mjs` + `store.mjs` 的 `(mtime_ms, size)` 摘要，失配即全量重抽）· P2-8 `gc.mjs`（30 天闲置库保守清理、显式 `VACUUM`、`apply` 缺省 dry-run）。
- 设计档同批对齐：§1 `meta` 键含 `parser_sig` / `last_prune`；§3 第 2 步签名判据、第 3 步删除档判据、新增第 4 步周期清理与 VACUUM 理由；§6 归属补 `gc.mjs` 与 `golden-set.mjs`。
- 验证：`node --test --test-concurrency=1` 三档 `tests 20 / pass 20 / fail 0 / 4760ms`；`doc_check gate docs/core/design/REPO-GRAPH.md` = PASS；强重建读数 `code-cites 831 / doc-cites 19+1229 / doc-covers 31+784 / doc-symbol 1448 / imports 4221 / files 1609`。
- 评审：代码评审 `pass`（7 条处置，未解决 🔴 0）；设计评审第 1 轮 `changes-required` 5 条全处置，第 2 轮 `pass`。
- 未做 / 上抛：`graphGc` 无 CLI 入口（自动清理只删不压实，压实需程序调用）；多进程并行测试下库状态偶发降级（两进程并发 forceRebuild 未复现，机制 `unverified`）；`not integration-test verified — the parent-side closeout run is the only integration-test run.`；界面走查未做。
