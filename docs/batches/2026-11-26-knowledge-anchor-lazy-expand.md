# 2026-11-26 · knowledge-anchor-lazy-expand
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-26 · 来源 = 用户 2026-11-26 01:30 逐字「可以，就这样。」；需求原话「现在知识库锚在 normal/eng 模式下是默认展开的，我想给知识库锚加个开关，指定是按需查询的，就默认不加载展开。」「我不喜欢这个格式，我建议是在{{}}里面加个键。」。
> 台账 = #22（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-26
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = f6d8f0dfcdc53f93512d038cd1f1e7943073d4eb
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

### 已定决定（2026-11-26T01:31+08:00）

- **已定决定**：知识库锚增一个可省略的键位 `expand=inline|lazy`，缺省 `inline` 等于现行内联；只有写了 `expand=lazy` 的锚在装配期不内联、锚行原样进入模型可见文本，模型按需经 knowledge 的 get 取回。 · 依据：「可以，就这样。」 · 时间：2026-11-26T01:31+08:00
- **已定决定**：现成 86 处锚一个不改，键只住在锚里；没有全局配置面，没有 config 键、没有 manifest 键、没有环境变量。 · 依据：「我的想法是默认不填这个键，就完全按照现在的行为，已有提示词不用改，填了按需键的，就不预加载，按需查。」 · 时间：2026-11-26T01:31+08:00
- **已定决定**：键写成键值对而不是位置词，写进锚的花括号内。 · 依据：「我不喜欢这个格式，我建议是在{{}}里面加个键。」 · 时间：2026-11-26T01:31+08:00

### 范围与判据（本批）

- 范围一，文法：锚行 `{{knowledge:<id>[ key=value ...]}}`，键段可省，键名闭集只含 `expand`，取值闭集 `inline`、`lazy`。未知键名或未知取值是坏锚，装配期点名失败，不静默忽略。
- 范围二，判据：展开条件由 `mode === "tiny"` 扩为 `tiny || 锚内 expand=lazy`。旧写法 `{{knowledge:doc-lookup}}` 必须仍然匹配并内联；`expand=inline` 与不写等价。
- 范围三，两条缝同归一个键：槽位正文（`common.md`、`discipline-normal.md`）与工具描述（`toOpenAISchema` 经 `expandToolDescriptions` 展开）。两面天然一致，因为键住在锚行里，不由装配参数分面。
- 范围四，设计档 §2 已有的“完整档展开之后仍剩下的独占锚行就是坏锚”要放行 `expand=lazy` 的锚；否则 lazy 锚在完整档会判坏锚、整档装配失败。这是关键判据。
- 本轮只动文档面八处：需求档 §5 末条一句；设计档 §2 的开头句与四行判据共七处。产品面三处留待设计评审通过后由 eng-coder 落：`thincoder-core/prompt-files.mjs` 第 112 行占位写法注释、第 115 条 `KNOWLEDGE_ANCHOR_LINE_RE`、第 133 行展开判据；`thincoder-core/prompts/common.md` 第 30 行的三档文法句。
- 禁做：不动任何 `tool-docs` 档；不动 `bench` 与 `test` 的硬编码 `tiny:false`；不新增 config 面。

### 本轮机械边界

- 文档面在门（engineering 产品面门）的放行面上，可直接写。产品面写入需要活的 design slot，本批尚未评审，故不做。

**未落盘项登记**：产品面三处与上述一条新集成用例（normal + 锚内 `expand=lazy` 的装配断言）在 §2 的机读清单里点名，随 eng-coder 落。

### 设计评审第 1 轮裁决（2026-11-26T01:41+08:00）

评审：design 轨，reviewId `aaeb7d3f-9f0f-4d1b-b778-5e5c7d1b0adb`，VERDICT: changes-required，未签 token。七条逐条裁定如下。

| # | Action | Detail |
|---|---|---|
| 1 | Dispatched | 接受。设计档 §2 第 34 段补键段的档位判据：键段校验在装配器回调内执行，两档同一处点名失败，与完整档残余扫描是两道独立判据。落点 `docs/core/design/PROMPT-SYSTEM.md` 第 34 段。 |
| 2 | Dispatched | 接受。第 30 段「极简档是唯一看得见主题清单的一档」与第 28 段「lazy 锚在完整档留原处」相反。合并为：锚行两档都在场，完整档除 lazy 外把锚行换成正文。落点第 30 段。 |
| 3 | Dispatched | 接受。第 26 段与第 34 段重复「完整档残余扫描放行 lazy」。合并判据：第 26 段留行为结论，第 34 段留执行细节，不再各写一份。 |
| 4 | Dispatched | 接受。批档 §2 的机读清单仍是骨架占位。要列 `docs/core/design/PROMPT-SYSTEM.md`、`docs/core/requirements/PROMPT-SYSTEM.md`、`thincoder-core/prompts/common.md`、`thincoder-core/prompt-files.mjs`、`thincoder-core/prompts/prompt-overlays.mjs`、`thincoder-core/tools/shared.mjs`、`test/integration/tiny-mode.test.mjs`。 |
| 5 | Dispatched | 接受。§2 缺督查证据行。每处落点要一行 `existing: <coordinate> · name: "<verbatim>" · consumers: <who>` 或 `已查无：<查过的面>`。 |
| 6 | Dispatched | 接受。§2 缺三答：解决谁的问题；不修的代价写成具体损失；更便宜方案与代价对比。 |
| 7 | Dispatched | 接受。§2 缺 RTM 增量：`test/integration/tiny-mode.test.mjs` 新增一条「normal + expand=lazy 不内联、锚行原样」。 |

**本轮不做**：不派 eng-coder（无 designToken）；不动 86 处现成锚；不动 `tool-docs` 那 71 份；不新增 config 面；不碰 `#21` 清理档与它的 48 个原件。

### 第 2 轮核验表（主 agent 读盘，2026-11-26T01:56+08:00）

设计席 #3 的交付我逐段对盘核过。**七条评审发现都落对了段**，但读盘又撞出两条，且其自摆的一条上抛项不成立。第 2 轮表：

| # | Action | Detail |
|---|---|---|
| #1 上抛 | Not an issue | 设计席 #3 报「`expandToolDescriptions` 与 `toOpenAISchema` 在 `*.mjs` 下 grep 零命中」不成立。`thincoder-core/tools/shared.mjs` 第 179 行是 `expandToolDescription`（单数）与第 193 行 `toOpenAISchema`，两者真实存在，我上轮读过。该席的 grep 模式多了一个 s。判：工具面真实存在。落点：设计档 §2 第 44 行「同一包含锚机制覆盖工具描述」，本批不改该面源码。 |
| 8 | Dispatched | 🔴 设计档 §2 第 36 段「极简档把它原样留在文本里，不报错」与第 34 段「键名或取值不在闭集里，完整档与极简档同一处失败，点名那一行」直接相反。落点第 36 段：删掉「不报错」，改为「极简档把标识合文法、键段越闭集的锚行原样留在文本里；键段越闭集的锚行两档同一处点名失败」。 |
| 9 | Dispatched | 🔵 设计档 §2 第 18 段「完整档把锚替换成正文，极简档移除主题正文、锚行原样留着」无条件。落点第 18 段：补「写明 `expand=lazy` 的锚替换成 `knowledge get` 取回的引用，不内联」。 |

**本轮不做**：不重写第 34 段已立的键段判据（行为只补第 18 段与第 36 段的档位一致）；不动 86 处现成锚；不动 `tool-docs` 的 71 份；不发起第 2 轮设计评审（等修复回盘后由主 agent 发）。

### 纠正（用户打断，2026-11-26T01:52+08:00）

**第 8 条我判反了，撤回。** 用户原话：「8 那条你小心！极简档就是不展开的！」

- **判据**：极简档不展开主题正文，因此**不执行键段校验**。设计档第 36 段「标识不合锚文法的独占锚行…极简档把它原样留在文本里，不报错」是**正确终态**，保持不动。第 34 段设计席 #3 新立的「键段校验在展开回调内执行…在完整档与极简档同一处失败」是错答，改为：键段校验只在完整档执行；极简档不展开，对锚行原样交回。
- **为什么第 1 条评审 🔴 会被答错**：评审问的是「极简档的键段判据在哪一层执行——装配器回调里，还是只完整档」。设计席 #3 选了「回调里、两档同一处」，那是把执行层与失败面混成一件事。正确答法是「只完整档」。
- **更正我上一条 §1 的第 8 行**：Action 由 Dispatched 改为 Not an issue（附证据：第 36 段原文本身正确）。**第 34 段的档位答法改为第 10 条，重新列入修复。**
- **我的责**：读盘时我拿第 36 段去对第 34 段，信了设计席新写那段，忘了极简档的定位是它自己文首那一句——「极简档移除主题正文」。那一句我一直看得见，却没在判第 8 条时拿它当尺子。**错的是我，不是评审。**

| # | Action | Detail |
|---|---|---|
| 8 | Not an issue | 设计档第 36 段「极简档把它原样留在文本里，不报错」正确。极简档不展开、不校验键段。我上一条判反，撤回。 |
| 10 | Dispatched | 设计档第 34 段「在完整档与极简档同一处失败」改为「键段校验只在完整档执行；极简档不展开主题正文，因此不校验键段、锚行原样交回」。 |

### 第 2 轮核验表（主 agent读盘，2026-11-26T02:03+08:00）

设计席 #5 交回后，我逐段读盘对原文，不只信报告。

| # | Action | Detail |
|---|---|---|
| 34 | Fixed | 设计档第 34 段读回原文：「键段校验只在完整档执行：键名或取值不在闭集里的锚行，在完整档装配期点名那一行。极简档不展开主题正文，因此不校验键段，锚行原样交回。」这一段正确，与用户 01:50 的裁同判。 |
| 36 | Not an issue | 设计档第 36 段读回原文：「极简档的代价写明：标识不合锚文法（大写、含空格）的独占锚行不按主题展开，完整档由残余扫描接住并点名为坏锚，极简档把它原样留在文本里，不报错。」第 2 轮零改动正确。上一条我的错判撤回，已落「纠正」一节。 |
| 18 | Dispatched（第 11 条新立） | 设计档第 18 段第 2 句读回原文：「完整档把锚替换成正文，写明 `expand=lazy` 的锚替换成 `knowledge get` 取回的引用、不内联」。**「替换成引用」与第 26 段「写明 `expand=lazy` 的锚按需留在正文里」、第 30 段「锚行两档都在场」两处相反。** 用户裁的是「填了按需键的，就不预加载」——锚行原样，不是换成一行引用。改为：完整档把不带键或 `expand=inline` 的锚替换成正文；写明 `expand=lazy` 的锚行原样留着，模型经 `knowledge get` 取回。 |
| — | Dispatched（上抛项 #1 驳回） | 设计席 #5 报告里 `[上抛·知会]` 工具面符号名零命中的结论，我自己核过：`ththincoder-core/tools/shared.mjs` 的 `expandToolDescription`（单数，第 179 行）与 `toOpenAISchema`（第 193 行）真实存在。席 #5 已按此驳回，第 66 行引的是单数名，无须改。 |

**本轮不做**：不改第 34 段与第 36 段；不动 86 处现成锚；不在本档案里落设计凭证 token 的值或占位。

### 第 3 轮核验与覆盖账（主 agent读盘，2026-11-26T02:12+08:00）

设计席 #7 交回后，我读盘核第 18 段原文：

> 完整档把不带键或 `expand=inline` 的锚行替换成主题正文；写明 `expand=lazy` 的锚行原样留着、不内联，模型按需经 `knowledge get` 取回；极简档移除主题正文、锚行原样留着。

第 18 段改对了。设计档七段（第 18 / 26 / 28 / 30 / 32 / 34 / 36 段）现在同判：lazy 锚行两档都在场，键段校验只在完整档，极简档不展开、不校验键段、锚行原样交回。

**覆盖账**（本批与同面各批的关系，逐批登记）：

| 批 | 对象 | 与 #22 的关系 |
|---|---|---|
| #22（本批） | 知识库锚的文法与装配判据：`expand=inline|lazy` 的键段、缺省内联、lazy 逐锚按需 | 本批自己 |
| #21 | 仓根 48 个被忽略日志与一次性探针的可逆挪出。已收口 2026-11-26，行 #21 已核销 | 不重叠：对象在仓根工作区，本批对象是提示词与装配器判据 |
| #20 `turn-round-terminology` | turn 与 round 的术语统一 | 不同对象，同目标档 `thincoder-core/prompts/common.md`： #20 改「轮」的术语，本批改知识库那一节第 30 行的三档文法句。同一目标档不同节，派实施时串行 |

**本轮不做**：不派 eng-coder（等第 2 轮设计评审签 token）；不动 86 处现成锚；不动 `tool-docs` 的 71 份。

### 第 2 轮设计评审裁决（2026-11-26T02:15+08:00）

评审：design 轨，reviewId `aaeb3cb2-e598-4a75-974a-8d1a9c584e9d`，`VERDICT: pass`，designToken 已签。上一轮 7 条里 6 条已在盘上消解；唯一 🔴（键段判据）已按「只在完整档」落定，两档同判后不再列。新 4 条逐条核过原文，全部成立。

| # | Action | Detail |
|---|---|---|
| 1 | Dispatched | 文档归属收敛。设计档 §2 的「常驻面只写一句用途」判据与 `docs/core/design/TOOLS.md` §1.3「工具描述的书写口径」各写一份可执行判据，改一处漏一处就分叉。收敛到 `TOOLS.md` §1.3 为唯一可执行处，设计档 §2 只留「两面同文法」并指过去。落点：`docs/core/design/PROMPT-SYSTEM.md` §2 与 `docs/core/design/TOOLS.md` §1.3。 |
| 2 | Dispatched | 键法收窄到至多一对键值 `[ expand=inline|lazy ]`。现文法 `[ key=value ... ]` 允许多对，需求只给一个可省键位；`expand=inline expand=lazy` 同写不失败、也不定谁赢。本批允许面只到一对。落点：设计档 §2 第 28 段。 |
| 3 | Dispatched | 节坐标换成盘上逐字「## 知识库与 `knowledge` 工具：方法与约定的唯一出处」，或改成以节首句定位。落点：设计档 §2 与 §9 验证行。 |
| 4 | Dispatched | §2「现成件三答」下四行全是 `existing:`，没有 `none found:` 一行，也没有 `existing but unusable:` 一行。补两行：查过哪些面、有无相关。 |

**本轮不做**：不派 eng-coder，等用户批准；不动 86 处现成锚；不动 `tool-docs` 的 71 份；不改需求档（本轮 4 条均在设计档与批档 §2 内）。

### 第 4 轮 · 实施核对与 §5 补记

eng-coder #10 在写盘完成后报告被上游 502 吞掉，`status` 读 `unsettled`，随后从队列消失。产品面改动经盘上逐个核对成立：

- `thincoder-core/prompt-files.mjs`：锚行正则放宽键段、键名与取值闭集、`lazy` 判据、残留面放行 lazy 锚行。
- `thincoder-core/prompts/common.md`：三档文法句补可省键段（该档已随另一实例的提交 `aa62de08` 入库，盘上读回正确）。
- `test/integration/tiny-mode.test.mjs`：新增集成用例 `CLI 50-10`，实跑通过。
- `thincoder-core/prompt-overlays.mjs`、`thincoder-core/tools/shared.mjs`：零改动，符合设计——键写在正文里，两条缝共用同一展开器。

读数：`test/integration/tiny-mode.test.mjs` 7 用例 6 通过 1 失败；`test/integration/tool-description-tiers.test.mjs` 3 用例全通过。

失败那一条是 `CLI 50-9`，根因不属本批：另一实例把 `thincoder-core/prompts/persona-engineering.md` 的「本轮」改成「本会话轮」，该用例仍断言旧措辞。修它在那个实例的写域，本批不碰。

本轮派 eng-coder #11 只做一件事：补 §5 实施记录与落地核对行。禁做：改被审设计文档与需求文档（凭证绑那一版字节）、改他人写域、改代码。

### 第 5 轮 · 坏锚与 lazy 豁免的交叉判据

- **已定决定**：残余扫描的 lazy 豁免绑「文法成立的锚且键段解析为 lazy」，不绑行内出现那串字；标识不合锚文法的独占行即使带 `expand=lazy` 仍是坏锚，完整档点名失败。 · 依据：「标识不合锚文法（大写、含空格）的独占锚行不按主题展开，完整档由残余扫描接住并点名为坏锚，极简档把它原样留在文本里，不报错。」 · 时间：2026-11-26 04:4x
- 同节前一句的宾语是「剩下的独占**锚行**」，id 不合 `[a-z0-9-]+` 的行从来不是锚行，不落在那句的豁免面里。两句同判，不构成冲突。
- 落法：`KNOWLEDGE_ANCHOR_RESIDUAL_LINE_RE` 去掉 lazy 负向断言；回调把原样放回的行记进集合，残余扫描跳过集合内成员。用例补两条：完整档对不合文法的 id 加 lazy 抛错，极简档原样交回不报错。
- 设计档原句「除写明 `expand=lazy` 的外」的措辞可再收窄一格；本批不改被审文档（凭证绑那一版字节），收口时结清。
- 时序自陈：这条裁定先经 `send` 下给 eng-coder #11，随后才补记本行，与「先落 §1 再派席位」的顺序相反。决定内容与落点不受影响。

### 第 6 轮 · 落地后的设计句同步（收口前）

§5「落地核对」点出三句因落地而失效的设计句，另有两处节坐标指不到盘上的标题。五处一并同步，派设计席改，本批内结清，不留债。

- **已定决定**：`docs/core/design/BATCH-RECORD.md` 读面块末句的返回式改成 `return tiny || lazy ? line : body + terminator`。 · 依据：「极简档下 `expandKnowledgeTopics` 的返回式逐字 `return tiny ? line : body + terminator`。」 · 时间：2026-11-26 05:0x
- **已定决定**：`docs/core/design/PROMPT-SYSTEM.md` 锚形状段把 `{{knowledge:<id>[ key=value ...]}}` 收成 `{{knowledge:<id>[ key=value]}}`，并写明键段至多一对。 · 依据：「锚的形状是独占一行 `{{knowledge:<id>[ key=value ...]}}`，行里写的是主题清单里的一个主题标识；键段可省，键名闭集只含 `expand`，取值闭集是 `inline` 与 `lazy`。」 · 时间：2026-11-26 05:0x
- **已定决定**：同档坏锚段的豁免收窄成「文法成立且写明 `expand=lazy` 的」。 · 依据：「完整档展开之后仍剩下的独占锚行，除写明 `expand=lazy` 的外，就是坏锚：装配在返回前扫一遍，命中即失败并点名那一行。」 · 时间：2026-11-26 05:0x
- **已定决定**：同档第 22 行与第 336 行两处 `## Knowledge topics` 坐标改成盘上真实节标题 `## 知识库与 \`knowledge\` 工具：方法与约定的唯一出处`。 · 依据：「`common.md` 的常驻指引节 `## Knowledge topics` 排在第一个知识锚之前，`{{knowledge:doc-lookup}}` 落在这节之后。」 · 时间：2026-11-26 05:0x
- 依据三条来自本轮 grep 逐字读到的原文；第 4 条的盘上标题来自 `thincoder-core/prompts/common.md` 的 `^##` 清单。
- 禁止面：不动 `docs/core/requirements/**`（本批不涉需求改动）；不动 `thincoder-core/prompts/**`（另一实例写域）；不动代码与用例；不重述机制，只把已落地的判据写回设计档。
- 设计凭证说明：这五处改的是被审字节，凭证随之失效；本批不再派 eng-coder，凭证在收口时消费。

### 第 6 轮 · 追加更正（我的一处伪造逐字）

- **已定决定**：`docs/core/design/BATCH-RECORD.md` 读面块按盘上真实形状写成 if 分支两行，不改成三元式；代码零改动。 · 依据：「if (tiny || lazy) { kept.add(line.trim()); return line } 与 return body + terminator」 · 时间：2026-11-26 05:1x
- 更正原因：本轮 §1 裁定行里我写的 `return tiny || lazy ? line : body + terminator` 是照语义拼的形状，盘上从没有这个表达式。设计档那句带「逐字」，写不存在的串就是伪造引用。
- 设计席 #12 上抛指出这一点，我认可；本条替代上一行里的返回式形状。

## §2 批次任务与设计（eng-designer）
**状态行**：设计完成

### 覆盖账

| 台账行 | 状态 | 与这批的关系 |
|---|---|---|
| #22 core · knowledge-anchor-lazy-expand | 在途 · 归批 · task_book = 本档 | 本批唯一覆盖行 |
| #21 tech_todo · repo-root-scratch-log-cleanup | 在途 · 归批 · task_book = `docs/batches/2026-11-26-repo-root-scratch-log-cleanup.md` | 另一批在飞；落点是仓根日志，与本机制不重叠 |
| #20 core · turn-round-terminology | 在途 · 归批 · task_book = `docs/batches/2026-11-26-turn-round-terminology.md` | 同落一个文件、不同节：它改 `thincoder-core/prompts/**/*.md` 里的「轮」字（含 `common.md`），本批改 `common.md` 的知识锚键段 |

以上三行的状态归主 agent；覆盖账只登记关系，不构成本批对它们的处置。

### 目的与代价链

- **解决谁的问题**：写提示词母版的人，与读极简档基线的模型。母版作者要把一个长主题的引用改成按需 `knowledge get` 取回；读极简档的读者不该为一行可省的引用付整段正文的预算。
- **不修的代价**：需求 §5 末条已把键位写进需求，产品面不同步落就是需求与实施矛盾。写进母版的一行 `expand=lazy` 在完整档会被残余扫描判成坏锚，整档装配失败，第一个用它的母版作者就撞上这个失败。
- **为什么不选更便宜的做法**：更便宜的一是全局 config 或 manifest 键，一处开关；代价是它开在「全局」上，而这条裁的是「这一处引用要不要内联」，全局键还要新开一个配置写入面。二是按主题标识白名单，母版一改标识就静默失效。用户已裁定没有全局配置面。

### 本批条目（覆盖）

| # | 条目 | 判据 |
|---|---|---|
| 1 | 键段进文法：`{{knowledge:<id>[ key=value]}}`，键段可省、至多一对键值，键名闭集只含 `expand`，取值闭集 `inline` 与 `lazy` | design §2「完整档与知识单源」锚的形状段写明这两个闭集与「至多一对」；`{{knowledge:doc-lookup}}` 不带键仍匹配并内联 |
| 2 | 展开条件 `tiny` 或锚内 `expand=lazy` | design §2 坏锚段：写 `expand=lazy` 的锚不是坏锚，完整档扫过它不失败 |
| 3 | 键段判据住在展开回调里，只在完整档执行 | design §2 键段段首句：未知键名与未知取值各一行，在完整档装配期点名那一行；极简档不展开主题正文，不校验键段，锚行原样交回 |
| 4 | 键只住锚行，两面同归一文法，没有全局面 | design §2 工具描述那一段「共用同一文法」；全文无 config 键、manifest 键、环境变量 |

### 设计档落点（本轮已落盘）

- **锚的形状段**：补键段文法与两个闭值集，并写明句子里的占位写法 `{{knowledge:<id>}}` 仍不是锚。
- **极简档主题清单段**：删掉「极简档是唯一看得见主题清单的一档」这句。它和坏锚段「lazy 锚在完整档留原处」相反；现在写的是锚行两档都在场。
- **键段判据独立成段**：键段校验只在完整档执行；键名或取值不在闭集里，完整档装配期点名那一行。极简档不展开主题正文，不校验键段，锚行原样交回。完整档的残余扫描另算一道，只接住形不成锚行的独占行。
- **极简档代价段**：删掉重复的「完整档扫描放行 lazy」，行为结论只留坏锚段那一处。

### 机制设计

- **文法**：锚行 = `{{knowledge:<id>[ key=value]}}`，键段至多一对键值。`<id>` 收 `[a-z0-9-]+`；键段以一个空格起头、可省；键名闭集 `expand`，取值闭集 `inline`、`lazy`。
- **两档行为**：完整档把不带键或 `expand=inline` 的行换成主题正文，`expand=lazy` 的行原样留着；极简档把每一行原样留着。
- **键段判据住回调**：`expandKnowledgeTopics` 的替换回调先校验键段，键名或取值不在闭集就抛错并点名那一行。校验只在完整档执行：极简档不展开主题正文，因此不校验键段，锚行原样交回。
- **残余扫描**：完整档展开之后，独占一行、以 `{{knowledge:` 起头并以 `}}` 收尾、且不含 `<>` 的行，除文法成立且写明 `expand=lazy` 的外都判坏锚。豁免绑文法成立的锚，不绑行内出现那串字：id 不合 `[a-z0-9-]+` 的独占行即使带 `expand=lazy` 仍是坏锚。极简档不跑这道扫描。
- **标识解析**：两档都先把锚里的标识解析成主题条目，解析不到就点名失败。这是极简档留下的锚行不会因此变绿的原因。
- **两面同文法**：工具描述的锚与提示词母版的锚同一文法、同一重复标识失败、同一未解析失败，差别只在装配点。

**受影响文件（机读清单）**

```
| 档 | 分拆方案 |
|---|---|
| thincoder-core/prompt-files.mjs | — |
| thincoder-core/prompts/common.md | — |
| thincoder-core/prompt-overlays.mjs | — |
| test/integration/tiny-mode.test.mjs | — |
| thincoder-core/tools/shared.mjs | —（本批只读，零改动） |
| docs/core/design/PROMPT-SYSTEM.md | — |
| docs/core/requirements/PROMPT-SYSTEM.md | — |
```

### 分档结论

- **源档一件**：`thincoder-core/prompt-files.mjs`，未越设计时线 500，分拆方案一格写 `—`。
- **提示词母版一件**：`thincoder-core/prompts/common.md`，未越线，落一句三档文法。
- **装配表一件**：`thincoder-core/prompt-overlays.mjs`，本批零改动；键住锚行，模式参数的传法不动。
- **单测一件**：`test/integration/tiny-mode.test.mjs`，新增一个用例，见下方 RTM delta。
- **只读一件**：`thincoder-core/tools/shared.mjs`，本批零改动；设计档 §2「同一包含锚机制覆盖工具描述」那一段引它的 `expandToolDescription` 与 `toOpenAISchema`。
- **文档两件**：`docs/core/design/PROMPT-SYSTEM.md` 本轮已改，改的是 §2「完整档与知识单源」母版段那一句；`docs/core/requirements/PROMPT-SYSTEM.md` 的 §5 键位句已在盘上，归主 agent 的手笔。
- **量法**：尺 = `countContentLines`（`thincoder-core/agent-tools/batch-tier-gate.mjs` 导出），逐档量盘上此刻，读数 228 / 187 / 94 / 386 / 498 五项全部未越 500 收口线。
  ```
  node -e "import('file:///D:/teamcode/thincoder/thincoder-core/agent-tools/batch-tier-gate.mjs').then(m=>{const fs=require('fs');for(const p of ['thincoder-core/prompt-files.mjs','thincoder-core/prompts/common.md','thincoder-core/prompt-overlays.mjs','test/integration/tiny-mode.test.mjs','thincoder-core/tools/shared.mjs'])console.log(p,m.countContentLines(fs.readFileSync(p,'utf8')))})"
  ```

### 验收对照

| # | 判据 | 读到什么算错 |
|---|---|---|
| 1 | requirement §5 末条：不写键位与 `expand=inline` 等价 | `{{knowledge:doc-lookup}}` 不带键的行没有被换成主题正文；或 `expand=inline` 与不写结果不同 |
| 2 | requirement §5 末条：`expand=lazy` 装配期不内联，锚行原样进模型可见文本 | 完整档装配后 lazy 那一处出现主题正文；或完整档残余扫描把这一行判成坏锚 |
| 3 | requirement §5 末条：未知键名或未知取值在完整档装配期点名失败 | 完整档带 `expand=leez` 或 `bogus=lazy` 时装配正常返回，一行都没点名；极简档不校验键段，锚行原样交回，不算错 |
| 4 | design §2 标识解析段：标识合文法而主题不在清单里，两档都失败 | 极简档装配正常返回，一行都没点名 |
| 5 | design §2 工具描述段：两面同一文法 | 工具描述里的 lazy 锚在完整档被换掉正文，或在极简档消失 |

### 集成 delta（RTM）

- **新增**：`test/integration/tiny-mode.test.mjs` 的 `CLI 50-10`：normal 档下 `expand=lazy` 的锚行不内联、主题正文不在场、锚行逐字在场；另断言 `expand=leez` 与 `bogus=lazy` 在完整档抛错并点名那一行，及极简档两种键都落在锚行原文上而不报错。
- **改写**：无。**删除**：无。

### 实施轮落点（eng-coder 照此落）

- `thincoder-core/prompt-files.mjs` 四处：
  1. `KNOWLEDGE_ANCHOR_LINE_RE` 收可省键段，id 位仍是 `[a-z0-9-]+`。
  2. `expandKnowledgeTopics` 的替换回调：只在完整档那一路先解析键段，键名或取值不在闭集即抛错并点名那一行；随后照旧解析主题与重复标识。极简档不展开，锚行原样放回。
  3. 回调那次返回 `tiny ? line : body + terminator`：极简档与 `expand=lazy` 都放回锚行原文。
  4. `KNOWLEDGE_ANCHOR_RESIDUAL_LINE_RE` 那道残余扫描：写明 `expand=lazy` 的行不属于它接住的面。
- `thincoder-core/prompts/common.md` 知识库那一节的知识锚句：`{{knowledge:<id>}}` 扩成带可省键段的形态，写清不填键即内联、`expand=lazy` 按需取回。
- 单测按上面的 RTM delta 落地，定向跑 `node --test test/integration/tiny-mode.test.mjs`。

### 关键决策

- **键段判据住回调，执行点随档**。需求说「装配期点名失败」；键段校验只在完整档执行，键名或取值不在闭集里的锚行，完整档装配期点名那一行。极简档不展开主题正文，因此不校验键段，锚行原样交回。
- **键只住锚行，不开全局面**。用户否掉 config 键、manifest 键与环境变量，三者各是一个新的写入面。
- **现成 86 处锚一个不改**：键可省，不填就是现行行为。
- **标识不合锚文法的行在极简档原样留着、不报错**是既有代价，本批不借机扩判据。

### 现成件三答（督查证据）

- `existing: thincoder-core/prompts/common.md · name: "{{knowledge:<id>}} 点名一个知识主题；展开之后，它讲的方法与约定就是权威。" · consumers: 三档装配的读者`
- `existing: thincoder-core/prompt-files.mjs · name: "export function expandKnowledgeTopics(text, { tiny = false } = {})" · consumers: 提示词槽与工具描述的装配期展开`
- `existing: thincoder-core/prompt-overlays.mjs · name: "expandKnowledgeTopics(content, { tiny: mode === \"tiny\" })" · consumers: 三档装配入口`
- `existing: test/integration/tiny-mode.test.mjs · name: "CLI 50-8 母版行内真实标识按正文原样进入两档，独占一行的同一标识才展开" · consumers: 两档展开行为的集成面`

### 上抛项

- `[上抛·知会]` **评审表按段落号定位**。设计档 §2 的节不带段落序号，裁决表里「第 26 段」「第 30 段」「第 34 段」这类位置本轮只能按节标题与原文句对上；后续裁决表请用节名加原文句定位。

### 勘察行

- 查过：`docs/core/design/PROMPT-SYSTEM.md` §2 全文、`docs/core/requirements/PROMPT-SYSTEM.md` §5 末条、`thincoder-core/prompt-files.mjs` 的锚行文法与 `expandKnowledgeTopics` 全文、`thincoder-core/prompts/common.md` 的知识库节、`thincoder-core/prompt-overlays.mjs` 的三处调用点、`test/integration/tiny-mode.test.mjs` 的 50-8、`thincoder-core/tools/shared.mjs` 的两个展开器符号名。
- 标准层读过：`docs/core/standards/CODE-TIER.md` 与 `docs/core/standards/METHODOLOGY.md`。
- 未查：`docs/core/design/TOOLS.md` 的工具描述书写口径一节。

### 第 3 轮点修（#18 落地，2026-11-26）

- **#8 保持**：极简档代价那一段一字不动。主 agent 的裁是：极简档不展开主题正文，因此不校验键段。
- **#18 落地**：设计档 §2「完整档与知识单源」的母版段改成「完整档把不带键或 `expand=inline` 的锚行替换成主题正文；写明 `expand=lazy` 的锚行原样留着、不内联，模型按需经 `knowledge get` 取回」。改前那句把 lazy 锚写成「替换成 `knowledge get` 取回的引用」，与同节坏锚段的「主题正文不内联……按需留在正文里」、需求 §5 末条「锚行原样进入模型可见文本」两处相反。
- **#9 与 #18 同终态**：母版段那一句在本轮定稿为锚行原样，§2 全文不再有「替换成取回的引用」形。
- **#10 保持**：键段判据那一段零改动，原文即「键段校验只在完整档执行……锚行原样交回」。

**文档检查闸**：`doc_check` 的 gate 模式（target = 仓根，docs = `docs/core/design/PROMPT-SYSTEM.md`）首行 `DOC-CHECK GATE: PASS`，零命中。改动区 = 设计档 §2「完整档与知识单源」的母版段那一句。

**核实行**：`thincoder-core/tools/shared.mjs` 导出 `export function expandToolDescription(text, mode) {` 与 `export function toOpenAISchema(tool, mode) {`，工具面真实存在；设计档 §2「同一包含锚机制覆盖工具描述」段引的就是单数名，本批对该面零改动。量法 = 内建 grep 该两个符号名，各一处命中。

**已落条目的路径更正**：本档上一轮把设计档写进了一个含中文目录名的路径，盘上没有它；设计档的真实路径是 `docs/core/design/PROMPT-SYSTEM.md`。上面两条读数都是在更正后的路径上取的。

### 第 6 轮点修（收口前，2026-11-26）

§1 第 6 轮点名的五处，逐条对盘落定：

- `docs/core/design/PROMPT-SYSTEM.md` 锚形状段：`{{knowledge:<id>[ key=value ...]}}` 收成 `{{knowledge:<id>[ key=value]}}`，写明「键段可省、至多一对键值」。依据 `thincoder-core/prompt-files.mjs` 的 `parseKnowledgeAnchorKey` 注释逐字「键段至多一对键值；键名或取值不在闭集里就抛错」，它对 `expand=inline expand=lazy` 直接抛错。
- 同档坏锚段：豁免收窄成「除文法成立且写明 `expand=lazy` 的外，就是坏锚」，与第 5 轮「豁免绑文法成立的锚、不绑那串字」同判。
- 同档两处节坐标：`## Knowledge topics` 换成盘上真实标题 ``## 知识库与 `knowledge` 工具：方法与约定的唯一出处``。读法 = `thincoder-core/prompts/common.md` 的 `^##` 清单里逐字读到该标题。
- `docs/core/design/BATCH-RECORD.md` 读面块末句：返回式改成代码真实形状——极简档下回调按 `if (tiny || lazy) { kept.add(line.trim()); return line }` 把锚行整行放回，否则逐字 `return body + terminator`。

**与 §1 字面的偏差已裁**：§1 第 6 轮给的目标串 `return tiny || lazy ? line : body + terminator` 是照语义拼的形状，盘上没有这一句。父侧 2026-11-26 04:17 裁「认可你的落法。按盘上真实两行写，不改代码去凑三元式。」，并要求保留「极简档下」限定、不扩成两档通讲——本档那一句照此定稿。

**本轮扫出的邻近不一致**：`docs/core/design/PROMPT-SYSTEM.md` §9 验证行原写「独占一行的真锚完整档展开成正文」，与 §2 母版段与坏锚段「`expand=lazy` 的锚行原样留着」相反。已按档与按键分开：不带键或 `expand=inline` 的完整档展开、极简档原样；`expand=lazy` 的两档都原样。这是把已有规则同步到验证行，不新增判据。

§2 自身三处随设计档同步：条目 1 判据与「机制设计 · 文法」行的文法串去掉 `...` 并写「至多一对」；「残余扫描」行的豁免收窄同设计档。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-26

    | # | Severity | Status | Evidence |
    |---|---|---|---|
    | 1 | 🔴 | New | 需求 §5 末条「未知键名或未知取值是坏锚，装配期点名失败」；设计 §2「完整档与知识单源」第 34 段「极简档不跑扫描，这一行原样留在文本里，不报错」 |
    | 2 | 🔵 | New | 设计 §2「完整档与知识单源」第 44 段；TOOLS 设计 §1.3「工具描述的书写口径」 |
    | 3 | 🔵 | New | 设计 §2「完整档与知识单源」第 28 段与第 30 段末句 |
    | 4 | 🟡 | New | 批档 §2 机读清单占位行 |
    | 5 | 🟡 | New | 批档 §2 无督查证据行 |
    | 6 | 🟡 | New | 批档 §2 无现成件三答 |
    | 7 | 🟡 | New | 批档 §2 无集成 delta；批档 §1「未落盘项登记」 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 4 · 🔵 2 · 未标 0


### 轮次 2（评审子代理）

**结算**：已签发（pass）· 2026-11-26

    | # | Severity | Status | Evidence |
    |---|---|---|---|
    | 1 | 🔵 | New | 设计 §2「常驻面只写一句用途：这个工具干什么。动作细则、分支、错误形、选择规则、示例与背景解释都在展开面，占多长都算。」；TOOLS §1.3「常驻面只写用途一句话，其余进展开面」 |
    | 2 | 🔵 | New | 需求 §5「同一标记可带一个可省的键位 `expand=inline\|lazy`」；设计 §2「{{knowledge:<id>[ key=value ...]}}」 |
    | 3 | 🔵 | New | 设计 §2「`## Knowledge topics`」与 §9「`## Knowledge topics` 的常驻指引首句…」；`common.md`「## 知识库与 `knowledge` 工具：方法与约定的唯一出处」 |
    | 4 | 🟡 | New | 批档 §2「### 现成件三答（督查证据）」下的 `existing:` 行 |
    VERDICT: pass
    计数：🔴 0 · 🟡 1 · 🔵 3 · 未标 0

## §4 用户批准（主 agent）

## 用户批准与逐字指令

- 2026-11-26 01:30：「可以，就这样。」—— 批准键名 `expand`、取值 `inline|lazy`、缺省 `inline`，86 处现成锚一个不改。
- 2026-11-26 02:13：「你拿到token为什么不实施！赶紧停了设计器！」—— 按意图判为实施授权：下令立即带凭证派 eng-coder，并停掉当时在跑的设计席修复轮。本轮据此取消设计席 #9。
- 2026-11-26 02:2x：「文档改了token就失效了！」—— 批准附带约束：凭证有效期内被审文档零写入。
- 2026-11-26 02:2x：「提示词里没有要求你拿到token就实施吗？！」—— 纠正：评审通过、凭证签发之后先派 eng-coder，文档修补排在实施之后。

批级授权：`自动推进` 行读 `未授权`；本批每一步由上述逐条指令分别放行。

## §5 实施记录（eng-coder）
**状态行**：实施完成



### 交付摘要（2026-11-26）

- **文法**：锚行带一个可省键段；键名闭集 `expand`，取值闭集 `inline` 与 `lazy`；至多一对键值，两对即点名报错。
- **完整档**：不带键或 `expand=inline` 的锚行换成主题正文；`expand=lazy` 的锚行原样留着、不内联，模型按需经 `knowledge get` 取回。
- **极简档**：每一行锚行原样交回，不展开主题正文，不校验键段。
- **判据**：未知键名或未知取值在完整档装配期点名那一行；标识合文法而主题不在清单里两档都点名失败；完整档残余扫描只放行装配自己原样放回的锚行。

### 落点

| 文件 | 落点 | 依据 |
|---|---|---|
| `thincoder-core/prompt-files.mjs` | `KNOWLEDGE_ANCHOR_LINE_RE` 收可省键段，id 位仍 `[a-z0-9-]+` | 依据 `docs/core/design/PROMPT-SYSTEM.md`「锚的形状是独占一行 `{{knowledge:<id>[ key=value ...]}}`，行里写的是主题清单里的一个主题标识」 |
| 同上 | `KNOWLEDGE_ANCHOR_KEY_NAME` 与 `KNOWLEDGE_ANCHOR_KEY_VALUES` 两个闭集 | 依据 `docs/core/requirements/PROMPT-SYSTEM.md`「同一标记可带一个可省的键位 `expand=inline\|lazy`」 |
| 同上 | `parseKnowledgeAnchorKey`：至多一对、键名与取值校验、错误文本带作者写的那一行 | 依据 `docs/core/design/PROMPT-SYSTEM.md`「键段校验只在完整档执行：键名或取值不在闭集里的锚行，在完整档装配期点名那一行。」 |
| 同上 | 展开回调：`lazy` 与极简档原样放回，并把放回的行登记进 `kept` 集合 | 依据 `docs/core/design/PROMPT-SYSTEM.md`「写明 `expand=lazy` 的锚行原样留着、不内联，模型按需经 `knowledge get` 取回」 |
| 同上 | `KNOWLEDGE_ANCHOR_RESIDUAL_LINE_RE` 去掉按子串的 lazy 豁免，改由 `kept` 集合过滤 | 父侧裁决：豁免绑「文法成立的锚且键段解析为 lazy」 |
| `test/integration/tiny-mode.test.mjs` | 新增 `CLI 50-10`；`CLI 50-1` 的锚行识别器认可省键段 | 批档 §2「集成 delta（RTM）」 |
| `test/rtm/tooling.md` | CLI 50 节新增 50-10 行；节注「九态」改「十态」 | 同上（清单外改动，见决定披露表） |

### 决定披露表

| # | 决定 | 理由 | 影响面 |
|---|---|---|---|
| 1 | 补 `test/rtm/tooling.md` 的 50-10 行与「十态」枚举 | 集成 delta 的索引与计数要跟着用例走，缺一行就是用例与索引脱节 | 清单外文件一条 |
| 2 | 键段写两对时显式报「must be a single key=value pair」 | 原实现把它读成「未知取值」，报文把作者领偏；代码评审第 1 轮 #2 | `parseKnowledgeAnchorKey` 与 50-10 一条断言 |
| 3 | `CLI 50-1` 的锚行识别器认可省键段 | 原识别器只认无键锚形，母版一用 lazy 这条判据就误红；代码评审 #3 | 测试内部识别器 |
| 4 | `CLI 50-10` 注释与断言文案去掉段号，换节名加原文句 | 段号随任何插入漂；代码评审 #7 | 注释与断言文案 |
| 5 | 残余扫描按 kept 集合过滤（父侧裁决落地） | id 笔误加 lazy 的独占行原本静默通过，模型拿到一行取不回来的锚 | 回调与 50-10 两条断言 |
| 6 | 未改 `docs/core/design/**` 与 `docs/core/requirements/**` | 设计凭证冻结窗内文档零写入（§4 用户约束） | 设计漂移两行进落地核对 |
| 7 | 未改 `thincoder-core/prompts/**` | 另一实例的写域，本批只读 | 无 |
| 8 | 未改 RTM 50-1 与 50-9 两行的英文原句 | 那两行漂在提示词译法那批的改动面，不属本批 | 登记为知会 |

### 验证读数

| 检查 | 命令 | 结果 |
|---|---|---|
| 集成用例（本批改动面） | `node --test test/integration/tiny-mode.test.mjs` | 7 tests / 7 pass / 0 fail（含 `CLI 50-1`、`CLI 50-8`、`CLI 50-10`） |
| 工具描述档位 | `node --test test/integration/tool-description-tiers.test.mjs` | 3 tests / 3 pass / 0 fail |
| 文档闸 | `doc_check` mode=gate，docs = `test/rtm/tooling.md` | 首行 `DOC-CHECK GATE: PASS` |

行为探针读数（直接调展开器，不经用例）：不带键与 `expand=inline` 内联主题正文；`expand=lazy` 锚行逐字在场且正文不在场；`expand=leez` 与 `bogus=lazy` 完整档抛错、极简档原样交回；标识合文法而主题不在清单里两档都抛错；`{{knowledge:Bad-Id expand=lazy}}` 完整档点名抛错、极简档原样交回；占位行与句内标记两档都原样。

闸的负向验证：用一个刻意写坏行号锚的临时探针文件跑同一道闸，回执首行 `DOC-CHECK GATE: REFUSED` 并点名那一行；探针已删，仓内零残留。

### 审计与代码评审轮次

- 内部偏离审计（只读探索子代理）1 轮：部分实现、悄悄简化、文档漂移三类零发现；清单外改动两条（RTM 行、临时探针），探针零净变更。
- `advisor` 代码评审第 1 轮：`VERDICT: pass`，🔴 0 · 🟡 5 · 🔵 2。
- 修正轮 1：键段多对改显式报错（#2 代码侧）、50-1 识别器认可省键段（#3）、50-10 注释去段号（#7）。
- `advisor` 代码评审第 2 轮：🔴 0；#3 与 #7 记 Fixed，其余为文档或裁定项。
- 父侧裁决（§1「第 5 轮 · 坏锚与 lazy 豁免的交叉判据」）后落修正轮 2：残余扫描的 lazy 豁免改绑 `kept` 集合，用例补两条断言。
- `advisor` 代码评审第 3 轮（只复核修复主张）：🔴 0；#1 #3 #5 #7 记 Fixed，剩 #2 #4 #6 三条为文档面。
- 终态：`clean`（功能面无未决；文档面三条见「落地核对」与「未做与待收口」）。

### 落地核对

- `docs/core/design/BATCH-RECORD.md` 的「读面」块末句原句：「极简档下 `expandKnowledgeTopics` 的返回式逐字 `return tiny ? line : body + terminator`。」现表达式是 `return tiny || lazy ? line : body + terminator`。我未改该档。
- `docs/core/design/PROMPT-SYSTEM.md` §2「完整档与知识单源」锚的形状段原句：「锚的形状是独占一行 `{{knowledge:<id>[ key=value ...]}}`，行里写的是主题清单里的一个主题标识；键段可省，键名闭集只含 `expand`，取值闭集是 `inline` 与 `lazy`。」现解析器至多收一对键值，`...` 这一形被点名拒绝。我未改该档。
- 同节坏锚段原句：「完整档展开之后仍剩下的独占锚行，除写明 `expand=lazy` 的外，就是坏锚」——实施按 §1「第 5 轮」的裁决读作「剩下的独占锚行」：豁免只落在文法成立的 lazy 锚上。设计档原句未动，收口时结清。

### 未做与待收口

- `[上抛·知会]` RTM 50-1 与 50-9 两行的英文原句在盘上零命中（实际断言是中文），属提示词译法那批的改动面，本批不碰。
- 设计档 §2「锚自成一块」与 §9 验证行仍写 `## Knowledge topics`，盘上是中文节标题；同属设计档，非本笔。
- 本批无新增台账行建议。

## §6 验证与收口（父代理）

## 6. 验证与收口

### 验证读数

| 检查 | 命令 | 结果 |
|---|---|---|
| 全量集成套件 | `node test/run.mjs` | 274 tests / 274 pass / 0 fail |
| 本批改动面用例 | `node --test test/integration/tiny-mode.test.mjs` | 7 / 7 pass（含新增 `CLI 50-10`） |
| 工具描述档位 | `node --test test/integration/tool-description-tiers.test.mjs` | 3 / 3 pass |
| 本批新增用例 | `CLI 50-10`（锚内 `expand=lazy`） | 通过；`test/rtm/tooling.md` 已登记该行、节注改「十态」 |
| 代码档位（收口线 800） | `countContentLines` | `thincoder-core/prompt-files.mjs` 255 · `test/integration/tiny-mode.test.mjs` 425，均不需分拆方案 |
| 文档闸 | `doc_check` mode=gate | `DOC-CHECK GATE: PASS`（本批每次落盘同读数；负向探针曾以 `REFUSED` 验证过这道闸会拒） |
| 单元测试档 | 本批未建 | 收口时仓内无残档 |

### 落地核对

§5 点出的三句因落地失效的设计句，加上两处指不到盘上标题的坐标，本批内全部同步，核过盘上原文：

- `docs/core/design/BATCH-RECORD.md` 读面块：回调按 `if (tiny || lazy) { kept.add(line.trim()); return line }` 整行放回，否则 `return body + terminator`。
- `docs/core/design/PROMPT-SYSTEM.md` 锚形状段：`{{knowledge:<id>[ key=value]}}`，键段可省、至多一对键值。
- 同档坏锚段：豁免为「文法成立且写明 `expand=lazy` 的外」。
- 同档两处 `## Knowledge topics` 坐标换成盘上真实节标题；该标题在本档已零命中旧串。
- 同档 §9 验证行同步为「不带键或 `expand=inline` 的完整档展开成正文，写明 `expand=lazy` 的两档都原样保留成标识行」。

结论：代码、需求档、设计档三面同判，无未决不一致。

### 未修项与去处

- 设计评审第 2 轮 #1（`PROMPT-SYSTEM.md` 与 `TOOLS.md` §1.3 各写一份可执行判据）与 #4（§2 三答只载一答）：设计席 #9 被用户叫停时未落。两处都在记录面与文档归属面，不影响判据、代码与用例；本批不重开设计档改动，留给这两份档各自那一轮。
- `EVIDENCE-DISCIPLINE.md` 仍用旧节标题 `## Knowledge topics`（设计席 #12 报告的范围外 lead）：同一坐标漂移的另一处，属该档自己的轮次。
- `test/rtm/tooling.md` 的 `50-1`、`50-9` 两行英文原句在盘上零命中（实际断言是中文）：属提示词译法那批的改动面。

### 新债

本批无新债。上面三条都不进台账：前两条是文档归属与坐标的后继修理，各自有落点；第三条是另一批的改动面。
