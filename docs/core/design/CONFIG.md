# 配置系统（CONFIG）· 设计

> 需求 = `docs/core/requirements/CONFIG.md`。
> 相邻设计档：`docs/core/design/SETTINGS-TOOL.md` 的原子写和热应用。对齐 = 同一配置文件、同一写链；偏离 = 本档负责装载与迁移，不复制 settings 工具契约。
> 勘察证据：已读当前 CONFIG / SETTINGS-TOOL 文档，并核对 `manifest-schema.mjs` 与配置工具描述的现行键面。相关 = 配置分层与声明边界。

## 1. 模块归属

| 面 | 实现 |
|---|---|
| 装载与归一 | `thincoder-core/config.mjs` |
| 默认值 | `thincoder-core/config-defaults.mjs` |
| 原子读写 | `thincoder-core/config-io.mjs` |
| 迁移 | `thincoder-core/config-migrate.mjs` |
| Provider 预设 | `thincoder-core/config-presets.mjs` |
| settings 工具 | `thincoder-core/agent-tools/settings.mjs` |
| 家目录展开 | `thincoder-core/expand-home.mjs` |
| 代理 | `thincoder-core/proxy.mjs` |
| 团队登录 | `thincoder-core/team.mjs` |

端侧负责设置界面、宿主监视、宿主旧配置迁移和交互流程，不复制装载器。

## 2. 装载与持久化

### 2.1 装载管线

1. 定位共享配置文件。
2. 读取并解析 JSON。
3. 执行受支持的迁移。
4. 合并默认值与已知配置域。
5. 展开需要路径归一的字段。
6. 形成 provider、agent、advisor 等当前消费视图。

读取期的展开与归一一律不写回用户原文。计数值键的取值域谓词单源 = `thincoder-core/model-context.mjs` 的 `nonNegativeIntValue` / `positiveIntValue`：数字或十进制整数文本，`"1e3"` / `"0x10"` / `"+5"` 一律不收。装载期归一、`config-io.mjs` 的 `resolveProviders` 与 `model-specs.mjs` 的 L2 读面三处同调这一份。

谓词本体住 `model-context.mjs`（它唯一的本地 import 是零依赖的告警出口档 `config-warn.mjs`）而不在 `window-policy.mjs`：后者 → `config-defaults.mjs` → `config-io.mjs` 是现存导入环，`config-io` 反向引它会踩 `configDir` 的 TDZ。`window-policy.mjs` 以 import + re-export 转口，既有导入面逐字不变。

需要保存时由明确写动作执行。

### 2.2 原子写

`writeConfigAtomic` 在写前读取最新磁盘状态，只修改当前动作的目标，检测并发冲突并原子替换。

失败时不得让调用方认为写入和热应用已经成功。默认值不应因为一次点改被无条件固化到磁盘。

### 2.4 值告警的出口

装载期「用户文件里某个值不合法 ⇒ 回落默认」这一类告警有且只有一个出口：`thincoder-core/config-warn.mjs` 的 `warnConfig`。

家族成员 = 顶层 `modelContext` 的形状与取值、`agent.contextCaps`、`agent.compactThreshold` 越输入上限与非法值、`agent.keepToolTurns`、`agent.consultModels` 与 `agent.subagentModel(s)`、`agent.poolLimits`，以及运行期 `modelContext` 与端点自报的 4× 量级守卫与未知模型回落。

出口判据 = `process.stderr.isTTY`：终端那头有人，照常出词；stderr 被管道接管时静默。理由：这类告警的读者是改 `config.json` 的人。本进程被当子进程拉起（工具调用、CI、端壳）时，这句话只能落在调用方的回执里，而调用方既无权改用户配置，也不该把「有一个值不对」读成一件要处理的事——同一句话每拉起一次就重复一次。

去重仍属各自调用点（每进程每键一条的 `Set`）；闸只管说不说，不管说几次。

不归这道闸的：迁移写回失败与跳过、自写订阅失败、配置监视回调失败。那是故障，不是用户文件里的笔误，静默掉就等于吞掉一次失败——它们仍走 `console.warn`。

代价：VSC 与服务端这类 stderr 非终端的宿主里，这一族告警不再出现在进程输出上。它们的可见性由配置面板与数据层载体承担（同 `providersDropped` 的先例），不靠 stderr。

### 2.5 派生视图

`agent.advisor` 等嵌套配置可形成顶层运行视图。settings 写入时必须同步对应派生视图，同时保留运行期会话级值。

## 3. 路径与环境引用

### 3.1 家目录

`expand-home` 处理 `~`、`~/x` 和 Windows 分隔符。`~user`、路径中间的 `~` 和非字符串不猜测展开。

展开只作用于声明支持它的字段。消费相对路径时使用当前项目或配置约定的基根。

### 3.2 `${env:VAR}`

实现位于 `thincoder-core/env-ref.mjs`，提供字符串、键值对象、provider 和 MCP 形状适配。

支持整值和内嵌引用。变量未设、为空或引用形态非法时，消费点明确报错。非字符串原样通过，解析产物不再次递归解析。

生效面包括当前支持的 provider、MCP、websearch、embedding 敏感值。引用原文留在磁盘，解析结果只进入请求或连接，不回显、不回写。

## 4. 配置通道

| 通道 | 用途 |
|---|---|
| 配置键 | 用户可配置行为 |
| 工具 CLI 参数 | bench 等独立工具 |
| 测试 setter seam | 隔离日志、轨迹和输出目录 |
| 显式 argv | 子进程与测试入口 |

不得为同一行为再添加隐式环境变量回退。操作系统、CI 和外部工具约定的环境变量仍按其外部契约处理。

## 5. 专题键面

### 5.1 并发池

`agent.poolLimits` 包含 engCoder、other、advisor。各池在运行读取点校验正整数并使用当前默认值。

subagent 与 advisor 可以有各自读取器，但默认值与界面展示必须同源。评审轮次不受池容量键影响。

### 5.2 团队登录

team 段由 `team.mjs` 的登录和退出流程写入。通用 settings 不写它。登录态使用当前团队契约中的 token 判据。

### 5.3 网络后端

`websearch.backend` 与 `fetch.backend` 支持 auto / local：

- auto 允许按当前资格规则选择可用后端。
- local 跳过 DeepSeek 后端，继续使用当前本地或其他搜索链。
- 两键不解析环境引用，也不新增隐式 env 配置。

### 5.4 互斥工作模式

DEFAULTS.agent.mode = normal。装载器读取合法 agent.mode；该键缺席时取 normal，不再把旧 agent.engineering 布尔读成 engineering。恢复会话时模式取会话历史（槽 mode），`/new` 从当前会话槽取，两者都不取配置默认。旧布尔只作运行期派生视图，读取面忽略。

旧值 `minimal` 是 `tiny` 的历史写法：`resolveWorkMode` 与 `resolveSessionWorkMode` 读到它返回 `tiny`，不因为不在枚举内而回落 `normal`。写入面只产 `tiny`，不再把 `minimal` 当合法值。

归一只在读取面发生，读取路径不写盘。理由 = 一次「打开会话」不该变成一次磁盘写入：历史读面只读，槽文件在多实例下还可能被另一进程同时写，读取时改写会制造一处谁先写的竞争。而不改写不累积成本——归一是一次字符串比较，每轮读一次归一次——磁盘上的旧字面留到该会话下一次写 mode（模式命令、宿主控件或设置写入）时才换成 `tiny`。

运行配置可向旧消费者派生 agent.engineering = (mode === "engineering")。这个派生值不参与通用 settings 写入，也不能被界面单独修改。

settings 的 agent.mode 写值只接受 tiny、normal、engineering。CLI、VSC、Desktop 共用同一键和值域，固定选项不使用自由文本。

档名在这三档的每个称谓面同写：枚举值与槽值、斜杠命令名、状态栏横幅、i18n 键与英文值、用户可见的英文选项文案（设置页标签、命令说明、CLI 设置里的档位选项）、源码注释里陈述值域与命令名的行、以及代码里以档名命名的标识符（`thincoder-core/prompt-files.mjs` 的 `expandKnowledgeTopics` 档位选项一形）。旧名 `minimal` 只作为读兼容的输入值存在，不作第二称谓。

只改键不改值，用户看见的仍是旧名：键与值是同一件事的两半，改名时两者同轮改。

配置保存的是新会话默认值；会话槽保存既有会话模式。恢复和运行期切换见 SESSION 与 PROMPT-SYSTEM。

### 5.5 embedding 键合并

embedding 键的保存只补缺口、不改既有值：`embeddingPatch` 在磁盘 raw 上写入 `apiKey`，`baseURL` / `model` 仅在原值缺席（null / undefined）时回填默认值，本地 / Ollama 类自定义端点与模型因此不会被覆盖。默认值是唯一来源，调用方不各自硬编码。

并发池三键按同一口径读取：非正整数或缺失才回落默认值。写入一律经 `writeConfigAtomic`（mtime 门控 + `.bak` + 冲突放弃），本模块不另开第二条写路。

### 5.6 档位上下文上限

`agent.contextCaps` 是三个键的对象：`{ tiny, normal, engineering }`，值 = 正整数 K，缺省 512 / 1024 / 1024（`config-defaults.mjs` 的 `DEFAULTS.agent.contextCaps`，2026-11-30 用户裁定翻倍）。有效窗口 = min(模型窗口, 该档上限 × 1024)：模型窗口小于上限时用模型窗口，大于时用上限。

读取：`window-policy.mjs` 的 `resolveContextCaps(config)` 把三键归一（缺键与非法值回 DEFAULTS），`contextCapTokens(provider)` 给出 token 封顶，`effectiveWindow` 与 `budgetOf` 各处封一次顶。

三面同键同值域，**落点各一**。

CLI：`/config` 子菜单在 `cmd-config.mjs` 里以 `positiveIntValue(input)` 判（`saveProxy` 直写，不经 `_checkKnownKeyValue`）；`settings set agent.contextCaps.<mode>` 落在 `agent-tools/settings.mjs` 的 `_checkKnownKeyValue`。

桌面：设置页具名控件三行（`renderer/views/settings-agent.mjs` 的 `NAMED_FIELDS`，写径 `settings:agent`）与 `settings set` 同一处 `_checkKnownKeyValue`。

VSC：面板写支 `saveAgentSettingsFromPanel` 以 `positiveIntValue` 逐键判。

三控制名、写支与空控件规则**不在本节重述**：VSC 面归 `docs/vsc/design/SETTINGS.md` §3，桌面面归 `docs/desktop/design/SETTINGS.md` §2。本节只管键的语义与值域。

值域 = 正整数 K。0、负数、小数、表外档名三处各拒一次，拒绝句都点名键与规则。两面写法只差值形：整对象腿（`agent.contextCaps`）只收 number，逐键写面容十进制整数文本并归一后落盘。

装载期归一：数字串归一为数字，0 与其余非法值清出内存镜像、回落该档缺省并告警一条（一次进程内每键一条，出口见 §2.4）；磁盘原文不改。**档位与上限不写到 provider 上**（2026-12-03 用户裁定「provider 条目上不得有任何模型语义的值」）：`contextCapTokens(provider, settings)` 在每次读数上从 `settings.agent.contextCaps` 现取，运行时 provider 上不留派生副本。

端侧三处各自把 `settings` 带到读数面上（`CONTEXT-COMPACTION.md` §2.1 的闭集）：VSC 在 `agent/setup.mjs` 槽档落定后把 `agent.config` 交给读数；桌面打开态读数由 `openingSeed` 把 `contextCaps` 带进 `sessionReading`；服务端压缩垫片按会话档位取同一张表（`agent_chats.mode`，结构 v27）。三处都不读磁盘原文，只读装载期归一后的内存镜像。

**为什么键按档而不按渠道**：上限是会话档位的策略，不是一张渠道的事实；同一张渠道在 tiny 与 normal 两个会话里应当封出两个不同的窗口。

### 5.7 规划步

`agent.planningNextMoves` 是独立规划步的键面：`enabled`（总开关，默认 true）、`intervalTurns`（距上次规划满几轮插一次，默认 4），以及触发面与上限键。语义与判据归 `docs/core/design/AGENT-LOOP.md` §7.3；本节只记键面与三端各自的落地。

端面现状（2026-11-29 三面补面）：**三端同键** —— CLI `/config` 主菜单、VSC 设置面板 agent 卡、桌面设置页 agent 段各有一个 `enabled` 开关与一个 `intervalTurns` 节拍。

写面各走本端通道：CLI `saveProxy` 直写；VSC `saveAgentSettingsFromPanel` 经 `positiveIntValue` 判值域（空控件不回写，非正整整载荷零写并点名该键）；桌面 `settings:agent` 单键 patch，主进程 `POSITIVE_INT_PATHS` 判值域（`null` = 回缺省）。三面的读面都回装后整表。

值域：`enabled` 与触发面各键为布尔；`intervalTurns` / `probeThreshold` / `errorThreshold` / `maxPerRun` 为正整数，`minCooldownTurns` 为非负整数；`model` / `reasoningEffort` 为空或字符串（空 = 继承会话模型）。装载期支持 `false` 简写与对象局部覆写两种盘形，归一单源 = `config-normalize.mjs` 的 `normalizePlanningNextMoves(raw)`（`loadConfig` 与 VSC `hydrateRun` 共用）。

**三端装配面必须真的把这个键送进 `agent.config.agent`**（2026-11-30 端差修复）：

- 核 `resolvePlanningConfig` 的判据是 `agent?.config?.agent?.planningNextMoves`——键缺失与用户关闭同形，都返回 null。
- CLI 与桌面走 `assembleAgent` → `loadConfig()`，天然满足。
- VSC 曾手抄一份 19 键的 `agentFields` 漏掉本键，规划步在 VSC 端整条链路不启动（设置面板能开能写盘，agent 读不到）。
- 现 VSC 的 `agentFields` 基底 = `...DEFAULTS.agent` 摊平 + 盘上原文覆盖，核新增的 agent 配置键自动流到本端。

**VSC `agentFields` 的 19 个手抄键逐条核对结论**（2026-11-30，C 完整）：

- **删除 13 个**（VSC 归一与核 `loadConfig` 同义，实测 13/13 同值）：`subagentTurns` ∥ `maxTurns` ∥ `contextCaps` ∥ `consultTurns` ∥ `consultTimeoutMs` ∥ `waitForTimeoutMs` ∥ `poolLimits` ∥ `autoThink` ∥ `timerWake` ∥ `injectProjectRules` ∥ `injectDocs` ∥ `injectMemories` ∥ `goalTurns`——它们的 VSC 硬编码缺省与 `DEFAULTS.agent` 逐键同值，留着等于把核缺省钉死在端侧，核改缺省时端侧不跟随（正是端差的成因）。
- **保留 6 个**（VSC 归一与核不同义）：`subagentModel` ∥ `subagentModels`（核内单源清洗，盘上原文未清洗）· `verifyGuard`（判据 `=== true`，盘上非布尔一律 false）· `compactThreshold`（`?? null`，核 DEFAULTS 无此键）· `consultModels`（预设池 `loadConsultPool` 而非盘上原文）· `streamRules`（与 `.thincoder/rules` 文件规则合并）。
- **新增 1 个**：`planningNextMoves`（核单源归一 `normalizePlanningNextMoves`）。

判据：**端侧只保留「归一与核不同义」的键**。同义的键一旦手抄，核改缺省时端侧静默不跟随；不同义的键必须手抄，否则端侧语义丢失。

**`config` 顶层其余段逐段核对结论**（2026-11-30，批 #107）：

VSC 的 `agent.config` 由 `agent-state.mjs` 的 `applySlotSessionState` 整建，原只有 `advisor` ∥ `agent` ∥ `hooks` ∥ `proxy` ∥ `shell` ∥ `providersList` ∥ `websearch` ∥ `traces` ∥ `fetch` 九段。逐段核对核 `loadConfig()` 的顶层面：

- **`browser` —— 真端差，已修**：核读点 = `browser/session.mjs` 的 `ctx?.agent?.config?.browser?.allowDomains`；缺段 ⇒ `[]` ⇒ 用户在 `config.json` 里配的域名白名单在 VSC 端**完全失效**。现 `cfgBag.browser` = `{...DEFAULTS.browser, ...raw.browser}`，`agent.config.browser` 同式回退。
- **`defaultModel` —— 真端差，已修**：核读点 = `session-lifecycle.mjs` 的 `agent.config?.defaultModel`（会话恢复的模型面）；缺键 ⇒ 恒 `undefined`。现 `cfgBag.defaultModel` 按核 `loadConfig` 同规则归一（非空字符串，否则 `null`）。
- **`memory` —— 非端差**：VSC 的记忆面走自己的 `embed-config.mjs`（`memoryDbPath()` 直读 `loadRaw().memory.dbPath`），不经 `agent.config.memory`。
- **`embedding` —— 非端差**：同上，`embed-config.mjs` 自建 embedder。
- **`mcp` —— 非端差**：VSC 的 MCP 工具经 `opts.mcpServers` → `buildToolTable` 装配，不经 `agent.config.mcp`。
- **`diagnostics` —— 非端差**：`heapWatch` / `heapSnapshot` 在 `loadConfig` 装载期读，不进 `agent.config`。

判据：**核从 `agent.config.X` 现读的段必须在端侧整建时存在**；核只在装载期读、或端侧有自持通道的段不必进 `agent.config`。

**端侧配置面 = 核 `loadConfig()` 的输出**（2026-11-30 用户裁定「都要改成从核 agent.config 读，各端不应该有自己的」）：

- VSC 的 `hydrateRun` 直接调核 `loadConfig()`，`cfgBag` 的 `agentFields` 取 `core.agent`、其余各段取 `core.<段>`——装载期归一（DEFAULTS 摊平 ∥ `planningNextMoves` ∥ `compactThreshold` ∥ `contextCaps` ∥ `consultModels` 清洗 ∥ `subagentModel` 清洗 ∥ `verifyGuard` promote ∥ `keepToolTurns` ∥ `proxy` ∥ `shell` ∥ `team` ∥ `browser` ∥ `traces` ∥ `fetch` ∥ `diagnostics`）全在核里做，端侧不再复刻任何一条规则。
- 端侧**零覆盖**：`consultModels` ∥ `streamRules` ∥ `providersList` 三处原端特有覆盖已全部删除——前两者核 `loadConfig` 已做同一件事（`sanitizeConsultModels` 用准入后的 provider 名单，比端侧用 `raw.providers` 更严；`streamRules` 的合并已从 `agent/assemble.mjs` 移入核 `loadConfig(cwd)`），后者 `core.providersList` 就是同一份。
- `loadConfig(cwd)` 的 `cwd` 可选：给了才合并 `.thincoder/rules/*.md` 文件规则；没给的调用面（设置面板、重读、测试、`acp.mjs` 的 `isConfigured` 探针）不碰文件系统，`agent.streamRules` 保持盘上数组原样。
- `loadConfig()` 抛（盘上 JSON 坏）⇒ 回落本档手建缺省值——软失败，不阻启动。
- 判据：**端侧不得复刻核的装载期归一规则**。复刻一份 = 核改规则时端侧静默不跟随，这正是端差的成因（`planningNextMoves` 漏读、`browser.allowDomains` 白名单失效、`defaultModel` 会话恢复失效，三起同源）。

**三端现状**（2026-11-30 核查）：

| 端 | 装配路径 | 端特有覆盖 |
|---|---|---|
| CLI | `assembleAgent` → `loadConfig(cwd)` | 零 |
| 桌面 | `assembleFor` → 核 `coreAssemble({ cwd, deps, toolsFinalize })` → `loadConfig(cwd)` | **零**——`agent-assemble.mjs` 是核装配的薄壳，不建 config；其余 `loadConfig()` 调用点全是只读消费面（设置面板、IPC、菜单、provider 列表、槽面、MCP 列表），不参与 `agent.config` 构造 |
| VSC | `hydrateRun` → 核 `loadConfig(cwd)` | **零**（2026-11-30 删尽三处） |

桌面端设置面板的 `DEFAULTS.agent.planningNextMoves` 用法是**面板缺省种子**（键缺席时展示什么），不是 agent 配置覆盖——它 import 核 `DEFAULTS`，核改缺省时面板自动跟随。

### 5.8 模型语义参数

`modelParams` 是三个键的对象：`temperature` / `thinking` / `reasoningEffort`。**它住设置层顶层**（`config.modelParams`），**不住渠道条目**。理由 = 同一条目下的模型各不相同，不存在统一的模型语义设置（2026-12-03 用户裁定）；旧位置 `providers[].temperature` ∥ `providers[].thinking` ∥ `providers[].reasoningEffort` 只停读：不归一、不剥键、不告警。

三处的关系：盘上 `config.modelParams` → 会话视图 `agent.modelParams`（与 `agent.provider` 同层，`agent/setup.mjs` 在 `agent.provider = provider` 同点写入）→ 逐调用 `chat(provider, { modelParams })` 下发（`agent/chat-call.mjs`、`auto-think.mjs`、`planning-step.mjs`、`agent-tools/consult.mjs`、`advisor/run.mjs` 等）。**任何一次性 provider 克隆上都不再挂这三个键**。

值域逐模型取规格表：`temperature` 取 `tempRange`、`thinking` 取族别 off 形（单源 `think-off.mjs`）、`reasoningEffort` 取 `reasoningEffortEnum`；发送前核按模型核对，越界即钳或拒。这与退役的 `providers[].maxTokens`（逐档逐字取用、无任何交叉核对）是同一把尺子下的两种待遇：**按模型核过的留下，没核过的退役**。

写入面：CLI `/think`（`on|off|effort <level>|temp <value>`）；VSC 面板推理档经 `agent/setup.mjs` 落 `agent.modelParams`。桌面端无模型语义控件（其源码 `reasoning` ∥ `thinking` 零命中）。

## 6. 端侧适配

- CLI：TUI 设置、模型选择和命令。
- VSC：设置面板、宿主监视和旧宿主配置迁移。
- Desktop：复用 core 装载与渲染界面。
- 任一端都不能因为宿主差异改变共享配置的键语义。
- 读到旧字面 `minimal` 的各端在各自读取口归一为 `tiny`（值域与时机见 §5.4）。以下五处现行各自定义模式字面、不 import 核，故各面就地实现同一句映射，语义以 §5.4 为源、互不 import：`thincoder-desktop/renderer/events-flags.mjs` · `thincoder-render-core/composer/controls.mjs` · `thincoder-server/public/views-me-chat-composer.mjs` · `thincoder-server/src/agent/member-routes.mjs` · `thincoder-server/deploy/sandbox/member-shell/core-run-util.mjs`。
- 另两面走核归一、不另写映射：`thincoder-desktop/src/main/session-flags.mjs` 读槽 mode 走 `@thincoder/core/config.mjs` 的 `resolveSessionWorkMode`，其本地 `MODES` 数组只作写入校验；`thincoder-vscode/src/extension/panel-session-write.mjs` 在槽写回前以 `@thincoder/core/config-migrate.mjs` 的 `normalizeWorkMode` 归一 `extra.mode ?? existing.mode`，旧槽的 `minimal` 因此不会被原样写回。
- 新会话默认档的选项表直接列出三个新值、不列 `minimal`：
  - `thincoder-desktop/renderer/views/settings-agent.mjs` 的 `modeOptions`
  - `thincoder-vscode/webview/settings-agent.js` 的 `agentCardHtml`
  - `thincoder-vscode/webview/index.html` 的 `#mode-select`
- VSC 那一面的输入已由核归一：`thincoder-vscode/src/extension/settings.mjs` 的 `loadAgentSettings` 以 `mode: resolveWorkMode(a)` 产出该值，`agentSettings` 把它下发为 `defaultMode`，所以 `minimal` 到不了这三张选项表。一面若可能收到旧字面，按上一条在读取口归一，不在选项表里留旧值。
- 档位选项的标签由值派生（`settings.agent.mode${Mode}` 一形），故 i18n 键随值改：`toolbar.modeMinimal` → `toolbar.modeTiny`、`settings.agent.modeMinimal` → `settings.agent.modeTiny`、`slash.desc.minimal` → `slash.desc.tiny`。推理强度的 `reasoning.minimal` 是另一个值域，键名与同面的英文值 `Minimal` 都不动。
- 英文值随档名走：`settings.agent.modeTiny` 显示 `Tiny`，`slash.desc.tiny` 是 `toggle tiny ↔ normal work mode`；非词表的内联说明同改，共两处：`thincoder-cli/src/tui/slash-commands.mjs` 的 `/tiny` 行，以及 `thincoder-cli/src/tui/cmd-config.mjs` 的档位选项文案 `tiny — compact prompts with on-demand knowledge`（同项的 `action` 也是值域取值）。
- 源码注释里陈述值域的写法同改（`thincoder-core/config-defaults.mjs` 的一行、`thincoder-render-core/composer/controls.mjs` 的一行、`thincoder-cli/src/tui/cmd-eng.mjs` 的文件头注）：注释不改也跑得过测试，改后它教的是旧名。
- 档位按钮缩写 `toolbar.modeTiny` 的值是 `TINY`（2026-11-28 用户裁决改 `MIN` → `TINY`：档名 `minimal` → `tiny` 后缩写随档名，不再保留旧名的 `MIN`）。它与 `NORMAL` ∥ `ENG` 同排。
- 中文值不动（`极简`）。

## 7. 关键决策

| # | 决策 | 理由 |
|---|---|---|
| D-CF1 | core 统一默认值与装载 | 防止各端配置含义漂移 |
| D-CF2 | 读取归一不写回 | 保留用户原文与跨机器可移植性 |
| D-CF3 | 原子写检测并发 | 防止多实例覆盖彼此修改 |
| D-CF4 | 环境变量只作显式值引用 | 避免隐式全局配置与凭据回退 |
| D-CF5 | 团队登录独立写面 | 凭据不进入通用配置工具 |
| D-CF6 | 配置界面与工具共用语义 | 不让手动入口和 agent 入口产生两种结果 |

## 8. 验证

验证覆盖装载、缺省、迁移幂等、原子写冲突、路径展开、环境引用失败、派生视图和端侧共享语义。敏感值验证同时检查输出与磁盘原文。
