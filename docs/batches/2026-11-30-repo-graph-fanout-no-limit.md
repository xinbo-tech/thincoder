# 2026-11-30 · repo-graph-fanout-no-limit
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent（Cursor 会话）· 2026-11-30 · 来源 = 用户 2026-11-30 16:01「那就别限制了子仓数量了，都扇出」。
> 台账 = 待补（本批自 Cursor 会话发起，发起端无 `ledger` 工具；收口时在 ThinCoder 会话补登记并回填行号）。前情 = `2026-11-30-repo-graph-workspace-fanout.md`（已收口，设了 ≤8 扇出上限）。

## §1 讨论（主 agent）
**状态行**：进行中
- **自动推进**：未授权 · 本批尚无批级授权

## 已定决定

- **取消扇出的子仓数上限**：多项目父工作区未显式 `target` 时，无论候选子仓多少都逐仓扇出，不再 `>8` 拒。依据：用户 2026-11-30 16:01「那就别限制了子仓数量了，都扇出」。
- 触发背景：上一批扇出设 `FANOUT_SUBPROJECT_LIMIT = 8`，而 `D:\repos` 实测 **23 个子仓**（落在上限外仍拒）——评估 caseviewer 手册的会话（槽位 25）里 `repo_graph` 因此零调用、模型全程 glob/grep 碎摸。8 这个数把真实高频工作区挡在了门外。
- **显式 `target` 指向父工作区仍维持拒**（除 `overview`）：用户明说了 `target`，不替他扇出。单仓 / `overview` 行为零变化（与上批一致）。

## 勘察现状（读数）

- 上限现况：`agent-tools/doc-graph.mjs` 的 `decideWorkspaceFanout` 对 `candidates.length > 8` 抛「超过扇出上限 8」（`FANOUT_SUBPROJECT_LIMIT = 8`）。
- 输出自限量已具：`runWorkspaceFanout` 对空仓按各动作未命中信号过滤——只有命中仓才出 `### 子仓` 段，空仓不占地。23 仓扇出若只命中 1–2 仓，输出即 1–2 段，不刷屏。
- 刷屏残余风险集中在两处：①**全空仓汇总行**（`list = candidates.map(root).join(" · ")`，23 仓会拼 23 条绝对路径）；②泛关键词命中大量仓（输出长属正常信息量，非缺陷）。
- 性能面（经评审 P1 修正）：逐仓 `syncGraph` 按 `mtime`/`size` 懒增量（已建图仓近零成本）；但扇出路径四动作均**不传 `maxColdFiles`**（恒 0），`skippedCold` 仅在 `maxColdFiles > 0` 时触发（`doc-graph/store.mjs:78-81`）——故未缓存超大仓**照常逐仓全量冷建图、不跳仓**，首次 N 仓扇出总耗时 = 各仓建图之和（可数十秒至分钟级），之后增量近零。该首次建图成本用户拍板接受（见 §4），换取结果完整。

## §2 批次任务与设计（主 agent）
**状态行**：设计完成

**目的与代价链**：扇出上限把 `D:\repos`（23 仓）这类真实高频父工作区挡在门外，模型退回 glob/grep。不做的代价 = 超大工作区下 `repo_graph` 依旧「不点 target 就拒」，使用率问题在最大的那个工作区没解。做的代价 = 逐仓建/查的固定开销（首次未缓存仓全量冷建图、之后增量近零，用户拍板接受）与全空仓汇总行变长——后者本批截断处理。

**本批条目（覆盖）**：取消 `FANOUT_SUBPROJECT_LIMIT`，`decideWorkspaceFanout` 对 workspace 一律扇出；全空仓汇总行候选清单改「仓名 + 超量截断」。**不覆盖**：显式 `target` 拒绝（维持）；跨仓建一棵索引树（不做）；`overview`（不变）；扇出结果本身的分组/过滤逻辑（上批已收口，不动）。**上抛项**：台账登记行号（见抬头）。

**机制设计**：

- 删 `FANOUT_SUBPROJECT_LIMIT` 常量与 `decideWorkspaceFanout` 的 `>8` 拒分支；`r.candidates` 直接 `{ fanout:true, candidates }`。`action` 参数随 `>8` 拒文案一并失去用途，从签名移除（调用处同步）。
- 全空仓汇总行：候选清单由「绝对路径全列」改「仓名 + 超量截断」——`names.length <= 10` 全列仓名，否则列前 10 个仓名 + `…（共 N 仓）`；绝对路径本就冗余（仓名已够定位，且 `target` 点名时用仓名/路径均可）。
- 其余（空仓过滤、单仓抛错不中断、`context` 不登记阅读包、零输入 outline 前置、各动作空仓信号锚定）逐字沿用上批，不动。

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| thincoder-core/agent-tools/doc-graph.mjs | —（删上限 + 汇总行截断；现 ~260 行，改后仍远低于 500 线） |
| docs/batches/2026-11-30-repo-graph-fanout-no-limit.test.mjs | —（批内单测，收口时删除） |

**文档落点**：

- `docs/core/requirements/REPO-GRAPH.md`：F4 行末扇出契约「≤8 全查，>8 拒」改「不限子仓数全扇出」；验收第 7 条同步。
- `docs/core/design/REPO-GRAPH.md`：§4 判根段扇出契约删「≤ `FANOUT_SUBPROJECT_LIMIT`（8）／> 上限才拒」，补「全空仓汇总行候选清单超量截断」。
- `thincoder-core/prompts/knowledge/tool-repo-graph.md` 与 `tool-repo-graph-read.md`：`target` 描述「≤8 子仓自动逐仓扇出、>8 子仓或显式 target 指向父工作区才拒」改「自动逐仓扇出（不限子仓数），显式 target 指向父工作区才拒」。

**验收对照**（批内单测，用毕即删）：

1. >8 子仓（如 9 仓、23 仓量级）父工作区未显式 `target` 不再拒，逐仓扇出、命中仓出结果、空仓被过滤。
2. 全空仓时汇总行候选清单超量截断（不拼全部绝对路径）。
3. 显式 `target` 指向父工作区仍拒（`overview` 除外）；显式 `target` 指向单仓行为不变。
4. 上批既有行为（≤8 扇出、空仓过滤、零输入 outline 前置、单仓抛错不中断）不回归。

## §3 设计评审（评审子代理）
**状态行**：评审完成

**verdict：pass**（修复复审后于 2026-11-30 更新——评审当时 verdict = changes-required，所提 P1/P2/P3 已全部消化，逐条验证见段末「复审」）—— 取消上限与汇总行截断的机制实现正确、三面文档已同步；评审提出 1 条 P1（`skippedCold` 论述失实）+ 1 条 P2 + 1 条 P3。评审方法：通读当前代码 + grep 残留核对 + 复跑批内测试。

### 成立项（逐条给证据）

- **代码零「≤8」残留**：`FANOUT_SUBPROJECT_LIMIT` 常量、`>8` 拒分支全删（grep 全仓仅批档文字与测试负向断言提及）；`decideWorkspaceFanout(targetAbs, mod)` 三态正确——`ok`/`missing` 后必是 workspace 态直接 `{ fanout:true, candidates }`（`agent-tools/doc-graph.mjs:55-60`，`resolveQueryRoot` 仅三态且 workspace 态 candidates 非空，`roots.mjs:83-85`）；missing 文案本就不带 action（与旧版逐字同），`action` 参数删除无信息丢失。
- **4 处调用点同步删实参**：`:200`（outline）、`:230`（context）、`:249`（impact）、`:256`（refs/symbol）全部为 `(targetAbs, mod)`，函数体内无 `action` 残留使用。
- **全空仓截断逻辑正确**：`:114-115` `names.length <= 10` 全列仓名、否则前 10 + `…（共 N 仓）`；候选序 = `discoverSubProjects`（manifest 优先 + 名称字典序，`roots.mjs:56`）确定性可复现；仓名在父工作区内唯一（直接子目录名），会话锚即父工作区时 `resolveTargetInput` 相对锚解析仓名可定位，`target` 点名不受「绝对路径改仓名」影响。测试用例 2（`fanout-no-limit.test.mjs:72-81`）锁了 `…（共 12 仓）`、不含工作区绝对路径、列名 ≤10，断言均真实有效（非空转）。
- **三面文档已同步「不限子仓数」**：需求 F4（`docs/core/requirements/REPO-GRAPH.md:19`）与验收第 7 条（`:39`）、设计 §4 判根段（`docs/core/design/REPO-GRAPH.md:50`）、prompts 两档 `target` 描述（`thincoder-core/prompts/knowledge/tool-repo-graph.md:11`、`tool-repo-graph-read.md:11`）grep 无 ≤8 残留；上批旧批档的上限描述属历史记录，按规不改。
- **输出自限量成立**：空仓过滤逐字沿用上批（`:110-111` + 各动作锚定信号 `:85,88,91,94,103`），23 仓扇出只命中 1–2 仓时输出即 1–2 段；泛关键词多仓命中属正常信息量（§1 论述成立）。
- **上批 P3 已随修**：汇总行点名 `:116` 改 `q || args?.query` 保一，四动作全空仓不再重复点名 query。
- **批内测试覆盖 §2 验收 4 条**：12 仓（>8 且 >10）夹具验证扇出+截断，显式 target 拒/单仓不变/≤8 回归/零输入 outline 单条用法错各有时，7/7 绿（评审复跑实测）。

### 发现（按严重度）

- **P1（收口前必须处理）· 「超大仓 `skippedCold` 兜底」对扇出路径不成立——§1 读数失实且已扩散进设计档**。§1（本档行 22）称「超大未缓存仓（>2500 档）`skippedCold` 跳冷建图、归空仓」、设计档 §4（`docs/core/design/REPO-GRAPH.md:50` 行末）照抄「逐仓建图成本靠增量缓存与超大仓 `skippedCold` 兜底」——但扇出路径四动作的查询调用**都不传 `maxColdFiles`**：`mod.queryContextPack(c.root, q)`（`agent-tools/doc-graph.mjs:83`）走默认 0；`queryImpact`/`queryRefs`/`querySymbol` 的签名根本没有此形参（`doc-graph.mjs:102,308,382`，门面上只有 `queryContextPack:52` 与 `queryOverview:190` 收它，传 2500 的仅护栏路径 `:466,545`）。而 `skippedCold` 仅在 `!hadDb && maxColdFiles > 0` 时触发（`doc-graph/store.mjs:78-81`）——扇出路径恒为 0，**未缓存超大仓一律逐仓同步全量建图**（`DatabaseSync` 阻塞事件循环，首次扇出 N 仓总耗时 = 各仓建图之和，单次工具调用可卡住数十秒至分钟级；增量缓存第二次起近零这一点是真的）。取消上限把该面从 ≤8 仓放大到任意 N 仓，而用户 16:01 拍板「都扇出」部分基于「skippedCold 兜底已具」这一此前提。收口前二选一（或并行）：a) 修正 §1 与设计档 §4 论述为真实代价（首次逐仓全量建图、之后增量近零），让用户基于事实确认代价；b) 扇出透传 `maxColdFiles` 恢复真兜底（`context` 有现成形参，`impact`/`refs`/`symbol` 需加形参并定义空仓归并）。
- **P2 · 显式 `target` 拒绝文案仍拼全部候选绝对路径，23 仓下同款刷屏残留**。`resolveQueryRootOrThrow`（`agent-tools/doc-graph.mjs:45-46`）的 `candidates.map(root).join(" · ")` 未随本批截断——显式 `target` 指向 23 仓父工作区时，错误文本输出 23 条绝对路径，恰是上批要消的「读错误文本挑子仓」摩擦，取消上限后同被放大。§2 声明显式 `target` 拒绝「维持」不覆盖，但截断逻辑现成（仓名 + 超量截断），建议顺手统一格式。
- **P3 · 两处无单测锁定（不阻塞）**：① 汇总行去重修复（`:116`）无断言锁定——截断用例即全空仓场景，可顺带断言 query 不重复；② 截断边界恰好 10（全列无后缀）/ 恰好 11（截断）未测，现仅 12 仓与 2 仓两档。另提示：23 仓全抛错的极端面会出 23 段单行「该子仓查询失败」（不过滤属设计上错误可见，上批已收口，仅作量级提示）。

### 收口前必须修

1. P1：修正「`skippedCold` 兜底」失实论述（§1 + `docs/core/design/REPO-GRAPH.md:50`），或为扇出透传 `maxColdFiles` 恢复真实兜底——两者至少其一，决策依据必须与实现一致。

建议同轮修：P2（显式 `target` 拒绝清单复用仓名截断）。P3 可延后。

### 复审（2026-11-30）

修复复审 verdict = **pass** —— P1/P2/P3 全部真实落盘且与实现一致，批内测试评审复跑 10/10 绿，无新发现。验证方式 = 读当前代码 + grep 残留 + 复跑测试（`node --test docs/batches/2026-11-30-repo-graph-fanout-no-limit.test.mjs`）。（段标用 `###` 是为不破坏批档 `## §` 六段机读锚。）

- **P1（论述修正，用户选 a) 照常全量建图）—— 成立**。批档 §1 行 22「性能面（经评审 P1 修正）」与 §2 代价链已如实改写（扇出四动作不传 `maxColdFiles` 恒 0、`skippedCold` 仅 `>0` 触发、未缓存超大仓照常逐仓全量冷建图不跳仓、首次成本拍板接受）；设计档 §4（`docs/core/design/REPO-GRAPH.md:50`）末句改「未缓存超大仓照常全量冷建图（用户拍板接受首次建图成本，不启 `skippedCold`）」；`decideWorkspaceFanout` jsdoc（`agent-tools/doc-graph.mjs:56-60`）同步。grep 确认各处 `skippedCold` 提及均为否定式如实论述、无「兜底」失实残留；实现侧扇出调用点（`:89,93,96,99`）确不传 `maxColdFiles`——论述与实现一致。用户基于事实的再拍板已记录于 §4（行 88）。
- **P2（显式 `target` 拒绝清单截断）—— 成立**。`formatCandidateNames`（`agent-tools/doc-graph.mjs:50-53`）被 `resolveQueryRootOrThrow`（`:45`）与 `runWorkspaceFanout` 汇总行（`:120`）两处复用；grep 确认 `map((c) => c.root)` 全列绝对路径在工具面零残留。回归用例升级为捕获 err 断言「…（共 12 仓）」且不含子仓绝对路径前缀（`test.mjs:93-98`），断言真实非空转；先见红探针主 agent 已做并还原，本次复跑该用例绿作实证。
- **P3（单测补足）—— 成立**。汇总行去重（`test.mjs:123-128`：split 计数 query 恰出现 1 次）、恰好 10 仓全列不截断（`:130-135`：含「已查 10 个子仓」与 sub9、无「（共 10 仓）」后缀）、恰好 11 仓截断（`:137-141`：含「…（共 11 仓）」）三用例均在；复跑全套 10/10 绿（12 仓扇出、截断、显式 target 截断拒绝、单仓不变、≤8 回归、零输入 outline、2 仓回归 + 本三条）。

## §4 用户批准（主 agent）
**状态行**：已批准

- **批级授权**：用户 2026-11-30 16:01「那就别限制了子仓数量了，都扇出」——取消扇出子仓数上限。
- **评审 P1 的代价确认（基于事实再拍板）**：评审指出 §1「超大仓 `skippedCold` 兜底」对扇出路径失实（扇出不传 `maxColdFiles`，未缓存超大仓实为逐仓全量冷建图）。主 agent 把「a) 修正论述照常全量建图 / b) 透传 `maxColdFiles` 恢复 `skippedCold` 兜底」二选一提请用户，用户 2026-11-30 选 **a) 照常全量建图**——不保留 `skippedCold` 兜底，扇出对超大未缓存仓照常全量建图，接受首次建图成本，换取结果完整、不跳仓。§1/§2、设计档 §4 判根段、`decideWorkspaceFanout` 注释已据此把失实声称改为如实论述。
- **评审 P2/P3 采纳**：P2（显式 `target` 拒绝文案复用候选名单截断）按评审「建议同轮修」采纳；P3（汇总行去重 + 恰好 10/11 截断边界单测）同轮补上。

## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成

**代码（`thincoder-core/agent-tools/doc-graph.mjs`）**

- **取消上限**：删 `FANOUT_SUBPROJECT_LIMIT` 常量与 `decideWorkspaceFanout` 的 `>8` 拒分支，workspace 态一律 `{ fanout:true, candidates }`；`action` 参数随拒文案失用从签名移除，4 处调用点（outline/context/impact/refs·symbol）同步删实参。
- **截断复用**：新增模块级辅助 `formatCandidateNames(candidates)`（仓名并列、>10 截断「前 10 …（共 N 仓）」）；`runWorkspaceFanout` 全空仓汇总行与 `resolveQueryRootOrThrow` 显式 `target` 拒绝文案同用它（后者由拼全部绝对路径改截断——评审 P2）。
- **论述修正**（评审 P1，不改行为）：`decideWorkspaceFanout` jsdoc 改如实「逐仓 `syncGraph` 懒增量，未缓存超大仓照常全量冷建图、不跳 `skippedCold`」。

**文档**：需求档 `REPO-GRAPH.md` F4 + 验收第 7 条「不限子仓数全扇出」；设计档 §4 判根段删上限表述 + skippedCold 失实论述修正；prompts `tool-repo-graph.md`/`tool-repo-graph-read.md` 的 `target` 描述「自动逐仓扇出（不限子仓数），显式 target 指向父工作区才拒」。

**测试（批内，用毕即删）**：10 用例——>8 扇出、>10 截断、显式 target 拒（含 P2 截断断言）、单仓不变、≤8 回归、零输入 outline、2 仓显式 target 拒、汇总行去重（P3）、10 仓/11 仓截断边界（P3）。

## §6 验证与收口（父代理）
**状态行**：已收口

**验证**

- 批内 `node --test docs/batches/2026-11-30-repo-graph-fanout-no-limit.test.mjs`：10/10 绿（评审复审复跑同）。先见红验证三处：>8 扇出与 >10 截断（临时 `FANOUT_LIMIT8` 开关强制上限，两用例红、5 回归绿，已还原）；P2 拒绝文案截断（临时改回拼全部绝对路径，截断断言 AssertionError 如期红，已还原）。
- 防回归 `node --test test/integration/doc-anchor-graph.test.mjs`：6/6 绿。
- `node scripts/prompt-refs-check.mjs`：20 条命中与 baseline 持平，未推高。
- 评审：changes-required（P1 skippedCold 失实、P2 拒绝文案刷屏、P3 单测缺口）→ 用户拍板 P1 选「照常全量建图」→ 修复 P1 论述 / P2 截断 / P3 单测 → 复审 **pass**（见批档 §3 复审段）。

**收口**

- 批内测试 `2026-11-30-repo-graph-fanout-no-limit.test.mjs` 用毕即删（本批验收对照物，非回归资产；批 1 的 `doc-anchor-graph` 集成测试已覆盖扇出主路径回归）。
- **台账**：本批自 Cursor 会话发起、发起端无 `ledger` 工具——待用户在 ThinCoder 会话补登记（批档抬头同记）。
- **未 commit**：本批与批 1（`2026-11-30-repo-graph-workspace-fanout`）及更早「多候选拒绝自动展开」批的改动在 `REPO-GRAPH.md` 两档交织，commit 切分由用户拍板。
