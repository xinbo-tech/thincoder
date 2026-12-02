# 2026-11-30 · test-suite-green
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-30 · 来源 = 用户 2026-11-30 指令「跑 npm test，直到 0 fail；每次失败修到绿为止。」。
> 台账 = #90（— · 归批）。前情 = goal mode 重构批（2026-11-30-goal-mode.md）已收口；本批由用户 /goal 指令触发。。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-30
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 7687b42d1706c47e9f2d56be6b3df705c5577fac
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

**来源**：用户 2026-11-30 以 `/goal` 设「跑 npm test，直到 0 fail；每次失败修到绿为止。」——goal mode 重构后的第一次真实试跑。

**基线读数**（`node test/run.mjs`，cwd = `D:\teamcode\thincoder`）：

- 第 1 次：303 tests / 298 pass / 5 fail
- 第 2 次：303 tests / 298 pass / 4 fail（`browser-shared-pool` 的 `CLI 34-3` 时红时绿）

**既有失败定性**：`git stash push` 收起本会话全部改动后，在 HEAD 上跑同样 4 条，同样红——`CLI 31-1`、`CLI 59-1`、`CLI 50-5`、`grep 面：(no matches)`。`git stash pop` 恢复。结论：4 条都是既有失败，与本会话的 goal mode 重构无关。

**三个根因**（每条都对照了设计档原文）：

1. **grep 参数面**：`thincoder-core/tools/search.mjs` 的 `grepTool.parameters.properties` 有 `limit` 与 `paths`，`docs/core/design/TOOLS.md` §7.1 也写了这两个参数（「`grep` 支持通过 `paths` 数组……并支持通过 `limit` 显式收窄命中上限」），但 `test/integration/grep-process-doc-mark.test.mjs` 的期望键集停在 8 个。测试过时。
2. **task sweep 期望**：`docs/core/design/AGENT-LOOP.md` §7.4「收尾自检（`buildTaskSweepReminder`）」写明「清单有未闭项且本链未提醒过，就注入一条提醒并多给一轮（`continue`）」——含 `pending`。`test/integration/pending-task-no-pushback.test.mjs` 期望 2 次调用，是 D-AL30 收窄前的旧验收。测试过时。
3. **CJK 保留面登记**：`test/integration/tool-description-tiers.test.mjs` 的 `CJK_PRESERVED` 登记了 `全仓` 与 `范围 K 档`，两者都不在 `docs/core/design/TOOLS.md` §1.3 的保留面表里，也不在判域（工具母版 + schema 参数行）里出现。`全仓` 全仓只在 `doc-graph.mjs` 的注释里；`范围 K 档` 零命中（渲染面是 `范围 N 档`，且只在 `batch` 回执与展开面，不在参数行）。测试登记过时。

**裁定**：三条都是测试与实现/设计档脱节，改测试，不改实现。理由：实现与设计档一致，测试是旧口径的残留；改实现会把已经写进设计档的行为退回去。

## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

**改动面**（3 个测试文件，零实现改动）：

| 档 | 改动 |
|---|---|
| `test/integration/grep-process-doc-mark.test.mjs` | 参数面期望加 `limit` / `paths` |
| `test/integration/pending-task-no-pushback.test.mjs` | 期望 2 次 → 3 次；断言第 3 次请求体带 `[Task list sweep:`；测试名与注释跟设计档 §7.4 |
| `test/integration/tool-description-tiers.test.mjs` | `CJK_PRESERVED` 删 `全仓` / `范围 K 档` |

**验收**：`node test/run.mjs` 连续两次 303 / 303 pass / 0 fail。

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| `test/integration/grep-process-doc-mark.test.mjs` | 单点改期望键集 |
| `test/integration/pending-task-no-pushback.test.mjs` | 单点改期望次数与断言 |
| `test/integration/tool-description-tiers.test.mjs` | 单点删两项登记 |

## §3 设计评审（评审子代理）
## §4 用户批准（主 agent）
## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



**改动**（3 档，`apply_patch` 一次落盘）：

1. `test/integration/grep-process-doc-mark.test.mjs` — 参数面期望键集加 `limit` / `paths`（排序后 10 个键）。
2. `test/integration/pending-task-no-pushback.test.mjs` — 测试名改「收尾自检多给一轮，清单不被误清」；期望 3 次调用；新增断言第 3 次请求体含 `[Task list sweep:`；保留「退役 pending 提醒文案零命中」与「清单仍有 1 条 pending」两条前提。
3. `test/integration/tool-description-tiers.test.mjs` — `CJK_PRESERVED` 删 `全仓` / `范围 K 档`。

**验证读数**：

- 定向：`node --test` 三条档 → 22 pass / 0 fail
- 全量第 1 次：303 tests / 303 pass / 0 fail
- 全量第 2 次：303 tests / 303 pass / 0 fail

**未做**：`browser-shared-pool.test.mjs` 的 `CLI 34-3` 在第 1 次基线里红过一次（`[close] no browser session`），后两次全量都绿。它是浏览器池的测试隔离问题，与本批三个根因无关，本批未动。若后续再红，另起一批查池状态复位。

## §6 验证与收口（父代理）
