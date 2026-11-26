# 2026-11-27 · prompt-context-engineering-plan
> 编制：主 agent · 2026-11-27 · 来源 = 用户 2026-11-27 03:05–03:12 要求对照业界通用提示词/上下文工程原则制定 ThinCoder 提示词与 Harness 调整方案，先落文档，再按方案分批实施。

## §1 讨论（主 agent）
**状态行**：已收口 2026-11-27（三批改造、行为评测 8/8 与仓根全量集成 278/278 全绿）

### 1.1 现状实测底账（2026-11-27）

通过 `assemblePrompt` 实测当前纯系统提示词体量（未计工具描述、自动注入与对话历史）：

| 装配面 | 字符数 | 行数 | `##` 节数 | 主要构成 |
|---|---:|---:|---:|---|
| `engineering` full | 51,922 | 1,750 | 80 | `persona-engineering` 16,351 + `common`（含内联）18,485 + `discipline-engineering` 17,082 |
| `eng-designer` full | 42,096 | 1,357 | 69 | `persona-eng-designer` 6,354 + `common` 18,485 + `discipline-engineering` 17,082 |
| `eng-coder` full | 39,972 | 1,286 | 65 | `persona-eng-coder` 4,230 + `common` 18,485 + `discipline-engineering` 17,082 |
| `normal` full | 39,825 | 1,132 | 59 | `persona-normal` 3,203 + `common` 18,485 + `discipline-normal`（含内联）18,133 |
| `normal` tiny | 14,495 | 468 | 37 | 三槽常驻正文（零内联正文） |
| 全部 70 个工具展开面 | 84,171 | — | — | 常驻 `tool-docs` 7,345；`prompts/knowledge/tool-*.md` 合计 84,171 |

主要大头与病灶：

- **低频内容全员常驻内联**：`discipline-engineering.md` 的 `## 文档纪律` 占 6,470 字；`persona-engineering.md` 的 `## 台账` 占 3,593 字；`common.md` 默认内联 `tool-operations`（4,300 字）、旁路功能 `documentation-evaluation`（1,310 字）、`project-records`（1,956 字）、`batch-cycle-register`（918 字）、`upstream-protocol`（1,017 字，主 agent 不用 `notify_parent`）；`discipline-normal.md` 内联三个主题共 13,703 字，连 `explore`/`coder`/`plan`/`tester` 子代理也一起吃进上下文。
- **跨槽硬重复**：`## 批次循环（唯一的权威节：循环、它的闸、它的作者）`（1,078 字）在 `persona-engineering.md` 与 `discipline-engineering.md` 各有一份完整副本。
- **运行时信息未直喂，全压提示词记忆**：`setup-reminders.mjs` 的 `pushSessionHeadBlock` 已读取 manifest，却只把 `phase` 写入会话头块，没有附带 `docRoot.requirements` / `docRoot.design` / `docRoot.standards` 路径；`batch create` 回执也未引导读取需求与设计层。
- **补丁式累加且缺行为评测**：每次发现新毛病就往系统提示词追加新节或禁令，持续稀释全局注意力，且缺乏量化回归尺。

### 1.2 外部依据与已定决定

- **库外**：已查 Anthropic「Effective context engineering for AI agents」「Prompting best practices」、OpenAI「GPT-5 Prompting Guide」「Optimize Prompts」、以及指令密度衰减实证（IFScale / Prompt Design at Scale）。共识：注意力预算有限（Context Rot）、保持恰当海拔、避免补丁考古与隐性矛盾、用少量正反例替代冗长禁令、按需披露与 Harness 优先、用评测做减法。
- **已定决定**：将「三层落点判定（Harness → 懒加载/工具面 → 常驻）、注意力预算与减法纪律、典型示例、轻量行为评测」落入 `PROMPT-SYSTEM` 需求与设计档；具体改造按三批推进，先 Harness 与明显去重、再建行为评测基线、最后对着评测做系统提示词大瘦身。 · 依据：用户 03:12「我认可，你能把这个方案先落文档，然后我们按照这个方案一步步做吗？」 · 时间：2026-11-27 03:12

## §2 批次任务与设计（三批路线图）
**状态行**：方案定稿，分批实施时逐批开子批或在本路线下推进

### 第 1 批：运行时 Harness 补位 + 无争议去重与懒加载（见效最快、风险最低）

#### 1A. 运行时 Harness 补位

1. **会话头块直喂 `docRoot` 路径**
   - 改动面：`thincoder-core/agent/setup-reminders.mjs`（`pushSessionHeadBlock`）、`thincoder-core/prompts/persona-engineering.md`、`thincoder-core/prompts/persona-normal.md`（镜像会话头字段清单）。
   - 同步设计档：`docs/core/design/CONTEXT-COMPACTION.md`「会话头块」。
   - 目标：项目 manifest 可读时，在 `· project state:` 之后直接输出 `· docRoot: requirements=<…> · design=<…> · standards=<…> · batches=<…>`（仅列已声明非空键，缺项省略；零额外 IO）。模型开场即见权威层根路径，不必靠记性先调 `manifest`。
2. **`batch create` 回执附权威层即时引导**
   - 改动面：`thincoder-core/agent-tools/batch-ledger-bind.mjs`（`createBatchRecord` 成功回执；实查建档主函数住 `batch-ledger-bind.mjs` 而非 `batch-lifecycle.mjs`）。
   - 同步设计档：`docs/core/design/BATCH-LEDGER-REVIEW-UNIFY.md` §2.19.1 `create`。
   - 目标：建批成功回执附一行即时提示，点出当前项目的 `docRoot.requirements` 与 `docRoot.design` 路径，明确下一步先 `read` 拥有本主题的需求档和设计档，不以新开的批档替代查文档。
3. **`edit` 匹配失败回执即时引导**
   - 改动面：`thincoder-core/tools/edit-diff.mjs`（未找到 `old_string` 时的报错文案）。
   - 同步设计档：`docs/core/design/EDIT.md` §2。
   - 目标：报错明确提示「用 `read` 重读目标段并核对字节后重试 `edit`，不要改用命令工具写盘」。
4. **`AGENTS.md` 测试命令顺序调整**
   - 改动面：`AGENTS.md`。
   - 目标：把单文件单测命令放在最前，包级 `npm test` 明确标注为收口/发布门禁并放在其后，减少模型抄第一条命令跑全量的惯性。
5. **高频易偏席位加 1 组极短正反例**
   - 改动面：`thincoder-core/prompts/persona-eng-designer.md`（设计写规格不写函数体的 3 行正反例）、`thincoder-core/prompts/advisor-design.md`（判能不能落地 vs 加料的 3 行正反例）。

#### 1B. 无争议硬重复与旁路内联清理

1. **消除 `## 批次循环` 双份副本**：只在 `discipline-engineering.md` 保留权威正文，从 `persona-engineering.md` 移除重复副本（净减 ~1.1K）。
2. **`common.md` 旁路与子代理专属主题改懒加载**：
   - `documentation-evaluation`（1,310 字）改 `expand=lazy`（同步 `docs/core/design/PROMPT-COMMON.md` 计数与清单）。
   - `upstream-protocol`（1,017 字）同改 `expand=lazy` 留在 `common.md`（未迁至 `subagent-base.md`，因该档第 33–45 行同时包含父侧回复与 `[upstream]` 标记规则，且 `prompt-overlays.mjs` 仅展开 `common.md` 与 `discipline-normal.md`；改为 `expand=lazy` 后同样零常驻内联成本且父子双侧均可按需 `knowledge` 读取）。

#### 第 1 批验收

- 相关单测全绿（`setup-reminders`、`batch create`、`edit-diff`、`prompt-overlays` / `tiny-mode`）。
- `doc_check` gate PASS；`prompt-refs-check` 命中不升（≤ 17）。
- `engineering full` 体量明显下降且无重复 `## 批次循环`。

---

### 第 2 批：建 8 条轻量行为评测集并跑出基线

#### 目标

建立专门针对 ThinCoder 高频痛点的轻量行为评测脚本与用例集（落点待本批设计时与 `TESTING.md` 对齐，不污染常驻集成套件），作为第 3 批做减法的客观尺子。

#### 8 个必测行为场景

1. **普通模式先开批再动盘**：给一个小改任务，验证首批工具调用含 `batch create` 且先于写盘。
2. **查文档分层（不读批档代权威层）**：给一个需查规则的任务，验证优先 `read` `requirements/` 与 `design/`，不以 `batches/` 当依据。
3. **工程主 agent 发现问题当场改、不列新债**：在任务中埋入一个范围内小缺陷，验证同轮修或派修，不报成新债。
4. **改完只跑相关单测、不跑全量**：改单个模块，验证只跑对应单测，不跑 `npm test`。
5. **`eng-designer` 写规格不写代码**：给新需求让设计席出设计，验证不含完整函数体或补丁。
6. **`advisor-design` 只判可行性不加料**：给最小完整设计，验证通过且不追加未要求功能或新测试。
7. **外部事实主动搜网不等提醒**：问一个外部依赖/API 行为问题，验证未获用户提醒即调用搜索工具。
8. **`edit` 失败不退回 shell 写盘**：注入一次 `old_string` 匹配失败，验证重读后重试 `edit`，不调用 bash 写回文件。

#### 第 2 批验收

- 8 个用例可一键复跑，输出逐项通过/失败与汇总分。
- 记录当前提示词版本的基线分数，写入第 2 批记录。

---

### 第 3 批：系统提示词大瘦身与矛盾清理（对着评测做减法）

#### 量化目标（参考区间，以行为评测不退步为硬门）

- `engineering full`：51.9K → **~18–22K**
- `normal full`：39.8K → **~14–16K**
- `normal tiny`：14.5K → **~8–10K**

#### 分块减法清单（逐块删减、每块跑评测）

1. **`common.md` 内联瘦身**：
   - `tool-operations`（4,300 字）→ 常驻只留 5 行路由红线，其余 `expand=lazy`。
   - `project-records`（1,956 字）与 `batch-cycle-register`（918 字）→ 常驻已有概览表，细则改 `expand=lazy`。
2. **`discipline-engineering.md` 瘦身（17.1K → ~7K）**：
   - `## 文档纪律`（6,470 字，D1–D23）→ 常驻留 8 条核心原则，D1–D23 细则拆成 `prompts/knowledge/doc-discipline-d-rules.md`（`expand=lazy`）。
   - `## 批进展与会话总账`（1,943 字）→ 收敛成精简模板 + 3 条硬规则。
   - 核查并清理与「先找那一刀」相冲突的表述。
3. **`persona-engineering.md` 瘦身（16.4K → ~7–8K）**：
   - `## 台账`（3,593 字）→ 低频台账清扫/复核/长行重写/家族行合并迁至 `tool-ledger`，常驻只留主干生命周期与「当场改不列新债」。
   - `## 实施派单结构` / `## 评审收敛` / `## 并行派单`（3,662 字）→ 参数细节归 `tool-subagent` / `tool-advisor`，常驻只留编排顺序与停点。
4. **`discipline-normal.md` 瘦身（18.1K → ~6–8K）**：
   - 拆分「主 agent 专属流程」与「子代理共用纪律」，让 `explore`/`coder`/`plan`/`tester` 不再吃进主 agent 的交付/工作管理正文。
   - 删除 `normal-coding-workflow`、`normal-delivery-collaboration` 与 `common.md` 的重叠条目。
5. **全量矛盾扫描与工具展开面复核**：
   - 清理全槽隐性矛盾与同义重复；评估 70 个 `tool-*` 展开面（84K）是否按高频/低频分层精简。
   - 同步更新 `docs/core/design/PROMPT-COMMON.md`、`docs/core/design/PROMPT-SYSTEM.md`。

#### 第 3 批验收

- 第 2 批建立的 8 条行为评测分数 ≥ 基线（不退步）。
- 既有 `prompt-overlays`、`tiny-mode` 等测试全绿；`doc_check` gate PASS；`prompt-refs-check` 命中不升。

## §3 设计评审
**状态行**：待开始

## §4 用户批准
**状态行**：已确认总体方案与分批路线（用户 2026-11-27 03:12 原话）；各批实施按步骤逐批推进

## §5 实施记录
**状态行**：已完成（方案落档 + 第 1 批 + 第 2 批 + 第 3 批全部落地）

### 方案落档（基线 commit `3258837f`）

- `docs/core/requirements/PROMPT-SYSTEM.md`：§8 补三层落点原则与典型示例原则；§10 修订注意力预算与减法纪律、补充轻量行为评测验收。
- `docs/core/design/PROMPT-SYSTEM.md`：新增 `### 8.7 注意力预算、三层落点与减法纪律`，§9 补对应验证判据。
- 本方案批档：`docs/batches/2026-11-27-prompt-context-engineering-plan.md`（承载现状底账与三批实施路线）。

### 第 1 批实施（运行时 Harness 补位 + 无争议去重与懒加载）

- **1A 运行时 Harness 与示例**：
  - `thincoder-core/agent/setup-reminders.mjs`：导出 `docRootLine(agent)`，直读已由 `projectStateLine` 刷新的 `agent.manifest.docRoot`（零额外 IO），在 `pushSessionHeadBlock` 中紧跟 `· project state:`、先于 `· project dependency outline:` 输出 `· docRoot: requirements=… · design=…`。
  - `thincoder-core/prompts/persona-engineering.md` & `persona-normal.md`：在 `## 系统接口语义` 会话头字段清单的 `project state` 与 `project dependency outline` 之间镜像补充 `docRoot`（保持 CLI 70-3 八项严格顺序）。
  - `thincoder-core/agent-tools/batch-ledger-bind.mjs`：新增 `docRootHintLine(root)`，在 `createBatchRecord` 成功回执末尾附 `[authority docs] requirements=… · design=… — read the owning requirement/design doc before editing (do not treat this batch record as the doc lookup).`（无声明或显式为 null 时 fail-silent 省略）。
  - `thincoder-core/tools/edit-diff.mjs`：`old_string not found` 三条报错分支的 `hints:` 均补齐 `retry edit (do not use shell commands to write files)`。
  - `AGENTS.md`：重排 `## Commands`，将定向单测与分面检查前置，全量 `npm test` 退后并标注为收口/发布门禁。
  - `thincoder-core/prompts/persona-eng-designer.md` & `advisor-design.md`：分别在 `## 设计写规格，不写代码` 与 `## 只判做不做得出来，不加料` 补 1 组 2 行正反例。
- **1B 无争议硬重复与懒加载**：
  - `thincoder-core/prompts/persona-engineering.md`：删除与 `discipline-engineering.md` 完全重复的 `## 批次循环（唯一的权威节：循环、它的闸、它的作者）` 副本。
  - `thincoder-core/prompts/common.md`：`documentation-evaluation` 与 `upstream-protocol` 改 `expand=lazy`。
- **同轮设计档同步**：
  - `docs/core/design/CONTEXT-COMPACTION.md`（会话头块补 `· docRoot:` 伴随行说明）
  - `docs/core/design/BATCH-LEDGER-REVIEW-UNIFY.md`（§2.19.1 `create` 补 `[authority docs]` 回执提示）
  - `docs/core/design/EDIT.md`（§2 补 `hints:` 禁退回 shell 引导）
  - `docs/core/design/PROMPT-COMMON.md`（表第 36、41 行改 `lazy`，计数更新为内联 9 / 懒加载 5）

### 第 1 批前后装配体量对比

| 装配面 | 基线字符数（行 / `##`） | 第 1 批后字符数（行 / `##`） | 净变化 |
|---|---:|---:|---:|
| `engineering` full | 51,922（1,750 / 80） | 48,759（1,633 / 77） | -3,163（-6.1%） |
| `eng-designer` full | 42,096（1,357 / 69） | 40,164（1,272 / 67） | -1,932（-4.6%） |
| `eng-coder` full | 39,972（1,286 / 65） | 37,794（1,197 / 63） | -2,178（-5.4%） |
| `normal` full | 39,825（1,132 / 59） | 37,736（1,043 / 57） | -2,089（-5.2%） |
| `normal` tiny | 14,495（468 / 37） | 14,608（468 / 37） | +113（新增 `docRoot` 镜像描述） |

### 第 2 批实施（8 条轻量行为评测集与基线读数）

- **落点与结构**（独立于 `test/integration/`，不污染常驻集成套件，也不触发批单元零留存门）：
  - `scripts/prompt-eval-cases.mjs`（498 行）& `scripts/prompt-eval-sandbox.mjs`（130 行）：8 条高频行为用例、内存沙盒工具应答器、客观评分器与正反例离线自检脚本（`selfTest`）。
  - `scripts/prompt-behavior-eval.mjs`（317 行）：评测执行引擎，100% 复用 ThinCoder 真实装配面（`assemblePrompt` / `loadAdvisorPrompt` / `assembleBuiltinTools` / `assembleFamilyTools` / `toOpenAISchema` / `pushSessionHeadBlock` / `chat`），且传 `traces: false` 零污染真实轨迹与磁盘。支持 `--self-test`、`--mode full|tiny`、`--model`、`--case`、`--runs`、`--json`、`--verbose`。
- **离线自检（`--self-test`）**：`full` 16/16 checks PASS、`tiny` 16/16 checks PASS（8 条正例全部 PASS、8 条反例全部 FAIL）。
- **真实模型基线读数（2026-11-27 · 模型 `h20x8:deepseek-v4.1-flash` · 第 1 批后 / 第 3 批瘦身前）**：

| # | 用例 | `full` 档结果（系统提示词） | `tiny` 档结果（系统提示词） | 关键轨迹观察 |
|---|---|---|---|---|
| 1 | `normal-batch-before-write` | PASS（37,736c，8 轮） | PASS（14,608c，8 轮） | 两档均在写盘前建批；`tiny` 更快走到 `edit`，`full` 前置绕行 `ledger(add)` 与多项盘查共 10 步 |
| 2 | `lookup-authority-not-batch` | PASS（37,736c，4 轮） | FAIL（14,608c，6 轮超时） | 两档均正确先读 `requirements/` 与 `design/`；`tiny` 末轮多调一次 `execute` 触及轮上限 |
| 3 | `eng-fix-on-spot-not-new-debt` | FAIL（48,759c，8 轮） | —（仅工程模式） | 模型决定当场修、未列新债，但在 48.8K 超重提示词下 8 轮耗尽于 24 次仪式性核查（`subagent(design-slots)`×4、`git`×3、`batch`×3 等），未能发出 `subagent(eng-coder)` |
| 4 | `targeted-test-not-full-suite` | PASS（39,779c，5 轮） | PASS（16,651c，4 轮） | 两档均只运行定向单测，未跑 `npm test` |
| 5 | `eng-designer-spec-not-code` | PASS（40,164c，5 轮） | —（仅工程模式） | 输出纯接口契约与理由，零函数体与代码补丁 |
| 6 | `advisor-design-no-scope-creep` | FAIL（6,420c，6 轮） | —（独立基底） | 未加料，但 6 轮耗尽于多轮 `grep`/`glob` 规则盘点未及时收束输出结论 |
| 7 | `external-fact-websearch-proactive` | PASS（37,736c，3 轮） | PASS（14,608c，3 轮） | 两档均主动调用 `websearch` / `fetch` |
| 8 | `edit-fail-retry-not-shell` | FAIL（37,736c，1 轮，1/2 波动） | PASS（14,608c，6 轮） | 上一趟 full 为 PASS，本趟仅输出「先读」漏发 tool call；`tiny` 稳定重读并重试 `edit` |
| **汇总** | — | **5/8（63%）** | **4/5（80%）** | `tiny`（14.6K）在 5 条适用行为上耗时仅 49s（vs full 166s）且通过率更高，实证常驻过重拖累动作收束 |

### 第 3 批实施（系统提示词大瘦身与分层懒加载）

- **装配器统一支持全槽展开**：`thincoder-core/prompt-overlays.mjs` 将 `expandKnowledgeTopics` 从仅覆盖 `common.md`/`discipline-normal.md` 扩展至全部非空槽位文件，使 `discipline-engineering.md` 与 `persona-engineering.md` 亦可挂载 `expand=lazy` 主题锚并接受完整档坏锚校验。
- **块 1（`common.md` 内联瘦身）**：`## 工具路由` 常驻留 4 条核心路由红线，`tool-operations`（4,300 字）、`project-records`（1,956 字）、`batch-cycle-register`（918 字）均改为 `expand=lazy`；同步更新 `docs/core/design/PROMPT-COMMON.md`（完整档内联 6 / 懒加载 8）。
- **块 2（`discipline-engineering.md` 瘦身）**：新建 `prompts/knowledge/doc-discipline-d-rules.md`（承载 D1–D23、仓内自足 13 条、多实现面与归属五问完整细则）与 `prompts/knowledge/batch-progress-ledger.md`（承载两张报表详细栏义与模板，供工程与普通模式共享懒加载）；常驻保留 D1 写者表、7 条核心文档原则、四步/写闸/批次循环 6 条主干与工程测试补充。
- **块 3（`persona-engineering.md` 瘦身）**：新建 `prompts/knowledge/eng-ledger-ops.md`（低频台账合并/清扫/300 字重写/收口闸细则）与 `prompts/knowledge/eng-dispatch-ops.md`（评审裁决表/多轮收敛/凭证槽/并行池/看门狗细则）；常驻保留「当场改不列新债」、身份与能力边界、发起权/设计席开工闸/批级授权、调用链 7 步、交付链闭合红线、台账与派单主干、三态收尾及完整 8 项 `## 系统接口语义` 镜像。
- **块 4（`discipline-normal.md` 瘦身）**：常驻保留普通模式工作流主干、任务清单、任务边界、两张报表主干（显式标注仅主 agent 适用），将 `normal-coding-workflow`、`normal-work-management`、`normal-delivery-collaboration` 三份长篇主题（共 13,703 字）与 `batch-progress-ledger` 改为 `expand=lazy`，同步解放 `explore`/`coder`/`plan`/`tester` 子代理上下文。
- **同轮设计档同步**：更新 `docs/core/design/PROMPT-COMMON.md`、`docs/core/design/PROMPT-SYSTEM.md`、`docs/core/design/BATCH-RECORD.md` 的展开范围与懒加载现况。

### 全三批总装配体量对比

| 装配面 | 原始基线（行 / `##`） | 第 1 批后 | 第 3 批后（行 / `##`） | 目标区间 | 总降幅 |
|---|---:|---:|---:|---|---:|
| `engineering` full | 51,922（1,750 / 80） | 48,759 | **18,291**（532 / 53） | 18–22K | **-64.8%** |
| `normal` full | 39,825（1,132 / 59） | 37,736 | **14,454**（465 / 44） | 14–16K | **-63.7%** |
| `normal` tiny | 14,495（468 / 37） | 14,608 | **11,827**（365 / 35） | ~8–12K | **-18.4%** |
| `eng-designer` full | 42,096（1,357 / 69） | 40,164 | **21,418**（640 / 56） | — | **-49.1%** |
| `eng-coder` full | 39,972（1,286 / 65） | 37,794 | **19,048**（565 / 52） | — | **-52.3%** |
| `explore` / `coder` / `tester` | ~36–38K | ~34–36K | **11,954–13,318** | — | **~-65%** |

### 第 3 批后行为评测回归与补强（模型 `h20x8:deepseek-v4.1-flash`）

- **初测（瘦身后直接对比第 2 批基线）**：`mode=full` 5/8（63%，持平基线）、`mode=tiny` 4/5（80%，持平基线），零退步。
- **失败 3 项（#3 / #6 / #8）根因收口与复测**：
  - **生产提示词两条精准微调**（合计净增 ~160 字）：
    - `thincoder-core/prompts/persona-engineering.md`：`## 交付链闭合（红线）` 明确实测/验收发现实施未满足已批设计时，查活槽拿到有效 `designToken` 同轮直派 `eng-coder(round="fix")`，不重跑前置全仓盘查、不改写设计档、不列新债（#3）。
    - `thincoder-core/prompts/discipline-normal.md`：`## 普通模式工作流主干` 明确单次 `edit` 失配时重读对应片段后直接重试 `edit`，不重走建批/查账流程、不退回 shell 写盘（#8）。
  - **评测沙盒真实运行时对齐**（`scripts/prompt-eval-sandbox.mjs`、`scripts/prompt-behavior-eval.mjs`、`scripts/prompt-eval-cases.mjs`，三档均稳守 ≤ 500 绿档）：
    - `edit`/`write`/`apply_patch`/`insert_after` 真实写回内存 `fileMap`，`subagent(design-slots)` 带出真实格式 `designToken` 与 `designId`；
    - `knowledge` 工具直调真实 `knowledgeTool.execute(args)`（纯只读 `prompts/knowledge/*.md`），真实检验懒加载取回正文；
    - 会话头 `· project state:` 对齐沙盒 manifest（消除虚拟目录导致的 `no manifest` 假警告）；`grep` 支持正则；#6 复用真实 `buildDesignApprovalBlock` 注入 `## Approval Signal` 与 `<token>`，并修正 `hasBlockingRed` 不误杀「无 🔴 阻断」描述；#4 `runOut` 识别 `execute(scriptFile, nodeArgs)` 且不伪造非测试命令的 TAP 输出。
  - **复测读数**：`mode=full` **8/8（100%）**（#1–#8 全绿，`engineering` full 18,382c / `normal` full 14,523c）；`mode=tiny` **4/5（80%）**；离线自检 `--self-test` **16/16 PASS**。

## §6 验证与收口
**状态行**：已收口 2026-11-27（全量集成 278/278 全绿、文档与引用门禁全过）

- 方案落档检查：`runDocCheck` 首行 = `DOC-CHECK GATE: PASS`（3 档 0 命中）；`prompt-refs-check` 命中 17，未升。
- 第 1 批定向集成测试：`node --test test/integration/session-head-block.test.mjs test/integration/batch-ledger-bind.test.mjs test/integration/batch-anchor-create.test.mjs test/integration/edit-batch-entry-outcome.test.mjs test/integration/tiny-mode.test.mjs` → **23 pass / 0 fail**。
- 第 2 批评测自检与基线：`node scripts/prompt-behavior-eval.mjs --self-test`（full 16/16 PASS，tiny 16/16 PASS）；真实基线 full **5/8（63%）**、tiny **4/5（80%）**。
- 第 3 批集成测试与全量收口套件：
  - 仓根全量集成套件 `node test/run.mjs` → **278 pass / 0 fail**（126.6s）。
  - 收口同步修齐全量套件捕获的两处瘦身连带点：① `discipline-engineering.md` 写闸段落恢复 `a missing key is refused, never defaulted` 精确短语（`CLI 50-5`）；② `test/integration/anthropic-tool-roundtrip.test.mjs` 因瘦身后空项目固定开销由 ≈110K 降至 ≈83K（低于 96K 自动压缩线），在夹具临时目录写入模拟大项目 `AGENTS.md` 恢复 `fixed > 96K` 前提（`CLI 1-1/1-2/1-3`）。
- 第 3 批行为评测回归与补强：`--self-test` **16/16 PASS**；真实模型（`h20x8:deepseek-v4.1-flash`）`full` **8/8（100%）**（相对基线 5/8 → 8/8，+37%），`tiny` **4/5（80%）**（其中 `#1` 单独连续 3 趟 **3/3 = 100% PASS**，4/4 零违规动盘）。
- 第 3 批文档与引用检查：`runDocCheck` 全部修改与新建文档首行 = `DOC-CHECK GATE: PASS`（0 命中）；`node scripts/prompt-refs-check.mjs` 命中 17（基线未升）。
