# 2026-11-28 · commit-type-closed-set
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-28 · 来源 = 用户 2026-11-28 12:59「收敛吧，那个其实是cursor写的，不是我」；回应我报出的「AGENTS.md 枚举比实践窄」（近 40 条提交实测 feat 20 / fix 4 / prompt 3 / chore 2 / docs 2 / perf 1 / 无前缀 1）。
> 台账 = #44（— · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-28
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 4940bcb3be5addae3c712c936a7b65d920b91e11
<§1 模板占位：本批条目 / 关键判据 / 授权口径>
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

## 目的与代价链

`AGENTS.md` 第 36 行原写「**Commit messages**: `type: summary` (feat/fix/release/docs), single English line」—— 括号里那四个读起来像**举例**，不是闭集。实测近 40 条提交：`feat` 20、`fix` 4、`prompt` 3、`chore` 2、`docs` 2、`perf` 1、无前缀 1。

用户 2026-11-28 裁定：**收敛**（並说明 `prompt` / `chore` / `perf` 那些是 Cursor 写的、不是他）。不做的代价：名单持续窄于实践，下一个人依旧无法从档上判断哪些类型能用。

## 本批条目

只改 `AGENTS.md` 第 36 行一处：把四个类型从「举例」改成**闭集**，并给出三条归并规则，使集外类型有确定去处：

- `feat` —— 新增或改变能力（含提示词改动带来的行为变化）；
- `fix` —— 修正现状：bug、清理、性能、口径偏差；
- `docs` —— 只动文档；
- `release` —— 版本号、changelog、打包与发布标签；
- 集外类型（`chore` / `prompt` / `perf` 等）不用，按上述规则归并。

归并规则由我按四类语义自定并写入档，理由：不写归并规则的话「收敛」只是禁令，下一个人还得靠猜。这是本批唯一的判断点，已在 §5 记明。

## 验收对照

| 判据 | 命令 | 期望 |
|---|---|---|
| 新行明确闭集 | 读第 36 行 | 含 `closed set` 与四条定义 |
| 集外类型有去处 | 同上 | 点名 `chore` / `prompt` / `perf` 的归并 |
| 文档检查 | `doc_check` 对本档 | PASS |
| 不重写历史 | `git log` 不变 | 旧提交不改

## 受影响文件（机读清单）

| 档 | 分拆方案 |
|---|---|
| AGENTS.md | — |
| thincoder-cli/AGENTS.md | — |
| thincoder-desktop/AGENTS.md | — |

## 排除面

- **不重写历史提交**：`chore:` 那类旧提交保留（改写历史是不可逆动作，且不在「收敛」的含义里）。
- 不动 `METHODOLOGY.md` / `DOC-DISCIPLINE.md`：实测无提交类型条文。**收正**：原写「单源就在 `AGENTS.md`」不成立 —— `thincoder-cli/AGENTS.md` 与 `thincoder-desktop/AGENTS.md` 各有一份旧形态复述，第 1 轮评审点出后已一并改成指向根档。
- 不改仓库钩子 / CI：本仓无提交信息校验器（未发现），本批不新增。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

### 第 1 轮

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | New | `thincoder-cli/AGENTS.md` §Key Conventions 的「Commit messages」行仍为 `- **Commit messages**: `type: summary` (feat / fix / release / docs), single English line.`；`thincoder-desktop/AGENTS.md` §Key Conventions 的同一行 `(feat/fix/release/docs)` 同形；根 `AGENTS.md` 已改为 `type` is a closed set of four |
| 2 | 🟡 | New | 根 `AGENTS.md` `- `fix` — correcting existing state: bugs, cleanup, performance, wording drift` ∥ `- `docs` — documentation only` ∥ `- `release` — version bump, changelog, packaging, release tags`：「wording drift」「changelog」与「documentation only」无优先级句 |
| 3 | 🟡 | New | 根 `AGENTS.md` `  - Out-of-set types (`chore`, `prompt`, `perf`, …) are folded into the four by the rules above.`：`chore` 在四条定义里没有唯一落点（`fix` 的 cleanup ∥ `release` 的 release 杂务） |

计数：1 🔴 / 2 🟡 / 0 🔵

VERDICT: changes-required

### 轮次 2（评审子代理）

| # | Orig# | Severity | Status | Evidence |
|---|---|---|---|---|
| 1 | 1 | 🔴→ | Fixed | 三档现已单源：`thincoder-cli/AGENTS.md` §Key Conventions「Commit messages」条现为 "the type set and its folding rules live in the root `../AGENTS.md` → `Commit messages` (single source — do not restate it here)"，`thincoder-desktop/AGENTS.md` §Key Conventions 同一句；闭集声明 + 四条定义 + 归并句只存在于根 `AGENTS.md` §Coding Conventions「Commit messages」条（"`type` is a closed set of four — no other type is used"）。旧括号举例形态 `(feat / fix / release / docs)` / `(feat/fix/release/docs)` 本轮实测已不存在。批档 §2「排除面」的收正也已落档（"原写「单源就在 `AGENTS.md`」不成立 … 已一并改成指向根档"）。 |
| 2 | 2 | 🟡 | Fixed | 根 `AGENTS.md` §Coding Conventions「Commit messages」条 `docs` 行现含优先级： "`docs` — documentation only; wins whenever nothing but documents change (wording-drift fixes and `CHANGELOG.md` prose included — no `fix` / `release` for those)"。 |
| 3 | 3 | 🟡 | Fixed | 同一 bullet 的归并句现给 `chore` 唯一落点： "`chore` → `release` when it produces version, changelog or packaging artifacts, else `fix`"。 |
| N | (new) | 🔵 | New | 根 `AGENTS.md` §Coding Conventions 同一 bullet 内两条新规则在 CHANGELOG 这一点上相交：归并句 "`chore` → `release` when it produces version, changelog or packaging artifacts, else `fix`" ∥ `docs` 行的 "`CHANGELOG.md` prose included — no `fix` / `release` for those"。只改 `CHANGELOG.md` 文字的 `chore` 同时被判为 `release` 与 `docs`。不改判词：可选行，只需把归并句的 changelog 一支收窄为「发布流程产生的 changelog」或将 `chore` 一支改与 `docs` 优先级衔接。 |

计数：本轮核 3 条上一轮条目（Fixed 3 / Accepted 0 / Unfixed 0），新增 New 1（🔵 1）。无未解决 🔴，无新 🔴。

VERDICT: pass

## §4 用户批准（主 agent）

[用户 2026-11-28 12:59] 「收敛吧，那个其实是 cursor 写的，不是我」。

确认含义：保持四个类型不变，**不补名单**（我上一轮推荐的「补名单」被否），改用「收窄实践 + 写死闭集」。用户另外交代了集外类型的来源是 Cursor 自动生成，不是人为选择。

## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



## 实施记录

只改 `AGENTS.md` 一处（第 36 行那条 bullet）：

改前：`- **Commit messages**: \u0060type: summary\u0060 (feat/fix/release/docs), single English line`

改后：同一条 bullet 改为闭集声明，下挂五条子项 —— 四个类型各一句定义（`feat` 含提示词改动带来的行为变化；`fix` 含清理与性能；`docs` 只动文档；`release` 含版本号 / changelog / 打包 / 发布标签），末一条写明集外类型按上述规则归并。

归并规则是本批唯一的判断点，依据：四类语义本身。`prompt` 按「是否改变能力」分入 `feat` 或 `fix`；`perf` 归 `fix`（不改能力的开销修正）；`chore` 归 `fix`（清理现状）或 `release`（发布杂务）。未在档里逐条举例，以免把旧习惯固化成新清单。

未动：任何历史提交（不改写）、`METHODOLOGY.md` / `DOC-DISCIPLINE.md`（实测无提交类型条文）、CI 与钩子（仓内无提交信息校验器）。

## 第 1 轮评审后的修正

第 1 轮 `changes-required`（1🔴 + 2🟡）。

**#1 − 同机制三处并存**：我原以为单源只在根档，实测 `thincoder-cli/AGENTS.md:31` 与 `thincoder-desktop/AGENTS.md:27` 各有一份旧的括号举例形态（与根档同一个仓库，无独立 `.git`）。两处已改为指向单源的短句（「the type set and its folding rules live in the root `../AGENTS.md`」），不再复述名单。

**#2 − 类型定义双向重叠**：`docs` 与 `fix`（wording drift）、`docs` 与 `release`（changelog）两处重叠。补优先规则：只动文档就用 `docs`，含措辞漂移修正与 `CHANGELOG.md` 文字；`fix` / `release` 只用于同时动代码、版本或标签的场合。

**#3 − `chore` 无唯一落点**：归并句改为逐个点名 —— `perf` → `fix`；`prompt` 改能力则 `feat`、否则 `fix`；`chore` 产生版本号 / changelog / 打包产物则 `release`，否则 `fix`。

实际改动面：`AGENTS.md`、`thincoder-cli/AGENTS.md`、`thincoder-desktop/AGENTS.md` 三档（§2 机读清单同步补后两档）。

## §6 验证与收口（父代理）

## 验证读数

| 判据 | 读数 |
|---|---|
| 闭集声明存在 | 第 36 行含 `closed set of four` |
| 四条定义齐备 | `feat` / `fix` / `docs` / `release` 各一行 |
| 集外类型有去处 | 末条点名 `chore` / `prompt` / `perf` 并指向归并规则 |
| 文档检查 | `DOC-CHECK GATE: PASS` |
| 历史未改 | 未执行任何改写历史的命令 |

> not integration-test verified —— 纯文档改动，无测试面。

## 测试项

无代码、无单元测试文件；未新增或修改集成用例。

## 评审处置

（待填）

## 第 1 轮评审处置

| # | 级别 | 状态 | 证据 |
|---|---|---|---|
| 1 | 🔴 | 已修 | 三档同名 bullet 已统一：根档闭集，两个副档改为指向根档单源 |
| 2 | 🟡 | 已修 | 根档 `docs` 行加优先规则 |
| 3 | 🟡 | 已修 | 根档归并句逐个点名 `perf` / `prompt` / `chore` 的确定落点 |

修正后读数：旧括号形态扫描（排除 `.thincoder` 临时快照与批档）**ZERO**；三档 `doc_check` **PASS**。

## 第 2 轮评审处置

| # | 级别 | 状态 | 证据 |
|---|---|---|---|
| 1 | 🔴 | 已确认修好 | 两个副档均改为指向根档单源，旧括号形态全仓扫描 `ZERO` |
| 2 | 🟡 | 已确认修好 | 根档 `docs` 行含优先规则 |
| 3 | 🟡 | 已确认修好 | 根档归并句给 `chore` 唯一落点 |
| 4 | 🔵（新） | 报而不改 | `chore` 产生 changelog 与 `docs` 收 `CHANGELOG.md` 文字两读相邻。两者都不产生第五个类型，闭集目标不受影响，边界留给判断 |

末轮：`VERDICT: pass` · 🔴 0 · 🟡 0 · 🔵 1（已登记，不阻收口）。
