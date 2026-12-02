# 公共槽（PROMPT-COMMON）· 设计

> 需求装配面 = `docs/core/requirements/PROMPT-SYSTEM.md` §3 第二槽；产品定性 = `docs/core/requirements/PROJECT.md` §5.4；三观落点 = `docs/core/requirements/PHILOSOPHY.md` §5。
> 相邻设计档：装配、锚文法、极简展开 = `docs/core/design/PROMPT-SYSTEM.md`。本档不复制那些机制。
> 现况对照：`thincoder-core/prompts/common.md`（2026-11-26 四组重排后）、`thincoder-core/prompt-overlays.mjs` 的 `SCENARIO_SLOT_FILES` 与 `assemblePrompt`、`thincoder-core/prompt-files.mjs` 的 `expandKnowledgeTopics`。

## 1. 定位

`common.md` 是编号第二槽。每个登记在 `SCENARIO_SLOT_FILES` 里、值不是 `null` 的场景都装它：`engineering`、`normal`、`eng-coder`、`eng-designer`、`explore`、`coder`、`plan`、`tester`。`consult` 键值为 `null`，advisor 不在表内，这两面不装 common。

产品主链经 `assemblePrompt(scenario, mode)`（`thincoder-core/agent/setup.mjs` 的 `prepareRun` 传入会话 `mode`）。展开器 `expandKnowledgeTopics` 覆盖全部非空槽位文件（不含锚的槽原样透传，`expand=lazy` 与 tiny 下锚行原样保留）。

模块顶层导出 `COMMON = expandKnowledgeTopics(SLOT_CONTENTS["common.md"])` 不传 `tiny`，等于完整档展开。`agent.mjs` 再出口它，本档自身零消费；会话提示词不走这条常量——槽字节与知识主题各自的读取时机见 `docs/core/design/PROMPT-SYSTEM.md` §1「槽母版的读取时机」，本档不复制。

母版按四个顶级组排：概念与术语、行为准则、工作流程、工具与系统边界。组标题是 `# 一、` 到 `# 四、`；义务仍各占一个 `##`，不按时点并节。知识锚节在第一组，且排在文件里第一条真锚之前。

## 2. 现况清单

母版 4 个组标题、24 个 `##` 节、15 条独占行知识锚。节正文是常驻：完整档与 tiny 都保留。锚按 `expandKnowledgeTopics`：无键或 `expand=inline` 在完整档内联主题正文；`expand=lazy` 与 tiny 都把锚行原样留下，主题经 `knowledge get` 取回。锚只解析 `prompts/knowledge`（`loadKnowledgeTopic(..., { promptOnly: true })`）。

标题收名：`## 术语：模型轮与会话轮` → `## 术语`；`## 知识库与 knowledge 工具：方法与约定的唯一出处` → `## 知识锚`。其余常驻节标题与重排时一致。

行序与盘上 `common.md` 相同。

| # | 盘上 | 形态 | 完整档 | tiny |
|---|---|---|---|---|
| 1 | `# 一、概念与术语` | 组标题 | 标题 | 同左 |
| 2 | `## 术语` | 常驻节 | 作用与义务（含所以然）+ 十一词表（原义与本项目规则写在同一格；需求/设计标状态档，批次档标流程档；过程不能进状态档，含所以然；查文档读状态档不读流程档当依据；设计格写规格不写函数体/逐步算法；单元格写开发中加的都是这一类；集成格写测什么由用户按业务规划提出） | 同左 |
| 3 | `## 知识锚` | 常驻节 | 认锚与按锚 `get`（含讲形态的行内 `{{knowledge:<id>}}`，不是锚；不写 `expand=` 键，不列三个动作） | 同左 |
| 4 | `# 二、行为准则` | 组标题 | 标题 | 同左 |
| 5 | `## 语言` | 常驻节 | 跟用户同语言；不翻译代码面；仓库产物按项目约定；长枚举用真实列表或表格，不用行内 `·` 串联 | 同左 |
| 6 | `## 成文规则沉默时的原则` | 常驻节 | 义务：八条公共三观 + 活规则（无「宁可多说」） | 同左 |
| 7 | `{{knowledge:decision-quality}}` | 锚，无键 | 方法：选项冲突与成本次序；不重写清单里的三观 | 锚行原样 |
| 8 | `## 指令优先级 —— 冲突时，按这个次序，从高到低` | 常驻节 | 五级次序 + 打架时怎么裁 | 同左 |
| 8b | `## 动手前先想清下一步` | 常驻节 | 首轮与每次工具结果后先停一拍推演下一步（核对结果与证伪换向 / 独立只读信息并发查齐 / 外部软件、框架、引擎、模型、驱动或云服务异常及本地解释不了时首轮并行上网查社区 issue 与官方文档，有 MCP 搜索直接用 MCP / 写盘前先确认原有需求、原有设计与完整源码均已充分理解，再想清改点、影响面与验收命令；开思考落思考流，未开思考在调用前简述意图） | 同左 |
| 9 | `## 每个断言都要核，否则标 \`unverified\`` | 常驻节 | 义务：四步与产物形态；数字同法 | 同左 |
| 10 | `{{knowledge:evidence-discipline}}` | 锚，无键 | 方法：来源层级、路标、书面证据下限、检查细目；不重写四步 | 锚行原样 |
| 11 | `## 停下并报告` | 常驻节 | 停下、不悄悄缩交付 | 同左 |
| 12 | `## 禁止用测试锁变更` | 常驻节 | 不锁文本/位置/个数，锁行为 | 同左 |
| 12b | `## 读代码要读完整文件，不靠碎片拼凑` | 常驻节 | 要理解/排查/修改的源码一律用 `read` 读入完整文件（默认不切小段）；严禁用 `bash`（`node -e fs.readFileSync`/`python -c`/`sed`/`head`/`tail`/`cat`/`Get-Content`）切片读码；`repo_graph`/`grep`/`code_search` 只做定位与全景图谱，定位后读完整源码；所以然=读碎片会漏掉文件级约束、状态初始化/复位与上下游调用链 | 同左 |
| 13 | `## 改文件只用编辑工具` | 常驻节 | 改文件内容走磁盘写工具；改一处和改一批一样；抄原文只从 read；grep 只定位（显示会把特殊字符变成 ??）；所以然=字符集几乎必写坏 | 同左 |
| 14 | `## 文档写作用语义合并` | 常驻节 | 义务：自己写；指针形 `docs/… §N`「节名」与 `doc:`；不用行号（含所以然）；编号随文档名 | 同左 |
| 15 | `{{knowledge:document-writing}}` | 锚，无键 | 方法：失效必删、自足、依据；不重写指针形与「改文件只用编辑工具」 | 锚行原样 |
| 16 | `## 产品安全` | 常驻节 | 义务：配置可写；先可用再安全 | 同左 |
| 17 | `{{knowledge:product-security}}` | 锚，无键 | 方法：配置界面细则与安全②–⑤；不重写「先可用」 | 锚行原样 |
| 18 | `# 三、工作流程` | 组标题 | 标题 + 四步总览（需求、设计、开发、测试；设计写结构与契约；规模只改写多少；这一批里三面一起改完；谁干活按模式纪律） | 同左 |
| 19 | `## 动盘之前先开帐起批` | 常驻节 | 完整档提示开批、三面同轮与评审收口；`tiny` 跳过过程仪式专注高速闭环 | 同左 |
| 19b | `{{knowledge:batch-before-write}}` | 锚，无键 | 内联 `batch-before-write.md`（开帐起批 / 三面同轮 / 评审收口及所以然） | 锚行原样 |
| 20 | `## 先查文档再动手` | 常驻节 | 先问 `manifest` 取需求层和设计层；`read` 这两层，不读批档当依据；只搜不读不算（含所以然） | 同左 |
| 21 | `## 测试只跑这一处相关的` | 常驻节 | 改动内只跑相关单测；全量是收口或发布的闸（含所以然与 F2 原句） | 同左 |
| 22 | `## 改动内写单元测试，不往集成里塞` | 常驻节 | 开发中加的都是单元测试；集成测什么由用户按业务规划提出（含所以然） | 同左 |
| 23 | `## 碰到问题先搜，不等提醒` | 常驻节 | 碰到问题先打开搜索工具，不闷头脑补也不闷头本地盲试；用户没要求也搜；明确外部软件/引擎/模型/驱动/系统异常、性能调优与本地信息解释不了或连续 2 轮探针未定位时必须主动上网搜（可与本地取证并行，工具表有 MCP 搜索工具时直接优先调 MCP）；不拿训练记忆当已记下（含所以然） | 同左 |
| 24 | `## 回答之前先查` | 常驻节 | 开口前先查文档；已有答案不再问；干活前读文档指向 `## 先查文档再动手` | 同左 |
| 25 | `{{knowledge:doc-lookup}}` | 锚，无键 | 内联 `doc-lookup.md`（问或答之前 + 动手查哪些面） | 锚行原样 |
| 26 | `## 业务门` | 常驻节 | 门不过就拒，失败不得装成成功 | 同左 |
| 27 | `{{knowledge:business-gates}}` | 锚，无键 | 内联 `business-gates.md` | 锚行原样 |
| 28 | `## 项目状态用 \`manifest\` 工具` | 常驻节 | 只问工具；五个顶层键 + 日常 `docRoot` 子键；查文档之前先问本工具；路径从 `read` 取（含所以然）；不写谁能写谁不能 | 同左 |
| 29 | `{{knowledge:tool-manifest expand=lazy}}` | 锚，lazy | 锚行原样 | 锚行原样 |
| 30 | `## 批档与台账：任务生命周期管理的核心` | 常驻节 | 这一轮记批档，去向记台账（开工动作见第 19 行） | 同左 |
| 31 | `{{knowledge:project-records expand=lazy}}` | 锚，lazy | 锚行原样 | 锚行原样 |
| 32 | `{{knowledge:batch-cycle-register expand=lazy}}` | 锚，lazy | 锚行原样 | 锚行原样 |
| 33 | `{{knowledge:tool-batch expand=lazy}}` | 锚，lazy | 锚行原样 | 锚行原样 |
| 34 | `{{knowledge:tool-ledger expand=lazy}}` | 锚，lazy | 锚行原样 | 锚行原样 |
| 35 | `## 文档体系评估` | 常驻节 | 旁路：用目标项目自己的尺，不改造 | 同左 |
| 36 | `{{knowledge:documentation-evaluation expand=lazy}}` | 锚，lazy | 锚行原样 | 锚行原样 |
| 37 | `# 四、工具与系统边界` | 组标题 | 标题 | 同左 |
| 38 | `## 工具路由` | 常驻节 | 核心 4 条工具路由红线（读写查找 / 执行与 git / 联网与并行 / 删除与不可逆） | 同左 |
| 39 | `{{knowledge:tool-operations expand=lazy}}` | 锚，lazy | 锚行原样 | 锚行原样 |
| 40 | `## 上行通道` | 常驻节 | 决定级问题用 `notify_parent`；父侧的任务就是裁决 | 同左 |
| 41 | `{{knowledge:upstream-protocol expand=lazy}}` | 锚，lazy | 锚行原样 | 锚行原样 |
| 42 | `## 系统接口 —— 各角色读到的提醒字段` | 常驻节 | 节正文 | 同左 |

计数：组标题 4；常驻节 26；完整档内联锚 7；两档都原样的 lazy 锚 8（`tool-manifest`、`project-records`、`batch-cycle-register`、`tool-batch`、`tool-ledger`、`documentation-evaluation`、`tool-operations`、`upstream-protocol`）；tiny 下 15 条锚均原样。第一条真锚是 `decision-quality`，在知识锚节之后。

行为准则四对按 `PROMPT-SYSTEM.md` §8.4 义务/方法分家：常驻 `##` 只宣告义务（tiny 也在场）；紧接的无键锚承载方法。主题不重写常驻已写的步骤或三观。

四对：成文规则沉默时的原则 → `decision-quality`；每个断言都要核 → `evidence-discipline`；文档写作用语义合并 → `document-writing`；产品安全 → `product-security`。

工作流程组标题下是四步总览：需求、设计、开发、测试。设计步写结构与契约，不把代码誊进设计档。规模只改变写多少，不改变走几步。

紧接四节：`## 动盘之前先开帐起批`（开工三句，零链豁免不写在旁边）、`## 先查文档再动手`（先问 `manifest`，读需求档和设计档，不读批档当依据）、`## 测试只跑这一处相关的`（改动内相关单测，全量是收口或发布的闸）、`## 改动内写单元测试，不往集成里塞`（开发中加的都是单元测试，集成由用户按业务规划提出）。谁干活、哪一步怎么卡住按模式纪律。

后面六节是共用面，不是四步的替身。其中 `## 碰到问题先搜，不等提醒` 管仓外上网搜、不等用户开口。文档体系评估在自己那一节标成旁路。

盘上没有带 `expand=inline` 键的锚行；无键与 `expand=inline` 在展开器里同义。

## 3. 边界

- 锚文法、键段闭集、坏锚扫描、极简不校验键段 = `PROMPT-SYSTEM.md` §2。
- 无条件规则怎么写进 common = 同档 §8.4。
- 工程主 agent 句式契约 = 同档 §10。
- 本档不规定各知识主题正文。
