# 2026-11-28 · cli-unit-residue-purge
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-28 · 来源 = 用户 2026-11-28 11:26「删」；对象 = 批 2026-11-28-cli-tui-side-branches §6 挂账项「迁出的 17 档（仓外）……删除动作待用户点头」；依据 = `docs/core/design/TESTING.md` §2.4「临时批次文件放入这些目录会污染包级收集面」；另 §2「单元测试是批次本地文件，用毕即删，不进入常驻集合」。
> 台账 = #40（— · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-28
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 369c075ecbaf380310c6155f78ebc5cb9859cbcb
<§1 模板占位：本批条目 / 关键判据 / 授权口径>
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

## 目的

批 `2026-11-28-cli-tui-side-branches` 把 `test/unit/` 的 17 档残档迁到仓外 `.thincoder/tmp/cli-unit-residue-2026-11-28`，只迁不删（删除不可逆且未经点头）。用户 2026-11-28 11:26 回「删」，本批执行删除。

## 依据

- `docs/core/design/TESTING.md` §2.4：批次单元测试住批档目录，错位会污染包级收集面、且收口门看不见。
- 项目口径：单元测试跟批档走，用完即删。这 17 档所属批均已收口。

## 为何删而不是保留

它们已经不在任何收集面（仓外、且 `test/` 树下已无 `*.test.mjs`），留着等于永不被执行的死文件；内容对应的批均已收口，续用场景不存在。

## 影响面

- 删 17 个仓外文件 + 删空目录。仓内零变更，`node test/run.mjs` 的收集门不受影响（它只扫仓内 `test/`）。
- `test/unit` 的引用只在批档（过程档，可整份丢弃）；设计/需求层零引用——已 grep 核过。

## 验收对照

| 判据 | 命令 | 期望 |
|---|---|---|
| 残档已清 | `Get-ChildItem D:\teamcode\.thincoder\tmp\cli-unit-residue-2026-11-28` | 目录不存在或无条目 |
| 收集门不受影响 | `Get-ChildItem -Recurse -Filter *.test.mjs D:\teamcode\thincoder\test` 筛非 `integration` 下的 | 零命中 |

## 受影响文件（机读清单）

| 档 | 分拆方案 |
|---|---|
| thincoder/docs/batches/2026-11-28-cli-unit-residue-purge.md | — |

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🟡 | New | 批档 §5 读数表「仓内无变动」行：「本批未调任何写盘编辑工具」「成立」——与 §2 机读清单「thincoder/docs/batches/2026-11-28-cli-unit-residue-purge.md」并读即矛盾（该档本身就是本批写盘产生的仓内档）；另按前批 §2「16 档未被 git 跟踪（实测 `git status` 只把 `tui-keyboard-protocol.test.mjs` 记为 `M`）」，`test/unit/` 曾有一档被跟踪、该路径现已不在盘，这一次跟踪文件删除本档未记（当前 git 状态 unverified：本轮无 git 读口） |
| 2 | 🟡 | New | §2 验收对照「残档已清」行 `Get-ChildItem .thincoder/tmp/cli-unit-residue-2026-11-28` 与「收集门不受影响」行 `thincoder\test` 均为相对路径，本档未写它们相对哪个 cwd；落点按前批 §5 是 `D:/teamcode/.thincoder/tmp/cli-unit-residue-2026-11-28`，即仓根 `D:/teamcode/thincoder` 之外——从仓根执行第一行时 `Test-Path` 对任何状态都读 False，判据无法在错误实现上失败 |
| 3 | 🔵 | New | 档头「依据 = `docs/core/design/TESTING.md` §2.4「临时批次文件放入这些目录会污染包级收集面」与「单元测试跟批档走，用完即删」」——前半句在 §2.4 逐字存在，后半句在 §2.4 找不到；`TESTING.md` §2 逐字为「单元测试是批次本地文件，用毕即删，不进入常驻集合。」 |
| 4 | 🔵 | New | §6 遗留「`thincoder-cli/test/unit/` 空目录仍在盘（零条目，SC-1 不检目录）；是否清由用户定」——未给设计面依据（`TESTING.md` §2.4「包内测试目录有自己的收集和错位检查」），用户拿不到取舍判据；该空目录在盘已核（`ls thincoder-cli/test` 见 `unit/`） |

计数：🔴 0 · 🟡 2 · 🔵 2（共 4）。必修：#1（放行前把该读数行改成可核的事实，并写明 git 面上那次跟踪文件删除何去何从）；#2/#3/#4 可选。
VERDICT: changes-required

### 轮次 2（评审子代理）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🟡 | Fixed | §5 读数「仓内既有档」行已收窄为 `本批未调任何已存在的仓内档` / `成立（本批的写盘只落在本批档与本批台账）`，与 §2 机读清单只列本批档不再互斥；新增「git 面（评审 #1 要求的事实）」以 `git status --porcelain -- test` 记 14 档 `D` / 3 档未跟踪，并写 `更正前批错句` 点名前批「16 档未被 git 跟踪」不成立 |
| 2 | 🟡 | Fixed | §2 验收对照两行已换成绝对落点 `Get-ChildItem D:\teamcode\.thincoder\tmp\cli-unit-residue-2026-11-28` 与 `Get-ChildItem -Recurse -Filter *.test.mjs D:\teamcode\thincoder\test` |
| 3 | 🔵 | Fixed | 档头「编制」句已分挂两处出处（`§2.4「临时批次文件放入这些目录会污染包级收集面」`、`另 §2「单元测试是批次本地文件，用毕即删，不进入常驻集合」`），两句在 `TESTING.md` 逐字存在 |
| 4 | 🔵 | Fixed | §6 遗留已补取舍依据 `docs/core/design/TESTING.md` §2.4「包内测试目录有自己的收集和错位检查」——该句逐字存在；`thincoder-cli/test/unit/` 零条目已核（直读该目录无条目） |
| 5 | 🔵 | New | §5 读数两行仍是相对路径且 §5 未写 cwd：`Test-Path .thincoder\tmp\cli-unit-residue-2026-11-28`、`Get-ChildItem -Recurse -Filter *.test.mjs thincoder\test`——不阻断：本轮直读磁盘独立确认真实状态（`.thincoder/tmp` 下无 `cli-unit-residue-2026-11-28`，`test/` 下只剩 `integration/`、`rtm/`） |

计数：🔴 0 · 🟡 0 · 🔵 1（新增 1）。必修：无。git 面读数本轮 unverified（无 git 读口），#5 可选。

VERDICT: pass

## §4 用户批准（主 agent）

## 用户批准

用户 2026-11-28 11:26 回「删」。

批准的靶子：批 `2026-11-28-cli-tui-side-branches` §6 挂账项「迁出的 17 档在 `D:/teamcode/.thincoder/tmp/cli-unit-residue-2026-11-28`（仓外）。设计口径「用完即删」的删除动作待用户点头」。

批准范围：仅删这 17 个仓外文件与随之变空的目录；不碰仓内任何档，不扩到 #39。

## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



## 删了什么

删前实测目录条目 = 17（`Get-ChildItem -File` 计数），逐档删除：

`batch-multi-update` · `peek` · `plan-mode` · `planning-next-move` · `prompt-and-cache-stability` · `question-form` · `render-core-markdown` · `step-fork` · `sync-subagent-upstream` · `task-lifecycle` · `task-microstep` · `tui-keyboard-protocol` · `tui-markdown` · `tui-question-enter` · `tui-search-face-guard` · `tui-table-render` · `web-search-nudge`（均 `.test.mjs`）。

随后删变空的目录 `.thincoder/tmp/cli-unit-residue-2026-11-28`。

## 没动什么

- 仓内零文件改动（本批只删仓外物件）。
- `thincoder-cli/test/unit/` 空目录仍在盘 —— 与本批删除对象无关（前批 §6 已记），默认不动。
- #39（`TUI.md` 90 处悬空）未触。

## 读数

| 判据 | 命令 | 读数 |
|---|---|---|
| 残档已清 | `Test-Path .thincoder\tmp\cli-unit-residue-2026-11-28` | `False` |
| 收集门不受影响 | `Get-ChildItem -Recurse -Filter *.test.mjs thincoder\test` 筛非 `test\integration\` | 零命中 |
| 仓内既有档 | 本批未调任何已存在的仓内档 | 成立（本批的写盘只落在本批档与本批台账） |

## git 面（评审 #1 要求的事实）

`git status --porcelain -- test` 实测：14 档为 ` D`（worktree 已删、索引仍持有），3 档不出现即本就不被跟踪（`task-lifecycle` / `tui-question-enter` / `tui-search-face-guard`）。

因此这 17 档里 **14 档可从 git 恢复，只有 3 档的删除不可逆**。

**更正前批错句**：批 `2026-11-28-cli-tui-side-branches` §2 / §5 写「16 档未被 git 跟踪（实测 `git status` 只把 `tui-keyboard-protocol.test.mjs` 记为 `M`）」，该句不成立 —— 当时把「已跟踪且未修改的档不出现在 `status` 输出」误读成了未跟踪。已跟踪的是 14 档（含那 1 档 `M`）。前批已冻结，不追改，更正记在这里。

**不代用户提交**：工作树另有 20+ 项与本批无关的既存改动（`thincoder-core/*`、`thincoder-vscode/*`、`docs/core/design/*` 等），代揃提交会把别人的活带进来。这 14 项 `D` 留作可核的改动清单，提交由用户定。

## §6 验证与收口（父代理）

## 验证

- 删除前后对照：删前 `count=17`（实测）；删后目录 `Test-Path = False`。
- 收集面：仓内 `test/` 树下非 `test/integration/` 的 `*.test.mjs` 实测仍为零 —— `node test/run.mjs` 的 SC-1 谓词不受本批影响。
- 悬空风险：`test/unit` 字样在仓内文档的命中全部落在 `docs/batches/2026-*.md`（过程档，可整份丢弃）；设计层与需求层零命中 —— 删完不产生悬空指针。

## 遗留

- `thincoder-cli/test/unit/` 空目录仍在盘（零条目，SC-1 不检目录）。建议清掉：`docs/core/design/TESTING.md` §2.4「包内测试目录有自己的收集和错位检查」，空巢会让人误以为那里是单元测试的归属地；清除与否由用户定。
- #39 仍 `认账不排期`。

## 评审处置

| 轮 | 结论 | 处置 |
|---|---|---|
| 1 | changes-required（🔴0 / 🟡2 / 🔵2） | #1 §5「仓内无变动」与机读清单矛盾 → 收窄成「已存在的仓内档零改动」，并补「git 面」节（14 档 `D` 可恢复 / 3 档不可逆 / 不代用户提交）；#2 判据用相对路径无 cwd → 两条全改绝对路径；#3 档头依据句把两段引文都挂 §2.4 → 第二段改引 §2 逐字句；#4 空目录遗留行缺依据 → 补 §2.4「包内测试目录有自己的收集和错位检查」 |
| 2 | pass（🔴0 / 🟡0 / 🔵1） | 原 4 条全 Fixed。新 🔵 为 §5 读数两行仍写相对路径 —— 可选、不阻断：真实状态已在同轮用绝对路径直读磁盘独立确认（`Test-Path` = `False`、仓内非 `integration` 的 `*.test.mjs` 零命中），故不再为此改记录 |

## 交付清单

- 删除 17 档仓外残档（`D:/teamcode/.thincoder/tmp/cli-unit-residue-2026-11-28`）+ 删变空的目录。
- 仓内已存在档零改动；本批写盘只落在本批档。
- git 面：14 档为 ` D`（可恢复），3 档本就未被跟踪（不可逆）。
- 本批无代码改动，故无可跑的单测；判据是三处磁盘直读。
