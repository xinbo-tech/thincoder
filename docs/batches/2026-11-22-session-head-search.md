# 2026-11-22 · session-head-search
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-22 · 来源 = 来源 = 用户 2026-11-22 18:37 原话「我发现环境信息注入里应该包括当前环境有没有配搜索，这样模型会知道能不能搜」，18:39 以「开工」授权开批。
> 台账 = #2640（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-22
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = d754bb07d8615f17e45bf242029e13303c95502e
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

覆盖账 = #2640

### 现象（本次会话实证）

本会话里父侧两次写下「如果环境里有搜索工具，下一步我该去查官方文档」「这次会话到现在我一次联网核实都没有过」。用户一句「那你联网核查一下啊！」之后，一次调用就拿到了 DeepSeek 官方文档原文。

环境里实际配着两个 MCP 搜索工具（`glm-websearch_web_search_prime`、`webReader_webReader`），另有内置 `websearch` 与 `fetch`。**它们一直在工具表里，但会话头没有任何一行汇总告诉模型「你能搜」。**

后果不是文笔问题：本会话因此少做了一次官方核实，直到用户催才做。

### 现状（读码）

`thincoder-core/agent/setup-reminders.mjs` 第 7–8 行自述会话头现读**七项**：

> 端名 · 工作模式 · 槽 · OS 与工作目录 · 执行器身份 · 项目相位 ∥ 报明行 · 依赖大纲

七项里没有工具或能力的可用性。

### 需求（用户口径）

会话头加一项：当前环境有没有配搜索。两态都要写——「没写」会被读成「没配」或「不知道」，那正是现在的问题。

### 现成的信号（读码）

| 信号 | 位置 |
|---|---|
| Tavily 密钥 | `config.websearch.apiKey` |
| 搜索后端选择 | `config.websearch.backend`（`local` = 本地直取） |
| MCP 服务器表 | `config.mcpServers`；`thincoder-core/env-ref.mjs` 第 70 行 `resolveMcpServerSecrets` |
| 内置 `websearch` ∥ `fetch` | 始终在工具表里，但有无 key 决定能否真返回结果 |

### 边界

- 不改工具表本身，不动任何工具描述。
- 不改 `websearch` ∥ `fetch` 的任何行为。
- 只改会话头块注入的那一行汇总。

### 父侧已知的一条风险

写了「能搜」不等于模型就会去搜——本会话的错是**该搜没搜**。这一条属纪律面（何时该搜），与注入面（能不能搜）分开决定；本批只做后者。

### 库内 ∥ 库外

- 库内 = 已查：「session head」→ `setup-reminders.mjs` 第 7 ∥ 8 ∥ 147 ∥ 216 行四处（会话头块定义、`SESSION_HEAD_PREFIX`、`pushSessionHeadBlock`）；「websearch.apiKey」→ `thincoder-core/tools/web.mjs` 第 52 行与 `config-defaults.mjs` 第 91 行；「mcpServers」→ `config.mjs` 第 409 ∥ 441 行、`mcp.mjs` 第 68 行、`env-ref.mjs` 第 70 行。
- 库外 = B 类：改动面 = `thincoder-core/agent/setup-reminders.mjs` 与设计档；外部断言 = 零。

### 已定决定

- **已定决定**：会话头补「搜索可用性」一项，两态都写 · 依据：「开工」 · 时间：2026-11-22 18:39

- **自动推进**：已授权 · 范围 = 本批全部剩余步骤（评审各轮、fix、实现派单、收口结算） · 起算 2026-11-22 18:44 · 依据：「都自动跑完」

### 评审轮 1 裁定（8 条全部成立）

- **1（🔴）成立，比评审写的还硬。** §2「**注入失败不打断 run**」既无场景、无验收、无留痕；场景真实且可复现（`thincoder-core/env-ref.mjs`「变量未设 ∕ 空串 ⇒ 抛错」+ `thincoder-core/tools/web.mjs` 的 `fetchTavily` 把 `resolveEnvRefs` 放在 try 之外 ⇒ `websearch` 在走到 Bing 腿之前就抛）。所以降级写 `bing scrape` 是与运行期相反的断言——本批要消灭的假话换了个位置。同档先例都留痕（`setup-reminders.mjs` 的「降级留痕」注记、`context.mjs` 的 `logEvent("session-head:write-skip", …)`），这条不留。
- 2（🟡）成立：「七项」还剩三处不在受影响文件——`thincoder-core/context-push.mjs` 的 `setSessionHead` 注、`thincoder-vscode/src/agent/agent-state.mjs`、`test/integration/session-head-block.test.mjs` 档头。
- 3（🟡）成立：新名 `searchFaceLine` 缺三问答案。
- 4（🟡）成立：MCP 判据缺「`_mcpName` 非空」；内置 `websearch` 的名字命中 `/web/` 且不带 `_mcpName`，每一趟都在 `agent.tools` 里。
- 5（🟡）成立：内置两条腿只看配置，与本档「活工具表才是这一趟真能调用的面」相反；`applyToolExclusions` 剔除后仍报 `websearch(…) fetch(…)`。
- 6（🟡）成立：§2 勘察证据只有库内一半，没有公开来源档那一行。
- 7（🔵）成立：DeepSeek 合格判定在两条腿上各算一次。
- 8（🔵）成立：`websearch(deepseek)` 未提 `web.mjs` 的 128 字符门。
- 评审核过并全过的可行性面：`agent.tools` 在 `prepareRun` 写块前已带 MCP 工具；`searchFaceLine` 不引入环；`deepseekChannel` 加 `export` 是一处关键字；`backendMode` 与设计档「`!== "local"`」同义；CLI 66-1 两条断言插行后仍成立；CLI 70 未被占用；两个代码档 287 ∥ 187 行与 §2 一致。

### fix round 1 指令

按上列 8 条改设计档与 §2。第 1 条要写三件事：具名复现路径、补第 5 条单测（断言不抛且行仍在）、决定降级时行上写什么并加 `logEvent` 留痕。第 2 条把三处补进 §2 受影响文件（测试档同时给档位结论）。第 4 条判据加「只取 `_mcpName` 非空」，第 1 条单测里把内置 `websearch` 一起喂进去。第 5 条两条内置腿也判工具表在场。第 6 条补勘察证据行。第 7 ∥ 8 按建议改。不改 `prompts/**`、不动需求档（父侧笔）。

### 评审轮 2：pass（🔴 0 · 🟡 2 · 🔵 2）

- designId `832f371a-9ff6-4060-b916-48e486a1e960`，token 已发；实现同轮派出。轮 1 的 8 条全销（具名复现路径 + `config-error` 值 + `logEvent` 留痕 + 单测第 5 条；三处「七项」进清单；`searchFaceLine` 三问；`_mcpName` 门；内置两腿判活表；库外行；DeepSeek 单次判定；128 字符门）。
- 评审复核的可行性面全过：`deepseekChannel` 逐条 `try` ⇒ 永不抛、`applyToolExclusions` 按 `name` 过滤、`agent.tools` 写块前已带 MCP 工具、CLI 70 空闲、CLI 66-1 两断言插行后仍成立、五档改前长度 287 ∥ 187 ∥ 323 ∥ 194 ∥ 262 与 §2 一致。
- 四条留待收口（不改设计档：token 绑定已审字节）：
  - 9（🟡）「七项」逐项枚举在 VSC 端还有两处不在受影响清单：`thincoder-vscode/src/agent/setup-reminders.mjs`「会话内恒定的那一组信息（端名 · 工作模式 · 槽 · OS 与工作目录 · 项目相位 ∥」、`thincoder-vscode/src/agent/setup.mjs`「工作目录 · 相位 · 大纲）由核 `pushSessionHeadBlock` 在 `prepareRun` 里统一写」。两档 65 ∥ 350 行，补进去不改档位结论。
  - 10（🟡）CLI 70-1 的后端词没钉确定值（「与本机配置派出的一致后端词」），而夹具配置唯一 ⇒ 用例可拿同一份输入现算期望值自证，业务结果没被断言住。
  - 11（🔵）`MCP: none` 是绝对词，而判据是启发式：名字不含 `search`/`web`/`reader`/`crawl` 的搜索类 MCP 已连上时，该行会说「没有 MCP 搜索面」。
  - 12（🔵）新集成用例的落盘文件未定：清单里只有既有的 `session-head-block.test.mjs`（为注释改动列的）。

- **自动推进**：未授权 · 结束原因 = 该批收口 · 时间 = 2026-11-22
## §2 批次任务与设计（eng-designer）
**状态行**：设计完成

**覆盖账** = #2640（core · 归批）。前情 = 无（独立批）。

### 本批条目（覆盖）

| # | 条目 | 出处 |
|---|---|---|
| 1 | 会话头块新增一项「网页搜索面」：当前环境有没有配搜索，两态都写 | 需求（§1「需求」）+ 已定决定 2026-11-22 18:39 |
| 2 | 该行的判据、行形与边界落进设计档会话头块一节 | 条目 1 的落点 |

本批不覆盖：纪律面「何时该搜」。§1「父侧已知的一条风险」把它与本批分开决定，本批只做注入面。

### 设计档落点

`docs/core/design/CONTEXT-COMPACTION.md`「会话头块」——本批已写入：项数由七改八、块形状多出 `· Web search:` 一行、该行的判据表（含 `absent` ∥ `config-error` 两态）、键读抛错的处置与留痕、名称启发式边界、新名 `searchFaceLine` 的 `none found:` 答案。

该节没有编号：代码注里现写的 `CONTEXT-COMPACTION §1.1` 指向的不是它（同档 `§1.1` 实为「轮次的跨轮成形」）。受影响文件里那几处注释随本批改「八项」时一并改成按节名引用。

### 机制设计

**行形与位置**（族内位置 = 执行器身份之后、项目相位之前，与 OS ∥ Shell 同属环境事实）：

```text
· Web search: MCP: <服务器名列表 | none> · websearch(<后端>) fetch(<后端>)
```

**判据三段，都取自本趟运行期事实：**

- MCP 搜索面 = `agent.tools` 里 `name` 命中 `/search|web|reader|crawl/i` **且 `_mcpName` 是非空字符串**的工具，取其 `_mcpName`（服务器名）去重、按出现序；集合为空 ⇒ 写 `none`。`_mcpName` 非空是这一段的门：内置 `websearch` 的名字命中 `/web/` 却不带它（依据 `thincoder-core/tools/web.mjs`「  name: "websearch",」与 `thincoder-core/mcp.mjs`「      _mcpName: config.name,」——该字段只在 `buildTools` 里赋值），只按名字判就会把内置工具报成一个 MCP 服务器。服务器条目没有名字时 `_mcpName` 为空，此行不报它——没有名字可写。报服务器名而不逐个报工具名，理由是工具名本就以服务器名为前缀（依据 `thincoder-core/mcp.mjs`「  const prefix = config.name ? `${config.name}_` : "mcp_"」）。
- 内置两条腿先判在场：`agent.tools` 里没有名为 `websearch` 的工具 ⇒ 写 `websearch(absent)`；没有名为 `fetch` 的工具 ⇒ 写 `fetch(absent)`。装配期剔除按 `name` 过滤（依据 `thincoder-cli/src/cli/make-agent.mjs`「  const kept = tools.filter((t) => !excluded.has(t?.name))」），剔掉之后仍报它就是与「活工具表才是这一趟真能调用的面」相反的断言。
- 内置后端（在场时）：DeepSeek 合格 = `deepseekChannel(config) !== null`——一次求出、两行共用（`thincoder-core/tools/web-deepseek.mjs`，档内私有 ⇒ 本批只加 `export`，判据体零改）。`websearch`：自己的 `backendMode` 不为 `local` 且有合格通道 ⇒ `deepseek`；否则 `websearch.apiKey` 解析出非空值 ⇒ `tavily`；否则 ⇒ `bing scrape`。`fetch`：自己的 `backendMode` 不为 `local` 且有合格通道 ⇒ `deepseek`；否则 ⇒ `local`。Tavily 键按 `web.mjs` 的同一个读法（依据 `thincoder-core/tools/web.mjs`「  const apiKey = resolveEnvRefs(ctx?.agent?.config?.websearch?.apiKey)」）。
- `websearch(deepseek)` 说的是首腿：超过 128 字符的查询跳过 DeepSeek 腿（依据 `thincoder-core/tools/web.mjs`「      && typeof args.query === "string" && args.query.length <= 128) {」）。

**取值面 = 活工具表，不读 `config.mcp.servers`**：配置里列着服务器但没连上时，行里说「有」就是假话；工具表才是这一趟真能调用的面。

**写入方与调用点**：`thincoder-core/agent/setup-reminders.mjs` 的 `pushSessionHeadBlock` 在 `· Shell:` 之后多拼一行，纯构造器 `searchFaceLine({ tools, config })` 同档导出（单测入口）。两个调用点（`agent/setup.mjs` 的 `prepareRun`、`context.mjs` 压缩后的重建）零改——它们都已经把 agent 传进来。

**两态都写**：一个搜索服务器都没有时，行照写 `MCP: none`，不省略整行；工具被剔出时写 `(absent)`，同理不省略。

**键读抛错时行照写，不猜后端。** `websearch.apiKey` 的解引用会抛（依据 `thincoder-core/env-ref.mjs`「 *  - 变量未设 ∕ 空串 ⇒ 抛错（点名变量；无「未设即缺省」回退——不静默字面透传）。」），而这次读发生在 `fetchTavily` 的 `try` 之前（同一个函数体里 `try {` 起在键读之后几行），调用处也没有包 try。

**具名复现路径**：`config.json` 写 `websearch.apiKey = "${env:THINCODER_NO_SUCH_VAR}"`，该变量未设，且没有合格 DeepSeek 通道 ⇒ 调一次 `websearch` 得 `env reference ${env:THINCODER_NO_SUCH_VAR}: variable "THINCODER_NO_SUCH_VAR" is not set …`，Tavily ∥ Bing 腿一次都不跑。所以「退化成 `bing scrape`」是与运行期相反的断言——本批要消灭的假话换了个位置。

**处置**：读键抛错 ⇒ 该段写 `websearch(config-error)`，行其余部分照旧，并留一条 `logEvent("session-head:web-search-skip", { reason })`（与同档 `session-head:outline-skip` 同一条纪律：缺失不是无痕）。只改这一行的写法、不向调用方抛错——注入失败不打断 run。`fetch` 那一侧的两次取值都不抛（`deepseekChannel` 逐条已 try），因此没有这一支。

### 受影响文件与测试覆盖

**受影响文件（机读清单）**

```text
| 档 | 分拆方案 |
|---|---|
| thincoder-core/agent/setup-reminders.mjs | — |
| thincoder-core/tools/web-deepseek.mjs | — |
| thincoder-core/context-push.mjs | — |
| thincoder-vscode/src/agent/agent-state.mjs | — |
| test/integration/session-head-block.test.mjs | — |
| docs/batches/2026-11-22-session-head-search.test.mjs | — |
```

档位读数（尺 = `docs/core/standards/CODE-TIER.md` §7 的 `countContentLines`，读法 = `countContentLines(readFileSync(<档>, "utf8"))`，量于设计时）：五个现存档各 287 ∥ 187 ∥ 323 ∥ 194 ∥ 262 行，无一越过同档 §2.1 的 500 线。

行的次序 = `setup-reminders.mjs` ∥ `web-deepseek.mjs` ∥ `context-push.mjs` ∥ `agent-state.mjs` ∥ `session-head-block.test.mjs`；本批新增量各在十行量级，新建单测档按落盘长度量。

「七项」现述五处，随本批改成八项、与新行同名同序：

- `thincoder-core/agent/setup-reminders.mjs` 的档头自述（「现读七项（端名 · 工作模式 · 槽 · OS 与工作目录 · 执行器身份 ·」）；
- 同档 `pushSessionHeadBlock` 的项表注释（「会话头块的写入方单点…现读七项拼成一段文本」）；
- `thincoder-core/context-push.mjs` 的 `setSessionHead` 注（「同一份七项重算两次的结果逐字相同」）；
- `thincoder-vscode/src/agent/agent-state.mjs` 的 A 段注（「会话内恒定的七项不在 A 段」）；
- `test/integration/session-head-block.test.mjs` 档头（「会话内恒定的那七项不再每轮重发」）。

注释与文档一处不齐，下一个读码的人就会照旧数七项。

单测档（`docs/batches/2026-11-22-session-head-search.test.mjs`）覆盖六件事：

1. 有 MCP 搜索服务器 ⇒ 行内出现该服务器名（喂 `{ name: "glm-websearch_web_search_prime", _mcpName: "glm-websearch" }`）；
2. 同一份工具表里带内置 `websearch` ∥ `fetch` 两条无 `_mcpName` 的工具 ⇒ 它们不被算成 MCP 服务器；MCP 段为空时写 `MCP: none` 且整行仍在；
3. 后端取值随配置切换：DeepSeek 合格 ⇒ `deepseek`；`backend: "local"` 跳过 DeepSeek；有 Tavily 键 ⇒ `tavily`；都没有 ⇒ `bing scrape`；`fetch` 落 `deepseek` ∥ `local`；
4. 工具表里剔掉 `websearch` ∥ `fetch`（`applyToolExclusions` 的剔除形）⇒ 写 `websearch(absent)` ∥ `fetch(absent)`，行不消失；
5. 坏键引用（`websearch.apiKey = "${env:THINCODER_TEST_UNSET_KEY}"`、变量未设、无合格 DeepSeek 通道）⇒ `searchFaceLine` 不抛、行仍在、该段是 `websearch(config-error)`；同一次喂入里内置 `websearch` 工具一起在表里；
6. 经 `pushSessionHeadBlock` 端到端写一次块：`agent.tools` 里带 MCP 工具时，块内 `· Web search:` 恰一行、位置在 `· Shell:` 之后与 `· project state:` 之前。

第 6 条同时封闭一条装配期风险：MCP 工具是否已在 `agent.tools` 里（`prepareRun` 的写块行早于本趟工具表拼接）。第 5 条覆盖抛错面，但**留痕本身不机判**：`logEvent` 的落盘读数是日志面的事，不在本批验证面内——记在这里，不当成已验。

### 验收对照

| 需求条目 | 判据 | 读法 |
|---|---|---|
| 会话头加一项搜索可用性 | 首发请求的会话头块里恰一行以 `· Web search: ` 起头 | 集成 CLI 70-1 + 单测第 6 条 |
| 两态都写 | 有服务器时报服务器名；一个都没有时报 `MCP: none`；工具被剔出时写 `websearch(absent)` ∥ `fetch(absent)`——三种态下整行都在 | 单测第 1 ∥ 2 ∥ 4 条 |
| 「有没有配搜索」要说清能不能真返回结果 | 行内带 `websearch(...)` 与 `fetch(...)`，后端词随 `websearch.backend` ∥ `fetch.backend` ∥ DeepSeek 通道 ∥ Tavily 键切换；键引用坏了写 `config-error`，不写与运行期相反的后端词 | 单测第 3 ∥ 5 条 |
| 不改工具表与工具行为（§1 边界） | `web-deepseek.mjs` 的 diff 只有 `export` 关键字；`web.mjs` 零改；`test/integration/web-backend-404.test.mjs` 不改并仍绿 | `git diff --stat` + 该用例跑一次 |

### 关键决策

| 决策 | 理由 | 被否的替代 |
|---|---|---|
| 报 MCP 服务器名，不逐个报工具名 | 工具名以服务器名为前缀，服务器名短且天然去重 | 逐个报工具名：同一服务器多个工具时行变长，信息量不增 |
| 判据取 `agent.tools`，不读 `config.mcp.servers` | 工具表 = 这一趟真能调用的面；配置里列着也可能没连上 | 读配置：连接失败时行说「有」，正是本批要消灭的那类假话 |
| DeepSeek 合格判定复用 `deepseekChannel`，只加 `export` | 判定只能有一处，复制一份就会与 `websearch` 的实际行为漂移 | 在会话头侧重写一遍 host ∥ key 判定：两处判据必然漂移 |
| 名称启发式（`search` ∥ `web` ∥ `reader` ∥ `crawl`） | 白名单穷举不了第三方 MCP 的命名；启发式能覆盖本次实证的两个工具名 | 只认 `search`：`webReader` 类工具漏报；全量列 MCP 工具：行被工具名淹没 |
| 一行两态都写 | 用户口径：不写会被读成「没配」或「不知道」 | 只在有搜索时写：等于回到今天的问题 |
| 键读抛错时写 `websearch(config-error)`，不降级成 `bing scrape` | 该读抛错时 `websearch` 整条腿都跑不通，`bing scrape` 是与运行期相反的断言 | 静默降级：本批要消灭的假话换了个位置 |
| 内置两条腿也判活工具表在场 | 端侧 `excludeTools` 剔除后，行里报 `websearch(...)` 就是假话 | 只看配置：与「活工具表才是这一趟真能调用的面」自相矛盾 |
| MCP 一段只取 `_mcpName` 非空的工具 | 内置 `websearch` 名字命中 `/web/` 却不带 `_mcpName`，只按名字判就把它报成 MCP 服务器 | 只按名字命中判：内置工具被算成服务器 |

### 上抛项

无。纪律面「何时该搜」按 §1 留在本批之外，不构成需要裁决的冲突。

### 勘察证据

- 库内已查：「session head」→ `setup-reminders.mjs` 的 `SESSION_HEAD_PREFIX` ∥ `pushSessionHeadBlock`、`agent/setup.mjs` 的 `prepareRun` 写块那一行（`pushSessionHeadBlock(agent, { outline })`）、`context.mjs` 的压缩后重建（`pushSessionHeadBlock(agent, { outline })`）；「websearch 后端」→ `tools/web.mjs` 的 `execute` 三腿链（DeepSeek → Tavily → Bing）∥ `fetchTavily` 的键读位置 ∥ `args.query.length <= 128` 门 ∥ `tools/web-deepseek.mjs` 的 `backendMode` ∥ `deepseekChannel`；「mcp 工具装配」→ `mcp.mjs` 的 `buildTools`（`_mcpName` ∥ 前缀命名）∥ `config.mjs` 的 `reloadMcpFromDisk`（按 `agent.tools` 读已连服务器）；「工具剔除」→ `thincoder-cli/src/cli/make-agent.mjs` 的 `applyToolExclusions`（按 `name` 过滤）∥ `finalizeTools` 的 `[...baseTools, ...mcpTools]`；「会话头既有集成面」→ `test/integration/session-head-block.test.mjs`（CLI 66-1 断 `· Shell:` 位置）、`test/RTM.md` 的 CLI 57 ∥ 64 ∥ 66 三节。
- 相关 = 上述五处都直接决定本行的取值面、抛错面或位置，无一处与本行规则冲突。
- 库外 = 未做外部检索：§1「库外 = B 类」已定本批外部断言为零，全部断言落在仓内代码（工具表、后端判据、`env` 解引用）。清单 `index.publicRepos` 声明 `../.thincoder` ∥ `../thincoder.com`，本批没有点名其中的坐标，按声明面不取。

### 数据断言

无新增数据断言。判据全部由代码与配置决定：工具表形态读自 `mcp.mjs` 的 `buildTools`，后端链读自 `web.mjs` 的 `execute`，DeepSeek 资格读自 `web-deepseek.mjs` 的 `deepseekChannel`。

### 集成增量（对 `test/RTM.md`）

- **新增**：故事「CLI 70. 会话头写网页搜索面，两态都不缺」（loop 板），用例 **CLI 70-1**——真 CLI 起会话发一句，读首发请求体：会话头块里 `· Web search:` 恰一行，位于 `· Shell:` 之后、`· project state:` 之前；行内含 `MCP: ` 段与本机配置派出的一致后端词；本机未配 MCP 服务器，故 MCP 段读作 `none`。
- **改写**：无。CLI 66-1 断言 `· Shell:` 紧随 `· OS:` 且在 `· project state:` 之前，本行插在 Shell 与 project state 之间，两条断言仍成立（依据 `test/integration/session-head-block.test.mjs`「  assert.equal(shellAt, osAt + 1, `· Shell: 紧随 OS 与工作目录那一行`」∥「  assert.ok(stateAt < 0 || shellAt < stateAt, "· Shell: 在 · project state: 之前")」）。
- **删除**：无。
- **MCP 在场那一态不进集成面**：套件里没有 MCP 假服务器件，为一个字符串行新建一套 MCP harness 与本批体量不成比例；该态由单测第 1 ∥ 6 条按真工具形喂入，行文与装配两段都被覆盖。这是本批主动收窄的验证面，记在这里而不是当成已验。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-22

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | 批次档 §2「机制设计」的「注入失败不打断 run」一句；`env-ref.mjs` 「变量未设 ∕ 空串 ⇒ 抛错」；`tools/web.mjs` 的 `fetchTavily` 首行 `resolveEnvRefs` 在 try 之外；§2「单测档…覆盖四件事」与「验收对照」均无该支 |
    | 2 | 🟡 | New | `context-push.mjs` 的 `setSessionHead` 注「同一份七项重算两次的结果逐字相同」；`agent-state.mjs`「会话内恒定的七项不在 A 段」；`session-head-block.test.mjs` 档头「那七项不再每轮重发」 |
    | 3 | 🟡 | New | §2「机制设计」的 `searchFaceLine({ tools, config })`；设计档「`agent._sessionHead` · `none found:`」条为同类先例 |
    | 4 | 🟡 | New | 设计档「网页搜索面那一行」MCP 判据行；`tools/web.mjs` 的 `websearchTool` 形「  name: "websearch",」无 `_mcpName` |
    | 5 | 🟡 | New | 设计档「判据取本次 run 的活工具表与配置」；§2「取值面 = 活工具表，不读 `config.mcp.servers`」；`make-agent.mjs` 的 `applyToolExclusions` |
    | 6 | 🟡 | New | §2「勘察证据」两条只有库内；§1「库外 = B 类…外部断言 = 零」 |
    | 7 | 🔵 | New | 设计档判据表 `websearch` 后端 ∥ `fetch` 后端两行同用 `deepseekChannel` |
    | 8 | 🔵 | New | `tools/web.mjs` 的 `args.query.length <= 128` 门 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 5 · 🔵 2 · 未标 0


### 轮次 2（评审子代理）

**结算**：已签发（pass）· 2026-11-22

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | Fixed | 批次档 §2「键读抛错时行照写，不猜后端。…具名复现路径…处置」+ 单测第 5 条；设计档「网页搜索面那一行」的 `websearch(config-error)` 段 |
    | 2 | 🟡 | Fixed | §2「受影响文件（机读清单）」五处「七项」+「档位读数」一行（287 ∥ 187 ∥ 323 ∥ 194 ∥ 262） |
    | 3 | 🟡 | Fixed | 设计档「纯构造器 `searchFaceLine({ tools, config })`」的三条 `none found:` 答案 |
    | 4 | 🟡 | Fixed | 设计档判据表「且 `_mcpName` 是非空字符串」∥「`_mcpName` 非空是 MCP 一段的门」 |
    | 5 | 🟡 | Fixed | 设计档判据表「`websearch` 在不在这一趟」∥「`fetch` 在不在这一趟」+ `(absent)` 行形 |
    | 6 | 🟡 | Fixed | §2「勘察证据」第三条「库外 = 未做外部检索…清单 `index.publicRepos` 声明 `../.thincoder` ∥ `../thincoder.com`」 |
    | 7 | 🔵 | Fixed | 设计档「**DeepSeek 合格**只写一次：`deepseekChannel(config) !== null`」 |
    | 8 | 🔵 | Fixed | 设计档「`websearch(deepseek)` 说的是首腿，不是每次调用都走它」 |
    | 9 | 🟡 | New | `thincoder-vscode/src/agent/setup-reminders.mjs`「会话内恒定的那一组信息（端名 · 工作模式 · 槽 · OS 与工作目录 · 项目相位 ∥」；`thincoder-vscode/src/agent/setup.mjs`「工作目录 · 相位 · 大纲）由核 `pushSessionHeadBlock` 在 `prepareRun` 里统一写」 |
    | 10 | 🟡 | New | §2「集成增量」新增故事条「与本机配置派出的一致后端词」；夹具 = `session-head-block.test.mjs` 的 `scene()` 的 `providers` 段 |
    | 11 | 🔵 | New | 设计档「两侧的名称判据都是启发式，行文因此是提示、不是门」与行形 `MCP: <服务器名列表 \| none>` |
    | 12 | 🔵 | New | §2「集成增量」新增条与「受影响文件（机读清单）」的集成档一行 |
    VERDICT: pass
    计数：🔴 1 · 🟡 7 · 🔵 4 · 未标 0

### 轮次 3（评审子代理）

结论：实施与 §2 设计一致。逐条对上的面：

- 三段判据、`_mcpName` 门、两条内置腿判在场、`config-error` 分支、行形与位置（`· Shell:` 之后 ∥ `· project state:` 之前）全对。
- 「七项→八项」五处（`setup-reminders.mjs` 档头 ∥ `pushSessionHeadBlock` 项表 ∥ `context-push.mjs` `setSessionHead` 注 ∥ `agent-state.mjs` A 段注 ∥ `session-head-block.test.mjs` 档头）全部改到。
- CLI 70-1 的逐字期望串与实现派出的一致：`scene()` 配置无 DeepSeek 通道、`websearch.apiKey` 缺省空 ⇒ `websearch(bing scrape) fetch(local)`。
- 单测六条与 §2「六件事」一一对应。

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🟡 | New | `test/rtm/loop.md` CLI 64 节注：「会话内恒定的那一组信息（端名 · 工作模式 · 槽 · OS 与工作目录 · 执行器身份 · 项目相位 ∥ 报明行 · 依赖大纲）」——设计档「会话头块」已为八项含「网页搜索面」，此枚举未随本批更新 |
| 2 | 🟡 | New | `thincoder-core/prompts/persona-engineering.md`「then `OS` ∥ `Working directory`, `Shell` (the executor behind the bash tool and the version it reports; a failed probe leaves the name only),」——模型读的 System interface semantics 仍只列 OS ∥ Shell ∥ 相位 ∥ 大纲 |
| 3 | 🟡 | New | `thincoder-core/prompts/persona-normal.md`「the same block carries `OS` ∥ `Working directory`, `Shell` (the executor behind the bash tool and the version it reports; a failed probe leaves the name only),」——同一枚举，未提网页搜索面 |
| 4 | 🔵 | New | `setup-reminders.mjs`「网页搜索面那一行（纯构造器、单测入口；行形与判据」对照同段 `logEvent("session-head:web-search-skip", { reason: err?.message ?? String(err) })`——构造器带一处日志副作用 |

- 第 2 ∥ 3 条在 §2 受影响清单之外（fix round 1 明令不改 `prompts/**`），按坐标项上抛，改不改归父侧。
- 第 1 条属同批改到的档（集成增量已在本档新增 CLI 70 节），建议随收口一并改。

VERDICT: pass
计数：🔴 0 · 🟡 3 · 🔵 1 · 未标 0

## §4 用户批准（主 agent）

- **需求提议**：用户原话「我发现环境信息注入里应该包括当前环境有没有配搜索，这样模型会知道能不能搜。」 · 时间 2026-11-22 18:37
- **开批与开工授权**：用户「开工」 · 时间 2026-11-22 18:39
- **批级授权**：用户「都自动跑完」——范围 = 评审各轮、fix、实现派单、收口结算 · 起算 2026-11-22 18:44
- **评审结论**：轮 1 changes-required（1🔴 + 5🟡 + 2🔵）→ 修后轮 2 pass（🔴 0 · 2🟡 + 2🔵），用户均未提出否决
- **实现派单**：轮 2 pass 后派出 eng-coder #22；四条评审遗留与三条上抛记入 §1 与 §6

## §5 实施记录（eng-coder）
**状态行**：实施完成（2026-11-22）


### 交付摘要

- 会话头块新增「网页搜索面」一项：`· Web search: MCP: <服务器名列表 | none> · websearch(<后端>) fetch(<后端>)`，位次 = 执行器身份之后、项目相位之前。两态都写（没有服务器写 `MCP: none`、工具被剔出写 `(absent)`），整行从不省略。
- 判据单源 = `thincoder-core/agent/setup-reminders.mjs` 新导出 `searchFaceLine({ tools, config })`：MCP 段只认 `_mcpName` 非空 **且** `name` 命中 `/search|web|reader|crawl/i`（服务器名去重、按出现序）；两条内置腿先判活工具表在场；后端词 = `backendMode` 不为 `local` 且有合格 `deepseekChannel` ⇒ `deepseek`，否则 `websearch` 看 Tavily 键（`resolveEnvRefs` 同一读法）⇒ `tavily` / `bing scrape`，`fetch` ⇒ `local`；键解引用抛错 ⇒ 该段 `config-error`（不抛、行照写）+ `logEvent("session-head:web-search-skip", { reason })`。
- `thincoder-core/tools/web-deepseek.mjs` 只给 `deepseekChannel` 加 `export`（`git diff` 全文就是那一行）；`thincoder-core/tools/web.mjs` 零改；两个调用点（`agent/setup.mjs` 的 `prepareRun`、`context.mjs` 的压缩后重建）零改。
- 「七项」→「八项」：§2 所列五处全改（`setup-reminders.mjs` 档头 ∥ 同档 `pushSessionHeadBlock` 项表 ∥ `context-push.mjs` 的 `setSessionHead` 注 ∥ `agent-state.mjs` 的 A 段注 ∥ `session-head-block.test.mjs` 档头）。同档 `§1.1「会话头块」` 一类的错指一并改成按节名引用（设计档 `§1.1` 实为「轮次的跨轮成形」）。
- 集成增量落地：`test/RTM.md` 新增 `| CLI 70 | 会话头写网页搜索面，两态都不缺 | loop | 有 | 缺 | 缺 |`；`test/rtm/loop.md` 新增故事节与 `70-1` 行（期望值钉成 `MCP: none · websearch(bing scrape) fetch(local)`，销掉 §1 评审轮 2 第 10 条的「后端词没钉确定值」）。
- 批单测新建 `docs/batches/2026-11-22-session-head-search.test.mjs`，六条与 §2「六件事」一一对应。

### 决定披露表

| # | 条目（§2） | 状态 | 说明 |
|---|---|---|---|
| 1 | 会话头加一项搜索可用性；首发请求里恰一行 `· Web search: ` | ✅ 完成 | 集成 CLI 70-1 断「恰一行 + 位置在 `· Shell:` 之后、`· project state:` 之前」；单测第 6 条同断言 |
| 2 | 两态都写（服务器名 ∥ `MCP: none` ∥ `(absent)`，整行都在） | ✅ 完成 | 单测第 1 ∥ 2 ∥ 4 条 |
| 3 | 说清能不能真返回结果（后端词随配置切换；坏引用写 `config-error`） | ✅ 完成 | 单测第 3 ∥ 5 条 |
| 4 | 不改工具表与工具行为 | ✅ 完成 | `web-deepseek.mjs` 的 diff 只有 `export`；`web.mjs` 零改；`web-backend-404.test.mjs` 零改且 3/3 绿 |
| 5 | 设计档落点（判据、行形、边界进「会话头块」一节） | ✅ 完成 | 设计档已由 eng-designer 写入，本席未改设计档 |

### 验证读数（命令输出见本轮工具回执）

- `node --test docs/batches/2026-11-22-session-head-search.test.mjs` → 6/6 绿。红侧两条实测过：去掉 `_mcpName` 门 ⇒ 第 2 条转红（实得 `MCP: websearch`）；把 `config-error` 改成 `bing scrape` ⇒ 第 5 条转红。
- `node --test test/integration/session-head-block.test.mjs` → 4/4 绿（CLI 64-1 ∥ 64-2 ∥ 66-1 ∥ 70-1）。
- `node --test test/integration/web-backend-404.test.mjs` → 3/3 绿。
- `doc_check(mode:"gate", docs=[test/RTM.md, test/rtm/loop.md])` → `DOC-CHECK GATE: PASS`。
- 档位读数（尺 = `countContentLines`）：`setup-reminders.mjs` 350 ∥ `web-deepseek.mjs` 187 ∥ `context-push.mjs` 323 ∥ `agent-state.mjs` 194 ∥ `session-head-block.test.mjs` 299 ∥ 本批单测 125；收口线 800 一处未越。

### 超出 §2 机读清单的改动（逐条申报）

| 档 | 原因 |
|---|---|
| `test/RTM.md` | §2「集成增量（对 `test/RTM.md`）」正文点名要新增 CLI 70 故事行；该档不在机读清单六行里 |
| `test/rtm/loop.md` | 同一节的「属册 = loop」要求故事与用例分册落位（`test/RTM.md` 档头：故事和用例住 `test/rtm/<族>.md`）；本轮同档还补了 CLI 64 节注那处逐项枚举缺的「网页搜索面」，并把同档 CLI 64 ∥ CLI 66 两处 `§1.1「…」` 错指改成按节名引用（设计档 `§1.1` 实为「轮次的跨轮成形」） |
| `thincoder-vscode/src/agent/setup-reminders.mjs` | §1 评审轮 2 第 9 条点名的两处旧枚举之一；只改注释里的项集（补「执行器身份 · 网页搜索面」） |
| `thincoder-vscode/src/agent/setup.mjs` | 同上，第 9 条点名的第二处；只改注释 |

### 审计与评审轮次

- **内部分歧审计（explore，只读）**：CONVERGED · 零偏差。三条非阻塞观察：① §2 机读清单漏列 `test/RTM.md` ∥ `test/rtm/loop.md`（正文已点名）；② `test/RTM.md` 的 diff 里夹着他批的 CLI 69 ∥ VSC 10 ∥ VSC 11 行（共享档，不归本批）；③ VSC 两处枚举留待收口。第 ③ 条本席随后一并补齐（见上表）。
- **代码评审（advisor `type=code`）**：VERDICT pass（🔴 0 · 🟡 3 · 🔵 1）。处置：🟡1（`test/rtm/loop.md` CLI 64 节注的旧枚举）当场补齐；🟡2 ∥ 🟡3（`thincoder-core/prompts/persona-engineering.md` ∥ `persona-normal.md` 的「会话头块字段清单」仍无网页搜索面）超本批边界（fix round 1 明令不改 `prompts/**`），上抛父侧；🔵4（`searchFaceLine` 自述「纯构造器」而实际有一处 `logEvent` 副作用）已改本档注记为「行构造器 + 唯一副作用」，设计档同一处措辞见下「落地核对」。
- **自修轮次**：2 轮。第 1 轮修评审 🟡1（`test/rtm/loop.md` CLI 64 节注的旧枚举）∥ 🔵4（`searchFaceLine` 的注记），并顺手补 §1 第 9 条的两处 VSC 枚举；第 2 轮把 `test/rtm/loop.md` 里两处 `§1.1「…」` 错指改成按节名引用（与 `context-push.mjs` 同一口径）。每轮后重跑：单测 6/6、集成 4/4（终版再跑一次仍 4/4）、doc-check PASS。
- **终态**：clean（无 🔴；两条 🟡 已按边界上抛，其余全部修完并重验）。

### 落地核对

- `docs/core/design/CONTEXT-COMPACTION.md`「网页搜索面那一行」的句子「**纯构造器 `searchFaceLine({ tools, config })`**（`thincoder-core/agent/setup-reminders.mjs` 同档导出）产出这一行」——落地后的函数有一处副作用（坏键引用时 `logEvent("session-head:web-search-skip", …)`，是同一节下文明确要求的留痕），因此「纯」字与运行期不符。本席未改设计档（eng-designer 的笔）：要么改代码（把 `logEvent` 上移进 `pushSessionHeadBlock`），要么改目标（把那半句改成「行构造器」）。处置归收口。
- 其余设计档句子本批未使其失效。

## §6 验证与收口（父代理）

### 交付核对（父侧实跑，不看自述）

| 面 | 命令 | 读数 |
|---|---|---|
| 批单测 | `node --test docs/batches/2026-11-22-session-head-search.test.mjs` | **pass 6 ∥ fail 0** |
| 集成 `session-head-block` | `node --test test/integration/session-head-block.test.mjs` | **pass 4 ∥ fail 0** |
| 产物在盘 | `grep 'export function searchFaceLine' thincoder-core/agent/setup-reminders.mjs` | 第 240 行导出；第 259 行产出 `· Web search: MCP: … · websearch(…) fetch(…)` |

### 落地核对

- 设计 §1.1 的第八项「网页搜索面」已进会话头块，位置在依赖大纲之前。
- 三档降级值（`MCP: none` ∥ `websearch(config-error)` ∥ 两条内置腿）与设计同形。
- **落地核对结论**：无设计句被实现证伪；一处措辞偏差见下「上抛 3」。

### 评审判四条的收口处置

| # | 级 | 处置 |
|---|---|---|
| 9 | 🟡 | VSC 端两处「七项」枚举未进清单。**已由实现席纳入**（`thincoder-vscode/src/agent/setup-reminders.mjs` ∥ `setup.mjs`），核过改动在盘 |
| 10 | 🟡 | `CLI 70-1` 后端词未钉确定值。**未改**，记此 |
| 11 | 🔵 | `MCP: none` 是绝对词而判据是启发式（名字不含 `search`/`web` 的搜索类 MCP 已连上时会误报「没有」）。**未改**，记此——这是本批遗留的一种新假话形态 |
| 12 | 🔵 | 新集成用例落盘文件未定。**已落**：`test/integration/session-head-block.test.mjs` 与 `test/rtm/loop.md`，实现席在 §5 申报 |

### 实现席上抛项（三条，父侧裁定）

- **1（提示词字段清单缺「网页搜索面」）——成立，记债。** `thincoder-core/prompts/persona-engineering.md` 与 `persona-normal.md` 的会话头字段清单逐项列了七项，本批加第八项，不改提示词就与设计档矛盾。**但本批 §1 边界明令「不改 `prompts/**`」**，且提示词属另一面（产品面），要走独立流程。报用户决定记账。
- **2（§2 机读清单漏列 `test/RTM.md` ∥ `test/rtm/loop.md`）——接受。** 实现席已在 §5 申报，清单与盘面差异记此。
- **3（`searchFaceLine` 称「纯构造器」但有 `logEvent` 副作用）——成立，记此。** 设计把它写成纯构造器，实现里它在降级时调 `logEvent`。行为是对的（降级必须留痕），措辞与实现差一层。

### 本批新债

- **提示词字段清单**：`thincoder-core/prompts/persona-engineering.md` 与 `persona-normal.md` 的会话头字段枚举仍列七项，缺本批新增的「网页搜索面」。报用户决定记账（产品面，需独立批）。

### 剩余风险

`MCP: none` 是启发式判据的绝对化表述：名字不含搜索类关键词的 MCP 服务器即使连着，该行也说「没有 MCP 搜索面」。这条风险不因收口消失。
