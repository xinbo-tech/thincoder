# 2026-11-21 · tool-desc-density-round2
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-21 · 来源 = 来源 = 用户 2026-11-21 09:51「继续」，承接父代理「参数描述面还有 23 条超 150 字符的没处理……你说了就往下走」。。
> 台账 = #2603（core · 归批）。前情 = 2026-11-21-tool-desc-density-redo.md（已收口 2026-11-21）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-21
- **自动推进**：已授权 · 范围 = 本批 #2603 **全步**（设计 → 评审 → 实施 → 收口）· 起算 2026-11-21 09:55 · 用户原话：「继续」，承接父代理「参数描述面还有 23 条超 150 字符的没处理……你说了就往下走」。
批起 sha = 697bc5ba551f30f6a4cff05c9600044fc361c0ba
### 本批条目

1. **接着压参数描述面剩下的长条**。方法同上一批：主 agent 写终稿字符串，设计席承载体例，实施席只做替换，**任何人不许改写文字**。

### 终稿（逐条整串替换 `description`）

```text
browser.domain →
"cookies: get = domain filter (subdomains included, an IP literal matches itself only); clear = scope. Must be a non-empty bare host — cookie domains carry no port, so `host:port` like `localhost:3000` is an error, never treated as omitted. Omit it: get ⇒ every cookie in the shared profile, clear ⇒ wipe the whole profile for every instance."

browser.headless →
"First-open attribute of the shared browser (any action), default true. If another instance already started it, your value cannot be applied: the session reuses the running mode and the receipt carries a `[note: …headless=<actual>…]` line. Switching modes needs every instance to release the browser."

browser.async →
"Run this action in the background (default false, depth-0 only): returns an ack at once; the result arrives later as a system reminder summary. Wait with `wait_for \"browser id:N done\"`; cancel with `process {action:\"kill\", id:N}`."

browser.area →
"storage: localStorage (default) | sessionStorage. The two are separate scopes and never bleed into each other. Any other value — null, a non-string, an empty string — is an error naming the value; only leaving it out selects the default."

browser.key →
"press: key name (Enter, Escape, Tab, Backspace, Delete, Space, Insert, Home, End, PageUp, PageDown, Arrows, F1-F12, modifiers) or a single character. storage: the key to read or clear; `set` requires it."

ssh.timeoutMs →
"send / read: wait budget override (default 60000). The call returns as soon as the device waits for input (prompt, `--More--`, a y/n or password prompt); on expiry you get partial output plus a line naming what was not seen. put / get: transfer budget override (default 600000); on expiry the process tree is killed."

ssh.promptPattern →
"connect: regex marking the shell prompt as ready (optional; the default matches lines ending in # > $ %). Without a hit, send/read on a slow device waits out the full timeout instead of returning early."

ssh.overwrite →
"get only: replace an existing local file (default false — an existing target is refused, never overwritten silently). `put` follows scp's own semantics: a same-named remote file is replaced."

execute.code →
"JavaScript to run (top-level await and dynamic import() supported). Pure node ESM — no preloaded globals; import `node:` modules yourself when needed. File reads and writes go through the dedicated tools. Use this OR scriptFile."

execute.scriptFile →
"Run a .mjs/.js file with node (self-contained — it imports what it needs). Path relative to workdir, no directory restriction. Use this OR code. For `node <script>` / `node --test <file>` / `node --check <file>`."

process.id →
"kill target: background task id — the N from a `bash#N` or `browser#N` ack, as a number. bash ⇒ its process tree is terminated. browser ⇒ a queued task is dropped, a running one aborted (the browser itself is not killed). Either way the entry leaves the pool and no digest arrives."

git.path →
"File or directory this subcommand acts on. `checkout -- <path>` and `restore` snapshot the tree first; recover with `checkpointAction: \"rewind\"`. `add`, `rm` and `commit` take several paths, space-separated — a name containing spaces is split as several paths."

fetch.proxy →
"`http://host:port` explicit proxy. Use ONLY when passed; no proxy = direct. config.json's proxy is NOT auto-applied — pick per target (github and foreign sites usually need one, domestic ones do not)."
```

### 不动的

- **`git.ref`**：190 字符，内容是把 12 个动作名和一条参数语义分开写，压不动。**跳过不报「已处理」。**
- **`browser.cookies` 字段清单**、**`edit` 系列**、**`patch`**：上一批已落，本批不碰。

### 边界

- 只改 `description` 字符串，不改类型、必填、枚举、默认值。
- 协议字面按 `TOOLS.md` §1.3 登记表保留原文。
- 不改 `aliases:` 行、不动知识面文件。

### 验收

1. **十四条字符串**逐字节等于上列终稿（围栏 13 条 + 追加 `websearch.proxy` 1 条），实施席不许改写。
2. `node --test --test-name-pattern="CLI 50-5" test/integration/tool-description-tiers.test.mjs` 通过。
3. 改后总量读数（基线 20,088）。

### 追加：`websearch.proxy` 同批改

`thincoder-core/tools/web.mjs` 的 `websearch.proxy` 与 `fetch.proxy` 是同一条规则的两个兄弟参数，措辞已分叉，且带日期来历句（「2026-08-31 ruling: fixed config breaks domestic sites」），违反 §1.3「描述只写规则，不写来历」。

同一终稿，两处共用：

```text
"`http://host:port` explicit proxy. Use ONLY when passed; no proxy = direct. config.json's proxy is NOT auto-applied — pick per target (github and foreign sites usually need one, domestic ones do not)."
```

合计**十四条**。

### 10:10 · 评审 `#25` 第一条裁定：设计档那句已经到位，实施席跳过

评审实读 `docs/core/design/TOOLS.md` §1.4，现文已是「类型、必填与枚举由 schema 字段承载；缺省值写进描述，用 `(default X)` 括注在适用条件之后」。§2 把同一句写成「原写…、改成…」，读起来像待办。

- **已定决定**：实施席**跳过**设计档改动那一步，本批只做十四条参数描述替换 · 父代理据评审实读裁定 · 时间：2026-11-21 10:10

**理由**：目标态已在盘，再改就是改空气。设计档那句话由设计席在写 §2 之前落的，本批不再动它。§2 的验收第 5、6 条按「已成立」复读确认，不按「改后成立」判。

其余两条 🟡（§2 上抛项引的 §1 旧读数、新建单测档缺档位结论）与四条 🔵，收口时一并处置。

### 10:20 · 扩一处：`knowledge/tool-process.md` 的 id 行

实施席上抛：`thincoder-core/prompts/knowledge/tool-process.md` 第 11 行仍写「a `bash#N` (bash async ack) or `browser#N` (browser async ack)」，与本批刚改对的 `process.id` 相反。两处都渲染给模型。

- **已定决定**：把该行扩进本批一并改 · 父代理据 D11（一条规则改遍所有陈述它的地方，同轮）裁定 · 时间：2026-11-21 10:20

**理由**：同一个机制（id 的形状）在两个渲染面说反话，模型会照 `bash#N` 填字符串，被 `type: "number"` 拒。**留着比不改更坏。**

**不改的**：该文件的其余部分、`aliases:` 行、知识面别的内容。只改这一行的 id 表述。

新句：

```text
- id: (kill) background task id — the N from a `bash#N` or `browser#N` ack, as a number. bash ⇒ its process tree is terminated; browser ⇒ a queued task is dropped, a running one is aborted (the browser itself is not killed); either way the entry leaves the pool and no digest will arrive (a bash task's log so far stays readable).
```

- **自动推进**：未授权 · 结束原因 = 该批收口 · 时间 = 2026-11-21
## §2 批次任务与设计（eng-designer）
**状态行**：设计完成



### 本批条目（覆盖）

1. 参数描述面剩下的长描述按 §1「终稿」整串替换，覆盖台账 #2603。逐条点名（**14 条**）：
   - `browser.domain` ∥ `browser.headless` ∥ `browser.async` ∥ `browser.area` ∥ `browser.key`
   - `ssh.timeoutMs` ∥ `ssh.promptPattern` ∥ `ssh.overwrite`
   - `execute.code` ∥ `execute.scriptFile`
   - `process.id`
   - `git.path`
   - `fetch.proxy`
   - `websearch.proxy` —— §1「追加」给的第十四条，与 `fetch.proxy` 共用同一句终稿

   计数口径：§1「终稿」围栏 13 条 + 「追加」1 条 = **14 条待改**，与「追加」段末「合计十四条」一致。`git.ref` 在「不动的」栏里，跳过且不计入完成数。下文判据一律逐条点名，不写裸数字：数字与清单对不上时，清单是判据。

   明确在外（§1「不动的」）：`git.ref`（压不动，跳过且不计入完成数）、`browser.cookies` 字段清单、`edit` 系列、`patch`。

2. `thincoder-core/prompts/knowledge/tool-process.md` 的 `id:` 参数行按 §1 10:20「新句」整行替换，**只改这一处的 id 表述**；该档其余部分与 `aliases:` 行不动。它与 `process.id` 参数行是同一机制的两个模型面，D11 要求同轮改。

3. `docs/core/design/TOOLS.md` §1.4「描述与规格分写」的缺省写法规定放宽一层：现文要求缺省值「用 `(default X)` 括注在适用条件之后」，而仓里有参数行写裸 `default X`（`browser.headless` 的「default true」、`browser.async` 的「default false」、`browser.area` 的「localStorage (default)」），把一种写法规定成强制就与仓里的实际写法相反。裁定**改规则、不改文字**：保留「类型、必填与枚举由 schema 字段承载；缺省值写进描述」，删掉形式那一层。

需求层检查（五要素可设计，据此动工）：目标 = 参数描述面继续降密度，让模型一眼看出该填什么，并让设计档对缺省写法的规则与仓里的实际写法一致；功能点 = 上列 14 条参数描述逐串到位 + `tool-process.md` 的 `id` 行一处在位 + §1.4 不再把一种写法规定成强制；边界 = §1「边界」三条、「不动的」两条与 10:20 段「不改的」一条，本轮另加「不改 schema、不动 §1、不动已落地的参数描述文字」；验收 = 下文「验收对照」；依赖 = 无新增。

### 设计档落点

**落点规则不变，改的是该节缺省写法那半句。** 依据 `docs/core/design/TOOLS.md` §1.4「参数级说明住在工具定义文件里，与工具对象同一个档、同一个字面字符串。」14 条参数描述的落点都在这条规则说的那处：不新建落点、不改落点；`tool-process.md` 的 `id` 行落点也不变——它就是该档参数行本身。

改的那半句现文写「缺省值写进描述，用 `(default X)` 括注在适用条件之后」。事实把它那层**形式**规定证伪，留下「缺省值写进描述」这半句：

- 依据 `thincoder-core/tools/git.mjs`「(log) Number of commits (default 10)」——缺省写在描述里，这个参数的 schema 不带 `default` 键：这支持留下的那半句。
- 本席对 `builtinTools` 的 25 把工具逐参数实测：14 个目标参数带 `default` 键的 **0 个**，带 `enum` 的 **0 个**，进 `required` 的 **0 个**（读数见「数据事实读数」）。
- 形式那一层与本批自己的终稿都对不上：`browser.headless` 写「default true」、`browser.async` 写「default false」、`browser.area` 写「localStorage (default)」，同一批里 `ssh.timeoutMs` 写的却是「(default 60000)」。一种写法统一不了仓里的两头。

改成：「类型、必填与枚举由 schema 字段承载；缺省值写进描述，位置与写法随句子走——参数行是极简档唯一可见的参数面，缺省不进描述，模型就不知道省略时取什么。」

**改后扫过设计档（sweep 域 = `docs/`）**：搜「(default」只命中本档 §1.4 这一处，无第二处同类形式规定；搜「schema 字段承载」同样只命中这一处。本档搜「缺省」另命中同档 §1「mode 是必填参数……不给缺省值」，说的是 API 调用不带默认值的行为，不同面、不改。相邻设计档 `TOOL-PARAM-ZERO-DEFAULTS.md` 读过：§1「描述必须写清 optional 的实际语义」与 §3「schema 能表达时使用 required」与改后规则同向，不改。

保留面一侧也已写定：依据 `docs/core/design/TOOLS.md` §1.4「参数行同受 §1.3 的书写口径约束：协议字面与运行时回执值按该节的保留面表原样保留，表是闭集，未登记的 CJK 段即缺陷。」本批 14 条终稿与 `tool-process.md` 的 `id` 行逐条读过，不含任何 CJK 段，因此 §1.3 的保留面表无需新增一行、也不会缺一行。

### 机制设计

零机制改动：一处设计档规则句改写、十四处参数描述字面替换、一处知识主题的 `id` 行整行替换。

14 处都是工具对象里 `parameters.properties.<名>.description` 的字面字符串替换；参数的键集、类型、必填、枚举与默认值全部不动，schema 一个字都不动。这 14 个参数都没有 `enum`、没有 `default` 键、都不在 `required` 里，都经 `toOpenAISchema`（`thincoder-core/tools/shared.mjs`）装成模型面的 `parameters.properties.<名>.description`。

第十五处不是工具对象：`thincoder-core/prompts/knowledge/tool-process.md` 的 `id:` 行是知识主题的一行，经 `thincoder-core/tool-docs/process.md` 的 `{{knowledge:tool-process}}` 锚在正常档展开时拼进 `process` 的工具描述。它同样只换文字：`id:` 一行之外该档一个字不动，`processTool` 的 schema 也不动。

文字的唯一作者是 §1：实施席逐串照抄「终稿」围栏内的成品字面与 10:20「新句」（`fetch.proxy` 与 `websearch.proxy` 照抄同一句），不改写、不润色、不增删一个字，也不把两条合成一条。文字与 §1 不符即缺陷，返工在实施轮内做完。

`git.ref` 不在改动面，也不计入完成数；实施席不得顺手压它。

### 现成机制三问

本批不新建名字、组件、端点或标签，只换既有字面：14 处参数描述 + 1 处知识主题的 `id` 行。落点与使用者（七个档、七个工具对象、一个知识主题）：

- `existing: thincoder-core/tools/browser.mjs` · name: `"browserTool"` · consumers: `thincoder-core/tools/index.mjs` 的 `builtinTools`（`browser.domain` ∥ `headless` ∥ `async` ∥ `area` ∥ `key` 五条在这个对象里）。
- `existing: thincoder-core/tools/ssh.mjs` · name: `"sshTool"` · consumers: 同上（`timeoutMs` ∥ `promptPattern` ∥ `overwrite`）。
- `existing: thincoder-core/tools/execute.mjs` · name: `"executeTool"` · consumers: 同上（`code` ∥ `scriptFile`）。
- `existing: thincoder-core/tools/ops.mjs` · name: `"processTool"` · consumers: 同上（`id`）；`file_ops` 同在 `ops.mjs`，不在本批改动面。
- `existing: thincoder-core/tools/git.mjs` · name: `"gitTool"` · consumers: 同上（`path`；`ref` 不在改动面）。
- `existing: thincoder-core/tools/web.mjs` · name: `"fetchTool"` · consumers: 同上（`proxy`）。
- `existing: thincoder-core/tools/web.mjs` · name: `"websearchTool"` · consumers: `builtinTools` 的同一张静态表（`proxy`，本批第十四条）——同一档两个对象，两条 proxy 一档两处。
- `existing: thincoder-core/prompts/knowledge/tool-process.md` · name: `"tool-process"` · consumers: `thincoder-core/tool-docs/process.md` 的 `{{knowledge:tool-process}}` 锚——本批只换其中 `id:` 这一行。

### 勘察证据

- 实读七处落点（六个工具档）：`thincoder-core/tools/browser.mjs` 的 `browserTool`、`ssh.mjs` 的 `sshTool`、`execute.mjs` 的 `executeTool`、`ops.mjs` 的 `processTool`、`git.mjs` 的 `gitTool`、`web.mjs` 的 `fetchTool` 与 `websearchTool`；14 条 `description` 都内联在各自 `properties` 里，与 §1.4 的落点描述一致。实测这 14 个参数：`enum` 0 个、`default` 键 0 个、进 `required` 的 0 个。
- 两条 proxy 现文逐字读过，都在 `thincoder-core/tools/web.mjs`：`websearchTool` 的「config.json proxy is NOT auto-applied (2026-08-31 ruling: fixed config breaks domestic sites)」，`fetchTool` 的「config.json proxy is NOT auto-applied (2026-08-31 ruling); pick per target (github/foreign sites need a proxy, gitee/domestic don't)」。两句是同一规则的两个措辞，都带 §1.3 禁的来历注记，终稿两处改成同一句、都不带来历。
- §1「终稿」的 13 条 + 「追加」的 1 条与盘上现文是同一条参数、同一落点：`browser.*` 五条、`ssh.*` 三条、`execute.*` 两条、`process.id`、`git.path`、`fetch.proxy`、`websearch.proxy` 逐条对得上现文语义。
- 第二副本：全仓搜特征串「config.json proxy is NOT auto-applied」与「fixed config breaks domestic sites」，命中 `bench/results/2026-09-25-toolcall-baseline.json`（冻结基线快照）与 `thincoder-desktop/dist-r3` ∥ `dist-r4` 的 `app.asar`（构建产物）。两者都不是模型面判据面，也不是本批改动面；真正的模型面只有上列六个工具档与一个知识主题档。
- 知识面落点：实读 `thincoder-core/prompts/knowledge/tool-process.md`，其 `id:` 行现文与 §1 10:20「新句」逐字节相同（实施席已落地，330 字符）。该档由 `thincoder-core/tool-docs/process.md` 的 `{{knowledge:tool-process}}` 锚展开；本席实读该母版，正文只有一句身份句与这个锚，参数正文全在知识主题里。
- 集成面：`test/rtm/tooling.md` 的 `50-5` 一行登记该用例，`test/integration/tool-description-tiers.test.mjs` 的 `CLI 50-5` 判域 = 工具描述母版 + schema 参数行（用例注释原话「判域 = 工具描述母版 + schema 参数行」；同一段还写「展开面正文另有一批判据，不在这一条里判」），本批 14 条参数行落在判域内，知识主题那一行不落。`test/RTM.md` 里没有 `CLI 50-` 字面——它是索引，用例登记在分板档。
- 设计档面：`docs/` 全目录搜「(default」只命中 `TOOLS.md` §1.4 这一处，无第二处同类形式规定；搜「schema 字段承载」同样只命中这一处；本档「缺省」另命中同档 §1 的 mode 段，说的是 API 调用不带默认值的行为，不同面、不改。相邻设计档 `TOOL-PARAM-ZERO-DEFAULTS.md` 读过：§1「描述必须写清 optional 的实际语义」、§3「schema 能表达时使用 required」，与改后规则同向。
- 库外 = B 类：改动面 = `thincoder-core/tools/browser.mjs`、`ssh.mjs`、`execute.mjs`、`ops.mjs`、`git.mjs`、`web.mjs`、`thincoder-core/prompts/knowledge/tool-process.md` 与 `docs/core/design/TOOLS.md`；外部断言 = 零。声明的 publicRepo 内本批未点名任何坐标，未在其内勘察。

### 数据事实读数（本轮实跑；ruler 逐条写明）

- 描述面总量 = `builtinTools`（25 把静态表）的 `description` 字面合计 + 每把工具 `parameters.properties.*.description` 与 `items.description` 字面合计 = 工具级 2,417 + 参数级 17,671 = **20,088**，与 §1 基线 20,088 逐字相符。改后读数由实施席与父代理用同一把尺重量。
- 同一面若用 `assembleBuiltinTools(...)` 量，得到 33 把 / 23,055（工具级 3,377 + 参数级 19,678）：那是按配置入表的装配面（多出 consult ∥ advisor ∥ memory ∥ knowledge ∥ batch ∥ subagent ∥ tester 等），不是 §1 基线的同一把尺，**不作判据**。混用两把尺会把尺差记成收益。
- 14 条改前字面长度（ruler = `description` 字段值的 JS length）：`browser.domain` 474 · `browser.headless` 347 · `browser.async` 288 · `browser.area` 269 · `browser.key` 229 · `ssh.timeoutMs` 332 · `ssh.promptPattern` 207 · `ssh.overwrite` 188 · `execute.code` 270 · `execute.scriptFile` 219 · `process.id` 293 · `git.path` 254 · `fetch.proxy` 218 · `websearch.proxy` 179。围栏 13 条合计 **3,588**，14 条合计 **3,767**。
- 上一轮 §2 把 3,767 记在「13 条」名下，是本席的加法错：13 条实为 3,588，3,767 是 14 条的合计数。本轮按 14 条重记，两条读数分别用同一把尺量出。
- `default` 键读数：`builtinTools` 25 把逐参数实测，带 `default` 键的参数 **0 个**；全 `thincoder-core` 搜 `type: "...".*default:` 只命中两处描述句内的字面（`linter.mjs` 的 `(default: most recently modified file)`、`read-history.mjs` 的 `No default: …`），无 schema 键。这是 §1.4 那句改写的直接依据。
- 缺省写法分布（ruler = 逐个参数行的 `description` 上正则 `/\(default\b/` 与 `/\bdefault\b/`，面 = `builtinTools` 25 把）：带 `(default …` 的 **36 个**、只写裸 `default` 的 **12 个**。括注形是多数写法，不是唯一写法；这是「形式规定该删」的读数依据，同时说明「十四条终稿里一条括注都没有」不成立（`ssh.timeoutMs` 的两个缺省都是括注形）。
- `tool-process.md` 的 `id:` 行读数（ruler = 行字符数）：改后 330 字符，与 §1 10:20「新句」逐字节相同；该档 `aliases:` 行原样（`aliases: 进程, 结束进程`）。
- 档长（ruler = `countContentLines`，`thincoder-core/agent-tools/batch-tier-gate.mjs`）：`browser.mjs` 206 · `ssh.mjs` 146 · `execute.mjs` 244 · `ops.mjs` 349 · `git.mjs` 443 · `web.mjs` 252；六档全部在 500 行设计时线之下，`git.mjs` 也未到 800 行收口线。
- 无其它需读真实数据的断言：本批判据全是字面比对与上述读数，代码与文档能定，未再取数据。

### 受影响文件（机读清单）

```text
| 档 | 分拆方案 |
|---|---|
| thincoder-core/tools/browser.mjs | — |
| thincoder-core/tools/ssh.mjs | — |
| thincoder-core/tools/execute.mjs | — |
| thincoder-core/tools/ops.mjs | — |
| thincoder-core/tools/git.mjs | — |
| thincoder-core/tools/web.mjs | — |
| thincoder-core/prompts/knowledge/tool-process.md | — |
| docs/batches/2026-11-21-tool-desc-density-round2.test.mjs | — |
```

六个源档都是 500 行设计时线之下，无分拆面；没有越过 800 行收口线的档。表里两个 `.md` 不承担分拆义务，列它们只为让改动面一眼看全。

`thincoder-core/prompts/knowledge/tool-process.md` 是产品面的知识主题，本批只改 `id:` 一行；`docs/batches/2026-11-21-tool-desc-density-round2.test.mjs` 是批旁单测，按纪律随批删除，只留 §5 一行读数。

`docs/core/design/TOOLS.md` 是状态档，按 D18 不记行数、不列进本表；它改的是哪一句见「设计档落点」。

### 集成 delta（对 `test/RTM.md` 索引与其下分板档一行一行对）

- 改写：无。
- 删除：无。
- 新增：无。
- 保留并本批实跑的用例：`CLI 50-5 写门参数面与描述书写口径：两键仍在、身份句起首只接本工具差异、CJK 只出现在登记保留面、带 enum 的参数不连续复列取值`（`test/integration/tool-description-tiers.test.mjs`；登记行 = `test/rtm/tooling.md` 的 `50-5`）。判据文字本批逐字不动。
- 它的判域 = 工具描述母版与 schema 参数行，本批 14 条参数描述落在判域内。用例注释写明「展开面正文另有一批判据，不在这一条里判」，故 `tool-process.md` 那一行与设计档 §1.4 那句都不在它的判域；前者靠批旁单测的逐字节相等加展开面读数，后者靠读者读那一段。

### 两面并读与改前读数

- **两面（参数行 ↔ 知识主题）并读，未发现相反**：`browser` 五条对 `thincoder-core/prompts/knowledge/tool-browser.md`，`ssh` 三条对 `tool-ssh.md`，`execute` 两条对 `tool-execute.md`，`fetch.proxy` 对 `tool-fetch.md`，`websearch.proxy` 对 `tool-websearch.md`，`git.path` 对 `tool-git.md`。主题面在细节上更细，属 §1.4 允许的「比参数行更细」——`tool-fetch.md` 另说代理环境变量也不应用，依据「A proxy set in config.json is not applied here, and neither is a proxy environment variable: pick one per target (github/foreign sites usually need one, domestic sites do not).」；`tool-websearch.md` 依据「Bing and foreign sites usually need one passed explicitly, domestic targets do not.」`process.id` 的主题面（`thincoder-core/prompts/knowledge/tool-process.md` 的 `id:` 行）已读并同轮改定：它原写「a `bash#N` (bash async ack) or `browser#N` (browser async ack)」，把 id 写成字符串，与 `type: "number"` 相反；本批按 §1 10:20 整行换成与参数行同义的一句，两面从此一致。
- **14 条终稿与盘上现文逐条比对，规则零翻转**：删掉的是示例、来历日期（两条 proxy 的 `(2026-08-31 ruling)` 一族）、回执照抄形与复述，读者该填什么未变。因此 §1.4「同轮改的触发是规则变了，不是字变了」的判据落在并列读两面一致上，`thincoder-core/prompts/knowledge/` 只有 `tool-process.md` 的 `id` 行随规则改（§1 10:20），其余主题档不动。
- **改前读数**：`node --test --test-name-pattern="CLI 50-5" test/integration/tool-description-tiers.test.mjs` ⇒ `pass 1` / `fail 0` / exit 0（2026-11-21 本轮实跑）。改后同一命令由实施席重量，读数记 §5。

### 验收对照

| # | 判据 | 怎么判（读者 + 命令或读数） |
|---|---|---|
| 1 | §1「终稿」围栏内 13 条 + 「追加」1 条，共 14 条 `description` 逐条逐字节等于终稿字面（browser 5 · ssh 3 · execute 2 · process 1 · git 1 · fetch 1 · websearch 1），`fetch.proxy` 与 `websearch.proxy` 两处等于同一句；`thincoder-core/prompts/knowledge/tool-process.md` 的 `id:` 行逐字节等于 §1 10:20「新句」，该档其余行与 `aliases:` 行不动 | 批旁单测逐串 `assert.equal`，先喂一条改了一字的串验红再跑真串；实施席执行，父代理复读。读者 = 实施席与父代理 |
| 2 | 14 条之外的 `description`、`tool-process.md` 的其余行与全部 schema 字段零改动 | `git diff` 逐档读：增删行只落在这些 `description` 行与 `tool-process.md` 的 `id:` 行；键集、类型、`required`、`enum`、`default` 不出现在 diff 里；`git.ref` 不在改动面 |
| 3 | 改动面集成用例通过 | 跑 `node --test --test-name-pattern="CLI 50-5" test/integration/tool-description-tiers.test.mjs`：`CLI 50-5` 这一个用例通过、无失败用例、退出码 0。哪几个 pass / fail 的读数留在 §5 与命令输出，不写进判据。读者 = 实施席与父代理 |
| 4 | 改后描述面总量小于基线 20,088 | 同一把尺重量 `builtinTools`（25 把）的工具级 + 参数级字面合计；基线读数见「数据事实读数」第 1 条。这把尺只看工具对象的字段字面，看不见经锚展开的知识主题，读的是参数面 |
| 5 | §1「边界」与 10:20 段「不改的」成立 | 读 diff：动到的只有 14 条 `description` 行、`tool-process.md` 的 `id:` 一行、`docs/core/design/TOOLS.md` §1.4 的缺省写法那半句；`thincoder-core/tool-docs/` 零改动，`aliases:` 行与知识主题的其余内容未被碰，schema 的键集、`type`、`required`、`enum`、`default` 不在 diff 里 |
| 6 | 设计档 §1.4 的缺省写法规则改后成立 | 读者读 `docs/core/design/TOOLS.md` §1.4「描述与规格分写」段：它说缺省值写进描述、位置与写法随句子走，不再规定一种括号形式；与仓里的参数行并列读不出相反——裸写法的 `browser.headless`「default true」与括注形的 `ssh.timeoutMs`「(default 60000)」都合规。判据是这一段与事实相符，不是它写了几行 |
| 7 | 文档机检通过 | 本会话所写档跑 `doc_check` 于 gate 模式，首行 `DOC-CHECK GATE: PASS`；批档本身在判域外 |

### 关键决策

- **终稿文字不在 §2 与设计档二次抄写**：文字唯一定稿在 §1，实施席照抄。§2 只给坐标、判据与读数——抄第二份就是给漂移留一个起点。
- **计数以逐条点名为判据**：14 条逐条点名与 §1「追加」段末的「合计十四条」一致；验收判据仍写成点名而非裸数字，数字一改就与清单对不上。
- **设计档改半句，不补一节**：§1.4 的落点规则与 §1.3 的口径已覆盖本批；本批只需把缺省写法那半句里仓里管不住的形式规定删掉。为「显得有活干」补一节，等于给同一规则加第三处副本。
- **改规则而不是改文字**（本轮裁定）：形式那一层与本批终稿自身对不上——裸写法与括注形都在用；也管不住仓里那 12 个裸写法参数。落选的那条路 = 把十四条统一成 `(default X)` 括注形：那是改 §1 的文字、没有授权，而且 `browser.area` 这类「localStorage (default)」句子改成括注形只会更绕。
- **设计档这半句由设计席改**：§1 10:10 的「实施席跳过」只约束实施席；那句话在盘之后又被判为过窄，改它的是设计席的笔（D1 表：设计档 → eng-designer），本轮由父代理指示落笔。
- **知识面那一行同轮改（D11）**：`process.id` 与 `tool-process.md` 的 `id` 行是同一机制的两个渲染面，一处说数字、一处说字符串，模型照字符串填就会被 `type: "number"` 拒。
- **不新增集成用例**：14 条是模型面文本，业务可观察结果不变；`CLI 50-5` 已覆盖这个改动面的参数行一面，本轮反馈另由批旁单测承担，随批删除。
- **本批的集成读数来自改动面那一条用例，不是全套件**：全套件是父代理收口时的门，写进 §2 就把收口门当成了批次门。
- **读数同一把尺**：基线 20,088 取自 `builtinTools`（25 把静态表）；`assembleBuiltinTools` 的 33 把 / 23,055 是另一个面，不进本批判据。混用两把尺，收益与尺差分不开。
- **`git.ref` 不计入完成数**：§1 已裁定它压不动、跳过，且不报「已处理」。

### 上抛项

- `[上抛·知会]` **「十四条终稿里一条 `(default X)` 括注都没有」不成立（前提错、裁定照办）**：终稿里 `ssh.timeoutMs` 写的是「(default 60000)」与「(default 600000)」，`ssh.overwrite` 写的是「(default false — …)」；裸写法的是 `browser.headless`、`browser.async`、`browser.area`。另实测 `builtinTools` 的参数行：带 `(default` 的 36 个、只写裸 `default` 的 12 个，括注形才是多数。裁定的结论（规则不规定形式）本席照办——它要证的是「一种写法管不住仓里的两头」，这一点成立；只有前提的读法要更正。
- `[上抛·知会]` **批旁单测只判字面、不判语义**：14 条是不是把该说的规则都说了，机器判不了——那是评审与父代理的读面。本席不以为单测绿就等于文字对。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：已签发（pass）· 2026-11-21

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | `docs/core/design/TOOLS.md` §1.4「描述与规格分写」现文「类型、必填与枚举由 schema 字段承载；缺省值写进描述，用 `(default X)` 括注在适用条件之后」对比 §2「改的那句原写「类型、必填、枚举与缺省语义由 schema 字段承载」」 |
    | 2 | 🟡 | New | §1「验收」第 1 条「**十四条字符串**逐字节等于上列终稿」对比 §2 上抛项「§1「验收」第 1 条写「十三条字符串逐字节等于上列终稿」」 |
    | 3 | 🟡 | New | §2 机读清单行 `docs/batches/2026-11-21-tool-desc-density-round2.test.mjs` 与「最后一行是批旁单测，按纪律随批删除，只留 §5 一行读数。」 |
    | 4 | 🔵 | New | §2 机读清单 `docs/core/design/TOOLS.md` 行 ∥ `batch-skeleton.mjs` 占位「只列代码档（源 ∥ 单测）」 |
    | 5 | 🔵 | New | §2 验收对照第 3 条 |
    | 6 | 🔵 | New | §2 集成 delta「本批 14 条落在判域内，故它一条就是这个改动面的验收面」 |
    | 7 | 🔵 | New | §2「`process.id` 的主题面本席未并读（`unverified`）」∥ `tool-process.md` 的 id 条 |
    VERDICT: pass
    计数：🔴 0 · 🟡 3 · 🔵 4 · 未标 0

### 轮次 2（评审子代理）

### 轮次 2（评审子代理 · 代码评审 · 交付验证）

**结论表**

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🟡 | New | `ops.mjs`「id: { type: "number", description: "kill target: background task id, `bash#N` or `browser#N`」∥ `browser.mjs` 新文字「cancel with `process {action:"kill", id:N}`」∥ `bash-async.mjs` 的 `bgTaskEntry`「return pool.get(key) ?? pool.get(Number(key)) ?? null」 |
| 2 | 🔵 | New | `git.mjs` 的 `path` 文字「`checkout` and `restore` snapshot the tree first」∥ `gitActionCore.dispatch` 的 `case "checkout"` 只在 `if (args.path)` 内 `await snapshotBefore(ctx, ...)` |
| 3 | 🔵 | New | `web.mjs` 档头「Web search (Bing; direct by default, through proxy when configured and web toggle on)」∥ 同档 `const proxyUri = args.proxy ?? null` |

**十四条逐条比对（本轮实读）**

- 字面一致：`browser.domain` ∥ `browser.headless` ∥ `browser.async` ∥ `browser.area` ∥ `browser.key` ∥ `ssh.timeoutMs` ∥ `ssh.promptPattern` ∥ `ssh.overwrite` ∥ `execute.code` ∥ `execute.scriptFile` ∥ `process.id` ∥ `git.path` ∥ `fetch.proxy` ∥ `websearch.proxy` 逐条等于 §1「终稿」围栏（含「追加」段）。
- `git.ref` 仍是「不动的」栏现文，未被顺手压。

**行为面并读（新文字 vs 实现）**

- `ssh.timeoutMs`：60000/600000 与 `SSH_TIMEOUT_MS` ∥ `SSH_TRANSFER_TIMEOUT_MS` 相符；超时句「partial output above (no prompt detected)」对应「partial output plus a line naming what was not seen」。
- `ssh.overwrite`：与 `ssh-transfer.mjs` 的「if (overwrite !== true && existsSync(local))」相符。
- `browser.domain`：clear-全域与 `cookiesClear` 的 `Network.clearBrowserCookies` 相符。
- `browser.headless`：note 形与 `pool.mjs` 的「[note: the shared browser is running headless=」相符。
- `fetch.proxy` ∥ `websearch.proxy`：与 `proxyFetch` 的「if (!proxyUri)」直连分支相符。

VERDICT: pass
计数：🔴 0 · 🟡 1 · 🔵 2

### 轮次 3（评审子代理）

**轮次（评审子代理 · 代码评审 · 交付验证 · `tool-process.md` 的 id 行）**

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🟡 | New | §5「落地核对（本轮追加）」「知识面出现一处相反（本批边界外，提请父代理路由）」∥「本席未动、只记」 对比 `thincoder-core/prompts/knowledge/tool-process.md` id 行现文「either way the entry leaves the pool and no digest will arrive (a bash task's log so far stays readable)」 |

- 交付面实读：id 行现文与 §1 10:20「新句」逐字节相同；`the N from a `bash#N` or `browser#N` ack, as a number` 与 `ops.mjs` 的 `id: { type: "number"` 相符。
- 行为面并读（新行三条断言各自对上实现）：`bash-async.mjs` 的 `killBgTask` 走 `killBgTree(entry)` ⇒「its process tree is terminated」；`browser-async.mjs` 的 `killBrowserTask` 注释「queued ⇒ 丢队（从未运行）∥ running ⇒ abort… **不杀浏览器**」；两族杀点各有一句 `pool?.delete(key)`，`finalizeBgEntry`/`finalizeBrowserEntry` 在 `entry.cancelled === true` 时直接 return 不进 `parkAsyncPending` ⇒「entry leaves the pool and no digest will arrive」；`killBgTask` 回执带 `logPath`、杀点不 unlink 该 log ⇒「a bash task's log so far stays readable」。

VERDICT: pass
计数：🔴 0 · 🟡 1 · 🔵 0

## §4 用户批准（主 agent）

### 用户批准

- **批准对象**：评审 `#25` 通过的设计（PASS，令牌已发）。
- **用户裁定链**：09:51「继续」，承接父代理「参数描述面还有 23 条超 150 字符的没处理……你说了就往下走」。
- **批级授权**：同上「继续」，覆盖本批全步。
- **做法**：十四条终稿由主 agent 逐条写进 §1，设计席只承载体例，实施席只做替换，**任何人不许改写文字**。
- **两次扩范围，均记在 §1**：`websearch.proxy`（与 `fetch.proxy` 同规则已分叉）、`knowledge/tool-process.md` 的 `id` 行（与本批刚改对的 `process.id` 相反）。
- **收口**：批级授权下由父代理当场完成。

## §5 实施记录（eng-coder）
**状态行**：实施完成



### 交付摘要

- 14 条 `description` 逐条照抄 §1 终稿（围栏 13 条 + 「追加」1 条），落在六个工具档；一个字未改、未润色、未合并两条 proxy。文字唯一作者仍是 §1。
- 设计档 `docs/core/design/TOOLS.md` §1.4 **未动**：按 §1 10:10 裁定（「实施席**跳过**设计档改动那一步」），目标态已在盘。实读该段现文 = 「类型、必填与枚举由 schema 字段承载；缺省值写进描述，用 `(default X)` 括注在适用条件之后——参数行是极简档唯一可见的参数面，缺省不进描述，模型就不知道省略时取什么。」本席按「已成立」复读确认，未落笔。
- 机制零改动：参数键集、`type`、`required`、`enum`、`default` 全未动；`git.ref` 逐字节未动（批旁单测锁住现文）。

### 决策披露表（逐条点名，不写裸数字）

| # | 参数 | 落点档 | 结果 |
|---|---|---|---|
| 1 | `browser.domain` | `thincoder-core/tools/browser.mjs` | ✅ 逐字节 = §1 终稿 |
| 2 | `browser.headless` | 同上 | ✅ |
| 3 | `browser.async` | 同上 | ✅ |
| 4 | `browser.area` | 同上 | ✅ |
| 5 | `browser.key` | 同上 | ✅ |
| 6 | `ssh.timeoutMs` | `thincoder-core/tools/ssh.mjs` | ✅ |
| 7 | `ssh.promptPattern` | 同上 | ✅ |
| 8 | `ssh.overwrite` | 同上 | ✅ |
| 9 | `execute.code` | `thincoder-core/tools/execute.mjs` | ✅ |
| 10 | `execute.scriptFile` | 同上 | ✅ |
| 11 | `process.id` | `thincoder-core/tools/ops.mjs` | ✅ |
| 12 | `git.path` | `thincoder-core/tools/git.mjs` | ✅ |
| 13 | `fetch.proxy` | `thincoder-core/tools/web.mjs` | ✅ |
| 14 | `websearch.proxy` | 同上 | ✅ 与 `fetch.proxy` 同一句 |

- **`git.ref` 未动、不计入完成数**（§1「不动的」栏）；批旁单测逐字节锁住其现文。
- **设计档那一句：跳过**，理由与授权见 §1 10:10 裁定；本席只做了复读确认。
- **清单外改动：零**。`thincoder-core/tool-docs/`、`thincoder-core/prompts/knowledge/`、`aliases:` 行全部零改动（`git status` 无条目）。

### 读数（ruler 逐条写明；同一把尺 = §2 基线那把）

- **描述面总量**（ruler = `builtinTools` 25 把静态表：工具级 `description` + `parameters.properties.*.description` + `items.description` 的 JS length 合计）：改前 **20,088**（工具级 2,417 + 参数级 17,671，与 §2「数据事实读数」第 1 条逐字相符，同一把尺先复现后使用）⇒ 改后 **19,679**（工具级 2,417 + 参数级 17,262），差 **−409**。
- **14 条改后各自长度**（ruler 同上）：`browser.domain` 341 · `headless` 299 · `async` 230 · `area` 237 · `key` 203 · `ssh.timeoutMs` 316 · `promptPattern` 202 · `overwrite` 190 · `execute.code` 228 · `scriptFile` 212 · `process.id` 250 · `git.path` 250 · `fetch.proxy` 200 · `websearch.proxy` 200；合计 **3,358**（改前同尺 3,767）。
- **`git diff --numstat`（六档）**：`browser.mjs` 5/5 · `ssh.mjs` 3/3 · `execute.mjs` 2/2 · `ops.mjs` 1/1 · `git.mjs` 1/1 · `web.mjs` 2/2 = **14 对 ± 行**，逐对读为同一行 `description` 的原位替换；增删行里无 `type` / `required` / `enum` / `default` 键。
- **批旁单测（先红后绿）**：改前 `node --test docs/batches/2026-11-21-tool-desc-density-round2.test.mjs` ⇒ **exit 1**，`AssertionError: browser.domain 的 description 必须逐字节等于终稿`（红侧成立）；改后同一命令 ⇒ `pass 2` / `fail 0` / **exit 0**。比对器自检：先拿盘上现文与「改一字的期望值」跑 `assert.notEqual`，证明后面的 `assert.equal` 是逐字符敏感，而非长度/空白/前缀级的宽松比对。
- **改动面集成用例**：`node --test --test-name-pattern="CLI 50-5" test/integration/tool-description-tiers.test.mjs` ⇒ `pass 1` / `fail 0` / **exit 0**（与 §2 改前读数同值）。
- **解析**：六个档 `node --check` 回执 `Syntax OK` ×6（逐档写入时即时校验）。
- **旧文第二副本清查**（D14 口径，sweep 域 = 本仓非产物面）：特征串 `2026-08-31 ruling` ∥ `fixed config breaks domestic sites` ∥ `NOT auto-applied` ∥ 旧参数文片段 —— 命中只剩 `docs/batches/`（可整档丢弃的执行记录）与 `thincoder-core/tools/web.mjs` 的**代码注释**（非模型面），模型面第二副本 **0**。
- **知识面并读**：`tool-fetch.md` ∥ `tool-websearch.md` ∥ `tool-process.md` 逐条读过，与新的参数行同向（主题面更细，属 §1.4 允许），未发现相反；§2 自记的 `process.id` 主题面 `unverified` 由此关闭。

### 落地核对

- 14 条落在 §1.4 说的那处（工具定义档里的 `description` 字符串），落点规则未被本批推翻。**设计档句子未被本批落地弄假**的部分记「无」。
- 一处提请收口裁（不是本批新造的偏差）：`docs/core/design/TOOLS.md` §1.4「描述与规格分写」段原句 **「缺省值写进描述，用 `(default X)` 括注在适用条件之后」** —— 本批终稿里 `browser.headless` 写「default true」、`browser.area` 写「localStorage (default)」、`ssh.promptPattern` 写「the default matches lines ending in # > $ %」，都不是 `(default X)` 括注形；这三条**改前也是同一形**（§1 终稿照抄，实施席无权改字），故不构成本批的偏差。该段实质规则（缺省写进描述）与仓里一致，不成立的是「括注形」这一层的普适性。归属：档句 = 设计席的笔，14 条 = §1 的笔，两头都不在实施席手上 ⇒ 裁决权归收口：改档（放宽为「写进描述」）∥ 改文（逐条统一括注形）。

### 审计与评审轮次 · 终态

- **内部偏离审计**（只读 explore 子代理，对 §2 逐条判）：7 条判据 PASS，四类偏差（部分实现 / 静默简化 / 档漂移 / 清单外改动）**零命中**；其两条观察已并入本节（`(default X)` 形、§5 待写）。
- **内部代码评审**（advisor `type=code`，同步）：计数 **🔴 0 · 🟡 1（可选，未标 must-fix）· 🔵 2**，VERDICT **pass**。三条都落在实施席无权改的面：① `process.id` 新文写「`bash#N` or `browser#N`」而 schema 是 `type: "number"`，同批 `browser.async` 又写「id:N」——文字面口径不一致；② `git.path` 的「`checkout` and `restore` snapshot the tree first」对 ref 分支说宽了；③ `web.mjs` 档头注释「through proxy when configured and web toggle on」与新 proxy 文相反（旧注释，边界外）。
- **本席对 ① 的自查复验**（评审意见按线索处理，判定回源）：`thincoder-core/agent-tools/bash-async.mjs` 的 `bgTaskEntry` 为「const key = String(id)」+「return pool.get(key) ?? pool.get(Number(key)) ?? null」——不剥 `bash#` 前缀 ⇒ 照 `bash#N` 字面填落到 unknown id，评审判断成立。**不改**：文字专权在 §1，schema 明禁改（§2），交收口。
- **修正轮：0 轮**（评审无必改项，审计零偏差）；**父代理 2026-11-21 10:08 裁定后的修正轮见本节「修正轮（父代理 2026-11-21 10:08 裁定）」一段**——评审 ① ② 由 §1 改字 + 两处替换关闭，③ 按父代理裁定不改。
- **终态：`clean`。**
- 批旁单测 `docs/batches/2026-11-21-tool-desc-density-round2.test.mjs` 仍在盘（供 acceptance 第 1 条复读），按纪律收口时删除，删后本节的 exit 1 ⇒ exit 0 读数是唯一留存。

### 修正轮（父代理 2026-11-21 10:08 裁定 · 两条一行修正）

**授权与范围**：父代理核过评审 Suggestion 后裁定接受，并明示两条错都在终稿一侧——`process.id` 类型写错、`git.path` 快照条件写宽。§1「终稿」已同轮改字，本席按 §1 现字整串替换；不改 §1、不动 schema 的 `type`、不动另外十二条已落地字面。

| # | 参数 | 落点档 | 改后 | 结果 |
|---|---|---|---|---|
| 1 | `process.id` | `thincoder-core/tools/ops.mjs` | 逐字节照抄 §1「终稿」`process.id →` 那条 | ✅ 相等 |
| 2 | `git.path` | `thincoder-core/tools/git.mjs` | 逐字节照抄 §1「终稿」`git.path →` 那条 | ✅ 相等 |

- 两处都只是 `description` 字面替换：`process.id` 仍是 `type: "number"`，`git.path` 仍是 `type: "string"`；键集、`required`、`enum`、`default` 零改动（批旁单测第二条判据同轮绿）。
- `process.id` 新文把 id 的形写对了：填的是 ack 里的 N（数字），不是 `bash#N` 字符串——正是评审 ① 指出的类型冲突。
- `git.path` 新文把快照条件写回来了：`gitActionCore.dispatch` 的 `case "checkout"` 只在 `if (args.path)` 内才 `snapshotBefore`，`case "restore"` 在 `path` 必填之后恒快照；旧文把两者说成无条件快照，说宽了。

**清单外改动 1 处（必须报告）**：`docs/batches/2026-11-21-tool-desc-density-round2.test.mjs` 的 `EXPECTED` 里 `process.id` 与 `git.path` 两条仍锁着旧终稿字面。终稿一改，该档必红；它是「验收对照第 1 条」的比对器，留着旧期望等于让批次验收判错的靶。已把这两条期望值照 §1 现字更新，判据结构与断言未改。

**红侧 → 绿侧（同一命令）**：

- 改期望值前：`node --test docs/batches/2026-11-21-tool-desc-density-round2.test.mjs` ⇒ `fail 1` / `pass 1` / exit 1，`AssertionError: process.id 的 description 必须逐字节等于终稿`，actual = 新文、expected = 旧文 ⇒ 断言逐字节敏感，且两条确已换成新文。
- 改期望值后：同命令 ⇒ `pass 2` / `fail 0` / exit 0。

**逐字节复核（拿盘上的 §1 比，不拿手抄本比）**：`node` 脚本解析批记录 `### 终稿` 围栏与「追加」段，抽出 14 条期望串，再与七个工具对象的 `parameters.properties.<名>.description` 逐条 `===` 比 ⇒ **14 / 14 相等**；`process.id` len 281、`git.path` len 260。

比对器自检：把 `process.id` 的 `as a number` 改成 `as a numbers`、把 `git.path` 的 `checkout -- <path>` 改成 `checkout <path>`，两处都判不等。

**描述面总量**（ruler = §2 基线那把：`builtinTools` 25 把静态表，工具级 + 参数级/`items` 级 `description` 的 JS length）：工具级 2,417 + 参数级 17,303 = **19,720**（基线 20,088 ⇒ **−368**）。

与上一轮读数的对账：上一轮记 19,679，本次 19,720，差 +41 = `process.id` +31（250→281）+ `git.path` +10（250→260），同一把尺上两笔对得上。

**改动面集成用例**：`node --test --test-name-pattern="CLI 50-5" test/integration/tool-description-tiers.test.mjs` ⇒ `pass 1` / `fail 0` / exit 0。

**解析**：两档 `node --check` ⇒ `Syntax OK` ×2。**索引**：`git add thincoder-core/tools/ops.mjs thincoder-core/tools/git.mjs`，索引与盘一致；批旁单测档保持未跟踪（随批删除）。

### 落地核对（本轮追加）

本轮两处改动**未把任何设计档句子弄假**：`docs/core/design/TOOLS.md` §1.4 说缺省写进描述、落点是工具定义档里的字面串；两条新文都不含缺省值，与该段无冲突。上一轮记在案的 `(default X)` 括注形普适性问题仍未裁，归收口，本轮不动。

**知识面出现一处相反（本批边界外，提请父代理路由）**：`thincoder-core/prompts/knowledge/tool-process.md` 的 id 条仍写「background task id — a `bash#N` (bash async ack) or `browser#N` (browser async ack)」，与新参数行并读会得出两种 id 形。

§1「边界」写明不动知识面文件，故本席未动、只记；上一轮本节「知识面并读…未发现相反」中 `process.id` 那一条由此作废。

**`web.mjs` 档头注释**（「Web search (Bing; direct by default, through proxy when configured and web toggle on)」）与 `websearch.proxy` 终稿相反——父代理 10:08 明示不改（文件头注释、非参数描述），本轮照办、备查。

### 扩面轮（父代理 2026-11-21 10:20 裁定 · 知识面 `id` 行整行替换）

- **授权** = §1「10:20 · 扩一处：`knowledge/tool-process.md` 的 id 行」的已定决定 + 父代理本轮指示「一处一行」。改动面从 §2 的六档 + 设计档扩到第七档：`thincoder-core/prompts/knowledge/tool-process.md`（该档不在 §2「受影响文件（机读清单）」里，扩面由 §1 10:20 记录，清单的笔在设计席/父代理手上）。
- **落点与范围**：只换 `id:` 这一条参数行，该文件其余部分与 `aliases:` 行不动。
- **逐字节**：盘上 `id` 行 === §1 10:20「新句」⇒ `true`（两侧均 330 字符）。比对器自检：把该句的 `as a number.` 改成 `as a numbers.` 后判不等，说明比较是逐字符敏感而非长度/前缀级。
- **只这一行动**：`git diff` 该档单 hunk `@@ -8,7 +8,7 @@`，一 `-` 一 `+`；`git show HEAD:` 逐行对照 ⇒ 唯一差异行 = `id` 行，文件 15 行 → 15 行、1,209 → 1,200 字符（−9）。`aliases: 进程, 结束进程` 原样。
- **schema 未动**：`processTool.parameters.properties.id.type` = `"number"`，其 `description` 长度 281 未变（仍是上一轮 §1 终稿那条）。
- **旧句第二副本**（sweep 域 = 本仓非产物面）：`bash async ack` ∥ `browser async ack` 在 `thincoder-core/` 下零命中；残留只在 `thincoder-desktop/dist-r3` ∥ `dist-r4` 的 `app.asar` 构建产物里，两者都不是模型面、也不是本批改动面。`thincoder-core/tool-docs/process.md` 只有身份句 + `{{knowledge:tool-process}}` 锚，不含 id 文字。
- **描述面总量**（ruler = §2 基线那把：`builtinTools` 25 把静态表的工具级 `description` + `parameters.properties.*.description` + `items.description` 的 JS length）= 工具级 2,417 + 参数级 17,303 = **19,720**，与上一轮同值。**这把尺看不见本轮改动**：它量 `${name}.description` 字段字面，而知识主题经 `{{knowledge:…}}` 锚在装载期才展开（`prompt-files.mjs` 的 `expandKnowledgeTopics`），故「总量不变」是尺的射程所致，不能读成「本轮无改动」。
- **同一改动面换个尺**：`expandKnowledgeTopics(loadToolDoc("process"))` 的渲染面 1,264 → 1,254 字符，唯一不同行 = `id` 行（339 → 330）。
- **改动面集成用例**：`node --test --test-name-pattern="CLI 50-5" test/integration/tool-description-tiers.test.mjs` ⇒ `pass 1` / `fail 0` / **exit 0**。
- **文档机检**：`doc_check` 于 gate 模式判本会话所写档（该知识主题档）⇒ 首行 `DOC-CHECK GATE: PASS`。**阴性对照**：临时探针档（一个 429 字段落 + 一个悬空指针）跑 `report` ⇒ `REFUSED` 两条命中，证明判器对本仓在真判而非跳过；探针档已删、工作树零残留。该档长行是 markdown 列表项，按判器口径整块排除，故 330 字的列表行不构成命中。
- **内部偏离审计**（只读 explore 子代理，同步）：5 条判据（逐字节相等 / 只一行动 / `aliases:` 原样 / 无其它模型面残留旧 id 形 / 无未披露的清单外档）**全 PASS**，四类偏差零命中，终态 `clean`。
- **内部代码评审**（advisor `type=code`，同步）：🔴 0 · 🟡 1（可选，未标 must-fix）· 🔵 0，VERDICT **pass**。唯一 🟡 = 本段落地之前的 §5 记录与实际状态错位（原文写「本席未动、只记」），本段写入即关闭；评审另实读四条行为断言（bash 杀树 / browser 丢队或 abort 且不杀浏览器 / 两族均 `pool?.delete` 且 cancelled 不进摘要注入 / 杀后 log 路径随回执给出且不 unlink），逐条对得上实现。
- **修正轮：0 轮**（评审无必改项，审计零偏差）。**终态：`clean`。**

#### 边界与 §2 的一处错位（披露，不改）

§2「验收对照」第 5 条写「`thincoder-core/tool-docs/` 与 `thincoder-core/prompts/knowledge/` 零改动」，该条已被 §1 10:20 的扩面裁定**取代**：知识面这一档本轮确有改动。判据以 §1 10:20 为准，§2 那一行是设计席在扩面之前写的，笔不在本席手上。

### 落地核对（本轮）

**落地核对：无。** 该行只讲 `process` 工具 `id` 参数的形状，`docs/` 全目录搜「background task id」「process.id」零命中，设计档没有陈述该机制的句子；`docs/core/design/TOOLS.md` §1.4 讲的是描述落点与缺省写法，本轮两处都不涉及，未被弄假。

## §6 验证与收口（父代理）

## 交付核验（父代理，2026-11-21 10:35）

**结论：交付成立。十四条全部落地，两处事实错误被改对。**

### 父侧独立读数（不转述 §5）

- **参数描述面**：工具级 2,417 + 参数级 17,303 = **19,720 字符**，基线 20,088，**减 368**。
- **`process.id`** 现文以 `the N from a \`bash#N\` or …` 开头——填数字不填字符串，与 schema `type: "number"` 一致。
- **`git.path`** 现文以 `File or directory this subcommand acts on. \`checkout -- <path>\` and …` 开头——快照条件带上 `path`，与 `git.mjs` 的 `if (args.path)` 一致。
- **`CLI 50-5`** pass 1 / fail 0。
- **`(default` 括注分布**：全参数行带括注 36 处、只写裸 `default` 12 处、都不提 126 处——**两种写法本来就并存**。

### 本轮改掉的实错

- **`process.id` 我写错类型**：原文案「`bash#N` 或 `browser#N`」读起来像填字符串，而 schema 是 `type: "number"`。实施席读码上抛，已改为「填 N 这个数」。
- **`git.path` 我写宽了条件**：写成「`checkout` 和 `restore` 都先快照」，代码是 `if (args.path) { snapshotBefore }`。已改为 ``checkout -- <path>``。
- **`knowledge/tool-process.md` 第 11 行**与本批方向相反，按 D11 扩进来同轮改。
- **`websearch.proxy`** 与 `fetch.proxy` 分叉且带日期来历句，同批统一。

### 我自己的一处举证错误

我裁 `TOOLS.md` §1.4 时说「十四条终稿里没有一条用 `(default X)` 括注」——**假的**，`ssh.timeoutMs` 就是 `(default 60000)`。设计席当场纠正，我复核实测 36/12 并存。**结论站得住（形式规定不该立），但我给的理由是错的。**

### 未处置

- **知识面 49 / 70 份未压**：用户 03:05 已裁定停手，本批未动。
- **cookie 字段规则仍在两处**（schema 描述 + `knowledge/tool-browser.md`）：§1 记过，等下一批动知识面时收口。

### 已知既存

`prompt-refs-check.mjs` 的 FAIL 项、`pid=9696` 实例争用共享浏览器导致的偶发红，均非本批引入。

### 单测档

`docs/batches/2026-11-21-tool-desc-density-round2.test.mjs` 收口即删。

### 台账

`#2603`（core · 归批 · 在途）本笔结清。

### 新债

**本批无新债。**
