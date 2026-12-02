## [0.12.85] — 2026-12-03

### Added

- **Gemini 搜索接地**：`providers[].grounding` 开关与响应侧搜索结果元数据；本回合有搜索时显示读数行。

### Changed

- **task 面板原位更新**：交互与 headless 会话不再追加 `[task]` 进度/清表行，固定面板与状态计数继续刷新。
- **普通 reminder 不再镜像**：规划、task、守卫等模型控制提示留在模型侧；timer、提示槽降级、图像丢失、异常收尾、MCP 启动失败与 SSH 断线等需用户感知的提醒保留。
- **依赖核声明收正**：`^0.12.1`（随核本次发行）。
- **搜索类工具的图谱注记与 `read` 图谱头**：glob / ls / tree / grep / `read` 的注记口径随核本次发行；撤掉 `knowledge` 开关与末尾推荐段。

## [0.12.84] — 2026-11-28

### Changed

- **工作模式标签**：`MIN` → `TINY`，与 `NORMAL` / `ENG` 同排。

### Fixed

- **数字小键盘**：NumLock 开关两种状态下数字、运算符与 Enter 均按契约落键；SS3 跨分片不再丢键；KP_BEGIN 归 no-op。
- **`enter` 键名**：busy 入队、搜索退出、向导提交与回退接受 LF 送来的 `enter`，与 `return` 同形。
- **面板独占**：搜索面不与 picker / wizard / interruptPrompt 叠放，开户时收掉已开的搜索面。
- **注入框粘贴**：读剪贴板在途时按 Enter 不再用半截文本提交，重复 Ctrl+V 不并发第二次读。
- **继承核 0.11.4**：规划步退避与单源默认值、任务清单生命周期、SSH 凭据重试。

## [0.12.83] — 2026-11-23

### Changed

- **结尾报告改两表**：交付表退役，需求点达成状态入本批进展的状态列。

### Fixed

- **继承核 0.11.3 的修复**：思考模式回声键 400 与空 assistant 退场判据；依赖声明收到 `^0.11.3`。

## [0.12.82] — 2026-11-16

### Added

- **`timer` 标记改文字形**：`⏰N` → `timer N`。
- **ACP 桥删除回执说真话**；批量失败回执逐条成败。

### Changed

- **行数口径对齐单源**：撤掉包内 advisory 档与 700 中间线。
- **工作模式 `minimal` → `tiny`**；工具描述一句话化。
- **tiny 档有效窗口 256K**；窗口预算单向派生、压缩线封顶 262144。

### Fixed

- **跨实例取件判据分家**：挂起窗照常取件。

### Removed

- **包内自定义评审设置 `.thincoder/advisor.md`**。

## [0.12.81] — 2026-11-04

### Added

- **撞帽卡给出「本段 ＋ 累计」两个数**：删掉印错的 `(limit)`。

### Changed

- **升级核到 `0.11.1`**：承载「`ssh` 文件传输 `put` / `get`」「写门射程含 `ssh`（只 `get` 要号）」「派单动作表四列（加原因）」「SSE 首 chunk 与流中途分窗」「`x-opencode-session` 每会话一个」「台账契约五面同口径」。
- **`ledger/count` 的界改用调用方 `cwd`**：跨项目读面，不再按进程根。

## [0.12.80] — 2026-10-26

### Changed

- **升级核到 `0.10.13`**：承载「模型请求带产品身份头」。CLI 在 `src/command-table.mjs` 顶部声明自己的端与版本（每个命令都过的分发点——不是 `tui/startup.mjs`，那条会漏 headless ∥ ACP ∥ distill ∥ embedding 四条模型路径）。

## [0.12.79] — 2026-10-26

### Changed

- **升级核到 `0.10.12`**：承载「台账无根抛明（不再静默空集）」与「多根工作区下建批档报明项目」两项行为变化。

## [0.12.78] — 2026-10-25

### Changed

- **`modelContext` 撞键不再报错**：同一渠道里两条键按末段归一后相同（如 `qwen/glm-5.3` ∥ `zhipu/glm-5.3`）等于同一个模型的两种写法——读面取其中一条即用、不再告警也不再当作未声明；写面会把这几种写法一并改成新值，清除面一并删掉。
- **上下文窗口展示串统一由核出词**：声明 `1024`（= 1M）此前显示 `1024K`，现显示 `1M`；`128` 仍是 `128K`。三端（CLI / VSC / 桌面）同源，端侧不再自拼单位。
- **「设上下文窗口」命令改按模型、单位仍是 K**：旧的渠道级 `context`（K）编辑命令退役，新命令 `Set context window (K)…` 走「选渠道 → 选模型 → 输 K」，写 `providers[].modelContext`（键 = 模型 ID，值 = 正整数 K）。单位在输入 ∥ 存储 ∥ 提示 ∥ 回显四处一致，端侧不做任何 ×1024 换算（换算只在核一处）。
- **清除需确认**：清空输入不再直接删声明——有已声明值时先弹确认（默认 Cancel，带当前值），无值时回 `Nothing to clear`（不留假收据）。原因：Esc 与空回车同返空串，直接删会让「取消」变成破坏动作。
- **`/model` 渠道行改读已声明值**：渠道条目不携模型，`providerSpec().context` 在渠道粒度上只能落到兜底值；行面改读 `modelContext`（逐条 `模型: NK` / 单条 `NK` / 无声明 `Not declared`）。

## [0.12.77] — 2026-10-22

### Changed

- **随核 0.10.10**：提示词面 16 档重写（一条规则一行）+ 新增「动手前先查文档」一节；子代理获得 `manifest` 只读面。CLI 代码零改，行为面随核。

## [0.12.76] — 2026-10-19

### Added

- **网络工具接入 DeepSeek 后端**：`websearch` / `fetch` 自动复用 `providers[]` 中 `api.deepseek.com` 渠道的 key（零新增配置）——搜索得结构化结果（date ∥ authority ∥ rerank + 长摘要），抓取得 Markdown 正文；后端失败软着陆（401/402/403/404 熔断 ∥ 408/429/5xx 退避一次 ∥ 工具永不失败）；新增逃生口键 `websearch.backend` ∥ `fetch.backend`（∈ auto/local，缺省 auto；无该渠道的用户行为逐字不变）。

## [0.12.75] — 2026-10-16

> 0.12.74 → 0.12.75（连续号——发布时定号）

### Changed

- **核依赖升级**：`@thincoder/core` `^0.10.7` → `^0.10.8`（内建 `doc_check` ∥ 台账根读写同一推导随核生效）。
- **提示词面收正**：中文 = 设计文档 ∥ 英文 = 代码 口径落地；运行面去文档引用（P1/P3/P4）；联网查证指导入册；S1/S2 优化。
- **登录成拍模型候选面即时刷新**（三端同拍）。
- **文档纪律面**：行宽口径定形 ∥ 陈旧引用/取值清扫 ∥ C 族行数声明面退役 ∥ R2 层前缀引称落地 ∥ 指针纪律收正（禁行号引）。

## [0.12.74] — 2026-10-14

> 0.12.73 → 0.12.74（连续号——发布时定号）

### Changed

- **核依赖升级**：`@thincoder/core` `^0.10.6` → `^0.10.7`（文档索引范围声明化 ∥ 批次档默认排除随核生效）。

## [0.12.73] — 2026-10-13

> 0.12.72 → 0.12.73（连续号——发布时定号）

### Changed

- **核依赖升级**：`@thincoder/core` `^0.10.5` → `^0.10.6`（P0 热修随核生效）。

### Fixed

- **装后启动崩（P0）**：核包 `files` 白名单缺 `browser/` 致装后 `ERR_MODULE_NOT_FOUND`（经 `@thincoder/core@0.10.6` 修复；台账 #1362）。

## [0.12.72] — 2026-10-13

> 0.12.71 → 0.12.72（连续号——发布时定号）

### Added

- **团队命令族（B1）**：`team` 登录 ∥ 退出 ∥ 状态 + 补全与派生入口隐藏（随核 `teamVerify` 缝）。
- 四端定时器完备性（后台定时器四端同达）。

### Changed

- **核依赖升级**：`@thincoder/core` `^0.10.4` → `^0.10.5`（浏览器工具 ∥ 团队面 ∥ 台账族 ∥ 提示词纪律线随核生效）。
- provider 配置一致性（CLI 腿）∥ provider 默认模型清退 ∥ 索引自维护 ∥ disk-root 启动门。

### Fixed

- TUI `cmd-config` ∥ 选择器 ∥ 生命周期、smoke 脚本、文档影响面；
- 台账家族锚 ∥ 状态行即时刷新（随核）。

## [0.12.71] — 2026-10-05

> 0.12.70 → 0.12.71（连续号——发布时定号）

### Added

- **台账变体键首启提示（#935）**：盘符大小写变体旧库检测 + `migrate` 指引一行。

### Changed

- **核依赖升级**：`@thincoder/core` `^0.10.3` → `^0.10.4`（消化账务 ∥ 评审闸 ∥ 工程写闸等随核生效）。
- **消化账务（#930）**：未结可见 ∥ 重试升级（TUI 面随核同源）。
- **bash 执行器身份（#922）**：注入执行器行（TUI 提示随实跑 shell）。

## [0.12.70] — 2026-10-04

> 0.12.69 → 0.12.70（连续号——发布时定号）

### Added

- **ACP 面第二批（#870–#873）**：`resource_link`（Zed @ 文件引用——含三降级态）∥ `usage_update` {used,size} + `session/list` updatedAt ISO（超域钳位）∥ 会话身份归一（槽号串 ∥ delete→new 同键处置）∥ `set_config_option` 全量 `configOptions` 回执 + `SessionConfigOption.type` 判别键。
- **`thincoder ledger list --json`（#886）**：台账只读接口（多项目 ∥ 空集 ∥ 全程只读）；schemaVersion + evidence 默认省。
- **OpenCode Go 预设（#906）**：`/model` 与配置面开箱可选（双协议侧）。

### Changed

- **核依赖升级**：`@thincoder/core` `^0.10.2` → `^0.10.3`（MCP 自愈 ∥ 环边界中止前置 ∥ 回执汇总行等随核生效）。
- **会话选定写回默认模型（#883）**：会话内 `/model` 选定 ⇒ `defaultModel` 同拍写回（新会话自动采用；失败不反扑 ∥ 零静默）。**（2026-11-30 已被取代：换模型只改当前会话的模型，不写回 `defaultModel`；默认模型由 `/config` → 默认模型 显式设定。）**
- **设置面扇出修复（#842）**：设置改动即时生效面收正（免重启）。

### Fixed

- **ACP batch-2 跟进**：delete→new 处置 ∥ `updatedAt` 钳位（T1–T20 + 2 腿全绿）。
- **Home 启动整盘索引守卫（#867）**：home 检测双触发面 + 假旧引擎版本门（逐字错误 + exit 1）。
- **TUI-OOM 余项（#863）**：/undo 双上界 ∥ console 采集 cap ∥ advisor 轻量化。
- **台账幽灵根（#899）**：歧义根发现修复（空壳库不再遮蔽）。

## [0.12.69] — 2026-10-03

> 0.12.68 → 0.12.69（连续号——发布时定号）

### Changed

- **核依赖升级**：`@thincoder/core` `^0.10.1` → `^0.10.2`（统一 provider 解析随核生效）。
- **无效 provider 态分流（#841）**：TUI——`fallback`（可运行但未设默认模型）⇒ 不弹选择器 + 一行明示（`模型` 缺 ⇒ 词形仅渠道名）；真无效（无 provider ∕ 无 key）⇒ 选择器 + 引导提示行。headless——真无效 ⇒ 可读错误 + 明确退出码；`fallback` ⇒ stderr 一行 + **继续运行**（不退出）。

## [0.12.68] — 2026-10-03

> 0.12.67 → 0.12.68（连续号——发布时定号）

### Added

- **空闲唤醒**：挂起会话可被定时器唤醒——到点自动续跑（可见面 + 中止适配；timer-wake #443 ∕ #444）。
- **台账健康信号**：台账库异常 ⇒ TUI 警告行（空值以 `—` 占位）。
- **heap 快照采集运行期开关**（`diagnostics.heapSnapshot`——默认关）。
- **`PROJECT-MANIFEST.json` 声明面**：codePaths ∕ index ∕ advisor 三键入驻（`conventions.json` 退役）；工程写门豁免 aux 路径（test/tests/scripts、`.thincoder/tmp`）。

### Changed

- **核依赖升级**：`@thincoder/core` `^0.9.5` → `^0.10.1`（公开仓读取 ∥ 会话锚解析 ∥ 多仓机制 ∥ 纪律面随核生效）。
- **交互整批（parity B1–B10 + 走查轮）**：滚动退出 ∥ 挂起队列 ∥ 状态栏 ∥ 渲染性能 ∥ i18n ∥ 设置 ∥ 复制 ∥ 卡顿指示 ∥ 发送忙碌队列。
- **测试面重整**：旧套件族退役（runner 骨架保留——空 = 绿）；单测 = 批内件（随批档）。

### Fixed

- **tech-debt 轮 6 ∕ 8**：slash 直通 ∥ 模态门 ∥ sticky bit 重臂 ∥ 级联清除 ∥ aborted reason ∥ advisor 槽守卫 ∥ 台账写者 ∥ timer 支收敛。
- **批档 CRLF 容忍 + 粘贴生命周期**（#732 ∕ #733）。
- **会话台账读写守卫**（项目相对守卫面 + 读守卫）。

## [0.12.67] — 2026-09-25

> 0.12.66 → 0.12.67（连续号——发布时定号）

### Added

- **忙时排队扩面（多槽 + 合并消费 + 可见面）**：Enter 排队自单槽升为**队列**（上限 8 条）——排队期会话流尾显示**待发送块**（逐条原文，每条 ≤3 行、超限尾标）；状态栏 `enterHint` **四态分流**（已排队 N 条 / 普通 busy / 挂起内用户回合 / 挂起内系统轮——后两态分别「当前步骤结束后自动发送」/「本轮结束后优先发送」）；消费 = **步边界领取为主**（不打断在飞工具；`[sending queued message]` 回执），连续非 `/` 条目**合并为一条消息、一次回合**（每批 ≤8 条 ∧ ≤2000 字符；`/cmd` 逐条保序）；回合尾兜底与驱动级取批两条既有通道零改。
- **台账迁移 / 审计命令**：`thincoder ledger migrate --dry-run | --confirm`（跨端双库键归一合并——备份后导入、源库回收不删）+ `thincoder ledger audit`（库目录只读审计与处置建议）。

### Changed

- **核依赖升级**：`@thincoder/core` `^0.9.4` → `^0.9.5`（规格扩面 + 意图认领 + 台账键归一随核生效）。
- **会诊 effort 菜单**：`none` 双行消除（自有两 `none` 与枚举 `none` 叠加——列表构造单源化）。
- **advisor effort off 语义归一**：菜单选 off ⇒ 统一 `think_off` 形（不再直赋 `reasoningEffort: "none"`），回执准确。

### Fixed

- **edit 工具入参守卫**（ACP 桥同收）：非数组 `edits` ⇒ 成形错误，不再裸 `TypeError`。
- **子代理工具表** `question` 排除（CLI 提示词注入面同步）。
- 多处 TUI 文句 / 指针收正（挂起面 / 子代理面板 / 工具显示 / 台账面板）。

## [0.12.66] — 2026-09-22

> 0.12.65 → 0.12.66（连续号——发布时定号）

### Changed

- **核依赖升级**：`@thincoder/core` `^0.9.3` → `^0.9.4`（MiMo V2.6 规格行 + 预设改指随核生效）。

## [0.12.65] — 2026-09-22

> 0.12.64 → 0.12.65（连续号——发布时定号）

### Added

- **`session index` 命令**（`--status` 读数 / `--rebuild` 全量重扫）+ 启动后懒建索引；`read_history` 走索引——超大会话可答 + `path:"all"` 跨会话检索。
- **忙时排队提交**：主会话忙时 Enter 不再被吞——入单槽 + `[sending queued message]` 回执 + 回合边界送达；**挂起会话内**同样受理；Ctrl+I 保持打断式通道。
- **退出即释放会话认领**：Ctrl+C / 正常退出释放本进程认领——重启恢复直达原槽。
- **`session gc` 进度 / 预估行**（显式面长跑可见）。

### Changed

- **MCP 表单脱敏**：headers/env 值位改 `••••（masked）`（键名保留）——与设置工具同谓词单源。
- **槽绑定优先写**：`/eng` · `/advisor` 写面改 `agent._slot ?? activeSlot(cwd)`（不写他槽）。
- **i18n 单源**：auto-turn 上限行改读核键（`digest.capAuto` / `digest.capStop`）。
- **`git diff` / `log` 传 path 未命中 ⇒ 加注**（不再显示成假洁净）。
- **结构收正（内部）**：`key-handler` 拆五族档（498 → 124 + 5 档）· `index.mjs` 拆四新档（`startTUI` 417 → 149）· README 折行。

### Fixed

- **TUI 退出钩子 TypeError**（`ledgerSurface.dispose` 打在 Promise 上）——每次退出抛错，已修（`node test-startup.mjs` 转绿）。
- 表单 `[object Object]` 渲染瑕疙 · plan 未知 action 报错串断言补全 · 压缩第三去向用例补全。

## [0.12.64] — 2026-09-21

> 0.12.63 → 0.12.64（连续号——发布时定号）

### Added

- **PROJECT-MANIFEST 模型（按用点解析）**：owning-ancestor 归属 + 五级梯发现；整档缺失非致命（启动降级 + 建档流提示）。
- **批档生命周期工具** `batch`（create / append / status / close）· **台账执行人列**（F-LX1）· **信号行两档标签**（digest/ask）+ 起始行 · **会话认领释放**（F-CR1/CR2，拒绝零写入）。
- **启动非阻塞**：会话 GC 异步化 + 陈旧清扫 + traces 清理；**启动加载行**（包裹父进程 + TUI 首帧，含修复轮收正）。

### Changed

- **工程模式排除 `plan` 角色**（FR31）。

### Fixed

- 批别名残留（断言 / 提示词文档引用 / 错误串）· VSC 子代理块标题对齐（CLI 标题段补全）· README 依赖声明口径收正（零三方运行时依赖）。

## [0.12.63] — 2026-09-21

> 0.12.62 → 0.12.63（连续号——发布时定号；本版随核首发联动）

### Fixed

- **发布依赖收正**：`@thincoder/core` `^0.1.0` → `^0.9.1`（核首发 `@thincoder/core@0.9.1` 同日落地——声明面与 registry 实发对齐；0.12.62 及以前发布形态为合并前自带拷贝、无核依赖）。
- **smoke 探针 import 修复**：`isBailianHost` 实居 `config.mjs`——原从 `provider/normalize.mjs` 静默容错导入（`catch(() => ({}))`）恒 undefined ⇒ smoke 恒 skip（假绿）✗ 修正后真跑三连测（OFF 无思考 / XHIGH / DEFAULT 有思考——dashscope 百炼 qwen 实测过 ✓）。

## [0.12.62] — 2026-09-13

> 0.12.61 → 0.12.62（§4.3 连续号——发布时定号）

### Added

- **文档锚一致性机检 V5（DOC-CODE-RECONCILE 批）**：`scripts/doc-anchors.mjs`（三类锚——用例号 / 本仓符号 / 路径——存在性判定 + 假阳类逐条排除 + 注记闭枚举 + 两态 `V5_GATE` / `--v5-gate` / `--v5-report`）· `scripts/doc-impact.mjs`（改动面反查：`--base` 必给、只读不阻断）· 常驻零值锁（`test:full` 内——再出现即红）· **清账 347 处 → 0**。
- **台账自持机检**：`check-ledger` L4 本仓可解析闸 + 指针 / D3 组计数 / 六态 / 触发 / 老化报告。
- **工程模式纪律进提示词**：跨仓派单与写域纪律 · 改动面反查（提示词两副本逐字一致）。

### Changed

- **文档体系各仓自持**：需求档 / 设计档 / 批次档 / 台账各仓记各仓（禁跨仓写需求与跨仓指针）；跨仓引用统一「名称（仓别）§N」规范形态。
- **台账归档制**：活文件只留未决四态，已决逐条移入 `docs/TODO-archive.md`。
- **在途批一并签入（8 批）**：TUI 内存取证与上界（session store / segments / 堆遥测）· 台账可见面 · 测试纪律提示词 · 子代理审批面与活动区对位。

### Removed

- **散文锚退役（PROSE-ANCHOR-RETIRE 批）**：退役断言「某句在场 / 缺席」类测试 71 例（保留结构机检面：引用可解析 / 组计数 / 六态取值 / 行宽 / slow 归册）。

### Fixed

- 文档↔实装漂移清账（逐档处置留痕，禁「只删不记」）· `check-ledger` 扫描域收窄（只扫本仓活档 + 归档档）· 台账 L4 误报修正 · 批次档 / 设计档宽度与计数纪律收正。

## [0.12.61] — 2026-09-11

> 0.12.60 → 0.12.61（§4.3 连续号——发布时定号）

### Added

- **集成集 + 发布门三环（TEST-LIFECYCLE 批）**：`test/integration/`（7 场景 22 用例：普通模式工具流 / 工程模式全链 / 子代理生命周期 / 会话恢复 / TUI 基本盘 / commit 验证关口 / 配置与 provider 选路）+ `test/run-integration.mjs`；`npm run release:check` = lint → test:full → test:integration（prepublishOnly 接线）——发布唯一门禁。
- **需求池机检 `scripts/check-ledger.mjs`**（FR18 收拢）：指针解析 / D3 组计数 / 六态 / 触发字段 / 老化报告 / 基线降报告；两仓台账收拢（活 30+9 · 归档档 40+11）。
- **provider.headers 全通路铺开**（Gitee #IKDWH7）· **`~` 家目录展开**（HOME-EXPANSION）· **websearch provider key**（工具面）。
- **DeepSeek V4.1-Flash 接入** + 模型清单 provider 化（去候选否决权）。
- **工程模式链路**：角色重定义（FR9 三分 + 内容权）/ 公共层扩容（thincoder-core/prompts/common.md 10 节·双端 18 档）/ 批次档段写入工具 / 可移植性 FR10–FR15（项目约定去硬编码：`conventions.mjs` + `project-context.mjs`）。
- **逃生与可观测面**：子代理 abort 来源标注 · 评审池丢弃（报告不达提醒 + 不签发 token）· consult/escalate 完全异步化 · `read_history` 跨会话检索（R19）。

### Changed

- **测试生命周期 v3**：三层来源（单元=开发期脚手架 / 集成-业务 / 集成-生产）+ 退役常态 + 削段合档（11 档退役 ~880 行 · 3 并 · 防回潮静态锚 T75/T76 收归）。
- **台账体系**：TODO 归档机制（活文件只留未决 + `docs/TODO-archive.md`）+ 归属修订「记录 + 状态推进 + 物理落笔 = 主 agent」+ 六态机检。
- **TUI**：选择面统一（picker/wizard/question）· 输入修复集 · 方向键（连续上溯/多行竖移）· Stop 钩子 · 跨段 turn 累计 · attention 状态。

### Fixed

- settings 工具 null 默认键类型校验 · ACP 通道修整（headless 裁剪 + relay 前缀剥离）· 评审注入路径硬编码（可移植性 A 家族）· advisor 上下文预算（CJK 加权）· 文档一致性检查扩面 + 宽度基线。

## [0.12.60] — 2026-09-08

> 0.12.59 → 0.12.60（§4.5 连续号——发布时定号）

### Changed

- **R17 会诊/飞刀完全异步化（docs/core/design/AGENT-LOOP.md——2026-09-06/07）**：consult_check 退役（digest 自动注入闭环）；escalate 入 other 池异步化（async:false 保留）；三族 pending 注入/驱动推广；T-R17a..r 全绿（CLI L2 1626/1626 + VS 1301/1301）
- **记账路径 join→resolve 双前缀修复（R-bug——2026-09-07——docs/core/design/AGENT-LOOP.md 尾修复注）**：record-results.mjs ×2 + agent.mjs ×1 `join(agent.cwd, p)` → `resolve(agent.cwd, p)`（绝对路径 p 双前缀——touchedFiles/记账错路径——修复前先验失败实拍——guards.test +12 断言）
- **R18 长测试输出先落盘纪律条款（docs/core/design/AGENT-LOOP.md——2026-09-06 快车道）**：`prompts/system` Rules 工具纪律区插逐字条款（"长输出命令先落盘"——全量/长测试（≥60s）先重定向日志再查——汇总读尾部/失败 grep——禁过滤管道直跑长命令——镜像锚逐字稿照抄 AGENT-LOOP §26.2——各端独立断言）+ 日志位置执行细则（OS 临时/~/.thincoder 类非工作区——查毕删除——防 git 工作区 untracked 污染——条款逐字不改）。锚测试 T-R18.1/T-R18.2（fail-when-unchanged）。双端各自落端（VS Code 侧并行照抄）。
- **R19 跨会话历史检索 + 检索族消歧（docs/core/design/SESSION.md——2026-09-06）**：`read_history` 加 `path` 参数（可选——缺省 = 本会话零行为变化）——path = 会话文件路径 → 跨会话单槽深查（同 filter 面 role/keyword/tool/since/until/limit/direction 应用 + limit clamp）；path = "cwd:xxx" → 发现面（列该 cwd 全部槽——每槽摘要行含槽号 + 完整文件路径 + title/消息数/updatedAt——不做死槽过滤——时间序）；行扫护栏 READ_HISTORY_SCAN_MAX = 200,000 行——超限返回定稿文案 `{"error":"session too large — refine keyword or since/until"}`（不再读全文）；read_history 描述尾段插族表总纲（D-R19b 逐字——checkpoint cat/versions 经核验保留——git 动作面含 versions）；recent_changes/memory/doc_search/code_search 描述补互指句。测试 T-R19.1..7（含 3b/3c/3d 错误/边界子行 + 描述锚）。压缩刀锋 fixture 随 schema 增重校准（session-compaction T3b 15500 → 17000——沿革注更新）。

- **legacy v1 扩展删除集（docs/core/design/SESSION.md——2026-09-06）**：`session gc` 冷 cwd 整前缀删除集补裸 `{hash}.json`（v1 死数据——§12.6 裁决代码同步）；三处同源单集合（dry-run 报告/confirm 警告/删除共用）；自动残留 GC 面零触碰。测试 T-V1a..d（含 v1 报告/删除/--all/活跃拒绝）。父侧 L2 1543/1543 全绿。

- **测试分层 Phase 3：存量清理 + 红线收窄（docs/core/design/TESTING.md D-T4/D-T5——2026-09-06——用户逐项批准删除清单）**：删除一次性迁移零残留锁 11 组 + 防回潮元测试 4 案 + 同锚多断 3 组（1492→1486，差额 -6 全对账）；"断言数不减"红线收窄为拆分轮专用（system Module Split Policy + 双 docs/core/requirements/METHODOLOGY.md 拆后两验注——清理轮改删除清单制）。测试 T-T5 收窄锚断言。**五杠杆批全链收口——总目标 AC-T4 ✓：链测试墙钟 ~4.5-5.5min → ~1.6min（降 ~70%）**。

- **测试分层 Phase 2：eng-coder 首次实现降 L0+（docs/core/design/TESTING.md D-T3——2026-09-06——supersede §18.7 D-TS1 首次实现全量 L1 口径）**：`engineering-sub` 验证粒度段修订——首次实现 = L0+（语法检查 + §18.12 定向相关测试，秒级），L1 收窄为显式升级档（兜底语义保留），修正轮 L0 与父侧 L2 不变；交付报告义务锚句（"not full-suite verified — the parent-side L2 run is the only full-suite point."——双端逐字镜像）。AGENT-LOOP §18.7 原位 supersede 注。测试 T-T4 锚断言（fail-when-unchanged + 旧句零残留）。实测快层 18.5s 全绿 1492 用例。

- **测试分层 Phase 1：slow 门防漏拦截 + 快层归册（docs/core/design/TESTING.md——2026-09-06——用户"测试已成包袱"五杠杆批之零冲突先行段）**：`test/slow-gate.mjs`（reporter 收集叶子用例耗时——未标 slow 超 800ms 拦截阈值即报错红，防快层腐化——env `THINCODER_SLOW_GATE_MS` 可覆盖）+ `test/run-fast.mjs`（npm test 新入口——spec 直通 + gate 判定非零退出 + `--test-concurrency=6`）；60 条重 IO 用例归册（只加 slow() 标记，零删除零本体改动）；机制自验 `test/slow-gate.test.mjs` 红/绿双证。**实测：快层 38.0s → 19.2-19.7s（≤20s 达标），test:full 1491/1491 全绿**。

- **拆分判据修辞防博弈加固（docs/core/requirements/METHODOLOGY.md 2026-09-06 变更条——快车道——用户实测模型引用"才 500 多行、没 2300 行大"拒绝拆分）**：文件档升同级判定表（>500 = 必须拆——硬限、无例外、无相对比较通道——原"兜底红线"定性退役）；函数档改定位 = 早期预警线、文件档 = 不可协商底线；新增"相对大小永远不是豁免"封堵句（中英镜像）+ 动机节封口句 + 反例档案新行（相对大小打折硬限实测反例）；**thincoder-cli/AGENTS.md / .thincoder/advisor.md 测试文件+生成代码豁免说辞全删（用户裁定"不允许豁免"——工作区根两文件同删）**——存量 26 个 >500 测试文件登记 TODO 拆分轮。测试 T-S1/S2/S3/S5 锚断言（prompts.test.mjs——含旧修辞零残留负向断言）。

- **question 工具使用抑制（docs/core/design/AGENT-LOOP.md——2026-09-06 快车道——用户实测过度提问/大段文字/一条多问）**：工具描述 Notes 补三条逐字锚（一次一问不塞子问题 / 问题文本要短、背景走正文回复 / 例行确认门走普通文本回复、question 仅留真实决策场景）；提示词三文件锚（engineering Questioning Style 两条 + system 确认门形式句 + discipline 工具表反模式扩展）；questionTool execute 机械上限（git.mjs 寄生段——question >100 字符 / options >4 条返回错误串、不弹卡不调 onQuestion——用户裁定值——guard 仅 `Array.isArray(options) && length > 4` 触发、非数组透传）。测试 T-Q1/T-Q3/T-Q4/T-Q5/T-Q6/T-Q7（git.test + prompts.test——锚 fail-when-unchanged + 超限拒绝/边界透传）。

- **async spawn 收尾引导（docs/core/design/AGENT-LOOP.md——2026-09-06）**：subagent 工具描述 Async spawn 段尾部补收尾引导锚句（"After an async spawn the turn winds down normally — nothing expects you to wait for it…"——逐字定稿于设计文档 §19.7 D-A2）——模型 async spawn 后回合自然收尾、unchecked 结果自动到达（下轮注入/挂起态 digest）、无需自发 status/check 轮询等待；锚句内容断言 fail-when-unchanged（设计锚 + 两端各自断言——防描述再漂移——D-A4）。测试 T-D-A2。
- **subagent check 动作删除 + 锚句收紧（docs/core/design/AGENT-LOOP.md——2026-09-06 用户裁定"check 是冗余 API"）**：工具面六动作 → 五动作（spawn/status/escalate/cancel/panel）——删 `action:"check"` + `n` 参数 + `executeCheckAction`/`MAX_ASYNC_CHECKS`/`_asyncCheckLastN` 全链路；async 子代理结果仅自动通道送达（回合尾 collect/挂起 digest——§17.5 机制零改动——consumed 终态墓碑保留——dependsOn 语义不变）；Async spawn 段描述替换为 D-CH2 锚句逐字（"…do not poll or wait for the result…use a synchronous spawn instead—pass `async:false`…"——fail-when-unchanged 断言）；`discipline`/工具描述 check 引导句改自动送达口径；停滞检测（P-SL2）check 守卫路径删除——F-SL2 语义面迁至 status 视图（可显示停滞标记不变）。测试：check 域用例删 8 条（逐条见交付报告）+ 2 条在位改自动通道形态（T-SD14/T-H3）+ T-M16 改 status 形态 + D-A2 断言在位改 D-CH2。
- **工程模式 token 防伪层删除（docs/core/design/_archive/ENGINEERING-MODE.md 2026-09-06 段——用户裁定"过度工程给我删了"）**：advisor.mjs 删 DEFAULT_TOKEN_SECRET / USING_DEFAULT_SECRET / TOKEN_SECRET / warnIfDefaultSecret + 启动警告与 HMAC 签名/验签——token 回归**无签名流程凭证**（格式 uuid:expiresAt——TTL 检查 fail-closed + designId 槽位精确匹配不变）；存量 3 段 token 格式判错 fail-closed 拒绝（不迁移——重评一次）；NFR3/§2.3/§2.7/§2.6 文档同步。
- **会话"当前槽位"按端分离（R4——2026-09-05——docs/core/design/SESSION.md）**：CLI 与 VS Code 各自 end marker（`{manifest}.cli|.vscode`，本端单写者）记录"本端最后使用的槽位"——恢复决策 resumeSlot（本端记录 → 无记录一次性继承 active 死主槽 → 全新分配）替代共享 manifest.active 作为恢复依据——双端同开时退出 CLI 重进不再进错会话/空白新槽；启动即钉 _slot 闭合"load→首保存"迁移窗口；/session 列表高亮按本端记录（含被删守卫）。双端同批镜像（L2：CLI 1485/1437+48skip/0 + VS Code 1196/1196 全绿）。
- **git 工具 add/rm/commit 多路径（2026-09-05 发版后——git add 单路径被迫 N 次调用）**：`path` 空格分隔多路径（`git add a b c`——ref 多值先例同法——split(/\s+/)）；path 描述尾追加注（保既有原子串断言）；双端同改（CLI git.test + VS Code git.test 镜像用例——add/rm/commit 三动作多路径覆盖）。
- **release:check 一键发版门禁（scripts/release-check.mjs——2026-09-05 0.12.59 发版教训）**：lint + test:full 合并一键；全量输出捕获不刷屏（只打摘要）；失败自动提取 failing tests 详情段（此前为看错误详情跑 3 次全量）；docs/RELEASE.md 发布前检查合并 + 修复迭代局部重跑纪律 + prepublishOnly 双保险注。

### Fixed

- fix: 子代理块 done 后定格修复批（2026-09-07 id:14）——CLI trimSubTree done 豁免 + route* done 守卫（迟到 chunk 丢弃）
- fix: prompts.test 折行断言折叠化收口（2026-09-07 id:3）——双侧 \s+ 归一匹配——负守卫保持负向——锚整块/落位序断言加固

## [0.12.59] — 2026-09-05

> 0.12.58 → 0.12.59（§4.5 连续号——发布时定号）

### Added

- **settings 工具（docs/core/design/SETTINGS-TOOL.md——2026-09-05 用户三项裁定）**：agent 配置调整通道——list/get/set（全量 config.json 任意键点分路径）；set = 写盘 + 热应用（运行中即生效）；敏感键（apiKey/token/secret/password 段）回显永遮罩；已知键类型校验（DEFAULTS 自动派生）；list/get 只读动作（planMode 放行）；set 审批门。测试 T-S1.1-11（CLI 11 + VS Code 6）——**记账更正（2026-09-11）：原声称的测试未随批落地（欠账）；已于 2026-09-11 补齐：CLI 25 例 / VS Code 6 例（第 8 批）。**
- **subagent-async 模块拆分（§20.9 Module Split Policy——2026-09-05 F-N1.5 两段式首批）**：CLI subagent-async.mjs 1020 → 405 行（subagent-scheduler.mjs 231——§20 调度组 + 文件域组 / subagent-actions.mjs 416——status/panel/escalate 动作执行器组）——纯迁移零行为变化（测试零改动 + 断言计数前后对拍一致）。
- **P-SL2 停滞机械检测（AGENT-LOOP §21.1 扩展注 P-SL2——2026-09-05）**：混合边环形等待停滞 → check/status 守卫明确报错列阻塞链（cancel 破环引导）——防御性（自然流不可达——人工注入可构造）。测试 T-SL2 ①-⑤（scheduler 22 → 27 用例）。

### Changed

- **轨迹存档隐私默认翻转 + 启动清理（docs/core/design/AGENT-LOOP.md D-TR6/D-TR10——2026-09-05 用户"不希望用户那边也采集"）**：`traces.enabled` 默认 **on → off**（发布后新用户零采集——本地分析可显式开）；新增 `traces.retentionHours`（默认 24h——保留期可配置）；CLI 启动时删除超过保留期的轨迹文件（`cleanupTraces`——D-TR10——fire-and-forget 不阻塞启动——空日期目录一并清除）；`/config` 菜单新增 traces.enabled（开关）与 traces.retentionHours（保留期）两项。测试 T-TR15。
- **edit 空白差异自动落点（docs/core/design/TOOLS.md——P15.11——2026-09-05 用户裁定）**：edit not-found 且文件存在**唯一内容相同仅空白不同**窗口 → 自动落点应用 + 结果附 note（`whitespace-only match`——双端同句）；歧义（多窗口）/实质差异仍 not-found（不猜）。测试 P15.11a-d 双端。
- **编辑纪律三条固化进 discipline（docs/core/design/AGENT-LOOP.md 扩展注 2——2026-09-05 记忆清空实验）**：① 新鲜读来源（never reconstruct from memory）；② hash 来源（never invent one）；③ 重试上限（never retry the identical input a third time）。测试 T-N1.8 双端。
- **普通模式两段式（docs/core/design/AGENT-LOOP.md F-N1.5——2026-09-05 用户"把 coder 用起来……解决自查问题"）**：规模实现批次默认委托 coder 子代理（async——设计书为 task book）——执行/检查心智分离（隔离上下文破自查盲区）；小改动/探索留内联；复核走 F-N1.4（偏差退回 coder ≤2 轮）。测试 T-N1.9 双端。
- **委托操作标准（docs/core/design/AGENT-LOOP.md 扩展注 4——F-N1.6——2026-09-05 用户"spawn coder 干活现在并没有明确的标准是吗"）**：规模判据可操作化（≥2 文件/单文件 >30 行逻辑/模块边界/双端镜像 → 委托；≤30 行/文档同步/探索 → 内联）；任务书七字段标准（目标/已知事实/设计+禁止/约束/硬验收/报告格式/调度元数据——缺字段=委托缺陷）；委托模式判据（async 默认/sync 仅依赖链/并行仅文件域互斥）；通用验收基线。测试 T-N1.10 双端。
- **/config 交互修复（2026-09-05）**：改配置项保存后回主菜单（不再退到输入框）——每轮刷新 ac/tc 配置引用（reloadConfig 换对象后显示新值）；view 浏览态同回菜单。
- **版本号连续性规则（docs/RELEASE.md/§4.3——2026-09-05 用户裁定"不要跳号"）**：号在发布时定、开发期不预占（CHANGELOG 挂 [Unreleased]）；待发号 = registry 最高 + 1；缺口不补。

### Fixed

- **§18.14 域拆分 import 残留两处（2026-09-05 发版 test:full 门禁抓出——slow 门控测试快层永不执行致漏网）**：session.test.mjs 缺 existsSync + advisor-review.test.mjs 缺 prepareAdvisorMessages。
- **压缩 fixture 阈值重校准 14000 → 15500（T3b——2026-09-05）**：提示词批（F-N1.4/1.5/1.6 main 委托句 + discipline 三条纪律 ≈550 token）抬升 systemPrompt 估算越刀锋——沿革惯例 +1500 档。

### Changed (追加——2026-09-04 后半批)

- **advisor 角色定位锚（docs/core/design/AGENT-LOOP.md）**：四模板（advisor-design/round1/round2/round3）开头插入"Your role"段（独立评审者/证据纪律/边界/中立——Known behavior 记忆断言禁止）——修复"评审对象模糊/定级拉锯/行为验证捷径/出界犹豫"人格缺口。
- **子代理人格锚（docs/core/design/AGENT-LOOP.md）**：coder（IMPLEMENTER——证据纪律/设计冲突停报/边界）+ thincoder-core/prompts/consult-base.md（证据纪律/I-don't-know 合法/无权威）——审计发现"职责越重人格越薄"倒挂。
- **审计范围引导（docs/core/design/AGENT-LOOP.md）**：eng-coder 内部审计 explore 改 quick 档 + 任务书加机械预算句（只读 touched 文件+点名节——10 轮上限——超时报 PROBLEM）——治理"审计 explore 跑非常久"。
- **工具输出预览保头保尾（`thincoder-vscode/docs/_archive/design/TOOL-OUTPUT-LIMITS-TUNING.md`）**：超 64K 落盘预览 = 头 16K + 中间省略注 + 尾（tail 优先——测试统计/错误在尾不再被截）——与压缩/蒸馏同口径。
- **bash 重定向护栏删除（docs/core/design/TOOLS.md）**：`hasFileRedirection` 整条删除（用户裁定"拦截只误伤正常操作"——零文本拦截与 §5 安全剧场决策彻底对齐）——`2>&1` 误报、测试收窄被拦整链消除。

### Added

- **完整轨迹存档（docs/core/design/AGENT-LOOP.md）**：`chat()` 出口统一收集——每次模型调用落 JSONL 到 `~/.thincoder/traces/YYYY-MM-DD/`（本地时区分日/seq=当日 max+1/脱敏复用 log.mjs 黑名单+SECRET_FORM/错误路径也落盘/`traces.enabled` 开关默认 on）——覆盖主/子代理/advisor/compress/distill/consult/auto-think 全部调用；续写标记 `isContinuation`。

### Changed

- **子代理零 git（§18.5）**：explore/plan spawn 不再注入 `<untrusted_git_context>`（全角色零 git——审计证据=设计文档+磁盘状态+_touchedFiles 并集；审计任务书附零 git 范围权威声明；explore 删除 git 注入声明/命令承诺，描述改为“No git context injected”）；顶层主 agent git 上下文不变（§3）。
- **审计任务书零 git 声明**（D-AG3）：`_touchedFiles` 为审计范围——工作区未列改动不作超清单依据。


### Changed

- **开发体验三项（用户需求批 2026-09-02，两端）**：

  ① **lint 零依赖化**（docs/core/design/TOOLS.md）：eslint 全套删除（devDependencies + eslint.config.mjs + 级联分支）。

  lint = `node scripts/check-syntax.mjs`（node --check 遍历 src/test/bin/scripts 含自检，零依赖）。CLI-LINT-REQUIREMENTS ∥ TUNING 两档标记被取代；package-lock 再生（eslint 树移除）。

  ② **工具作用域限制全部移除**（§10.1）：resolveInCwd 去边界断言（信任模型 + 权限门禁为唯一防线，与 bash 一致）。

  git workdir / execute scriptFile / file_ops 目录限制一并移除；工具描述与提示词 "confined to workspace" 措辞清理（两端 byte-identical）。

  ③ **模型上下文长度可配置**（docs/core/design/PROVIDER.md）：`providers[].context`（K 单位，如 128 = 128K）覆盖 MODEL_SPECS——providerSpec 拷贝覆盖不污染共享 spec。

  压缩阈值（auto ×0.6）/ TOKEN 窗口 / 状态栏显示 / advisor 预算全链路跟随；数字字符串（"128"）两端统一归一；非法值忽略 + 警告一次；CLI /model 管理流 + VS Code settings.json 配置界面。

## [0.12.58] — 2026-09-02

- 维护性发布（本期无单独变更条目）

## [0.12.57] — 2026-09-02

### Added

- **subagent 异步化：真后台并行**（docs/core/design/AGENT-LOOP.md，两端）：subagent 工具加 `async: true`——spawn 立即返回 `{id, status:"running"}`，主会话可继续自己的回合；新增 `subagent_check` 工具（arrival order 先完成先取 / 带 id 等待 / n 递增校验防循环 / readonly）；**槽位队列**：并发上限 4，超限入队（position 可见），running 完成即腾槽补位（不拒绝、不分批）；回合收尾自动等待全部完成并注入报告（XML 转义 + 超长预览落盘）；Ctrl+C 清空不注入、ContinueError 状态保留；async 仅 depth-0、后台撞 turn-cap 自动拒绝继续
- **approval 批确认**（docs/core/design/AGENT-LOOP.md，两端）：同批多个非只读工具一次合并询问（approve all / one by one / deny；deny 全批拒绝无二次询问；无 handler 回退逐项；onPermissionRequest 签名不变）
- **批量形态引导**（§16.2，数据驱动——真实使用 94.6% 单条 edit / apply_patch 0 次 / 35 例手工批量）：edit 描述强化 edits 数组原子批量、apply_patch 补多文件新建场景、system 并行条款扩展批量句（两端 byte-identical）

### Changed

- 工程模式并发纪律上限 3 → 4（engineering + docs/core/design/_archive/ENGINEERING-MODE.md FR8/决策③ 三处同步）
- VS Code 端同批对齐：escape v5 / UTF-16 安全截断 / 续写构造 / 压缩可见性（见 thincoder-vscode CHANGELOG 0.12.57）

## [0.12.56] — 2026-09-02

### Added

- **上下文压缩面板 + 压缩失败可见性**（docs/core/design/CONTEXT-COMPACTION.md）：压缩开始即弹"Compressing…"面板区块（复用子 agent 面板机制：耗时 ticker + summarizing N messages）→ 完成态 `Compressed: N tokens freed → summary (Xs)` 可折叠冻结；失败态显示错误文本，连续 3 次失败后 compressFallback 截断兜底并显示降级说明；摘要正文永不进面板/会话流；headless 回调缺省 no-op
- **DeepSeek prefix 续写 400 止损**（docs/core/design/PROVIDER.md）：续写请求精简历史（过滤 tool/assistant(tool_calls) 消息，保留 system + 最近 ≤8 条文本）——真机矩阵实证：thinking 模式 prefix 续写 + 工具链消息必 400（补不补 reasoning_content 分别报 Function call / reasoning_content 错误），纯文本历史 200；续写失败注入 `_warnings` 不再静默飞出；partial 模式不受影响
- **会话恢复 provider/model 缺失 → 模型重选**（docs/core/design/SESSION.md）：CLI 启动校验 provider/model/baseURL 缺失 → 不再崩溃退出；TUI 首帧弹模型选择（复用 picker），Esc 仍进 TUI + 提示行；headless 可读错误 + 退出码 1；判据仅空缺失（MODEL_SPECS 未知不判无效——自定义模型保护）
- **MCP save&test 确认问句废除**（docs/core/design/MCP.md 变更段）：探活成功直接保存（删 `Save? (Y/n)`）；探活失败报错回表单且无任何保存通道（save-anyway 整个废除）；取消仅剩表单 Esc
- **搜索工具优先级条款**（`thincoder-cli/docs/design/_archive/PROMPT-DECOUPLING.md`）：discipline + engineering 行为规则——有 MCP 搜索工具优先用 MCP、websearch 仅备用；websearch 连续 2 次垃圾即切；被墙站点走镜像路径；动手抓页面前先扫工具表（两端 prompts byte-identical）

### Fixed

- **hex-escape 400 真凶根治（escape.mjs v5）**：2026-09-02 实锤——`unexpected end of hex escape` 400 的毒源**不是字面 hex 转义序列**，而是 **doc_search 预览 slice 按 UTF-16 码元截断切断了 emoji 代理对**（🔴 → 孤立高代理 D83D）→ deepseek 严格 UTF-16 解码 400。两层修复：① 发送前净化（sanitizeLoneSurrogates：孤立代理 → U+FFFD，全字段）+ hex 转义 odd-run 修复（v1-v4 的 double/替换方向全错，本版为对象层面正解）；② 源头 UTF-16 安全截断（setup.mjs doc_search 预览 + helpers.mjs offloadToolResult 截断点落高代理时向前收一个码元）。验证：真实会话 953 条（含孤立代理）重放 400→200，带 thinking:enabled 6/6 全 200
- **MCP 磁盘无 mcp 段时 remove/edit 崩溃**（code review #1/#2）：persistRaw 建段守卫（`raw.mcp ??=`）——磁盘 mcp 段被整体删除而连接保留（T23 场景）时，remove 不再 TypeError、edit 不再静默丢（"updated" 提示与落盘一致）

## [0.12.55] — 2026-09-01

### Added

- **`/mcp` edit/add 统一字段 picker 表单（v2）+ agent 代配闭环**（`docs/core/design/MCP.md`，CLI-only）：① **edit = 字段选择表单**——picker 列可编辑字段行（`HTTP URL https://…` / `Token ••••…` 打码 / `Headers 2 items`；stdio `Command/Args/Env`；name 不可改无行）+ 末行 `✓ Save & test`；选中字段只输入该字段新值（提示 `(current: …)`——空=不变、`-`=删可选字段、`k=`=删 header/env 项、required 字段拒绝 `-`）→ 回 picker 循环连改多字段（中间 Esc 回 picker 不丢已改值）；**废除逐字段预填重问**（改 token 不再被迫路过 URL/headers）；② **add 复用同一表单**——空 entry 起、必填字段 `(required)` 标注、Save 校验必填非空（未满足提示并停留表单不落盘）、headers/env 不选即跳过、add 的 name 可编辑（重复名检查）；③ **保存前预览 + 探活 + 字段级重试合一**——`showPreview`（token 遮蔽）→ `probeMcpServer` 零副作用探活（`✓ N tools, Xms` / `✗ 错误`）→ `Save? (Y/n)`；探活失败 → `Save anyway? (y/N)` 显式 y，否则**回同一字段表单**只重输失败字段复 probe（**独立 retry 路径废除**，不重启流程；save-anyway 显式 y 保留）；④ **表单文件拆分**——新增 `src/tui/cmd-mcp-form.mjs`（fieldPicker 机制独立文件；`cmd-mcp.mjs` 499→382 行，脱离 500 硬限压线）；⑤ **列表即菜单**——主菜单 = server 行（●/○ 连接态 + tool 数）+ `+ Add server` + `↻ Refresh` + 顶部 agent 代配提示行；选中行 → per-server 子菜单（Edit/Test/Reconnect/Remove），"先选操作再选 server"双弹层与 View list 废除；⑥ **磁盘重读**——`config.mjs` 新增 `reloadMcpFromDisk()`（菜单打开边界 + Refresh）：磁盘→内存仅替换 mcp 段；畸形 config.json 回退内存态 + `⚠ disk config unreadable` 提示行；disk 删除/变更的已连接 server 连接不断 + 行尾 `⚠ disk changed` 对账标记（persistRaw 落盘后重读幂等防环）；⑦ AI 生成降 transport picker 末位（生成的 entry 同走预览+探活确认环，失败回表单补齐/修正）；`/mcp edit|test|remove|connect <name>` 直达参数路径零改动
- **MCP Streamable POST 误判修复 + `/mcp edit`/`/mcp test` + token 一等字段**（`docs/core/design/MCP.md`，两端落地）：① `httpTransport` 增 postOnly 标记——GET SSE 405 降级后的纯 POST 模式 `isAlive()` 不再因 `eventSource == null` 误判死（glm-websearch "reconnect failed after 4 attempts" 根因：降级后 isAlive 恒 false → ensureAlive 触发无意义重连循环；legacy SSE 流断仍正常 fireDead 重连不回归）；② `/mcp edit [name]`：逐字段预填重问（空输入保留 / `-` 删除可选字段 / `k=` 删除单个 header 项），persistRaw 原位替换保数组序，保存后自动重连（config 指纹含 token，变更自动关旧连接）；③ `/mcp test [name]`：probeMcpServer 一次性探活（initialize + tools/list 计时 → `OK — N tools, Xms` / 错误透传），零副作用（不进 session 表、不动 agent.tools、探完即关）；④ token 一等字段：config 增 `token` 字段，connect 链自动合成 `Authorization: Bearer <token>`（显式 headers 优先，不写回 config）；⑤ parseHeaders 改逗号分隔（`Authorization=Bearer abc, X-Foo=bar`——修复空格截断把 Bearer token 截成 "Bearer" 的缺陷）；⑥ VS Code 同构：http transport 同款修复 + probeMcpServer 镜像 + 面板 [Edit]/[Test] 按钮（同一表单编辑预填，token 字段 + 逗号分隔 headers 提示）+ **面板 [Reconnect] 死按钮修复**（webview 发的 `reconnectMcp` 消息在路由拆分时丢失 case，按钮此前无效）
- **memory_delete 工具**（跨端）：三层记忆条目删除——personal 行级删（embedding/FTS 随行）、project/team 文件级删；scope 与 id 前缀匹配校验，非法 scope 明确报错

### Changed

- **multi-design 并行令牌（designId slots）**：eng-coder 子 agent 支持 `{designId, token}` 多槽并行 spawn——各设计独立令牌互不覆盖，复审不通过的设计不挤占既有槽（CLI 与 VS Code 镜像）

### Fixed

- **edit 数组形态同文件串行**：同一文件多条 edit 的 raw 域快照随条目推进，第二条不再漂移（编辑器 CRLF 路径 + 磁盘路径双修复）
- **MCP tools/list 分页超时约束**（docs/core/design/MCP.md 评审 #8）：每页同受 INIT_TIMEOUT_MS 约束——probe 延迟统计有界
- **MCP 握手失败 transport 泄漏**（评审 #7）：GET SSE 降级成功但 POST initialize 失败时关闭 transport，不留悬挂流
- **hex-escape 毒载荷 400 根治（escape.mjs v3）**：v2 的 lookbehind 单字符判定与 hex 窗口越界缺陷在长会话（讨论转义主题）下漏中和 → deepseek 等网关二次解析报 "unexpected end of hex escape"；v3 数反斜杠 run 奇偶 + 窗口越界修复（`\\x/\\u` 相邻双写）+ 孤立代理对（`\\uD83D` 无配对 strict JSON 解析拒绝）预 double；真实会话 74 处毒点全量中和为 0，11 个 case 锁定（含 v1 行为兼容回归）

## [0.12.54] — 2026-09-01

### Added

- **Checkpoint 事故恢复闭环（CLI ↔ VS Code 两端）**：git 工具破坏性操作（checkout -- / restore / reset --hard / clean / rebase）前自动快照 + schema 描述含 rewind 恢复指引；`checkpointAction=list` 输出尾部提示行；**commit 后清空该项目 checkpoint**（commit = 安全点；懒兜底覆盖外部 git/IDE commit）；每 cwd 快照上限 100（最旧淘汰）；git 工具补齐 11 个 action（clone/init/rebase/remote/clean/switch/apply/worktree/archive/blame/mv）；`/restore` 改为两级 picker 逐文件恢复；bash guard 保留并对齐（宽匹配 + 全量副本 + rewind 指引，与 VS Code 同构）
- **TUI 子 agent 运行中面板固定化**：运行中子 agent 活动从会话流内联改为固定底部面板（会话与 todo 之间，不随会话滚动）；完全自适应高度；默认折叠（头部 + tail 3，⏸ = 等待审批）；完成仍冻结进会话流（✓ 头可展开）
- **TUI 渲染鲁棒性**：wrap-off 硬截断（Ambiguous 宽度字符防软折行污染）；启动/退出序列抽取（tui-lifecycle.mjs）

### Changed

- **跨端会话共享一致性（会诊 4 模型收敛）**：sessionStart 打点（跨端同槽不再 F2 互轮转）；F2 写前磁盘校验（同会话并发追加 → 轮转 .bak 保留）；legacy transient 双端过滤；contextHistory 机读线判定（length>0）；activeModel 双向；cwd 先行校验；newSession 死主清理落盘（deletions）
- **checkpoint cwdHash 归一化**：`sha1(normalizeCwd(cwd)).slice(0,12)`——CLI/VS Code 快照跨端互通（存量旧路径孤儿化不迁移）
- **操作并行化纪律提示词条款**（2026-09-01 用户需求）：system "How you work — while coding" 段在既有并行条款后追加 "Parallelize aggressively"——独立只读调用一次发起多个（执行器批并行）、多文件编辑用 `edits` 数组（原子一次往返）、独立子代理/独立子项目一次 spawn 多个（F7 触发条件：不共享待改文件 + 无交叉依赖 + 各自有独立测试）；明确不并行边界（同一文件写入/依赖链/bash 审批命令 = 审批风暴/同仓库并发 git/有状态操作）与收益判断（大操作并行、<1s 微操作不并行）。两端 system byte-identical，测试同步断言

### Fixed

- **hex-escape 毒载荷 400**（deepseek-v4-flash 实测）：发送前统一中和字面 `\\x`/`\\u` 不足位序列（escape.mjs，VS Code 同构）

## [0.12.52] — 2026-08-31
## [0.12.53] — 2026-08-31

### Added

- **TUI 展开块内滚动**（2026-08-31 用户需求）：折叠区块 60% 高度封顶保留，正文改为滚动视口——`state._foldScroll` 记每块窗口起点；**滚轮命中块内容行 → 块内 ±3 行**（未命中走会话滚动），▲/▼ 控制行点击翻窗（step=winH 快速跳转）；**穿出语义**：块顶滚上/块底滚下 → 交还会话滚动（会话顶懒加载可达）；锚定补偿：暂停流式跟随期间内容增长按 convLen 增量补偿 scroll（读的位置不漂移）。**滚动读全文、永不截断**
- **流式跟随尾部**：`state._followTail` 默认 true——输出活动期间渲染前钉底；用户上滚（PgUp/滚轮）暂停跟随，PgDn/滚回底部/新提交消息恢复
- **工具顺手度**（2026-08-31）：① insert_after 精确判定（本 session 写入记录受影响区，未受影响区直接插入不逼重 read、受影响区拒绝保护栏）；② edit 数组形态 `edits: [{path, old_string, new_string}, ...]` 一次多文件原子替换；③ dispatch 拦截工具执行期间 console.log/console.error 回显给模型（异常路径同样回显）；④ 写入工具返回带上下文窗口（edit/insert_after/hashline_edit 返回写入点 ±3 行带行号——模型自检行号语义，防"行号漂移死循环"）

### Changed

- **懒加载滚动到头自动加载**（2026-08-31 用户约定修复）：恢复会话向上滚动到会话顶部自动加载更早一页（原只挂 PgUp 键=违约）；`HISTORY_PAGE_MESSAGES` 50→20（单页更平顺，vscode parity）
- **三层渲染缓存**（懒加载卡顿根治）：行级 wrapRowsCached + 段级 _lineSegCache（覆盖普通行/工具块/frozenSubTask/frozenAdvisor）——loadOlder 后 rebuild 111ms→5-8ms 平坦（不随已加载历史增长）
- **折叠 key 身份化**（会诊三家共识）：`long-${i}`/`fold-${foldCounter++}`/`advisor-done-${i}` 位置键全部改 `_lineId` 派生（loadOlder unshift 后展开态/块内滚动 offset 不串位）
- **视口数学单源** `convViewport`（渲染+鼠标命中共用）：短会话顶部补 pad 后命中整体偏移的存量 bug 修复（点击折叠头/滚轮落空或错行）

### Fixed

- **块内滚动穿出缺陷**：滚到块顶/块尾后滚轮永远命中该块、穿不出 → 会话顶/懒加载不可达（"经过展开块滚不到顶"）——显式边界判定穿出
- **懒加载只挂 PgUp 键**（小键盘无 PgUp 用户等于无入口）——滚轮滚到会话顶同样触发

### Fixed

- **sanitizeDisplay 吞正文（用户报障）**：正文含字面 `⟦ev⟧` 时（如讨论 ACP 桥剥除语义的结果表），D5 残段剥除 `/⟦ev⟧[^RS-GS]*/` 按字符类语义"吞到行尾"——该格到回复末尾全没了。真 token = 哨兵+字母 phase 词，收窄为 `/⟦ev⟧[A-Za-z]*/`：裸哨兵正文合法保留，live token 照剥（防伪不破，旧语义断言随测试反转）
- **窗口拖小不生效**：双次相同确认规则（ConPTY 防御）在"拖动只收一个 resize 事件"的场景永不触发，UI 停在旧大宽度溢出；真 resize 事件 400ms settle 后提交（growth 仍立即、untrusted 采样防御不动）
- **dims 误诊机器拆除**：ConPTY stale 假说整套机构（双确认/settle/看门狗/启动收敛/turn 采样/sawValid）建立在对折叠块 cols=80 的误诊上——全部删除（dims 98→45 行）；现行铁律 = 渲染只读 get()、refresh() 仅事件钩子（seed/resize）、任何 sane 采样立即提交

### Changed

- **头部显示版本号**：`ThinCoder 0.12.52 │ model │ cwd`（logo 右侧 dim，模块级读 package.json）
- **提示词**：system prompt "task tracks work for **EVERY tier — even Small**"（注意力层级对齐，修 Small 漏建 task）

### Refactor

- **model-specs.mjs**（TODO #1）：MODEL_SPECS + specForModel 抽出，config.mjs 358→266；re-export 保证 23 个 importer 零改动
- **provider/normalize.mjs**（TODO #2）：stripImagesForTextModel + normalizeToolPairing（发送前载荷净化）抽出，core.mjs 420→350
- **config.schema.json 删除**（TODO #8，用户裁定）：从未闭环（线上 URL 未部署/代码零消费/25 键缺 20）；saveConfig 不再注入 $schema
- **死代码清理**：15 处死 import + 9 无用转义 + 17 control-regex 注明有意；lint warnings 86→44
- **test/ 纳入 lint**（TODO #7）：62 条存量清零，`eslint src test`

### Perf

- 慢测试修复（TODO #10）："原子写不残留 .tmp" 断言曾 readdirSync 扫 `~/.thincoder/sessions/` 全目录（3 万文件时单次 18s）——改 O(1) existsSync 直探本槽位，session 往返用例 16.4s→28ms（仅测试基建，不影响运行时）

### Tests

- read_image × glm-5.3-flash 直接用例（docs/core/design/PROVIDER.md T2 落自动化）；docs/core/design/TOOLS.md/§7 用例表回补（T-g-1..12 / T-w / T-e，对齐 §8）
- 812/812 全绿；lint 0 errors（44 warnings 均为 C 类 parity 锚点）

## [0.12.51] — 2026-08-30

### Added

- **折叠系统大修（0.12.7 单框化的终章）**：公共折叠组件 `src/tui/fold-block.mjs`（147→168 行）——所有可折叠区块（思考/工具/子agent/advisor/长消息/连续 dim）统一：折叠态 = 命名头 + tail 3 行；展开态 = 空行 + ▼ 控制行 + 60% 屏幕封顶（触顶时底部第二个 ▼ 控制行必在视口内）。主输出（C.text）**永不折叠**；思考**无条件折叠**（阈值思路三次真机失败后废弃）；工具摘要（C.dim）>12 行折叠。`/fold off` 全关
- **工具调用单框化**：`_toolBlock` 载体——头 = `❯ name 参数摘要 · running|耗时·摘要`，体 = 参数 pretty JSON + 流式输出 + 结果（dim）。旧四段式（标题/_live 滚动/done 行）废除
- **会话文件瘦身（deepseek 会诊方案，`slimForDisplay`）**：写入时人读线截断（tool args 300 字符 / tool 结果 500 / 多模态图剥 base64 只留 text part），机读线（contextHistory）一字不动（provider 前缀缓存/配对/多轮看图零风险）；copy-on-write 绝不原地改（两线共享对象引用）；VS Code 端同款
- **会诊（consult）体验修复**：consult_check/consult_stop 新增递增 `n` 参数（连续调用参数集不同，绕开循环检测器误报）；会诊结束**会话级结算**（finishSubTasksByRole 全量冻结 N 块，单块 finishSubTask 曾留 N-1 个 running 幽灵）；单条回复按 model 精确收尾（尾段归一化——`[model]` 裸名 vs `r.model` provider:model 曾是死代码）；冻结墓碑防 abort 尾部 token 复活块
- **终端尺寸单源（`dims.mjs`）**：Windows ConPTY 的 columns/rows 不稳定（启动 falsy、输出活动期报 stale 小值）——sample-and-hold 缓存 + 事件驱动采样（启动收敛重试/resize/空闲看门狗/turn-start/turn-finally），渲染路径纯读缓存；非对称接受（变大立即提交、变小需连续两次确认）
- **主输出呼吸空行**：主输出段前后各空一行（渲染期插入，不写 state.lines）；streaming 与落盘路径一致（首版漏 streaming 分支，用户实测"生成时不空落盘后才空"）
- **任务面板顶部分隔线** + **子agent 运行区块段首分隔线**（`─` dim，与上方会话区切分；小终端压缩时 task 分隔线先让位）
- **会诊四轮**：P0（搜索缓存键/中断清扫/tool_call_id 贯穿）、P1（死代码/缓存维度/增量行数/restore 守卫/foldKey 稳定化）、P3（multimodal flag 驱动 offload/日志截断/事件语法单源）——第三轮会诊（ConPTY）与窄屏真根因（组件漏传 cols）分别独立成条

### Fixed

- **流式窄屏真根因**：`renderExpandedBlock`/`renderFoldedHead` 三处调用漏传 `cols` → 组件按默认 80 wrap（280 列终端"生成中左边一小块、落盘后宽"）；全文扫尾 + 组件 cols 纪律入文档
- **窄屏误诊链清理**：ConPTY 采样不再每帧 refresh（输出活动期 stale 80 污染缓存）；启动收敛跑满窗口（sawValid 曾提前掐断）；turn-start/turn-finally 采样点
- **会诊残留双根因**：finishSubTask 单块语义（N-1 幽灵 + interrupted 误标）+ 无墓碑（迟到 token 复活块）
- **subagent/escalate/advisor 成功调用误标 "(interrupted)"**（settleToolBlock 收尾）；Ctrl+I 中断时 tool_calls 悬空（合成占位 tool 结果，strict provider 400）；main 输出空行 streaming 路径缺失
- **搜索高亮被缓存吃掉**（convCacheKey 补 search 维度）；[model] token 后头部不刷新（subSig 补 model）；并行同名工具输出/耗时错配（toolCallId 贯穿）
- **generate-title proxy 路径 bug**（动态 import 相对路径从 src/ 解析到仓库根——静默 ERR_MODULE_NOT_FOUND 被 catch 吞，代理用户标题自创建起失效；静态导入 + 测试缝）

### Changed

- **agent.mjs 拆分**：工具结果提交/记账抽 `src/agent/record-results.mjs`（多模态延迟注入、FILE_MUTATORS 失效链、touchedFiles + reindex）；`_maxTurns` 引用 DEFAULT_MAX_TURNS；escalate 删手写 onToken/output（runWithContinue 统一 capture）；AUTO_REMINDER/ensureAutoReminder 单源（helpers）；魔法数字具名（tool-events caps / consult 默认值）；事件语法分支列表单源（EVENT_PHASE/EVENT_TYPE）
- **行语法统一**：三个行生产者（live flushStream / 恢复 historyToLines / 注入行）统一打 `_kind` 标记（thinking/text/tool），buildConvLines 读标记不再从颜色猜
- **live/restore 逐行对齐**：同一载体、同一渲染路径；恢复结果守卫与 live 共享（`slimToolResultForDisplay`：read_image base64 剥离 + 400 行封顶）
- **折叠 key 稳定化**：工具块 fold key 用行级 `_lineId`（loadOlder unshift 不再错绑展开态）
- **文档同步**：docs/cli/design/TUI.md / docs/cli/design/TUI-TOOL-OUTPUT.md / docs/core/design/CONSULTATION.md / docs/core/design/SESSION.md / docs/core/design/AGENT-LOOP.md 与今日全部机制更新对齐

### Tests

- 812 全量（今日新增：折叠组件、dims 单源（sampler 注入 + 守卫 grep 断言）、会诊残留/精确收尾/墓碑、streaming 空行路径、subagent 分隔线、中断配对、工具块 ids、会话瘦身等 30+ 用例）
- 会诊四轮评审全部落地并回归锁定：P0/P1/P3 + ConPTY 硬度 + ByModel 生产格式（自洽世界假绿被二次会诊实锤后改用生产报文断言）



### Changed

- **engineering 与 advisor.guard 改为会话级（跨端污染修复）**：旧设计里 engineering 只存 config.json 全局（`agent.engineering`），CLI `/eng` 与 VS Code 面板都写它 → 两端互相翻转对方的工程模式（"VS Code 工程模式下模型仍委托 role='coder'"）。现事实源是当前会话槽位文件（`engineering` 字段 + `advisor.guard`），config.json 降为 CLI 兼容/可见性镜像（双写保留：slot 先、config 后，slot 失败不阻断）。改动：`/eng` toggle 双写 slot（`cmd-eng.mjs` persistEngineering）；`/advisor` guard 切换双写 slot（`cmd-advisor.mjs` persistGuard，model/thinking 仍 config-scoped）；`saveSession`/`applySession` 往返 slot 值（无字段旧槽位回退 config，兼容锁定）；启动恢复链 `bin/thincoder.mjs` applySession 时 slot 覆盖 config 播种值。权威文档：`docs/core/design/_archive/ENGINEERING-MODE.md` §5 重写
- **METHODOLOGY 三缺口修复**（核对工程模式提示词时发现）：① 需求文档三层结构（总目标/功能用户故事/非功能标准）落地进 docs/core/requirements/METHODOLOGY.md 与 methodology-template——engineering 的 "three layers per METHODOLOGY" 引用此前悬空；② engineering 交付评审补测试文档口径（METHODOLOGY 存在时每条用户故事须有测试用例覆盖正常/边界/异常，无覆盖=评审不通过）——与三文档硬流程对齐；③ docs/core/requirements/METHODOLOGY.md 缺失警告点名后果（引用悬空+硬流程失效+恢复路径），不再静默降级
- **工程模式 UI/交互决策全链路落档**（用户报告"agent 无视讨论过的 UI 设计"）：设计文档要素扩项——涉及界面时必须收录与用户达成的每条 UI/交互决策（布局/流程/控件行为/状态反馈），未定标 open 不静默发明；eng-coder 任务书必须复述这些决策（或指向设计文档具体章节）——子代理零上下文，留在聊天里的决策永远到不了它；`eng-coder` 执行侧闭合——缺失的界面决策停下报告，不自行发明。两端 prompts byte-identical；`docs/core/design/_archive/ENGINEERING-MODE.md` §7 变更记录

### Tests

- 新增 `test/session-eng-advisor.test.mjs`：/eng 双写断言（slot+config）、applySession slot 恢复（true/false/显式 false 压过 config true）、旧槽位无字段回退 config 锁定、saveSession 每 turn 往返、/advisor guard 双写（model 等仍 config-scoped）

## [0.12.50] — 2026-08-29

- 维护性发布（本期无单独变更条目）

## [0.12.49] — 2026-08-29

### Added

- **Qwen enable_thinking 全链路**（CLI + VS Code 0.8.4 双端 parity）：`resolveEnableThinking` 按"模型前缀 qwen*（排除 qwen3-coder*）+ 百炼域名"白名单注入 `enable_thinking`——`thinking === null` 即显式 off（区别于未设置=ON）；`/think off` 真正关闭百炼强制思考（真实端点冒烟验证：off 1.0s 无 reasoning / 档位有思考）；docs/core/design/PROVIDER.md 权威文档

### Fixed

- **opencode 400 残余排查**：`stripLocalMessageFields` 补齐 provider 载荷净化（Gitee IKBGX4 follow-up，与 VS Code 端 parity 测试互锁）

### Changed

- **subagent 工具描述升级**：角色能力矩阵 + Mode filtering 段（修复 role 参数 description 被运行期覆盖点的死文本）；read_image 多模态模型清单修正（补 GLM-5.3-Flash、移除纯文本 Qwen3.7）

## [0.12.48] — 2026-08-28

### Fixed

- **opencode/LiteLLM 严校验端点 400 "Extra inputs are not permitted"（Gitee IKBGX4）**：本地标记 `transient` 泄漏进发送载荷——`escapeMessages` 发送前剥离整消息本地字段（新增 `stripLocalMessageFields`），云端不再拒绝 `messages[i].transient`；VS Code 端口同修（provider.mjs 净化链，函数体 parity）
- **Ctrl+I 注入框粘贴落主输入框（Gitee IKBU3J）**：`insertPastedText` 目标选择缺 `interruptPrompt` 分支——粘贴直接进 `state.input`、Esc 后残留主输入框；补分支（去换行，与按键路径同语义）
- **/think 交互异常卡死 TUI（Gitee IKBNUI）**：命令 handler 异常（如 config 写盘失败）一路冒泡击穿 submit 主循环→面板卡死回不了输入框；`handleSlash` 包 try/catch，异常转错误行、UI 保持存活

### Changed

- **系统提示词加两条约束**：①「先定正确再谈实现」——动手前先回答"正确应该是什么"（每个入口/视图/边界），再谈怎么实现，实现规模是"正确"的结果、不是决策标准；②「确认时暴露方案权衡」——确认理解时列出选的做法、为什么它对（判据 = 正确性优先——不是省事程度）、考虑过但没选的替代方案。治"图省事"的偷懒病根

## [0.12.47] — 2026-08-28

### Added

- **GLM-5.3-Flash 模型支持**：智谱 2026-08-26 发布的原生多模态 Flash 档位模型——1M 上下文 + 128K 输出 + 文本/图片输入，`/model glm:glm-5.3-flash` 即可选用（不改默认预设）

## [0.12.46] — 2026-08-27

### Fixed

- **checklist 工具坐标系断裂**：`add` 返回任务 ID、`mark` 却只收列表位置 index，agent 拿 ID 定位不到条目、只能猜 index——误标无关条目（线上事故）。修复：`mark` 加 `id` 参数（优先于 index）；auto-ID 按「最大根号+1」分配（含 `checklist-done` 双文件扫描，归档 ID 恒占位不复用）；历史重复 `T[\d.]+:` 前缀读入即归一；标记父任务 done 时子任务非全 done 则拒绝（防静默丢弃子树），全 done 则递归归档整棵子树
- **子 agent/advisor 模型显示补录**（docs/cli/design/TUI.md 文档欠账，功能此前已实现）

## [0.12.45] — 2026-08-26

### Fixed

- **编辑工具 CRLF 行尾写回丢失**：`edit` / `apply_patch` / `hashline_edit` / `insert_after` 在 Windows CRLF 文件上写回全部被转成 LF（normalize 后直接落盘）——现按"首个换行符类型"检测原文件行尾并原样恢复，diff 不再整文件重写；`new_string`/`new_content` 含 CRLF 时先归一化再转换，杜绝 `\r\r\n`
- **`old_string not found` 黑盒报错**：失败时返回相似度最高的 top 3 候选行（行号+预览+LCS 相似度，阈值 0.5，多行 old_string 只对首行并标注 `old_string line 1:`）——从盲猜变导航

### Added

- **`write` 行尾语义**：覆盖既有文件按原行尾恢复；新建文件默认 LF，同目录多数派为 CRLF 时跟随（≤20 文件嗅探）
- **`hashline_edit` 编码损坏探测**：文件含 U+FFFD（替换符）时结果追加警告（编码可能已损坏、哈希寻址可能不可靠），不阻断

### Changed

- 候选相似度 LCS 计算复用模块级 DP 缓冲（大文件失败路径不再有每行分配的 GC 压力）

## [0.12.44] — 2026-08-25

### Fixed

- **安全修复：subagent 变形 role 绕过工程模式门禁**——`role="Coder"/" coder"` 等非精确字符串穿透两个模式门禁（精确比较），fallthrough 到全工具/无 overlay 子代理，绕过设计评审拿到完整写权限。修复：execute 入口 ROLES 白名单，未知 role 直接 throw（fail-closed）；防回归测试锁定 7 种变形值 × 两种模式
- IK9UZ8 思考型模型标题生成（vscode 端同修对齐）
- 文档状态/TODO 销账（24+13 处"待评审"→"已实现"；TODO 7 条已实现条目核对关闭）
- docs/cli/design/TUI.md 章节号重编号（## 4-10 顺延，无重复）

### Added

- **ESLint 引入**（规则基线对齐 vscode 端）：lint script + 21 个 error 清零（死赋值/cause 补全）
- **跨端同构模块语义锚点比对测试**：14 个跨仓库契约（advisor 收敛协议、蒸馏语义、64K 阈值）两端必须一致——单边漂移立即红
- **docs/RELEASE.md**：npm 发布流程 + 4 条踩坑记录（vsce 自动 bump、Open VSX 异步激活、ovsx 无 TTY 静默失败、prepublishOnly）

### Docs

- 文档债收口：6 处"待合并"全部处理（真碎片合并/归档/独立保留定性）

## [0.12.43] — 2026-08-25

### Added

- **评审超时可配置**：`agent.advisor.timeoutMs`（默认 600s，原固定 300s）——运行期读取，非法值（0/负数/字符串）回退默认；长评审不再被固定墙钟截断
- **主 agent 轮次上限默认 100 → 200**：大任务（多文件重构、修复-验证循环）不轻易撞墙

### Changed

- **工具输出限制全链路 16K → 64K（65536）**：落盘阈值 `TOOL_RESULT_OFFLOAD_LIMIT`/`TOOL_RESULT_PREVIEW`、advisor 内部截断 `MAX_RESULT_CHARS` 全部放宽——大输出（advisor 评审、大文件读取）不再被过早落盘/截断
- **轮末探索蒸馏异步化**：回合结束信号先行（TUI 状态栏立即恢复，不再等第二次静默 LLM 调用）；蒸馏 promise 挂 `agent._pendingDistill`，下一轮开头 await（摘要必在下一轮 LLM 调用前落位），退出前 bounded flush（≤5s）；`onDistilled` 回调触发压缩版落盘

### Removed

- **`sleep` 工具删除**：编程场景零真实使用（会话历史 0 次调用），且工具说明误导模型在同步工具（advisor/subagent）后 sleep 空等——白耗 10-300 秒；等待需求改走 bash 内联命令；内部速率限制/重试退避（`_rateHooks.sleep`）不受影响

### Fixed

- 工具输出落盘失败回退截断对齐 64K；旧阈值残留自动化断言（`MAX_RESULT_CHARS` 导出 + import 断言、helpers/run.mjs 边界匹配无残留）

## [0.12.42] — 2026-08-24

### Changed

- **工程模式发起权归用户**：设计评审只能由用户发起——agent 准备设计后只呈递+提醒「设计就绪」，不再自行调 advisor（此前 agent 可自行判断"讨论完了"直接提交评审并开发，属越权）；评审打回后每轮呈递发现+修复建议、用户逐条拍板再改，不再自行修完重送
- **交付 code review 改为自动流程节点**：eng-coder 返回后自动评审（不问用户）；工程模式下 guard 推回维持关闭
- 提示词注意力优化：核心规则开头立纲 + 结尾钉死 + 状态表补「Review fix loop」态；设计文档 ENGINEERING-MODE/WORKLOOP/PROMPT-DECOUPLING 同步

## [0.12.41] — 2026-08-23

### Added

- **git 工具最全扩充**：add（分文件）/push（带 remote/ref/tags）/tag/branch/checkout/restore/stash/fetch/pull/reset/revert/merge/cherry-pick + `workdir`（子目录/多 repo）；破坏性操作先非破坏快照
- **execute `scriptFile` + `nodeArgs`**：跑 workspace `.mjs` 文件（`node <script>` / `node --test` / `node --check`），不再只能 inline
- **子agent/advisor 显示使用的模型**（subagent/escalate/consult/advisor）
- 反向路由：git/execute/grep/ls/read/delete 描述 + discipline「Tool routing」全工具总表

### Changed

- `codemode.mjs` → `execute.mjs`（`codeModeTool` → `executeTool`，与 VS Code 对齐）

### Fixed

- `runGit` `.trim()` 剥掉 porcelain 前导空格导致 unstaged 被误分类成 staged
- VS Code `snapshotBefore` 破坏性 stash → 非破坏 `git stash create`+`store`

## [0.12.40] — 2026-08-23

### Fixed

- **`shrinkOversized` 数据丢失**：原地改共享消息对象会污染持久化的人读线（巨型粘贴内容被永久截断）——改为复制-on-write（机器线替换、人读线不动）
- 轮末探索蒸馏边界只在压缩**真重建**时重置（shrink 路径不再误重置）
- `createAgent` 补 `_emptyRetries` 初始化；删 advisor 分支无用 JSON.parse

## [0.12.39] — 2026-08-23

### Added

- **主 agent 委托策略**：`main` 把「广度探索 → explore 子代理（隔离上下文，逐步读/搜不进主历史）」「仅当即将立刻编辑时才自己 read」「coder 验证 = 读改动文件 + 跑测试」从建议升级为明确规则
- **历史卫生**：轮末 `summarizeRunExplorations` 把一轮内连续探索结果（read/grep/glob/ls/code_search/doc_search/repo_outline）LLM 蒸馏为 `[Exploration summary]`（机器线收缩、人读线全量不变）；压缩 `SUMMARIZE_PROMPT` 加「已改动文件清单 + 未决点/待办」两清单
- **编码纪律**：`discipline` 工作流程 + 调试策略要求用 `task` 跟踪；「改码前读文档」「中/小改后更新文档」嵌入 Workflow 各 tier 箭头序列

### Fixed

- 轮末探索摘要边界 `_runStartHistoryLen` 在压缩重建机器线后变 stale → 重置到 tail 起点

## [0.12.38] — 2026-08-23

### Added

- **对齐 thinworker 编程工具集**：新增 `file_ops`（move/copy/rename）、`process`（列进程）、`get_current_time`、`sleep` 四个内置工具，及 `tree`（递归目录树 + `depth`，对齐 thinworker `repomap`）；各工具描述带「Route to X instead of bash」反向路由
- **内部能力对齐 thinworker**：`grep` 加 `literal`/`ignoreCase`；`ls` 加 `filter`（通配符）；`bash` 加 `filter`（正则行过滤）；`git` 加 `show`/`rm`/`commit`/`push` 子命令 + `filter`；`verify` 加 `filter`/`workdir`
- **`execute` 工具重做**：由同步 vm 沙箱改为 `node --input-type=module --eval` 子进程——支持顶层 `await`、动态 `import()`（直接加载项目 `.mjs`）、原生 `console`/`fetch`，新增 `workdir`/`filter` 参数，保留 killable 超时（无限循环可被终止）；`exec-prelude.mjs` 提供 readFile/writeFile/glob/grep/log/require（路径隔离 workspace）
- **consult 指定子集模型**：`consult_start` 新增 `models` 选择器（`provider:model`/裸 provider/裸 model，大小写不敏感、去重保序）
- **模型规格更新**：新增 glm-5.3、deepseek-v4-flash-vision-exp；gpt-5.6/claude-5 收敛 `thinking=false`

### Fixed

- **apply_patch 多 hunk 错位**：同一文件多个 hunks 因前一段改变行数而错位应用、静默损坏——改为重扫上下文 + splice
- **git 写操作吞错**：`commit`/`push`/`rm` 改用 `runGitStrict` 返回 stderr + exit code，失败不再伪装成功；`show` 补 ref 校验（防 `-` 开头注入选项）
- **tool 补齐项加固**：`get_current_time` 补 weekday；`sleep` 防 NaN；`tree` 深度/计数校验、省略号单次、根目录报错；`log` 非法 count 回退默认

### Docs

- `docs/core/design/TOOLS.md` 注册表计数同步（含 ops/tree）
- Changelog backfill 0.12.36 / 0.12.33

## [0.12.37] — 2026-08-22

### Fixed

- **advisor 标签还原**：状态栏徽标与 /advisor 菜单项由 "GUARD" 显示名还原为 "ADVISOR"（内部配置字段 `advisor.guard` 不变，仅显示名）
- **SSE 流式 tool_calls 防御性合并**（docs/core/design/PROVIDER.md）：跳过 null/畸形元素并计数，按 index/id/name/tail 合并、补齐缺失 id、计数丢弃
- **Windows 剪贴板 BOM 防御**：UTF-8 输出后剥离前导 `\uFEFF`（IK9UWM 后续）
- **上下文压缩空安全**：`t.function?.name` 防 tool name 缺失

### Refactor

- **session.mjs 拆分**：`migrateHashLength` 抽到 `session-migrate.mjs`，文件回到 ≤500 行硬限内
- **/config embedding 保存重构**：`embeddingPatch()` 抽取 + `DEFAULTS` 导出（供单测）

### Prompt

- **确认纪律 carve-out**：system 补 doc/code 一致性例外——"改动前确认"门禁不适用于已确认任务的既有义务（文档跟码一致、记录刚做的决策、关闭 advisor 标记的文档缺口）

## [0.12.36] — 2026-08-22

### Docs & advisor

- **文档归属纪律 + advisor 设计评审增强**（规格 docs/core/design/AGENT-LOOP.md）：新建 `docs/README.md` 文档地图（板块→文档映射表 + 存量碎片"待合并（TODO）"标注 + 归属规则）；system 补文档归属纪律条款（写文档前先查地图定位所属板块——找到就改、不得为既有板块新建文件；确无归属才新建并登记；同一机制只在一处详述权威源、其余引用不复制）；thincoder-core/prompts/advisor-design.md 加第 7 维 **Document ownership**（与现有文档矛盾 🔴、该并入却新建/重复描述 🟡）与引用纪律（引用原文用精确 file:line、未核实标注 unverified）；design 提示词 fallback 删除转硬加载（`loadPrompt` 同 round1/2/3 待遇，缺失即抛错——静默降级会丢 Approval Signal 规则致评审无法批准）；messages.mjs design 分支 Instructions 补 Methodology compliance 维度、存在文档地图时注入 Document Map 段供归属检查对照。两端 prompts 保持 byte-identical、测试同步覆盖

## [0.12.35] — 2026-08-21

### Changed

- **advisor 开关语义重构**：评审能力恒启用——`advisor` 工具任何模式都可调用（删除 `advisor.enabled` gate，不再返回 "not enabled"）；开关语义收敛为 guard——收尾推回仅当 `advisor.guard === true`（默认 OFF，评审自愿调用，打开才强制）。工程模式行为不变（评审恒可用、guard 豁免）
- **`advisor.enabled` 废弃**：字段不再读写，存量配置不迁移——旧 `{ enabled: true }` 用户升级后不再强制评审（pre-release 约定，CHANGELOG 说明即可）；/advisor 菜单删除 "Advisor ON/OFF" toggle，Guard 成为唯一开关

### Prompt system

- **提示词借鉴增量（kimi-code 对照）**：explore 新增 Thoroughness levels 三档（quick 单点定向 / medium 默认适度并行 / thorough 全面分析且报告须列出搜索过什么与没找到什么）；main Delegate well 补委派 explore 时在 task 描述中指定彻底度（未指定走默认）；system 确认理解句补 "including the most important acceptance criteria"；subagent 工具 description 同步补彻底度说明。两端 15 个 prompt 文件保持 byte-identical（新增 CLI 侧比对测试防漂移）
- **开工前计划确认纪律**：system 追加无豁免纪律——任何写文件动作（write/edit/apply_patch/insert_after/delete/hashline_edit 及一切写文件的 bash）前必须纯文字复述理解+计划要点并等待用户明确确认（未确认/沉默/用户回复新问题或新要求 → 一律不动手；"这太明显了不用问"不是跳过理由；用户的新问题不是确认；需求变化后重新复述重新确认）；engineering 澄清完成后、写需求/设计文档前同样须把理解+计划文字化并等待确认。两端 15 个 prompt 文件保持 byte-identical（两端测试断言关键句）

## [0.12.34] — 2026-08-18

### Added

- **/rename 命令** — 改会话标题（renameSlot 双写，与 VS Code 共享）

### Fixed

- **/config 候选池 effort picker 显示真实枚举** — 从固定 min/low/medium/high/max 改为动态读 specForModel(model).reasoningEffortEnum；无枚举的模型跳过 effort 步
- **question 工具 options 防御** — LLM 误传对象时取 label 字段，避免渲染 [object Object]

## [0.12.33] — 2026-08-17

### Changed

- **撞轮数墙可无限继续**：subagent/飞刀/会诊统一经 continue 面板无限续（resume 保留 history，会诊继续重置墙钟；去掉 MAX_RESUMES）
- **MiMo 预置 provider**：按量付费(api.xiaomimimo.com/v1) + Token Plan(token-plan-cn.xiaomimimo.com/v1)，模型规格 mimo-v2.5-pro/mimo-v2.5（1M 上下文 / 128K 输出 / 深度思考）
- **环境变量配置源彻底移除**：THINCODER_* 回退全部删除，config.json 唯一配置源；空配置不再合成 deepseek 默认 provider
- **effort 枚举钳制 + qwen3.8-max spec 修正**（consult/escalate）

## [0.12.32] — 2026-08-16

### Fixed

- **会诊触发条款重构**（两轮会诊驱动的修复）：触发规则从飞刀段移入会诊段且自包含——功能请求语义（"会诊一下"触发、"consult the docs"不触发）+ 用户请求覆盖自主判断；consult_start 描述补对称触发句；飞刀段补 fly-in/口语变体
- **飞刀三个真实断链**（会诊发现，此前"代码在但真实跑必翻车"）：
  - 删墙钟看门狗——固定墙钟误杀正常但慢的手术（实测两个 max-effort 顾问读 5 个文件即撞 10min 墙）；完全依赖 turns + FETCH_TIMEOUT + 用户 Stop 直传
  - effort 枚举钳制——池 effort 越界不再让候选"起飞即死"，回退预设并标注
  - AUTO 传导对齐 subagent——headless 嵌入下父 autoApprove 正确放行子 agent 写操作
- **config 加载校验**：consultModels 池 provider 名必须存在于 providers[]，条目形状校验——静默运行时失败改为启动即报错
- **撞墙可继续（kimi-k3 飞刀）**：escalate 子 agent 撞 turn 上限后弹"继续?"（复用 onPermissionRequest，TUI 同款 y/n 面板），resume:true 续跑不重复注入任务、预算重置，上限 2 次；顺带修复 ContinueError e.turns → e.turn（原来打印 "undefined turns"）
- consult 死代码补 precheck（无 key 时明确失败回复而非原始 401）

### Docs

- CLI docs/core/design/CONSULTATION.md / docs/core/design/ESCALATE.md 文档地图收录、docs/cli/requirements/FEATURES.md 功能全览补齐（7→11 个）、README 会诊别名、checklist T2-T6 验收

## [0.12.31] — 2026-08-16

### Fixed

- **/config consult model picker**: adding a consult model now uses pickModelForSlot (provider AND model are both OPTION pickers, reusing /model's async-fetched model list) — was free-text for the model name
- **Prompt adaptation**: CLI main was missing the consult (会诊) + escalate (飞刀) sections — the CLI main agent did not know "会诊" meant consult_start. Ported both + added the 会诊 alias to consult_start's tool description

### Prompt system

- Attention optimization + cross-end consistency: split over-long sentences, fixed an escalate-timing contradiction (up-front ability judgment), unified Review discipline + advisor rounds — all 15 prompt files byte-identical with the plugin

### Docs

- docs/core/design/CONSULTATION.md + docs/core/design/ESCALATE.md design docs (CLI implementation differences vs the plugin)

## [0.12.30] — 2026-08-16

### New: 会诊 (consult) + 飞刀 (escalate) — full VS Code plugin parity

- `consult_start` / `consult_check` / `consult_stop`: several configured models run as parallel independent read-only consultants — each with its own TUI activity card, `main_history` access to the failure trail, arrival-order reply queue, stopped/terminated settle states, wall-clock watchdog
- `escalate`: fly in a stronger model for one expert implementation run — coder role, full write path, permission gate, mutations merge into the parent's verify/advisor guards, turn-cap reads as partial work, timeout reads as timeout
- Config: `agent.consultModels` ([{ provider, model, effort? }], up to 5, validated), `agent.consultTurns` (40), `agent.consultTimeoutMs` (600000)
- **/config now manages the consult pool**: list / add / remove models; per-model reasoning-effort is an OPTION picker (none/min/low/medium/high/max); consultTurns + consultTimeoutMs (entered in minutes)

### Discipline

- UI rule added: fixed-choice values must be OPTIONS (picker/menu), never free-text — free-text only for genuinely open-ended input

## [0.12.29] — 2026-08-16

### Fixed

- **Coder sub-agents (subagent role=coder) get verify + advisor** — CLI parity with the plugin's escalate diagnosis: the system prompt names both tools but the tool table only gave them to eng-coder; a coder sub-agent hit unknown-tool and self-verified via bash
- **Cache-audit follow-ups**: OS/cwd reminder injected once per process (was every run); interrupt-resume now re-grounds the time (was stuck on the pre-interrupt time); skills scan sorted deterministically (filesystem-dependent readdir order could byte-change the system prompt with zero content change)

## [0.12.28] — 2026-08-16

### Cache-hit-rate fix (user-reported low hit rate on session start)

- **Machine line (contextHistory) now keeps transient messages on persist** — every CLI invocation is a new process; the previous reals-only reload plus fresh re-injections (git/OS/outline/doc/memory/time) diverged at index ~1 → whole-prefix cache miss on the first request of every session. Resume now rebuilds a byte-identical machine line; new injections append at the tail
- Time reminder moved to the END of the message sequence (after the user input) — aligned with the plugin fix, robust against any future machine-line disk reload

### Fixed

- normalizeToolPairing early-return hole: toolById empty must not skip placeholder filling when assistant tool_calls are declared (dangling tool_calls 400 otherwise)

## [0.12.27] — 2026-08-15

- Time injection moved OUT of the system prompt into a transient per-run user reminder — system prompts fully static again (prefix caches hit across hours, not minutes); local time + IANA timezone at second precision; now covers ALL agent depths (subagents previously had no time grounding at all)

## [0.12.26] — 2026-08-15

### ACP extensions for thincoder-desktop (proposals ①②③④, all implemented)

- **① Session persistence**: every ACP turn end (success/cancel/failure — finally semantics) writes the session archive via saveSession; session/list / load / resume now have a real data source. Save is injectable and failures never break the queue
- **② Checkpoints**: checkpoint/create / checkpoint/list / checkpoint/restore ACP handlers; NON-git cwds now snapshot by full-directory copy (v2 layout, nongit meta) instead of silently returning null
- **③ Memory**: memory/list / memory/remove ACP handlers over the shared ~/.thincoder store
- **④ Custom provider headers**: provider.headers object in config.json merges into every LLM request (chat + /models); Authorization cannot be overridden; non-string values sanitized out

### Fixed

- Time injection vs prefix-cache conflict: system-prompt "Current time" is now MINUTE precision — byte-identical within the same minute so DeepSeek prefix caches still hit (was: seconds precision broke the cache every run)

## [0.12.25] — 2026-08-15

- Local time + timezone injected into every system prompt (main agent, subagents, advisor) — prepareRun appends `Current time: <local> (<IANA zone>)`; sessionStart was ISO/UTC and session-scoped, subagents had nothing
- thincoder-core/tool-docs/bash.md Windows guidance corrected: the shell is cmd.exe (NOT Git Bash) — &&/|| work, cmd built-ins, NUL not /dev/null, prefer node -e for complex logic

## [0.12.24] — 2026-08-14

### Added

- **glm-code provider preset** — the Zhipu GLM Coding Plan endpoint (`https://open.bigmodel.cn/api/coding/paas/v4`, glm-5.2, same key as GLM; server-side forced thinking).

### Fixed

- **Model specs synced with official vendor docs (verified 2026-08)** — DeepSeek v4 duals effort enum +low and cacheMode→auto; qwen3.x/max/plus maxOutput→131072 (qwen-plus was 32K).
- **Retired models dropped** — deepseek-chat/reasoner, kimi-k2, moonshot v1 (vendor shutdowns; unknown IDs fall back to the 128K default spec).

### Changed

- Repository URL → github.com/xinbo-tech/thincoder.

## [0.12.23] - 2026-08-13

- **修复** svg 图片毒化会话——read_image 读 svg 后以 image_url 进历史，Kimi 等视觉 API（全部仅支持位图）此后每轮请求 400 "unsupported image format"，会话永久卡死；现在发送时按格式净化：非 png/jpeg/gif/webp 的 image part 替换为占位文本，净化上移至 format dispatch 之前覆盖 openai/anthropic/google 全部通路，历史本身不改写（切回支持的模型/格式可恢复）
- **改进** read_image 对 svg 返回文本源码（svg 本是文本标记，任何模型可读，绕过 vision gate）；bmp 拒绝并提示转 PNG（无主流视觉 API 支持）

## [0.12.22] - 2026-08-13

- **修复** 缓存命中率对 Kimi 显示——usage 缓存字段归一化：Kimi/OpenAI 风格 `prompt_tokens_details.cached_tokens` 映射为 DeepSeek 风格 `prompt_cache_hit_tokens`，miss 由 prompt_tokens − hit 推导（此前 Kimi 的命中率永不显示）
- **安全** fetch 重定向目标做 SSRF 检查——3xx 可把公网 URL 跳进内网（重定向绕过）；相对 URL 正确解析、仅 http/https、私网/元数据拦截
- **新增** Tavily 结构化搜索（可选）——config 配 `websearch.apiKey` 后 `websearch` 走 Tavily API（稳定 JSON，不再依赖 Bing 页面结构）；无 key 回退 Bing 抓取，零门槛不破坏

## [0.12.21] - 2026-08-13

- **修复** 恢复会话大量重复 "❯ ThinCoder:" 标签——history 按每次 LLM 调用存一条 assistant 消息（一个 turn 多段），恢复时每段都渲染了标签；现在只在 turn 开始渲染一次，跨页懒加载边界状态正确保留
- **改进** 恢复保真度：完整工具结果（不再一行摘要）+ reasoning 思考流以 dim 行恢复（超长自动折叠）——恢复后的会话与退出前基本一致；首帧渲染实测约 50ms

## [0.12.20] - 2026-08-13

- **修复** TUI 恢复旧 display 快照导致"看不到最新消息"——display 字段彻底废弃（saveSession 不再写、loadSession 不再读），恢复永远从 history 重建；配合 VS Code 端 0.1.5 的清空，跨端会话漂移根治
- **新增** TUI 懒加载历史恢复：启动只物化最近 200 条消息（8000+ 条会话不再冻结启动），PgUp 到顶按 50 条/页加载更早历史，scroll 补偿保持视觉位置
- **新增** question 选项列表末尾追加"✍ Custom answer…"——选中切自由输入，用户可补充/修正 AI 的预设选项
- **重构** execute 工具移除假沙箱：require()/process 全可用（bash 本就能触达任意 Node API，拦 require 只会误导模型）；移除动态 import 拦截与 SSRF 私网拒绝；保留 timeout / cwd 约束 / 输出上限等工程保护
- **改进** 工程模式 prompt：新增提问风格指引（默认开放式自由文本，选项仅用于有限枚举）；审查修复 5 处（需求优先步骤、designToken 仅走参数、用户审批呈现 advisor 发现、澄清完成判据、advisor 重试 3 轮上限）

## [0.12.19] - 2026-08-11

- **重构** bash 工具安全模型：移除全部破坏性命令文本拦截（rm -rf / DROP TABLE 等）——文本匹配是安全剧场（恶意模型可绕过、误伤正常操作），真实防线 = 审批层（autoApprove）+ 快照（gitGuardSnapshot / checkpoint），与 env 透传、git"快照后放行永不拦截"统一
- **新增** 危险命令标注（detectDanger，参考 kimi-code）：recursive-delete / sudo / pipe-to-shell / dd / mkfs / 裸设备 / chmod 777 / fork bomb 在 TUI 与 ACP 审批面板红色标注——只提示不拦截，帮人做审批决策；引号感知（commit message 等纯文本不误标，反引号内容保留）
- **文档** docs/core/design/TOOLS.md 安全边界同步（零文本拦截 + 危险标注）

## [0.12.18] - 2026-08-10

- **修复** Qwen 路由等代理的模型 ID（如 `kimi/kimi-k3`）跳过 `reasoning_effort` 参数——路由可能误处理该参数导致空回复

## [0.12.17] - 2026-08-10

- **修复** `kimi/kimi-k3`（Qwen 路由前缀 ID）模型规格匹配 — 正确继承 kimi-k3 的 1M 上下文 / 131K 输出 / 多模态

## [0.12.16] - 2026-08-10

- **修复** 非 SSE JSON 响应被误判为错误（HTTP 200 + tool_calls 的合法 JSON 响应现在正确解析，而非报 "Response is not SSE"）
- **改进** API 错误信息可读性：非 SSE 错误响应包含 HTTP 状态码 + 具体错误原因

## [0.12.15] - 2026-08-10

- **改进** API 错误信息可读性：非 SSE 响应预拦截，提取 HTTP 状态码 + 具体错误原因（替代原来模糊的 "Response is not SSE"）

## [0.12.14] - 2026-08-10

- **修复** 小终端 permission 面板挤出输入框（layout 溢出补偿新增 permission 压缩）
- **修复** iTerm2 Ctrl+C 键盘协议序列泄漏（stdin 剥离未处理的 CSI u 序列）
- **修复** eng 模式 advisor token 正则错配（改用完整 token 构建正则，与 prompt 格式一致）
- **修复** 输入框 ↑ 键历史导航草稿丢失（进入/编辑历史模式时扩容草稿保护）
- **重构** key-handler 拆分搜索模块（key-handler-search.mjs）
- **文档** 架构文档计数/模块/状态同步更新

## [0.12.13] - 2026-08-08

评审机制全面重构（用户驱动的三轮决策）：

- **prior 硬解析移除**：收敛轮注入上一轮评审的完整原文（模型直接理解），删除表头匹配与 all-clear 短语两类"字符串解析 LLM 输出"的脆弱机制
- **评审触发范围收缩**：评审只跟代码修改绑定——bash/git 等副作用工具不再触发多余评审轮（评审后读日志/清理临时文件不再要求重复评审）
- **thincoder-cli/AGENTS.md 文档地图**：需求基线声明（REQUIREMENTS + 设计文档 + 对话背景）+ docs/design/ 27 份文档分组清单，评审者按地图定位需求文档
- **项目根发现**：多项目工作区从评审范围定位子项目 thincoder-cli/AGENTS.md（工作区元地图不遮蔽）；修复混合路径分隔符误判
- **收敛体共享模块**：round 2+ 消息构建单一来源；空回复/纯工具输出不再冒充评审记录

## [0.12.12] - 2026-08-07

- advisor 记录按真实时序落盘（timeline）、markdown 表格 render-before-measure 对齐修复（含 heading 多行/双重粗体）、requirements 兜底、评审结论可用性提示
- 双线消息历史（人读线 + 机读线）、压缩只作用于机读线、机读消息不进人读线
- 临时文件（tmp-*）不触发 advisor guard；config.mjs 加固（spec 预排序、providers 守卫、saveConfig 写副本）
- VS Code 扩展发布准备（marketplace 元数据、.vscodeignore、vscode-mock 依赖修复）

## [0.12.11] - 2026-08-05

- subagent 按类型配置模型（`/submodel` + `subagentModels`）
- 可配置 bash shell（`/shell platform` 切换）
- 其他稳定性与体验改进

## [0.12.10] - 2026-08-05

- 代码质量梳理：清理未使用的导出、advisor 计时器与静态导入修复、复评不再因旧会话数据误报

## [0.12.9] - 2026-08-04

- 提示词体系质量梳理：移除工程模式与 advisor 的冲突、交付评审语义修正

## [0.12.8] - 2026-08-04

- pending-task 推回最多触发一次（消除无界完成循环）

## [0.12.7] - 2026-08-03

- 折叠可读性修复（主输出/思考永不折叠）、窄终端宽表格裁剪

## [0.12.6] - 2026-08-02

- checkpoint v2、git 破坏性命令保护、鼠标支持、长消息折叠、bash 行为约束

## [0.12.5] - 2026-08-01

- 行内代码下划线样式

## [0.12.4] - 2026-08-01

- 压缩统一规范、Kimi For Coding、Ctrl+C 双重确认、空响应重试、markdown 渲染修复

## [0.12.3] 及更早

v0.12.x 早期版本、v0.11.x、v0.8.x、v0.7.x 与 v0.2–v0.6 系列——完整历史见 [git 提交记录](https://gitee.com/shanghai-xinbo/thincoder/commits/main)。
