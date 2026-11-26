# 2026-11-27 · prompt-context-engineering-plan
> 编制：主 agent · 2026-11-27 · 来源 = 用户 2026-11-27 03:05–03:12 要求对照业界通用提示词/上下文工程原则制定 ThinCoder 提示词与 Harness 调整方案，先落文档，再按方案分批实施。

## §1 讨论（主 agent）
**状态行**：方案定稿，待分批实施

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
   - 改动面：`thincoder-core/agent-tools/batch-lifecycle.mjs`（`create` 成功回执）。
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
2. **`common.md` 旁路与子代理专属主题改懒加载或移位**：
   - `documentation-evaluation`（1,310 字）改 `expand=lazy`（同步 `docs/core/design/PROMPT-COMMON.md` 计数与清单）。
   - `upstream-protocol`（1,017 字）移出 `common.md`，改由子代理基底 `subagent-base.md` 承载（主 agent 不持有 `notify_parent`）。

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
**状态行**：进行中（已落上位需求与设计原则）

- `docs/core/requirements/PROMPT-SYSTEM.md`：§8 补三层落点原则与典型示例原则；§10 修订注意力预算与减法纪律、补充轻量行为评测验收。
- `docs/core/design/PROMPT-SYSTEM.md`：新增 `### 8.7 注意力预算、三层落点与减法纪律`，§9 补对应验证判据。
- 本方案批档：`docs/batches/2026-11-27-prompt-context-engineering-plan.md`（承载现状底账与三批实施路线）。
- 第 1 批、第 2 批、第 3 批代码与提示词改造尚未开始，待逐批执行并同轮更新对应设计档。

## §6 验证与收口
**状态行**：待完成（方案落档阶段验证已过）

- 方案落档检查：`runDocCheck` 首行 = `DOC-CHECK GATE: PASS`（3 档 0 命中）；`prompt-refs-check` 命中 17，未升。
