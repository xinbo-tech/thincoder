# 2026-12-01 · google-thinking-off-form
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-12-01 · 来源 = 用户 2026-12-01：「你用这个provider把thincoder使用gemini模型的功能都完整的测试验证一下」→ 真实上游 20 项功能探针，thinking 关闭形发非法枚举（400）；用户追加「你记得把model spec也更新一下」。
> 台账 = #120「google-thinking-off-form」（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-12-01
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 588e1b55bd11d50353e09ebf4bd9e718a6b2dc65
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

目标 = 修掉真机上实测到的 Gemini 功能缺陷（用户 2026-12-01 要求「把 gemini 模型的功能都完整测试验证」并「把 model spec 也更新」）。

**实测起点**：真实上游 20 项功能探针，17 项通过、3 项失败。三项定性如下——图像那项是探针数据坏（PNG 结构不全，换合法 PNG 一次通过）；thinking 关闭与中断标记两项是产品行为问题。本批只做 thinking 关闭这一项（另一项跨传输面，见 §1 末尾）。

**缺陷**：`thincoder-core/provider/google.mjs` 在 `provider.thinking?.type === "disabled"` 时发 `thinkingConfig: { thinkingLevel: "none" }`。上游 `ThinkingLevel` 枚举不含 `none` ⇒ `400 INVALID_ARGUMENT`，整次请求失败。

**上游实测（2026-12-01，经用户代理、真实 key）**：

| thinkingConfig | 上游 | 读数 |
|---|---|---|
| `{thinkingLevel:"none"}` | **400** | `Invalid value at 'generation_config.thinking_config.thinking_level' … "none"` |
| `{thinkingLevel:"minimal"}` | **400** | `Thinking level MINIMAL is not supported for this model` |
| `{thinkingLevel:"low"}` / `"high"` | 200 | 合法 |
| `{thinkingBudget:0}` | 200 | **接收但不关闭**——缺省 158 thought token / budget:0 仍 34；`includeThoughts` 下还回 959 字思考 |
| 缺省（不发 thinkingConfig） | 200 | 158 thought token |

⇒ Google 传输面在本次取证的模型上**没有有效关闭档**；这与 `model-specs.mjs` 既有行注「思考恒开…无关闭档」与 `thinkAlwaysOn: true` 一致。

**判据（修正后）**：`disabled` 只在规格**未**声明 `thinkAlwaysOn === true` 时发 off 形，且发的是上游合法形 `thinkingBudget: 0`；声明了服务端强制思考的族 ⇒ 一个 thinkingConfig 都不发（关闭为 no-op——`thinkOffPath` 本就不给 UI 假 off）。

**边界（本批不做，须用户定）**：中断标记——流式中途 abort 时 `google.mjs` 的 `interrupted` 不置位（实测 abort 后返回 `interrupted=undefined`、`partial=undefined`）。同形在 OpenAI 形（`dgx-v41` 实测落 `partial=true`、也无 `interrupted`）⇒ **跨传输面**，动它要改全部 transport 与 turn-loop 语义，不在「测 gemini 功能」的授权面内，报出待裁。

## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| `thincoder-core/provider/google.mjs` | off 形改判：只有 `thinking.type === "disabled"` 时才取值，形态由单源 `googleThinkingOff(spec)` 给出 |\n| `thincoder-core/think-off.mjs` | 新增 `googleThinkingOff(spec)`——Google wire off 形的单源（`thinkAlwaysOn` 族 ⇒ null，其余 ⇒ `{thinkingBudget:0}`） |\n| `thincoder-core/generate-title.mjs` | 标题链的 google 分支改引同一单源（原先自行拼 `thinkingLevel:"none"`——同一缺陷的第二条活路径） |
| `thincoder-core/model-specs.mjs` | 补 `gemini-4-neon` 行（上游 `models.get` 实测 ctx/out）；3.8/3.7-flash 行注补今日实测读数 |
| `docs/core/design/PROVIDER.md` | 请求装配规则补一条：google 的 off 形与 `thinkAlwaysOn` 的关系 |
| `docs/batches/2026-12-01-google-thinking-off-form.test.mjs` | 本批单测（收口删除） |

**任务**

1. `google.mjs`：删除无条件 `thinkingLevel: "none"`，按上表判据改判。
2. `model-specs.mjs`：新增 `gemini-4-neon` 行；补 3.8/3.7-flash 行注的实测证据（none/minimal ⇒ 400；budget:0 无效）。
3. `PROVIDER.md`：把这条请求装配规则写进拥有它的那一节。
4. 单测覆盖三支：thinkAlwaysOn 族不发 thinkingConfig；非强制族发 `thinkingBudget: 0`；未声明规格的模型发 budget 0。

**设计取舍**：不引入新的规格字段（`thinkAlwaysOn` 已是机制位、`thinkOffPath` 已消费它）；不改上游 `wx` 语义；不把 `thinkingBudget: 0` 当成「一定关掉」——它只在真实有 off 路径的模型上生效，测试只断言载荷形态，不断言服务端一定不思考。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

| # | 严重级 | 状态 | 证据 |
|---|---|---|---|
| 1 | 🔴 | New | `thincoder-core/generate-title.mjs` google 支「offShape !== null ? { thinkingConfig: { thinkingLevel: "none" } }」——`thinkOffPath` 为真的 `gemini-2.5-pro` ∥ `gemini-2.5-flash` ∥ `gemini-3-pro` ∥ `gemini-3.1-pro` ∥ 未登记名仍发本批实测 400 的非法枚举，`!res.ok` ⇒ 标题静默为 null |
| 2 | 🟡 | New | `docs/core/design/PROVIDER.md` §2「其余族发 `thinkingBudget: 0`」——唯一读数是 `provider/google.mjs` 注释点名的 `gemini-3.8-flash`；真正走该支的三行 pro/flash 无任何 budget 0 受理读数（`model-specs.mjs` 三行未声明 `thinkAlwaysOn` 亦无 off 面注记） |
| 3 | 🟡 | New | `provider/google.mjs` 的 `providerSpec(provider)?.thinkAlwaysOn !== true` = `MODEL-SPECS.md` §4「thinkOffPath/thinkOffShape 是关闭能力的单源」的本地半份副本（缺 effort 臂） |
| 4 | 🔵 | New | `model-specs.mjs` 的 `gemini-4-neon` 行注「thinking ∥ thinkAlwaysOn = **族沿用**」——本行无该机制位读数（§5「thinking:{type:"disabled"} 均 OK」只证不发该形即 200） |
| 5 | 🔵 | New | 本批单测三支直取 `bodies[0]`，未先断请求数（test 1 有 `assert.equal(bodies.length, 1)`，其余三支无） |

计数：5 条 = 🔴 1 / 🟡 2 / 🔵 2；🟡 中必修 1 条（#2）。
VERDICT: changes-required

### 轮次 2（评审子代理）

| # | 严重级 | 状态 | 证据 |
|---|---|---|---|
| 1 | 🟡 | New | `think-off.mjs` 的 `googleThinkingOff`（`thinkAlwaysOn === true ⇒ null`，其余 ⇒ `{thinkingBudget:0}`）＋ `model-specs.mjs` gemini 段注「off 面 = **未探**，待可达时重测（现下它们会发 `thinkingBudget:0`）」 |
| 2 | 🟡 | New | `docs/core/design/PROVIDER.md` §2「形态与可宣称性单源 = `think-off.mjs` 的 `googleThinkingOff`」 ∥ `docs/core/design/MODEL-SPECS.md` §4「thinkOffPath/thinkOffShape 是关闭能力的单源」 |
| 3 | 🔵 | New | `docs/core/design/PROVIDER.md` §2「传揸层与标题路径共引它」；`think-off.mjs` 的 `googleThinkingOff` 注释「传揸层与标题路径都引本函数」 |
| 4 | 🔵 | New | `think-off.mjs` 头注「写面取形 = §16.2 / §15.4-2 族别判据表；「有效 off 路径」判据 = §16.4」——`MODEL-SPECS.md` 现只有 §1–§7 |

计数：4 条 = 🟡 2 / 🔵 2；🟡 中必修 1 条（#1）。
VERDICT: changes-required

### 轮次 3（评审子代理）

| # | 严重级 | 状态 | 证据 |
|---|---|---|---|
| 1 | 🟡 | Unfixed | 批档 §5「读数」表「`gemini-3.8-flash` ∥ `gemini-4-neon` 带 `thinking:{type:"disabled"}` 均 **OK**（原为 400）」——这一行只跑到零发支，§5 无 budget:0 支受理缺口的说明；`PROVIDER.md` §2 的承认句只在设计档落地 |
| 2 | 🟡 | Unfixed | `model-specs.mjs` 的 gemini-3.8-flash 行注「形态与可宣称性单源 = `think-off.mjs` 的 `googleThinkingOff`」 ∥ `PROVIDER.md` §2 新文本「「能不能对用户宣称 OFF」归 `thinkOffPath`」 ∥ `MODEL-SPECS.md` §4「thinkOffPath/thinkOffShape 是关闭能力的单源」 |
| 3 | 🔵 | Fixed | `PROVIDER.md` §2「传输层与标题链共引」；`think-off.mjs` 的 `googleThinkingOff` 注「传输层不留判据副本」——全仓「揸」零命中 |
| 4 | 🔵 | Fixed | `think-off.mjs` 头注「单一来源 = `docs/core/design/MODEL-SPECS.md` §4「effort 与 off」」——该节实存；§16.x ∥ §6.12 指针在本档已清 |
| 5 | 🔵 | New | `generate-title.mjs` 导入注「#363③（off 形族单源——MODEL-SPECS.md §16.2 / §16.4）」与 `model-specs.mjs` 表头注「single source = MODEL-SPECS.md §16.3」——该档只有 §1–§7（既有指针债，非修复引入，不阻断） |

计数：5 条 = 🟡 2 / 🔵 3；🟡 中必修 2 条（#1、#2）。
VERDICT: changes-required

### 轮次 4（评审子代理）

| # | 严重级 | 状态 | 证据 |
|---|---|---|---|
| 1 | 🟡 | Fixed | 批档 §5「必须说清的读数缺口」：「上表第三行只覆盖「零发」那一支。发 `thinkingBudget:0` 的那一支**没有任何真实上游读数**」，并「不得把第三行读成「这一支也验过了」」 |
| 2 | 🟡 | Fixed | `model-specs.mjs` gemini-3.8-flash 行注「「能否对用户宣称 OFF」不归它——归 `thinkOffPath`，单源 `MODEL-SPECS.md` §4」∥ `PROVIDER.md` §2「它**只回答 wire 形态**」∥ `MODEL-SPECS.md` §4「thinkOffPath/thinkOffShape 是关闭能力的单源」 |
| 3 | 🔵 | Fixed | `PROVIDER.md` §2「两条路径（传输层与标题链）共引」；`think-off.mjs` 的 `googleThinkingOff` 注「传输层不留判据副本」；全仓「揸」零命中 |
| 4 | 🔵 | Fixed | `think-off.mjs` 头注「单一来源 = `docs/core/design/MODEL-SPECS.md` §4「effort 与 off」」；`MODEL-SPECS.md` 的 `## 4. effort 与 off` 实存 |
| 5 | 🔵 | Fixed | `generate-title.mjs` 导入注「#363③（off 形族单源——`MODEL-SPECS.md` §4「effort 与 off」）」；`model-specs.mjs` 表头注「single source = MODEL-SPECS.md §4)」 |

计数：5 条 = 🟡 2 / 🔵 3；全部 Fixed，无 🟡 必修残留。
VERDICT: pass

## §4 用户批准（主 agent）
## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



实施（主 agent）：

1. `provider/google.mjs`：`generationConfig` 的 off 支改为 `provider.thinking?.type === "disabled" && providerSpec(provider)?.thinkAlwaysOn !== true ? { thinkingConfig: { thinkingBudget: 0 } } : {}`，并新增 `import { providerSpec } from "../model-specs.mjs"`；注释写入 2026-12-01 上游实测读数。
2. `model-specs.mjs`：`gemini-3.8-flash`／`gemini-3.7-flash` 行注补实测（none ⇒ 400、minimal ⇒ 400、low/high ⇒ 200、budget:0 接收但不关闭）；新增 `gemini-4-neon` 行，尺寸位取 `GET /v1beta/models/gemini-4-neon` 实测（`inputTokenLimit 1048576` ∥ `outputTokenLimit 65536`），thinking/thinkAlwaysOn/multimodal 三键标为族沿用 3.8-flash 行。
3. `docs/core/design/PROVIDER.md` §2 补一条请求装配规则（Google 的 off 形与 `thinkAlwaysOn` 的关系、`thinkingLevel:"none"` 非法）。

**读数**

| 项 | 读数 |
|---|---|
| 本批单测（本地假端点） | **4/4**（强制族不发 ∥ 非强制族发 budget:0 ∥ 未登记模型发 budget:0 ∥ thinking 缺省零发） |
| 反向探针 | 把 off 支改回 `thinkingLevel:"none"` ⇒ **3 支全红**，恢复后 4/4 |
| 真实上游（经用户代理、真实 key） | `gemini-3.8-flash` ∥ `gemini-4-neon` 带 `thinking:{type:"disabled"}` 均 **OK**（原为 400），`finish=stop` |
| 全量集成 | 首轮撞浏览器族抖动（`CLI 34-2` 的 `Page.enable did not respond within 10000ms`）；重跑 **304 pass / 0 fail / 0 cancelled**（186s） |

**一次读错、已纠正**：先前用 `bash` 取 `model-specs.mjs` 的 gemini 命中行，输出被截断成 9 行片段，我据此判断「表里没有 Gemini 行」——实际读到 `grep` 全文后确认有 9 行 Gemini 规格（含 3.8/3.7-flash 的 `thinkAlwaysOn: true`）。该误判已由 §2 的写法覆盖：本批不是「补 Gemini 规格」，而是「修 off 形 + 补今日实测与 4-neon 行」。

**评审第 1 轮后的修订（同一实施段续写）**

评审抓到本批最重要的一条：**同一个缺陷还有第二条活路径** —— `generate-title.mjs` 的 google 分支自行拼 `thinkingLevel:"none"`，而它由 `thinkOffPath(spec)` 门控，对四条未声明 `thinkAlwaysOn` 的 Gemini 行判真 ⇒ 标题请求会发非法枚举、被 400 挡掉、标题静默不生成。本批真实上游只验了两个 `thinkAlwaysOn` 模型（它们走零发支），恰好盖住了它。修订：

1. `think-off.mjs` 新增 `googleThinkingOff(spec)`——Google wire off 形的**形态单源**（`thinkAlwaysOn` 族 ⇒ `null`，其余 ⇒ `{thinkingBudget:0}`）；可宣称性不归它，仍归 `thinkOffPath`。
2. `provider/google.mjs` 与 `generate-title.mjs` 两条路径都改为消费它，传输层与标题层都不再自拼形态。
3. 单测从 4 条扩到 **6 条**：主链 4 条 + 标题链 2 条（标题链两支：强制族不发 ∥ 非强制族发 budget:0）；四支都加了 `bodies.length === 1` 断言，假端点的 `JSON.parse` 失败改为回 500。

**读数（修订后）**

| 项 | 读数 |
|---|---|
| 本批单测 | **6/6**（尺 = `test(` 计数 6：主链 4 + 标题链 2） |
| 全量集成 | **304 pass / 0 fail**（`node test/run.mjs`，exit=0） |
| 真实上游（强制思考族） | `gemini-3.8-flash` ∥ `gemini-4-neon` 带 `thinking:{type:"disabled"}` 均 OK（原 400） |

**必须说清的读数缺口**：上表第三行只覆盖「零发」那一支。发 `thinkingBudget:0` 的那一支**没有任何真实上游读数**——唯一取到受理读数的 `gemini-3.8-flash` 属强制思考族、永不收到该字段；真正会收到它的四条 spec 行（`gemini-2.5-pro` ∥ `gemini-2.5-flash` ∥ `gemini-3-pro` ∥ `gemini-3.1-pro`）在 2026-12-01 当期 key 下均 404（不可达）。因此那四行的 `/think off` 与 `think: off` 徽标宣称、以及 `{thinkingBudget:0}` 的受理，**同属未验证**，已记台账 #121（条件触发：key 可访问 pro 族时重测）。不得把第三行读成「这一支也验过了」。

`thinkingLevel:"none"` 的证伪则是全模型一致的：`gemini-2.5-pro` ∥ `gemini-3-pro` ∥ `gemini-3.1-pro` ∥ `gemini-3.8-flash` 四者都回 400 INVALID_ARGUMENT（模型 404 的也先被这条校验挡下）——这是本批修复的实证基础。

## §6 验证与收口（父代理）

**收口（主 agent，2026-12-01）**

起于用户「把 thincoder 使用 gemini 模型的功能都完整测试验证」：真实上游 20 项功能探针跑出 17 通过 / 3 失败，定性后两项是产品问题（一项是本批修的 thinking 关闭形，一项是跨传输面的中断标记），一项是我自己探针数据坏（PNG 结构不全）。修完 thinking 后复跑 **19/20**。

**四轮评审的收敛轨迹**

| 轮 | 结论 | 关键发现 |
|---|---|---|
| 1 | changes-required（5 条，🔴1） | 🔴 `generate-title.mjs` 的 google 分支也发同一个非法枚举——同一缺陷的第二条活路径；本批当时只验了两个 `thinkAlwaysOn` 模型，恰好盖住它 |
| 2 | changes-required（4 条，🟡2） | budget:0 那支「受理读数与真正会收到它的模型完全不相交」；两档对可宣称性的单源指向不一致 |
| 3 | changes-required（5 条，🟡2） | 承认式只落在设计档、§5 仍在用 3.8-flash 的 OK 覆盖那一支；`model-specs.mjs` 行注留住第三种写法 |
| 4 | **pass**（5/5 Fixed，必修 0） | 指针与归属全部收口 |

**最终读数**：本批单测 **6/6**；全量集成 **304 pass / 0 fail**；真实上游强制思考族两模型 `thinking:{type:"disabled"}` 均 OK（原 400）。

**遗留（如实）**

1. `thinkingBudget:0` 那一支**无真实上游读数**（唯一可测的模型走零发支；四条 pro/flash 行当期 key 下 404）——已记台账 **#121**，条件触发重测。本批不声称这一支验过。
2. **中断标记缺陷未修**：流式中途 abort 时 `google.mjs` 返回 `interrupted=undefined`、`partial=undefined`；OpenAI 形同场景落 `partial=true`、同样无 `interrupted` ⇒ 跨传输面问题，动它要改全部 transport 与 turn-loop 语义，超出本批「测 Gemini 功能」的授权面，报出待裁。
3. 本批未新增常驻集成场景（用户此前对本主题的决定是「不立」），6 条单测随批删除。
