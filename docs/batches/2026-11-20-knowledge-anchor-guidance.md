# 2026-11-20 · knowledge-anchor-guidance
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-20 · 来源 = 用户指出 `thincoder-core/prompts/common.md` 未约定 `{{knowledge:<id>}}` 锚格式，读到该字符串的模型无从知道它是知识主题引用、`<id>` 可交给 `knowledge get`。
> 台账 = #2579（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-20
批起 sha = 2ebaafdae18035af73928ccbe9c2182ab9d0bc80
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

## 需求讨论

**库内 = 已查**：「knowledge 锚 提示词 common.md」→ 读数如下：

- `thincoder-core/prompts/common.md` §Knowledge topics 四句只讲工具三动作，全节无一处解释 `{{knowledge:<id>}}` 是什么
- `thincoder-core/prompts` 下 13 处锚，`common.md` 十处、`discipline-normal.md` 三处，无一附说明
- `docs/core/requirements/PROMPT-SYSTEM.md` §5 讲主题拆分与内联、§6 讲工具动作，两节都未要求提示词面写明锚格式
- `thincoder-core/prompt-files.mjs` 的 `expandKnowledgeTopics`：完整档内联正文，极简档连锚带换行删空

**库外 = B 类**：改动面 = `thincoder-core/prompts/common.md`；外部断言 = 零。

### 已定决定

- **已定决定**：方案取 A，只改 `thincoder-core/prompts/common.md` 一处，不扩大 `discipline-normal.md` 与 `tool-docs/`。 · 用户原话：「A，但是不是应该加在后面，而是应该加在开头。」 · 时间：2026-11-20 00:19
- **已定决定**：新增句落在 `## Knowledge topics` 一节的开头，不是末尾。 · 用户原话：「不是应该加在后面，而是应该加在开头」 · 时间：2026-11-20 00:19
- **已定决定**：锚点格式必须进提示词，不得推给设计档。 · 用户原话：「锚点格式当然要进提示词！你是咋理解我的话的？」 · 时间：2026-11-20 00:19
- **已定决定**：新增内容教模型「用」，不教「写」——不写「编辑时保留锚」「不要粘贴正文」。 · 用户原话：「你这不是教模型用，是教模型写，搞反了。」 · 时间：2026-11-20 00:19
- **已定决定**：提示词正文不出现「装配期」「装配后」这类机制词。模型看不到展开过程，看得见的才需要写。 · 用户原话：「common.md中不用提在装配期如何，模型不知道什么装配期，装配完了他就看不见提示词锚，看得见的才需要查。」 · 时间：2026-11-20 00:19

### 措辞定稿

新增句原文：

```text
`{{knowledge:<id>}}` names a knowledge topic; read it with `knowledge get <id>`.
```

- **已定决定**：新增句取上面这行英文原文，落在 `## Knowledge topics` 标题下第一行，原有四句整体后移、内容不动。 · 用户原话：「这样看着好多了。」 · 时间：2026-11-20 00:23

### 读数口径

- 锚点计数：项目根执行 `grep -rn "{{knowledge:" thincoder-core/prompts` → 13 处，`common.md` 十处、`discipline-normal.md` 三处。2026-11-20 00:23 实测。

### 位置裁定

- **已定决定**：`common.md` 第 23 行的 `{{knowledge:doc-lookup}}` 从 `## Language` 末尾挪到 `## Knowledge topics` 之前，使新增句紧接实例。 · 用户原话：「开工，挪吧。」 · 时间：2026-11-20 00:24
- 挪动只改位置与相邻空行，不改 ID、不改主题内容。锚仍在 `## Knowledge topics` 标题之上，只在与 `## Language` 末段之间补一个空行断开粘连。

### 批面扩大（阻断发现）

设计席上抛：`{{knowledge:<id>}}` 字面写进 `common.md` 会让装配期抛错。核实成立——

- `thincoder-core/prompt-overlays.mjs` 第 33 行 `export const COMMON = expandKnowledgeTopics(SLOT_CONTENTS["common.md"])` 在模块顶层；第 81 行 `assemblePrompt` 的 tiny 分支同样调用它
- `thincoder-core/prompt-files.mjs` 第 119 行残余检查 `\{\{knowledge:[^{}]*\}\}` 会吃掉 `<id>`（尖括号不是花括号）并抛 `prompt knowledge anchor cannot be resolved`
- 极简档同炸：第 113 行删锚模式用 `[a-z0-9-]+`，`<id>` 匹配不上，锚留原地，再由第 119 行命中抛错

判据改为「独占一行才算锚」，两个模式同步收紧。既有 13 处锚全部独占一行，收紧不破坏现有锚。

- **已定决定**：把 `thincoder-core/prompt-files.mjs` 纳入本批批面，锚判定与残余检查改为独占一行。 · 用户原话：「A」 · 时间：2026-11-20 00:28

### 主代理设计核查（2026-11-20 00:30）

- 需求覆盖：`docs/core/requirements/PROMPT-SYSTEM.md` §5 那条要求点，对应 §2「验收对照」第 3 行，读者读装配结果即可判，不算空话。
- 五条用户裁定逐一核过，§2 与目标形均符合：只改面（已扩至 `prompt-files.mjs`）、节首位置、锚形进提示词、教用不教写、无机制词。
- 位置裁定已与 §1 对齐：原句「不再有孤立锚行」与目标形冲突，本轮据实改为「补空行断开粘连，锚仍在标题之上」。
- 发现一处缺陷，待设计席修正：§2「测试覆盖」写明 RTM 增量要改写 50-1（`test/rtm/tooling.md`），但「受影响文件（机读清单）」未列该档，eng-coder 照清单声明会漏改。

### 评审后处置裁定

`advisor #2` 判 pass（0🔴 · 2🟡 · 2🔵），签发 designToken。四条发现全部落在设计席笔上，主代理逐条接受。

- **已定决定**：走「先修四条 → 重评审取新 token → 再实施」，不采用「用当前 token 先实施、事后补」。理由：第 1、2 条改的是任务书本身，带缺陷派下去交付物天生缺一块。 · 用户原话：「A」 · 时间：2026-11-20 00:44
- 旧 token 在 §2 与设计档改动后失效，实施轮须用重评审签发的新 token。

### 主代理复核修复轮（2026-11-20 00:50）

四条逐条核过，全部到位：

1. §2「受影响文件与档位」表与机读清单各列 `test/rtm/tooling.md`。
2. 「关键决策」第三条改为被否方案句式，与测试覆盖不再矛盾。评审发现 2 的原意是两处表述互斥、不是缺断言，此改法对得上。
3. 设计档 §2 改为「独占一行的包含锚只在装配器内部使用，装配结果里不留下锚的字面」；§2 另段「展开、删空与『无法解析』判断都只认独占一行的锚」，§9 验证三条同步。
4. RTM 增量点名 `docs/core/requirements/PROMPT-SYSTEM.md` §5「知识主题与单源」末条。

另发现一处评审未提的覆盖缺口：§2 测试覆盖只写行内 `{{knowledge:<id>}}`，未写行内**真实 id**（如 `{{knowledge:doc-lookup}}`）。收紧后两者走同一判据，但若实现用「id 在清单里才展开」的窄判据，占位符不展开而真实 id 仍展开，现清单抓不住。记为新债，不在本轮修。

### 二轮评审六条裁定（2026-11-20 00:56）

- **#1 Not an issue**：设计 §2 已明写「展开、删空与『无法解析』判断都只认独占一行的锚」，正是本批判据收紧的目标态。评审拿改动前的 `thincoder-core/prompt-files.mjs` 对照设计，故读成代码不支持。设计先行、代码后落是本批既定顺序。
- **#2 Fixed**：需求 §7 原「常驻面只写用途一句话」与 `tool-docs/bash.md` 的注入锚冲突。已在该句补「常驻面还可含进入运行时注入位置的锚，该锚在装配期被替换成运行期事实，不计入描述性内容」。
- **#3 Not an issue**：同 #1。§9 写「该节首句写明标记形态」是本批交付目标，`common.md` 今天没有这句正是要加。
- **#4 Dispatched**：设计 §1 指名的 `loadPrompt` 实际导出名是 `loadSlot`，交设计席改。
- **#5 前半 Fixed，后半 Not an issue**：需求 §8 实际只有一条相关条目「模型不可信输入明确包裹」，设计席已在 §7 补注入接缝包裹分工、§9 补验证条。我原写的第二条「分帧降低注入风险」在需求档不存在，是凭印象记错。与它最接近的实际条目是「语言与呈现遵循用户语言和项目产物约定」，属呈现约定，不指向设计档落点。
- **#6 Not an issue**：本席已传 `batchDoc`，设计轨评审不注入该档；§2 侧内容主代理已独立核过。

## §2 批次任务与设计（eng-designer）
**状态行**：设计完成

## 覆盖条目

- **#2579 knowledge-anchor-guidance**（board core · 需求行 · 在途）：`thincoder-core/prompts/common.md` 的 `## Knowledge topics` 一节交代 `{{knowledge:<id>}}` 的形态与读取动作，教模型用、不教模型写；`{{knowledge:doc-lookup}}` 移到该节题干之上自成一块，与新增句相邻。判据来源 = §1「已定决定」「措辞定稿」「位置裁定」。

## 调查证据

- **库内 = 已查**：「knowledge 锚 提示词 common.md」→ 见 §1「需求讨论」；本席复读 `thincoder-core/prompts/common.md`、`thincoder-core/prompt-files.mjs` 的 `expandKnowledgeTopics`、`thincoder-core/prompt-overlays.mjs` 的 `COMMON` 与极简支两处调用点、`test/integration/tiny-mode.test.mjs` 的两条 `## Knowledge topics` 断言。
- **需求面 = 已查**：`docs/core/requirements/PROMPT-SYSTEM.md` §5 已立此规则——依据 `docs/core/requirements/PROMPT-SYSTEM.md`「提示词正文中出现 `{{knowledge:<id>}}` 标记时，须在同一处写明它是主题引用、`<id>` 即主题标识、可交给 knowledge 的 get 取回」。**本批不改需求档**：规则已在，缺的是它与实现之间的差，见「已裁：批面扩大到锚文法」。该段在工作树里尚未提交，非本席改动（`git diff docs/core/requirements/PROMPT-SYSTEM.md` 可见）。
- **设计面 = 已查**：`docs/core/design/PROMPT-SYSTEM.md` §2 的常驻指引职责只列「什么时候查、三个动作各做什么、search 只是定位」，无锚形一项 → 本批落点即该枚举。
- **标准面 = 已查**：`docs/core/standards/METHODOLOGY.md` §8「验证提示词或文档时，不用「某句话仍在场」的散文锚代替行为验证」→ 本批验收写成装配结果读数；`docs/core/standards/CODE-TIER.md` §1「对象是源代码文件和测试文件，不是文档」→ 提示词母版与设计档不涉拆判。
- **现成复用（无新名）**：`existing: thincoder-core/prompts/common.md` · `name: "## Knowledge topics"` · `consumers: tiny/normal/engineering 主会话与全部子代理装配`。读取动词复用 `knowledge get`，不新增入口、名称、工具或 schema 键。
- **数据事实**：no claim needs data——落点、判据与边界全部由代码与文档可判，不断言行数、字段填充或枚举现值。

## 设计档落点（已落盘）

`docs/core/design/PROMPT-SYSTEM.md`：

1. §2「完整档与知识单源」——常驻查询指引的职责枚举加入「标记字面的形态与读取动作」（D3：清单与职责同改）。
2. §2 新增锚的放置规则一段：锚自成一块、落在它说明的那一节旁，附一句理由。
3. §9「变更与验证」——加一条：该节常驻指引首句写明标记形态与读取动作，完整档与极简档同一节都装着它。
4. §2 再加两段锚文法：锚独占一行才算锚（展开与删空两个动作同口径），行内标记字面不是锚、原样进模型可见文本，各附一句理由；§9 同步加一条装配判据。

## 位置裁定

主 agent 本轮裁定：`{{knowledge:doc-lookup}}` 留在 `## Knowledge topics` 标题之上，与 `Only frozen historical stock is exempt.` 之间补一个空行，使之自成一块；§1「`## Language` 与 `## Knowledge topics` 之间不再有孤立锚行」按「不再贴在 `## Language` 规则段末」读。新增句取 §1「措辞定稿」原文，落在 `## Knowledge topics` 标题下第一行；原四句整体后移、逐字不动。

目标形（`common.md`，`## Language` 末段到 `## Knowledge topics` 首句）：

```text
Only frozen historical stock is exempt.

{{knowledge:doc-lookup}}

## Knowledge topics
`{{knowledge:<id>}}` names a knowledge topic; read it with `knowledge get <id>`.
Read bundled knowledge topics for detailed methods and tool conventions with the `knowledge` tool.
```

## 边界（本批不做）

- 不写需求档：`docs/core/requirements/PROMPT-SYSTEM.md` §5 已覆盖。
- 不扩大提示词面：`discipline-normal.md`、`tool-docs/`、各知识主题正文一律不动（§1 方案 A）。
- 不改装配语义与极简档结构：完整档仍内联、极简档仍删锚与主题正文，工具集合、schema、注入项不变；收紧的是「什么算锚」，不是锚展开后的样子。
- 本席不写提示词面文件：`thincoder-core/prompts/common.md` 由 eng-coder 落字。

## 受影响文件与档位

| 档 | 谁改 | 档位结论 |
|---|---|---|
| `thincoder-core/prompts/common.md` | eng-coder（提示词面不归本席） | 非文档、非源代码，不适用 CODE-TIER；两条线都不越 |
| `docs/core/design/PROMPT-SYSTEM.md` | eng-designer（本席，已落盘） | 文档，CODE-TIER §1 不判长度 |
| `thincoder-core/prompt-files.mjs` | eng-coder（代码面） | 两条线都不越；读数由收口面自量，本段不写行数 |
| `test/integration/tiny-mode.test.mjs` | eng-coder（加一条判据断言） | 两条线都不越 |
| `docs/batches/2026-11-20-knowledge-anchor-guidance.test.mjs` | eng-coder（新建，收口删除） | 新建档按落盘长度，两条线都不越 |
| `test/rtm/tooling.md` | eng-coder（改写 50-1 判据） | 文档，CODE-TIER §1 不判长度 |

档位量法 = `countContentLines`（CODE-TIER §7），两条线的判法与处置 = CODE-TIER §2；本段不写行数（§2.2），越线时的读数由收口面自量。

**受影响文件（机读清单）**

本表列本批要改的代码面与产品面档；设计档不进本表。

| 档 | 分拆方案 |
|---|---|
| thincoder-core/prompts/common.md | — |
| thincoder-core/prompt-files.mjs | — |
| test/integration/tiny-mode.test.mjs | — |
| test/rtm/tooling.md | — |
| docs/batches/2026-11-20-knowledge-anchor-guidance.test.mjs | — |

## 测试覆盖

- 变更面单测 = `docs/batches/2026-11-20-knowledge-anchor-guidance.test.mjs`（批次记录名 + `.test.mjs`，收口删除）。断言对象是装配结果，不是源文件文本。三个面各一条，都直接喂 `expandKnowledgeTopics`：
  - 独占一行的合法锚：完整档把该行换成主题正文；极简档该行连行删空、主题正文缺席。
  - 行内 `{{knowledge:<id>}}`：两种模式都把该字面原样留在文本里，且不抛错。
  - 独占一行而标识不在清单里的锚（如 `{{knowledge:no-such-topic}}`）：两种模式都明确失败，报文点名该锚。
  - 另加本批交付断言：完整档装配后 `## Knowledge topics` 该节首句为新增句、原四句逐字在场；极简档删掉 `{{knowledge:doc-lookup}}` 与主题正文而该节与新增句仍在。
- 集成面：`test/integration/tiny-mode.test.mjs` 的两条 `## Knowledge topics` 断言与本批不冲突，父侧收口跑一次。
- RTM 增量：**改写 50-1**（`test/rtm/tooling.md`，实现 = `test/integration/tiny-mode.test.mjs`），服务需求 `docs/core/requirements/PROMPT-SYSTEM.md` §5「知识主题与单源」末条——读到 `{{knowledge:<id>}}` 的模型须把它读成可查询的主题引用、「不是残留占位符」；在该行判据里加一条：极简档正文含 `{{knowledge:<id>}}` 标记字面原样，且装配不抛错。理由 = 本批把行内标记字面定为合法，这条跨「提示词母版 × 锚展开器」的行为今天没有用例守着，收紧判定时会被静默改坏。无新增用例、无删除用例；50-1 判据②要的英文触发句与判据③要的「零主题标题、零主题正文」本批都不动。

## 验收对照

| 来源 | 验收（读者或一条命令可判） |
|---|---|
| §1「措辞定稿」 | 完整档与极简档的装配结果里，`## Knowledge topics` 标题下第一行是 §1 那行英文原文，其后原四句逐字未改。 |
| §1「教用不教写」「不出现机制词」 | 同一节文本里没有「编辑时保留锚」「不要粘贴正文」一类写作指导，也没有装配期机制词。 |
| §1「锚点格式必须进提示词」＋需求 §5 | 直接读装配后的该节，读者能说出 `{{knowledge:<id>}}` 是知识主题引用、用 `knowledge get <id>` 取回。 |
| 位置裁定 | `## Language` 末段之后有一个空行才到 `{{knowledge:doc-lookup}}` 行；该行之后一个空行才到 `## Knowledge topics`；`## Language` 的规则句后不再直接跟锚行。 |
| 需求 §9.2 | 极简档仍含 `## Knowledge topics` 一节与新增句（`test/integration/tiny-mode.test.mjs` 两条断言照旧通过）。 |
| §1「批面扩大」（裁 A） | 独占一行的合法锚在完整档展开、极简档删空；行内 `{{knowledge:<id>}}` 在两种模式都原样留在文本里且不抛错；独占一行而标识不在清单里的锚两种模式都明确失败。 |

语言文本类交付以装配结果为准；不以源文件含某串作为行为证明。

## 关键决策

- **锚与新增句相邻**：锚留在标题之上、新增句作该节首行，两者在母版里彼此相邻，读者一次看全形态与实例。被否方案 = 锚留在 `## Language` 段末不动、只加新增句（§1「位置裁定」明确要挪，且段末的锚读作 `## Language` 的规则）。
- **措辞不改**：用户已定稿，且改写去锚形会让模型看不到形态，本批目的落空。
- **收紧锚文法，而不是放宽残余检查**：被否方案 = 只让残余检查放行行内标记；那样行内写着的合法标识仍会被展开塞进句子中间，句子被主题正文撑破。取「独占一行」同时用于展开与删空两个动作，行内一律按正文处理，一处口径管三处代码。

## 已裁：批面扩大到锚文法（§1「批面扩大」）

- **用户裁 A**：`thincoder-core/prompt-files.mjs` 纳入本批批面；锚须独占一行才算锚，行内的 `{{knowledge:xxx}}` 一律当普通字面文本，不展开、不报错。
- **要收紧的三处**（全在该档）：`KNOWLEDGE_ANCHOR_RE`（完整档展开）、tiny 分支的 pattern（删空）、残余检查 `result.match(/\{\{knowledge:[^{}]*\}\}/)`。**两个展开模式必须同步收紧**——只收紧残余检查不够，行内合法标识会被展开塞进句子中间。
- **事实与复现**（本席本轮实测，留作单测依据）：node 导入 `expandKnowledgeTopics`，样文 = `## Knowledge topics` 标题 + 新增句 → `tiny=false THROW -> prompt knowledge anchor cannot be resolved: {{knowledge:<id>}}`，`tiny=true` 同抛。依据 `thincoder-core/prompt-files.mjs`「const unresolved = result.match(/\{\{knowledge:[^{}]*\}\}/)」；`thincoder-core/prompt-overlays.mjs`「export const COMMON = expandKnowledgeTopics(SLOT_CONTENTS["common.md"])」在模块顶层执行。
- **既有锚不受影响**：13 处锚全部独占一行（`common.md` 十处、`discipline-normal.md` 三处，§1「读数口径」实测），收紧不破坏任何现有锚。
- **为什么不能只改措辞**：`docs/core/design/PROMPT-SYSTEM.md` §2 早已把「锚独占一行」列为锚的成立条件，代码比设计宽；而避开锚形的措辞让模型看不到形态，本批目的落空。
- **落地步 = 本批实施轮（§5，eng-coder）**；设计档规则已落盘，见「设计档落点」第 4 条。

## 修复轮（评审二轮 #4 · #5，2026-11-20 00:58）

- **#4 已改**：`docs/core/design/PROMPT-SYSTEM.md` §1 原句指名 `loadPrompt`，而该导出不存在。改为按调用面分列缺档语义：`loadSlot` 静默空串、装配层发警告；`loadAdvisorPrompt` 抛错；`loadToolDoc` 抛错，`DESC` 就是它这一面，并补一句为什么不统一。依据 `thincoder-core/prompt-files.mjs`「export function loadSlot(name)」「export function loadAdvisorPrompt(name)」「export function loadToolDoc(name)」与 `thincoder-core/tools/shared.mjs`「export const DESC = (name) => loadToolDoc(name)」。同句其余符号（`DESC`）保留，已在改后句内各自落准。
- **#5 已补**：需求 §8「模型不可信输入明确包裹」原在设计档无落点。落点写在 §7「自动注入策略」：注入面送进模型可见文本的外部内容经 XML 转义、放进 `<untrusted_*>` 标签，标签名说明这一块是什么（项目指令 ∥ 记忆召回 ∥ 文档片段）；注入面自身的顺序与准入归 `docs/core/design/AGENT-LOOP.md` §4.2「注入面」，本档只裁定「包裹在注入缝完成、槽母版与主题正文里不出现包裹标签」这一分工。§9 同步加一条验证。
  - 依据 `thincoder-core/agent/setup.mjs`「<untrusted_project_instructions>」「<untrusted_memory>」「<untrusted_doc_chunk>」，三处内容均过 `escapeXml`；`thincoder-core/prompts` 下无包裹标签。
  - 取「补」而不取「说明不适用」：需求那条管的是模型可见文本里的不可信输入，落地面正是注入面；设计档不写，实施与评审都没有判它的坐标。
- **#5 后半不成立，报主代理裁**：`docs/core/requirements/PROMPT-SYSTEM.md` §8 现只有一条相关子弹「模型不可信输入明确包裹。」；「分帧降低注入风险」全仓只出现在本档 §1「#5 Dispatched」那一行（grep 模式「分帧」含过程档共 1 处命中）。需求档不在本席笔上，本轮未动它。
- 本轮只改设计档两处并同步 §9 一条；提示词面、代码面、RTM 增量与「验收对照」各条未动，「测试覆盖」不需要新用例——包裹是注入面的既有行为，不是本批交付面。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：已签发（pass）· 2026-11-20

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | Batch §2 测试覆盖 "RTM 增量：**改写 50-1**（`test/rtm/tooling.md`…" vs 机读清单 rows ending at `docs/batches/2026-11-20-knowledge-anchor-guidance.test.mjs`; §1 "但「受影响文件（机读清单）」未列该档" |
    | 2 | 🟡 | New | Batch §2 测试覆盖 "行内 `{{knowledge:<id>}}`：两种模式都把该字面原样留在文本里，且不抛错" vs 关键决策 "行内的合法标识仍会被展开塞进句子中间" |
    | 3 | 🔵 | New | Design §2 "包含锚只在装配器内部使用，不发送给模型。" ∥ "不把残缺提示词当成可继续运行的结果。" vs "它按正文原样进入模型可见文本" |
    | 4 | 🔵 | New | Batch §2 "RTM 增量：**改写 50-1**（`test/rtm/tooling.md`，实现 = `test/integration/tiny-mode.test.mjs`）" — no requirement named |
    VERDICT: pass
    计数：🔴 0 · 🟡 2 · 🔵 2 · 未标 0


### 轮次 2（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-20

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | Design §2 「装配既不替换也不删，它按正文原样进入模型可见文本」 vs `prompt-files.mjs` `expandKnowledgeTopics`'s `const unresolved = result.match(...)` throwing on `{{knowledge:<id>}}` |
    | 2 | 🔴 | New | Requirement §7 「常驻面只写用途一句话」 vs Design §2 「端侧运行期注入锚（`{{inject:…}}`）按内容归属留在常驻面」 and `tool-docs/bash.md` 「{{inject:bash-terminal-face}}」 |
    | 3 | 🟡 | New | Design §9 「常驻指引首句写明标记形态与 `knowledge get` 的读取动作」 vs `prompts/common.md` `## Knowledge topics` 「Read bundled knowledge topics for detailed methods and tool conventions with the `knowledge` tool.」 |
    | 4 | 🟡 | New | Design §1 「loadPrompt、loadAdvisorPrompt 与 DESC 保持当前硬加载/降级语义」; `prompt-files.mjs` exports `loadSlot`, no `loadPrompt` |
    | 5 | 🟡 | New | Requirement §8 「模型不可信输入明确包裹。」 — no statement in design §7 / §8 |
    | 6 | 🔵 | New | No batch record in scope — §2 tier line / survey line / RTM delta `unverified` |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 2 · 🟡 3 · 🔵 1 · 未标 0


### 轮次 3（评审子代理）

**结算**：已签发（pass）· 2026-11-20

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | Accepted | Design §2 「展开、删空与「无法解析」判断都只认独占一行的锚」 is a design statement for the implementing round; design-first order accepted |
    | 2 | 🔴 | Fixed | Requirement §7 「常驻面还可含进入运行时注入位置的锚，该锚在装配期被替换成运行期事实，不计入描述性内容」 now matches design §2 「按内容归属留在常驻面」 |
    | 3 | 🟡 | Accepted | Design §9 「常驻指引首句写明标记形态与 `knowledge get` 的读取动作」 — same target-state ruling as #1 |
    | 4 | 🟡 | Fixed | Design §1 「`loadSlot` 缺档静默空串、由装配层发警告；`loadAdvisorPrompt` 缺档抛错；`loadToolDoc` 缺档抛错」 matches `prompt-files.mjs` contract-9 notes |
    | 5 | 🟡 | Fixed | Design §7 「注入面送进模型可见文本的外部内容按不可信内容包裹」; `setup.mjs` carries `<untrusted_project_instructions>` / `<untrusted_memory>` / `<untrusted_doc_chunk>` |
    | 6 | 🔵 | New | Requirement §8 「语言与呈现遵循用户语言和项目产物约定。」 — design §8 内容归属 table has no language row |
    | 7 | 🔵 | New | Design §1 「缺档语义按调用面各不相同，且不统一」 vs `prompt-files.mjs` 「consult base    → loaded through the slot chain (silent); the CONSUME point throws」 |
    VERDICT: pass
    计数：🔴 2 · 🟡 3 · 🔵 2 · 未标 0

## §4 用户批准（主 agent）

**用户批准**

- 本批范围由用户逐项裁定：方案取 A（只改提示词一处），随后在阻断发现后裁 A 扩至 `thincoder-core/prompt-files.mjs`，评审后裁 A 走「先修四条 → 重评审 → 再实施」。
- 实施授权：用户「你赶紧实施吧！」直接放行实施轮，并在 AUTO 模式下连续执行。
- 批准依据：三轮设计评审，第三轮 `advisor #6` 判 `VERDICT: pass` 并签发 `designToken`；父侧复跑批测 4/4、集成 7/7 全绿。
- 用户原话：「你赶紧实施吧！」。

## §5 实施记录（eng-coder）
**状态行**：实施完成



## 交付摘要

| 档 | 改了什么 |
|---|---|
| `thincoder-core/prompts/common.md` | `{{knowledge:doc-lookup}}` 与 `## Language` 末段之间补一个空行，锚自成一块；`## Knowledge topics` 标题下第一行新增「`` `{{knowledge:<id>}}` names a knowledge topic; read it with `knowledge get <id>`. ``」，原四句逐字后移、内容未动 |
| `thincoder-core/prompt-files.mjs` | `expandKnowledgeTopics` 收成一处文法三处读：`KNOWLEDGE_ANCHOR_LINE_RE`（完整档把整行换成主题正文）∥ `KNOWLEDGE_ANCHOR_TINY_LINE_RE`（极简档连行与其后空行删空）∥ `KNOWLEDGE_ANCHOR_RESIDUAL_LINE_RE`（残余检查只看独占一行而没被前两步吃掉的标记）；行内标记按正文原样留在模型可见文本里，不展开也不报错 |
| `test/integration/tiny-mode.test.mjs` | CLI 50-1 加两条断言：完整档与极简档的 system 段都含「`## Knowledge topics` + 换行 + 新增句」，即该节首句两档同一句 |
| `test/rtm/tooling.md` | 改写 50-1：怎么做点明「锚展开器只认独占一行的锚，行内标记按正文留着」，怎么算通过加 ⑥，异常列加回指 `docs/core/requirements/PROMPT-SYSTEM.md` §5「知识主题与单源」末条 |
| `docs/batches/2026-11-20-knowledge-anchor-guidance.test.mjs` | 新建批次单测，四组断言（独占一行合法锚两档行为 ∥ 行内标记两档原样 ∥ 独占一行未知标识两档点名失败 ∥ 交付面两档首句与原四句、位置裁定），收口删除 |

## 决策与偏差披露

| 项 | 处置 | 理由 |
|---|---|---|
| 极简档也先解析标识 | 做了，超出「三处同步收紧」的字面清单 | §2「测试覆盖」与「验收对照」都写「独占一行而标识不在清单里的锚两种模式都明确失败」。收紧前极简档把这种锚静默删掉，只有先解析才点得出名。两档都走 `loadKnowledgeTopic(id, { promptOnly: true })`，失败报文同为 `prompt knowledge anchor cannot be resolved: {{knowledge:<id>}} — <原因>` |
| `tools/shared.mjs` 的 `expandToolDescription` 注释仍以占位符形命名锚 | 未改（批面外） | 批面给的三处文法落点都在 `prompt-files.mjs`；该档注释与本批新定义不再同调属发现，按 Lead 上报，不在本批改 |
| 残余检查一次只点名第一条坏锚 | 未做 | §2 只要求「报文点名该锚」，现状满足；一并列出全部命中属增强，记作后续 |

## 实跑读数（本席执行，2026-11-20 01:00 前后）

| 命令 | 结果 |
|---|---|
| `node --test docs/batches/2026-11-20-knowledge-anchor-guidance.test.mjs` | 4 tests / 4 pass / 0 fail |
| `node --test test/integration/tiny-mode.test.mjs` | 4 tests / 4 pass / 0 fail（50-1 · 50-2 · 50-3 · 50-6） |
| `node --test test/integration/tool-description-tiers.test.mjs` | 3 tests / 3 pass / 0 fail（50-4 · 50-5 · 50-7） |
| `doc_check(mode:"gate")`，受检 = `test/rtm/tooling.md` ∥ `thincoder-core/prompts/common.md` | `DOC-CHECK GATE: PASS` |

既有锚未受影响：`thincoder-core/prompts` 与 `thincoder-core/tool-docs` 下的锚逐条查过，除本批新增那句外没有一处行内标记，收紧后照旧展开 ∥ 删空；`expandToolDescription` 薄壳未复刻文法，50-4 的 `fullBash` 断言在本轮语法下仍字节相等。

## 审计与评审轮次

- 内部偏差审计（read-only explore，一轮）：`VERDICT: clean`，附两条 🔵——批次单测未断真实极简装配里 `doc-lookup` 正文缺席、50-1 的断言消息强于断言。两条当场收紧：补 `assert.ok(!tiny.includes(body))`，两条 50-1 断言改为断「`## Knowledge topics` + 换行 + 新增句」。
- advisor 代码评审（一轮，同步）：`VERDICT: pass`（🔴 0 · 🟡 1 · 🔵 2）。🟡 是「§5 当时只有标题、无正文」，本轮补齐；两条 🔵 见上面披露表。
- 终态 = `clean`：无未修的 🔴 或 must-fix 🟡。
- 待父代理知会：本轮代码评审的 §3 条目未落盘，§3 现止于轮次 3。

## 落地核对

**落地核对：无**——`docs/core/design/PROMPT-SYSTEM.md` §2「锚的形状是独占一行」「句子里夹着的 `{{knowledge:<id>}}` 不是锚」「主题不存在、标识重复或锚无法解析时明确失败」与 §9 两条验证句，在本次落地后都成立；无句需改。

## §6 验证与收口（父代理）

**父侧验证与收口**

- 父侧复跑读数（2026-11-20 01:10，命令 `node --test <file>`，工作目录 = 项目根）：批测 4/4；`test/integration/tiny-mode.test.mjs` 4/4（50-1·50-2·50-3·50-6）；`test/integration/tool-description-tiers.test.mjs` 3/3（50-4·50-5·50-7）。合计 11 用例零失败，与实施席自报读数一致。
- `doc_check(mode:"gate")`，受检 = `docs/core/design/PROMPT-SYSTEM.md` ∥ `docs/core/requirements/PROMPT-SYSTEM.md`：PASS。
- 落地核对：实施席报「无」，父侧复核同意。设计档 §2「锚的形状是独占一行」「句子里夹着的 `{{knowledge:<id>}}` 不是锚」「主题不存在、标识重复或锚无法解析时明确失败」与 §9 两条验证句，落地后均成立，无句需改。
- 越界披露：实施席主动报「极简档也先解析标识再删行」，超出 §2「三处同步收紧」的字面清单。父侧判正当——不先解析，未知标识的锚在极简档被静默删掉，§2 验收「两种模式都明确失败」即落空。
- 未做的增强：残余检查一次只点名第一条坏锚。§2 只要求「报文点名该锚」，现状满足，一并列出全部命中属增强，不记债。
- 新债 2 条 + #2581 #2582。
- 记录缺格：§3 止于轮次 3，实施轮代码评审（pass，🔴 0 · 🟡 1 · 🔵 2）的条目未落盘；其结论见 §5「审计与评审轮次」。
- D7 清点：角色表与状态行一致；§2 引用与设计节一致；§5 与 §2 五档一一对上、无清单外改动；前批 #2571 #2572 均已收口；延后批复核 = none；用户档面比对 = none（提示词面非用户可见能力面）。
- doc-check gate：见收口笔。
