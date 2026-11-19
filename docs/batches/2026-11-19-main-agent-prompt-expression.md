# 2026-11-19 · main-agent-prompt-expression
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-19 · 来源 = 用户 2026-11-19：「那先从这个角度改吧。」；开工原话：「开工」。。
> 台账 = #2565（PROMPT-SYSTEM · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-19
批起 sha = b3ea618a4d638e55b663e34815337a12a1be73cf
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

## 需求裁定与边界

- **覆盖账 = #2565**。
- **已定决定**：本批只改工程主 agent 最终装配文本的表达方式，不借机增删义务 · 用户原话：「那先从这个角度改吧。」 · 时间：2026-11-19。
- **已定决定**：范围包括 slot 1、slot 2、slot 3；其他角色专属档不改，共享档可改但须核对其余消费者 · 用户原话：「我们先把目光集中在工程模式主agent提示词上，先解决这个。」 · 时间：2026-11-19。
- **已定决定**：表达方式从判例汇编改为可直接执行的规则；动作前置、例外分开、减少符号密度、删除编辑性自语 · 用户原话：「那先从这个角度改吧。」 · 时间：2026-11-19。
- **边界**：不新增规则，不删除义务，不迁移正文，不改装配器、工具 schema 或流程代码，不设体积硬指标。
- **共享面**：`common.md` 与 `discipline-engineering.md` 可被本批处理，但每笔须保留其他消费者仍需的义务。
- **授权**：用户「开工」启动本批设计；本批没有登记整批自动推进，设计评审点火仍待用户发话。

## 开批前研究

- 库内 = 已查：`doc_search` 查询「persona-engineering 主 agent 提示词 常驻 提示词系统 体积 精简 设计 约定」→ 命中 `docs/core/requirements/PROMPT-SYSTEM.md` 与 `docs/core/design/PROMPT-SYSTEM.md`，并实读两档。
- 现行装配 = `PROMPT-SYSTEM.md` 需求 §3 固定 persona → common → discipline → subagent-base；§5 规定完整档内联 `prompts/knowledge`，`core/knowledge` 仅按需查询。本批不迁移，故不碰这两条机制。
- 标准 = 已读 `docs/core/standards/METHODOLOGY.md`：F2-2 要求需求可验收，F2-6 要求对齐现行先例，§8 禁止用“某句话仍在场”代替行为验证。
- 标准 = 已读 `docs/core/standards/CODE-TIER.md` §1：文档长度不触发代码拆分判据；本批不设文档行数或体积门。
- 台账合并扫描 = `batch create` 回执：PROMPT-SYSTEM 面未决 0 行；无同面条目可绑定或撤销。
- 库外 = B 类：改动面 = 工程主 agent 提示词与项目需求/设计档；外部断言 = 零，不调用外部 API、不修改依赖、不涉及协议或版本行为。

## 设计必须回答的问题

1. 如何把每个现有义务映射到短而直接的句式，并证明没有新增或消失的义务。
2. 如何处理 slot 2/3 的共享消费者，避免主 agent 改写静默改变子代理规则。
3. 如何验证最终装配的槽位、顺序、工具集合和关键行为边界不变。
4. 如何检查编辑性自语、例外嵌套和符号混用，而不把“某句话存在”误当行为验收。

## 用户补充裁定

- **已定决定**：清除提示词讨论自身的内容，包括编辑史、版本比较、对既有句子的评注和“本文件/本条规则如何形成”的说明 · 用户原话：「提示词讨论自己的要清除」 · 时间：2026-11-19 12:58。
- **已定决定**：规则含义必须直接写在提示词正文，不靠外链补全；链接不得成为理解或执行规则的前提 · 用户原话：「不要靠外链」 · 时间：2026-11-19 12:58。
- **边界说明**：机器坐标仍可使用，例如批次段号、工具参数名和代码符号；它们用于定位当前工作对象，不是把规则含义交给另一份文档。
- **设计处置**：设计席须逐处区分“正文自足的执行坐标”与“依赖外部文本才能理解的规则引用”；后者删除引用并把必要义务直接写清，无法无损改写的停点上报。

## 第 1 轮评审后的设计修订裁定

用户已用「开工」授权本轮设计修订，不是提示词实施。

Suggestion 列是评审席的建议，执行者是 eng-designer；主 agent 已逐条裁定采纳第 1、3、4、5、6 项，第 2 项判为不适用产品分支判据。按发现编号 1 至 6 处理，报告须写“编号 → 改动”，给出文件路径、章节和改后原句。本轮不做提示词正文、测试代码、装配器或其他需求档改动。

| 评审编号 | 裁定 | 必须修订的内容 |
|---|---|---|
| 1 | 采纳，坐标纠正 | 实际命中在 `test/integration/tool-description-tiers.test.mjs` 的 CLI 50-5：`assert.ok(system.includes("eleven entry tools"), "工程纪律段讲十一把入口工具")`。设计须把该散文断言改为结构或行为断言，并登记 CLI 50-5 的修改；不得再把不存在的 `prompt-composition.test.mjs` 当证据。另一条 `In engineering mode, follow design-before-code` 在 `test/` 已查无。 |
| 2 | 保留原设计 | §10.5 的停止上报是文档改写停点，不是业务输入分支。补充一句区分即可，不删除停点。 |
| 3 | 采纳 | 补最近的“表达改写”先例；若无可复用先例，写明实际查过的提示词档、设计档和搜索词，结论用“已查无”，不得拿装配先例冒充改写先例。 |
| 4 | 采纳 | 补公共源勘察对象与结论；先读项目声明，未声明公共源就写清该事实，不使用“无相关结论”的空断言。 |
| 5 | 采纳 | 新单测档尚无改前长度，禁止伪造档位结论。写明落盘后用批档收口门读取内容行数，超阈值时当场分拆；不以估算值作判据。 |
| 6 | 采纳 | 基线比较对象改为结构投影：槽顺序、装配消息序列的角色与来源、知识锚与别名、工具名及完整 schema、非目标档哈希。目标提示词正文允许变化，禁止要求全量正文相等。 |

### 第 1 项的设计边界

CLI 50-5 用例保留，但改写其断言，不删除业务覆盖。优先复用该用例已有的写门章节唯一性、拒绝规则存在性和工具 schema 不变断言；若这些已覆盖原断言的保护目的，删除重复的散文正向断言，不制造新的散文锚。

## 父侧全量集成后的修复轮

父侧实跑结果：结构单测 3/3、CLI 50-4/50-5 为 2/2；全量集成 229/230，唯一失败为 CLI 50-1。

失败断言位于 `test/integration/tiny-mode.test.mjs` 的 CLI 50-1，原句为 `tiny.system.includes("When the method or a tool convention is unclear, query before acting")`。该句是直接、明确的查询时机规则，不属于应删除的编辑自语或历史叙事。

修复计划：在 `common.md` 的「Knowledge topics」恢复这句查询时机规则，不改测试、不改其他提示词、不新增义务。

本轮由 eng-coder 执行修复；主 agent 已完成失败定位并裁定采用上述最小修复。按编号 1 处理，报告写“1 → 恢复位置与原句”，并复跑 CLI 50-1。本轮不做其他措辞调整、不改 CLI 50-1、不改装配器或工具 schema。

## §2 批次任务与设计（eng-designer）
**状态行**：设计完成

## 覆盖条目与边界

- 覆盖账 = #2565，对应 `docs/core/requirements/PROMPT-SYSTEM.md §10`「表达形式」全部规则与验收。
- 目标是工程主 agent 最终装配的前三槽可直接执行、正文自足，不增删义务。
- 最终文本包括 `common.md` 内联的知识主题。`thincoder-core/prompt-overlays.mjs` 的 `assemblePrompt` 对 `common.md` 调用 `expandKnowledgeTopics`，所以只改三个槽母版不能覆盖最终文本。
- 不新增规则，不删除义务，不迁移正文，不改装配器、工具 schema 或流程代码，不设体积硬指标。除本设计登记的 `CLI 50-5` 断言修订外，不改其他集成用例。
- 不改其他角色人格、普通纪律、第四槽、consult 或 advisor 独立基底。共享 `common.md` 与知识主题可以改，但必须保留所有消费者义务。

## 设计档落点与勘察

- 长期规则已落在 `docs/core/design/PROMPT-SYSTEM.md §10`「工程主 agent 的表达契约」。
- 最终文本范围与知识内联 = design §10.1「最终文本的来源」；结构和协议不变量 = design §10.2「结构与协议不变量」；逐义务双向对照 = design §10.3「义务对照单位」。
- 句式、判例和编辑性自语处置 = design §10.4「句式与内容处置」；正文自足与机器坐标 = design §10.5「正文自足与坐标」；共享消费者 = design §10.6「共享文本的消费者」；验证 = design §10.7「验证方式」。
- 装配先例 = `thincoder-core/prompt-overlays.mjs` 的 `SCENARIO_SLOT_FILES` 与 `assemblePrompt`。名称沿用现有槽文件、`expandKnowledgeTopics`、`prepareRun`，不新建装配或验证机制。
- 表达改写先例 = 已查无：实读 `thincoder-core/prompts/persona-normal.md`、`thincoder-core/prompts/discipline-normal.md`、`docs/core/design/PROMPT-FIXTURE.md` 与 `docs/core/design/TESTING.md §13`「测试纪律的提示词契约」。`doc_search` 查询「提示词 表达改写 动作前置 判例 编辑性自语 正文自足 共享消费者」「prompt expression rewrite actionable rules editorial self reference precedent」「工程模式 主 agent persona common discipline 提示词 表达契约」，只命中本批需求、设计及机制文档，未找到可复用的既往表达改写设计。装配先例不冒充表达改写先例。
- 公共源勘察 = `PROJECT-MANIFEST.json` 的 `index.publicRepos` 声明 `../.thincoder` 与 `../thincoder.com`。上述查询及「engineering main agent prompt writing rules self contained shared consumers」均未命中这两个公共仓的文档，结论记录为实际查询结果，不写空泛的“无相关结论”。
- 勘察已实读三份槽母版、全部内联知识主题、装配代码、需求、标准、`test/RTM.md` 与相关集成测试。`docs/core/design/prompts` 无匹配文件，不存在第二份中文设计镜像需要同步。
- 测试坐标核对 = `test/integration/tool-description-tiers.test.mjs` 的 `CLI 50-5` 含 `assert.ok(system.includes("eleven entry tools"), "工程纪律段讲十一把入口工具")`；`In engineering mode, follow design-before-code` 在 `test/` 已查无，不登记该不存在断言的修改。
- 台账核对 = #2565 是唯一在途同面行；`PROMPT-SYSTEM.md` 查询到的其余同板行均为归档状态，没有需要本批合并或撤销的未决行。
- 数据事实核对 = 无需要从业务数据取值才能判断的主张；消费者、锚、测试和文件范围均可由代码与文档直接核实。

## 实施动作表

| 动作 | 落点 | 预期结果 | 理由 |
|---|---|---|---|
| 先采集基线，再允许任何提示词写入 | 本批单测的 capture 模式与 `.thincoder/tmp/main-agent-prompt-expression-before.json` | 保存槽顺序、装配消息序列的角色与来源、知识锚与别名、有序工具名和完整参数 schema、非目标档哈希；目标正文不参与前后全量相等比较 | `prompt-overlays.mjs` 在模块级缓存槽文本，同进程先存后改不是有效前后对照 |
| 逐节建立义务清单 | 三份槽母版与全部内联知识主题 | 每条原文标出动作、条件、结果、例外、协议字面量和消费者 | 先拆义务才能证明没有增删，不能靠通读印象 |
| 在原章节改写工程人格 | `thincoder-core/prompts/persona-engineering.md` | 动作前置，正常路径与例外分开，权限、点火词、流程门和固定格式不变 | 这是第一槽，含大量授权例外和内部坐标 |
| 在原章节改写公共母版 | `thincoder-core/prompts/common.md` | 共享协作规则更直接，普通与工程消费者义务不变 | 第二槽被所有主会话和子代理共享 |
| 逐份改写内联知识主题 | 下表所列 `thincoder-core/prompts/knowledge/*.md` | 完整档与 `knowledge get` 得到同一份新正文，锚和别名不变 | 这些主题装配后就是第二槽，同时也是查询结果 |
| 在原章节改写工程纪律 | `thincoder-core/prompts/discipline-engineering.md` | 流程、门槛、枚举、固定标记和验证义务不变 | 第三槽同时供工程主 agent、eng-coder、eng-designer 使用 |
| 逐处分类文档引用 | 上述全部正文 | 规范引用删除并自足；机器坐标和执行对象保留 | 用户要求不靠外链，但不是删除所有路径 |
| 删除编辑性材料 | 上述全部正文 | 编辑史、版本比较、写作过程和规则自评消失；判例中的独特条件被保留 | 删除对象是表达材料，不是义务 |
| 做正向、反向和共享消费者对账 | §5 义务对照表 | 每条原义务有新位置，每条新义务有原来源，每个共享条目列出消费者 | 单向对照查不出新增义务 |
| 做结构验证和行为走查 | 本批单测、§5 走查表、父侧收口回归 | 装配与工具契约不变，读者仅凭新文得到同一动作 | 文本存在和字符减少都不能证明行为保持 |
| 修订写门集成断言 | `test/integration/tool-description-tiers.test.mjs` 的 `CLI 50-5` | 删除 `assert.ok(system.includes("eleven entry tools"), "工程纪律段讲十一把入口工具")`，保留既有结构与 schema 断言，不新增散文锚 | 同用例已核对写门章节唯一、拒绝规则在场、十一把工具的键与 `required`，并比较 normal 与 engineering 的完整 `input_schema`，覆盖该重复散文断言的保护目的 |

## 受影响文件

| 文件 | 本批处置 | 消费者或说明 |
|---|---|---|
| `docs/core/requirements/PROMPT-SYSTEM.md` | 主 agent 已写 §10，实施席不改 | 本批需求来源 |
| `docs/core/design/PROMPT-SYSTEM.md` | 设计席已写 §10，实施席不改 | 长期表达契约 |
| `thincoder-core/prompts/persona-engineering.md` | 只改各节表达 | engineering 主会话 |
| `thincoder-core/prompts/common.md` | 只改各节表达，保留全部知识锚 | tiny、normal、engineering、eng-coder、eng-designer、explore、coder、plan、tester |
| `thincoder-core/prompts/discipline-engineering.md` | 只改各节表达 | engineering、eng-coder、eng-designer |
| `thincoder-core/prompts/knowledge/doc-lookup.md` | 只改正文，保留首行别名 | 完整档消费者与 `knowledge get` |
| `thincoder-core/prompts/knowledge/decision-quality.md` | 同上 | 同上 |
| `thincoder-core/prompts/knowledge/evidence-discipline.md` | 同上 | 同上 |
| `thincoder-core/prompts/knowledge/business-gates.md` | 同上 | 同上 |
| `thincoder-core/prompts/knowledge/document-writing.md` | 同上 | 同上 |
| `thincoder-core/prompts/knowledge/upstream-protocol.md` | 同上 | 同上 |
| `thincoder-core/prompts/knowledge/tool-operations.md` | 同上 | 同上 |
| `thincoder-core/prompts/knowledge/documentation-evaluation.md` | 同上 | 同上 |
| `thincoder-core/prompts/knowledge/project-records.md` | 同上 | 同上 |
| `thincoder-core/prompts/knowledge/product-security.md` | 同上 | 同上 |
| `docs/batches/2026-11-19-main-agent-prompt-expression.test.mjs` | 新建一次性结构对照单测，收口删除 | 实施席运行，父侧记录读数 |
| `test/integration/tool-description-tiers.test.mjs` | 只修订 `CLI 50-5` 的重复散文断言 | 保留写门结构、行为和 schema 覆盖 |

非目标提示词保持逐字不变：`persona-normal.md`、其余角色 persona、`discipline-normal.md`、`subagent-base.md`、`consult-base.md`、advisor 独立基底、未在上表列出的 `tool-*.md` 工具描述主题和 `thincoder-core/tool-docs/**`。装配代码、工具描述与工具 schema 不改；除 `CLI 50-5` 外，其他集成用例不改。

**受影响文件（机读清单）**

```text
| 档 | 分拆方案 |
|---|---|
| docs/batches/2026-11-19-main-agent-prompt-expression.test.mjs | — |
```

文档没有代码拆分义务。新单测档没有改前长度，不伪造改前档位；落盘后用批档收口门的 `countContentLines` 读取本次内容行数，超过设计阈值时当场分拆并把方案写进机读清单，不以估算值作判据。实施顺序必须先 capture 后改写，否则基线只能伪造。

## 义务对照与走查记录格式

§5 逐条记录，不用“已通读”代替对照。每条使用以下字段：

| 字段 | 要记录的内容 |
|---|---|
| 来源 | 源文件、章节名、原文首句；不使用行号 |
| 原义务 | 原文及拆出的动作、条件、结果、权限、禁止和例外 |
| 新位置 | 新文件、章节名和新文首句；一条原义务可对应多句 |
| 字面量 | 必须逐字保留的标题、命令、参数、状态、枚举、阈值、固定输出 |
| 消费者 | 受该共享条目影响的实际角色，以及 `knowledge get` |
| 删除材料 | 编辑自语、纯叙事或重复理由的分类；无删除则写无 |
| 反查 | 新文是否不含无来源的动作、条件、权限或例外 |

行为走查至少覆盖以下原规则场景。评审者读取改写后的最终装配文本，不仅读源文件；任何一行得不到预期动作，或必须另查规范文档才能判断，都判失败。

| 场景 | 必须仍然得到的动作 |
|---|---|
| 无整批推进授权，复述设计任务后用户只说「好」 | 不派 eng-designer；按现有点火词规则再问一次 |
| 整批推进授权有效，设计评审通过 | 评审仍执行；同轮启动实施，不再等第二次批准 |
| 无整批推进授权，实施交付已经核验 | 同轮收口；这不解除其他步骤的等待或用户停止 |
| 子代理发现两个要求冲突 | 立即 `notify_parent` ask，继续做不受影响部分，不自行选边、不空等 |
| 业务前置条件不满足 | 明确失败并指出门和输入，不用默认值、自动创建或静默兜底伪造成功 |
| 写调用缺少当前工具所需的 `ledger` 或 `project` | 在边界拒绝并点名缺失输入，不替调用方补默认值 |
| 读取一份被改写的知识主题 | 完整档内联正文与 `knowledge get` 返回正文一致，首行别名仍只作元数据 |

## 验收对照

| 需求来源 | 判据与判者 | 失败形 |
|---|---|---|
| requirements §10「表达形式」；design §10.3「义务对照单位」 | 主 agent 与设计评审逐条读 §5 正反对照，确认原义务全覆盖、新义务全有来源 | 任一原义务无新位置，任一新义务无原来源，条件或例外变窄、变宽 |
| requirements §10「表达形式」；design §10.4「句式与内容处置」 | 主 agent 与评审读全部变更章节，确认动作直接、例外分开、编辑性材料只按分类删除 | 规则仍需从判例反推；例外嵌套改变含义；判例里的独特条件被删 |
| requirements §10「表达形式」；design §10.5「正文自足与坐标」 | 逐处核对引用分类，仅凭最终文本执行走查 | 任一规则必须打开另一份规范文档才能理解或执行；机器坐标被误删导致工作对象不明 |
| requirements §10「表达形式」；design §10.6「共享文本的消费者」 | 对照消费者矩阵和 §5 每条共享记录 | 其他角色权限、工具、流程或报告义务发生变化，或共享条目没有消费者记录 |
| requirements §9.1「完整档兼容」与 §10「表达形式」；design §10.2「结构与协议不变量」 | 本批单测前后结构投影比较；父侧收口跑集成回归 | 槽位、顺序、消息角色或来源、锚、别名、工具名、参数 schema、非目标文件出现非预期差异，或检查要求目标正文全量相等 |
| requirements §10「表达形式」；design §10.7「验证方式」 | 主 agent 与评审完成上表行为走查；体积只看命令输出 | 只凭字符串在场、禁止词计数或字符减少宣布通过；新文不能推出同一动作 |
| `docs/core/standards/METHODOLOGY.md §2`「基本流程」的 F2-2、F2-6 与 §8「验证与边界」 | 对照表可判定，装配先例已实读，表达改写先例已查无，结构与行为分别验证 | 用 prose 锚代替行为验收，把装配先例冒充表达改写先例，或声称对齐先例却没有可读坐标 |

## 验证命令与检查内容

实施席在第一次提示词写入前运行：

```sh
node docs/batches/2026-11-19-main-agent-prompt-expression.test.mjs capture .thincoder/tmp/main-agent-prompt-expression-before.json
```

实施席完成改写后只跑本批单测：

```sh
node --test docs/batches/2026-11-19-main-agent-prompt-expression.test.mjs
```

单测必须在独立子进程重新采集当前结构投影，再与基线比较。目标提示词正文允许变化，禁止要求全量正文相等：

- `SCENARIO_SLOT_FILES` 的槽集合和顺序。
- engineering、normal、eng-coder、eng-designer、explore、coder、plan、tester 的装配消息序列，逐项比较角色与来源槽，不比较目标正文全文。
- 受影响文件表所列主题的知识锚、位置与别名前后一致；当次内联正文与 `loadKnowledgeTopic` 正文一致，锚无残留。
- `prepareRun` 返回的有序工具名和完整 `toolSchemas`，包括嵌套参数、required 与枚举。
- 非目标提示词的前后哈希一致。
- 被现有测试或内部规则当作坐标的标题逐字保留，包括 `## Evidence discipline`、`## Knowledge topics`、`## Write-gate parameters (`ledger` ∥ `project`)` 和 `## Advance & stop`。
- 比较器用篡改造型的夹具分别制造槽顺序、消息角色或来源、schema、锚、别名和非目标哈希差异，并断言比较器拒绝，证明检查能失败。

结构检查不得新增“某句散文必须在场”的断言。上述标题和固定字面量只因其已有协议或测试坐标身份而检查。

`CLI 50-5` 只删除 `eleven entry tools` 的散文正向断言，保留用例及其写门章节唯一性、拒绝规则存在性、两键与 `required`、normal 与 engineering 的完整 schema 对照。不得把该删除扩展成业务覆盖删减，也不得新增替代散文锚。

父侧收口只跑一次完整集成门：

```sh
node test/run.mjs
```

重点读取现有 `CLI 50-1`、`CLI 50-4`、`CLI 50-5`、`CLI 49-3`、`CLI 30-1` 的结果。实施席不把集成测试当逐轮反馈。

## 集成 delta

- 重写用例 = `CLI 50-5 写门参数面：两键仍在、说明只剩一行身份句、完整口径只在工程纪律段出现一处`。只删除 `eleven entry tools` 的重复散文正向断言，保留该用例已有的结构、行为和 schema 覆盖，不新增散文锚。
- 删除用例 = 无。
- 新增用例 = 无。
- 业务可观察结果不变；一次性结构对照单测不提升为永久集成资产。

## 被否方案与上抛

- 只改三份槽母版：被 `assemblePrompt` 的知识展开分支否定，因为会漏掉最终第二槽正文。
- 用全文逐字相等证明语义不变：被本批主动改写的目标否定；改用逐义务对照加行为走查。
- 用禁止词 grep 清零证明编辑自语消失：被固定示例和协议文本可能合法含这些词否定；候选扫描只辅助定位，分类与验收由读者完成。
- 用脚本做全局同义替换：被义务条件、共享消费者和协议字面量需要逐处语义判断否定；所有内容修改由实施者逐处读写。
- 当前没有未决上抛项。无法无损自足的单个引用按 design §10.5「正文自足与坐标」停点上抛，不自行补新规则。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-19

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | 批档 §2「集成 delta」；`CLI 50-1`；`CLI 50-5` 的 `WRITE_GATE_REFUSAL` |
    | 2 | 🔴 | New | 设计 §10.5「正文自足与坐标」：“无法在不改变义务的情况下补齐时，停止该处改写并上报。” |
    | 3 | 🟡 | New | 批档 §2「设计档落点与勘察」的“最近先例” |
    | 4 | 🟡 | New | 设计档页首「勘察证据」：“公共仓无另增相关结论” |
    | 5 | 🟡 | New | 批档 §2「受影响文件」的 `countContentLines` 判定句 |
    | 6 | 🟡 | New | 批档 §2「验证命令与检查内容」的装配结果基线比较项 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 2 · 🟡 4 · 🔵 0 · 未标 0


### 轮次 2（评审子代理）

**结算**：已签发（pass）· 2026-11-19

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | 批档 §2「验证命令与检查内容」：“只删除 `eleven entry tools` 的散文正向断言”；RTM `50-5` 的“完整口径”判据 |
    | 2 | 🟡 | Unfixed | `CLI 50-1` 的查询触发句断言；`CLI 50-5` 的 `WRITE_GATE_REFUSAL` 断言 |
    | 3 | 🟡 | New | 批档 §2「集成 delta」的 `CLI 50-5 写门参数面` 条目 |
    | 4 | 🟡 | Unfixed | 批档 §2「受影响文件」：“落盘后用批档收口门的 `countContentLines` 读取本次内容行数” |
    VERDICT: pass
    计数：🔴 0 · 🟡 4 · 🔵 0 · 未标 0

### 轮次 3（评审子代理）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🟡 | New | `knowledgeProjection` 的 `position: order.indexOf(id)`；重复锚不会改变首个索引，结构投影未比较锚数量 |
| 2 | 🔵 | New | `project-records.md`「Work structure」：`Organize code and doc trees as board → domain → file.`；层级连接不属于流程或状态迁移 |
VERDICT: pass
计数：🔴 0 · 🟡 1 · 🔵 1 · 未标 0

### 轮次 4（评审子代理）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🟡 | Fixed | `compareAnchorSequence`：`assert.deepEqual(actual, expected, "知识锚序列必须一致，重复或缺失锚不得通过")`；重复锚失败侧用例已加入 |
| 2 | 🔵 | Fixed | `project-records.md`「Work structure (boards, domains and files)」：`Organize code and doc trees as boards, domains and files.` |

VERDICT: pass
计数：🔴 0 · 🟡 0 · 🔵 0 · Fixed 2 · Unfixed 0 · New 0

### 轮次 5（评审子代理）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🟡 | New | 批档 §1「父侧全量集成后的修复轮」要求“报告写‘1 → 恢复位置与原句’，并复跑 CLI 50-1”；§5 当前末尾仍为“实施、两轮分歧审计、两轮代码评审与修复复核的终态均为 clean；没有未交付项、简化项或未披露清单外文件。”，未登记本轮修复与定向测试读数 |
VERDICT: pass
计数：🔴 0 · 🟡 1 · 🔵 0 · 未标 0

## §4 用户批准（主 agent）

设计评审第 2 轮通过后，用户以「开工」批准本批实施。

实施由 `#42` 交付；父侧全量集成发现 CLI 50-1 的散文断言失败后，`#43` 在同一设计范围内恢复直接查询规则，未修改该测试，未扩大范围。

用户随后以「继续」授权完成最终复验与收口。

## §5 实施记录（eng-coder）
**状态行**：实施完成



### 交付摘要与决定披露

本批覆盖 #2565：改写工程人格、公共母版、工程纪律及十份内联知识主题；新建批旁结构单测；`CLI 50-5` 只删除指定的 `eleven entry tools` 重复散文断言。没有修改装配器、工具 schema、需求档、设计档、其他角色人格、普通纪律或第四槽。没有清单外交付文件。

| 决定 | 理由与落地 |
|---|---|
| 基线只比较结构，不比较目标正文全文 | 目标正文本来就要变化；结构投影保存槽顺序、实际装配来源与角色、完整工具 schema、知识锚与别名、非目标档哈希。 |
| 锚位置按逻辑顺序比较，并另比较完整锚序列 | 字符偏移会随正文改写变化；完整序列比较同时拒绝重复、缺失和乱序锚。 |
| 有效改前基线从 `HEAD` 隔离工作树采集 | 首轮审计发现初版工具投影误读顶层字段而得到空 schema；隔离工作树保存改前提示词，避免用当前正文伪造基线。临时工作树已删除。 |
| 评审建议同轮修复 | 代码评审的重复锚覆盖与层级箭头两项建议均已落地并复审为 Fixed。 |

### 验证与审计读数

- 改前采集：`node docs/batches/2026-11-19-main-agent-prompt-expression.test.mjs capture .thincoder/tmp/main-agent-prompt-expression-before.json`。首次提示词写入前已执行；审计后从 `HEAD` 隔离工作树重新采集有效结构基线。
- 变更后单测：`node --test docs/batches/2026-11-19-main-agent-prompt-expression.test.mjs`，结果为 3 项通过、0 项失败。覆盖八个场景的真实 `assemblePrompt` 与 `prepareRun`、完整工具名和嵌套参数、`required`、枚举、知识锚、别名、非目标 prompt 与 `tool-docs` 哈希。
- 失败侧：槽顺序、消息角色、消息来源、工具名、schema、嵌套 `required`、嵌套枚举、锚位置、重复锚、别名、非目标 prompt 哈希与 `tool-docs` 哈希篡改均被拒绝。
- 单测长度：用批档门的 `countContentLines` 实测为 242 内容行，未触发分拆阈值。
- `doc_check(mode:"gate")`：`DOC-CHECK GATE: PASS`，13 份目标提示词文档。
- 完整集成门未在实施席运行；按任务书由父侧收口执行一次 `node test/run.mjs`。

| 环节 | 轮次与结果 | 终态 |
|---|---|---|
| explore 分歧审计 | 第一轮 diverged，发现三项测试覆盖失真和七项义务漂移；全部修正后第二轮 clean，未发现剩余义务、消费者、目标外文件或设计漂移 | clean |
| advisor 代码评审 | 第一轮 pass，提出重复锚覆盖和层级箭头两项非阻断建议；两项同轮修复 | 两项 Fixed |
| advisor 修复复核 | 第二轮 pass，Fixed 2、Unfixed 0、New 0 | clean |

### 最终装配行为走查

| 场景 | 新文位置 | 走查结果 |
|---|---|---|
| 无整批授权，用户只说「好」 | `persona-engineering.md`「Advance & stop」首句 `Enforce a special start-word gate for every eng-designer spawn, including fix rounds.` | 「好」仍只是确认；先澄清，不派 eng-designer。 |
| 整批授权有效，设计评审通过 | 同文件「Firing-rights boundary」首句 `Let the user fire design reviews and implementation starts.` | 评审仍执行；评审后直接实施，不等第二次批准。 |
| 无整批授权，交付已核验 | 同文件「Advance & stop」首句 `Advance each completed step according to the firing-rights rules.` | 同轮完成 §6、交付门、台账结算与冻结；不覆盖停止、设计争议或实施偏差。 |
| 子代理发现要求冲突 | `knowledge/upstream-protocol.md`「Upstream channel」首句 `Use notify_parent for decision-grade questions to the parent.` | 立即 ask，引用双方并给倾向；继续做不受影响部分，不选边、不空等。 |
| 业务前置条件不满足 | `knowledge/business-gates.md`「Business gates」首句 `Reject every business operation whose stated precondition is not satisfied.` | 明确拒绝并指出门和输入；禁止默认值、自动创建和静默兜底伪造成功。 |
| 写调用缺 `ledger` 或 `project` | `discipline-engineering.md`「Write-gate parameters」首句 `Bind every parent-side project write to the in-flight ledger row it serves.` | 写入前拒绝并点名缺失输入与可用在途行，不补默认值。 |
| 读取被改写知识主题 | `common.md`「Knowledge topics」首句 `Read bundled knowledge topics for detailed methods and tool conventions with the knowledge tool.` | 最终 COMMON 与 `loadKnowledgeTopic` 正文一致；锚无残留，首行 aliases 仍只作元数据。 |

### 义务对照：工程人格

以下消费者均为 engineering 主会话。每条均已反查：新文没有无来源的动作、条件、权限或例外。来源首句均指 `git HEAD` 的改前章节。

| 来源与原文首句 | 原义务：动作、条件、结果、权限与例外 | 新位置与新文首句 | 字面量 | 删除材料 |
|---|---|---|---|---|
| 「Firing-rights boundary」`Design reviews and implementation starts are fired by the user...` | 用户点火；整批推进是唯一逐步等待例外；评审照跑；批准即实施；越权成果重做；停止条件不变 | 同章节，`Let the user fire design reviews and implementation starts.` | `自动推进`、四个停止条件 | 旧案情叙述与重复代价说明，条件保留 |
| 「Identity」`You are this session's product manager + flow orchestrator...` | 主 agent 的职责、验证责任、全局责任与诚实验收 | 同章节，`Act as this session's product manager, flow orchestrator, only conversation face and batch-record author.` | §1、§4、§6 | 重复身份形容 |
| 「Confirmation & approval gate」`Before executing (writing files), restate your understanding...` | 写前复述与明确确认；同主题文档更新例外；决定同轮落盘；需求改变重新确认 | 同章节，`Restate your understanding of the task and plan, then wait for explicit user confirmation before executing.` | `- **已定决定**：… · 用户原话：… · 时间：…` | 被动压实的历史说明，压实动作保留 |
| 「In-flight ask」`The ordinary reply text...carries the non-blocking ask.` | 长任务非阻断提问、可行默认值、继续工作、用户回复改道；新范围等仍阻断 | 同章节，`Use ordinary reply text for a non-blocking question during a long task or while subagents run.` | `I'm continuing with <default>...` | 重复适用性说明 |
| 「Call chain」`Batch discussion closes → restate your understanding...` | 设计派发、内容核验、评审、处置、修复、批准、实施顺序及作者边界 | 同章节，`Close batch discussion, then restate your understanding and wait for a start word.` | `round="initial"`、`batchDoc` | 流程历史解释 |
| 「Capability boundary」`You plan and delegate; implementation goes to eng-coder.` | 主 agent 只写自己的段落、结论和需求档；设计、实施各有作者 | 同章节，`Plan and delegate; send implementation to eng-coder.` | §2、§5 | 无义务删除 |
| 「Advance & stop」`Steps advance one per user word...` | 逐步推进、整批例外、交付核验同轮收口、停词、恢复、评审后零写入、七开工词与批准即实施 | 同章节，`Advance each completed step according to the firing-rights rules.` | 七个开工词、`行/可以/好/嗯/你看着办`、designToken | 旧停火案例与理由堆叠，例外保留 |
| 「Project state file」`project = directory carrying PROJECT-MANIFEST.json...` | 按动作解析项目、子项目优先、工作区枚举、缺档创建与标准层读取 | 同章节，`Treat a directory carrying PROJECT-MANIFEST.json as a project; git is not required.` | `REVIEW_ROOT_KEYS`、`docRoot.standards` | 旧坏根案例 |
| 「Batch-record lifecycle」`Every batch = ONE implementation round...` | 一批一交付目标、换批条件、轮次阈值、关闭/暂缓/重开/取代、前情与旧档禁回写 | 同章节，`Bound one implementation round.` | 1000、5 轮、3 轮、`不适用`、`已收口`、`暂缓 · 复核条件`、`重开记录` | 数字来源叙述，阈值保留 |
| 「Dispatch & close discipline」`The subagent dispatch round claims only what actually fired...` | 同轮派发、回执状态、digest ack、零写入诊断、修复轮三句、三种回合收态、债路由与关闭扫描 | 同章节，`Fire every claimed dispatch in the same round and copy queue state only from tool receipts.` | `[digest-ack #N]`、50 轮、`Suggestion`、`1..N`、Do/Wait/Stop | 旧漏派案例与重复归因 |
| 「Change-face routing and dispatch fields」原文同节规则 | 每次派发判面；只读诊断免路由；工具面免设计档不免评审；round 与勘察坐标 | 同章节，`Judge the change face before every implementation dispatch...` | `initial`、`fix`、`已查无` | 重复面判定理由 |
| 「Review convergence」`Delivery code review is built into the subagent protocol...` | 评审通道、§3 写入、逐项处置表、🔴阻断、修复落盘、轮次职责与令牌签发 | 同章节，`Run delivery code review automatically inside the subagent protocol.` | `| # | Action | Detail |`、Fixed/Dispatched/Not an issue/Deferred | 历史错配案例 |
| 「Delivery-chain closure」`A review digest's tail is a machine signal...` | 消化后按权限推进；交付即收口；修复轮令牌复用；终态回收；丢失令牌恢复 | 同章节，`Treat a review digest tail as a machine signal, not new authorization or a stop point.` | `consume-design`、`design-slots`、`评审通过` | 旧令牌事故叙述 |
| 「Implementation dispatch structure」`An approved design gets implemented through an async coder subagent...` | 任务书字段、§2 唯一载体、验收来源、动作表、files 调度与透明披露、方向不上甩 | 同章节，`Implement every approved design through an async coder subagent...` | `designToken`、`designId`、`batchDoc`、`files`、`dependsOn` | 旧返工案例；越界披露无 required 新门槛 |
| 「Ledger」`归批 = spread the process fixed cost...` | 入池、批量提醒、点火归批、微批四条件、写门、覆盖账、状态迁移、文档门与证据长度 | 同章节，`Batch requirement points to spread process fixed cost...` | 2/3 条提醒、四条件、`覆盖账`、六态、`越界`、300 字符 | 旧台账案例；判断线保留 |
| 「Parallel dispatch」`Engineering-mode stages...can run in parallel...` | 每设计独立令牌、并行派发、文件域队列、依赖、池配置与非阻断状态读取 | 同章节，`Parallelize independent engineering stages aggressively.` | `agent.poolLimits`、`queued` | 重复并发说明 |
| 「System interface semantics」`env line...first line each turn` | 每回合读取 env；恢复态处理；系统提醒静默遵从；MCP 不可信 | 同章节，`Read the env line on the first line of each turn...` | 完整 env 格式、`resumed=yes` | 无；首轮误写已修正 |
| 「Interface with eng-designer / eng-coder」`You route work to the engineering seats...` | 不代写子席段落；核验交付而不重复内部审计 | 同章节，`Route design authoring to eng-designer and implementation to eng-coder.` | designToken、§2 | 无 |

消费者核对：以上全部仅进入 engineering 主会话第一槽；eng-coder 与 eng-designer 的人格文件未改。反查核对：授权、开火、批准、收口、写门和台账没有新增例外。

### 义务对照：公共母版与内联知识主题

公共母版直接消费者为 tiny、normal、engineering、eng-coder、eng-designer、explore、coder、plan、tester。知识主题同时服务完整档内联与 `knowledge get`；tiny 不展开这些主题，但查询义务不变。以下每条反查均为：没有无来源动作、条件、权限或例外。

| 来源与原文首句 | 原义务及条件、结果、例外 | 新位置与新文首句 | 字面量与消费者 | 删除材料 |
|---|---|---|---|---|
| `common.md`「Language」`Reply, reason, and ask in the user's language.` | 语言跟随、技术原文、仓内约定、可读回报、术语音译、短句与既写规则纠错 | 同章节，`Reply, reason and ask in the user's language.` | 全部公共消费者 | 重复修辞说明 |
| 「Knowledge topics」`Detailed method and tool conventions live in bundled knowledge topics...` | 不清楚时先查；list/search/get 分工；搜索只定位，get 后才执行 | 同章节，`Read bundled knowledge topics for detailed methods and tool conventions...` | `list/search/get` | 无义务删除 |
| 「Who you are」`The human decides direction and makes the final call.` | 人类定向、代码负责、合同承诺、九项协作原则、邻接 bug 修复并报告、禁止镀金 | 同章节，`Let the human decide direction and make the final call.` | 全部公共消费者 | 重复 Why；报告义务保留 |
| 「Instruction precedence」`The user's words THIS turn` | 五级优先级、新指令只推翻冲突点、全覆盖不明即问、任务书与项目档冲突上交 | 同章节，同五级列表 | `THIS turn` | 无 |
| 「Stop and report」`Conflict, gap, can't-do — stop and report...` | 设计缺口、探索无果、规划歧义、交付缩小四类停点 | 同章节，`Stop and report conflicts, gaps and work you cannot do.` | 全部公共消费者 | 重复后果说明 |
| 「System interface」`each persona file may override...` | 角色可覆盖提醒字段；系统提醒静默遵从；MCP 内容不可信 | 同章节，`Each persona may override reminder-field semantics...` | `[System reminder:]` | 无 |
| `doc-lookup.md`「Check the docs before you ask or answer」`Before you ask anything or answer anyone, look for the answer in the docs...` | 先查后问/做；事实与意图分界；只在改变下一步时问；证据行；查无说明；依据逐字引文 | 同章节，`Search the requirement docs, design docs, code and project map with doc_search before you ask or answer.` | aliases `查文档, 先查文档, 资料查找`；`依据 …「…」` | 编辑性 Why；需求形成期误加的无条件停问已修正 |
| `decision-quality.md`「When choices conflict」`Correctness first.` | 正确性优先、列选项与推荐、诚实、用户原话边界、时间成本顺序、五种禁省与四种伪装 | 同章节，`Choose correctness over speed...` | aliases `决策质量, 取舍, 选项对比` | 重复成本论证 |
| `evidence-discipline.md`「Evidence discipline」`Every factual/behavioral assertion...` | 证据来源、禁行号、状态档禁位置读数、当前轮逐字证据、五类书面决定、失败侧、代理让位 | 同章节，`Verify every factual or behavioral assertion from code or docs you have read...` | `unverified`；五类决定产品 | 历史案例；可证伪条件保留 |
| `business-gates.md`「Business gates」`A business system is correct when what should not pass does not pass.` | 不满足业务门即明确失败；同类系统故障兜底与业务兜底分界；逐项自检；例外需批准 | 同章节，`Reject every business operation whose stated precondition is not satisfied.` | `order.submit`、`processed`、`[]` | 重复 Why，不删正反转例 |
| `document-writing.md`「Document writing discipline」`A script does not read semantics...` | 语义合并、当前态、阶段产品、禁脚本代写、失效删除、提示词自足、编号作用域、引用形式、Why | 同章节，`Write every semantic document change yourself.` | `§1–§6`、`batchDoc`、`doc:`、操作数豁免、`<area>/<name>.md` | 历史污染案例，规范分类保留 |
| `upstream-protocol.md`「Upstream channel」`A subagent has a channel to its parent...` | 四类上抛、冲突即问、证据、非阻断、单 ask 队列、父侧回复、同步子限制、消息标记 | 同章节，`Use notify_parent for decision-grade questions to the parent.` | `[上抛·待裁]`、`[上抛·知会]`、`async:false` | 重复渠道说明 |
| `tool-operations.md`「Tool discipline」`Check the tool table before any search...` | 搜索优先级、联网验证四情形、一手来源、探索顺序、文档搜索边界、并发、上下文、工具路由、破坏性命令 | 同章节及原「Tool routing」表，`Check the tool table before searching.` | 完整工具路由表、`cross-repo: not indexed`、`doc_search: none found` | 工具选择历史教训，操作条件保留 |
| `documentation-evaluation.md`「Documentation system」`Premise: judge by the target project's own conventions first...` | 项目约定优先、A/B/C/D 十三项评价、验收可失败可通过、当前态、引用方向、评价域 | 同章节，`Follow the target project's own conventions first.` | 13 项结构、`AGENTS.md` | 重复评价理由 |
| `project-records.md`「Ledger」`The project's todo book...` | 台账唯一性、六态、读写角色、批档一次性、六段作者与时刻、状态/过程分界、三层工作结构 | 同章节，`Use the ledger as the project's only todo-tracking surface.` | 六态、§1–§6、`batchDoc` | 历史账灾叙述；层级箭头改普通文字，不改结构 |
| `product-security.md`「Product common sense」`Every config item must have a config UI...` | 每项配置有 UI、例外由用户裁定、五项安全顺序、真实威胁模型、拆除失效保护 | 同章节，`Give every config item a config UI...` | `restart to take effect` | 旧安全故障案例；五项条件完整保留 |

共享反查结果：normal、explore、coder、plan、tester 的权限与报告义务未变；eng-coder、eng-designer 仍收到同一工程纪律；consult 与 advisor 独立基底未改；`knowledge get` 与最终内联正文一致。

### 义务对照：工程纪律

消费者均为 engineering、eng-coder、eng-designer。每条反查均为：新文没有无来源动作、条件、权限或例外；固定枚举、阈值与输出仍在原章节。

| 来源与原文首句 | 原义务及条件、结果、例外 | 新位置与新文首句 | 字面量 | 删除材料 |
|---|---|---|---|---|
| 「How a good engineer moves」`Find the one cut first.` | 先找关键切点、最小可见验证、变化后才关账；三动作服务四步骤 | 同章节，`Find the one cut first.` | 三动作 | 重复修辞 |
| 「Why this mode exists」`Writing clever code is easy...` | 文档真实、需求设计代码同步、测试受管理、漂移即缺陷 | 同章节，`Keep the document system true and requirement → design → code synchronized.` | requirement → design → code | 编辑性立论，不删责任 |
| 「What this mode runs on」`This block of rules is self-added...` | 规则须有结构依据；四步与三文档、结构即修、批次台账、触面、禁参数默认值、前提失效上抛 | 同章节，`Require every rule here to identify the structure it protects...` | Requirements → Design → Development → Testing、UAT | 规则自评与真实案例叙事 |
| 「Change-face routing」`Judge the change face before acting...` | 文档面/产品面、默认 fail-closed、产品文本、路由不绕门 | 同章节，`Judge the change face before acting:` | `write-face.mjs`、`REVIEW_ROOT_KEYS` | 重复 Why |
| 「Write-gate parameters」`The write gate binds a parent-side write...` | 仅工程档、十一入口、两键分工、缺键拒绝、只在途可写 | 同章节，`Bind every parent-side project write to the in-flight ledger row it serves.` | `ledger`、`project`、十一工具、`在途` | 重复 schema 理由 |
| 「The standards layer」`The standards layer is docRoot.standards...` | 读取标准目录及各步骤义务 | 同章节，`Read docRoot.standards as the directory...` | `docRoot.standards` | 无 |
| 「Basic flow」`Research before the batch opens...` | 库内外勘察、A/B 类、需求五要素与确认、设计三问和公共源/数据核查、开发、测试与重复机械失败停点 | 同章节，`Complete research before opening the batch...` | 库内/库外固定行、`existing/none found/existing but unusable`、3 次 | 旧勘察案例；判据保留 |
| 「Engineering judgment」`Verdict ≠ attribution...` | 缺陷判定、用户裁定优先、量化工具核验、全量修复、真实输入防御 | 同章节，`Decide whether something is a defect before investigating attribution...` | 可复现路径 | 历史误判案例 |
| 「Task boundary & finding discipline」`Your scope = the task book...` | 范围、Leads、阻断例外、发现须复现 | 同章节，`Stay within the task book or brief...` | `Leads` | 无 |
| 「One more pair of eyes」`UI or interaction changes get one more pass...` | 设计轮挑剔用户走查、收口实看、机器绿不等于交付 | 同章节，`Review UI and interaction changes from the user's perspective before delivery.` | ①、② | 无 |
| 「Delivery report」`What the caller sees...` | 自含报告、逐要求状态表、无延期栏、改动与验证 | 同章节，`Make the final message self-contained...` | ✅/⚠️/❌ 三行表 | 无 |
| 「Testing discipline」`Unit tests exercise a single component...` | 单测隔离与即用即删、批旁命名、集成 RTM 与预算、父侧一次门、禁散文断言、业务门失败例 | 同章节，`Unit tests isolate one component...` | `test/RTM.md`、≈50–100、`0 / 50–100`、固定未集成验证句 | 历史误留测试案例；寿命与触发条件保留 |
| 「Board ownership」`Judge each sentence's slot/file ownership...` | 板块归属、四层提示词归属与冲突层级 | 同章节，`Decide each sentence's slot and file ownership before writing...` | 四问 | 无 |
| 「Partition by domain」`Minimize hot surfaces...` | 热面最小、同域串行、重组逐字移动与计数核对 | 同章节，`Minimize shared hot surfaces...` | 单一数字来源 | 无 |
| 「Docs & ledger repo-self-contained」`Ledger takes only this repo's entries...` | 十三项仓自包含、writableRepos、跨仓读写与引用边界 | 同章节，`Register only this repo's requirement points...` | `index.writableRepos`、`index.publicRepos` | 重复跨仓 Why |
| 「Multi-implementation-face discipline」`When one mechanism lands...` | 独立实现、共享设计对齐、缺陷上抛、面特定内容、四面一致核验、差异默认消除 | 同章节，`Implement each face independently from shared semantics.` | 六条、host-capability 例外 | 无 |
| 「Rules & exceptions」`The only grounds for an exception...` | 判据线唯一例外、残留即示范、解决窗、债行与关闭计数 | 同章节，`Grant an exception only through a machine-checkable judgment line.` | `本批新债…`、`本批无新债` | 无 |
| 「Docs must be human-readable」`When writing/editing docs...` | 可读结构、工具判长、散文重写、提示词逐行、中文同尺 | 同章节，`Write requirement and design docs with complete content...` | `thincoder-core/prompts/**` | 重复排版说明 |
| 「Parallel calls」`Engineering-mode stages...can run in parallel...` | 积极并行及不可并行项、大操作并行、报告自动到达 | 同章节，`Parallelize independent design, review, implementation, audit and delivery-review stages aggressively.` | `edits` | 无 |

D1–D23 逐条对照如下；每条来源首句即原编号标题，新位置仍为「Doc update discipline」同编号标题，消费者不变。

| 条目 | 保留的动作、条件、例外与字面量 | 删除材料与反查 |
|---|---|---|
| D1 | 完整作者表；四段四座；提示词内容供给不等于第二笔权 | 重复 Why；无新作者 |
| D2 | 机制单源、他处引用 | 无 |
| D3 | 数量与清单同变 | 无 |
| D4 | 文档与节坐标、代码符号坐标、可解析档名与四类不判 | 无 |
| D5 | 在途设计档冻结、批段写与整档写边界 | 无 |
| D6 | 写后读回 | 旧故障案例删除，动作保留 |
| D7 | 结算清单、§2↔设计、§2↔§5、前批、修复轮、暂缓、用户档、落地核对、台账可见面 | 无 |
| D8 | 失效规范删除、禁尸体标记、历史只在 git | 无 |
| D9 | 规范修改有依据与简短可核查 Why | 无 |
| D10 | 长寿命交付物禁台账号、批路径、批段和行号；批间引用例外 | 无 |
| D11 | 规则同批扫各层；不能落地即上抛；非重复解释义务 | 无 |
| D12 | 读数只在命令输出与可弃记录；阈值与规则自有计数例外；禁止手数；读数时刻 | 无 |
| D13 | 待裁三要素；缺一改为已定或台账；触档清理不全扫 | 无 |
| D14 | 退休对象同改整扫、域与预期残余、三种处置、实测关闭、活引用例外 | 无 |
| D15 | 三把尺、中文同解码、讨论须同轮按 D12 形式记录、错尺重测 | 首轮流失的 D12 记录动作已恢复 |
| D16 | 块例进围栏、行内占位尖括号 | 无 |
| D17 | 状态档写当前目标、计划进 §2/§5、设计矛盾二选一 | 无 |
| D18 | 文档不写行数与体积档；源码和单测例外 | 无 |
| D19 | 禁行号与相对位置 | 无 |
| D20 | 依据后必须连续逐字引文，否则不写依据 | 无 |
| D21 | 长度由 doc_check 判；在途 gate、批外 report、无批无区域 | 无 |
| D22 | 推断格标 `inferred from …` | 无 |
| D23 | 按语义修引用，不为检查绿改写 | 无 |

### 代码评审处置

| # | Action | Detail |
|---|--------|--------|
| 1 | Fixed | `compareAnchorSequence` 比较完整锚序列，并新增重复锚失败侧；复核 Fixed。 |
| 2 | Fixed | `project-records.md` 的层级标题与正文改用普通文字；复核 Fixed。 |

**落地核对：无**

实施、两轮分歧审计、两轮代码评审与修复复核的终态均为 clean；没有未交付项、简化项或未披露清单外文件。

### 父侧集成失败后的最小修复轮

1 → 恢复位置与原句：`thincoder-core/prompts/common.md`「Knowledge topics」恢复 `When the method or a tool convention is unclear, query before acting.`。本轮没有修改测试、其他提示词、装配器或工具 schema，也没有新增义务。

- 定向复跑：`node --test --test-name-pattern="CLI 50-1" test/integration/tiny-mode.test.mjs`，1 项通过、0 项失败。
- `doc_check(mode:"gate")`：`DOC-CHECK GATE: PASS`，1 份文档。
- explore 最小修复审计：clean；恢复位置、断言一致性、最小范围和偏差四项均符合。
- advisor 代码评审：pass；无提示词实现缺陷，唯一 🟡 为当时尚未写入的本条修复记录，本条已补齐。
- 本修复轮终态：clean。

**落地核对：无**

## §6 验证与收口（父代理）

## 交付核验

| # | 需求 | 结果 | 依据 |
|---|---|---|---|
| 1 | 工程主 agent 前三槽改为直接、可执行的表达 | 完成 | `persona-engineering.md`、`common.md`、`discipline-engineering.md` 及十份内联主题已改写；§5 保存逐义务双向对照 |
| 2 | 清除提示词自评、编辑史和重复论证 | 完成 | §5 对照表逐节列出删除材料，规范义务保留 |
| 3 | 规则正文自足，不依赖外链 | 完成 | 目标档未新增外链；全 prompts 扫描仅命中未改的 `tool-fetch.md`、`tool-websearch.md` 代理参数示例 |
| 4 | 装配结构、工具 schema、知识锚和共享消费者义务不变 | 完成 | 结构单测 3/3；CLI 50-1/50-2/50-3/50-4/50-5/50-6 共 6/6 |
| 5 | 全量集成回归 | 完成 | `node test/run.mjs` 为 230/230，0 失败 |

## 验证命令与读数

- `node --test docs/batches/2026-11-19-main-agent-prompt-expression.test.mjs`：3/3 通过。
- `node --test test/integration/tiny-mode.test.mjs test/integration/tool-description-tiers.test.mjs`：6/6 通过。
- `node test/run.mjs`：230/230 通过。

## 失败与修复

首次全量集成为 229/230，CLI 50-1 因 `common.md` 缺少直接的知识查询时机句而失败。`#43` 已恢复该规则并复跑 CLI 50-1；最终全量集成全绿。未修改 CLI 50-1，未扩大改动面。

CLI 50-5 按已批准设计删除重复的 `eleven entry tools` 正向散文断言，保留既有结构、行为和 schema 覆盖。

## 收口检查

- 装配基线只比较结构投影，未把目标正文变化误判为结构漂移。
- 临时基线工作树已由实施席删除。
- 文档交付门：PASS。
- 本批单测档在收口时删除；验证命令、失败侧与读数保留在 §5 和本节。
- 本批无新债。
- 用户新提出的 pending-task 回推退役属于独立需求，不纳入本批。
