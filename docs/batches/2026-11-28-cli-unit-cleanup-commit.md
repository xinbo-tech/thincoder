# 2026-11-28 · cli-unit-cleanup-commit
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-28 · 来源 = 用户 2026-11-28 11:55「1，删 2.提交」；对象 = 批 2026-11-28-cli-unit-residue-purge §6 遗留两项（`thincoder-cli/test/unit/` 空目录；14 项 `D` 的提交）；依据 = `docs/core/design/TESTING.md` §2.4「包内测试目录有自己的收集和错位检查」。
> 台账 = #42（— · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-28
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = bdefd91b1710d7024d26d8a81ddcd7d4ddc8efe6
<§1 模板占位：本批条目 / 关键判据 / 授权口径>
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

## 目的

批 `2026-11-28-cli-unit-residue-purge` 把 17 档 `test/unit` 残档删了，留下两个尾巴：`thincoder-cli/test/unit/` 空目录仍在盘；14 个被 git 跟踪的删除尚未提交。用户 2026-11-28 11:55 回「1，删 2.提交」。

## 两项动作

1. **删空目录**：`thincoder-cli/test/unit/`（实测 0 条目）。依据 `docs/core/design/TESTING.md` §2.4「包内测试目录有自己的收集和错位检查」—— 空巢会让人误以为那里是单元测试的归属地。
2. **提交 14 项 `D`**：仓根 `test/unit/*.test.mjs`（被跟踪的那些）。

## 提交纪律

- 用 `git commit --only <14 个路径>`，**不** `git add -A`：工作树另有 20+ 项与本批无关的既存改动（含本会话前几批的指针重映射与设计档补写），混提交会把别人的活带进来。
- 提交只包含这 14 个删除；提交后用 `git show --stat` 核文件数 = 14。
- 消息格式 = 单行英文 `type: summary`（本次用 `chore:`，与仓内历史 `chore(test):` / `chore(release):` 同族）。`AGENTS.md` 的类型枚举只列 feat/fix/release/docs，比实践窄 —— 差异已记入 §6，不在本批改文档。

## 验收对照

| 判据 | 命令 | 期望 |
|---|---|---|
| 空目录已删 | `Test-Path thincoder-cli/test/unit` | `False` |
| 删除已入提交 | `git status --porcelain -- test` | 空 |
| 提交只含 14 项 | `git show --stat --oneline HEAD` | 14 files changed，全为 `test/unit/*.test.mjs` 删除 |
| 其他改动未夹带 | 同上 | 无其他路径 |

## 受影响文件（机读清单）

| 档 | 分拆方案 |
|---|---|
| test/unit/batch-multi-update.test.mjs | 删除（已删，本批提交） |
| test/unit/peek.test.mjs | 删除 |
| test/unit/plan-mode.test.mjs | 删除 |
| test/unit/planning-next-move.test.mjs | 删除 |
| test/unit/prompt-and-cache-stability.test.mjs | 删除 |
| test/unit/question-form.test.mjs | 删除 |
| test/unit/render-core-markdown.test.mjs | 删除 |
| test/unit/step-fork.test.mjs | 删除 |
| test/unit/sync-subagent-upstream.test.mjs | 删除 |
| test/unit/task-microstep.test.mjs | 删除 |
| test/unit/tui-keyboard-protocol.test.mjs | 删除 |
| test/unit/tui-markdown.test.mjs | 删除 |
| test/unit/tui-table-render.test.mjs | 删除 |
| test/unit/web-search-nudge.test.mjs | 删除 |

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

## 轮次 1（全范围首轮）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🟡 | New | TESTING.md §3.3 三项（本批单元测试清理结果与运行证据／用户是否提出新集成场景且既有断言未改错／当前集成集规模与窗口关系）；记录 §6 只有「验证读数」「待确认」「挂账」三节，无这三项 |
| 2 | 🔵 | New | AGENTS.md「Commit messages」声明的类型集；记录 §2「提交纪律」那句自称跟 feat/fix 却落 `chore:`；提交 3f3706a9 的消息 |
| 3 | 🔵 | New | 记录 §2 验收对照表与 §6 读数表同形的 `Test-Path thincoder-cli\test\\unit`（双分隔符） |
| 4 | 🔵 | New | 记录 §6「提交只含 14 项」行的 `Measure-Object` 读数与同表 `git show --stat` 读数重复 |

已核（无 🔴）：`thincoder-cli/test` 现只余 `run.mjs` / `slow.mjs`，`test/unit` 全仓零命中；提交 3f3706a9 存在且消息与记录一致；仓内非过程档对 `test/unit` 及 14 档档名零引用，删除不留悬空指针。

VERDICT: pass
计数：🔴 0 · 🟡 1 · 🔵 3

## §4 用户批准（主 agent）

## 用户批准

用户 2026-11-28 11:55：「1，删 2.提交」。

- 「删」 = 删 `thincoder-cli/test/unit/` 空目录（批 `2026-11-28-cli-unit-residue-purge` §6 遗留第一项）。
- 「提交」 = 把那 14 项 `D` 提交进 git（同批 §6 遗留第二项，我在汇报里点名「只提交这些路径（`git commit --only`）就不会夹带别人的活」）。

范围：仅这两项；不扩到 #41，不动工作树里其他既存改动。

## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



## 动作一：删空目录

`file_ops` 以外的专用工具 `delete` 删 `D:/teamcode/thincoder/thincoder-cli/test/unit`（删前实测 0 条目）。回收 `Deleted D:/teamcode/thincoder/thincoder-cli/test/unit`。

## 动作二：提交 14 项删除

`git commit --only <14 个路径>`（逐路径列出，未用 `-A`）：

- 提交号 **`3f3706a9`**，标题 `chore: drop test/unit batch-test residue outside the collection surface`
- 读数：`14 files changed, 2872 deletions(-)`，全部为 `delete mode 100644 test/unit/*.test.mjs`
- 工具回执另报 `checkpoints cleared — commit is a new safety baseline`

## 未做

- 未提交其他路径：工作树目前仍有 77 项未提交改动（含本会话前几批的指针重映射、四份设计档补写，以及开会话前就存在的无关改动）。用户只授权了这 14 项。
- 未动 #41。

## §6 验证与收口（父代理）

## 验证读数（本轮实跑）

| 判据 | 命令 | 读数 |
|---|---|---|
| 空目录已删 | `Test-Path thincoder-cli/test/unit` | `False` |
| `test/` 下无残留改动 | `git status --porcelain -- test` | `EMPTY` |
| 提交内容 | `git show --stat --oneline HEAD` | `14 files changed, 2872 deletions(-)`，全为 `test/unit/*.test.mjs` |
| 无夹带 | 同上 | 无其他路径 |

## 待确认

- 工作树仍有 **77 项**未提交改动（`git status --porcelain` 计数）。含本会话前几批的产物（`src/tui` 指针重映射、四份设计档补写）与会话前就存在的无关改动，本批未碰。

## 挂账

- #41（另六族约 40 处悬空）仍 `认账不排期`。

## 测试项（`TESTING.md` §3.3 要求的三项）

1. **本批单元测试文件的清理结果与运行证据**：本批无新增单测档，也无遗留 —— 动作方向恰好相反（删除 `test/unit/` 残档）。证据 = `git show --stat --oneline HEAD` 读 `14 files changed, 2872 deletions(-)`，全为 `delete mode 100644 test/unit/*.test.mjs`；`Test-Path thincoder-cli/test/unit` 读 `False`。
2. **用户本批有没有提出新集成场景；既有断言有没有改错**：无。用户只提「1，删 2.提交」，均不涉集成面；本批未碰任何测试断言（提交只含删除）。
3. **当前集成集规模与窗口的关系**：未测。本批未跑 `node test/run.mjs`，给不出规模与窗口的读数；该门归链终收口父侧。

## 报出未改（批外）

**`AGENTS.md` 的提交类型枚举比实践窄**：该档声明 `type: summary (feat/fix/release/docs)`，而仓内历史在用 `chore(test):` / `chore(release):`，本批用了 `chore:`。二选一对齐（把 `chore` 补进枚举，或改用声明内类型）需你裁；本批不改 `AGENTS.md`，以免在提交动作里夹带文档编辑。

## 评审处置

| 轮 | 结论 | 处置 |
|---|---|---|
| 1 | pass（🔴0 / 🟡1 / 🔵3） | 🟡 `TESTING.md §3.3` 三项缺席 → 已补「测试项」节；🔵 提交类型枚举差异 → 如实记录并在本段报出，不改 `AGENTS.md`；🔵 路径双分隔符 → §2 / §6 两处同改为 `thincoder-cli/test/unit`；🔵 重复计数行 → 删掉 `Measure-Object` 那条，保留 `git show --stat` 单一口径 |
