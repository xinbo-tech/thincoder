# 2026-11-30 · step-fork-compaction-crash
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-30 · 来源 = 用户报障（2026-12-01）：「step执行过程中发生上下文压缩错误，同类的情况发生过几次了，几乎在step执行中有压缩发生一定会出这个错。」面板截图 `paste-mx22q2i0o208-0.png` 显示 `[compress#5 · 93s] compressing context… / summarizing 23 messages` 之后连续两行 `Compression failed: Cannot read properties of undefined (reading 'length')` 与 `Compression failed: flatIndexOf: invalid msg 19 in turn 1 (0.0)`。。
> 台账 = #85（CONTEXT-COMPACTION · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-30
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = bbc9ae32b7a3fd1b244f8f5487636a9065582704
<§1 模板占位：本批条目 / 关键判据 / 授权口径>
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

### 2.1 根因（已核到源码，逐条带依据）

**错误① `Cannot read properties of undefined (reading 'length')`**

- 依据 `thincoder-core/context.mjs`「  setInject(agent, "tasks", agent.tasks.length > 0」——`reinjectAfterCompaction` 直接读 `agent.tasks.length`，无守卫。
- 依据 `thincoder-core/agent-tools/step.mjs` 的 `buildForkedAgent` 返回字面量：键集里没有 `tasks`（也没有 `goal` / `_turns` / `_compactCheckpoint` / `_tok` / `_tokRatio`）。
- `tasks` 的赋值面只有三处：依据 `thincoder-core/agent.mjs`「    overlay, tasks, history,」的构造初值、依据 `thincoder-core/session-lifecycle.mjs`「  agent.tasks = data.tasks ?? []」的槽装回、依据 `thincoder-core/agent-tools/task.mjs`「    ctx.agent.tasks = items」的工具写入。分叉三条都不走 ⇒ 分叉内 `agent.tasks === undefined` ⇒ 抛。

**错误② `flatIndexOf: invalid msg 19 in turn 1 (0.0)`**

- 依据 `thincoder-core/context.mjs` 的 `applyCompression` 次序：`agent.history = cutTurns(before, from, to)` 与 `setInject(agent, "compaction-summary", …)` 先落盘，`reinjectAfterCompaction(agent, workState)` 紧随其后抛错，`agent._compactCheckpoint = …` 与 `rebaseMeasured(agent, estBefore, estAfter, { before, measuredEnd })` 永不执行 ⇒ 线已切、基线未重定（部分变更）。
- 依据 `thincoder-core/context.mjs`「    summaryError = e」与「  if (!summarized || after.total > threshold) {」——该错被读成「摘要失败」，第 ⑥ 步转 `compressFallback`。
- 依据 `thincoder-core/context.mjs` 的 `compressFallback`：它在**已切短的线**上重算 `split`，再调一次 `applyCompression`；后者开头 `flatIndexOf(before, agent._usageAt)` 拿切前的 `_usageAt` 对切后的线 ⇒ 抛。
- `(0.0)` 的读法：`flatIndexOf` 报的是「`turn` 那一轮此刻的内层长度」。分叉不调 `beginRun`（依据 `thincoder-core/agent-tools/step.mjs`「    content = await runTurnLoop(forkAgent, {」——直接进 `runTurnLoop`，不经 `beginRun`），分叉自己的消息全部追加进克隆来的最后一个轮元素，不新开轮；压缩切走中段后外层只剩 1 个轮元素，`_usageAt.turn === 1` 仍是合法线尾、`msg 19` 越界 ⇒ 报文逐字对上。

**为什么「step 里有压缩就一定出」**：分叉恒缺 `tasks`，所以分叉内每一次成功的摘要都会在切完线之后抛；这不是概率事件。

### 2.2 修法（三层，各治一件事）

1. **根因层（`step.mjs`）**：`buildForkedAgent` 继承压缩面读的会话状态——`tasks` / `goal` / `_turns` / `_compactCheckpoint` / `_tok` / `_tokRatio`，评审轮另补三个标量 `_slot` / `_logId` / `_sessionStart`（见 §3 轮 1 第 2 条）。分叉是同一段对话的延续，压缩在分叉里必须看到与主会话同一份状态。写面全是整体赋值（依据 `thincoder-core/agent-tools/task.mjs`「    ctx.agent.tasks = items」、依据 `thincoder-core/context.mjs`「  agent._compactCheckpoint = { compactionSummary, turnsCovered }」），故浅拷贝即隔离，分叉的写入不回主会话。
   - 缺 `_compactCheckpoint` 是**静默**的第二处缺陷：依据 `thincoder-core/context.mjs`「    agent._compactCheckpoint?.compactionSummary ?? null,」——分叉的第一次压缩会传 `null`，合并摘要丢掉主会话此前压出来的全部事实（`CONTEXT-COMPACTION.md` §6.2）。
   - 缺 `_tokRatio` 让分叉的估算退回中性值 1（依据 `thincoder-core/token-window.mjs`「  return agent?._tokRatio ?? 1」），压缩判定比主会话偏晚。
2. **读面层（`context.mjs`）**：`reinjectAfterCompaction` 按同档既有约定读 `tasks`——依据 `thincoder-core/agent/turn-projection.mjs`「    tasks: Array.isArray(agent.tasks) ? agent.tasks : []」。这是列表的「空」值，不是把失败的门变成成功：`tasks` 不是业务门，缺字段的 agent 就是没有任务表。
3. **原子层（`context.mjs`）**：`applyCompression` 在切完线之后不再抛。`reinjectAfterCompaction` 与既有的 `pushSessionHeadBlock` 同一条纪律——依据 `thincoder-core/context.mjs`「  // 它是可选注入的写入，不是压缩本体：它抛了只记一行日志——不让一次头块写入失败把一次已成功的压缩」——包 `try/catch` 并落一行 `logEvent`。理由：线已经切完，此刻抛出去会被读成「摘要失败」，再走一遍 `compressFallback`——第二次切同一条线，并把刚写好的摘要换成降级文本。

### 2.3 不动面

- 不改 `compressIfNeeded` 的降级链（摘要失败一次即丢弃）——那条链本身正确，错的是「注入写入失败被算成摘要失败」。
- 不改 `flatIndexOf` / `positionOf` / `cutTurns` 的语义，也不给 `_usageAt` 加「越界就归零」的兜底：基线重定（§3.1）是唯一正确出口，兜底会把「该重定没重定」这个真缺陷藏起来。
- 不改分叉不新开轮元素这一形态（`runTurnLoop` 不经 `beginRun`）：它不在本批射程内，且压缩切点按外层轮元素算，单轮内切分本身合法。

### 2.4 验证

- 单元测试（跟批档走，收口前删除）：构造一个缺 `tasks` 的 agent + 一条可切分的嵌套线，调 `applyCompression`，断言①不抛、②`agent.history` 已切、③`_compactCheckpoint` 已写、④`_usageAt` 已重定到新线上（`flatIndexOf(agent.history, agent._usageAt)` 不抛）。
- 单元测试：`buildForkedAgent(parent, …)` 的返回对象带 `tasks` / `_compactCheckpoint` / `_tokRatio`，且 `fork.tasks !== parent.tasks`（隔离）。
- 回归：`node --test` 跑本改动相关的既有单测（压缩 / 分叉 / 轮投影族）。
- 文档：`doc_check` 两档设计文档。

### 2.5 受影响文件（机读清单）

| 档 | 分拆方案 |
|---|---|
| `thincoder-core/agent-tools/step.mjs` | `buildForkedAgent` 返回字面量补六个压缩面字段（浅拷贝） |
| `thincoder-core/context.mjs` | `reinjectAfterCompaction` 的 `tasks` 读面加 `Array.isArray` 守卫；`applyCompression` 的 `reinjectAfterCompaction` 调用包 `try/catch` + `logEvent` |
| `docs/core/design/CONTEXT-COMPACTION.md` | §6.1 契约补「回注写入失败不升级成压缩失败」一条 |
| `docs/core/design/STEP-FORK.md` | 新增 §2.5「压缩面状态继承」 |

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | New | `docs/core/design/STEP-FORK.md` §2.5「缺 `tasks` 是硬失败」∥ `docs/core/design/CONTEXT-COMPACTION.md` §6.1「缺字段的 agent 就是没有任务表，列表的空值是 `[]`，不是「读失败」」∥ `thincoder-core/context.mjs` 的 `reinjectAfterCompaction` 首行 `const tasks = Array.isArray(agent.tasks) ? agent.tasks : []` |
| 2 | 🟡 | New | `thincoder-core/agent-tools/step.mjs` 的 `buildForkedAgent` 返回字面量无 `_slot` / `_logId` / `_sessionStart`；`agent/setup-reminders.mjs` 的 `pushSessionHeadBlock` 读 `const slot = agent?._slot ?? null`；`context.mjs` 的 `compressIfNeeded` 的 `logCtx` 读 `child: agent._logId` |
| 3 | 🔵 | New | `docs/core/design/STEP-FORK.md` §2.5「六个字段的写面全是整体赋值」∥ `agent/turn-projection.mjs` 的 `registerCompletedTurn` 内 `delete expiring.toolProcess` |
| 4 | 🟡 | New | 批档 §5.3「单元测试档跟批档走：`test/unit/step-fork-compaction.test.mjs` 在收口前删除（`batch close` 臂③）」 |

VERDICT: changes-required
计数：🔴 1 · 🟡 2 · 🔵 1

### 轮次 2（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | Fixed | `docs/core/design/STEP-FORK.md` §2.5「读面已由 `Array.isArray(agent.tasks) ? agent.tasks : []` 守卫（`CONTEXT-COMPACTION.md` §6.1），缺字段不再抛；继承的理由是**分叉与主会话看到同一份任务表**」+「**改动前的实测形态**（本批修复的缺陷，留作回归判据）」——两层改写齐备，与 `CONTEXT-COMPACTION.md` §6.1 同向 |
| 2 | 🟡 | Fixed | `thincoder-core/agent-tools/step.mjs` 的 `buildForkedAgent` 返回字面量 `_slot: parent._slot ?? null,` ∥ `_logId: parent._logId ?? null,` ∥ `_sessionStart: parent._sessionStart ?? null,`——与 `agent/setup-reminders.mjs` 的 `pushSessionHeadBlock` 读面 `const slot = agent?._slot ?? null`、`context.mjs` 的 `logCtx` 读面 `child: agent._logId` / `session: agent._sessionStart ?? null` 同名对齐 |
| 3 | 🔵 | Fixed | `docs/core/design/STEP-FORK.md` §2.5「`_turns` 是例外：`agent/turn-projection.mjs` 的 `registerCompletedTurn` 里有 `delete expiring.toolProcess`，就地改的是**条目对象**，浅拷贝共享条目挡不住它」——两道闸（`if (!ledger) return null` ∥ 登记点只在 `agent.mjs`）已点名 |
| 4 | 🟡 | Unfixed | 批档 §5.3「**单元测试档跟批档走**：`test/unit/step-fork-compaction.test.mjs` 在收口前删除（`batch close` 臂③）。」——本轮零理由、无父侧 TODO；协同项（非缺陷），可选 |

VERDICT: pass
计数：🔴 0 · 🟡 1 · 🔵 0

### 轮次 3（主 agent）

第 4 条（单测迁常驻）不采纳：项目纪律「开发过程中你加的测试都是单元测试，跟批档走，用完即删；集成测什么由用户按业务规划提出来设」。删除照做（`batch close` 臂③），缺口记台账 #86（`认账不排期`），由用户拍板。其余三条已在轮 2 核为 Fixed，无新问题。

## §4 用户批准（主 agent）

**用户原话**（2026-12-01）：「step执行过程中发生上下文压缩错误，同类的情况发生过几次了，几乎在step执行中有压缩发生一定会出这个错。」附面板截图 `paste-mx22q2i0o208-0.png`（`[compress#5 · 93s] compressing context… / summarizing 23 messages` 之后连续两行 `Compression failed`）。

**授权范围**：排查该压缩错误并修复。本批据此只动压缩失败链与分叉状态继承，未扩大范围：

- 未改 `compressIfNeeded` 的降级链（摘要失败一次即丢弃）——那条链本身正确；
- 未改分叉不新开轮元素这一形态（`runTurnLoop` 不经 `beginRun`）；
- 未给 `_usageAt` 加越界兜底（基线重定是唯一正确出口）；
- 未加常驻集成测试（缺口记台账 #86，由用户拍板）。

## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



### 5.1 改动清单

| 档 | 改了什么 |
|---|---|
| `thincoder-core/context.mjs` | ① `reinjectAfterCompaction` 的 `tasks` 读面改为 `Array.isArray(agent.tasks) ? agent.tasks : []`；② `applyCompression` 里 `reinjectAfterCompaction(agent, workState)` 包 `try/catch`，失败落 `logEvent("compaction:reinject-skip", { reason })` |
| `thincoder-core/agent-tools/step.mjs` | `buildForkedAgent` 返回字面量补六个压缩面字段：`tasks`（浅拷贝）· `goal`（浅拷贝）· `_turns`（浅拷贝）· `_compactCheckpoint`（引用）· `_tok`（浅拷贝）· `_tokRatio` |
| `docs/core/design/CONTEXT-COMPACTION.md` §6.1 | `reinjectAfterCompaction` 契约补「抛了只记一行 `logEvent`，不升级成压缩失败」与 `tasks` 的 `Array.isArray` 读法；`applyCompression` 契约补「切完线之后不再抛」一段（含双切与降级文本覆盖的失败形态） |
| `docs/core/design/STEP-FORK.md` §2.5 | 新增「压缩面状态继承」：六个字段、缺 `tasks` 的硬失败链、缺 `_compactCheckpoint` 的静默丢失、隔离依据 |

### 5.2 验证读数

**失败侧（改动前，同一份测试档）**——`node --test test/unit/step-fork-compaction.test.mjs`：

```text
✖ applyCompression：缺 tasks 的 agent 不再在切完线之后抛（面板错误①）
  TypeError: Cannot read properties of undefined (reading 'length')
✖ applyCompression：回注写入抛错不升级成压缩失败，也不留下半切状态
  Error: reinject boom
✖ buildForkedAgent：继承压缩面状态且与主会话隔离
  AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:
✖ buildForkedAgent：主会话没有这些字段时分叉拿到空值而不是 undefined
  AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:
ℹ tests 4 · pass 0 · fail 4
```

第一条逐字复现面板第一行 `Compression failed: Cannot read properties of undefined (reading 'length')`——测试确实咬住了这个缺陷，不是同义反复。

**通过侧（改动后，同一份测试档）**：

```text
✔ applyCompression：缺 tasks 的 agent 不再在切完线之后抛（面板错误①）
✔ applyCompression：回注写入抛错不升级成压缩失败，也不留下半切状态
✔ buildForkedAgent：继承压缩面状态且与主会话隔离
✔ buildForkedAgent：主会话没有这些字段时分叉拿到空值而不是 undefined
ℹ tests 4 · pass 4 · fail 0
```

**回归（既有集成档，压缩 ∥ 机读线 ∥ 轮投影族）**——`node --test test/integration/session-machine-line-restore.test.mjs test/integration/turn-history-projection.test.mjs test/integration/compaction-work-state-block.test.mjs`：`ℹ tests 7 · pass 7 · fail 0`（CLI 56-1 ∥ 56-2 ∥ 57-1 ∥ 57-2 ∥ 57-3 ∥ 1-5 ∥ 1-6 全绿）。

**文档**：`doc_check(mode="gate")` 对两份设计档 ⇒ `DOC-CHECK GATE: PASS`。

**语法**：`node --check` 两份源码档 ⇒ `Syntax: OK`。

### 5.3 未做与边界

- **未跑端到端真机复现**（真开一个 step 会话压到线上）：复现成本是一次真实摘要请求 + 一段长会话，而失败链已在单元层逐字复现（含面板第一行的原文），故按「验证投入跟失败代价成比例」停在单元层。`not integration-test verified — the parent-side closeout run is the only integration-test run.`
- **未改分叉不新开轮元素这一形态**（`step.mjs` 直接调 `runTurnLoop`、不经 `beginRun`）：它让分叉的全部消息追加进克隆来的最后一个轮元素。这是既有形态，不在本批射程内；本批只保证它不再引发压缩失败。
- **未给 `_usageAt` 加越界兜底**：基线重定是唯一正确出口，兜底会把「该重定没重定」这个真缺陷藏起来（§2.3）。
- **单元测试档跟批档走**：`test/unit/step-fork-compaction.test.mjs` 在收口前删除（`batch close` 臂③）。评审轮 1 第 4 条建议把它迁进常驻档，本批不采纳：项目纪律是「开发过程中你加的测试都是单元测试，跟批档走，用完即删；集成测什么由用户按业务规划提出来设」。缺口记台账 #86（`认账不排期`），由用户拍板。

## §6 验证与收口（父代理）

**收口**：本批修掉「step 分叉内压缩必失败」这一确定性缺陷。三层改动：分叉继承九个压缩面字段（`tasks` ∥ `goal` ∥ `_turns` ∥ `_compactCheckpoint` ∥ `_tok` ∥ `_tokRatio` ∥ `_slot` ∥ `_logId` ∥ `_sessionStart`）∥ `reinjectAfterCompaction` 的 `tasks` 读面加 `Array.isArray` 守卫 ∥ `applyCompression` 切完线之后不再抛（回注写入包 `try/catch` + `logEvent`）。两份设计档同轮改到当前真值（`CONTEXT-COMPACTION.md` §6.1 ∥ `STEP-FORK.md` §2.5）。

**验证**：失败侧逐字复现面板第一行 `TypeError: Cannot read properties of undefined (reading 'length')`（4/4 红）；通过侧 4/4 绿；既有集成档 7/7 绿；`doc_check` gate PASS。

**未做**：端到端真机复现（成本高，失败链已在单元层逐字复现）；常驻回归测试（台账 #86）。

**评审**：两轮。轮 1 = changes-required（4 条：🔴1 · 🟡2 · 🔵1），轮 2 = pass（3 Fixed · 1 协同项不采纳）。
