# Changelog（@thincoder/core）

All notable changes to the core package are documented here.
Format: Keep a Changelog · 中文 · 号在发布时定（CalVer——见 `docs/RELEASE.md` §4）。

## [Unreleased]

### Added

- **task 只读查询**：`action:"list"` 返回带当前 1 起编号的清单，`action:"get"` 按编号或标题子串取单项；查询不改状态、不刷新面板、不注入提醒。

### Changed

- **task 收尾不再强制续跑**：删除未闭清单的轮末 sweep 提醒与额外模型轮；全员 `done` 自动清表保留，确未完成的项按实际状态保留。
- **task 更新去轻推**：更新与清表不再附 context nudge；goal 自身的方向提醒不变。
- **图谱注记降噪与消歧**：glob 的命中集内部出度改标 `→hits N`，不再据此判定全仓孤立；grep 冷仓提示删除非法 `maxColdFiles` 参数；glob/grep/ls 的测试注记只承诺直接导入关系；`ls byDirectory` 不再输出文件级关系区。
- **工具路由与簇计算边界收敛**：glob/grep/ls 的模型可见描述按内容定位、文件名发现、目录浏览和结构查询分工；glob 簇划分与内部边计数拆入无 I/O 的 `clusters.mjs`，输出口径不变。
- **Turn 0 图谱操作内同步复用**：候选预热与后续必读包按项目根共享当次同步 lease，多目标同根不重复扫描并统一关库；不同外部调用不复用完成结果，freshness check 不省略。
- **搜索后确定性补未读清单**：grep/glob/ls/code_search 的真实源码命中统一进入种子采集，取消仅前 40 行或最多两个路径的漏检；下一次模型执行前直接复用 `getMissingReadingPack` 注入精确未读路径，不增加规划模型调用，不设硬写门。
- **整档阅读判据修正**：只有未传 `offset` / `limit` 的默认整档 `read` 或此前完整阅读才解除提醒；源码与文档的显式窗口读取不再误记为 full-read。
- **搜索被动上下文覆盖补齐**：grep 的全部命中文件都带直接权威/配对文档与直接导入测试及仓内相对路径，完整展开仍限前三个锚点；glob 的 13–100 档保留直接契约、配对文档与直接测试，仅 >100 档过滤共享契约。

### Removed

- **task 精简为标题与状态**：删除 `targets` / `evidence` / `verify` / `result` 字段及顶层 `result`；实测读数留在工具输出、交付与验证声明中。

## [0.11.5] — 2026-11-28

### Fixed

- **越窗守卫被短路**：`runCompactionCheck` 收缩检查的两个 `return` 把 `enforceContextFit` 挡在 `try` 外，溢出守卫永远到不了——历史压不下去、发送前净判直接拒发。现改为布尔移出 `try`、守卫在 `catch` 闭合后与 `return` 前执行（仍不被压缩失败吞掉）。

## [0.11.4] — 2026-11-28

### Added

- **任务清单生命周期**：连续 5 轮工具未更新 `task` 时经 B 段发一次性轻推；收尾前对未闭项至多推回 1 次；全员 `done` 自动清表。
- **规划步核实评审结论**：`advisor` 触发按 `design` / `code` 分型，要求先核对源码与实跑读数，严禁照单全收。

### Changed

- **开局规划不设条件**：任意非空用户输入在首轮前先做开局规划，不再按任务复杂度或短确认筛选。

### Fixed

- **规划步失败退避**：失败后跳过紧随其后的一轮，不再每轮重打；默认值改为从 `DEFAULTS` 单源派生。
- **SSH 凭据被拒有界重试**：最多 3 次并沿用上次用户名，失败分类补齐 `Access denied` 等。
- **槽恢复点入参**：`resolveSessionWorkMode` 去掉已废弃的 config 入参。

## [0.11.3] — 2026-11-23

### Added

- **批档 §2 增设「目的与代价链」块**：任务书先讲为什么做、不做会亏什么、为什么不选更便宜的做法，再讲改什么。

### Changed

- **结尾报告改两表**：交付表退役，需求点达成状态并入「本批进展」的状态列；会话总账不变。
- **提示词归属四问 → 五问**：新增「产品特定指令」一问；本仓路径、流程档名单与发布档写法退出提示词，改住项目层与纪律面。
- **`spawn-gates` 只拦 `PROJECT-MANIFEST.json`**：谓词改名 `rejectParentOwnedPaths`，`CHANGELOG.md` 不再被当作父侧流程档。
- **`TESTING.md` §11.17 删案**：不再要求提示词点名集成索引的仓内路径。

### Fixed

- **思考模式回声键 400**：assistant 历史轮缺 `reasoning_content` 键即被上游拒；现在写面落键（有原文写原文，无原文写空串）、请求面补空串，不再退轮。
- **空 assistant 退场判据**：原本挂在「这条消息是否被改动」上，关思考打开旧会话时旧空轮仍会上街；现在按消息本身判定。

## [0.11.2] — 2026-11-16

### Added

- **设计评审射程天花板**：`§4`／`§5`／`§6` 永在判域之外——它们写在本轮 pass 之后，空着不是发现；可判面 = `§1–§3` 与评审范围文档。**读不受限**：挡的是「对段的发现」，不是读代码。
- **设计评审判据不随轮次衰减**：第 N 轮可判的发现范围与第 1 轮相同；上一轮输出改由 `buildPriorReviewBlock` 作背景传入，不是本轮的验证清单。
- **收口门「被取代」边**：对象已消失、永不会实施且能指名后继的批档走 `supersede` 冻结，不靠补写四段内容去过 `close`。
- **收口门改动面按批归属**：写时归属为主判据、提交 diff 按认领收窄；已收口批的区间上界取它自己的收口提交，取不到则不认领。
- **写前文档机检门**：`.md` 每一笔写盘前判本笔触碰的段落，区外存量一条不出。
- **行号坐标成为交付门第三判据**。
- **`index.docCheckExcludePaths`**：项目可声明文档检查的排除目录。
- **`index.publicRepos` 出边机检**：跨仓引用未声明即拒、成环即拒。
- **工具参数零默认值**：缺了就拒，不替调用方拿主意。
- **`commit` 携未跟踪 path 逐条预检**：调 git 前点名，不为一个 path 回滚整批。
- **`edit` 行号形态空 `new_string` 按删除生效**。
- **任务书按角色分**：eng-coder 读批档 §2、eng-designer 读整档；任务书正文进 spawn 系统固块。
- **批档 §3 只承载本轮结论表**：轮次块由结算自写，评审回执全文不再进档。
- **单池共享浏览器**。
- **knowledge 检索**：分词剥首尾标点，停用词过滤；tiny 档常驻查询指引。
- **tiny 档有效窗口覆盖 256K**。

### Changed

- **收口门越线支改判 800**（收口线），与设计时线 500 各归各判者。
- **收口门判域 = 本批变更区**：区内照判三件，区外一个字都不出。
- **窗口预算单向派生**，压缩线封顶 262144，基线重定并补处置链。
- **工作模式 `minimal` → `tiny`** 全链改名；工具描述一句话化并按档装配。
- **引用三形按作用域分工**：正文 / 工具参数 / 证据各一形；编号作用域 = 发它的那份档，跨档带档名。
- **段落写作标准改挂 `doc_check`**：停用字数自量。
- **「一把尺子」**：同一读数的不同取法不可互比，射程放开到任何读数。

### Fixed

- **设计评审第 2 轮起被判据降级为收敛轮**——只验上一轮点名项、不再读全文；`§5 实施记录为空` 这类发现正是从这条路径出来的。
- **推回预算不再被每轮工具批清零**：未评审的收尾必带一句声明。
- **段判据认中文项目符号**：合法列表文档不再被写门挡住。
- **`batch edit` 触达账接上改动区**；`standards` 键根解析修复。
- **设计收尾不判红**；设计轮提醒有上限；`timer` 行去字形。

### Removed

- **退役措辞族清场**。
- **fragment 档退役**。

## [0.11.1] — 2026-11-04

### Added

- **`ssh` 文件传输**：工具新增 `put` / `get` 两动作（单文件、二进制安全）——执行体 = 系统 `scp`，缺省 `-O`（经典协议，网络设备普遍只实现这一支），`protocol:"sftp"` 可覆盖；硬超时杀树；`get` 半截档按「字节数或 mtime 变过」才删，未被动过的旧档不删。
- **写门射程扩到十三把**：`ssh` 入入口集，但**只 `get` 要号**（`put` 写远端，本门不判）；`touchedPaths` 钩子回绝对形，`~` 落点不再被判成「项目内虚构路径」。
- **项目标准档声明口 `docRoot.standards`**：评审的「方法论符合度」维度不再是空跑。
- **`path-resolve.mjs`** ∥ **`tools/process-doc-mark.mjs`** ∥ **`thincoder-core/prompts/persona-tester.md`**（tester 角色人格）。
- **SSE 首 chunk 与流中途分窗**：长 prefill 不再被 120s 静默超时误杀。
- **`x-opencode-session` 改为每会话一个**（值位模板 `${sessionId}`）。
- **`ledger/count` 跨项目读面**：界改用调用方 `cwd`。

### Changed

- **派单动作表 = 四列**（动作 / 落点 / 期望 / **原因**）——原因格写依据（设计判据 / 实测 / 裁定），不是「不改会怎样」；写门教学块射程行同步补 `ssh` 并写明两半。
- **台账契约五面收到同一句上**：回执分流 ∥ 待核销拒文 ∥ 逐边枚举 ∥ §5 门判据 ∥ 六态迁移表。
- **一本批档一并发**；打回即重置 §3 状态行。
- **提示词面**：单测档住哪 ∥ 先例必须在盘 ∥ 无一越档。

### Fixed

- **doc-check 围栏闭合判定加长度**：嵌套围栏不再把代码行并成段落落。
- **`ssh` 有状态剥离 ＋ 帽窗**：保头保尾、中段可取回。
- **`ledger` evidence 读数**从「尺寸超标」改成「太长、读不下去」。

### Removed

- **轻通道退役**：`agent/light-round.mjs` ∥ `agent/live-batch.mjs` ∥ `agent/unbooked-pen.mjs` ∥ `scripts/api-contract.mjs` 及其文档三档。

## [0.10.13] — 2026-10-26

### Added

- **`client-identity.mjs`：模型请求带产品身份头**——新增 `setClientIdentity({ surface, version })` ∥ `clientIdentity()` ∥ `userAgent()` ∥ `withUserAgent(headers)`；字形 `ThinCoder/<surface>/<version>`，surface 小写枚举 `cli` ∥ `vscode` ∥ `desktop` ∥ `server`（内部缺省 `core`）。
- **不可被渠道配置覆盖**：`withUserAgent` 先删任何大小写变体的 `user-agent` 键再写本产品值——fetch `Headers` 对变体是合并语义，只靠后写会得双值。
- **七处消费点全部装配**：provider/{core,anthropic,google,responses,list-models} · `generate-title.mjs` · `embedding.mjs`。
- **缺省哨兵** `ThinCoder/core/0.0.0`：任何真实端版本都不等于 `0.0.0`，四端进程内出现即声明漏接。

### Note

- **核须先于端发版**：四端都载本件，旧核 + 新端 = 启动即 `ERR_MODULE_NOT_FOUND`。

## [0.10.12] — 2026-10-26

### Changed

- **台账在无根目录从「静默空集」改为「抛明」**：项目根推导不出来时，`query` / `count` / `add` / `update` / `close` 一律抛错并说明「自哪个路径、向上找到哪里为止」，不再返回空集。空集与「记到别的项目」在回执上分不开，静默空集等于让人以为没有台账。
- **多根工作区下建批档：报明项目并给路径，不再落锚目录**：工作目录本身没有项目、直接子目录里有项目（1 个同判、多个同判），此时建批档会列全下辖项目并给显式路径指引；目标属于某个项目时照常落该项目的声明基底。
- **项目根解析：多根工作区一律「≥1 同判」**：取消此前「恰一个子项目」与「多个」的区别——工作目录下直接子目录带项目清单，不论 1 个还是多个，都是多根工作区，逻辑一致。

## [0.10.11] — 2026-10-25

### Added

- **`providers[].modelContext`（按模型的人工上下文声明，单位 K）**：键 = 模型 ID（末段归一等价——`qwen/ZHIPU/GLM-5.3` ≡ `glm-5.3`），值 = 正整数 K（`128` = 128K）。
- **模型上下文五级解析链**：`modelContext` > 旧键 `providers[].context` > 渠道 `/models` 自报（`context_window` / `context_length` / `max_model_len`，取第一个合法值）> `MODEL_SPECS` 静态表 > 默认 128K；列表自报值是 token（直接采用），人工声明是 K（核内唯一乘点 ×1024）。
- **核导出 `providerSpecResolution(provider)` / `formatContextK(tokens)`**：来源五值（`modelContext` / `provider-override` / `list` / `spec` / `default`）与三端同一展示格式器。

### Changed

- **旧键 `providers[].context` 退役为只读过渡层（A7 兼容）**：仍可读（L2，K 单位，仅未被 `modelContext` 点名的模型），但不再写入新配置——K 单位旧编辑命令退役，三端写面改用 `modelContext`（三端同批，随各端包发布）；实际用到 L2 时告警一次并给出迁移形 `modelContext: { "<模型>": <K> }`（单位同为 K）。
- **`requestBudget().windowSource` 扩为五值**：读 `providerSpecResolution().source`（原二值 `provider-override` / `spec`），五个枚举值原样入 `Request budget:` 行（不并类）。
- **模型名匹配改「末段唯一」**：按 `/` 拆分后只取最后一段查表，不再先扫完整名——`glm-5.3/zzz` 由误命中 `glm-5.3`（1M 上下文）改为未命中（`DEFAULT_SPEC` + 告警）；`kimi/kimi-k3` 表行退役（末段 `kimi-k3` 已有同值行，含 `/` 的键不可达）。

## [0.10.10] — 2026-10-22

### Added

- **子代理 `manifest` 只读面**：同名工具、`action` 枚举只剩 `read`（schema 级不可达 + execute 入口再拒一次），挂全部 depth>0 角色段；写面仍归主 agent——`init` / `write` 不在其装配，只读位也不落在全量变体上，审批门不被绕过。`readAction` 增 `canInit`：子代理侧缺档 / 无项目两态的引导行不再指向它调不到的 `init`。
- **`thincoder-core/prompts/common.md` 新增「动手前先查文档」一节**：代码只记形状，理由与后果住在文档里；一次会话只完成大任务的一步、上下文只是项目已知内容的一小部分，不先查就是拿局部当整体。

### Changed

- **提示词面 16 档重写（一条规则一行）**：`>300` 字符行 290 → **0**（最长 1,486 → 300，为未改动原行）；整句加粗 / 回查指代 / 出处括注 / 写死配置值 / 本仓路径 / 中文评审面六类残留清零。判据 = 「换个仓还成立吗」——规则只写行为，不写归属、不写配置值、不写本仓路径（配置值改教模型用 `settings` 读，路径改教用 `manifest` 取 `docRoot`）。
- **`tool-docs` 计数随动**：53 → 54 档（枚举工具 52 → 53）。

## [0.10.9] — 2026-10-19

### Removed

- **`design-slots` 的 `reveal` 开关与掩蔽（token-visibility-simplify 批 2026-10-17）**：清点面改**直读**——逐槽行恒携 `designToken`（过期照列、`status` 自标态；记录畸形 ⇒ `—`）；删净 `reveal` 开关 / 掩蔽 / 一次一槽限制（用户裁定「没必要把 token 藏起来，agent 要就告诉他」）；签发链（mint / settle / TTL / persist）零改。

## [0.10.8] — 2026-10-16

> 0.10.7 → 0.10.8（月内 +1——发布时定号）

### Added

- **MCP 探活具名读数（#1431——2026-10-14 走查轮）**：`probeMcpServer` 返回值增 `tools`（工具名数组——原 `mcpTools` 到手即弃，控制台探活只见计数）；服务端页面随正（具名读数形，缺名回落计数形——零回归）。
- **注入开关（#1420——injection-switches 批 2026-10-14）**：`agent.injectDocs` ∥ `agent.injectMemories` 两枚全局开关（DEFAULTS `true`；判据 `!== false`）；关 = 阻断三块自动注入（项目指令文件块 ∥ 文档检索块 ∥ 记忆检索块——检索调用不执行），不删数据；`settings` 工具 + CLI `/config` 热应用（写后下一次组装生效）；VSC/桌面设置界面各落两开关。
- **SSH 会话工具（#1436——ssh-session 批 2026-10-14）**：`ssh` 工具（`connect`/`send`/`read`/`secret_input`/`close`/`list`——多往返会话、状态保持、设备提示符与分页驱动）；密钥 / agent 优先，需要密码走凭据弹窗（**值零入上下文**——`onSecretInput` 注入缝 + askpass 链）；**零第三方依赖**（系统 openssh + `ssh -tt` 远端 PTY + `SSH_ASKPASS`）；三端（CLI / VSC / 桌面）界面在位。
- **`design-slots` 回收读口（#1384——design-token-recovery 批 2026-10-14）**：`designId` 过滤单槽（trim 精确匹配；未知 ⇒ 拒 + 列在场 id）∥ `reveal:true` 揭值（必携 `designId`；只揭活槽——过期/畸形槽掩蔽注因；`null` 视同缺省——零揭值不 fail-open）；`log.mjs` `SECRET_FORM` 增 token 值形（`uuid:epoch`）。
- **产品内建 `doc_check` 工具（#1586——builtin-doc-check 批 2026-10-16）**：文档纪律机检内建为产品工具（只读 · 报告态 · **非门禁**）——起步两条判据：锚（档 token ± `§N` ⇒ 档缺 ∥ 节缺；行号不作节指）∥ 行宽（>300 字符；四类谓词 + 区带豁免）；声明面 = `PROJECT-MANIFEST.json` `checkConfig`（零硬编码路径）；项目自建脚本退出判据链。
- **台账工具项目根读写同一推导（#1588——ledger-root-derivation 批 2026-10-16）**：`resolveLedgerRoot` 判据单源（自目标路径沿祖先链取最近「已注册」= 带档 ∨ 自身路径键控库在盘；工作区态不立为根）；族发现取祖先支；无根契约 = 读面空账 ∥ 写面抛（零落盘）；写面「抛错列候选」退场。

## [0.10.7] — 2026-10-14

> 0.10.6 → 0.10.7（月内 +1——发布时定号）

### Added

- **批次档不入文档索引（#1366）**：`docs/batches/**` 无条件默认排除（用户 19:03「不管 manifest 里配置没配置排除路径，都把批次档目录排除掉」）；读面准入过滤同拍。
- **索引范围声明化（#1367）**：只索引 manifest 声明目录 ∪ 一级子目录（用户 19:25「只索引 manifest 指定的目录……还要考虑一级子目录下的 manifest」）；结构门替换开放式排除；manifest 写 ⇒ 范围缓存失效。

## [0.10.6] — 2026-10-13

> 0.10.5 → 0.10.6（月内 +1——发布时定号；P0 热修）

### Fixed

- **核包 `files` 白名单补 `browser/`**（P0——0.10.5 装机缺该目录 ⇒ CLI 装后启动崩（`ERR_MODULE_NOT_FOUND`）：`tools/browser.mjs` ∥ `permission.mjs` 引 `../browser/*` 而白名单未列；台账 #1362）。发布守则教训：白名单须覆盖运行时引用闭包——发布预检现只对根 `.mjs` ∥ `prompts/` ∥ `tool-docs/` 计数（引闭包断言待另轮补，已登记）。

## [0.10.5] — 2026-10-13

> 0.10.4 → 0.10.5（月内 +1——发布时定号）

### Added

- **浏览器工具输入域（#1045）**：`press` ∥ `hover` ∥ `wheel` ∥ `mouse` ∥ `drag` ∥ `touch` ∥ `insert` ∥ `clipboard` 八动作面（回执带来源标记）∥ 异步任务 + kill 缝 ∥ 动作预算与会话自愈。
- **`manifest` 工具（#1098）**：读 ∥ 初始化 ∥ 白名单点写（`docRoot`/`checkConfig`/`index` 子键；整对象写与表外键拒）；设计门辖区 = manifest 树（#1104）。
- **索引自维护（#1096）**：幽灵行 GC ∥ 压实 ∥ 备份轮换 + `memory maintain` action；记忆索引行预算面向面收正（#1107）。
- **disk-root 启动门（#1080/#1081）**：磁盘根启动拦截 ∥ 索引排除名。
- **团队核件（B1）**：`teamVerify` 登录校验缝（三端共用）；**团队台账核工具 `team_ledger`**（五 action——写三仅主会话 ∥ 子代理只读变体 ∥ 仓派生原文上送 ∥ 登录态门零 fetch）。
- **台账工具面深化**：证据语义（append 缺省 ∥ `replace` 旗）∥ 家族锚解析（`discoverFamily` anchor-local）。
- **提示词纪律线族**：每个配置项须有配置 UI（用户裁定）∥ 用户视角门（U1/U2 注册）∥ 平实写作 ∥ 禁以用户名义裁定 ∥ 工程判断 ∥ 任务书再派生（#969）∥ 上抛标记（#970）∥ 板-域-文件三层结构（#956）∥ 子代理报告四列表格 ∥ **上抛前先读档**（#1328——上抛须携已查证据行）。
- provider 配置一致性（核 + CLI 双舱）；gemini-3.8/3.7 flash 规格行（#1198）。

### Changed

- **provider 默认模型清退**（通道模型退役——五舱随动）。
- gemini 思考签名捕获/传递（#1205——工具环内保真）；代理分块/传输拆分；会话槽面。
- 普通模式批档作者缝 + 工作管理说课（#1111）。
- 测试术语统一（unit / integration——单元测试件为开发期工具，永不入任何闸）。

### Fixed

- 主会话异步交付两点（投递 ∥ 消费时点收正）。
- provider 探测随 per-provider 代理 ∥ loopback 恒直连（#1026）。
- 上下文预算 = 可用窗口推导（advisor ∥ agent 压实不再越界）。
- 陈旧注释 ∥ 字符串 ∥ 死导入清扫（#1131）。
- 台账状态行写后即时刷新（库变更 `fs.watch` 去抖 ⇒ 写后 ≤~0.5s 重扫）。

## [0.10.4] — 2026-10-05

> 0.10.3 → 0.10.4（月内 +1——发布时定号）

### Added

- **零落笔看门狗（#934）**：eng-coder ∥ eng-designer ∥ 评审面连续 50 轮零文本产出 ⇒ 自动上游提醒（阈值单源叶 `zero-write-watch.mjs`）。
- **工程模式状态档写通路（#941）**：`PROJECT-MANIFEST.json` ∥ `.thincoder/conventions.json` 合规写入面（`state` 第五值——「恰执行一次」语义；`src` 段仍拒）。
- **空目录清理通路（#943）**：`delete` 空目录臂（非空照拒 ∥ 嵌套空树自底向上——`delete` 描述面同拍）。
- **台账变体键首启提示（#935）**：盘符大小写变体旧库检测 + `migrate` 指引（不再静默分裂）。
- **工具面首用可发现性（#938）**：子代理派单六字段骨架进描述面 ∥ batch 头参 ∥ 占位域修正。
- **`ledger` 统一入口（#923）**：五工具合 1（action 分派；五旧名 = 弃壳零装配）。

### Changed

- **消化账务语义（#930）**：投递-结算两分 ∥ 重试上限 + 升级 ∥ 未结可见。
- **模型可见面三笔（#950）**：派单六字段骨架 ∥ 消化签收纪律线 ∥ 停摆轮引用清理。
- **bash 执行器身份（#922）**：运行时 shell 探针 + 注入执行器行（描述与真实执行器不再相左）。
- **advisor 主循环拆分（#951）**：时间线记录 ∥ 压缩协作外提（行为零变——结构面）。

### Fixed

- **消化账务取件窗（#939）**：多轮 run 首轮签收跨轮存活（假重投根治）。
- **设计令牌裁决闸（#940）**：评审回执无 `VERDICT: pass` 不签发（机械判 ∥ 回显径）。
- **评审串台面（#949）**：并发/排队评审按本评审实例定域 + 投递水印（不再借他场轮次）。
- **引文核验装饰剥离（#928）**：包裹引号 ∥ 行内注记并入捕获串不再误报失配（候选集 c1–c4；零模糊）。
- **评审 documents 域锚祖先链（#945）**：容器相对形在子仓锚下可解析（受理判据零放宽）。
- **批次档路径多落点歧义（#942）**：无仓前缀相对形不再静默嵌套 + 歧义显式拒。
- **docRoot 空值哨兵（#944）**：`null` = 本面无（不再被默认值补回）。
- **responses 适配面健壮性（#907）**：SSE error 帧双分支 ∥ 错误码映射 ∥ `max_output_tokens` 显式发送。
- **评审文档路径基面（#921）**：按候选项目根解析 + 诊断拒语 + 七处基面声明在位。

## [0.10.3] — 2026-10-04

> 0.10.2 → 0.10.3（月内 +1——发布时定号）

### Added

- **OpenCode Go 内置预设（#906）**：`opencode-go`（OpenAI 协议侧）∥ `opencode-go-anthropic`（Anthropic 协议侧）——开箱可选渠道（双协议混装建模）。
- **ACP 结构化子代理事件（#862/#843）**：`session_info_update` 携 `_meta["thincoder.dev/subagent"]`（role ∕ id ∕ 状态 ∕ 进度）——ACP 客户端可呈现子代理活动；判据单源叶 `subagent-event.mjs`。
- **manifest 未知键告警（#802）**：读档返回 `unknownKeys` + 恰一行可见告警（含键名；非拒——拼错 / 版本错位的声明键不再静默失效）。
- **台账只读路径**：只读数据库打开面（CLI `ledger list` ∥ ACP `ledger/*` 接口共用）。
- **崩溃防护两面（#865/#866）**：流响应体错误护（`stream-destroy.mjs` 四消费点）∥ win32 杀树同步化（退出阶段不漏杀）。

### Changed

- **模型切换解锁 · 核侧（#918）**：会话槽三键（provider ∕ model ∕ effort）**单写者**——回合关联落盘（`prefsSeedOnly`）不携三键（槽在场值赢 ∥ 缺播种）——忙期选定不再可能被旧快照覆写。
- **环边界中止前置（#793）**：回合环头 ∥ 环尾两检查点——中止态（用户 Stop）恒以 AbortError 收束，不再产出撞帽续跑询问（需求 F5「Stop 优先」兑现）。
- **多项目台账合计（#882）**：歧义根（容器根）下状态行台账段按族合计——多项目求和不显单一。

### Fixed

- **MCP 会话过期自愈（#850）**：HTTP 404 ⇒ 清会话 + 重新 initialize + 重试一次（单飞重建）；二次失败透传 + `sessionDead` 入存活判据。
- **杀树相位（#877）**：退出阶段 POSIX 组杀 + SIGKILL 兜底（忽略 SIGTERM 的子进程不再泄漏）。
- **SSE 重复帧守卫（#856）**：message 形状重复帧前缀补差 + tool_calls 覆盖（MiniMax v2 类端点二次追加不再叠加）。
- **直连断流 abort 通道（#878）**：fetch 直连路径 120s 看门狗恢复生效（含遗漏路径收口）。
- **图片字节预算（#853）**：历史图片累计驱逐（最老先出）+ 注入时同判 + 413 可操作化。
- **embedding 毒行隔离（#859）**：孤立代理项清洗 + 单毒行不阻后续批。
- **auto-think 守卫（#860）**：思考型模型分类调用——恒发守卫 + 失败一次可见（不再 100% 静默回退）。
- **子代理模型形态防线（#861）**：非法 `agent.subagentModel`——加载期清洗 + 运行期明确错误（不再裸崩）。
- **大工具回执汇总行（#796）**：批量编辑回执末行恒置 `edit batch: N/N entries — <路径清单>`——大回执（offload 截中段）也可读到结论。
- **TUI-OOM 余项（#863）**：/undo 快照双上界 ∥ console 采集 cap ∥ advisor 关闭轻量化。
- **台账幽灵根发现（#899）**：歧义根不再被空壳库遮蔽（族发现跳过 + 容器根合计恢复）。
- **设计令牌回显链（#884）**：截断回显容错 + 常量标记剥离 + 正则单源（工程模式签发可靠性）。

## [0.10.2] — 2026-10-03

> 0.10.1 → 0.10.2（月内 +1——发布时定号）

### Added

- **统一 provider 解析（#841 · 三端归一）**：核导出 `resolveProviderPlan`（回退链 = 槽渠道（持 key）→ `defaultModel` 渠道 → 首个持 key 渠道；模型面 = 槽模型 → `defaultModel`（同渠道）→ 渠道单值 → `null`；三态 = `ok` ∕ `fallback` ∕ `invalid` + `reason`）与 `resolveChannelModel`（单值转口面）。
- **`providerState` ∕ `providerStateReason` 两键**：`loadConfig()` 落（`provider` = 解析入选渠道）+ 槽面 key 门（`applySession`——槽无 key ⇒ 跳过且不写槽）。

### Changed

- **「无效」语义收窄**：仅「无 provider ∥ 无 key」为 `invalid`（不可运行 ⇒ 引导配置）；「可运行而无有效 `defaultModel`」为 `fallback`（**可运行 + 必明示**——不再当无效拦下）。

## [0.10.1] — 2026-10-03

> 0.9.5 → 0.10.1（月切换——十月首发，发布时定号）

### Added

- **公开仓读取（declared sources）**：可把外部公开仓声明为「公开源」——检索 ∕ 引用 ∕ 提示词面一体支持（多仓工作区的只读面）+ 四条提示面词句与机检。
- **会话锚解析（session-anchor）**：`projectRootView` 三态（ok ∕ ambiguous ∕ none）+ 歧义保护贯通台账 ∕ 批档 ∕ 写门——多清单工作区不再猜锚。
- **多仓操作机制（六提示面 · 中英）**：仓 = 一个 git 仓；一档一仓；子代理只写本仓；跨仓任务分仓记录；发现物报告路由。
- **工程纪律面**：轻通道三判据 + 一句边界（四面）∥ 命名纪律（禁生造词）∥ 单测 ∕ 集成锚定与「单测永不升集成」∥ 反膨胀判断 ∥ fix-in-place 与追认核销。
- **`pushRecord` 缝（#726）**：人工可读行的记录追加面。
- **settle 事件归一（#746）**：done 仅在消费时落——子代理块不再中途拼接。
- **heap 快照采集运行期开关**（默认关）；**桌面 digest 持久化（#719）**：traces 与归档子代理块跨重载 ∕ 重挂 ∕ 换会话存活。
- **桌面聊天面板（A+B）+ e2e 骨架** ∥ **turn-cap 续跑（F8 ∕ F9）+ slot-end 参数 + config 镜像** ∥ **空闲唤醒 p2 核**（opt-in 注入 + 中止适配——timer-wake #443 ∕ #444）∥ **子代理升级 canonical 重写 + subagent-base 单源层**（18 处去重——#442）。
- **R8 台账刷新（核面）** + config-watch 升级 + 热重载 + L2 明细行；channels 23（13 档）。
- **parity B1–B10 波 + 走查轮**：滚动退出 ∕ 挂起队列 ∕ 状态栏 ∕ 渲染性能 ∕ execute 修复 ∕ i18n ∕ 设置 ∕ 复制 ∕ 卡顿指示 ∕ 发送忙碌队列。
- **`PROJECT-MANIFEST.json` 接管声明面**：codePaths ∕ index ∕ advisor 三键入驻（旧 `conventions.json` 退役）；**eng 写门豁免 aux 路径**（test/tests/scripts、.thincoder/tmp）。

### Changed

- **测试面重整**：全仓旧套件退役（五包——runner 骨架保留，空 = 绿）；开发期测试件 36 档退役（-213 例）+ 锁型测试件 10 档退役（-87 例）；单测 = 批内件（随批档，可复跑）。
- **规则上收（R10）**：薄壳规则纯搬迁入核（字节一致探针）；VSC 壳重指向。
- **提示词面**：EN 面 parity 收正（#721）∥ `batch_segment` 过渡别名退役 ∥ 模式口径收正（文档系统模式无关）∥ 轻通道收口（#725——提醒点 + 跨会话承接）。

### Fixed

- **批档 CRLF 容忍 + CLI 粘贴生命周期（#732 ∕ #733）**；**VSC 粘贴临时件写时清扫（#735——有界临时目录）**。
- **会话台账可靠性核**：懒校验 + 写安全 + 空值 ∕ `—` 显示；**会话列表按磁盘槽扫描**（resume 门 + 18 例）。
- **manifest 写守卫**：不可信 base 拒写（G1–G11）；**台账工具参数守卫** + 写门 null ∕ empty `task_book`（AC-M2-15）。
- **项目相对守卫面 + 台账读守卫**（ledger-tools 拆分）；**`ledger_close` 追认核销路径**。
- **桌面残项**：恢复态播种 ∥ user-block md 深度 ∥ 事件拆分。

### Removed

- **`conventions.json` 退役**（`PROJECT-MANIFEST.json` 单源）；旧测试套件族（锁型 ∕ 开发期——见 Changed）。

## [0.9.5] — 2026-09-25

> 0.9.4 → 0.9.5（月内序号——发布时定号）

### Added

- **规格表覆盖扩面（新名专行）**：`qwen-flash` / `qwen-vl-max`（实测输出上限 32_768——服务端直报 `[1, 32768]`；前者思考默认可开、后者不支持）、
  `claude-fable-5.1`（1_000_000 / 128_000）、`gemini-3.1-pro`（1_048_576 / 65_536）、`stepfun/step-3.7-flash`（262_144）；
  kimi-code 平台三行（`kimi-for-coding` / `kimi-for-coding-highspeed` / `k3-256k`——含 effort 枚举与默认档）——掉兜底名不再退默认。
- **bench 受测 10 档规格行**：此前经泛前缀/兜底解析的受测模型补独立行 + 视觉声明分态登记。
- **跨实例意图认领层（P1）**：`peers/{sessionId}.json` 增 claims 意图域（TTL 30 分钟租约 · 进程死亡即失效）；写前命中他实例活认领 ⇒ 软提示（不阻写；与写后足迹登记分开存）。

### Changed

- **提示词面**：`question` 工具从子代理工具表排除（子代理无提问通道——可见但不可用，不再注入）；子代理**在途提问通道**（问询即上抛，不等收尾）与「矛盾要求 ⇒ 立即 ask、不得自行解套」自止边界落档（common + 各人格面）。
- **`glm-5.3-flash` 行 `maxOutput` 128_000 → 131_072**（校验级实测；本体 `glm-5.3` 128_000 冻结零改）。

### Removed

- **`cacheMode` 字段整体删除**：全仓零判据消费的死字段（假能力位——看着像能力声明、实际零行为）；表键 / 行注 / `DEFAULT_SPEC` / 注释提及字面清零。

### Fixed

- **deepseek 预设 `maxTokens` 393_216 → 384_000**（对齐规格行——消 K×1024 vs 十进制口径差；预置 ≤ 规格不变式 + 历史超限白名单锁定）。
- **edit 工具非数组 `edits` 入参** ⇒ 成形错误（原裸 `TypeError` 外泄；core 与 ACP 桥同收）。
- **台账库键跨端归一**（盘符大小写 ⇒ 同项目双库）+ `ledger-migrate` 迁移引擎（备份两道 → dry-run → confirm → 记存根审计；源库进回收不删）。
- **batch 工具相对路径基底统一**（create / append / 评审门 / spawn 门四调用点单源解析 + 防嵌套 fail-closed）。
- **会话 GC 加固**：无主会话清扫（无活属主 + cwd 不可达/空 + 7 天窗收口）· 多处指针/文句收正。

## [0.9.4] — 2026-09-22

> 0.9.3 → 0.9.4（月内序号——发布时定号）

### Added

- **MiMo V2.6 三款规格行**（`mimo-v2.6-pro` / `mimo-v2.6-flash` / `mimo-v2.6-pro-ultraspeed`——同日上架）：此前缺行落兜底（128K / 32K / 无视觉），现按真机实测登记——1M 上下文 · 131_072 输出 · 思考默认开（`thinking.type`）· 全模态 · 自动缓存。

### Changed

- **MiMo v2.5 两行存量对齐**（同日实测）：`maxOutput` 128_000 → 131_072 + 补自动缓存登记；族头注与 `assistantToolCallMessage` 文书句按 2026-09-22 复测改写（原「缺字段 → 400」句已不可复现——回显策略保持保守不变）。
- **MiMo 预设改指**：`mimo` / `mimoplan` 默认模型 → `mimo-v2.6-pro`（v2.5 官网标注即将下线；Token Plan 端点同平台推断）。

## [0.9.3] — 2026-09-22

> 0.9.2 → 0.9.3（月内序号——发布时定号）

### Added

- **派生会话索引库**（`node:sqlite` · 零新依赖）：`read_history` 超大会话不再整档拒（>50k 消息经索引可查）+ `path:"all"` 跨会话检索（行携 `session.file` 回查锚）+ `tool_calls` 携参数；索引从记录段增量建 · 可重建（丢/坏自愈）· 主存（会话文件）零改。
- **子代理「系统固块」**：机制性指令（审计五锚 + 批档行）改由 spawn 单点写入并拼进 system 面（前缀缓存契约——同 child 连跑 `systemPrompt` 逐字节相等）。
- **进程族单源**：`killProcessTree` 收口为 `tools/process-tree.mjs`（核 / VSC 本地副本全消除）。
- **退出即释放会话认领**：正常退出释放本进程认领（端标记保留作路标）——重启恢复不再依赖进程探测兜底。
- **认领释放扩面**：ACP `session/close` · 跨 cwd 释放 · 被占槽返回可区分信号（零写）。

### Changed

- **批档工具词面协议结构化**：`batch status` enum 化（散文走 `note`）+ `create` 补 `source` / `prev` 前缀归一 / 占位自动；append/status 占位残留机检（fail-closed）。
- **工程模式 `task` 工具机械停用**（追踪面 = 批档 + 台账；普通模式零改）。
- **设置面**：敏感键谓词导出 + 非敏感父对象 JSON 化渲染（`[object Object]` 瑕疙消除）。
- FTS 语言面外提 `fts-text.mjs`（`segmentCJK` / `buildFtsQuery` 单源 + re-export 面）。

### Fixed

- 会话索引自愈链（坏库 / 删库现场保留 + 重建）· 段轮转与等长改写的水位判别 · 源消失级联清行。

## [0.9.2] — 2026-09-21

> 0.9.1 → 0.9.2（月内序号——发布时定号）

### Added

- **PROJECT-MANIFEST 模型（按用点解析）**：项目发现五级梯（会话锚 → 带档祖先 → 一层子档 → 工作区……）+ owning-ancestor 归属 + 建档流；整档缺失不再静默（启动降级 + 明示提示）。
- **批档生命周期工具** `batch`（create / append / status / close——原 `batch_segment` 更名，别名保留）。
- **台账执行人列**（F-LX1）：executor 归属 + 判存活显示。
- **信号行两档标签**（digest / ask）+ ask 参数 + 起始行（F-UC8）。
- **会话认领释放**（F-CR1/CR2）：释放 + 拒绝零写入。

### Changed

- **非阻塞启动**：异步会话 GC · 陈旧清扫 · traces 清理（启动不再被大扫除卡住）。
- **工程模式排除 `plan` 角色**（FR31——装配 / 命令 / 残留三面一致）。
- **包面**：README 补建（static 工具口径收正）+ LICENSE + npm 元数据；`files` 白名单不变。

### Fixed

- 批别名残留（测试断言 / 提示词文档引用 / 错误串）· VSC 子代理块标题行与 CLI 对齐（标题段补全）。

## [0.9.1] — 2026-09-21

> 核首发（2026-09 当月推导——registry 无号 ⇒ `0.<当月>.1`；首发即本段 ✗ 无更早历史——核内容此前散在两产品仓 ✗ 无独立版本号可考 ✗）。

### Added

- **核包首发 `@thincoder/core@0.9.1`**：两产品共享机制收敛后的单一权威源——agent 执行环 / 子代理调度（spawn-gate · async 池 · notify_parent）· advisor 评审 · provider 层（SSE 流式 · thinking 映射 · 重试）· 记忆三层 · 工具系统 · 会话存储 · MCP 客户端 · git 集成 · 台账。
- **提示词与工具文档随包分发**：`prompts/` 15 档 + `tool-docs/` 24 档（一致性断言 D 对象——与 CLI 装机目录 / vsix 三处逐字相等）。
- **发布门禁**：`prepublishOnly` = `npm test`（与 CLI/VSC 门禁对称——2026-09-21 首发 补上）。

### Changed

- 两产品 `dependencies` 同步收正 `^0.1.0 → ^0.9.1`（声明面与 registry 实发对齐——断言 A）。
