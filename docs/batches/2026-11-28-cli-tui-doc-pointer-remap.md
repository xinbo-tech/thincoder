# 2026-11-28 · cli-tui-doc-pointer-remap
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-28 · 来源 = 用户 2026-11-28 11:32「收#39」；承接台账 #39（批 2026-11-28-cli-tui-side-branches §2/§5 挂账：`thincoder-cli/src/tui/` 90 处注释指 `TUI.md §6.8/§7.x/§9.x/§10.6/§14.3`，而该档已缩为 §1–§6）。
> 台账 = #39（— · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-28
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 6463c6c963781a2fd5c1b4262716966c23e550c6
<§1 模板占位：本批条目 / 关键判据 / 授权口径>
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

## 目的

`thincoder-cli/src/tui/` 的注释里引着一批已被压缩掉的旧节号。`TUI.md` 从长篇缩为 67 行摘要（§1–§6），`TUI-COMMANDS` / `TUI-INPUT-BOX` / `TUI-SESSION-VIEW` / `TUI-TOOL-OUTPUT` 四份拆分档只承接了部分主题。读者按 `§7.5` 去找会落空。

同一形态还在另三族：`AGENT-LOOP-ASYNC-POOL.md §6.8`（该档现 §1–§10）、`SESSION.md §6.8`、`CRASH-REPORTS.md §9.3`；外加 `§6.30`（同名两档）与 `PROVIDER.md §6.30`。

## 关键事实（已查证）

- `docs/core/design/DOC-MIGRATION.md` **已退役**，没有迁移表可拿 —— 映射全部按现行节正文判定。
- `TUI.md` 是**压缩**不是重编号：旧 `§6.8` 的 D1/D2/D4–D6/墓碑闸细则在现档只剩一句概括。
- `§6.30` 同名**两处不同档**：`AGENT-LOOP-ASYNC-POOL.md` 的 timer 族 vs `PROVIDER.md` 的模型重读。不能合并替换。
- `§6.8` 绝大多数属 `AGENT-LOOP` / `SESSION`，不是 TUI —— 一刀切会写坏别人的指针。

## 映射表（旧号 → 现档 + 节）

| 旧号 | 现归属 |
|---|---|
| `TUI.md §6.8` 渲染/面板/布局/折叠/冻结/墓碑闸（含 §6.8.2 / §6.8.3 / §6.8.3.2 / §6.8.3.3 / §7.2.3 / §7.2 D4） | `TUI.md §2 渲染` |
| `TUI.md §6.8` 活动块终态 / 状态栏里的子代理运行块 | `TUI.md §4 状态栏与活动` |
| `TUI.md §6.8 D2/D4` 输出分流 | `TUI-TOOL-OUTPUT.md §3 分流` |
| `TUI.md §6.8 D4` subTasks 载体与恢复 | `TUI-SESSION-VIEW.md §3 生命周期记录` |
| `§7.1 / §7.2 置位谓词 / §14.3` | `TUI.md §4 状态栏与活动` |
| `§7.4` 标题单行化 | `TUI.md §4` |
| `§7.5` 队列/合并/消费时行 | `TUI.md §5 队列与历史数值` |
| `§7.5` 排队块形态/宽度/折叠豁免 | `TUI.md §2 渲染` |
| `§7.5` 状态栏四态分流 | `TUI.md §4` |
| `§7.6` timer 可见面 | `TUI.md §4` |
| `§7.7` 停滞轻显形 | `TUI.md §4` |
| `§7.8` 团队态 | `TUI.md §4` |
| `§9.1D` math token 表 | `TUI.md §2 渲染` |
| `§9.2D` 剪贴板编码 / BOM | `TUI-INPUT-BOX.md §2 键面`（本批补写正文） |
| `§9.3` 宽度单源 / 竖移 | `TUI-INPUT-BOX.md §1 状态` |
| `§9.3D` 配置值合并 | `CONFIG.md §5.5`（本批新增节） |
| `§10.6D` wizard API format 步 | `TUI-COMMANDS.md §2 选择与向导`（本批补写正文） |
| `AGENT-LOOP §6.8` 挂起会话/ D-S1/D-S2/D-S5/D-S9/偏差#1/T-S14 | `AGENT-LOOP-ASYNC-POOL.md §1 挂起与 digest` |
| `AGENT-LOOP §6.8` 步边界 pickup | `§2 用户排队输入` |
| `AGENT-LOOP §6.8` round1 #2 escalate 冻结 | `§4 统一 settle` |
| `AGENT-LOOP §6.8` D-C1/D-C4/偏差#3 | `§6 中止丢弃` |
| `AGENT-LOOP §6.8` D-S6 | `§8.6 自动回合域文本` |
| `AGENT-LOOP §6.8` round2 ??（解除退出武装） | `§9.2 空闲与竞态` |
| `AGENT-LOOP §6.8` freezeReclaimDigestedBlocks | `§8.1 三阶段` |
| `§6.30` timer 全家（含 §6.30.2/.3/.5/.10/.16/.18） | `AGENT-LOOP-ASYNC-POOL.md §7 timer` |
| `§6.27.12.5 D/I` | `AGENT-LOOP-ASYNC-POOL.md §8.6 自动回合域文本` |
| `SESSION.md §6.8 D-S2` | `SESSION.md §2 槽 JSON 与恢复` |
| `CRASH-REPORTS.md §9.3` | `CRASH-REPORTS.md §2 TUI 包装` |
| `PROVIDER.md §6.30` | `PROVIDER.md §7 模型选择` |

## 设计补写（四项）

1. `TUI-INPUT-BOX.md §2 键面`：剪贴板读取的平台命令、`timeout: 5000`、BOM 剔前导、失败与空内容同义。
2. `CONFIG.md` 新增 `§5.5`：`embeddingPatch` 只补缺口不改既有值；默认值单源；并发池三键同口径；写入经 `writeConfigAtomic`。
3. `TUI-COMMANDS.md §2`：Custom 分支 API format 步的闭集、默认值、落盘规则、预设分支不问。
4. `TUI.md §2 渲染`：子代理活动块的渲染细则（运行块在底部、终态冻结入流、面板让位顺序、墓碑存活闸）——否则 `§6.8` 那一支指到节也给不出细节。

## 验收对照

| 判据 | 命令 | 期望 |
|---|---|---|
| 旧号归零 | `src/tui/*.mjs` grep `§6\.8／§7\.[1-8]／§9\.[123]／§10\.6／§14\.3／§6\.30` 后逐条核 | 无指向已不存在的节 |
| 新号存在 | 每处新节在目标档 outline 里命中 | 全部命中 |
| 路径笔误 | grep `docs/design/TUI` | 零命中 |
| 语法 | `node --check` 改动源档 | 全 OK |
| 文档检查 | `doc_check gate` 对四份设计档 | PASS |

## 受影响文件（机读清单）

| 档 | 分拆方案 |
|---|---|
| docs/cli/design/TUI.md | — |
| docs/cli/design/TUI-INPUT-BOX.md | — |
| docs/cli/design/TUI-COMMANDS.md | — |
| docs/core/design/CONFIG.md | — |
| thincoder-cli/src/tui/（29 源档） | — |

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🟡 | New | `docs/cli/design/TUI.md` §2「墓碑存活闸」：`复活判据 = 条目仍在池 ∧ entry.done !== true` vs `subagent-freeze.mjs` `livePoolHas` 的 `entry.cancelled === true` 分支与 `entry.role !== role` 分支（注释自称「逐字 = TUI.md §2 渲染」）——must fix before approval |
| 2 | 🟡 | New | `docs/cli/design/TUI.md` §2「折叠头形如 `[✓/✗ key · model · elapsed · turn] state`」 vs `subagent-panel.mjs` `const icon = sub.approval ? "⏸" : sub.done ? "✓" : "▶"` |
| 3 | 🔵 | New | `docs/cli/design/TUI.md` §2「摘除位之前的锚点不动」未裁「恰等摘除位」；`subagent-freeze.mjs` `removeFrozenSubTaskLine` 注释称「逐字照 TUI.md §2 渲染」而该处写的是「摘除位之后」 |
| 4 | 🟡 | New | 批档 §5「未改（已核实为真悬空，另开台账行）」列举不全：`cmd-team.mjs` 的 `TUI-COMMANDS.md §5.5`、`TUI-SESSION-VIEW.md §5.1/§5.2`、`SESSION.md §6.14/§6.18/§6.21/§6.25`、`PROVIDER.md §6.15/§6.20/§6.25/§16.2`、`CRASH-REPORTS.md §8.3`、`docs/design/LOGGING.md` 均未列（协同项，非本批引入） |
| 5 | 🔵 | New | 批档 §2「受影响文件（机读清单）」的「（29 源档）」 vs §5「**39 档 180 处**」 |

VERDICT: changes-required
计数：🔴 0 · 🟡 3（必修 1：第 1 条）· 🔵 2

### 轮次 2（评审子代理）

| # | Orig# | Severity | Status | Evidence |
|---|---|---|---|---|
| 1 | 1 | 🟡 | Fixed | `TUI.md` §2「墓碑存活闸」：`复活判据 = 条目仍在池 ∧ entry.done !== true ∧ entry.cancelled !== true`，且池内 `entry.role` 与键的 role 段相等 — 对 `subagent-freeze.mjs` `livePoolHas` 的 `if (!entry || entry.role !== role) continue` 与 `if (entry.done === true || entry.cancelled === true) continue` |
| 2 | 2 | 🟡 | Fixed | `TUI.md` §2「运行块与冻结」：`折叠头运行态形如 [▶ key · model · elapsed · turn] state`（审批等待为 `⏸`），冻结后为 `[✓/✗ …]` — 对 `subagent-panel.mjs` `const icon = sub.approval ? "⏸" : sub.done ? "✓" : "▶"` |
| 3 | 3 | 🔵 | Fixed | `TUI.md` §2「运行块与冻结」：`严格大于摘除位才移位，恰等摘除位者不动` — 对 `subagent-freeze.mjs` `if (sub._freezeAt !== undefined && sub._freezeAt > i)` |
| 4 | 4 | 🟡 | Fixed | 批档 §5「记录更正」：`「未改」清单原列 7 组，实存悬空另含：TUI-COMMANDS.md §5.5（4 处）、TUI-SESSION-VIEW.md §5.1/§5.2、SESSION.md §6.14/§6.18/§6.21/§6.25、PROVIDER.md §6.15/§6.20/§6.25/§16.2、CRASH-REPORTS.md §8.3、agent-turn.mjs 的 docs/design/LOGGING.md`（台账 #41 的工作树外存在性 unverified） |
| 5 | 5 | 🔵 | Fixed | 批档 §5「记录更正」：`档数：§2 机读清单写「29 源档」是计划数；实改为 39 档 180 处` — 两数已带口径标签，可核 |
| 6 | (new) | 🔵 | New | 批档 §5 自身计数漂移：`## 我在 coder 之后补正的 5 处`（表内 5 行）vs「记录更正」的 `（含 coder 之后的 7 处补正）` — 卫生项，不阻断 |

计数：🔴 0 · 🟡 0（必修 0）· 🔵 1

VERDICT: pass

## §4 用户批准（主 agent）
## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



## 设计补写（四项，先落）

| 档 | 新增内容 |
|---|---|
| `docs/cli/design/TUI-INPUT-BOX.md §2 键面` | 剪贴板读取的平台命令、`timeout: 5000`、Windows 剥前导 `\uFEFF`、失败与空内容同义、写入侧编码 |
| `docs/core/design/CONFIG.md` 新增 `§5.5 embedding 键合并` | `embeddingPatch` 只补缺口不改既有值；默认值单源；并发池三键同口径；写入经 `writeConfigAtomic` |
| `docs/cli/design/TUI-COMMANDS.md §2 选择与向导` | Custom 分支 API format 步：闭集 `openai`/`anthropic`/`google`、空输入取默认、`openai` 省略不写、预设分支不问 |
| `docs/cli/design/TUI.md §2 渲染` | 子代理活动块细则：运行块/冻结 splice、布局让位、墓碑存活闸判据、单层尾并 |

## 注释改盘

子代理（coder）执行机械替换：**39 档 180 处**，全部为注释内的节号 token，无代码行改动。映射按 §2 表逐条落地。

## 我在 coder 之后补正的 5 条判定（其中 2 条改成 12 行，3 条复核后维持）

| 处 | 原判 | 改为 | 理由 |
|---|---|---|---|
| `key-handler-busy.mjs:39`、`key-handler-edit.mjs:72` | `TUI.md §5 队列与历史数值 跟随` | `TUI.md §2 渲染 跟随` | 「恢复跟随」是 `_followTail` 滚动语义，`TUI.md §2 渲染` 逐字写了「滚动状态 `_followTail` 与 scroll 补偿保证新内容跟随」；§5 讲队列数值，不含跟随 |
| `subagent-blocks.mjs` ×5、`subagent-children.mjs` ×2、`subagent-freeze.mjs` ×1、`render-segments.mjs` ×1、`tui-state.mjs` ×1 | 保留 `TUI.md §6`（原按「§6 现行引用不动」） | `TUI.md §2 渲染` | 这些注释说的是「显示契约」，而新 `TUI.md §6` 是**验证**。留着等于把一个错误指针从旧号换成另一个错误指针 |
| `tool-events.mjs:206` | coder 报为风险 | 维持 `TUI-TOOL-OUTPUT.md §3 分流` | 该行讲 `_subagentKey` 分流，正是 §3 分流 的主题 |
| `tui-lifecycle.mjs:27` | coder 报为表外判断 | 维持 `CRASH-REPORTS.md §2 TUI 包装` | 同文件的 §9.3 同族（恢复序列），该节逐字含 `RECOVERY_SEQUENCE` |
| `tool-events.mjs:236` | coder 报为风险 | 维持 `TUI.md §2 渲染` | 该行讲「完成精确冻结」，冻结契约在 §2 |

## 未改（已核实为真悬空，另开台账行）

`SESSION §6.26`、`PROVIDER §6.22`、`PROVIDER §15`、`TOOLS §6.22`、`SESSION §2.30.3.x`、`TUI-SESSION-VIEW §5.3/§5.4`、`TUI-COMMANDS §3.1` —— 共约 40 处，实测其目标节号在对应档零命中。不属本批四族口径，登记为独立台账行。

## 评审第 1 轮的三处实质修正（`TUI.md §2 渲染`）

补写的细则与代码对不上，属真缺陷（这些注释里写着「逐字 = TUI.md §2 渲染」，写错等于把错规格钉进代码）：

| # | 原写法 | 改为 | 依据 |
|---|---|---|---|
| 1 | 复活判据 = 条目仍在池 ∧ `entry.done !== true` | 再加 ∧ `entry.cancelled !== true`，且池内 `entry.role` 与键的 role 段相等 | `subagent-freeze.mjs` 的 `livePoolHas` 逐项判 `entry.role !== role → continue` 与 `entry.done === true \|\| entry.cancelled === true → continue` |
| 2 | 折叠头形如 `[✓/✗ …]` | 运行态 `[▶ …]`（审批等待 `⏸`）、冻结后 `[✓/✗ …]` | `subagent-panel.mjs` 的 `const icon = sub.approval ? "⏸" : sub.done ? "✓" : "▶"` |
| 3 | 摘除位之前的锚点不动 | 严格大于摘除位才移位，恰等摘除位者不动 | `subagent-freeze.mjs` 的 `sub._freezeAt > i` 判定 |

## 记录更正

- 档数：§2 机读清单写「29 源档」是计划数；实改为 **39 档 180 处**（coder 机械替换），另加我在 coder 之后补正的 12 行（2 行「跟随」归口 + 10 行 `TUI.md §6` → `§2 渲染`）。
- 「未改」清单原列 7 组，实存悬空另含：`TUI-COMMANDS.md §5.5`（4 处）、`TUI-SESSION-VIEW.md §5.1/§5.2`、`SESSION.md §6.14/§6.18/§6.21/§6.25`、`PROVIDER.md §6.15/§6.20/§6.25/§16.2`、`CRASH-REPORTS.md §8.3`、`agent-turn.mjs` 的 `docs/design/LOGGING.md`（实际在 `docs/core/design/LOGGING.md`）。这些都不是本批引入、也不属本批口径，台账 #41 已记为「其他档族」，后续批按那行收口。

## §6 验证与收口（父代理）

## 验证读数（本轮实跑）

| 判据 | 命令 | 读数 |
|---|---|---|
| 旧号归零 | `src/tui/*.mjs` grep `§6\.8｜§7\.[1-8]｜§9\.[123]｜§10\.6｜§14\.3｜§6\.30` | 仅剩 1 条，且是本批新写的正确引用（`agent-turn.mjs` 的 `AGENT-LOOP-ASYNC-POOL.md §9.2 空闲与竞态`）；旧号 0 |
| 语法 | `node --check` 全量 `src/tui/*.mjs` | failures = 0 |
| 新节号存在 | coder 自查 19 个目标标题 | 命中 19 / missing 0 |
| 路径笔误 | grep `docs/design/TUI` | 0 |
| 文档检查 | `doc_check report` 对四份设计档 | PASS（首轮 REFUSED 一条段长 418 字，拆成三段后转绿） |
| 设计档 | 四处补写 | 均已落盘：`TUI.md §2`、`TUI-INPUT-BOX.md §2`、`TUI-COMMANDS.md §2`、`CONFIG.md §5.5` |

## 评审处置

| 轮 | 结论 | 处置 |
|---|---|---|
| 1 | changes-required（🔴0 / 🟡3 / 🔵2） | #1 墓碑复活判据缺 `cancelled` 与 role 匹配 → 补全；#2 折叠头写成 `✓/✗`（运行态实为 `▶`/`⏸`）→ 分列两形；#3 恰等摘除位未裁 → 补「严格大于才移位」；#4 「未改」枚举不全 → 补 5 族实存悬空；#5 档数 29/39 漂移 → 写明计划数 vs 实改数 |
| 2 | pass（🔴0 / 🟡0 / 🔵1） | 原 5 条全关闭。新 🔵 为 §5 节标题「5 处」与正文「7 处补正」计数不一致 → 已统一为「5 条判定，其中 2 条改成 12 行、3 条复核后维持」 |

## 挂账

- **#41**（`认账不排期`）：另六族约 40 处注释指针仍悬空（`SESSION §6.26`/`§2.30.3.x`、`PROVIDER §6.22`/`§15`/`§6.15`/`§6.20`/`§6.25`/`§16.2`、`TOOLS §6.22`、`TUI-SESSION-VIEW §5.1/§5.2/§5.3/§5.4`、`TUI-COMMANDS §3.1`/`§5.5`、`CRASH-REPORTS §8.3`、`agent-turn.mjs` 的 `docs/design/LOGGING.md` 路径笔误）。目标节号已在对应档实测零命中，不属本批四族口径。

## 收口

四族旧号归零、四处设计细则补齐、39 档注释改净（零代码行改动），两轮评审至 pass。本批无单测档，收口臂③天然满足。
