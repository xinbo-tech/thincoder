# 2026-11-19 · batch-ledger-base
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-19 · 来源 = 用户 2026-11-19 对话：开批时 batch create 无法认领预留台账行，要求一并处理。
> 台账 = #2572（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-19
批起 sha = 00a12686890da74401590edf12126339bfb47fc7
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

批起 sha = 6a42962a。条目 = 台账 #2572：`batch create` 认领预留台账行失败。

### 用户原话

- 「开批时卡了四轮，原因是工具有个真实缺陷……这个问题也开始处理吧。」

### 已定决定

- **已定决定**：本缺陷单独开批处理，与 #2571（doc-layer-authority）不同批、互不引用。 · 用户原话：「这个问题也开始处理吧。」 · 时间：2026-11-19 22:57

### 缺陷陈述

三种形态，均在会话锚为工作区（`D:\teamcode`）时出现：

- 形一：台账有预留行（`task_book` 尾带「（预定）」、状态 `待讨论`），`batch create` 不给 `ledger` ⇒ 报「42 unsettled row(s) already exist on this face」，走不到认领。
- 形二：把该行改成 `在途` 后带 `ledger:"#N"` 显式接手 ⇒ 报「another batch owns it」。
- 形三：该行仍在 `待讨论` 时带 `ledger:"#N"` ⇒ 建批成功，本批即由此建立。

### 根因（实读）

`thincoder-core/ledger-write-ops.mjs` 的 `baseOf(cwd, boundary)` 逐字：

`return resolveLedgerRoot(cwd, boundary)?.root ?? resolve(cwd ?? ".")`

实测四组（本会话实跑 `baseOf`）：

- `baseOf("D:\teamcode", "D:\teamcode")` = `D:\teamcode`
- `baseOf("D:\teamcode\thincoder", "D:\teamcode")` = `D:\teamcode\thincoder`
- `boundary` 传 `undefined` 抛 TypeError（必填）

即 `base` 只由 `cwd` / `boundary` 推导，与被操作档所在项目无关。

归因修正：本席原判「`base` 为工作区致认领失守」不成立。设计席实测 `openLedger(cwd, {create:true, boundary})` 吃同一对参数，`base` 真为工作区时它先抛「未找到项目根」，走不到认领探针，与观测到的同面报错不符。实际致障项以设计轮实测为准。

台账 `task_book` 一律是项目相对形，故 `resolveDeclaredRef(base, part).abs` 得 `D:\teamcode\docs\batches\x.md`，与建档 `targetAbs`（`D:\teamcode\thincoder\docs\batches\x.md`）不等。

两支判据都吃这个 `base`：

- 认领探针 `reservedClaimProbe` 的同址判恒为空 ⇒ 退回同面判 ⇒ 形一。
- `在途` 接手径的同址判恒不等 ⇒ `bindOwnedError` ⇒ 形二。
- 形三绕过这两支，故成功——这反过来印证根因就在 `base`。

非该处：`filePartOf` 先剥「（预定）」再切 `§`，标记不影响比对。

### 库内调研

`库内 = 已查：`

- 读 `thincoder-core/ledger-write-ops.mjs` 的 `ledgerBindBatch`、`baseOf`、`reservedClaimProbe`、`bindOwnedError`。
- 读 `thincoder-core/ledger-close-proof.mjs` 的 `isReservedPointer`、`filePartOf`。
- 读 `thincoder-core/declaration.mjs` 的 `resolveDeclaredRef`：先按 `base` 解析，再遍历 `declaredPublicRoots`。

### 库外调研

`库外 = B 类：外部断言 = 零`

- 改动面 = `thincoder-core/ledger-write-ops.mjs`
- 改动面 = `docs/core/design/LEDGER.md` §6.4 建档认领

### 边界

- 不改台账状态机与迁移表。
- 不改 `batch` 工具的对外参数。
- 不改同面判（§6.3）语义：本缺陷只涉及「基准根」，不涉及「同面拒」。
- `D:\teamcode` 之外的另一个项目 `thincoder.com` 不参与本批。

### 验收

- 工作区锚下建一条预留行，`batch create` 不给 `ledger` ⇒ 认领成功，行数不增。
- 同上，把行置 `在途` 后带 `ledger:"#N"` ⇒ 接手成功。
- 单根项目锚下，上述两形原行为不变。
- 反例：预留行指向另一路径 ⇒ 认领不到，仍走同面判拒。

### 真因补记（评审轮 1 与设计轮均未覆盖）

形一失败的真因既不是指针形式，也不是 `base`：

- 写门要求台账行处于 `在途` 才能写需求档；预留认领只对待认领的行生效。
- 本席为写需求档先把 #2571 推成 `在途`，自此该行不可认领，`batch create` 因此报同面拒。

两条路互斥：先挂指针在在途，认领失效；先认领，又没有档可写。当日以主 agent 手写六段骨架绕过。

设计轮须在 §2 回答两点：

- 预留行被推成 `在途` 后不可认领，是预期行为还是缺陷。
- 若为预期行为，写明正确操作序；若为缺陷，给出处理并纳入验收。

### 评审轮 1 裁定与修复轮派单

本席逐条判定，不照抄评审意见：

- **🔴2 删除 ① 与 §2.1 那句理由**。全仓仅两个调用点（`batch-ledger-bind.mjs` 的 create 与 attach），两处都先算 `root` 再传 `cwd: root`，无第三调用方；补场景等于给不存在的调用方设防。
- **🔴1 集成增量落 `test/rtm/batch-ledger.md` 13-5**，改写为该用例断言本批新行为。
- **🟡3 ② 的解析基准取调用方传入的 `cwd`**（已是批档所属项目根），不另求 `targetAbs`。
- **🟡4 ② 不提升到需求层**。它是功能点 17「允许登记尚待创建批次档的预定指针」的输入校验，属该功能的正确实现。§2 须写明 ② 服务功能点 17。
- **历史行**：`thincoder/docs/batches/…` 工作区相对形已在台账内，② 为写入时校验，拦不住历史数据。§2 须写明处置：迁移或标注不可认领。

派单要求：

- 评审 `建议` 列由设计席执行，裁决权在本席；本席已逐条判定，无保留项。
- 按编号逐条改，回报格式 = 号 → 改了什么（档路径 + 逐字原文）。
- 本轮**不做**：不改需求档（主 agent 笔，已单独落）、不改代码、不动 #2571 的五份设计档、不扩 manifest schema。

| # | 条目 |
|---|---|
| 1 | 🔴1 集成增量落 13-5，写明改写后的断言 |
| 2 | 🔴2 删除 ① 与 §2.1 理由句；`.mjs` 只保留 ②③ |
| 3 | 🟡3 ② 解析基准 = 调用方传入的 `cwd` |
| 4 | 🟡4 §2 写明 ② 服务功能点 17，勿提需求层 |
| 5 | 🟡5 §2 补公共档调查行 |
| 6 | 🟡6 在途行带 `（预定）` 标记时 ③ 接手后标记残留，须定处置 |
| 7 | 🔵7 `LEDGER.md` §8 新条款粒度降至与邻行一致 |
| 8 | 🔵8 按 `CODE-TIER` 审一次函数级概念，补结论 |
| 9 | 本席项 · 历史行不可认领的处置写入 §2 |
| 10 | 本席项 · 真因（在途 vs 可认领）由 §2 回答 |

### 评审轮 1 裁定（3 条，全部采纳）

| # | Action | Detail |
|---|---|---|
| 1 | Fixed | 成立。② 用 `isExcludedRelPath` 面⑥ 的任意深度段匹配，而 `thincoder/docs/batches/x.md` 的段序列在深度 1 命中 `[docs, batches]`，故此形反而通过；另两支也拦不住（`declaredPublicRoots` basename 不符、建批时档未在盘）。修法见下「判据指定」 |
| 2 | Fixed | 成立。§2.1 称「① 删除」，但 `ledgerBindBatch` 段落仍留「先对 `targetAbs` 求根，命不中才退回」旧措辞，须删净 |
| 3 | Fixed | 成立。§6.4 新增段落须写明它依赖哪个 manifest 字段 |

### 判据指定（本席裁定，设计席照此落）

② 的判据改为 `docRootPaths(docRoot.batches, root)` 的**前缀包含**判定，即 `isBatchFace` 已在用的那套。

- 不得改用 `isExcludedRelPath` 面⑥ 的任意深度段匹配。
- 理由：两者语义不同。面⑥ 回答「哪份文档是过程档」，用任意深度；批档面回答「文档是否在批档根之下」，用前缀包含。混用会让排除面把陈旧形指针当成合法批档。
- 换判据不新增枚举，权威源仍只有一处。

### 派单要求

- 评审 `建议` 列由设计席执行，裁决权在本席；本席已逐条判定，无保留项。
- 按编号逐条改，回报格式 = 号 → 改了什么（档路径 + 逐字原文）。
- 本轮**不做**：不改需求档、不改代码、不动 #2571 的四份设计档、不动 `test/rtm/batch-ledger.md`（归实施轮）。

### 判据指定的实证（本席实读）

- `thincoder-core/doc-check/existence.mjs` 导出 `isBatchFace(abs, root)`，函数体逐字：`const key = pathKey(resolve(abs))` → `return batchDirs(resolve(root)).some((dir) => { const d = pathKey(dir); return key === d || key.startsWith(\`${d}/\`) })`——即**前缀包含**，非任意深度段匹配。
- `batchDirs(root)`（同档）是批档根的单一来源：声明了 `docRoot.batches` 用它；显式 `null` ⇒ 空集；缺键/读不到/空数组 ⇒ 回落 `docs/batches`。
- `docRootPaths(value, cwd)`（`thincoder-core/manifest.mjs`）把声明值解析成绝对路径数组；`null` ⇒ `[]`（合法零根，非错）。

② 一律走 `isBatchFace(abs, root)`，不另写段匹配，也不新增枚举。

## §2 批次任务与设计（eng-designer）
**状态行**：设计完成

### 本批条目（覆盖）

台账 #2572 · `batch create` 认领预留台账行失败。覆盖两条可复现的代码因，见「机制设计」。

### 设计档落点

- `docs/core/design/LEDGER.md` §6.4 预定指针 —— 解析基准、批次根约束、认领与接手的判据、在途行的标记收编。
- `docs/core/design/LEDGER.md` §8 验收 —— 对应一条。

### 机制设计

两处都围绕同一个问题：指针与批档凭什么认作同一笔。

② **预定指针必须落在本项目的批次根之下**（§6.4）。`assertReservedPointer` 在「项目相对 / 不在盘」两支之外补一支：文件部分以调用方传入的 `cwd` 所属项目根为解析基准，解析结果须落在本项目的批档根之内——判据 = `docRootPaths(docRoot.batches, root)` 的前缀包含（恰等 ∨ 后随 `/`），即 `isBatchFace` 已在用的那套谓词；判据单源 = `manifest.mjs` 的 `docRootPaths` 与 `doc-check/existence.mjs` 的 `batchDirs`，本批不另造根枚举，也不改用面⑥ 的任意深度段匹配。落在之外的指针写入即拒，拒文点名该指针与合法形。② 服务 `docs/core/requirements/ENGINEERING-MODE-V2-SPEC-LEDGER.md` 功能点 17「允许登记尚待创建批次档的预定指针；同一路径只能有一个预定行」——它是该功能的输入校验，不另立需求条目。

③ **认领与接手不要求在盘**（§6.4）。在途接手支现判 `!hit.ok || 路径不等`；`hit.ok` 要求档已存在，而建档是「先判后写指针、再落档」，故 `create` 里一条正确指针的行永远接不了手。改为只比解析结果。

③ 的配套：在途行被接手时若指针仍带预定标记，同笔改写成普通形式。这一笔是接手支唯一的台账写——现行代码注释「接管（不动状态、零台账写）」的前提随之改变，实施时须同笔落这次 UPDATE。接手意味着档已由本批建立，标记的「档未建」语义当场失效；带标记的行还会被一致性检查当作预定行整条豁免，留着的指针从此不再受检。

### 复现（本席实跑，均为修前读数）

- 形一：预留行 `task_book = thincoder/docs/batches/x.md（预定）`，工作区锚下 `batch create` 不给 `ledger` ⇒ `batch: 2 unsettled row(s) already exist on this face` —— 与 §1 形一逐字同形。
- 形二：同一行置 `在途` 后带 `ledger:"#N"` ⇒ `batch: ledger entry #1 is 在途 and its task_book points at docs/batches/x.md（预定） — another batch owns it`。
- 对照：同一夹具改指针为 `docs/batches/x.md（预定）` ⇒ 认领成功（`claimed:true`），行数不增。
- 形二的第二个因：指针完全正确、行在途时，档不在盘 ⇒ 同一句「another batch owns it」；档在盘 ⇒ 接手成功。故 ③ 是独立的第二条缺陷。
- 修后读法：形一那行指针写不进去（② 在写入时拒），从「认领不到」变成「当场拒」。

### 真因：在途行 vs 可认领行（回答 §1 补记）

在途行不可被认领是预期行为，不是缺陷：认领面向未开工行（`待讨论` / `待设计`），在途行的归属由 `ledger:"#N"` 接手径处理。两条径各管一类行，合成一条会让本批已开工的行被另一本批夺走。

§1 记的「两条路互斥」在 ③ 修好后不成立。正确操作序 = 预留行留在 `待讨论`，用 `batch create`（不带 `ledger`）认领：同一次调用里认领该行、落档、把行迁到 `在途` 并写规范指针，所以不存在「先推 `在途` 才好写档」的需要。若行已被先推成 `在途`（§1 当日即此形），走 `ledger:"#N"` 接手——③ 之后不再要求档在盘。

### 历史行处置（回答 §1 派单第 9 项）

`thincoder/docs/batches/…` 这类工作区相对形指针若已在台账里，② 拦不住——它是写入时校验。处置 = 标注不可认领、不批量迁移（`LEDGER.md` §9「不为历史批档执行全库自动修复」）：认领探针按项目根相对形解析目标路径，这类行恒不命中；需要用到该行时由主 agent 单笔 `ledger update` 改成项目相对形再开批。本席实读台账：`在途` 两行（#2571 · #2572）与 `待核销` 零行都是项目相对形，`待讨论` 首页十行无带标记的预定行，故当前未决面没有这类残行。

### 受影响文件（机读清单）

```text
| 档 | 分拆方案 |
|---|---|
| thincoder-core/ledger-write-ops.mjs | — |
| docs/batches/2026-11-19-batch-ledger-base.test.mjs | — |
```

代码档位（`CODE-TIER`）：`ledger-write-ops.mjs` 修改前在设计时线以内 ⇒ 不进入拆分讨论。

函数级按 `CODE-TIER` §3 逐个看本批碰到的三处：`assertReservedPointer` 与 `reservedClaimProbe` 在「正常」档，只加一支判定；`ledgerBindBatch` 落「审视是否应拆出独立概念」这一档，审视结论 = 不拆——它的体是「认领／新建／接手三分支 → 落档 → 行写入」一条不可切的单事务序列，值得独立的四件已经在外（行写入、认领探针、同面取集、同面拒文），本批只在在途支加一笔指针改写。无函数触碰「≥100」档。

### 集成增量（`test/rtm/batch-ledger.md` §「CLI 13. 建批档就有台账」）

改写 13-5 一格；用例增删 = 零（不新增、不删除）。改写后该行的「怎么做」与「怎么算通过」逐字如下：

> 怎么做：先用 `ledger add` 登记带值尾标记 `（预定）` 的意图行（所指档未建），再 `batch create` 建该档；另跑「同值去标记」「标记指在盘档」「指针写成带仓库目录段的工作区相对形」「同一行置 `在途` 而档不在盘后带 `ledger:"#N"` 接手」「两条预定行指同一档」五支。

> 怎么算通过：登记通过、`taskBookOnDisk = false`；去标记 ⇒ 拒（既有串逐字）；标记指在盘档 ⇒ 拒、点名「标记多余」；指针写成带仓库目录段的工作区相对形 ⇒ 拒、拒文含该指针字面（②）；建档 ⇒ **认领同一行**（不开新行）、指针变规范形、行 `在途`、档头写认领到的号；在途行接手 ⇒ 成功、不抛「another batch owns it」，指针带标记时同笔变普通形（③）；两条指同一档 ⇒ `create` 拒并逐行点名、批档零落盘。

证据档不变 = `test/integration/batch-ledger-bind.test.mjs`。

### 验收对照

| §1 验收 | 本批判据 | 读者 |
|---|---|---|
| 工作区锚下认领成功、行数不增 | 夹具内建工作区 + 子项目，预留行写项目相对形；`batch create` 不给 `ledger` 走 `ledgerBindBatch` ⇒ `claimed:true`，`items` 行数不变 | 评审子代理读 §2 与本批单测 |
| 在途行带 `ledger:"#N"` 接手成功 | 同一行置 `在途`、档不在盘 ⇒ 不抛「another batch owns it」；指针带标记时接手后变普通形 | 同上 |
| 单根项目锚原行为不变 | 同一夹具把界换成子项目根，前两形读数逐字不变 | 同上 |
| 反例：指针指另一路径认领不到 | 预留行指向 `docs/batches/other.md` ⇒ 不认领，退回同面判 | 同上 |
| （新增）死指针写入即拒 | 预留行写带仓库目录段的工作区相对形 ⇒ `ledger add/update` 拒，拒文含该指针字面 | 同上 |

变更面单测 = `docs/batches/2026-11-19-batch-ledger-base.test.mjs`，实施轮以 `node --test` 跑该档；收口删档留一行读数。

### 关键决策

- **只比解析结果，不比在盘**：否决「提前写空档再判」——那会把落档挪到写门之前，与「落档先于指针写入」的单事务形态相撞。
- **批次根约束做在写入时**：否决「认领时给出诊断拒文」——§1 边界明写不改 §6.3 同面判语义，诊断必须落在 §6.4 的写门上。
- **接手同笔收编标记**：否决「接手后留标记、靠读数面剥标记兜底」——`ledger-consistency.mjs` 对带标记的行整条豁免，留着标记等于让该指针从此不再受检。
- **历史残行只标注不迁移**：否决「本批写一次全库改写」——`LEDGER.md` §9 边界明写不为历史批档执行全库自动修复，改写属维护动作。

### 调研证据

- 已读 `thincoder-core/ledger-write-ops.mjs` 的 `baseOf` / `assertReservedPointer` / `assertTaskBookGate` / `ledgerBindBatch`（含在途接手支）/ `reservedClaimProbe` / `resolveBatchRows`。
- 已读 `thincoder-core/declaration.mjs` 的 `batchSegments` 与 `isExcludedRelPath` 面⑥（任意深度段匹配——② 不采用它）、`resolveDeclaredRef`；已读 `thincoder-core/doc-check/existence.mjs` 的 `batchDirs` 与 `isBatchFace`、`thincoder-core/manifest.mjs` 的 `docRootPaths`——前缀包含即 ② 的判据单源。
- 已读 `thincoder-core/ledger-db.mjs` 的 `resolveLedgerRoot` 与 `openLedger`：无项目根时写面抛、读面回空 ⇒ ② 不设「无 manifest」兜底支。
- 已读 `thincoder-core/ledger-consistency.mjs` 的预定行豁免（`isReservedPointer(r.task_book)` ⇒ 整条不判）——③ 配套的理由从这里来。
- 已读 `thincoder-core/agent-tools/batch-ledger-bind.mjs` 的 `createBatchRecord`：入参 `cwd: root`（批档所属项目根）、`boundary: anchor`（会话锚）。
- 公共档（`PROJECT-MANIFEST.json` 的 `index.publicRepos` = `../.thincoder`、`../thincoder.com`）：两仓均实查，关键词 `预定|认领|task_book` 与 `预定|认领预留|reservedClaimProbe` 零命中——台账指针与预留认领机制只在本仓，无跨仓同步面。
- 台账实读：`在途` 两行、`待核销` 零行、`待讨论` 首页十行均无工作区相对形指针（见「历史行处置」）。
- 相关 = 本批两处判据与一致性豁免；不相关 = 台账状态机与迁移表，未动。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-19

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | §2 has no integration section; `test/rtm/batch-ledger.md` §「CLI 13. 建批档就有台账」row `13-5` — "建档 ⇒ **认领同一行**（不开新行）" |
    | 2 | 🔴 | New | §2 机制设计 ① — "命不中再退回 `baseOf(cwd, boundary)`"; `batch-ledger-bind.mjs` — "cwd: root,"; §2 复现 — "正确形指针下认领命中" |
    | 3 | 🟡 | New | `LEDGER.md` §6.4 — "解析后落在本项目的批次根之下"; `ledger-write-ops.mjs` `assertReservedPointer(cwd, value, boundary)` |
    | 4 | 🟡 | New | `ENGINEERING-MODE-V2-SPEC-LEDGER.md` 功能点 17 — "允许登记尚待创建批次档的预定指针"; §2 验收对照 — "（新增）死指针写入即拒" |
    | 5 | 🟡 | New | §2 调研证据 — "已读 `thincoder-core/ledger-write-ops.mjs` 的 `baseOf`" |
    | 6 | 🟡 | New | `ledger-write-ops.mjs` — "if (!wroteTaskBook && !wroteBatchTrigger) return"; "接管（不动状态、零台账写）" |
    | 7 | 🔵 | New | `LEDGER.md` §8 — "落在批次根之外的预定指针写入即拒" |
    | 8 | 🔵 | New | §2 — "`ledger-write-ops.mjs` 不越设计时线，不分拆"; CODE-TIER §3 — "50–100" |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 2 · 🟡 4 · 🔵 2 · 未标 0


### 轮次 2（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-19

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | — | 🔴 | Fixed | Prior #2 — ① and the §2.1 base sentence are gone: §2 机制设计 now opens "② **预定指针必须落在本项目的批次根之下**" |
    | — | 🔴 | Fixed | Prior #1 — §2 now carries "### 集成增量（`test/rtm/batch-ledger.md` §「CLI 13. 建批档就有台账」）" with "改写 13-5 一格；用例增删 = 零" |
    | — | 🟡 | Fixed | Prior #3 — §6.4 "文件部分以调用方传入的 `cwd` 所属项目根为解析基准" |
    | — | 🟡 | Fixed | Prior #4 — §2 "② 服务需求功能点 17" |
    | — | 🟡 | Fixed | Prior #5 — §2 调研证据 "公共档（`PROJECT-MANIFEST.json` 的 `index.publicRepos` = `../.thincoder`、`../.thincoder.com`）" |
    | — | 🟡 | Fixed | Prior #6 — §6.4 "在途行被接手时，若其指针仍带预定标记，同笔改写成普通形式" |
    | — | 🔵 | Fixed | Prior #7 — §8 now "指针新写、旧指针和预定指针（批次根约束、认领与接手）" |
    | — | 🔵 | Fixed | Prior #8 — §2 "函数级按 `CODE-TIER` §3 逐个看本批碰到的三处" |
    | 1 | 🔴 | New | `LEDGER.md` §6.4 "解析结果须命中本项目的批次段序列（约定段 ∪ manifest `docRoot.batches` 声明值，段边界一致、路径任意深度）" vs same §6.4 "落在批次根之外的指针不是预定"; `declaration.mjs` 面⑥ "面⑥ 段序列（约定段 ∪ 声明值——任意深度连续命中）" |
    | 2 | 🔵 | New | §2 集成增量 — "改写 13-5 一格；用例增删 = 零" (no requirement named) |
    | 3 | 🔵 | New | §2 — "接管（不动状态、零台账写）" in `ledger-write-ops.mjs` 在途接手支 vs §2 "同笔改写成普通形式" |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 3 · 🟡 4 · 🔵 4 · 未标 0


### 轮次 3（评审子代理）

**结算**：已签发（pass）· 2026-11-19

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | — | 🔴 | Fixed | Prior round item 1 — §6.4 now "解析结果须落在本项目的批档根之内：判据 = `docRootPaths(docRoot.batches, root)` 的前缀包含" (any-depth segment matching removed) |
    | 1 | 🟡 | New | §6.4 "与 `isBatchFace` 同一谓词" vs `existence.mjs` `batchDirs` "其余（缺键 ∥ 读不到 ∥ 空数组）按本仓约定 `docs/batches`" |
    | 2 | 🔵 | Unfixed | §2 集成增量 "改写 13-5 一格；用例增删 = 零（不新增、不删除）。" (no requirement named) |
    | 3 | 🔵 | New | `ledger-write-ops.mjs` "预定指针拒文（逐字 = `docs/core/design/LEDGER.md` §6.4 拒文表两分支）；" vs §6.4 "写入时即拒并点名该指针与合法形。" |
    | — | 🔵 | Fixed | Prior round item 3 — §2 "本批只在在途支加一笔指针改写" closes the post-change function-tier question |
    VERDICT: pass
    计数：🔴 1 · 🟡 1 · 🔵 3 · 未标 0

## §4 用户批准（主 agent）

**用户批准**

- 本批为技术债（#2572 batch create 认领预留行失败），在用户「那边干完了，你这边可以开工了」的开工授权下推进，并在 AUTO 模式下连续执行。
- 批准依据：两轮设计评审均判 `VERDICT: pass`（`advisor #9` 后经第三修复轮，`advisor #12` 通过并签发 `designToken`）；父侧复跑批测 6/6、集成 CLI 13 六格 6/6。
- 用户原话：「那边干完了，你这边可以开工了」。

## §5 实施记录（eng-coder）
**状态行**：实施完成



### 实施（eng-coder · 2026-11-19）

**范围**：§2「机制设计」② 与 ③ 两条代码因，加 §2「集成增量」要求的 13-5 改写与「验收对照」五行。

#### 改动（逐档）

- `thincoder-core/ledger-write-ops.mjs`
  - ② `assertReservedPointer` 补第三支：`const hit = resolveDeclaredRef(base, part)` → `if (!isBatchFace(hit.abs, base)) throw new Error(reservedOutsideBatchRootError(value, base))`。解析基准 = `base`（`baseOf(cwd, boundary)`，与认领探针同一枚根），判据 = `isBatchFace` 的前缀包含（根集单源 `batchDirs` ⇒ `docRootPaths`），未另造根枚举、未用面⑥ 的任意深度段匹配。拒文逐字：`task_book：预定指针须落在本项目的批档根之下（合法形 = docs/batches/<档名>.md（预定））：<原值>`；`docRoot.batches` 显式 `null` ⇒ 根集空，同一句把「本项目没有批档面」说清。
  - ③ 在途接手支：`if (!hit.ok || pathKey(hit.abs) !== pathKey(targetAbs))` → `const abs = part === "" ? "" : resolveDeclaredRef(base, part).abs` + `if (pathKey(abs) !== pathKey(targetAbs))`——只比解析结果，不再要求在盘。
  - ③ 配套：接手时 `const normalized = isReservedPointer(row.task_book)`，为真则同笔 `applyRowUpdateTx(db, cwd, row, { task_book: plainPointerOf(row.task_book) }, …)`（只剥值尾标记，`§` 段号原样保留）。写序 = `writeRecord(id)` 先、收编 UPDATE 后，故这一笔过得了自己的写门。返回形新增 `normalized:boolean`，其余两支恒 `false`。
  - 注释与 JSDoc 同笔对齐：臂② 由「两支」改「三支」、`ledgerBindBatch` 头部步序与 `@returns` 补 `normalized`。
- `thincoder-core/agent-tools/batch-ledger-bind.mjs`（**§2 机读清单外**，理由见下「披露」）：`create` 与 `attach` 的回执在 `normalized` 为真时不再称「zero ledger write / nothing changed」，改按实报那次指针改写；同档 docstring 两句同步。
- `test/integration/batch-ledger-bind.test.mjs`：13-5 由三支扩到六支（新增「带仓库目录段的工作区相对形 ⇒ 拒」与「在途行、档不在盘 ⇒ 带号接手 + 标记同笔变普通形」），另把第 ② 支的「既有串逐字」由前缀正则收紧成整串等值；用例增删 = 零。
- `test/rtm/batch-ledger.md`：13-5 的「怎么做」「怎么算通过」按 §2 引文逐字落。
- `docs/batches/2026-11-19-batch-ledger-base.test.mjs`（变更面单测，收口删档）：六条 —— 认领成功行数不增／在途行档不在盘接手成功且标记收编／接手拒面（指针解析到另一档仍拒）／单根项目锚两形读数不变／反例不认领退回同面判／死指针写入即拒。

#### 读数（均为本席实跑）

- `node --test docs/batches/2026-11-19-batch-ledger-base.test.mjs` → `pass 6 · fail 0`。
- `node --test test/integration/batch-ledger-bind.test.mjs` → `pass 6 · fail 0`（13-1 … 13-6）。
- 相关回归面（改动前后各跑一遍全绿）：`batch-gates-ledger`（6）、`batch-gates-reanchor`（8）、`batch-anchor-create`（2）、`ledger-close-proof`（2）、`ledger-query-paging`（1）、`batch-status-auto-set`（3）、`batch-live-batch-lock`（18）、`batch-close-gate`（17）。
- **判红侧读数**（把 ② ③ 两支临时退回改前形态再跑同一单测）：`pass 2 · fail 3` —— 接手／单根项目锚／死指针三条照预期红，接手那条的拒文正是「another batch owns it」；恢复后 6/6 绿。故这三条不是空转。
- **负例判红侧**：把接手支的解析同址比较临时短路，`接手拒面` 那条红（`Missing expected rejection` 之外的拒文不符）；恢复后绿。
- `doc_check(mode:"gate", docs:["test/rtm/batch-ledger.md"])` → `DOC-CHECK GATE: PASS`。

#### 披露（决策与偏离）

| # | 事项 | 处置与理由 |
|---|---|---|
| 1 | `thincoder-core/agent-tools/batch-ledger-bind.mjs` 不在此 spawn 的声明文件表、也不在 §2「受影响文件（机读清单）」 | **改了并申报**。③ 的收编写让「在途接手 = 零台账写」不再恒真，该档回执若照旧会对一次真实台账写报「zero ledger write」，是已知为假的回执。改的是两处回执串与两句 docstring，不动判据与写序 |
| 2 | §2 机读清单只列 `ledger-write-ops.mjs` + 单测档，实际交付面五档 | §2 的笔不在本席；清单缺口记在此处，收口可据此判。另两档（集成证据档、RTM）在 §2「集成增量」段被点名，非新增面 |
| 3 | ② 的解析基准取 `baseOf(cwd, boundary)` 而非另算 `resolveProjectRoot(cwd)` | 两者在本批所有可达写路上同值：`ledgerBindBatch` 由 `createBatchRecord` 传 `cwd: root`；`ledger add/update` 一旦无根就由 `openLedger(create:true)` 先抛，走不到写门。取 `base` 还让写门与认领探针共用一枚根，避免「过得了门、认不到领」 |
| 4 | 新增返回值 `normalized` | ③ 的收编写必须能在回执上说清，否则调用面只能猜。字段只增不改，两支默认 `false` |
| 5 | RTM 13-5 与 §2 引文逐字相同，其中「点名「标记多余」」与实现拒文（「去掉「（预定）」标记即可」）不是同一串 | 受「按 §2 引文逐字落」约束，本席不擅改判据文字；已列入债候选交父代理路由 |
| 6 | 未做的事（照 §1 边界） | 不改台账状态机与迁移表、不改 `batch` 对外参数、不改 §6.3 同面判语义、不动 `thincoder.com`、不为历史残行执行全库改写 |

#### 债候选（本席无台账写权，交父代理归置）

- `reservedAmbiguousError` 的出路句「drop the 「（预定）」 marker」在「两条预定行指同一未建档路径」时是死路（去标记后是普通指针 ⇒ 写门以「task_book 指向的档不存在」拒）。文本早于本批，仍在现役拒文里。
- 认领探针到事务之间的复核只覆盖「那一条行没被改指」，不覆盖唯一性；多进程下第二条同址预定行可在窗口内插入而认领照常（§6.4 要求「多个预定行指向同一路径时拒绝」）。
- 13-5 与 §2 的「标记多余」措辞与实串不一致（见披露 5）。

#### 审计与评审

- 内部差异审计（explore，只读）：`DIVERGENCE: 6 item(s)`；采纳 5 条（含 2 条出清单/记录缺口申报、3 处注释与回执过时），1 条（§2 清单缺 `batch-ledger-bind.mjs`）由本席申报、§2 的笔不改。
- 内部代码评审（advisor `type:"code"`）：`VERDICT: pass`（🔴 0 · 🟡 3 · 🔵 4）；🟡 三条均为可选/协调项，无 must-fix。采纳 3 条：补「接手拒面」负例、改正 13-5 ⑦ 那条与代码不符的注释、落本段实施记录；另 2 条（`reservedAmbiguousError` 出路句、唯一性复核）与 1 条措辞项按「§2 外的面」入上「债候选」。
- 修正轮：3 轮（审计后 1 轮、评审后 1 轮、负例判红验证 1 轮）。
- 终态：`clean`——全部采纳项已落，两套测试 6/6 + 6/6 绿，gate PASS。

**落地核对：无**

## §6 验证与收口（父代理）

**验证与收口**

- 父侧复跑读数（2026-11-19 23:52，命令 `node --test <file>`，工作目录 = 项目根）：批测 `docs/batches/2026-11-19-batch-ledger-base.test.mjs` 6/6 通过；集成 `test/integration/batch-ledger-bind.test.mjs` 六格 CLI 13-1…13-6 全过。
- 判红侧为实施席读数，父侧未重演：回退 ② 后 3 条转红、2 条转绿。
- 落地核对：三条修法均落 `thincoder-core/ledger-write-ops.mjs`。② 走 `isBatchFace` 前缀包含，根集单源 `batchDirs`→`docRootPaths`；③ 在途接手只比解析结果并同笔收编 `（预定）` 标记。设计档 `docs/core/design/LEDGER.md` 的对应句无需改，无「设计被代码推翻」项。
- 越界披露：`thincoder-core/agent-tools/batch-ledger-bind.mjs` 回执措辞不在 §2 机读清单。理由成立——③ 使「在途接手 = 零台账写」不再恒真，回执照旧写零写即谎报。判为正当追加，记越界不记违规。
- 本批新债 1 条 + #2578。
- D7 清点：角色表与状态行一致；§2 引用与设计节一致；§5 与 §2 无冲突；前批 #2570 已收口无跨批挂账；延后批复核 = none；用户档面比对 = none。
- doc-check gate：见收口笔。
