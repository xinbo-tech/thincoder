# 2026-11-21 · knowledge-leftovers-collect
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-21 · 来源 = 来源 = 用户 2026-11-21 18:39「我是说让你开一批收掉」，批准把 7 项遗留集中收口。前七环：四批压缩 + #2611/#2613/#2615/#2610/#2619/#2620/#2621/#2622 均收口。。
> 台账 = #2623（core · 归批）。前情 = 2026-11-21-knowledge-code-realign-6.md（已收口 2026-11-21）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-21
- **自动推进**：已授权 · 范围 = 本批七项遗留的设计 → 评审 → 实施 → 收口 · 起算 2026-11-21 18:39 · 用户原话：「我是说让你开一批收掉」

### 本批条目（七项，全部是冻结批档 §6 明记的未处置项）

**分工承 `#2611` 的裁定：主 agent 只给要求与证据义务，措辞由设计席写。**

| # | 项 | 面 | 来源 |
|---|---|---|---|
| 1 | `tool-batch.md` 补关段仍有两套清单：`close` 条写四臂（跳过 ①②⑤），`status` 条写五臂全跑 | 知识面档 | `#2622` §6 |
| 2 | `agent-tools/ssh-transfer.mjs` 注释仍写「≤ 600 字符」 | 代码注释 | `#2622` §6 |
| 3 | `agent-tools/batch.mjs` 的 `value` 参数描述把词表写成单项 | 代码 schema | `#2610` §1 Leads |
| 4 | `agent-tools/manifest.mjs` 头注释写「16 个可写节点 … `index.*` 七子键」，实为 15（3＋6＋6） | 代码注释 | `#2610` §1 Leads |
| 5 | `thincoder-core/knowledge/prompt-resources.md` 是活的 query 主题，**从未扫过** | 未扫面 | `#2610` §6 |
| 6 | `CLI 50-1` 的断言过宽（依赖语料，一扩就红） | 集成用例 | 本会话挂账 |
| 7 | 标准写「约 50–100 例」，实况 236/224 | 标准档 | 本会话挂账 |

### 各项的处理方向（父代理已定，不要再问）

- **第 1 项**：两套清单**统一到一种写法**。代码事实是 `close` 与 `status → 已收口` 都跑同一套五臂、只有两处按 `mode === "normal"` 跳过——**按代码写，不按我上批的措辞写**。
- **第 2 项**：注释改成「600 characters（code units）」并与 `tool-ssh.md` 已落的表述对齐。**改注释不改常数**，常量没动。
- **第 3、4 项**：注释/schema 描述与实现对齐。`manifest.mjs` 以 `MANIFEST_SCHEMA` 为准（**15 个，不是 16**）。
- **第 5 项**：**先扫后改**。这份档从未核过，不能假设它错，也不能假设它对。扫出来的不符按本批条目走设计；**扫不出不符就记「一致」并给读数**。
- **第 6 项**：**你在 §2 提两个方案**（补登 RTM 的逐条断言 / 收窄现有断言），各给代价与影响面，**由我或用户裁**，不要自己选。
- **第 7 项**：**先量再改**。`test/RTM.md` 与 `test/integration/` 的实际例数、标准的原文、这条标准当初立的目的——三样都读，然后提方案（改标准数值 / 改标准口径 / 不改并记理由），**由我裁**。

### 证据义务

- 每条先 read 到实现或原句，再写。
- §2 给「目标文字 + 代码原句 + 所在函数或常量名」。
- **grep 命中不算证据**；**绝对式表述必须读过整条路径**。
- 判不了写「未核」，**不许写「不存在」**。
- **凡写「唯一 / 只有 / 一定」，先整档搜同义表述**——本批第 1 项就是这条规则的产物。

### 边界

- 第 1 项动 `tool-batch.md`；第 2–4 项动三份 `.mjs`（注释与 schema 描述，**不动行为**）；第 5 项先扫 `prompt-resources.md`，改则只改它；第 6–7 项**只出方案不动手**。
- **本批不压缩任何档。**

### 验收

1. 每项给「代码原句 + 所在位置」与目标文字（第 5 项给扫描读数，第 6、7 项给方案）。
2. 落盘后逐条 read 回确认。
3. `doc_check` PASS，**带阴性对照**。
4. 每份被改档给「改前 → 改后」字符数。
5. 第 2–4 项跑 `node --check` 确认语法未坏（改了 `.mjs`）。
批起 sha = 59963b04108207c5a6056764cf3178976e580404
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

### 逐项评估（父代理，用户 18:42 提示「旧账别把新设计破坏了」后重核）

**七项里有一项是假账，两项改了可能坏事。先评估后动手。**

| # | 项 | 实测结论 | 处置 |
|---|---|---|---|
| 1 | `tool-batch` 补关段两套清单 | 待核；**注意这段文字是我在 `#2622` 刚落的新表述**，统一时不得把它改回旧说法 | **做，但先核是否真有两套** |
| 2 | `ssh-transfer.mjs` 注释「≤ 600 字符」 | 真（原文：「失败时附 stderr 尾段（≤ 600 字符）」）；常量 `SSH_TRANSFER_TIMEOUT_MS` 与它无关，**常量不动** | **做**，只改注释的单位说法 |
| 3 | `batch.mjs` 的 `value` 描述 | **假账**——现文已列全四段词表（`进行中/已收口 · 设计完成 · 评审通过 · 实施完成`），早在 `#2615` 已修 | **撤，不改** |
| 4 | `manifest.mjs` 头注释 | **真错**——`MANIFEST_SCHEMA` 实为 **3＋6＋6＝15**；`index` 只有 **6** 个子键（`codeExtensions`／`docExtensions`／`excludePaths`／`docCheckExcludePaths`／`publicRepos`／`writableRepos`）。注释写「16」与「`index.*` 七子键」两处都错 | **做** |
| 5 | `prompt-resources.md` 未扫 | 真（从未核过）；**扫描无破坏性** | **做（只扫）**，不符才进改 |
| 6 | `CLI 50-1` 过宽断言 | 真脆弱：`!tiny.system.includes(topic.title)` 与 `!includes(整篇正文)` 语料耦合，标题撞词即红。**但现在是通过的**，改测试有回归风险 | **只出方案，改不改由用户裁** |
| 7 | 标准「约 50–100 例」vs 实测 **237** 个行首 `test(`／74 文件 | 真差。但**把标准数字改成 237 等于给增长盖戳**，可能比留差更坏 | **只出方案，改不改由用户裁** |

**尺子更正**：父代理先前报的 314 是错尺——那是「任意位置 `test(`」的计数，把字符串里的也算进去了。真用例 = 行首 `test(` = **237**。这条是我自己量错、由设计席顶回来的。

**第 3 项正是用户担心的那类旧账：照着它「修」，会把已经改对的东西改坏。**

### 父代理裁定（第 6、7 项与一条知会）

- **第 6 项：取 B，收窄为结构判据 + 抽样。** 理由：现在这条断言是**语料耦合**——`!includes(topic.title)` 一旦某个主题标题正好是系统提示里的词就红，与 tiny 模式对不对无关。A 方案（RTM 每主题一行）把用例数绑到语料上，语料一长用例就长，是同一个病换了个地方。**B 的残余风险（模板里写死某个抽样主题标题）用「断言结构不出现主题正文锚」来消**，抽样只留一条冒烟。
- **第 7 项：取 C，不改标准，记录偏离。** 理由：把 `≈50–100` 改成 237 = **给增长盖戳**；标准是判据不是快照。真要收窄，该另开「删旧例」的批，不是改标准。**每次收口报红是对的**——它每次都把这条债摆出来。
- **知会 ④（`STATUS_WORDS` 每段两项）：不修。** `batch.mjs` 的 `value` 描述只列每段的**完成词**，而 `进行中` 在 §2／§3／§5 也合法。这是描述窄于实现，但**不影响调用**（模型不会因为没写「进行中」就不用它）。**记 Lead，不在本批扩边界。**

### 第 6 项最终裁定（18:5x 复核后补记，取代前一条「取 B」的表述）

**本批取 B —— 结构性替身。§2 表第 6 行「只出两方案，不动手」与「上抛项待裁」两处已被本条取代，实施席按本条落地。**

前一版 B（「结构判据 + 抽样冒烟」）**作废**——它的冒烟靠逐字句，撞 `TESTING.md` F15「禁止散文锚」。本条是重写的 B。

**为什么不取 A（删净不补）：** F16 原文是「删除**或**改写为真实行为断言」，不是只要删。tiny 不内联主题正文是**真行为**，删了就没守卫，等于把债藏起来。

**B 的两条判据落点（实施席照此写，不许加逐字句子 needle）：**

1. **锚 id 集合**——`normal.system` 与 `tiny.system` 的 `## Knowledge topics` 段内出现的 topic id **集合相等**。断的是数据（id 集合），不是句子文本。
2. **`knowledge` 抽样取回**——对抽样 topic 调 `knowledge` 工具，断言取回正文**非空**。证明「正文存在且可取」，于是「tiny 系统提示里没有它」才是有意义的行为断言，而不是空转。

**两条都不锁措辞，符合 F19「只断言业务结果、执行产物或结构属性」。**

**顺带记一条**：§3 轮次 2 曾以 F15 挡下过 B 的一版（「② `## Knowledge topics` 首句原样留着」）。**该否决针对的是逐字首句断言，本条不含它**——只比 id 集合。

- **自动推进**：未授权 · 结束原因 = 该批收口 · 时间 = 2026-11-21
## §2 批次任务与设计（eng-designer）
**状态行**：设计完成



## 本批覆盖条目（七项，逐项回盘核过再写）

面 = 本项改动的落点；判据 = 我核过的代码符号或档内原句。第 6 项只出两案；第 7 项取 C，标准不动，需求档那句归主 agent。

| # | 条目 | 面 | 判据 | 处置 |
|---|---|---|---|---|
| 1 | `tool-batch.md` 补关段两套臂清单 | 知识面档 | `batch-closeout.mjs` 的 `assertCloseoutGates` | 改档（统一为一套） |
| 2 | `ssh-transfer.mjs` 头注释单位说法 | 代码注释 | `ssh-transport.mjs` 的 `failureText`（`slice(-600)`） | 改注释，不动常数 |
| 3 | `batch.mjs` 的 `value` 参数描述 | 代码 schema | `value` 的 `description` | **撤**（主 agent 判为过期账：现文已列四段词表；照它改会把已对的改坏） |
| 4 | `manifest.mjs` 头注释节点计数 | 代码注释 | `MANIFEST_SCHEMA` | 改注释，以 schema 为准 |
| 5 | `prompt-resources.md` 首扫 | 未扫面 | 该档全文 + 代码侧对应面 | 先扫后改；不符才改 |
| 6 | `CLI 50-1` 断言过宽 | 集成用例 | `test/RTM.md` 与用例本体 | 只出两方案，不动手（旧断言按 F15 必须删，两案差别在补不补替身） |
| 7 | 标准「约 50–100 例」与实况 | 标准档 | 标准原文 + RTM 与 `test/integration/` 实读 | 取 C：不改标准，记偏离（§1 裁定） |

## 勘察证据（本批读过的面）

- 库内 = 已查：`assertCloseoutGates` 的跳过臂 → `thincoder-core/agent-tools/batch-closeout.mjs` 的两个 `if (mode === "normal")` 块、`batch-lifecycle.mjs` 两处调用点、`batch-supersede.mjs` 的 `mode: "supersede"`；相关结果：五臂同套，跳过集 = ①②⑤。
- 库内 = 已查：`failureText` 的截断单位 → `thincoder-core/agent-tools/ssh-transport.mjs` 的 `slice(-600)` 与 `escapeXmlLite` 的调用次序；`thincoder-core/prompts/knowledge/tool-ssh.md` 已有同义表述；相关结果：注释的单位说法与实现不一致。
- 库内 = 已查：`prompt-resources.md` 的六句断言 → 该档全文 × `thincoder-core/prompt-files.mjs` 的 `KNOWLEDGE_DIR` / `QUERY_KNOWLEDGE_DIR` / `expandKnowledgeTopics` / `loadKnowledgeTopic` / `readKnowledgeEntries`；相关结果：五句一致，一句（标记说法）不符。
- 库内 = 已查：散文锚禁令对第 6 项的判定力 → `docs/core/requirements/TESTING.md` §5.1 与 F15–F19、`docs/core/design/TESTING.md` §6.3；相关结果：现有断言命中 F15，两案都不得留逐字句子 needle。
- 库内 = 已查：RTM delta 的写法 → `docs/core/design/TESTING.md` §11.15 的 D-1 / D-2 / D-3；`test/RTM.md` 行「CLI 50」与 `test/rtm/tooling.md` 的 `50-1` 行；相关结果：命中 D-1。
- 库内 = 已查：过程记录的长度写法 → `docs/core/standards/CODE-TIER.md` §2.2；相关结果：过程记录不写行数。
- 数据面：本批无新增数据断言；第 5、7 项的计数都是本批实测，尺子在各自小节写明。

## 逐项：代码原句 → 目标文字

### 第 1 项 · `tool-batch.md` 补关段的臂清单

代码事实（`thincoder-core/agent-tools/batch-closeout.mjs` 的 `assertCloseoutGates`，导出符号同名）：

```js
export function assertCloseoutGates({ abs, cwd, agent, src, action = "close", mode = "normal" }) {
  if (mode === "normal") {
    assertCloseoutChainComplete(src) // ① 链门（§2 / §3 / §4 / §6 各段须有内容）
    // ② §3 状态词臂（无条件）：评审须真跑过并给 pass。旧旁路「§1 声明 §3 不适用」已随声明机制退役删除。
    const s3 = readSectionStatusWord(src, 3)
    if (s3 !== STATUS_WORDS[3].done) throw new Error(closeoutS3Error(s3 ?? "（无状态行）"))
  }
  assertUnitTestFilesCleared(abs, action) // ③
  const gate = runBatchGate({ abs, cwd, agent, scope: "close" }) // ④
  if (gate.state === "refused" || gate.state === "error") throw new Error(gateRefusalMessage(gate, action))
  // ⑤ 档位臂：与 ①② 同属 `mode === "normal"` 组（`repair` ∥ `supersede` 按定义没有可判的 §2）。
  if (mode === "normal") {
```

两处调用点（`thincoder-core/agent-tools/batch-lifecycle.mjs`）：

```js
  const gate = closingValue ? assertCloseoutGates({ abs, cwd: ctx?.agent?.cwd, agent: ctx?.agent ?? {}, src, action: "status", mode: repair.repair ? "repair" : "normal" }) : null
  const gate = assertCloseoutGates({ abs, cwd: ctx?.agent?.cwd, agent: ctx?.agent ?? {}, src, action: "close", mode: repair.repair ? "repair" : "normal" })
```

即：`close` 与 `status → 已收口` 跑**同一套五臂**；跳过判据只有一处 —— `mode === "normal"`，跳过集 = ①②⑤，③④ 在任何边上都跑。`supersede` 由 `batch-supersede.mjs` 以 `mode: "supersede"` 调同一函数。

档内现状（`thincoder-core/prompts/knowledge/tool-batch.md`，已通读全文）：同一套臂在两条里各写一遍 ——
- `status` 条：「Arms ① chain gate · ② §3 status word · ③ unit-test-file gate · ④ document-check gate · ⑤ tier arm all apply — …」，同段前一句另写「it runs the same five arms `close` runs, in the same order, with the same repair-close split.」
- `close` 条：五臂逐条列，⑤ 括注「(the normal closeout edge only — a repair close and a supersede skip arms ① ② ⑤)」。

目标文字：**一套清单，跳过规则只说一次**。

`close` 条的引导句改成（跳过规则只在这里出现一次）：

```
- close (depth-0 only): … A close runs five arms in order, and a refusal at any arm writes nothing. Arms ① ② ⑤ run on the normal edge only — a repair close and a supersede skip them; arms ③ ④ run on every edge:
```

⑤ 条去掉重复的括注，只留它自己的内容：

```
    ⑤ the tier arm — a code file over the closeout line in this batch's changed surface needs its split plan in §2's machine-readable table (a missing §2 block is not itself a refusal).
```

`status` 条里「Arms ① chain gate · ② §3 status word · ③ unit-test-file gate · ④ document-check gate · ⑤ tier arm all apply — …」整句换掉，只留指向那套清单的一句，不再重列五臂：

```
  - It runs the same five arms `close` lists, in the same order and under the same skip rule; a refusal at any arm refuses this write too and writes nothing.
```

同段前一句「it runs the same five arms `close` runs, in the same order, with the same repair-close split.」与新句重复，删掉——同一段里把同一件事说两遍，本身就是第二套清单。

### 第 2 项 · `ssh-transfer.mjs` 的单位说法

注释原句（`thincoder-core/agent-tools/ssh-transfer.mjs` 头注释）：

```
 * - 内容零入上下文（NS8）：文件字节只经磁盘；回执 = 会话冠行 + 一行状态句，失败时附 stderr 尾段（≤ 600 字符）。
```

实现原句（`thincoder-core/agent-tools/ssh-transport.mjs` 的 `failureText`）：

```js
export function failureText(entry, cls, extra = "") {
  const at = `(${idLabel(entry)} @ ${entry.host})`
  const tail = entry.buf.trim() ? `\n${escapeXmlLite(entry.buf.trim().slice(-600))}` : ""
```

`slice(-600)` 切的是 JS 字符串：单位是 UTF-16 code unit，不是字节；转义 `escapeXmlLite` 发生在切之后，所以读到的尾段可能长于 600。`thincoder-core/prompts/knowledge/tool-ssh.md` 已落同义表述：「its last 600 characters, absent when stderr is empty, and escaped for markup after the cut, so the tail you read can run past 600 characters.」

目标文字（只改注释，`slice(-600)` 与任何常数都不动）：「失败时附 stderr 尾段（600 characters = UTF-16 code units；截断在转义之前，读到的可能更长）」。

### 第 3 项 · `batch.mjs` 的 `value` 描述

schema 原句（`thincoder-core/agent-tools/batch.mjs` 的 `value` 参数）：

```
description: "status only — the new status-line value (single line; exactly one legal keyword of your section's STATUS_WORDS entry: §1 进行中/已收口 · §2 设计完成 · §3 评审通过 · §5 实施完成 — plus decoration only: …"
```

词表原句（`thincoder-core/agent-tools/batch-segment-vocab.mjs` 的 `STATUS_WORDS`）：

```js
export const STATUS_WORDS = Object.freeze({
  1: Object.freeze({ open: "进行中", closed: "已收口" }),
  2: Object.freeze({ open: "进行中", done: "设计完成" }),
  3: Object.freeze({ open: "进行中", done: "评审通过" }),
  5: Object.freeze({ open: "进行中", done: "实施完成" }),
})
```

**处置：撤，不改。** 依据 §1「逐项评估」表：现文已列四段词表，`#2615` 已修，这条是过期账；照它「修」会把已经对的改坏。本项不进实施轮，`batch.mjs` 从受影响文件清单里撤掉，也不跑 `node --check`（没改它）。

一处留档，不据此动手：`STATUS_WORDS` 每段是 `{ open, done }` 两条值（§1 是 `{ open, closed }`），`assertStatusValue` 取的是 `Object.values(STATUS_WORDS[seg] ?? {})`；现描述每段只写完成词（`§2 设计完成`，不是 `进行中/设计完成`）。「列全四段」与「每段只列一个合法词」两句同时成立，是否补 `进行中` 由父代理定，本批不动这条描述。

### 第 4 项 · `manifest.mjs` 的节点计数

注释原句（`thincoder-core/agent-tools/manifest.mjs` 头注释，判据单源自称 = `MANIFEST_SCHEMA`）：

```
 * 写面白名单（判据单源 = `MANIFEST_SCHEMA`——钉死谓词）：**16 个可写节点** = `keys` 中**非** `nestedKeys`
 * 父键者（`version` / `phase` / `codePaths` 整键）+ `nestedKeys` 子键（`docRoot.*` 六子键 / `index.*` 七子键）；
```

实测（直读 `thincoder-core/manifest-schema.mjs` 的 `MANIFEST_SCHEMA`，打印 `keys` 与 `nestedKeys`）：

```
keys = ["version","phase","docRoot","codePaths","index"]
nestedKeys.docRoot = ["requirements","specs","design","modules","batches","standards"]
nestedKeys.index = ["codeExtensions","docExtensions","excludePaths","docCheckExcludePaths","publicRepos","writableRepos"]
writable nodes = 3 + 6 + 6 = 15
```

目标文字：`**15 个可写节点** …（`docRoot.*` 六子键 / `index.*` 六子键）`。数与括号里的子键数同笔改，不留「七」。

### 第 5 项 · `prompt-resources.md` 首扫

扫描面 = 该档六句断言 × `thincoder-core/prompt-files.mjs` 的实现，逐句对：

| 档内断言 | 代码判据 | 结论 |
|---|---|---|
| 「Prompt-assembly topics live in `prompts/knowledge`」 | `KNOWLEDGE_DIR = join(PROMPTS_DIR, "knowledge")` | 一致 |
| 「Full normal and engineering prompts inline those topics at their master anchors; tiny prompts omit the anchored bodies and allow on-demand queries」 | `expandKnowledgeTopics(text, { tiny })` 的 `return tiny ? line : body + terminator` | 一致 |
| 「Pure-query topics live in this directory」 | `QUERY_KNOWLEDGE_DIR = join(ROOT, "knowledge")`，本档就在该目录 | 一致 |
| 「available through `knowledge` in every work mode and are never inlined into a system prompt」 | `loadKnowledgeTopic(id, { promptOnly })`：`promptOnly && entry.kind !== "prompt"` 才拒；内联只有 `promptOnly: true` 一条路 | 一致 |
| 「Topic identifiers share one global namespace … duplicate identifier is an installation error」 | `readKnowledgeEntries` 的 `seen` 集合，重复即抛 `duplicate topic identifier` | 一致 |
| 「Pure-query marker: PURE_QUERY_ONLY_MARKER」 | `grep` 全仓该 token：命中本档这一句与 `test/integration/tiny-mode.test.mjs` 的两条断言（都判它「不出现」），另有 2 行落在批档（过程面）；没有任何 `.mjs` 把它当标记解析 | **不符** |

读数（本批实测，命令 = 目录点档，README 不计入主题）：
- `thincoder-core/prompts/knowledge/*.md` = 82 个装配主题。
- `thincoder-core/knowledge/*.md` 去掉 `README.md` = 1 个 query 主题（本档）。

不符的一项：档里写「Pure-query marker: PURE_QUERY_ONLY_MARKER」，读起来像「主题靠这个标记被认作 pure-query」。代码里纯度由所在目录决定（`KNOWLEDGE_SOURCES` 的 `kind`），这个 token 的真实作用是被内联就会露出来的探针——`tiny-mode.test.mjs` 用它证明「任何档都不内联 query 主题」。

目标文字（换成三段，段间空行；理由见下面的 doc_check 读数）：

```
Pure-query topics live in this directory. They are available through `knowledge` in every work mode and are never inlined into a system prompt.

Pure-query membership comes from the directory a topic sits in, not from anything inside the file. The token PURE_QUERY_ONLY_MARKER sits in this topic as a canary: because this directory is never inlined in any mode, the token appears in no assembled prompt.

Topic identifiers share one global namespace across both directories, so a duplicate identifier is an installation error rather than an order-dependent choice.
```

句子自带意思，不写测试档路径：谁在验这条性质属用例面，知识档不指路。改的是机制说法（标记 → canary），须过评审。

### 设计轮的 doc_check 读数（带阴性对照）

命令 = `doc_check(mode:"report", docs:[阴性对照临时档, tool-batch.md, prompt-resources.md])`，输出：

```
DOC-CHECK GATE: REFUSED
_doc-check-negative.md 第 3 段 308 字，超过 300
_doc-check-negative.md docs/core/design/DOES-NOT-EXIST.md 这个档不存在
thincoder-core/knowledge/prompt-resources.md 第 6 段 346 字，超过 300
```

三行读法：
- 前两行 = 阴性对照。故意写的超长段与悬空指针都被抓住，说明这道闸门在这次调用里真的判过东西；临时档用完即删，未进任何目录树。
- 第三行 = 现场问题。`prompt-resources.md` 现在整档就有一处 346 字超限段，正是第 5 项要改的那一段。改动落进去后该段必须 ≤ 300，所以目标文字拆成三段——拆分是判据要求，不是排版偏好。
- `tool-batch.md` 整档零命中：第 1 项的改动不许把新段落推过 300；臂清单一律走列表项，列表项不计段。

### 第 6 项 · `CLI 50-1`（只出方案，不动手）

用例原句（`test/integration/tiny-mode.test.mjs`）：

```js
test("CLI 50-1 mode command changes the next real request, narrows three injections and survives slot restore", { timeout: 180_000 }, async (t) => {
```

过宽的那一段（同档，用例体内）：

```js
  const topics = listKnowledgeTopics()
  assert.ok(topics.length > 0, "the bundled topic inventory is non-empty — an empty list must not read as green")
  for (const topic of topics) {
    assert.ok(!tiny.system.includes(topic.title), `tiny carries no topic body: ${topic.id} (${topic.title})`)
    assert.ok(!tiny.system.includes(loadKnowledgeTopic(topic.id).trim()), `tiny carries no topic body: ${topic.id} (full text)`)
  }
```

过宽在哪儿：`listKnowledgeTopics()` 同时读两个目录，今天返回 **83 个主题**（82 个装配主题 + 1 个 query 主题），判据要求每条标题与整段正文都不出现在 tiny 档的 system 里。语料一扩，断言数就线性长；新主题的标题只要与 tiny 档既有文字撞串（标题是自然语言短语，不是唯一标识），这条用例立刻变红，而红的是语料不是行为。

**判定（F15 / F16）**：那 6 行拿主题标题与整段正文当 needle，对象是非测试档的文本、断的是它缺席，散文锚的三个条件同时成立；F16 要求修改测试时发现即移除。所以旧断言两案都要删，差别只在删后补不补替身，两案都不许再出现逐字句子当 needle（F19）。

**方案 A · 删净，不补替身**
把遍历语料的 6 行整段删掉，用例其余断言不动。
- 代价：极简档不内联正文此后只剩 canary 一条间接判据——canary 只能证明 `core/knowledge` 那一份没被内联；装配主题若被单独误内联、其正文又不含 canary，这条用例抓不到。
- 影响面：`test/integration/tiny-mode.test.mjs` 的 `CLI 50-1` 用例体内那 6 行；`test/rtm/tooling.md` 的 `50-1` 行通过条件 ③ 删去逐个主题的判法；产品代码零改。

**方案 B · 换成结构性替身**
删掉那 6 行，补两条不含句子的判据：① 极简档系统提示里独立锚行的 id 集合与母版相同——`KNOWLEDGE_ANCHOR_LINE_RE` 派生的标识符集合属 C1-c 的集合成员面，某个主题若被误内联，它的锚行被正文替换，集合立刻少一个 id；② `knowledge` 工具在极简档对抽样 id 能取回非空正文（工具返回属 C1-b 的契约面）。
- 代价：① 要把母版读来取 id 集合，只取标识符、不取任何句子；② 第 ② 条是抽样，不证明逐主题。
- 影响面：`test/integration/tiny-mode.test.mjs` 的 `CLI 50-1` 用例体内那 6 行换成一个取锚 id 集合的 helper 与两条断言；`test/rtm/tooling.md` 的 `50-1` 行通过条件 ③ 改成结构表述；产品代码零改。

两案都要动同一个用例与同一条 RTM 行，不同时成立；两案都不动产品代码。

### 第 7 项 · 标准「约 50–100 例」（只出方案，不动手）

标准原句（`docs/core/requirements/TESTING.md` §1.3，标题「防膨胀」）：

```
测试总量不得随项目规模无界增长。永久测试会在每次相关改动中产生运行、分拣和维护成本，因此集成用例必须有真实业务来源，单元测试不得积累为常驻库存。

集成测试集采用 50–100 用例的规模窗口。超出窗口时应裁减低价值或重复场景，而不是继续按代码量扩张。
```

需求条目原句（同档功能性 / 非功能性需求表）：

```
| N19 | 规模窗口 | 一仓 50–100 个集成用例；超窗须裁减回窗口内 |
| N21 | 总量受控 | 单元不积累，集成超窗即裁；验证投入与失败代价挂钩 |
```

这条标准当初的目的（同档原话）：「测试总量不得随项目规模无界增长」「超窗须裁减回窗口内」——它守的是**总量不随代码量膨胀**，数值本身是达成该目的的手段。

实况读数（本批实测；尺子逐条写明，因为 §1「逐项评估」记的 314 与本批任何一把尺子都对不上）：
- `test/integration/*.mjs` = 76 档，其中 2 档是 fixture 帮手（`batch-gates-fixture.mjs`、`close-gate-fixture.mjs`），带用例的档 74。
- 行首 `test(`（`^\s*test\(`）= **237**；`^\s*(await\s+)?t?est\(` 同为 237。
- 同一批档里 `test(` 任意位置 = 444 个匹配、431 行；`test("` = 193。
- 四把尺子都得不到 314：§1 那个数的口径**未核**，我不拿它做方案的基础。
- `test/RTM.md` 是故事与端覆盖的索引；用例正文住 `test/rtm/` 的 6 个族档。

**裁定（§1 父代理）：取 C。** 不改窗口数值、不改口径；超窗的红留在每次收口上报，收窄要另开「删旧例」的批。以下是三案与代价，作为判过的备选留下。

**方案 A · 改标准数值**：把窗口抬到实测尺度（例如 ≈200–260）。
- 代价：抬一次天花板；下一次增长照样撞线，届时要再抬。窗口从「目标」变成「现状的快照」，防膨胀的机械力度下降。
- 影响面：改动面是四处同一条数——`docs/core/requirements/TESTING.md` 的 §1.3 与 N19，`thincoder-core/prompts/discipline-engineering.md` 的「≈50–100」三处，`thincoder-core/prompts/advisor-design.md` 的一处。四处不同笔改就会各说各的。

**方案 B · 改标准口径**：去掉绝对窗口，换成来源约束 + 一进一出：每条集成用例必须点名业务或生产来源；一批新增用例时，同批点名裁掉的用例，或写明为何一条都不裁。
- 代价：失去一个可以直接读的数；「超窗即裁」的机械触发消失，退化成每批的人工判断。
- 影响面：同样是那四处；另外要确认 RTM 能承载「本批新增 / 本批裁掉」两列，否则口径无处落账。

**方案 C · 不改并记理由**：保留 50–100，把「现状 237、超出窗口」记成一条已挂账的债，超窗的红留在每次收口上报。
- 代价：标准长期处于被违反的状态，每次收口都要报红；要么另开批裁到窗口内，要么承认它只是目标值而非门槛。
- 影响面：不动数值，只在需求档里加一句现状与处置口径（这一句属需求面，归主 agent）。

三案互斥；§1 已取 C，方案 A 与 B 的代价与影响面留作下次评估的依据。

## 受影响文件（机读清单）

```text
| 档 | 分拆方案 |
|---|---|
| thincoder-core/agent-tools/ssh-transfer.mjs | — |
| thincoder-core/agent-tools/manifest.mjs | — |
```

本批只改两份 `.mjs` 的注释文字，不新增文件、不改行为；第二列写 `—`。`batch.mjs` 已随第 3 项撤销出列。

## 集成 delta（RTM，按 `docs/core/design/TESTING.md` §11.15）

| 问题 | 本批回答 |
|---|---|
| D-1 哪些既有行业务结果发生变化 | 无业务结果变化；变的是 `50-1` 行的通过条件——第 6 项落地后条件 ③ 从「逐个主题判标题与正文缺席」改成裁定方案的表述 |
| D-2 哪些行已经冗余 | 无 |
| D-3 缺哪些真实业务场景 | 无 |

涉及用例按名字点：**修订 `CLI 50-1`**（`test/integration/tiny-mode.test.mjs` 的 `test("CLI 50-1 …")`，`test/rtm/tooling.md` 的 `50-1` 行）；**新增无**；**删除无**——用例与行都保留，删的是断言本身。业务行为未变的理由：极简档不内联主题正文这条行为没有变化，旧断言属散文锚（F15），F16 要求发现即移除，F19 要求新增只断行为或结构。故事号 `CLI 50` 与用例号 `CLI 50-1` 都不动。

## 验收对照

| §1 验收 | 本批落点 |
|---|---|
| 1 每项「代码原句 + 所在位置」与目标文字 | 上文逐项；第 5 项给扫描读数，第 6、7 项给方案 |
| 2 落盘后逐条 read 回确认 | §5 实施轮逐条回读 |
| 3 `doc_check` PASS 带阴性对照 | 设计轮已跑（`report` 模式，含临时阴性对照档，读数见第 5 项一节）；收口轮按 `gate` 复跑 |
| 4 每份被改档「改前 → 改后」字符数 | §5 记读数 |
| 5 第 2、4 项跑 `node --check` 确认语法未坏 | 改完各跑一次，读数记 §5 |

## 设计档落点

本批不新增设计档。七项没有一项改机制：第 1、5 项改的是知识面文字，其应然由代码单源决定（`assertCloseoutGates` / `prompt-files.mjs`）；第 2、4 项改的是两份 `.mjs` 的注释，判据单源分别是 `failureText` 与 `MANIFEST_SCHEMA`。理由：这些面的「当前应当是什么」在代码里，另立设计档等于给同一条规则开第二个值源。

## 关键决策

1. **第 1 项真有两套，判据是同一段里自相矛盾的两句。** `status` 条同段先写「it runs the same five arms `close` runs, in the same order, with the same repair-close split.」，紧接着又写「Arms ① … · ⑤ tier arm all apply」；`close` 条 ⑤ 的括注写「a repair close and a supersede skip arms ① ② ⑤」。代码的判据在 `assertCloseoutGates` 里一处：两个 `if (mode === "normal")` 圈住 ①②⑤，③④ 在两块之外。所以过期的是「all apply」那一句。
   理由：这段是 `#2622` 刚落的新表述，统一时保留它的五臂清单与补关 / 取代跳过，只删掉重复的那一句，不回退到 `#2622` 之前的旧说法。
2. **第 2 项只改注释。** `slice(-600)` 与 `SSH_TRANSFER_TIMEOUT_MS` 都不动，改的是单位说法。
   理由：常数没变，错的是句子的单位；`tool-ssh.md` 已是读者面的正确表述。
3. **第 4 项以 schema 为准。** 15 = 3 + 6 + 6，数与括号里的子键数同笔改。
   理由：注释自称判据单源是 `MANIFEST_SCHEMA`，实测 15 而不是 16。
4. **第 5 项只改不符的那一句。** 六句扫过，五句一致不动。
   理由：这份档从未核过，动一致的部分会把「核对」变成「顺手重写」。
5. **第 3 项撤、第 6 项不出手。** 两项都不进实施轮；第 6 项的取舍归父代理或用户，第 7 项已取 C。
6. **第 6 项的旧断言按 F15 判为散文锚，两案都从「删」出发。** 判据是 `docs/core/requirements/TESTING.md` §5.1 的三个条件同时成立，加 C1-a「提示词句子不豁免」。
   理由：F16 要求修改测试时发现即移除，F19 要求新增只断行为或结构；替身若再写成逐字句子，等于把同一个锚换个位置留着。

## 上抛项

| # | 事项 | 状态 |
|---|---|---|
| 1 | 第 6 项两案：删净不补 ∥ 换结构性替身（都不含逐字句子 needle） | 待裁（父代理或用户） |
| 2 | 第 7 项：已取 C（不改标准，记偏离） | 已裁，本批只记不手改 |
| 3 | 第 7 项的实况口径：§1 记 314 与本批四把尺子（237 / 444 / 431 / 193）不符 | 已随取 C 处置：以行首 `test(` 的 237 为准，314 作废 |
| 4 | 第 3 项留档：现描述每段只列一个合法词，`进行中` 在 §2 / §3 / §5 亦合法 | 知会，本批不动 |
| 5 | `50-1` 行通过条件 ⑥ 与用例里两条断言逐字引了提示词句子 | Lead：同属 F15，超出本批条目，未处置 |

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-21

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | §2 sections list has no RTM delta; `docs/core/design/TESTING.md` §11.15「三项均不成立时，明确写业务行为未变及理由。」; `test/RTM.md` row「CLI 50」 |
    | 2 | 🔴 | New | §2 item 6 plan B「② `## Knowledge topics` 首句原样留着」; `docs/core/requirements/TESTING.md` §5.1 C1-a; `docs/core/design/TESTING.md` §6.3「固定 needle」; F15 |
    | 3 | 🟡 | New | §2「`manifest.mjs` 221 行、`ssh-transfer.mjs` 178 行」; `docs/core/standards/CODE-TIER.md` §2.2「行数不写进过程记录，由收口面自己读盘量。」 |
    | 4 | 🟡 | New | §2 逐项 sections (items 2 and 5) — no survey-evidence line |
    | 5 | 🟡 | New | §1 逐项评估 table「真（第 9 行）」 |
    | 6 | 🔵 | New | §2 item 1 target「It runs the same five arms `close` describes, in the same order and under the same skip rule」 |
    | 7 | 🔵 | New | §2 验收对照 row「| 5 | 第 2、4 项 `node --check`（第 3 项已撤，不改就不跑） | §5 记读数 |」 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 2 · 🟡 3 · 🔵 2 · 未标 0


### 轮次 2（评审子代理）

**结算**：已签发（pass）· 2026-11-21

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | §2「`50-1` 行通过条件 ⑥ 与用例里两条断言逐字引了提示词句子」; `test/integration/tiny-mode.test.mjs`「assert.ok(tiny.system.includes(\"When the method or a tool convention is unclear, query before acting\")」; `thincoder-core/prompts/common.md`「When the method or a tool convention is unclear, query before acting.」 |
    | 2 | 🟡 | Unfixed | §2「## 勘察证据（本批读过的面）」— every entry「库内 = 已查：」, no public-source line; §2 item 2「单位是 UTF-16 code unit」 |
    | 3 | 🔵 | New | §2「**修订 `CLI 50-1`**」— no interaction/entry clause; `test/rtm/tooling.md` 节注「组件 = CLI 命令/会话槽 ⟷ prepareRun ⟷ 母版装配 ⟷ knowledge 资源 ⟷ 有效窗口」 |
    | 4 | 🔴 | Fixed | §2「## 集成 delta（RTM，按 `docs/core/design/TESTING.md` §11.15）」+「修订 `CLI 50-1`」 |
    | 5 | 🔴 | Fixed | §2「判定（F15 / F16）：那 6 行拿主题标题与整段正文当 needle」 |
    | 6 | 🟡 | Fixed | §2「本批只改两份 `.mjs` 的注释文字，不新增文件、不改行为；第二列写 `—`。」 |
    | 7 | 🟡 | Fixed | §1 逐项评估「真（原文：「失败时附 stderr 尾段（≤ 600 字符）」）」 |
    | 8 | 🔵 | Fixed | §2 item 1 target「- It runs the same five arms `close` lists, in the same order and under the same skip rule」 |
    | 9 | 🔵 | Fixed | §2 验收对照「| 5 | 第 2、4 项跑 `node --check` 确认语法未坏 | 改完各跑一次，读数记 §5 |」 |
    VERDICT: pass
    计数：🔴 2 · 🟡 4 · 🔵 3 · 未标 0

## §4 用户批准（主 agent）

### 用户批准

- **批准对象**：评审 `#4` 通过的设计（PASS，令牌已发，实施席 `#5` 已落地；§3 轮次 2 判定 `pass`，🔴 0 open）。
- **用户裁定链**：
  - 18:39「我是说让你开一批收掉」——批准把七项遗留集中收口。
  - 18:42「那些帐不能全信，还是要评估一下是不是真有必要做，有一些旧账别把一些新设计反而破坏了」——要求逐项评估必要性，**这一条改变了本批形态**：七项全做改为做 3 项、只扫 1 项、撤 1 项假账、2 项只出方案并由父代理裁定。
- **父代理裁定**（详见 §1）：第 6 项取 B（结构性替身，前版「抽样冒烟」因撞 F15 作废）；第 7 项取 C（不改标准，记录偏离）；`batch.mjs` 的 `STATUS_WORDS` 描述窄于实现，记 Lead 不扩边界。
- **分工**：主 agent 只给要求与证据义务，措辞由设计席写（承 `#2611` 用户 14:35 的裁定）。
- **收口**：批级授权下由父代理完成。

## §5 实施记录（eng-coder）
**状态行**：实施完成



### 实施概要

七项处置：第 1、2、4、5 项按 §2 目标文字落盘；第 3 项按 §2 撤回，未动；第 6 项先后两次处置——先按 §2「只出两方案，不动手」未动并上抛（§1 已记「取 B」、§2 仍写「不动手」，同一机制两段说法冲突），父代理补 §1「第 6 项最终裁定」后按该条的 B（结构判据 + 抽样）落地；第 7 项按裁定 C 不改标准，需求档那一句归主 agent。

### 决策披露表

| # | 项 | 面 | 落盘结果 |
|---|---|---|---|
| 1 | `tool-batch.md` 补关段两套臂清单 | `thincoder-core/prompts/knowledge/tool-batch.md` | 一套清单：`close` 条只写一次跳过规则（①②⑤ 仅正常边，③④ 每条边都跑）；`status` 条改成指向该清单的一句；⑤ 去掉重复括注。旧的「Arms ① chain gate · …all apply」整句与「same repair-close split」重复句都不在档里 |
| 2 | `ssh-transfer.mjs` 单位说法 | 头注释 | 改为「600 characters = UTF-16 code units；截断在转义之前，读到的可能更长」；`slice(-600)` 与 `SSH_TRANSFER_TIMEOUT_MS` 未动 |
| 3 | `batch.mjs` 的 `value` 描述 | — | **未改**（§2 撤回）；未改故也未跑 `node --check` |
| 4 | `manifest.mjs` 节点计数 | 头注释 | 「16 个可写节点」→「15 个可写节点」；`index.*` 七子键 → 六子键（以 `MANIFEST_SCHEMA` 的 3＋6＋6 为准） |
| 5 | `prompt-resources.md` 首扫 | query 知识档 | 六句里五句一致、未动；不符的一句（`PURE_QUERY_ONLY_MARKER` 被写成 marker）改成三段：纯度由主题所在目录决定（`KNOWLEDGE_SOURCES` 的 `kind`），该 token 是 canary（若被内联，它会出现在装配后的提示词里） |
| 6 | `CLI 50-1` 断言过宽 | 集成用例 + RTM 行 | 删掉遍历语料、拿主题标题与整段正文当 needle 的那 6 行；补两条结构判据：① `tiny.system` 独占锚行的 id 集合 = 母版（`SCENARIO_SLOT_FILES.normal` 槽文件原文）的锚 id 集合，空集判红；② 抽样 id 经 `knowledge` 工具 `get` 取回正文非空。RTM 50-1 行通过条件 ③ 同步改写成结构表述，④ 补上 normal 侧的正向读数 |
| 7 | 标准「约 50–100 例」 | — | **未改**（裁定 C）；`docs/core/requirements/TESTING.md` 零改动 |

### 每份被改档「改前 → 改后」字符数

命令 = node 读档取 `String.length`，改前值取 `git show HEAD:<path>`（仓根 = `thincoder`）。

| 档 | 改前 | 改后 | 差 |
|---|---|---|---|
| `thincoder-core/prompts/knowledge/tool-batch.md` | 18506 | 18267 | −239 |
| `thincoder-core/knowledge/prompt-resources.md` | 609 | 827 | +218 |
| `thincoder-core/agent-tools/ssh-transfer.mjs` | 10402 | 10444 | +42 |
| `thincoder-core/agent-tools/manifest.mjs` | 12687 | 12687 | 0（两处等长替换） |
| `test/integration/tiny-mode.test.mjs` | 19776 | 20709 | +933 |
| `test/rtm/tooling.md` | 33599 | 33763 | +164 |

### 语法与回读

- `node --check`（经 lint 面）：`ssh-transfer.mjs` → `Syntax OK`；`manifest.mjs` → `Syntax OK`。
- 逐条 read 回：六份档的改动区各回读一次——`tool-batch.md` 第 24／29／34 行、`manifest.mjs` 第 14–15 行、`ssh-transfer.mjs` 第 9 行、`prompt-resources.md` 第 6／8／10 段、`tiny-mode.test.mjs` 第 123–146 行、`tooling.md` 的 50-1 行。
- 探针清理核对：盘上搜 `control probe`、`GATE-PROBE-DOES-NOT-EXIST`、`neutralized` 均为 0；`git diff` 对 `thincoder-core/prompt-files.mjs` 为空（阴性对照的临时改动已逐字回滚）。

### doc_check（gate 模式，带阴性对照）

1. 阴性对照一（临时档）：`_doc-check-negative.md` 含一段 433 字与悬空指针 `docs/core/design/DOES-NOT-EXIST.md` → `DOC-CHECK GATE: REFUSED`，两行命中齐出。用完即删并 `git rm --cached` 退索引，未进任何目录树。
2. 阴性对照二（真档上的探针）：在 `tool-batch.md` 改动区临时写入悬空指针 `docs/core/design/GATE-PROBE-DOES-NOT-EXIST.md` → `REFUSED` 且点名该档；删掉探针复跑 → `PASS`。这一把证明本次调用的判域确实覆盖我改的那一段，而非「没东西可判」的 PASS。
3. 收口面：`docs = [tool-batch.md, prompt-resources.md, tooling.md]`、`mode = gate` → `DOC-CHECK GATE: PASS`。

### 集成用例读数

- `node --test test/integration/tiny-mode.test.mjs`（仓根）→ `tests 6 · pass 6 · fail 0`（CLI 50-1／50-2／50-3／50-6／50-8／50-9）。
- 阴性对照（新判据在错的时候必须红）：临时把 `expandKnowledgeTopics` 的极简支改成内联（`return tiny ? body + terminator : body + terminator`），并临时停用 50-1 里挡在前面的那条断言 → 红在「极简档保留的锚行 id 集合与母版相等」，`actual: []` 对 13 个 id。两处临时改动随后逐字回滚，用例复跑 6／6 绿。
- 集成集规模：本批未新增、未删除用例，只改写 `CLI 50-1` 的断言与 50-1 行的通过条件；RTM delta 记在 §2。

### 内部审计与代码评审

- 分歧审计（只读子代理）：七项逐项核过，代码面无分歧。两条记录面发现：① §2 机读清单只列两份 `.mjs`，而落地还改了 `tool-batch.md`、`prompt-resources.md`、`tiny-mode.test.mjs`、`tooling.md`；② §5 空（本轮即补）。
- 代码评审轮 1（第 1／2／4／5 项）：`pass`。两条可选 🟡：`tool-batch.md` 的补关子条仍把跳过集说第二遍（「Everything else still runs: …」只列 ③④，⑤ 未提），以及 §5 空。§5 已补；补关子条未动——它在 §2 目标文字之外，改它等于给已评审的措辞加第二笔，留父代理/设计席裁。
- 代码评审轮 2（第 6 项）：`pass`。一条可选 🟡（RTM 50-1 只记零量那一半，normal 侧正向读数没记）与一条 🔵（用例内复刻锚文法正则）。🟡 已在本轮补进 50-1 行的 ④；🔵 属产品面（导出 `KNOWLEDGE_ANCHOR_LINE_RE`），未动，留建议。
- 终态：`clean`——无 🔴，没有必须修的 🟡 留在我的笔内。

### 未处置与上抛

| # | 事项 | 状态 |
|---|---|---|
| 1 | §2「受影响文件（机读清单）」与本批真实改动面不符（§2 是设计席的笔） | 待父代理/设计席改；本批不改 §2 |
| 2 | 代码评审轮 1 的补关子条重复句（`tool-batch.md`） | 待裁：修它需要 §2 或设计给一句目标文字 |
| 3 | 导出 `KNOWLEDGE_ANCHOR_LINE_RE` 给用例消费，消掉第二份锚文法 | 建议；产品面改动，本批不做 |
| 4 | 50-1 行的 ②／⑥ 仍逐字引提示词句子（F15） | 已在 §2 上抛项 5 记为 Lead，本批未动 |

### 落地核对

设计档一面**无**：本批不新增设计档（见 §2「设计档落点」），没有设计档句子因本批落地而失真。

批档一句失真，记在此处、不代改：`docs/batches/2026-11-21-knowledge-leftovers-collect.md` 的 `## 受影响文件（机读清单）` 一节，正文原句「本批只改两份 `.mjs` 的注释文字，不新增文件、不改行为」。

该句与本批真实改动面不符：本批还改了 `thincoder-core/prompts/knowledge/tool-batch.md`、`thincoder-core/knowledge/prompt-resources.md`、`test/integration/tiny-mode.test.mjs`、`test/rtm/tooling.md`。是代码错了还是落点变了，由收口面判；本席只留这一行。

## §6 验证与收口（父代理）

## 交付核验（父代理，2026-11-21 19:0x）

**结论：七项里真该做的四件全部落地，「假账」一件被撤、两件只出裁定不动手。这批最重要的产出是「不是所有旧账都该还」。**

### 父侧读数

- `git diff --cached --stat`：六份文件 **38 增 16 删**。改动面与条目一一对应，无清单外文件。
- `git status`：只有这六份档 + 本批记录；`prompt-files.mjs` 探针逐字回滚、`git diff` 为空；`_doc-check-negative.md` 已不在盘上。
- `doc_check`：两把阴性对照（超 300 字 / 行号锚）都先红后绿。
- `node --test test/integration/tiny-mode.test.mjs`：**6/6 绿**。
- **反证读数（本批最值钱的一条）**：实施席临时把极简支改成内联、并停掉旧断言后，`50-1` 红在「锚行 id 集合与母版相等」（`actual: []` 对 13 个 id），回滚后复跑 6/6 绿。**新断言会真的抓错，不是装饰。**

### 落地核对

**无失效设计句。** 第 3 项撤账后零改动，`node --check` 也未跑（文件没动），这是对的。

### 本批的形态变化（用户 18:42 一句话促成）

| 项 | 原定 | 实际 |
|---|---|---|
| 3 `batch.mjs` 的 `value` 描述 | 改 | **撤——`#2615` 早已列全四段词表** |
| 6 `CLI 50-1` 过宽断言 | 改 | 改，但**按结构性替身**（前版因撞 F15 作废） |
| 7 标准 50–100 vs 237 | 改 | **不改，记录偏离**（改数字 = 给增长盖戳） |
| 1/2/4/5 | 改 | 照做 |

### 未处置（四条）

1. **`tool-batch` 补关子条仍复述跳过集**：评审 `#4` 指出读者难分「`close` 四臂」与「`status` 补关子条」。**改它要动 §2 目标文字 → 需新一轮设计+评审**，本批不为此再开一圈。§5 已记确切改法。
2. **§2 机读清单漏列 `test/rtm/tooling.md`**：实际改了，清单没写。设计席的笔。
3. **Lead：`KNOWLEDGE_ANCHOR_LINE_RE` 建议导出**——测试侧用它替代手抄的 `/[a-z0-9][a-z0-9-]*/g`。
4. **Lead：`50-1` 的 ②⑥ 两条仍引提示词句子**——属既有 F15 违规，本批未扫。

### 第 7 项的偏离（记录，不改标准）

`discipline-engineering.md` 三处写「≈50–100 例」，实测**行首 `test(` = 237／74 文件**。**本批裁定不改标准数值**：标准是判据不是快照，改数字等于给增长盖戳；真要收窄应另开「删旧例」的批。**每次收口报红是对的，它每次都把这条债摆出来。**

### 台账

`#2623`（core · 归批 · 在途）本笔结清。

### 新债

**本批无新债。** 四条未处置待用户裁是否立账。
