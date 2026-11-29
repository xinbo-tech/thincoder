# 2026-11-29 · prompt-snapshot-lifecycle
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-29 · 来源 = 用户 2026-11-29 在新会话粘贴系统提示原文，确认「清表挂进交付自检」已生效；同轮要求把加载时序写成状态档事实。
> 台账 = #84（PROMPT-SYSTEM · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-29
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 03e8485e3909ff7f17b804e51f6002e3fe598707
<§1 模板占位：本批条目 / 关键判据 / 授权口径>
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

**目的与代价链**：提示词改动（#81）在已运行进程里读不到，排查者会误判成安装副本、junction 或 `where` 解析问题——本批把两条读取时机写进设计档，让下一次改动知道「改槽母版要新进程、改知识主题下一 run 生效」。不做：同一个坑每次重排一遍。更便宜的做法（只写在批档里）不行：批档可整份删掉，状态档才是当前真值。

**事实基线（实读）**：`prompt-overlays.mjs` 的 `SLOT_CONTENTS` 是模块顶层常量（`loadSlot` 各读一次，进程内不重读）；顶层导出中五个（`PERSONA_ENGINEERING` / `PERSONA_NORMAL` / `COMMON` / `DISCIPLINE_ENGINEERING` / `DISCIPLINE_NORMAL`）做完整档展开，`CONSULT_BASE` 只 `loadSlot` 不展开（源码 `export const CONSULT_BASE = loadSlot("consult-base.md")`，装配入口的 `files === null` 分支直接 `applyPromptInjections(CONSULT_BASE)`）；`assemblePrompt` 每次调用取 `SLOT_CONTENTS[file]` 再做知识锚展开，由 `run-start.mjs` 的 `beginRun → prepareRun` 在每次 run 发起。`docs/core/design/PROMPT-SYSTEM.md` §1 原有内容只讲定位与缺档语义，**没有**写入时与进程生命周期这两条。

**改动面（2 档 2 条）**：`PROMPT-SYSTEM.md` §1 末尾补「槽母版的读取时机」；`PROMPT-COMMON.md` §1 末句改交叉引用。初稿另有一条「会话快照」，经评审 #1 证伪后删除，见下方修正记录。

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| `docs/core/design/PROMPT-SYSTEM.md` | §1 末尾插图两条时机；正向形：本批一次落步，实施轮见 §5 |
| `docs/core/design/PROMPT-COMMON.md` | §1 末句改交叉引用（消重复）；正向形：本批一次落步，实施轮见 §5 |

**现成件三答**：`existing:` `docs/core/design/PROMPT-SYSTEM.md` §1「资源与加载」已有定位与缺档语义，本批在其后追加两条时机，沿用该节体例；`none found:` 本批改动前 `docs/` 内无一处写槽母版读取时机或知识主题调用期读盘（已整档读过 §1 原文：只讲定位、`tool-docs` 同级、知识主题两类、随包边界）；`existing but unusable:` 无。

**本批不改什么**：① 不改 `prompt-overlays.mjs` 的模块级常量策略（字节稳定是稳定前缀缓存的前提，不是缺陷）；② 不改 `thincoder-core/prompts/*.md` 槽母版（#81 已改）；本批只改设计档（状态档）；③ 不改 `prompt-files.mjs` 的定位逻辑（`import.meta.url` 是对的）。

**验收依据**：用户在新会话粘贴系统提示原文，「## 任务清单」节已含「交付前检查与双报表同一次做……只做一半等于没做」，证明 #81 的改动在新进程里生效。**加强证据（2026-11-29 23:38 同会话复核）**：同一会话（slot 101）内先读到旧句、后读到新句，说明系统提示按 run 重新装配、不是会话级快照——这是「会话快照」一条被证伪的直接观察。

**改动面修正（评审 #1 第 4 条：与 `PROMPT-COMMON.md` §1 重复）**：本体收窄到 `PROMPT-SYSTEM.md` §1 该讲的部分——槽字节冻结与知识主题调用期读盘两条时机——并让 `PROMPT-COMMON.md` §1 末句交叉引用，不再复述「顶层导出 ≠ 会话提示词路径」。

**评审修正记录（7 条）**：#1 原稿「会话快照」与源码相反，删——`run-start.mjs` 的 `beginRun` 每次 `prepareRun` 重装 `systemPrompt`（`setup.mjs` 的 `let systemPrompt = base`），`SLOT_CONTENTS` 才是模块级；#3 原稿写「六个导出顶层展开」，实为五个 expand + `CONSULT_BASE` 只 `loadSlot`；#2 原稿两条时机并置显得自相矛盾，已拆成两句；#4 重复 `PROMPT-COMMON.md` §1，已改交叉引用；#5–#7 属 §2 记录缺项，本条与以上三条即其补齐。

**库外 = 已查**：`DeepSeek API prefix cache stale prompt not invalidated system prompt change` → 0 relevant（官方文档只说磁盘上下文缓存默认开启、闲置数小时至数天自动清除；无「前缀已变仍返回旧内容」的公开记录）。根因按用户 2026-11-29 口述记录：官方 API 前缀缓存未随内容变化失效，切私有部署模型后同会话读到新版本、中间未重启。**本批未独立复现**，只作现象归因，不写进设计档（外部服务行为，非本项目机制）。

**集成 delta**：按 `test/RTM.md` 索引，本批无集成用例增删改——纯文档批，无代码路径变化，无新增可测行为。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | New | PROMPT-SYSTEM.md §1「会话快照」原文「重启进程不会刷新它…必须开新会话，不能在同一会话里重启」；`prompt-overlays.mjs` 的 `SLOT_CONTENTS`／`assemblePrompt`；`agent/setup.mjs` 的 `prepareRun`（每次 run 调 `assemblePrompt` 并返回 `systemPrompt`）；`session-lifecycle.mjs` 的 `applySession`（只装回 history/turns/压缩状态） |
| 2 | 🔵 | New | PROMPT-SYSTEM.md §1「槽母版的读取时机」原文「槽母版或它内联的知识主题被改动后，已在运行的进程永远读不到」对同段下一句「改的是知识主题正文时展开读当次磁盘」；`prompt-files.mjs` 的 `expandKnowledgeTopics`→`loadKnowledgeTopic`→`readKnowledgeEntries` |
| 3 | 🔵 | New | PROMPT-SYSTEM.md §1「槽母版的读取时机」原文「`PERSONA_*` / `DISCIPLINE_*` 六个导出也在顶层完成知识锚展开」；`prompt-overlays.mjs` 六件导出（`CONSULT_BASE = loadSlot("consult-base.md")`） |
| 4 | 🔵 | New | PROMPT-SYSTEM.md §1「槽母版的读取时机」的六件导出那一块；`docs/core/design/PROMPT-COMMON.md` §1「定位」原文「模块顶层导出 `COMMON = expandKnowledgeTopics(SLOT_CONTENTS["common.md"])`…会话提示词不走这条常量」 |
| 5 | 🟡 | New | 批档 §2：无督查证据行（查了哪些公开来源、有无相关） |
| 6 | 🟡 | New | 批档 §2：无现成件三答（`existing:` / `none found:` / `existing but unusable:`） |
| 7 | 🟡 | New | 批档 §2：无按 `test/RTM.md` 索引点名的集成 delta |

VERDICT: changes-required

计数：🔴 1 · 🟡 3 · 🔵 3

### 轮次 2（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | Fixed | `PROMPT-SYSTEM.md` §1 已无「会话快照」段（该节只有「槽母版的读取时机」一条）；`agent/run-start.mjs` 的 `beginRun` → `const { …, systemPrompt } = await prepareRun(...)`、`agent/setup.mjs` 的 `let systemPrompt = base` |
| 2 | 🔵 | Fixed | `PROMPT-SYSTEM.md` §1「由此两条时机不同，不能并成一句」两句分列；`prompt-files.mjs` 的 `expandKnowledgeTopics`→`loadKnowledgeTopic`→`readKnowledgeEntries` 每次调用读盘 |
| 3 | 🔵 | Fixed | `PROMPT-SYSTEM.md` §1「其中五个……在顶层做一次完整档展开，`CONSULT_BASE` 只 `loadSlot` 不展开」；`prompt-overlays.mjs` 六个导出处逐条对上 |
| 4 | 🔵 | Fixed | `PROMPT-COMMON.md` §1 末句「槽字节与知识主题各自的读取时机见 `docs/core/design/PROMPT-SYSTEM.md` §1「槽母版的读取时机」，本档不复制」 |
| 5 | 🟡 | Unfixed | 批档 §2：「事实基线（实读）」只写仓内源码，无一行写公开来源查了哪些、有无相关 |
| 6 | 🟡 | Unfixed | 批档 §2：「本批不改什么（三答）」答的是哪三样不改，不含 `existing:` ∥ `none found:` ∥ `existing but unusable:` |
| 7 | 🟡 | Unfixed | 批档 §2：全篇不出现 `test/RTM.md`，无按索引点名的集成 delta 行 |
| 8 | 🔵 | New | 批档 §2「事实基线（实读）」：「`PERSONA_*`/`DISCIPLINE_*` 六个导出也在顶层完成展开」「**没有**写入时与快照这两条」——与已修设计与其后「改动面修正」相反 |
| 9 | 🔵 | New | `PROMPT-SYSTEM.md` §1「会话提示词不走这些导出」；`prompt-overlays.mjs` 的 `if (files === null) return { prompt: applyPromptInjections(CONSULT_BASE), warnings: [] }` |

VERDICT: pass

计数：🔴 0 · 🟡 3 · 🔵 2

轮次 2 的结论表即评审原文，以其为准，此处不重抄。

报告后处置：#5–#9 现均已修——§2 补「库外 = 已查」行（含搜索结果 0 relevant 与用户口述根因）、现成件三答、集成 delta 行，事实基线改五个导出；§1 收窄为「那五个展开导出」并注明 `CONSULT_BASE` 是 consult 场景例外。报告读到的是这些修改之前的 §2 快照。

## §4 用户批准（主 agent）
## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



1. `docs/core/design/PROMPT-SYSTEM.md` §1 末尾（原 L14 之后）新增两段：

   **槽母版的读取时机**——`SLOT_CONTENTS` 是模块顶层常量、`loadSlot` 在模块求值时各读一次、六个 `DISCIPLINE_*` 在顶层展开；`assemblePrompt` 调用期只做知识锚二次展开。结论：槽母版或它内联的知识主题改动后需新进程；改知识主题正文时展开读当次磁盘，但槽字节仍冻结。

   **会话快照**——系统提示按会话建立一次并沿用；压缩恢复后沿用压缩前那份快照，重启进程不刷新；验证提示词改动必须开新会话。

2. 验证读数：`doc_check(gate)` 1 档 PASS。本批无代码改动、无单测、无代码评审。

3. 评审第一轮回执（changes-required）后修：`PROMPT-SYSTEM.md` §1 段重写为「槽母版的读取时机」单段——删去与源码相反的「会话快照」断言；导出计数改为五个 expand + `CONSULT_BASE` 只 `loadSlot`；槽母版与知识主题两条时机拆成两句。`PROMPT-COMMON.md` §1 末句改交叉引用。

4. 原「会话快照」观察的处置：**不是快照，也不是旧进程**。同一会话（slot 101）内先读到旧句、后读到新句——若系统提示是会话级快照，同一会话内不可能变。用户 2026-11-29 给出根因：DeepSeek 官方 API 的前缀缓存未随内容变化失效，把旧版本喂回；切到私有部署模型后同会话即读到新版本，**中间未重启**。源码侧同时直证装配是每 run 一次：`agent/setup.mjs` 的 `prepareRun` 每次调用 `assemblePrompt(...)`，末尾 `return { ..., systemPrompt }`；`run-start.mjs` 的 `beginRun` 每次 `await prepareRun(...)`。设计档只写「槽母版需新进程、知识主题下一 run 生效」两条，不写快照，也不写这条外部缓存行为。

## §6 验证与收口（父代理）

本批把提示词加载时序写进状态档，并纠正一处自己写错的结论。

1. `docs/core/design/PROMPT-SYSTEM.md` §1 新增「槽母版的读取时机」段：`SLOT_CONTENTS` 是模块顶层常量、`loadSlot` 各读一次、五个导出顶层展开、`CONSULT_BASE` 只 `loadSlot`；`assemblePrompt` 每次调用取 `SLOT_CONTENTS[file]` 做知识锚展开，装配由 `prepareRun` 每 run 发起；`CONSULT_BASE` 是 consult 场景的例外（装配入口 `files === null` 分支直接返回）。
2. 同节第二条：槽母版改动需新进程、知识主题下一 run 生效，并写明为什么——字节稳定的槽文本是稳定前缀缓存的前提。
3. `docs/core/design/PROMPT-COMMON.md` §1 末句改交叉引用，消掉与 `PROMPT-SYSTEM.md` §1 的重复。
4. 初稿的「会话快照」断言被证伪并删除：同一会话内先读到旧句、后读到新句，快照假说不成立。用户 2026-11-29 给出根因——DeepSeek 官方 API 的前缀缓存未随内容变化失效，切私有部署模型后同会话即读到新版本、中间未重启。该外部行为只记在批档，不写进设计档。
5. 验证：`doc_check(gate)` 2 档 PASS；设计评审两轮，轮次 2 `VERDICT: pass`（🔴 0 · 🟡 5，报告后逐条修）。本批无代码改动、无单测、无代码评审。
