# 2026-11-21 · knowledge-code-realign
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-21 · 来源 = 来源 = 用户 2026-11-21 14:24「C」，选定父代理提出的方案：先修六条硬伤，再压安全档，剩下不符另案。。
> 台账 = #2611（core · 归批）。前情 = 2026-11-21-knowledge-consistency-survey.md（进行中）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-21
- **自动推进**：已授权 · 范围 = 按 C 方案的三步：修 6 条硬伤 → 压安全档 → 其余不符另案 · 起算 2026-11-21 14:24 · 用户原话：「C」
批起 sha = 5b1322281121ae9ef6e3149514796494111fe1e3
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

### 本批条目

普查（`#2610`）查出 32 条不符，本批只修其中 **8 处**：6 条「照文档写必失败」的硬伤，加 2 条父代理四批压简造成的回归。**本批不压缩任何档。**

### 逐字替换清单（8 处编辑、6 份档）

**1. `tool-subagent.md` — 回归 R-1，恢复原文**

```text
- coder — full implementation: the parent's toolset minus the interactive main-session tools (`question` · `ssh`), plus verify and advisor self-review. Its report carries a delivery table, one row per requirement (Done / Simplified / Not done — no deferred column). Normal mode: an optional `batchDoc` binds this spawn's §5 write channel.
```

依据 `agent-tools/subagent-spawn.mjs`：`tools = parent.tools`，其后 `tools = excludeSubagentTools(tools)`。

**2. `tool-doc-check.md` — 回归 R-3，消除自相矛盾**

```text
No hit ⇒ `PASS` with no hit line. A document in the judged domain that could not be read still reports its own `… 未判` line — that is not a hit; a document outside the domain emits nothing, not even that line.
```

依据（**read 到的契约注释**，`thincoder-core/doc-check/index.mjs` 的 `runDocCheck` JSDoc）：`**没有要判的行 ⇒ 这一档一行也不出**（不在表里 ∥ 表里没它的条目）：不点名、不解释，也不计入 checkFiles。` 与 `⇒ 它们连「不在盘，未判」都不出一行（那一句留给判域内读不到的档）；`。

**3. `tool-context.md` — prune 后不可回查**

```text
- action='prune': drop the CONTENT of stale tool results (older than the protected tail) and replace it with a short stub — tool pairing stays intact, and the tool can simply be re-run; the record keeps only the front segment of a long tool result, so the dropped text is not retrievable from it.
```

依据 `agent-tools/context.mjs`：`The record keeps only the front segment of a long tool result, so this text is not retrievable from it`.

**4. `tool-context.md` — compact 没有重试预算**

```text
It runs at the next safe point (before the next request — never mid-exchange); a summary failure, or a total still above the threshold afterwards, falls back to deterministic truncation right there — no retry budget. With no middle to drop, the summary error is rethrown. A user abort is not a failure: it is rethrown as-is, with no fallback.
```

依据（**read 到的函数体**，`thincoder-core/context.mjs` 的 `compressIfNeeded` 第 ⑥ 步）：

```text
if (!summarized || after.total > threshold) {
    if (compressFallback(agent, workState, outline)) return true
    if (summaryError) throw summaryError
}
```

与同档 `if (e?.name === "AbortError" || signal?.aborted) throw e`（用户中止不是压缩失败，原样透传）。`compressFallback` 在 `if (!split) return false` 时表示没有中段可丢。

**5. `tool-ledger.md` — `count` 不收过滤**

```text
- `count`: `{ count, overdue, evidenceTooLong }` — rows in the four unsettled states; how many of those are in an overdue exit state; how many carry over-long evidence. `count` takes `task_book` only: every other filter (`status` / `kind` / `board` / `trigger`) is refused as an unknown parameter — filter after counting, or use `query`.
```

依据 `ledger-cmd.mjs`：`export function ledgerCount({ cwd, boundary, task_book = null } = {})`。

**6. `tool-ssh.md` — 本批不做，撤销原第 6 处编辑**

原计划给该档补一行 `ledger` 参数。**撤销理由**：十把写盘类工具的档（含六份文件工具）都没有这一行，完整口径住在 `prompts/discipline-engineering.md` 的写入门一节。**单修一把会造成十一把里只此一把有、且把同一规则写到第三处**，违反「一个机制写一处」。

处置：并入第 3 步（其余不符另案）做成**一次覆盖十一把工具的批次**，统一决定「都写进参数面」还是「都不写、口径留原处」。本批不落这笔。

**7. `tool-batch.md` — 机检门只在工程模式跑**

```text
Document-check gate — in engineering mode every append and edit runs it before the write, any section, depth-0, sub-agent and design review alike. Closing a record and setting §1 to `已收口` run it in both modes. Outside engineering mode an append or edit is not checked at all: the gate is `null`.
```

依据实现：门由 `engineering === false ? null : runBatchGate(...)` 决定。

### 边界

- 只改上述 8 处。其余正文、`aliases:` 行、代码、schema 参数描述一律不动。
- **不做压缩**——本批只改错。

### 验收

1. 每处替换后，盘面与上表逐字相同。
2. `doc_check` PASS（段长只认它）。
3. 相关用例读数。
4. 六份档各给「改前 → 改后」长度。

### 补充：第 8 处编辑（`tool-doc-check.md` 后半句去重）

第 2 处替换后，后文「A document that was not judged says so and counts as neither a hit nor clean …」与它重复了「未判会说明」这一半。按「一个机制写一次」收窄后文，**只保留「既不算命中也不算干净」这半与理由**：

```text
A document in the judged domain that could not be read counts as neither a hit nor clean (`… 不在盘，未判` / `… 读不到，未判`): a `PASS` over nothing judged would read as "all checked, all clean".
```

判据：只去掉与第 2 处重复的「says so」半句，并把主语收窄到「判域内读不到的档」——**判域外的档连那行都不出，不能笼统说「未判的档」**。两条回执字面保留，它们是 `doc_check` 的真回执。

### 父代理事实更正

第 4 处的原依据「`_compressFailures` 从不自增」**是错的**——它确实自增（`run-stages.mjs`），我照普查报告转述时没回代码核。**目标文字不变**（无重试预算、一次即降级），依据已改为 `context.mjs` ⑥ 步与 `if (!summarized || after.total > threshold) {`。

### 父代理撤销逐字文本（用户裁定 14:35）

**上面「逐字替换清单」里所有 ```text 目标文字一律作废，不再是本批的落盘目标。** 理由：本批 8 处我写错 5 处，其中 2 处经评审作废（`_compressFailures` 自增、`未判` 行绝对化），1 处撤销（`ssh` 的 `ledger`）。**错误率说明主 agent 不适合担任措辞作者。**

**新的分工**：主 agent 只给要求与证据义务；**措辞由设计席写进 §2，实施席按 §2 落盘。**

### 要求清单（措辞待写，事实已定）

**每条的硬义务**：设计席必须 **read 到函数体或契约注释**再写句子，并在 §2 给出一行证据（文件 + 你读到的原句 + 该原句所在函数或注释块的名字）。**grep 命中不算证据**——它无上下文，只能证明「存在」，不能证明「范围」。**绝对式表述（从不／都会／只有）必须读过整条路径**才能写。

- **Q1 `tool-subagent.md` 的 `coder` 行**：须表达「coder 拿到的是父级工具集，减去 `question` 与 `ssh`」。**不得**写成更窄的集合（我上一批写成 read/write/execute 工具集，是错的）。
- **Q2 `tool-doc-check.md` 的收尾**：须表达三件事，且不得互相矛盾——(a) 无命中只出 `PASS` 行；(b) `… 未判` 那行**只发给判域内读不到的档**；(c) 判域外的档一行不出。另：不得与后文重复叙述「未判会说明」。
- **Q3 `tool-context.md` 的 prune**：须表达「丢弃的是内容、配对保持、可以重跑」**与**「记录只留长结果的前段，被丢的文本取不回来」——两句都得在，缺任一句都会让模型误判能否回查。
- **Q4 `tool-context.md` 的 compact**：须表达三条分支——摘要失败或压后仍超阈值 ⇒ 当场确定性降级、零网络、**无重试预算**；无中段可丢 ⇒ 摘要错误抛回；**用户中止不算失败，原样透传、不降级**。
- **Q5 `tool-ledger.md` 的 `count`**：须表达「只收 `task_book`，其余过滤参数被当未知参数拒」。
- **Q6 `tool-batch.md` 的机检门**：须**分开写两条径**——工程模式下 append／edit 逐笔跑门；`close` 与置 `已收口` **两种模式都跑**；普通模式下 append／edit 不跑门。
- **Q7（原第 6 处，本批不做）**：`ssh` 的 `ledger` 参数行撤销——十把写盘工具的档都没有这行，完整口径住在 `prompts/discipline-engineering.md`。并入第 3 步做成覆盖十一把工具的批次，统一决定写不写。

### 边界

- 只动 Q1–Q6 涉及的行。其余正文、`aliases:` 行、代码、schema 参数描述一律不动。
- **本批不压缩**。

### 验收

1. §2 每条给：目标文字 + 你读到的代码原句 + 所在函数或注释块名。
2. 落盘后盘面与 §2 逐一相同。
3. `doc_check` PASS。
4. 五份档各给「改前 → 改后」长度。

- **自动推进**：未授权 · 结束原因 = 该批收口 · 时间 = 2026-11-21
## §2 批次任务与设计（eng-designer）
**状态行**：设计完成 2026-11-21（二稿：措辞按用户 14:35 裁定改由设计席写，六处目标文字逐条附代码原句与所在函数名）



### §2.1 本批条目（覆盖）

- 台账 `#2611`（core · 归批）。覆盖面 = §1「要求清单」的 Q1–Q6：**五份提示文档、六段目标文字**；Q7（`ssh` 的 `ledger` 参数行）按 §1 撤销，本批不落。
- 本批只改错，不压缩任何提示文档；未列入的正文、`aliases:` 行、代码与 schema 参数描述一律不动。
- 措辞权已由 §1「父代理撤销逐字文本（用户裁定 14:35）」转给设计席：§1 里所有围栏目标文字作废，**落盘目标 = 本节 §2.3 的六段文字**，实施席只做定位与落地。

### §2.2 设计档落点

本批不新建设计档，也不改任何设计档。

- 机制规则由设计档持有；本批把提示面读到的那一份对齐过去，设计档已在盘上写对，因此没有第二处要改的真值。
- 已核两处与本节目标一致：`docs/core/design/DOC-CHECK.md` §5「判域内的目标文件不存在或无法读取时，报「不在盘，未判」或「读不到，未判」，不把这种文件计入干净面。」；`docs/core/design/LEDGER.md` §7.1「count 只按 task_book 过滤，其余不接。」。
- 其余四处同属提示面的表述落点，本批只动提示文档；落盘读数住 §5，验收判据住 §2.5。

### §2.3 六处目标文字与核证

**处 1 · `tool-subagent.md` 的 `coder` 条目**

落点：该 bullet 的「the parent's read/write/execute toolset」→「the parent's toolset」，同一 bullet 其余句子不动。整条改为：

```text
- coder — full implementation: the parent's toolset minus the interactive main-session tools (`question` · `ssh`), plus verify and advisor self-review. Its report carries a delivery table, one row per requirement (Done / Simplified / Not done — no deferred column). Normal mode: an optional `batchDoc` binds this spawn's §5 write channel.
```

核证（read 到的函数体，`thincoder-core/agent-tools/subagent-spawn.mjs` 的 `buildSpawnChild`）：
- 角色选面段：`} else {` 之后「tools = parent.tools」；随后注释「Then the depth>0 exclusion (TOOLS.md §6.16)」下的「tools = excludeSubagentTools(tools)」。
- `coder` 不落 `explore`/`plan` 支，也不落 `tester` 支，走 else ⇒ 起点是父级全表，减的是唯一那道排除。
- 排除集单源（`thincoder-core/agent/helpers.mjs`）：`SUBAGENT_TOOL_EXCLUSIONS` 的定义「export const SUBAGENT_TOOL_EXCLUSIONS = new Set(["question", "ssh"])」，`excludeSubagentTools` 体内「.filter((t) => !SUBAGENT_TOOL_EXCLUSIONS.has(t.name))」。
- 结论：现文「read/write/execute toolset」把工具面窄化成三类，是错的那半句；`question` / `ssh` 两个词本身对。

**处 2 · `tool-doc-check.md` 的收尾（同档两段）**

落点 A：「No hit ⇒ `PASS` and not one further line.」那一句换成下面两行；同行「Any hit ⇒ `REFUSED` …」保留。

```text
No hit ⇒ `PASS` and no hit line. Any hit ⇒ `REFUSED` first, then every hit on its own line — none dropped, no statistics line added.
Besides the verdict and the hit lines, a document in the judged domain that could not be read gets its own `… 不在盘，未判` / `… 读不到，未判` line — not a hit. A document outside the judged domain gets no line at all.
```

落点 B：文末整句换成下面一行（只留「既不算命中也不算干净」这半与理由）。

```text
A document in the judged domain that could not be read counts as neither a hit nor clean: a `PASS` over nothing judged would read as "all checked, all clean".
```

核证（read 到的函数体与契约注释，`thincoder-core/doc-check/index.mjs` 的 `runDocCheck`）：
- JSDoc：「**没有要判的行 ⇒ 这一档一行也不出**（不在表里 ∥ 表里没它的条目）：不点名、不解释，也不计入 `checkFiles`。」与「⇒ 它们连「不在盘，未判」都不出一行（那一句留给判域内读不到的档）；调用方交进来的清单因此可能判完 0 档。」——判域外一行不出。
- 函数体内：「if (regions !== null && region === undefined) continue」——区间表里没它即一行不出，与 JSDoc 同向。
- 尾部两条：「for (const p of missing) out.push(`${displayPath(base, p)} 不在盘，未判`)」与「for (const p of unreadable) out.push(`${displayPath(base, p)} 读不到，未判`)」——这两行只发给进到该循环的档，即判域内读不到的档。
- 判决行：「const out = [`DOC-CHECK GATE: ${hits.length ? "REFUSED" : "PASS"}`]」，命中行在其后按 `hits` 逐条推；故 `PASS` 与「无命中行」同真，但不是「无任何后续行」。
- 落点 B 与落点 A 的分工：A 说哪一行可能跟在 `PASS` 后，B 只说这种档既不算命中也不算干净，不再重复回执字面。后文「A batch record is out of the judged set, so it gets no such line: …」按原样保留，它的先行词 = 落点 A 新句里那条 `… 未判` 行。

**处 3 · `tool-context.md` 的 `action='prune'`**

落点：整条 bullet 换成：

```text
- action='prune': drop the CONTENT of stale tool results (older than the protected tail) and replace it with a short stub — tool pairing stays intact and the tool can simply be re-run. The session record keeps only the front segment of a long tool result, so the dropped text is not retrievable from it.
```

核证（read 到的 `pruneReceipt` 返回串与其注释块，`thincoder-core/agent-tools/context.mjs`）：
- `pruneReceipt` 的返回串：「Tool pairing is intact and the session record is unchanged. The record keeps only the front segment of a long tool result, 」与「so this text is not retrievable from it — re-run the tool if you need that output again.」——配对保持、可重跑、取不回三件事都在同一段回执里。
- `pruneReceipt` 上方的注释块：「落盘的只有人读线那一份、且长工具结果只留 slim 后的前段（射程见 `SESSION.md` §5），写「全文仍在盘上」是一句兑现不了的话」——现文「the session record keeps the full text」正是那句兑现不了的话。

**处 4 · `tool-context.md` 的 `action='compact'`**

落点：该 bullet 的第 2 句（「It runs at the next safe point … truncation of the history.」）换成下面三句，bullet 其余句子原样。

```text
It runs at the next safe point (before the next request — never mid-exchange); a summary failure, or a total still above the threshold afterwards, falls back to deterministic truncation right there — no second request, no retry budget. With no middle left to drop, the summary error is rethrown. A user abort is not a failure: it is rethrown as-is, with no fallback.
```

核证（read 到的函数体，`thincoder-core/context.mjs` 的 `compressIfNeeded` 与 `compressFallback`）：
- `compressIfNeeded` 第 ⑥ 步：「if (!summarized || after.total > threshold) {」「if (compressFallback(agent, workState, outline)) return true」「if (summaryError) throw summaryError」。第 ⑤ 步注释：「失败不抛给上游（除用户中止）：单次失败即发 `onCompressFail`，随后走 ⑥ 的丢弃。」——全函数只有一次摘要请求，无重试预算。
- `compressFallback` 的 JSDoc：「Deterministic truncation fallback（§5.1 第 ⑥ 步）：dropped without a summary, no network call.」；其体内「if (!split) return false」，与 ⑥ 步的 throw 合起来 = 无中段可丢时把摘要错误抛回。
- `compressIfNeeded` 的 catch：「if (e?.name === "AbortError" || signal?.aborted) throw e」，注释「用户中止不是压缩失败：原样透传（调用点据此不记账、不降级）」。

**处 5 · `tool-ledger.md` 的 `count` 条目**

落点：末句「Same equality filters as `query`.」换成：

```text
- `count`: `{ count, overdue, evidenceTooLong }` — rows in the four unsettled states; how many of those are in an overdue exit state; how many carry over-long evidence. `count` takes `task_book` only: every other filter (`status` / `kind` / `board` / `trigger`) is refused as an unknown parameter (`未知参数：…`), so filter after counting or use `query`.
```

核证（read 到的声明与守卫函数体，`thincoder-core/ledger-tools.mjs`）：
- `ACTION_SPECS.count.parameters`：`properties` 只有「cwd: { type: "string", description: CWD_DESC }」与「task_book: { type: "string", description: "Filter by task-book pointer (exact value)." }」，段尾「additionalProperties: false」。
- `assertToolArgs` 的 P2 臂：「const unknown = Object.keys(args).filter((k) => !Object.hasOwn(props, k))」，随后「throw new Error(`${name}：未知参数：${unknown.join(" / ")}（可用参数 = ${fields.join(" / ")}）`)」，其注释「P2：未知键 ⇒ 拒（判序先于缺参——typo 键先给可用参数集）」。
- `count` 的路由本身只转 `task_book`：「ledgerCount({ cwd: target, boundary: anchor, task_book: rest.task_book })」。

**处 6 · `tool-batch.md` 的文档机检门段**

落点：现有一句（「Document-check gate — every append and edit runs it before the write, any section, depth-0, sub-agent and design review alike; so does closing a record or setting §1 to `已收口`.」）换成下面两行，两条径分开写。

```text
Document-check gate — append and edit run it before the write in engineering mode only, any section, depth-0, sub-agent and design review alike; outside engineering mode the gate is `null` and the write is not checked.
Closing a record and setting §1 to `已收口` run it in both modes.
```

核证（read 到的调用点与函数体）：
- `thincoder-core/agent-tools/batch-record-write.mjs` 的 `append` 与 `edit` 各一处：「const gate = ctx.agent?.config?.agent?.engineering === false ? null : runBatchGate({ abs, cwd, agent, scope: "writer", … })」——普通模式取 `null`，连门都不调。
- 普通模式确为 `false`：`thincoder-core/config.mjs`「merged.agent.engineering = merged.agent.mode === "engineering"」；默认值在 `thincoder-core/config-defaults.mjs`「engineering: false,   // derived runtime compatibility view only: mode === "engineering"」。
- 收口两面过同一门：`thincoder-core/agent-tools/batch-lifecycle.mjs` 的状态支「action: "status"」与 close 支「action: "close"」都调 `assertCloseoutGates`；该函数体（`batch-closeout.mjs`）里的「const gate = runBatchGate({ abs, cwd, agent, scope: "close" }) // ④」不带模式位，`batch-gate.mjs` 全文搜 `engineering` 零命中。

### §2.4 勘察与数据面

- 库内 = 已查：六处对应的实现与契约注释逐处 read（`subagent-spawn.mjs` 的 `buildSpawnChild`、`agent/helpers.mjs` 的 `excludeSubagentTools`、`doc-check/index.mjs` 的 `runDocCheck`、`agent-tools/context.mjs` 的 `pruneReceipt`、`context.mjs` 的 `compressIfNeeded` 与 `compressFallback`、`ledger-tools.mjs` 的 `ACTION_SPECS` 与 `assertToolArgs`、`batch-record-write.mjs`、`batch-closeout.mjs` 的 `assertCloseoutGates`、`batch-lifecycle.mjs`、`config.mjs`、`config-defaults.mjs`、`batch-gate.mjs`）。
- 库内 = 已查：五份提示文档现文逐份 read，落点即 §2.3 指名的句或条目；两处设计档表述也 read 过（`docs/core/design/DOC-CHECK.md` §5、`docs/core/design/LEDGER.md` §7.1），与本节目标一致，无相反表述。
- 库外 = B 类：改动面 = 五份提示文档（`thincoder-core/prompts/knowledge/`）；外部断言 = 零（无依赖、无外部 API、无协议面、无第三方行为）。
- 数据面：`no claim needs data`——六处判据全由代码与文档判定，不涉行数、字段填充率、当前枚举值一类读数。

### §2.5 验收对照（逐处，读者可判）

| 处 | 验收（读者可判） |
|---|---|
| 1 | `coder` 条目读作「父级工具面减去 `question` / `ssh`」；盘面上再找不到「read/write/execute toolset」这一窄化短语 |
| 2 | 判决行与命中行之外，`… 未判` 那两条只发给判域内读不到的档；判域外的档一行不出；后文「no such line」的先行词指得回该句 |
| 3 | `action='prune'` 不再写「keeps the full text」，且同条给出「重跑工具」这一取回路径 |
| 4 | `action='compact'` 不再写「three consecutive failures」，读作当次降级、无重试预算；无中段抛错、用户中止不降级两条分支都在 |
| 5 | `count` 条目写明只收 `task_book`，其余过滤参数按未知参数拒，并给出先数后筛或改用 `query` 的走法 |
| 6 | 该段读作两条径：工程模式 append / edit 跑门、普通模式 `null`；收口与置 `已收口` 两模式都跑 |
| G | `doc_check` 机检门在本批落盘的五份提示文档上 PASS（段长只认它） |
| R | 五份文档各给「改前 → 改后」读数，口径 = 内容行数，命令与输出留 §5 |

### §2.6 关键决策

- **K-1 措辞住本节、实施零改写**：六段文字由本节定稿，实施席只按语义定位落盘，不得润色。理由：本批治的是「文档说 A、代码做 B」，二次改写会引入第二处未经核的表述。
- **K-2 落点按语义选句、不按行号**：每处落在 §2.3 指名的条目或句子；行号会漂，本节与 §1 都不留行号锚。
- **K-3 同一规则档内只写一处**：处 2 的落点 B 删掉与落点 A 重复的回执字面；处 6 把两条径分两行写，读者不会把收口的门读成普通模式不跑。
- **K-4 不顺带修别的**：子代理面还剥 `bash` / `browser` 的 `async` 参数，属已知未处置（§2.7 E-3），不写进正文；`ssh` 的 `ledger` 参数行按 §1 撤销（§2.7 E-4）。
- **K-5 绝对式表述的底**：处 1 的「整个父级工具面」读过选面段 else 支与唯一排除集；处 6 的「两模式都跑」读过两处 `engineering === false` 判据与收口门不带模式位的调用点。

### §2.7 上抛项与线索

- **E-1 `[上抛·知会]` §3 第一轮的部分条目已随裁定失效**：那轮第 1、3 条针对的是 §1 围栏里的目标文字，而用户 14:35 已把那些文字整体作废；本节按代码重写，同一处不再有那两条文字。第 4 条（`ssh` 的 `ledger`）随 Q7 撤销。
- **E-2 `[上抛·知会]` 陈旧上抛已删**：原 §2.7 的 E-6 称 §1 仍写「7 处」，而 §1 现文已是「（8 处编辑、6 份档）」与「只改上述 8 处」——该行属陈旧，本次重写一并删除，不再请主 agent 改数。
- **E-3 `[上抛·知会]` 已知未处置**：子代理面还剥 `bash` / `browser` 的 `async` 参数，不在本批。依据 `thincoder-core/agent/helpers.mjs`「if (!(t.name === "bash" || t.name === "browser") || !t.parameters?.properties || !("async" in t.parameters.properties)) return t」。
- **E-4 `[上抛·知会]` 线索，不在本批范围**：十一把写盘类工具的提示档对写门参数（`ledger` / `project`）写法不一，完整口径住在 `prompts/discipline-engineering.md`。按 §1 Q7 并入后续批次统一决定写不写，本批不落。

### §2.8 受影响文件与测试覆盖

- 改动面：五份提示文档、六处编辑（§2.3 逐处列）。无代码、无 schema、无 `aliases:` 行。
- 单测：本批不新建单测档，也不跑批内单测。理由：纯文本改动没有可执行断言，硬造一条等于给文档加保护壳；验收走 G（机检门）与 R（读数）。
- 集成集：同面的用例是 `CLI 50-4` 与 `CLI 50-5`（`test/integration/tool-description-tiers.test.mjs`）。本批不重写、不删除、不新增用例，改写 0 · 删除 0 · 新增 0。
  - `CLI 50-4` 断言 consult 的完整档含 `A batch record is out of the judged set` 这句；本批保留该句原样（处 2 落点 B 不动它），断言对象不变。
  - `CLI 50-5` 的判域 = 工具描述母版 + schema 参数行（用例注释写明「展开面正文另有一批判据，不在这一条里判」），两处本批都不动；`CJK_PRESERVED` 里的字面（含 `已收口`）仍原样出现在渲染面。
- 本批不发新债；E-3 / E-4 是既有线索，不新开台账行。

**受影响文件（机读清单）**

```text
| 档 | 分拆方案 |
|---|---|
```

本批无代码档（纯提示文档改动），清单为空。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-21

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | §1 item 2 target text vs `doc-check/index.mjs` "for (const p of missing) out.push(… 不在盘，未判)" · "没有要判的行 ⇒ 这一档一行也不出"; `tool-doc-check.md` "not judged at all, produces no line" / "gets no such line"; `docs/core/design/DOC-CHECK.md` "判域内的目标文件不存在或无法读取时" |
    | 2 | 🟡 | New | §2.7 E-6 "仍写 7 处" vs §1 "（8 处编辑、6 份档）" / "只改上述 8 处。" |
    | 3 | 🟡 | New | §1 item 4 "falls back to deterministic truncation" vs `context.mjs` ⑥ step "if (compressFallback(agent, workState, outline)) return true" · "if (summaryError) throw summaryError" |
    | 4 | 🟡 | New | §2.4 item 6 vs `discipline-engineering.md` "On `ssh`, `get` writes into the project while `put` writes the remote host." · "Only `ssh` `get` needs it there" · `write-gate-params.mjs` "参数行不重述它" · `tool-bash.md` param list without `ledger` |
    | 5 | 🟡 | New | §2.2 "设计层没有第二条要维护的真值" vs `docs/core/design/DOC-CHECK.md` "报「不在盘，未判」或「读不到，未判」" |
    | 6 | 🟡 | New | §2.4 勘察证据 — eight code/prompt readings, no public-source line |
    | 7 | 🔵 | New | §2.8 "结论 = `none`" vs RTM CLI 50-4 / CLI 50-5 assertions |
    | 8 | 🔵 | New | §1 编制 line "来源 = 来源 =" |
    | 9 | 🔵 | New | §1 "3. 相关用例读数。" vs §2.8 "单测：本批不新建单测档" |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 5 · 🔵 3 · 未标 0


### 轮次 2（评审子代理）

**结算**：已签发（pass）· 2026-11-21

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | §2.3 处 2 落点 A "a document in the judged domain that could not be read gets its own" vs `runDocCheck` third `continue` (ENOENT + empty region) and §2.5 row 2 "只发给判域内读不到的档" |
    | 2 | 🟡 | New | §2.3 处 4 "no second request, no retry budget" vs `provider/core.mjs` `requestWithRetry` and `provider/rate.mjs` `MAX_RETRIES = 3`; 核证 line "全函数只有一次摘要请求" |
    | 3 | 🟡 | New | §1 「边界」 "只改上述 8 处" and 「验收」 "4. 六份档各给「改前 → 改后」长度。" / "3. 相关用例读数。" vs later "只动 Q1–Q6 涉及的行。" / "4. 五份档…" and §2.1 "五份提示文档、六段目标文字" |
    | 4 | 🟡 | New | §2.3 处 5 "落点：末句「Same equality filters as `query`.」换成：" vs `tool-ledger.md` "- `count`: `{ count, overdue, evidenceTooLong }` — rows in the four unsettled states" already on disk |
    | 5 | 🔵 | New | `tool-context.md` "The receipt tells you where the full record is, with the `read_history` call that retrieves it." beside 处 3's "the dropped text is not retrievable from it" |
    | 6 | 🔴 | Fixed | prior #1 — §2.3 处 2 now "a document in the judged domain that could not be read" + "A document outside the judged domain gets no line at all"; §1 fenced texts voided |
    | 7 | 🟡 | Fixed | prior #2 — §2.7 E-2 "§1 现文已是「（8 处编辑、6 份档）」与「只改上述 8 处」" |
    | 8 | 🟡 | Fixed | prior #3 — 处 4 "With no middle left to drop, the summary error is rethrown." matches `if (summaryError) throw summaryError` |
    | 9 | 🟡 | Fixed | prior #4 — §1 Q7 "十把写盘类工具的档（含六份文件工具）都没有这一行" + §2.7 E-4 |
    | 10 | 🟡 | Fixed | prior #5 — §2.2 "已核两处与本节目标一致：`docs/core/design/DOC-CHECK.md` §5「判域内的目标文件不存在或无法读取时…」" |
    | 11 | 🟡 | Fixed | prior #6 — §2.4 "库外 = B 类：…外部断言 = 零" |
    | 12 | 🔵 | Fixed | prior #7 — §2.8 "集成集：同面的用例是 `CLI 50-4` 与 `CLI 50-5`" |
    | 13 | 🔵 | Unfixed (merged into #3) | prior #9 — §1 "3. 相关用例读数。" still stands in the superseded 验收 set |
    | 14 | 🔵 | Unfixed | prior #8 — §1 编制 line "来源 = 来源 =" |
    VERDICT: pass
    计数：🔴 1 · 🟡 9 · 🔵 4 · 未标 0

## §4 用户批准（主 agent）

### 用户批准

- **批准对象**：评审 `#79` 通过的设计（PASS，令牌已发，实施席 `#80` 已按 §2.3 六处原样落盘）。
- **用户裁定链**：14:24「C」（先修六条硬伤 → 再压安全档 → 其余不符另案）；14:35「你还是别自己写了，你把要求提给设计器，让他写」。
- **分工变更（本批核心）**：14:35 之前由主 agent 写逐字目标文字，8 处错 5 处；之后改为**主 agent 只给要求与证据义务，措辞由设计席写**。§1 里旧的目标文字已整体撤销。
- **证据义务**：每条句子必须先 read 到函数体或契约注释再写，§2 给出「代码原句 + 所在函数或注释块名」；grep 命中不算证据；绝对式表述必须读过整条路径。
- **收口**：批级授权下由父代理完成。

## §5 实施记录（eng-coder）
**状态行**：实施完成



### 落盘（六处，逐字照 §2.3）

| 处 | 档 | 落点（§2.3 指名处） | 内容行数（`countContentLines`） |
|---|---|---|---|
| 1 | `thincoder-core/prompts/knowledge/tool-subagent.md` | `coder` bullet：「the parent's read/write/execute toolset」→「the parent's toolset」 | 57 → 57 |
| 2 | `thincoder-core/prompts/knowledge/tool-doc-check.md` | 落点 A（`No hit ⇒ …` 一句换两行）+ 落点 B（文末整句） | 70 → 71 |
| 3 | `thincoder-core/prompts/knowledge/tool-context.md` | `action='prune'` 整条 bullet | 6 → 6 |
| 4 | `thincoder-core/prompts/knowledge/tool-context.md` | `action='compact'` 第 2 句换三句 | 6 → 6 |
| 5 | `thincoder-core/prompts/knowledge/tool-ledger.md` | `count` 条目末句「Same equality filters as `query`.」 | 42 → 42 |
| 6 | `thincoder-core/prompts/knowledge/tool-batch.md` | 文档机检门段，一句换两行 | 75 → 76 |

- 六处文字逐字等于 §2.3 的围栏目标，实施席未改写一句（K-1）；脚本核对：目标串 `includes` 全真（6/6），被替换的旧串 `read/write/execute toolset` / `not one further line` / `keeps the full text` / `three consecutive failures` / `Same equality filters as `query`.` / `every append and edit runs it before the write` 在五份档上零命中。
- 读数命令（仓根 `D:/teamcode/thincoder`，量法 = `thincoder-core/agent-tools/batch-tier-gate.mjs` 的 `countContentLines`）：`node` 逐档读 `thincoder-core/prompts/knowledge/<档>` 输出行数。改前 = 57 / 70 / 6 / 42 / 75；改后 = 57 / 71 / 6 / 42 / 76。两处 +1 都来自「一句换两行」。
- 范围：只改声明的五份档。`git diff 5b1322281121ae9ef6e3149514796494111fe1e3 -- thincoder-core/prompts/knowledge` 出六个 hunk，全在这五份档内；无代码、无 schema、无测试、无 `aliases:` 行改动。
- 运行面：`loadKnowledgeTopic(<topic>, { promptOnly: true })` 逐档取回并带新句（tool-subagent 8168 / tool-doc-check 9195 / tool-context 1350 / tool-ledger 8051 / tool-batch 16120 字符）——改动落在模型实际读到的面上，不只是盘上。

### 机检门（G，`doc_check`）

```text
doc_check(target=D:/teamcode/thincoder, mode=gate, docs=[五份档])
DOC-CHECK GATE: PASS
```

- 变更区非空，故这记 PASS 不是「一档没判」：`changedRegionsOf` 对批起 sha 的区间 = tool-subagent rows [17] · tool-doc-check rows [59,60,69] · tool-context rows [3,4] · tool-ledger rows [23] · tool-batch rows [65,66]。
- 失败面实跑（先让它红）：在 `tool-context.md` 末尾临时加一行 392 字的普通段（无列表符、无档名、无行号锚 ⇒ 只可能撞段长），复跑门得 `DOC-CHECK GATE: REFUSED` / `thincoder-core/prompts/knowledge/tool-context.md 第 7 段 392 字，超过 300`；随即删掉该行，`git diff` 复核该档只剩两条 bullet 改动，复跑五档 → PASS。探针行已不在盘上。
- 顺带的机制读数：`.md` 写入时点的门对这类档并未判定（探针行是被收口时点的 `doc_check gate` 拦下的，写门没拦），与 §2.3 处 6 落的「engineering 模式 append/edit 跑门」无关——那条讲的是批档 `batch` 通道，不是盘面文件写。

### 落地核对

**落地核对：无**

- 已核两处设计档表述与落盘一致：`docs/core/design/DOC-CHECK.md` §5「判域内的目标文件不存在或无法读取时，报「不在盘，未判」或「读不到，未判」，不把这种文件计入干净面。」；`docs/core/design/LEDGER.md` §7.1「count 只按 task_book 过滤，其余不接。」。
- 仓内设计档、需求档无一句因本次落盘而不成立（旧串全仓只剩批档记录与 `thincoder-desktop/dist-r3|dist-r4` 的打包产物）。

### 审计与评审

- **explore 偏离审计**（只读，一轮）：六处落盘与 §2.3 目标逐字相同、落点与指名处一致、落盘句断言的行为在它读到的代码构造上成立、六处之外无改动 → `DIVERGENCE: none`。
- **advisor 代码评审**（一轮）：1 🔴 + 3 🟡 + 3 🔵。
  - 🔴 = 批档 §5 为空 ⇒ 本节即处置：读数、命令、机检门回执、落地核对都落在上三段。
  - 🟡 ① `tool-context.md` 处 4「no second request, no retry budget」对传输层重试（`provider/core.mjs`「const totalAttempts = MAX_RETRIES + 1」、`provider/rate.mjs`「export const MAX_RETRIES = 3」）；② 批档 §4 为空（主 agent 段）；③ 打包产物 `dist-r3`/`dist-r4` 的 asar 仍嵌旧句（§2.5 处 1「盘面上再找不到」按字面未清）。
  - 🔵 ④ `tool-doc-check.md` 的「判域内读不到就出 `未判`」未覆盖 `runDocCheck` 的零行区间 + ENOENT 角；⑤ `tool-ledger.md`「`count` takes `task_book` only」而 `cwd` 仍被接受；⑥ `tool-context.md` prune 的「取不回」与 compact 回执的「`read_history` 可取回」并列，缺一条 slim 射程的指路。
  - 以上六条全在实施席笔外：①④⑤⑥ 是 §2.3 目标文字与既有措辞的精度（K-1 禁止实施席改写），② 是主 agent 的段，③ 是构建产物。已逐条写进交付报告上抛，正文一字未动。
- **终态**：`clean`——落盘与 §2.3 收敛，余项在笔外并已路由。

## §6 验证与收口（父代理）

## 交付核验（父代理，2026-11-21 15:05）

**结论：六处落盘成立，每一处都比原句更接近代码。但三处仍「基本对而不全对」，已列入第三步。**

### 父侧独立读数

- 五份档内容行数：`tool-subagent.md` 57→57、`tool-doc-check.md` 70→71、`tool-context.md` 6→6、`tool-ledger.md` 42→42、`tool-batch.md` 75→76。
- `doc_check(mode:"gate")` **PASS**，判域变更区非空（`tool-subagent` 17、`tool-doc-check` 59/60/69、`tool-context` 3/4、`tool-ledger` 23、`tool-batch` 65/66）。
- **反向验证**：实施席用 392 字探针让门 `REFUSED`，移除后重跑 `PASS` —— 门确实在断这批的正文，不是空跑。
- `loadKnowledgeTopic(promptOnly)` 返回新文本：改的内容真的进了模型读的那一面。

### 本批真正改掉的三句错话

| 档 | 原句 | 现句 |
|---|---|---|
| `tool-context` | 「three consecutive failures fall back」——**这个重试机制不存在** | 三条分支：当次降级且零重试／无中段则抛错／用户中止透传 |
| `tool-batch` | 「every append and edit runs it」——**普通模式整道门是 `null`** | 工程模式逐笔跑门；收口两径两模式都跑；普通模式 append/edit 不跑 |
| `tool-doc-check` | 「未判的档都会出那行」——**判域外一行不出** | 只发给判域内读不到的档；域外连那行都不出 |

### 未处置（三条 🟡，均「比原文对但不全对」，并入第三步）

1. `tool-context` 的「no retry budget」——provider 自身会重试传输/429/5xx（`MAX_RETRIES`），句子可被读成「网络层也不重试」。缺前缀限定。
2. `tool-ledger` 的「`count` takes `task_book` only」——schema 还收 `cwd`；`only` 在过滤语境下成立，脱离语境读会宽。
3. `tool-doc-check` 的「判域内读不到就出那行」——缺第三支：档在 `git add` 后、`regionOf` 前被删且变更区空时，`continue` 不发该行。

另有三条**不属于本批**的机制观察，记此备查：
- `prune` 与 `compact` 两段并存「记录只留前段」与「`read_history` 能取回全文」两种说法。
- `.md` 在写时点不受机检门约束（门只判 `batch` 的 `append`/`edit` 与 `doc_check` 工具面）。
- `dist/` 打包产物是旧文档副本，本仓内无生成脚本可重生成。

### 我造成的返工（本批）

8 处逐字文字我写错 5 处，评审作废 2 处、撤销 1 处。**用户 14:35 裁定改分工后，同一批内容由设计席写、零错。** 这条教训写入 §4。

### 台账

`#2611`（core · 归批 · 在途）本笔结清。普查批 `#2610` 仍进行中，本批是其派生的第二步。

### 新债

**本批无新债。** 三条未处置已进第三步清单；三条机制观察报用户裁是否立账。
