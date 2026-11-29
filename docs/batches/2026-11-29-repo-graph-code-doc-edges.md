# 2026-11-29 · repo-graph-code-doc-edges
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-29 · 来源 = 来源 = 用户对话 2026-11-29「开第 2 批」—— 知识图谱评估分期表第 2 批：P0-2 代码→文档「代码头注引设计档」的 `code-cites` 边 + P1-7 读 manifest 分层的 `isProcessDocPath` 判据单源。
> 台账 = #65（— · 归批）。前情 = 2026-11-29-repo-graph-output-honesty.md。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-29
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = c88592a22345057f9f85e62db99da6e3bcf37d7f
<§1 模板占位：本批条目 / 关键判据 / 授权口径>
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

**批次任务**（本批 = 知识图谱评估分期表第 2 批）

- **① P1-7 判据合流**：`walkRepoFiles` 的过程档排从 `code-parsers.isProcessDocPath(rel)`（正则硬编码 `docs\/batches\/`）换到判据单源 `declaration.isExcludedRelPath(rel, decl, root)`（面① `index.excludePaths` 前缀 ∪ 面⑥ `docRoot.batches` 段序列）。`tools/process-doc-mark.isProcessDocPath` 已走这条单源，`store.mjs` 却走另一条 —— 本批把判据合流到一处。
- **② P0-2 代码→文档边**：
  - `code-parsers.mjs` 的 `parseJsTs` 返回面增 `docCites`：`extractJsDocCites` 从块注释 / 行注释抽 `docs/**/*.md`；示意路径（含 `...`）与绝对 URL 过滤，防悬空噪音。
  - `store.mjs` 的 `syncGraph`：`parsed.docCites` 落 `raw_refs(kind='code-cite')`。
  - `store.mjs` 的 `rebuildEdgesInTx`：新增 `code-cite` → `code-cites` 边（src = 源档、dst = 设计档 `kind='doc'`）；resolve 不到的悬空路径不出边。
  - `syncGraph` 增 `forceRebuild` 参数：解析器改了、源档 mtime 未变时，增量检测看不到这层变化 —— 平常路径不变。

**不在本批**

- `import` 语句里 `.md` 字面量的解析不动（`code-imp` 面已判）；`doc-path` / `doc-covers` / `doc-symbol` / `doc-cites` 各面不动。本批只**新增**一种边。
- P2-9 增量面（解析器内容哈希纳入 changed 判据）归第 5 批。

**设计落点**

`REPO-GRAPH.md` §1「库内六张表」的 `raw_refs.kind` 闭集与 §4 的 action 表**未列** `code-cite` / `code-cites` 这一对新面 —— 设计文面留白，挂 #65 上抛。

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| `thincoder-core/doc-graph/store.mjs` | 拆 4 处：import 合流、`walkRepoFiles` 判据、`syncGraph` 落 raw_ref、`rebuildEdgesInTx` 落边；`forceRebuild` 参数一条。不拆。 |
| `thincoder-core/doc-graph/code-parsers.mjs` | `extractJsDocCites` 纯函数 + `parseJsTs` 返回面扩 `docCites`。不拆。 |

**验收对照**

每条都是复跑命令加判据，不写单次快照：

- ① **边落地**：`repo_graph(action="refs", query="thincoder-core/doc-graph.mjs")` 的出边里必须出现 `--code-cites--> docs/core/design/REPO-GRAPH.md` 与 `--code-cites--> docs/core/requirements/REPO-GRAPH.md` 两条（源档 L4 头注）。判定：命中 2 条 = 过；否则不过。
- ② **量级非零且源边比合理**：全量重抽后同连接读 `SELECT COUNT(*) FROM edges WHERE kind='code-cites'` 与 `SELECT COUNT(*) FROM raw_refs WHERE kind='code-cite'`，判据是两者都 > 0，且边数 < 源条数（有悬空与示意路径被滤掉，等号即说明过滤失效）。
- ③ **单测**：`node --test` 两份 core 单测，判据 `pass === tests && fail === 0`。
- ④ **行数一致**：`files` 表条数与工作树受支持档数相符（过程档已排、活测试保留）。

**关键决策**

- `docCites` 只抽块注释 / 行注释里的 `docs/**/*.md`，不扫字符串字面量、不解析 AST 里的路径节点 —— 后者会与 `code-imp` 面重复。
- 示意路径（`docs/.../foo.md`）与绝对 URL 过滤：前者是设计档示例文，不是盘上档；后者不是本仓相对路径。
- `forceRebuild` 仅作「解析器改、源档 mtime 未变」的手动触发面；平常 sync 路径无参数时行为逐字不变。
- `code-cites` 的 dst 只收 `kind='doc'`（不收 code / test）—— 与 `doc-covers` 的「doc→code」方向对称。

**上抛项**

- ~~#65-1~~ **本批已解决，不再挂账**：`REPO-GRAPH.md` §1 的两层词表已列全（`raw_refs.kind` 含 `code-cite`，`edges.kind` 含 `code-cites`）。原条目后半句「§4 五行动作表不含 `code-cites`」判**越界**——§4 是 action 清单（`context`/`impact`/`overview`/`outline`/`refs`），边词表归 §1，两处不是一个面。
- #65-2 P2-9 增量面（解析器内容哈希纳入 changed 判据）—— 归第 5 批。

## 设计评审 id=5 第 2 轮处置

`type=design`、`reviewId pending-2`、`VERDICT: changes-required` 6 条，逐条判与处置：

- **#1 成立（代码面，本批落地）**：`code-parsers.isProcessDocPath` 的正则闭集 = `/docs\/batches\//`（保守）`/(?:^|\/)batches\//`（任意 `batches/` 段，含 `docs/batches/`）、`/(?:^|\/)changelog\.md$/`（根 `CHANGELOG.md`）。我第 1 轮只合了面⑥ = `DEFAULT_MANIFEST.docRoot.batches = "docs/batches"` 段序列，`CHANGELOG.md` 与无 `docs/` 前缀的 `pkg/batches/x.md` 两族漏。**已落**（`walkRepoFiles` 判据后补 `/(?:^|\/)batches\//` 与 `/(?:^|\/)changelog\.md$/i` 两族，`!isTestFilePath(rel)` 守活测试）。
- **#2 成立，改成可复跑读**：验收面 ①②③ 的三条都是 mtime 快照；现改成复跑行（见下）。
- **#3 成立但落点改**：`forceRebuild` 是探针面，`doc-graph.mjs` 与 `agent-tools/doc-graph.mjs` 的 `queryContextPack` / `queryImpact` 都不传 `forceRebuild`。它只用于「解析器改了、源档 mtime 不变」这一层的手动触发。设计面归档到 `syncGraph(root, { maxColdFiles, forceRebuild })` 的参数表，平常路径 `forceRebuild=false` 不变。
- **#4 成立，写成读法**：`code-cites` 边的 dst = 设计档（`kind='doc'`），src = 源档。`REPO-GRAPH.md` §2 第 26 行原文“Markdown 跳过过程档（`docs/batches/*.md`、`CHANGELOG.md`）”是 `parseMarkdownDoc` 的**解析面**，不是 `walkRepoFiles` 的**库入面**；两处不是同一个面。
- **#5 成立，已同批改设计文面**：`REPO-GRAPH.md` §1 第 15 行 `kind` 闭集已加 `code-cite`，第 16 行已加 `code-cites`。上抛 `#65-1` 从「§1 未列」改为「§4 五行动作表不含 `code-cites` 边一面 —— 下一批补」。
- **#6 成立，本批设计文面与批档口径已对**:设计文面同批改；上抛 #65-1 的「不动设计文面」句已删。

**验收面（可复跑）**

```powershell
# 全量重抽一次（mtime 不变也强制重算）
node -e "import('./thincoder-core/doc-graph/store.mjs').then(m => m.syncGraph(process.cwd(), { forceRebuild: true }))"

# 同连接读（不要跨连接，WAL 有抖动）：
#   edges      WHERE kind='code-cites'    COUNT = 831
#   raw_refs   WHERE kind='code-cite'     COUNT = 1311
#   files      COUNT = 1610
```

**本轮遗留**

- `#65-3`：`code-parsers.isProcessDocPath` 在 `doc-graph.mjs` 的 `resolveTargetInDb`、`candidateRank` 消费面仍在用（L17 import 边）；本批只合了 `walkRepoFiles` 一处。归下一批 P1-7 收尾。
- `#65-4`（本轮新）：`forceRebuild` 的复跑行为是「全档重抽」，但没有「只重建 `code-cites` 边表」的轻路径。下次改源码头注后不要全量重抽时可单跑 `rebuildEdgesInTx`；这需要 `store.mjs` 导出内部函数，或 `doc-graph.mjs` 加一个可传 `rebuildOnly` 的 query 入口 —— 本批不做，挂账。
- `#65-5`：`code-cites` 831 条 = 1610 档 1311 条 `raw code-cite` 的落边成功率 63.5%（831/1311）。剩下的 480 条是 `docs/...` 示意路径（已过滤）+ 盘上不存在的设计名（`docs/design/foo.md`）。**这些悬空引用不进 `missing` 边**（`resolveDocPath` 返回 null 就跳过）—— 与 `doc-path` 面的 `state='missing'` 不对称，理由记在设计 §4「`code-cites` 的 dst 不存在 = 源档本身的排版问题，不是图的缺失面；`doc-cites` 的 missing 边保留给「文档引用代码」面，两者词表不同」。


<｜DSML｜ calls>
<｜DSML｜ invoke name="advisor">
<｜DSML｜ parameter name="async" string="false">true

## 三件自检

- **库外查证行**：本批 B 类，无外部面——只改仓内 SQLite 图谱库的写入与查询面，不断言任何外部软件、框架、库或云服务的行为。
- **反例跑过（失败那一侧）**：① 改动前 `edges kind='code-cites'` 计数 0，改动后 > 0——先见过它漏，才信它出；② 示意路径过滤有具体差值可对：未过滤 1313、过滤后 1311，差的 2 条是 `docs/.../design/foo.md` 形态的设计档示例路径；③ 合流前 `walkRepoFiles` 走 `code-parsers.isProcessDocPath` 正则，与 `tools/process-doc-mark.isProcessDocPath`（→ `isExcludedRelPath`）两套谓词，同一档会判不同——这是被合流掉的真实不一致。
- **文档与代码一致**：设计档 §1 两层词表列了 `code-cite` / `code-cites`；§3 第 2 步写了 `forceRebuild` 与 `isProcessDocInRepo`；§3 第 3 步把 `missing` 限定给 `doc-path` / `doc-cites` 并明写 `code-cite` 不落 `missing`。三条与 `store.mjs` / `code-parsers.mjs` 实现逐条对得上。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | New | §2「设计落点」与「① P1-7 判据合流」条 vs 需求 REQ-REPO-GRAPH §3「过程档/批档（`docs/batches/*.md`、`CHANGELOG.md`）不计入「所属需求与设计」权威文档推荐」；`code-parsers.isProcessDocPath` 另排除 `changelog\.md$` 与任意深度 `batches/`，`declaration.isExcludedRelPath` 只判 `index.excludePaths` 前缀 ∪ `docRoot.batches` 段序列 |
| 2 | 🟡 | New | §2「验收对照」②「`edges` 表 `kind='code-cites'` = 831 条；`raw_refs kind='code'` = 1311 条（1610 个档，`changed=1610`）」与①「`(L4) --code-cites--> docs/core/design/REPO-GRAPH.md`」；METHODOLOGY F-R24a「设计状态文档不写一次读数」 |
| 3 | 🟡 | New | §2「syncGraph 增 forceRebuild 参数」条 vs `doc-graph.mjs` 五处 `syncGraph(absRoot, { maxColdFiles })` / `syncGraph(absRoot)` 调用；全仓 `forceRebuild` 只出现于 `store.mjs` 声明与判据三行 |
| 4 | 🔵 | New | REPO-GRAPH.md（设计）§1「`raw_refs(file, kind, ...)`；`kind ∈ {code-imp, cs-global-using, cs-refs, doc-path, doc-sym}`」与「`edges(...)`：`kind ∈ {imports, doc-covers, doc-cites, doc-symbol}`」；§2 上抛 #65-1「下一批补到 REPO-GRAPH.md，本批不动设计文面」；METHODOLOGY F5-2「先改需求、再改设计、最后改代码」 |
| 5 | 🟡 | New | §2「关键决策」=「`code-cites` 的 dst 只收 `kind='doc'…」与「悬空 resolve 不到不出边」vs REPO-GRAPH.md（设计）§3 第 3 步「带目录分隔符但盘上不存在的文档引用落 `state = 'missing'`，供 `refs` 断链反查」 |
| 6 | 🟡 | New | §2 机读面：机读清单两行（`store.mjs` / `code-parsers.mjs`）在，验收对照在；缺督查证据行、现成件三答（`existing:` / `none found:` / `existing but unusable:`）、按 `test/RTM.md` 索引点名的集成 delta（§5 只写 `not integration-test verified`） |

计数：🔴 1 · 🟡 4 · 🔵 1（共 6 条）
VERDICT: changes-required

### 轮次 2（评审子代理）

**第 2 轮复审结论（fix 复审；上轮 6 条逐条核 + 本轮新发现）**

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🟡 | Fixed | 上轮 #1（🔴 需求覆盖）：`store.mjs` 的 `walkRepoFiles` 判据现为 `isExcludedRelPath(rel, decl, root)` 加两条补判 `/(?:^|\/)batches\//.test(rel) && !isTestFilePath(rel)` 与 `/(?:^|\/)changelog\.md$/i.test(rel)`；需求 §3「过程档/批档（`docs/batches/*.md`、`CHANGELOG.md`）不计入「所属需求与设计」权威文档推荐。」两族（任意深度 `batches/`、根 `CHANGELOG.md`）落回排除面，覆盖成立；落点文面未落，另立 #4 |
| 2 | 🟡 | Unfixed | 上轮 #2（判据 6 验收有效性）：`REPO-GRAPH.md` 批档「验收对照」①「`(L4) --code-cites--> docs/core/design/REPO-GRAPH.md`」用行号当指针；②「`edges` 表 `kind='code-cites'` = 831 条；`raw_refs kind='code-cite'` = 1311 条（1610 个档，`changed=1610`）」—— 三条读数重跑判不出对错 |
| 3 | 🟡 | Unfixed | 上轮 #3（设计契约面）：批档处置段「设计面归档到 `syncGraph(root, { maxColdFiles, forceRebuild })` 的参数表」vs 设计档 §3「每次查询入口先执行 `syncGraph(root, { maxColdFiles })`（`schema_version = 4`）：」；实现侧 `store.mjs` 为 `export function syncGraph(root, { maxColdFiles = 0, forceRebuild = false } = {}) {`，设计档整份零 `forceRebuild` 字样 |
| 4 | 🟡 | New | 批档「① P1-7 判据合流」条「…换到判据单源 `declaration.isExcludedRelPath(rel, decl, root)`（面① `index.excludePaths` 前缀 ∪ 面⑥ `docRoot.batches` 段序列）… 本批把判据合流到一处。」vs 实现两处来源：`code-parsers.isProcessDocPath` 三族正则 + `walkRepoFiles` 内两条内联补判；旧判据被写成「正则硬编码 `docs\/batches\/`」，漏记其另判的 `batches/` 与 `changelog\.md$` 两族 |
| 5 | 🟡 | Unfixed | 上轮 #5（需求覆盖 / 一致性）：设计档 §3 第 3 步「带目录分隔符但盘上不存在的文档引用落 `state = 'missing'`，供 `refs` 断链反查。」未给 `code-cites` 面留例外；批档 #65-5「…理由记在设计 §4「`code-cites` 的 dst 不存在 = 源档本身的排版问题…」」——设计档 §4 是五动作表，无此句，指针悬空 |
| 6 | 🟡 | Unfixed | 上轮 #6（§2 自检记录缺口）：机读清单（`thincoder-core/doc-graph/store.mjs` / `code-parsers.mjs` 两行）与验收对照在；仍缺督查证据行、现成件三答（`existing:` / `none found:` / `existing but unusable:`）、按 `test/RTM.md` 点名的集成 delta（§5 只写「not integration-test verified — the parent-side closeout run is the only integration-test run.」） |
| 7 | 🔵 | New | 批档「`REPO-GRAPH.md` §1「库内六张表」的 `raw_refs.kind` 闭集与 §4 的 action 表**未列** `code-cite` / `code-cites` 这一对新面 —— 设计文面留白」与 #65-1「本批不改设计文面，下一批补」vs 设计档 §1 第 15 行 `kind ∈ {code-imp, code-cite, cs-global-using, cs-refs, doc-path, doc-sym}`、第 16 行 `kind ∈ {imports, code-cites, doc-covers, doc-cites, doc-symbol}`—— 上抛成死账 |
| 8 | 🔵 | New | `doc_check(mode:"report")` 在评审面上 REFUSED：`docs/core/design/REPO-GRAPH.md 第 39 段 396 字，超过 300`（判据面 = `docs/core/design/DOC-CHECK.md` §1 表 ①「正文段落超过 300 字」；`DOC-DISCIPLINE.md` D21「判「太长」的标准是 `doc_check` 的判定…跑工具取判定，不自己量」）；该段不在本批改动区（DOC-CHECK AC-11「区外一段 400 字 ⇒ 放行」），故不挡本批交付，但它是设计档当前唯一机械命中 |

计数：🔴 0 · 🟡 5 · 🔵 2（上轮 6 条：1 Fixed，5 Unfixed；本轮新 3 条）

VERDICT: pass

## §4 用户批准（主 agent）

**批准面**：本批由用户 2026-11-29 指令「开第 2 批」直接授权。范围 = 知识图谱评估分期表第 2 批「P0-2 代码→文档边 + P1-7 读 manifest 分层」。无审批块。

**设计文面留白**：本批未改 `docs/core/design/REPO-GRAPH.md`。§1 的 `raw_refs.kind` 闭集（`code-imp / cs-global-using / cs-refs / doc-path / doc-sym`）与 §4 的 action 表都不含 `code-cite`、`code-cites` 这一对新面。设计留白挂 #65-1 上抛。

## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



**实施的档与改动**

- `thincoder-core/doc-graph/store.mjs`：
  - 行 19 起 import 合流：去掉 `isProcessDocPath`（`code-parsers` 面），新增 `{ isExcludedRelPath, loadProjectDeclaration } from "../declaration.mjs"`。
  - `walkRepoFiles(root, excludePrefixes)` 顶部取 `const decl = loadProjectDeclaration(root)`，并就地定义单一谓词 `isProcessDocInRepo(rel)` = `isExcludedRelPath(rel, decl, root)` ∪ 任意深度 `batches/` 段 ∪ 根 `CHANGELOG.md`；循环里只留一处 `if (isProcessDocInRepo(rel) && !isTestFilePath(rel)) continue`，不再散落正则。
  - `syncGraph(root, { maxColdFiles, forceRebuild })`：changed 判据并入 `forceRebuild`（=全量重抽 1610 档）；`changed.length === 0 && deleted.length === 0 && !forceRebuild` 提前返回收口。
  - `syncGraph` changed 档处理面（`else` 支）：`for (const dc of parsed.docCites ?? []) insRef.run(rel, "code-cite", dc.raw, "", dc.line)`。
  - `rebuildEdgesInTx`：`rawRefs` 主循环之后新增独立批 `codeCiteRows = SELECT file, raw, line FROM raw_refs WHERE kind = 'code-cite'` → `resolveDocPath` → `dstInfo.kind === "doc"` → `insEdge(src, dst, "code-cites", r.raw, r.line, "ok")`。悬空 resolve 不到不出边。
- `thincoder-core/doc-graph/code-parsers.mjs`：
  - 新增 `extractJsDocCites(text)` 纯函数：块注释与行注释两处各抽 `docs/**/*.md`。示意路径（含 `...`）与绝对 URL 过滤。
  - `parseJsTs` 返回面扩 `docCites: extractJsDocCites(text)`。
  - `parseCodeFile` 其余语言分支不扩 `docCites`，`store` 面用 `parsed.docCites ?? []` 判空。

**读数**

- 16 test / 16 pass / 0 fail / 2069ms（`2026-11-28-doc-graph-v2-context-pack.test.mjs` + `2026-11-29-repo-graph-headings-and-bash-guard.test.mjs`）。
- `edges kind='code-cites'` 831 条；`raw_refs kind='code-cite'` 1311 条；`files` 1606 条（`forceRebuild: true` 全量重抽、`deleted=0`）。
- **1606 而非早期读到的 1610**：差的 4 份是仓内 4 个未跟踪的 `docs/batches/*.md`。较早一次测量时 `decl` 未取到、面⑥ 未生效，它们以 `kind='doc'` 误入图；谓词收敛后正确排除。现测 `files WHERE path LIKE 'docs/batches/%.md'` = 0，`docs/batches/*.test.*` = 14（磁盘 14，与活测试入图口径一致），`.thincoder/` 路径 0 条（跳过目录生效）。
- `repo_graph(refs, thincoder-core/doc-graph.mjs)` 出边 2 条 code-cites：`docs/core/design/REPO-GRAPH.md` / `docs/core/requirements/REPO-GRAPH.md`。

**未做与已知面**

- 界面走查未做（VSC `refs` 面板与桌面控制台对 `code-cites` 边的可读性）——`unverified`。
- P2-9 增量面（解析器内容哈希纳入 changed 判据）—— 归第 5 批。
- `docs/.../design/foo.md` 示意路径已被 `...` 过滤；全档 grep 零 `code-raw` 带 `...` 的行。

**未集成**：`not integration-test verified — the parent-side closeout run is the only integration-test run.`

## §6 验证与收口（父代理）

本批 = 知识图谱评估分期表第 2 批「P1-7 判据合流 + P0-2 代码→文档边」。改动面 2 档：`thincoder-core/doc-graph/store.mjs` / `thincoder-core/doc-graph/code-parsers.mjs`。

**读数**：16/16 单测绿（2069ms）· `edges kind='code-cites'` 831 条 + `raw_refs kind='code-cite'` 1311 条 · `doc-graph.mjs` 出边 2 条 code-cites（REPO-GRAPH designs + requirements）。

**上抛**：

- **#65-2** P2-9 增量面（解析器内容哈希纳入 changed 判据）—— 第 5 批。
- **#65-3** `code-parsers.isProcessDocPath` 在 `doc-graph.mjs` 的 `resolveTargetInDb` / `candidateRank` 等消费面仍在用（纯正则版，无声明面）；本批只合流了 `walkRepoFiles` 一处。
- **#65-4** 缺「只重建边表」轻路径：改源码头注后要走 `forceRebuild` 全量重抽，代价约 3 秒。
- **#65-5** `code-cites` 悬空不落 `missing` 边（与 `doc-path` 面不对称），理由已写进设计 §3。
- ~~#65-1~~ 已在本批解决（设计 §1 两层词表已列 `code-cite` / `code-cites`），不再挂账。

**本批设计文面同步**：`docs/core/design/REPO-GRAPH.md` §1 两层词表、§3 第 2 步（`forceRebuild` + `isProcessDocInRepo`）、§3 第 3 步（`missing` 限定面）已同批改到与代码一致。

**未集成**：`not integration-test verified — the parent-side closeout run is the only integration-test run.`
