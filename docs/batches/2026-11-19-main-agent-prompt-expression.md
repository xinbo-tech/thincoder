# 2026-11-19 · main-agent-prompt-expression
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-19 · 来源 = 用户 2026-11-19：「那先从这个角度改吧。」；开工原话：「开工」。。
> 台账 = #2565（PROMPT-SYSTEM · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：进行中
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

## §4 用户批准（主 agent）
## §5 实施记录（eng-coder）
## §6 验证与收口（父代理）
