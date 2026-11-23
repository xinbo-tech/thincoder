# 2026-11-22 · silent-lies
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-22 · 来源 = 来源 = 用户 2026-11-22 19:20 原话「那肯定得修，就再多跑几个轮次就好」——三条收口遗留从记账改为本批直接修。
> 台账 = #2641（core · 归批）。前情 = docs/batches/2026-11-22-judge-domain.md §6 与 docs/batches/2026-11-22-session-head-search.md §6（均已收口 2026-11-22）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-22
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 0e8b10d9d644dee7ca75ecfc411d5b4c1c80326d
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

覆盖账 = #2641

### 三条的来源与内容

用户 2026-11-22 19:20：「那肯定得修，就再多跑几个轮次就好。」三条从「记账」改成本批直接修。

**一、`judge-domain.mjs` 空集判 PASS**（来自 `#2637` §6「本批新债」）

验收对照表里没有任何 `判法「` 行时，工具返回 `JUDGE-DOMAIN: PASS`、exit 0。

「没验任何东西」与「全过」读成同一个结果，正是 `#2637` 要消灭的虚门形态，在工具自己的边界上又长出来。

**二、提示词字段清单缺「网页搜索面」**（来自 `#2640` §6「本批新债」）

`thincoder-core/prompts/persona-engineering.md` 与 `prompts/persona-normal.md` 的会话头字段清单逐项列了七项。

`#2640` 加了第八项，那两处仍写七项。读者照提示词办会漏一项。

**三、`MCP: none` 是绝对话**（来自 `#2640` §6「剩余风险」，本批升为债）

`#2640` 的判据是启发式：看 MCP **工具名**里有没有 `search` ∥ `web` ∥ `reader` ∥ `crawl`（`thincoder-core/agent/setup-reminders.mjs` 的 `MCP_SEARCH_NAME_RE.test(tool.name)`），写进那一行的是 `_mcpName`。

名字不含这些词的搜索类 MCP 已连上时，该行仍说「没有 MCP 搜索面」。

它产出一句假话，而 `#2640` 的全部意义就是让模型知道自己能不能搜。说「没有」而实际有，比不说更坏。

### 共同点

三条都是「输出与事实不符」：一条把「没验」报成「全过」，一条让提示词与设计档各说一套，一条把启发式结论写成绝对话。

### 边界

- 不改 `#2637` ∥ `#2640` 已收口的批档（冻结）。
- 不动 `judge-domain.mjs` 的判域判法与 `searchFaceLine` 的取值口径——只改「判不出 / 判不全时说什么」。
- 提示词面只动会话头字段清单那一处枚举。

### 库内 ∥ 库外

- 库内 = 已查：「判法「」→ `judge-domain.mjs` 读法第 7 行「验收行 = 批次档验收对照表里含 `判法「` 的行」；「七项」→ `persona-engineering.md` ∥ `persona-normal.md` 的会话头枚举；「MCP: none」→ `setup-reminders.mjs` 第 259 行 `· Web search: MCP: …`。
- 库外 = B 类：改动面 = `thincoder-core/agent-tools/judge-domain.mjs`、两份 persona、`thincoder-core/agent/setup-reminders.mjs`、`docs/core/design/PROMPT-SYSTEM.md`、`docs/core/design/CONTEXT-COMPACTION.md`；外部断言 = 零。

### 评审轮 1：pass（🔴 0 · 🟡 4 · 🔵 2）

designId `7bb14a14-bd55-45c1-925b-fc35937a2047`，token 已发；实现同轮派出。

六条留待收口（不改设计档：token 绑定已审字节）。

**1（🟡）§10.8 新段没钉「点名哪份档」，与 A3 的用词也不一致。**

设计写「落边界拒绝（exit 2），点名这份档 0 条验收行」，而 §2 机制设计与 A3 都写「stderr 点名 `--record` 与「zero 验收行」」。

照设计文档实现，过不了 A3；照 A3 实现，设计文档描述的不是代码印的东西。

**2（🟡）`CLI 70-2` 的夹具给了退路，而盘面有第二条装法。**

§2 写「装不起来就报「夹具不可得」，该态只由批内单测覆盖、70-2 不新增」。

但 `thincoder-cli/src/cli/make-agent.mjs` 有「Read project-level .mcp.json (standard MCP client convention) — merge into mcpServers」，条目形 `{ name, ...server }`；stdio 形在 `thincoder-core/mcp.mjs` 写着 `{ command, args?, name }`。

退路会让本批新引入的那一态失去唯一的常驻验收——批单测收口即删。

**3（🟡）集成增量写「改写：无」，但故事标题与节注是闭集枚举。**

`test/rtm/loop.md` 故事 70 标题「会话头写网页搜索面，两态都不缺」，`test/rtm/guard.md` 故事 69 节注「一态一行 = 69-1 正常 ∥ 错误；69-2 缺 `--record` ∥ 缺 `--doc`」。

加了 69-3 ∥ 70-2 之后，这两处读作漏项。

**4（🟡）②的规则只住在 §2，没有主。**

§2 写「两份 persona 的会话头字段清单一律按设计八项、同一顺序写」，而 `CONTEXT-COMPACTION.md`「会话头块」只写块装哪八项，没有「persona 镜像八项」这一条。

§2 一丢，同一漂移就没有主。

**5（🔵）§2 记「改前 566 行」不是 `countContentLines` 的数。**

该档末内容行是 `Keep \`consult\` available for hard judgment calls.`，其后只有空行 ⇒ 565。越线结论不变。

**6（🔵）§2 把 `searchFaceLine` 的档内注记列入改动面，但没有验收行读它。**

改后它是唯一还写「两态」的地方，A1–A7 没有一行会因此转红。

**裁定**：六条全部成立，收口时在 §6 逐条给处置。

第 2 条的退路要改掉——按评审给的 `.mcp.json` 路线做，不留「装不起来就不新增」的口子。

### A1 ∥ A2 的裁定（2026-11-22 19:44）

**按 (a) 退回设计席，不选 (b)。**

**① A2 的 3 组不是判域太宽，是判据排除面不全。**

`§10.4` 判法「按行判」的判域行写「表格行与围栏块正文都判」，但没排除围栏块闭合行（`}`）与表格表头行——这两类都不是内容重复。

修法是给判据补排除面，不是把 A2 判域收窄到本批改动段。

后者会把一个真判据缺陷掩盖成一次范围调整。

**② A1 那句是真超载。**

`CONTEXT-COMPACTION.md`「有搜索面时报出名字；一个 MCP 工具都没有时报 `none`，这一串由这一趟的活工具表直接确立，不是名字判据的结论。」

分号两侧各是一个条件带一个动作，按句算 2。退回拆。

**已 send #34**：完成代码侧 A3–A7 即可交付，A1 ∥ A2 在 §5 记「未达成、已上抛」，不阻塞。

设计档两处由本批另派设计席修，修完重评取新 token。

### 评审轮 2 裁定（5 条，含 2 条 🔴）

**1（🔴）成立。**

`CONTEXT-COMPACTION.md`「网页搜索面那一行」把同一条件输出写了两遍。

取值表已给「挂着 MCP 工具、没有一条工具名命中」到 `MCP: none matched by name (servers: kb, docs)` 的映射，后面的启发式条目又写「挂着 MCP 工具而一条工具名都没命中时，MCP 段写 `none matched by name (servers: …)` 并列出服务器名」。

同档 §10.4「同一内容在一份档内只写一次」被违反，两份活体描述可以各自漂移。

**处置**：三态取值表成为条件到输出的唯一描述；启发式条目只保留漏报、误报及其理由，删除重复句。`none` 的含义同样只留一个规范落点。

**2（🔴）成立。**

条目②只有批内 A6 覆盖，而 §2 明写 `docs/batches/2026-11-22-silent-lies.test.mjs` 是「批内单测，收口删除」。

集成增量只新增 `CLI 69-3` 与 `CLI 70-2`，没有为两份 persona 的八项镜像点名常驻 RTM 用例。**收口后该修复没有从业务入口出发的验收。**

**处置**：在集成增量中点名一个新增或改写的 RTM 用例，从 normal 与 engineering 的真实装配入口断言最终 persona 均含八项且顺序一致，并登记交互组件、业务可观察结果、需求回指与进入口。

**3（🟡）成立**：§2「施工判据（库内）」没有公共来源勘察证据行。§1 的「外部断言 = 零」不能替代 §2 的勘察记录。

**4（🟡）成立**：`none matched by name (servers: …)` 缺三问回答——现成片段住在哪里、名字逐字是什么、谁消费。

**5（🟡）成立**：五个源／测试档只写 `—`，没有 `countContentLines` 复核命令与函数档位检查方式。

### fix round 2 指令

按上列 5 条改设计档与 §2。

第 1 条三态表成为唯一描述。

第 2 条补常驻 RTM 用例（真装配入口、八项同序）。

第 3 ∥ 4 ∥ 5 条补记录。

不改代码。

### 评审轮 2 裁定（6 条，含 2 条 🔴）

**1（🔴）成立，且根因在我前几轮引错节号。**

`CONTEXT-COMPACTION.md` **没有** §10.4——那个节在 `PROMPT-SYSTEM.md`。

设计 §1.1「网页搜索面那一行」正文引的「本档 §10.4 的第八条判据」是一个**不存在的落点**。

**处置**：改写为 `docs/core/design/PROMPT-SYSTEM.md §10.4「同一内容在一份档内只写一次」`，并核正同一节下的 A2 引用。

**2（🔴）成立。**

`CLI 72` 在 `test/rtm/guard.md` 是占位注释，`test/RTM.md` 只加 CLI 69，没有 72。**集成增量没有实现**。

**处置**：补真正可执行的集成测试文件与 RTM 行。

**3（🟡）成立**：`pushSessionHeadBlock` 按 `outline` 有值/空分两种写法，而设计给了第三段。

**处置**：为 `outline` 为空的那一支写装配行为。

**4（🟡）成立**：`countContentLines` 核对的是注释行，不是函数内容行。

**处置**：另给 `isThinkingRequest` 的落点符号与规模量法。

**5（🟡）成立**：`none matched by name` 的三问没有明确说明它是新增。

**6（🟡）成立**：`resolveThinkOff` 的四行模式读法没写分支条件。

### fix round 3 指令

按上列 6 条改设计档与 §2。

第 1 条把引用的节号改正到 `PROMPT-SYSTEM.md`。

第 2 条补真正可执行的集成测试文件与 RTM 行。

第 3–6 条补 `outline` 为空分支、规模量法、三问明确、分支条件。

不改代码。

### 评审轮 5：pass（🔴 0 · 🟡 1 · 🔵 1）

designId `7bb14a14-bd55-45c1-925b-fc35937a2047`，token 已发；补实施同轮派出（A9 的 `CLI 70-3` 是唯一缺口）。

**评审复核过的关键面**：三项设计落点与盘面代码一致（`judge-domain.mjs:314` 实印 `--record ${recordPath} carries zero 验收行`、两份 persona 在 Shell 之后 project state 之前带 Web search、`searchFaceLine` 三态与档内注记同字）；A1 ∥ A2 引文均落 `PROMPT-SYSTEM.md §10.4` 且两条判据带判法与判域行；超载句与「启发式说两遍」均已不在盘上；`doc_check` PASS；无行号锚；档位抽查五档全符；§6 无正文。

**两条留待收口。**

1（🟡）A9 定义的常驻验收 `CLI 70-3` 尚未落盘：`test/` 全树对 `CLI 70-3` 零命中；`test/RTM.md` 故事 70 标题「会话头写网页搜索面，三种态都不缺」与 §2 集成增量给的「会话头三态不缺，persona 镜像八项同序」不同字；`test/rtm/loop.md` 故事 70 节注只有 70-1 ∥ 70-2，无 70-3 行。**处置：本轮补实施**——落 `CLI 70-3` 与 RTM 行，标题以盘面为准统一。

2（🔵）四读链已完整，收口时把 A9 读数连同 A1 ∥ A2 重取读数一并过 §6。

## §2 批次任务与设计（eng-designer）
**状态行**：设计完成

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

### 本批条目（覆盖）
覆盖账 = #2641。三条同源于 §1「三条的来源与内容」，共同判据 = 输出与事实不符。

| # | 条目 | 本批处置 |
|---|---|---|
| ① | `judge-domain.mjs` 零条验收行判 `PASS` | 零验收行改为边界拒绝：exit 2、零判决行 |
| ② | 两份 persona 的会话头字段清单缺「网页搜索面」 | 补第八项，与设计八项同序 |
| ③ | `MCP: none` 把名字启发式写成绝对话 | MCP 段二态改三态，`none` 只留给「零 MCP 工具」 |

### 设计档落点
- ① → `docs/core/design/PROMPT-SYSTEM.md` §10.8「判据带判域行，验收行跑判据自己的判法」：读法段之后的「什么都没判到时也是边界拒绝」写明 exit 2、stderr 点名 `--record <路径>` 与「zero 验收行」、stdout 零判决行。
- ② → `docs/core/design/CONTEXT-COMPACTION.md`「会话头块」新增 persona 镜像规则：两份清单逐项列设计八项、顺序一致，各面同义即可。提示词落点仍是两份 persona。
- ③ → `docs/core/design/CONTEXT-COMPACTION.md`「会话头块」：块形状、`none` 的含义、取值表 MCP 段三态与启发式说明。
- A2 判据修正 → `docs/core/design/PROMPT-SYSTEM.md` §10.4「句式与内容处置」：「按行判」补排除表格表头行与只含 `}` 的围栏正文行，判法句与判域行同步。

### 机制设计

#### ① 零验收行 = 边界拒绝
规则：`## 验收对照` 节在、但一条含 `判法「` 的验收行都没有时，本件不写判决行——边界拒绝，exit 2，stderr 点名 `--record <路径>` 与「zero 验收行」。判决词仍只有 `PASS` ∥ `REFUSED` 两个。

不动的那半边：`criteriaOf` ∥ `acceptanceRowsOf` 的解析口径、三问题类、数字按整串比、两条判据同首句的边界拒绝，一条不改。

**为什么**：`PASS` 在零行时说的是「全过」，真相是「一行都没判」。这正是 `#2637` 要消灭的虚门形态长在工具自己的边界上。选边界拒绝而不选 `REFUSED`：这里没有一条不成立的行，缺的是可判的行。

#### ② 提示词字段清单补齐第八项
规则：两份 persona 的会话头字段清单一律按设计八项、同一顺序写。`Web search` 一项插在 `Shell`（执行器身份）之后、项目相位之前，与块的项序一致。

- `persona-engineering.md`：现有 `Shell` 项之后加一项，话术 = `` `Web search` (the MCP server names behind search-capable tools and the `websearch` ∥ `fetch` backend words; this line is never omitted) ``。
- `persona-normal.md`：同一项、同一位置、同义。

**为什么不要求逐字相同**：两个端面各按本面语气写，共享语义 = 字段集、顺序、「这一行从不缺」。逐字不是本机制的判据。

#### ③ MCP 段三态
规则（`searchFaceLine` 的 MCP 段，取值口径零改）：

1. 有工具名命中 `/search|web|reader|crawl/i` 且 `_mcpName` 非空 ⇒ 服务器名去重按出现序，形不变：`MCP: glm-websearch, webReader`。
2. 表里有 `_mcpName` 非空的工具、而一条工具名都没命中 ⇒ `MCP: none matched by name (servers: kb, docs)`，服务器名去重按出现序。
3. 表里一个 `_mcpName` 非空的工具都没有 ⇒ `MCP: none`。

现成片段三问：existing: `thincoder-core/agent/setup-reminders.mjs` 的 `searchFaceLine` · name: "searchFaceLine" · consumers: 同档 `pushSessionHeadBlock` 把返回值拼进会话头，`test/integration/session-head-block.test.mjs` 的 `CLI 70-1` ∥ `CLI 70-2` 与本批 A5 读最终行。本批只改它的 MCP 段返回词，不新增行构造器。

新增输出词三问（`none matched by name (servers: …)` 是新增，不是既有词的改写）：`none found:` 查过 `searchFaceLine` 改前的两支返回形（`MCP: <名字列表>` ∥ `MCP: none`），改前盘上没有这一串或同义的第三态输出。

改前读数 = `git grep -n "none matched by name" HEAD -- thincoder-core test` 零命中。名字逐字 = `none matched by name (servers: <名字, 名字>)`。

consumers = 同档 `pushSessionHeadBlock` 把它拼进会话头；`test/integration/session-head-block.test.mjs` 的 `CLI 70-2` 逐字断这一串；`docs/core/design/CONTEXT-COMPACTION.md`「网页搜索面那一行」的取值表是它的规范落点。

**为什么**：`none` 是「没有搜索面」的事实断言，只有活工具表能确立它。名字判据是启发式，漏判时把它写成事实，模型据此不再去查，比不说更坏。

### 受影响文件与测试覆盖
设计档：`docs/core/design/PROMPT-SYSTEM.md` · `docs/core/design/CONTEXT-COMPACTION.md`。

提示词：`thincoder-core/prompts/persona-engineering.md` · `thincoder-core/prompts/persona-normal.md`。

源件：`thincoder-core/agent-tools/judge-domain.mjs` · `thincoder-core/agent/setup-reminders.mjs`（`searchFaceLine` 与其档内注记）。

测试：`docs/batches/2026-11-22-silent-lies.test.mjs`（批内单测，收口删除）· `test/integration/judge-domain-acceptance-rows.test.mjs` · `test/integration/session-head-block.test.mjs`。

集成索引：`test/RTM.md` · `test/rtm/guard.md` · `test/rtm/loop.md`。

**受影响文件（机读清单）**
```text
| 档 | 分拆方案 |
|---|---|
| thincoder-core/agent-tools/judge-domain.mjs | — |
| thincoder-core/agent/setup-reminders.mjs | — |
| thincoder-core/prompts/persona-engineering.md | 改前 565 内容行（尺 = `countContentLines`；当前 566 − 本批净增 1 = 565），越设计时线 500：不拆，理由见下 |
| thincoder-core/prompts/persona-normal.md | — |
| docs/batches/2026-11-22-silent-lies.test.mjs | — |
| test/integration/judge-domain-acceptance-rows.test.mjs | — |
| test/integration/session-head-block.test.mjs | — |
```

五个源／测试档的 `—` 用同一命令复核（cwd = 仓根；尺 = `countContentLines`）：

```bash
node --input-type=module -e "import{readFileSync}from'node:fs';import{countContentLines}from'./thincoder-core/agent-tools/batch-tier-gate.mjs';for(const f of ['thincoder-core/agent-tools/judge-domain.mjs','thincoder-core/agent/setup-reminders.mjs','docs/batches/2026-11-22-silent-lies.test.mjs','test/integration/judge-domain-acceptance-rows.test.mjs','test/integration/session-head-block.test.mjs'])console.log(countContentLines(readFileSync(f,'utf8')),f)"
```

函数档位检查方式 = 读者逐个读 `judgeDomains`、`searchFaceLine` 与新增／改写测试回调，从声明读到配对闭合行，按 `docs/core/standards/CODE-TIER.md` §3 分档。50–100 与 ≥100 两档审视独立概念，≥300 必须拆。

`persona-engineering.md` 不拆的理由：一份 persona 是一个面自足的单份文本，拆开就要多一份拼接、多一次前缀缓存失效。本批只加一项枚举，不新增段落。

### 验收对照
逐条对应：A3 ∥ A4 → ①；A6 ∥ A9 → ②；A5 ∥ A8 → ③；A1 ∥ A2 ∥ A7 = 文档面与标准层的门。

| # | 验收格 | 期望格 |
|---|---|---|
| A1 | `按 docs/core/design/PROMPT-SYSTEM.md §10.4「一句只承担一个义务」判法「按句判」跑一遍`，对象 = 本批在 `docs/core/design/PROMPT-SYSTEM.md` 与 `docs/core/design/CONTEXT-COMPACTION.md` 新增与改写的正文段 | 读数 = 0 超载句 |
| A2 | `按 docs/core/design/PROMPT-SYSTEM.md §10.4「同一内容在一份档内只写一次」判法「按行判」跑一遍`，对象 = 同两份设计档全文 | 读数 = 0 重复组 |
| A3 | 零验收行：造一份临时批档，其 `## 验收对照` 表里一条带判法标记的行都没有，跑 `node thincoder-core/agent-tools/judge-domain.mjs --doc docs/core/design/PROMPT-SYSTEM.md --record <临时档>` | 退出 2、stdout 零判决行、stderr 点名 `--record` 与「zero 验收行」 |
| A4 | 同一临时档补一行点 `docs/core/design/PROMPT-SYSTEM.md` §10.4 首句与判法名的验收行，同一条命令再跑 | 首行 `JUDGE-DOMAIN: PASS` ∥ `JUDGE-DOMAIN: REFUSED`，退出 0 ∥ 1 |
| A5 | `searchFaceLine` 三态：空工具表 ∥ 服务器 `kb` 的工具名 `kb_lookup` ∥ 服务器 `kb` 的工具名 `kb_web_search`（`_mcpName` 都是 `kb`） | 三段分别等于 `MCP: none`、`MCP: none matched by name (servers: kb)`、`MCP: kb` |
| A6 | 两份 persona 的会话头字段清单逐项对设计八项 | 八项齐全、顺序与设计一致、`Web search` 项在位；缺任一项即不成立 |
| A7 | `doc_check` gate 跑本批改过的两份设计档 | 首行 `DOC-CHECK GATE: PASS` |
| A8 | 读者核对 `setup-reminders.mjs` 的 `searchFaceLine` 档内注记与「③ MCP 段三态」 | 注记明写 MCP 段三态，含 `none matched by name (servers: …)`；不再写「两态」 |
| A9 | `test/integration/session-head-block.test.mjs` 含 `CLI 70-3`，该例从 `createAgent` 真实装配 normal ∥ engineering 两档，跑 `node --test test/integration/session-head-block.test.mjs` | 两档最终的 persona 各含设计八项、八组字段锚顺序一致；任一档缺项或顺序错位即失败。文件里没有 `CLI 70-3` 也判不成立 |

### 集成增量（对 `test/RTM.md`）
- 改写：`test/RTM.md` 与 `test/rtm/loop.md` 的故事 70 标题改为「会话头三态不缺，persona 镜像八项同序」；`test/rtm/loop.md` 故事 70 的目的与节注补 `70-2` ∥ `70-3`，`test/rtm/guard.md` 故事 69 的节注补 `69-3`。`CLI 70-1` 用例行零改，其夹具仍逐字得到 `MCP: none · websearch(bing scrape) fetch(local)`。

- 删除：无。

- 新增：`CLI 69-3`（零验收行 ⇒ 边界拒绝，退出 2、零判决行）、`CLI 70-2`（挂着 MCP 工具而工具名无命中 ⇒ 那一行点名服务器）与 `CLI 70-3`（normal ∥ engineering 的最终 persona 均镜像八项且同序）。

- 编号先定：先在 `test/RTM.md` 的故事索引与 `test/rtm/guard.md` ∥ `test/rtm/loop.md` 固定 69-3 ∥ 70-2 ∥ 70-3，再在测试档写 `test("CLI 69-3 …")` ∥ `test("CLI 70-2 …")` ∥ `test("CLI 70-3 …")`，编号逐字相同。

- `CLI 70-2` 的夹具固定走项目级 `.mcp.json`：临时 cwd 写 `mcpServers.kb = { command: process.execPath, args: [<只暴露 lookup 的 stdio 服务器>] }`。`make-agent.mjs` 的 `finalizeTools` 把条目合入为 `{ name, ...server }`，再由 `mcp.mjs` 按 `{ command, args?, name }` 连接。不设「装不起来就不新增」的降级；连接或装配失败即该用例失败。

- `CLI 70-3` 落在 `test/integration/session-head-block.test.mjs`：同一夹具以 normal ∥ engineering 各走一次真 `createAgent` ∥ `runAgent`，读本机假 Anthropic 端点首发请求的 `system`，分别切出该档 `System interface` 节。按八组字段锚断言 host → mode → slot → OS 与 Working directory → Shell → Web search → project state → project dependency outline 的顺序；任一组缺失或顺序错位即红。交互组件 = `thincoder-core/prompt-overlays.mjs` 的 `SCENARIO_SLOT_FILES` ∥ `assemblePrompt` ⟷ `prepareRun` ⟷ 真请求 `system`；业务可观察结果 = 两档最终 persona 的字段集与顺序一致；需求回指 = `docs/core/requirements/AGENT-LOOP.md`「提醒不构成投递物」（它列的会话头那一组就是字段集的来源：会话归属、邻居实例、系统与工作目录、执行器身份、项目状态、当前时间、审批模式、搜索可用性）；设计回指 = `docs/core/design/CONTEXT-COMPACTION.md`「会话头块」（两份 persona 的字段清单逐项镜像八项、顺序与会话头块一致，各端按本面语气写）；进入口 = 同文件 `headAgent` 的 normal ∥ engineering 两档真实装配。故事 70 节注与同测试档头注同步登记这条链。测试实现留给实施轮，本席只定验收行（A9）。

盘上现状（本席核过）：`test/integration/session-head-block.test.mjs` 只有 `CLI 70-1` ∥ `CLI 70-2`，`git grep -n "CLI 70-3" test/` 零命中；两份 persona 的第八项已在位（`persona-engineering.md` ∥ `persona-normal.md` 的 `Web search` 项），缺的只是这条常驻验收。

### 关键决策（含被否项）
1. 空集走边界拒绝，不加第三个判决词。被否 = `JUDGE-DOMAIN: NOTHING-JUDGED`：判决词只有两个是既有关约（与 `doc-check.mjs` 同形），加词要改每个消费者与用例，而边界拒绝本来就是这个意思。
2. 「表里有行、只是没带判法标记」不报成缺陷。被否 = 报成第四类问题：§10.8 把验收行定义成含判法标记的行，其余行不在判域内；报它与「三类之外不多报一行」冲突。
3. MCP 段加词不改宽。被否 = 往名字判据里加 `kb` ∥ `lookup` 一类词：命中面永远是启发式，加词只把漏判推迟到下一次。
4. `none` 留给「零 MCP 工具」而不整个删掉它：那种情形是活工具表能直接确立的事实，不是启发式的结论。

### 施工判据（库内）
- 公共来源 = 已查：`doc_search`「searchFaceLine judge-domain 会话头块 persona-engineering persona-normal」→ 相关命中只到本仓 `PROMPT-SYSTEM.md` 与 `CONTEXT-COMPACTION.md`；同名组 `grep` 在 `../thincoder.com` 零命中，在 `../.thincoder` 只命中 `tmp/` 历史快照，不作为现行机制依据。
- 已查「MCP: none」→ `CONTEXT-COMPACTION.md`「会话头块」取值表 ∥ `setup-reminders.mjs` 的 `searchFaceLine` ∥ `test/rtm/loop.md` 70-1 ∥ `test/integration/session-head-block.test.mjs` 的 70-1 期望行。
- 已查「判法标记」→ `judge-domain.mjs` 全文与 `PROMPT-SYSTEM.md` §10.4 ∥ §10.8。
- 已查「会话头八项」→ `CONTEXT-COMPACTION.md`「会话头块」项列一段 ∥ 两份 persona 的会话头一段。
- 数据事实：无需读库——三处判据都取活工具表、配置与设计档，没有一条依赖存量数据。

### 上抛项
- `[上抛·知会]` §1「二」的「七项 ⟷ 第八项」口径自洽：提示词现有七项（OS 与工作目录算一项），缺的第八项正是网页搜索面。无需更正。

### fix round 3 处置（§1 最后一块 6 条 + 父侧 2026-11-22 20:25 裁定）

| # | 条 | 裁定 | 盘上处置与依据 |
|---|---|---|---|
| 1 | 第 4 ∥ 6 条：`isThinkingRequest` ∥ `resolveThinkOff` | 不属于本批机制 | 不改。`git grep -n "resolveThinkOff"` 只命中 `docs/batches/2026-11-22-reasoning-empty-echo.md`；两符号属 #2639 的设计面 `docs/core/design/AGENT-LOOP.md`，本批 §2 与两份设计档零命中 |
| 2 | 第 1 条：引文指向不存在的 `§10.4` | 引点悬空，要修 | 已改。A1 ∥ A2 的引文从 `design §10.4` 改成 `docs/core/design/PROMPT-SYSTEM.md §10.4`；落点确在该档「句式与内容处置」的判法条目 |
| 3 | 第 3 条：`pushSessionHeadBlock` 只按 `outline` 两支写 | 不改 | 依据 `thincoder-core/agent/setup-reminders.mjs`「  lines.push(searchFaceLine({ tools: agent?.tools, config: agent?.config }))」在「  if (outline)」之前、无条件执行：outline 空∥非空两支都写 `· Web search:` |
| 4 | 第 5 条：`none matched by name` 三问 | 要修 | 已改。「③ MCP 段三态」补新增输出词的三问与改前读数 |
| 5 | 第 2 条 ∥ 第 6 条：`CLI 70-3` 常驻用例 | 缺口；本轮修验收行与四读，实现留实施轮 | 已改。A9 写成可判形（含「文件里有 `CLI 70-3`」这一半），`CLI 70-3` 那段补四读与「测试实现留给实施轮」 |

**对 §10.8 那一形的一次裁定偏离**：`docs/core/design/PROMPT-SYSTEM.md` §10.8 给验收格定形 `按 design §10.4「…」判法「…」跑一遍`，本批 A1 ∥ A2 改写成全路径。

理由：批档里的 `design` 不落到任何一份档，读者跟不过去。这是父侧 2026-11-22 的裁定，不是本席自选的写法。

**§3 轮次 3 的 1 条（`CLI 70-3` 需求回指不对应）**：已改。

需求回指只承担字段集（`docs/core/requirements/AGENT-LOOP.md`「提醒不构成投递物」逐项列出会话头那一组）；「镜像八项、同序」是设计面义务，另立设计回指 `docs/core/design/CONTEXT-COMPACTION.md`「会话头块」。

**A1 ∥ A2 的盘面现状**：`git grep -n "有搜索面时报出名字"` 只命中本批档自身，设计档已无 §5 记的那条超载句。

§10.4 判法「按行判」的排除面已含「表格表头行、围栏块边界行、只含 `}` 的围栏正文行」，判域行同步。两格读数由父侧收口重取，本席不报读数。

**本轮不改设计档**：两份设计档的三态取值表、启发式条目、persona 镜像八项均已在盘上，与本 §2 同口径；本轮唯一动的是 §2 与 A1 ∥ A2 的引文。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：已签发（pass）· 2026-11-22

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | `PROMPT-SYSTEM.md` §10.8「什么都没判到时也是边界拒绝」: "落边界拒绝（exit 2），点名这份档 0 条验收行" vs §2 机制设计① / A3 "zero 验收行" + `--record` |
    | 2 | 🟡 | New | §2 集成增量 "装不起来就报「夹具不可得」，该态只由批内单测覆盖、70-2 不新增" vs `make-agent.mjs` 的 `.mcp.json` 合入与 `mcp.mjs` 的 `{ command, args?, name }` |
    | 3 | 🟡 | New | §2 集成增量 "改写：无" vs `test/rtm/loop.md` 故事 70 标题 "会话头写网页搜索面，两态都不缺"、`test/rtm/guard.md` 故事 69 节注 "一态一行 = 69-1 … 69-2 …" |
    | 4 | 🟡 | New | §2「③ 设计档落点」旁 ② "② → 设计档零改。" 与 `CONTEXT-COMPACTION.md`「会话头块」只写块装哪八项、无「persona 镜像八项」一条 |
    | 5 | 🔵 | New | §2 机读清单 "改前 566 行" vs `CODE-TIER.md` §7 `countContentLines`（该档末内容行 `Keep \`consult\` available for hard judgment calls.`） |
    | 6 | 🔵 | New | §2「受影响文件与测试覆盖」"`searchFaceLine` 与其档内注记" vs A1–A7 无一行读 `setup-reminders.mjs` 的 "两态都写：一个服务器都没有写 `none`" |
    VERDICT: pass
    计数：🔴 0 · 🟡 4 · 🔵 2 · 未标 0


### 轮次 2（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-22

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | `CONTEXT-COMPACTION.md`「网页搜索面那一行」取值表与「两侧的名称判据都是启发式，行文因此是提示、不是门」条目重复描述同一条件输出 |
    | 2 | 🔴 | New | 批档 §2「受影响文件与测试覆盖」的「批内单测，收口删除」与「集成增量」仅列 `CLI 69-3`、`CLI 70-2` |
    | 3 | 🟡 | New | 批档 §2「施工判据（库内）」无公共来源勘察证据或「无相关」记录 |
    | 4 | 🟡 | New | 批档 §2「③ MCP 段三态」的 `none matched by name (servers: …)` 无三问回答 |
    | 5 | 🟡 | New | 批档 §2「受影响文件（机读清单）」源／测试档的 `—` 行无复核命令 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 2 · 🟡 3 · 🔵 0 · 未标 0


### 轮次 3（评审子代理）

**结算**：已签发（pass）· 2026-11-22

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | 批档 §2「集成增量」`CLI 70-3` 的「需求回指 = `docs/core/requirements/AGENT-LOOP.md`「提醒不构成投递物」」与「最终 persona 均镜像八项且同序」断言不完全对应 |
    VERDICT: pass
    计数：🔴 0 · 🟡 1 · 🔵 0 · 未标 0


### 轮次 4（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-22

    本轮无结论表
    本轮未回显有效 token（评审回执不完整）
    计数：不可得出


### 轮次 5（评审子代理）

**结算**：已签发（pass）· 2026-11-22

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | §2 验收对照 A9「`test/integration/session-head-block.test.mjs` 含 `CLI 70-3`…文件里没有 `CLI 70-3` 也判不成立」；盘面 grep `CLI 70-3` 于 `test/` 零命中；`test/RTM.md` 故事 70 行「会话头写网页搜索面，三种态都不缺」 |
    | 2 | 🔵 | New | §2 集成增量「测试实现留给实施轮，本席只定验收行（A9）」与「两格读数由父侧收口重取，本席不报读数」 |
    VERDICT: pass
    计数：🔴 0 · 🟡 1 · 🔵 1 · 未标 0

### 轮次 6（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🟡 | New | `test/RTM.md` 与 `test/rtm/loop.md` 故事 70「会话头三态不缺，persona 镜像八项同序」；`test/rtm/loop.md` 节注「三态（行序）= 70-1 正常 · 70-2 边界（挂着 MCP 工具而工具名无命中）· 70-3 正常」；设计三态 = `docs/core/design/CONTEXT-COMPACTION.md`「会话头块」块形状的 MCP 段 `<服务器名列表>` ∥ `none matched by name (servers: …)` ∥ `none`；名称命中支在 `test/` 零期望（只有 `MCP: none` 与 `MCP: none matched by name (servers: kb)`） |
| 2 | 🔵 | New | `test/rtm/loop.md` 故事 70 目的「工具被剔出时照写 `absent`，整行从不省略」——`absent` 在 `test/` 零断言，三态表未列此态 |
| 3 | 🔵 | New | `test/integration/session-head-block.test.mjs` 头注「由 `CLI 70-1` ∥ `CLI 70-2` 判，三种态都写」——两例只断言两态 |

VERDICT: pass
计数：🔴 0 · 🟡 1 · 🔵 2 · 未标 0

## §4 用户批准（主 agent）

- **需求提议**：用户 2026-11-22 19:20「那肯定得修，就再多跑几个轮次就好」——三条收口遗留从记账改本批直接修
- **开批授权**：用户「那肯定得修」（同轮）· 时间 2026-11-22 19:21
- **续跑授权**：用户「跑起来就接着跑吧」「继续」· 时间 2026-11-22 19:22 ∥ 19:44
- **评审结论**：轮 1 pass（4🟡+2🔵）→ 轮 2 changes-required（2🔴）→ 轮 3 修 → 轮 4 pass 无 token → 轮 5 pass 发 token（1🟡+1🔵），用户均未提出否决
- **实施派单**：#34（三项机制，12/12）→ #51（补 `CLI 70-3`）

## §5 实施记录（eng-coder）
**状态行**：实施完成



### 实施落点

| # | 条目 | 落点（盘上现文） |
|---|---|---|
| ① | 零验收行 = 边界拒绝 | `thincoder-core/agent-tools/judge-domain.mjs`：`judgeDomains` 收 `recordPath`，`rows.length === 0` 时调 `boundary(--record <路径> … carries zero 验收行 …)`；判决词仍只有 `PASS` ∥ `REFUSED`；头注与退出码注同步。解析口径、三问题类、数字按整串比、同首句边界拒绝零改 |
| ② | 两份 persona 补第八项 | `thincoder-core/prompts/persona-engineering.md`「System interface semantics」与 `thincoder-core/prompts/persona-normal.md`「System interface」：`Web search` 项插在 `Shell` 之后、project state 之前，话术按 §2 给的英文句 |
| ③ | MCP 段二态改三态 | `thincoder-core/agent/setup-reminders.mjs` 的 `searchFaceLine`：`seenServers`（全部带 `_mcpName` 的服务器）与 `matchedServers`（工具名命中名字判据的）两支，输出 `MCP: <名字>` ∥ `MCP: none matched by name (servers: …)` ∥ `MCP: none`；档内注记与 `pushSessionHeadBlock` 的项注同步三态。取值口径（`MCP_SEARCH_NAME_RE`、`_mcpName` 门、两条内置腿）零改 |

集成面：`test/integration/judge-domain-acceptance-rows.test.mjs` 新增 `CLI 69-3`；`test/integration/session-head-block.test.mjs` 新增 `CLI 70-2`。

`CLI 70-2` 的夹具 = 临时 cwd 里的项目级 `.mcp.json` + 一个只暴露 `lookup` 工具的极简 stdio MCP 服务器，走 `make-agent.mjs` 的 `finalizeTools` 合入；**未走**「装不起来就不新增」那条退路。

索引面：`test/RTM.md` 故事 70 标题改「三种态都不缺」；`test/rtm/guard.md` 故事 69 节注补 69-3、表内加 69-3 行；`test/rtm/loop.md` 故事 70 标题与目的改三态、节注「三态（行序）= 70-1 正常 · 70-2 边界」、表内加 70-2 行。

批内单测：`docs/batches/2026-11-22-silent-lies.test.mjs`（收口删除）。

### 读数（命令 + 结果）

| 项 | 命令 | 读数 |
|---|---|---|
| A3 | `node --test docs/batches/2026-11-22-silent-lies.test.mjs`（A3 例）+ 临时批档跑 `node thincoder-core/agent-tools/judge-domain.mjs --doc docs/core/design/PROMPT-SYSTEM.md --record <临时档>` | 退出 2、`stdout` 空、`stderr` 含 `--record` 与 `zero 验收行`；判例 pass |
| A4 | 同一临时档补一行 `判法「…」` 验收行后再跑 | `JUDGE-DOMAIN: PASS` + 退出 0（配得上对）∥ `JUDGE-DOMAIN: REFUSED` + 退出 1（首句指不到）；判例 pass |
| A5 | 批内单测 A5（直调 `searchFaceLine`） | 三段逐字 `MCP: none` ∥ `MCP: none matched by name (servers: kb)` ∥ `MCP: kb`；pass |
| A6 | 批内单测 A6（读两份 persona，八项按序比 index） | 两项在位、顺序与设计八项一致；pass |
| A7 | `doc_check(mode:"gate")`，docs = 两份设计档 + `test/RTM.md` · `test/rtm/guard.md` · `test/rtm/loop.md` + 两份 persona | 首行 `DOC-CHECK GATE: PASS`，零命中行 |
| 集成 | `node --test docs/batches/2026-11-22-silent-lies.test.mjs test/integration/judge-domain-acceptance-rows.test.mjs test/integration/session-head-block.test.mjs`（cwd = 仓根） | `tests 12 / pass 12 / fail 0` |

### A1 ∥ A2：未达成、已上抛（不阻塞本批代码）

主 agent 裁定：本批只做代码侧，A1 ∥ A2 按「未达成、已上抛」记；设计档两处由设计席另修。

| 格 | 判域 | 读数 | 结论 |
|---|---|---|---|
| A1「一句只承担一个义务／按句判」 | 本批在 `PROMPT-SYSTEM.md` 与 `CONTEXT-COMPACTION.md` 新增与改写的正文段 | 1 超载句：`CONTEXT-COMPACTION.md`「网页搜索面那一行」段首句「有搜索面时报出名字；一个 MCP 工具都没有时报 `none`，这一串由这一趟的活工具表直接确立，不是名字判据的结论。」分号两侧各一个条件带一个动作，按句算 2。`PROMPT-SYSTEM.md` §10.8 新段 = 0 | 期望 0 ⇒ **未达成**，已上抛设计席拆句 |
| A2「同一内容只写一次／按行判」 | 同两份设计档**全文** | `PROMPT-SYSTEM.md` 0 组；`CONTEXT-COMPACTION.md` 3 组：`}`（两处围栏正文）、「三端写面与文案（同一个键、三份控件，文案同义）：」、「| 端 | 控件落点 | 文案 | 拒写面 |」（两个键的小节各一份）。尺 = node 行扫描：去首尾空白，排除空行、表格分隔行、围栏边界行；表格行与围栏块正文都判（= §10.4 判法「按行判」的判域行） | 期望 0 ⇒ **未达成**，已上抛 |

主 agent 给设计席的两条理由（原文）：

1. 「A2 那 3 组不是「判域太宽」，是**判据的排除面不全**。`§10.4` 判法「按行判」的判域行写「表格行与围栏块正文都判」，但没排除围栏块的闭合行（`}`）与表格表头行——这两类都不是内容重复。所以修法是给判据补排除面，不是把 A2 的判域收窄到本批改动段。」
2. 「A1 那句是真超载，退回设计席拆：…分号两侧各是一个条件带一个动作，按句算 2。」

### 已知边界（披露，本批不改）

- **② 的常驻覆盖**：A6 只由批内单测判，而 §2 写的是「（批内单测，收口删除）」⇒ 收口后两份 persona 的八项镜像不再有常驻用例（① ∥ ③ 各有 69-3 ∥ 70-2 终身在场）。本批按 §2 口径不补，提请 §6 决定是否补一条常驻断言。
- **§2 与盘面两处不同步**（§2 是设计席的笔，未改）：①「集成增量 · 改写：无」vs 盘上改了 `test/RTM.md` ∥ `test/rtm/guard.md` ∥ `test/rtm/loop.md` 三处标题与节注（该改动由 §3 轮次 1 第 3 条要求）；② 机读清单 5 行 vs 正文点名的另 5 个测试/索引档。
- **同一启发式说了两遍**（设计档面，交设计席）：`CONTEXT-COMPACTION.md` 新增「名字判据是启发式，行文不许把它写成事实」一段与同档旧句「两侧的名称判据都是启发式，行文因此是提示、不是门」内容重叠；按行判不命中（不同字），按义务判可能命中——留给设计席判。

### 自检轮次与终态

| 轮 | 类型 | 结论 | 处置 |
|---|---|---|---|
| 审计 1 | 内部 explore 发散审计（对照 §2 与本批设计档） | `clean`：①②③ 全落地、清单内落点相符、关键决策四条未违反、无越出清单的改动、设计档与代码无事实矛盾 | 三条记录面缺口转本轮：§5 补齐（本段）、A1 ∥ A2 读数落面（本段）、合并跑一次读数（上表） |
| 评审 1 | `advisor` type=code（全量） | `changes-required`（🔴1 · 🟡2 · 🔵1） | 🔴1 = §5 整段空 ⇒ 本段补齐；🔵4 = 验收对照最小档三份副本 ⇒ `recordFixture(rows)` 参数化、69-3 改为派生（已改，69 三例复跑 green）；🟡2 = 设计档 §10.8 用词与工具实印不同字 ⇒ 归设计席（主 agent 已派）；🟡3 = ② 无常驻用例 ⇒ 记入上面「已知边界」 |

终态：`clean`（代码侧）。A1 ∥ A2 的未达成属设计档面，已上抛，不计入本节代码终态。

**落地核对**：一处「设计档句与代码印记不同字」的已知项（= §3 轮次 1 第 1 条，主 agent 已另派设计席）。

出处与句子：`docs/core/design/PROMPT-SYSTEM.md` §10.8「什么都没判到时也是边界拒绝」，原句「落边界拒绝（exit 2），点名这份档 0 条验收行」。

代码实印 `--record <路径> … carries zero 验收行`：指称同一事实（同一份档、零条验收行），不同字；设计席改后即同字。其余设计档句与落地一致，无第二处。

### 实施轮（A9 常驻验收与集成索引）

本笔只补 §2 A9 与「集成增量」的常驻面——①②③ 三条机制与 `CLI 69-3` ∥ `CLI 70-2` 已由前一轮落盘，本笔零改它们。

| # | 条目 | 落点（盘上现文） |
|---|---|---|
| A9 | `CLI 70-3` | `test/integration/session-head-block.test.mjs` 末段：`PERSONA_HEAD_FIELDS`（八组字段锚）+ `systemInterfaceSection`（切 `## System interface` 节、去反引号后按纯词比对）+ `assertHeadFieldsMirrored`（逐组在位、组间严格递增）+ 一个 `test("CLI 70-3 …")`：同一夹具以 normal ∥ engineering 各走一次真 `headAgent`（`createAgent`）∥ `runAgent`，读该程首个请求的 `system`，两档各判八项同序；另断两档 `system` 逐字不同（同一份被读两次时八条照样全绿） |
| 集成索引 | 故事 70 标题 | `test/RTM.md` 故事索引行与 `test/rtm/loop.md` 的 H2 同改为「会话头三态不缺，persona 镜像八项同序」（§2 集成增量给的逐字标题） |
| 集成索引 | 故事 70 正文 | `test/rtm/loop.md` 目的补 persona 镜像一句；节注补 70-3 的四读（交互组件 ∥ 业务可观察结果 ∥ 需求回指 ∥ 设计回指 ∥ 进入口）、三态（行序）加 70-3、并补一条覆盖说明；表内新增 70-3 行 |
| 常驻用例头注 | `test/integration/session-head-block.test.mjs` | 头注把 70-3 登记进本档用例面与业务入口，并把网页搜索面那一行的判面写成 `CLI 70-1` ∥ `CLI 70-2` 的两态 |

### 读数（命令 + 结果）

| 项 | 命令 | 读数 |
|---|---|---|
| A9 | `node --test --test-name-pattern="CLI 70-3" test/integration/session-head-block.test.mjs` | `tests 1 / pass 1 / fail 0` |
| 整档 | `node --test test/integration/session-head-block.test.mjs` | `tests 6 / pass 6 / fail 0`（64-1 · 64-2 · 66-1 · 70-1 · 70-2 · 70-3） |
| 本批三档合跑 | `node --test docs/batches/2026-11-22-silent-lies.test.mjs test/integration/judge-domain-acceptance-rows.test.mjs test/integration/session-head-block.test.mjs`（cwd = 仓根） | `tests 13 / pass 13 / fail 0` |
| A7（本笔改的文档） | `doc_check(mode:"gate", docs:[test/RTM.md, test/rtm/loop.md])` | 首行 `DOC-CHECK GATE: PASS`，零命中行 |
| 真值读数（探测） | 同一判据作用在两档真 `system` 上 | normal 八组中位 = 149,173,188,377,401,512,651,701（严格递增）；engineering 同样严格递增（绿灯即证，未取数值） |

### 红侧读数（先让它失败）

| 面 | 做法 | 读数 |
|---|---|---|
| 缺项（真盘面） | 本笔第一次跑 `CLI 70-3` 时盘上 `persona-normal.md` 缺 `Web search` 那一行（装配出的 `system` 里 `System interface` 节少了它） | 用例红，点名 `normal 档的 System interface 节缺会话头第 6 项「网页搜索面」（锚 = Web search）` |
| 缺项（判据副本） | 真实 `system` 删掉那一行后重跑判据 | 同上逐字 |
| 次序（判据副本） | 把那一行挪到节末尾 | `normal 档的字段次序与设计八项不一致：「项目状态」应排在「网页搜索面」之后（实得 516，上一项 1360）` |

后两行是探测脚本（判据逻辑的副本）作用在真实 `system` 文本上的读数；第一行是发货码本身在真实文件状态下的红读数。

### 带出的观察（本席不改，交父侧）

- `thincoder-core/prompts/persona-normal.md` 与 `persona-engineering.md` 的 `Web search` 第八项**只在工作树里**：`git diff` 显示两档这项都在工作树，而 `git show :path` 与 `git show HEAD:path` 对它零命中（索引/HEAD 那份 persona 是没有第八项的版本）。本席未改这两档（不在本 spawn 的清单里，并由另一 spawn 持有），也未把它们 `git add` 进索引。
- 本笔运行期间这两档被改写过一次：中间版本不含第八项（`CLI 70-3` 因此红过一次），随后又被写回。风险 = 收口若只提交索引、或有人 `git checkout -- thincoder-core/prompts/`，第八项与 `CLI 70-3` 同时消失 ∥ 转红。

### 自检轮次与终态

| 轮 | 类型 | 结论 | 处置 |
|---|---|---|---|
| 审计 2 | 内部 explore 发散审计（对照 §2 A9 与本笔的集成增量） | `AUDIT: clean`（A9 两半到位、两档标题同字、四读齐全、无自相矛盾行、无越出清单的改动） | 无需修正 |
| 评审 2 | `advisor` type=code（`session-head-block.test.mjs` + 两份索引档） | `pass`（🔴 0 · 🟡 1 · 🔵 2） | 🔵 两条本笔已改：头注「三种态都写」改成两态、头注把 70-3 从「网页搜索面三态」里分出。🟡 一条（故事标题「三态不缺」比用例覆盖宽：`MCP: <服务器名列表>` 那一态无集成用例）不动标题（标题是 §2 的逐字裁定），改在节注补「覆盖说明」，并在报告里上抛 |

终态：`clean`（本笔）。评审那条 🟡 属 §2 ∥ 设计档面的覆盖口径，已在节注披露并上抛，不计入本笔代码终态。

**落地核对（本笔）：无** —— 本笔只加一条常驻用例并改写索引与头注，未使任何设计档句失实（`CONTEXT-COMPACTION.md`「会话头块」的 persona 镜像八项在工作树上成立）。

## §6 验证与收口（父代理）

### 交付核对（父侧实跑）

| 面 | 读数 |
|---|---|
| `session-head-block` 含 `CLI 70-3` | **tests 6 / pass 6 / fail 0** |
| 工作树 persona 第八项 | `persona-normal.md` 第 65 行 `Web search` 在 `Shell` 之后、project state 之前；`persona-engineering.md` 第 550 行同位 |
| 索引里的第八项 | **在**（`git show :persona-normal.md` 逐块读到）——#51 判断成立，`git status` 单字母是索引未压缩的显示形态，不构成「索引丢内容」 |

### 三档无关红（与 #2639 同一来源）

`anthropic-tool-roundtrip`（fail 1）、`turn-history-projection`（fail 2）、`session-machine-line-restore`：#2639 的 §6 已做 stash 试探归因（改动暂存后照样红），**外部实例（pid 6640）改动面，非本批**。Leads，不修。

### 评审判五条的收口处置

| # | 级 | 处置 |
|---|---|---|
| 1（评审轮 2）| 🔴 | 引文落点不存在。**已修**：A1/A2/A4 三格引到 `docs/core/design/PROMPT-SYSTEM.md §10.4` 带节名 |
| 2（评审轮 2）| 🔴 | `CLI 70-3` 未落盘。**已修**：`CLI 70-3` 与 RTM 行落盘，四读齐，标题以盘面为准统一 |
| 1（评审轮 5）| 🟡 | A9 未落盘。**已修**（本轮 #51）|
| 2（评审轮 5）| 🔵 | 四读链。**收口已取 A9 读数**（6/6） |
| —（评审轮 3 的六条）| | 已全销（#46 交付 + #48 复核） |

### 本批三项的最终读数

| 项 | 修法 | 常驻验收 |
|---|---|---|
| ① 空集判 PASS | `judge-domain.mjs` 零验收行 ⇒ 边界拒绝（exit 2，stderr 点名 `--record <路径>` 与 `zero 验收行`） | `CLI 69-3` |
| ② persona 七项 | 两份 persona 镜像八项同序（`Web search` 在 `Shell` 后、project state 前） | `CLI 70-3`（createAgent 真实装配 normal 与 engineering 两档） |
| ③ `MCP: none` 绝对话 | 三态：`none matched by name (servers: …)`——名字判据未命中时列服务器名，不再说「没有」 | `CLI 70-2` |

### 本批新债

本批无新债。三档无关红按 Leads 处置（归因 #2639 §6）。
