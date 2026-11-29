# 2026-11-30 · standards-always-injected
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-30 · 来源 = 用户裁定（2026-11-30）：「标准层永远要注入！设计如果不是这样就是设计错了。」触发面 = 上一轮排查发现 `thincoder-core/advisor/messages.mjs` 的两处 `injectProjectStandards` 调用被 `if (agent.config?.agent?.engineering)` 门住，普通模式下代码评审与设计评审都拿不到标准层——本次代码评审因此按通用直觉建议「把单测迁进常驻档」，与 `docs/core/design/TESTING.md` §3.1「单元 | 批次目录中的测试档 | 当前开发改动 | 用毕即删，不进常驻集合」相抵。。
> 台账 = #87（PROMPT-SYSTEM · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：进行中
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 02eec0b7d451916888e9ba2ae7c8b9bb81c28161
<§1 模板占位：本批条目 / 关键判据 / 授权口径>
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

### 2.1 现状（已核到源码与文档）

两处门，条件相同：

- 依据 `thincoder-core/advisor/messages.mjs`「    if (agent.config?.agent?.engineering) {」（设计轨，第 234 行）
- 依据 `thincoder-core/advisor/messages.mjs`「  if (agent.config?.agent?.engineering) {」（代码轨，第 335 行）

`engineering` 是 `mode === "engineering"` 的派生视图，普通模式恒假：

- 依据 `thincoder-core/config-defaults.mjs`「    engineering: false,   // derived runtime compatibility view only: mode === "engineering"」

⇒ 普通模式下**两条评审轨都拿不到标准层**。

三份文档描述这条注入时都不带模式限定：

- 依据 `docs/core/design/PROMPT-SYSTEM.md`「评审席不带这一句：标准层每份档的定位注与正文由 `injectProjectStandards`（`thincoder-core/advisor/project-context.mjs`）注入评审消息的 `## Project Standards` 段。」
- 依据 `docs/core/requirements/PROMPT-SYSTEM.md`「评审面的同一条由消息注入承担（`## Project Standards` 段带档的正文），不在角色提示词里重述。」
- 依据 `docs/core/design/MANIFEST.md`「标准层进入 REVIEW_ROOT_KEYS，使写面、评审范围与文档图使用同一层集合。内容超过注入预算时明确截断，不把残缺标准当作完整输入。」

⇒ **代码与文档分歧**：文档说注入，代码加了模式门。这道门在 `git log -S` 里只命中一次初始导入提交（`942d40ea feat(core): S1 build-out`），没有单独的裁定提交可追——它不是一条被裁过的决定。

**后果（实测）**：本会话的代码评审在普通模式下跑，判据面里没有 `docs/core/design/TESTING.md` §3.1「单元 | 批次目录中的测试档 | 当前开发改动 | 用毕即删，不进常驻集合」，于是按通用工程直觉建议「把单测迁进常驻档」——与项目规则相抵。

### 2.2 裁定

用户裁定（2026-11-30）：「标准层永远要注入！设计如果不是这样就是设计错了。」

⇒ 注入面**无条件**：不分工作模式（`tiny` ∥ `normal` ∥ `engineering`），不分评审轨（`design` ∥ `code`）。任何说「仅工程模式」的设计文本都是错的，一并改掉。

### 2.3 修法

1. **代码**：`messages.mjs` 两处去掉 `if (agent.config?.agent?.engineering)` 门，无条件调 `injectProjectStandards(agent, parts, scopeFiles)`。三态判据（未声明 ∥ 声明了读不到 ∥ 读到）、base 推导（评审范围的归属项目根）、预算帽全部不动——它们与模式无关。
2. **文档**：把「无条件」写进拥有这条注入的两份设计档，防止再漂回模式门。

### 2.4 不动面

- 不改 `injectProjectStandards` 本体（`project-context.mjs`）：三态、遍历序、去重、预算、截断指针都不动。
- 不改评审工具表（`advisor/loop.mjs` 的 `advisorToolsFor`）：标准层是消息面，不是工具面。
- 不改 `reviewHoldsBatchWrite` 的模式判据：它判的是 `§3` 写通道，与标准层注入是两件事。

### 2.5 发现（本批不做，报给用户）

执行席的「动手前读标准层」指令只在 `discipline-engineering.md` 的「## 标准层（项目规范）」一节，而该槽只装配三个场景：

- 依据 `thincoder-core/prompt-overlays.mjs`「  engineering: ["persona-engineering.md", "common.md", "discipline-engineering.md"],」
- 依据 `thincoder-core/prompt-overlays.mjs`「  normal: ["persona-normal.md", "common.md", "discipline-normal.md"],」

`normal` ∥ `explore` ∥ `coder` ∥ `plan` ∥ `tester` 装配的是 `discipline-normal.md`，该档没有这一节（全文已读，无 `docRoot.standards` 字样）。persona 侧的逐席时点句只有 `persona-eng-coder.md`「项目声明了 `docRoot.standards` 的地方，写代码之前先读它。」与 `persona-eng-designer.md`「项目声明了 `docRoot.standards` 的地方，定做法、边界与验收判据之前先读它。」有，`persona-normal.md` 没有。

这与同档 §9 的验收句自相矛盾：

- 依据 `docs/core/design/PROMPT-SYSTEM.md`「每个执行席的最终装配文本里有一句 `docRoot.standards` 的读指令，写明本席的动手时点；断言取 persona 槽那一段，共用纪律档那节既有的读指令不计入（否则判据恒成立）。」

也与 §8.6 的「三个执行席都装配这一槽」相抵。**这是另一条面**（读指令，不是注入），本批按用户裁定的字面射程只做注入面；这条面另议。

### 2.6 验证

- 单元测试（跟批档走，收口前删除）：普通模式 agent（`config.agent.engineering` 缺省）走 `buildAdvisorUserMessage`，代码轨与设计轨都产出 `## Project Standards` 段且含标准档正文；工程模式同样产出（不回归）。
- 既有集成档 `test/integration/review-standards-injection.test.mjs` 全绿（它直接调注入器，不经模式门——本批改动不应让它变红）。
- `doc_check` 两份设计档。

### 2.7 受影响文件（机读清单）

| 档 | 分拆方案 |
|---|---|
| `thincoder-core/advisor/messages.mjs` | 两处 `if (agent.config?.agent?.engineering)` 门去掉，无条件注入 |
| `docs/core/design/MANIFEST.md` | §2.12 补「注入无条件（所有工作模式、两条评审轨）」 |
| `docs/core/design/PROMPT-SYSTEM.md` | §8.6 补同一句 |

## §3 设计评审（评审子代理）
## §4 用户批准（主 agent）
## §5 实施记录（实施者：主 agent ∥ coder）
## §6 验证与收口（父代理）
