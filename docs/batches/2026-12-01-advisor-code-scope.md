# 2026-12-01 · advisor-code-scope
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-12-01 · 来源 = 用户裁定「修吧」（2026-12-01 01:14）。缺陷实证：本会话批 #101、#104、#114 三次代码评审，评审实例返回的都是前一批的结论表，未审本批对象；#114 那轮的评审自己写道「本批对象三档一条证据都没有…本批交付的关键判据在评审面上仍无一条记录」。。
> 台账 = #115「advisor-code-scope」（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-12-01
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 0f2eb502de43b9b2b9050526122f55a262edfc80
<§1 模板占位：本批条目 / 关键判据 / 授权口径>
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

## 症状

本会话三次代码评审（#101 · #104 · #114）返回的都是**前一批**的结论表，本批对象一条证据都没判。#114 那轮的评审自己在表格里写：「本批对象三档一条证据都没有…本批交付的关键判据在评审面上仍无一条记录」。父侧试过换 `paths`、换 `object.target`、在 `reason` 里明写「不要复述任何既有评审表」——四次全部照旧。

## 根因

`thincoder-core/agent-tools/advisor-launch.mjs` 的实例解析对两条轨不对称：

- **设计轨**：`openDesignRun(agent, key)` 按 `docSetKey(documents, cwd)` 找同文档集的 OPEN 实例——范围变了就是新实例。
- **代码轨**：`openCodeRun(agent)` 取**最新 OPEN 的 code 实例**，不看范围；新实例的 `docSetKey` 硬编码 `null`（该档注释自陈「code = 单 code 线程——记录不记路径键」）。

于是同一次运行里第二件活（换了被审文件）被读成第一件活的**修复轮**：`resolveAdvisorLaunch` 返回旧实例 → `scopeAdvisorMirror` 把 `run.priorOutput`（上一批的结论表）写进 `agent._lastAdvisorOutput` → `advisor-round2.md` 的「以验证 prior 为主」被激活 → 评审只核验那张旧表。

`closeOpenCodeAdvisorRuns`（回合正常结束时关闭 OPEN code 实例）是本会话唯一的现有止损，但它要「池空 + 无 pending」且只在 `finalizeAgentTurn` 跑——一次长运行里跨批次连续发起时根本不触发，这正是实测的形状。

## 解法

给代码轨补上与设计轨同式的范围维度：

- `review-facts.mjs` 新增 `codeReviewScopeKey(paths, documents, cwd)`：`paths` ∪ `documents` 归一为绝对路径后排序去重，序列化成键；写法差异（相对/绝对、顺序）不误建新实例。空 ⇒ `null`。
- `advisor-launch.mjs`：`openCodeRun(agent, scopeKey)` —— 给了键就只认同键的 OPEN 实例（不给＝既有「最新 OPEN」语义，`effectiveAdvisorRound` 继续用它）；`resolveAdvisorLaunch` 接到 `paths` 后算键，新建的 code 实例记下 `scopeKey`。
- 范围来自**回退面**（未显式传 `paths`/`documents`，工具把它们取自 `agent._touchedFiles`）时，键 = 共享 `"<implicit>"`——那张表逐次发起都在变，拿它做键会让 guard 驱动的修复轮永远开新实例、丢掉收敛。工具面因此把**显式** `paths` 单独传给 `resolveAdvisorLaunch`，回退值仍照旧喂评审消息。
- 键不同 ⇒ 新实例：round 1、无 prior、全量审查。

## 受影响文件（机读清单）

| 档 | 分拆方案 |
|---|---|
| thincoder-core/agent-tools/review-facts.mjs | 新增 `codeReviewScopeKey`（与 `docSetKey` 同址同式） |
| thincoder-core/agent-tools/advisor-launch.mjs | `openCodeRun` 加可选 `scopeKey` 过滤；`resolveAdvisorLaunch` 接 `paths` 并给新 code 实例记 `scopeKey` |
| thincoder-core/agent-tools/advisor.mjs | 把显式 `paths` 传给 `resolveAdvisorLaunch`（回退值仍喂消息面） |
| docs/core/design/ADVISOR-CONVERGENCE.md | §2.2 补「代码评审实例按被审范围键归属」及理由 |
| docs/core/requirements/ADVISOR-CONVERGENCE.md | 新增 F42：轮次不得跨被审范围串台 |

## 验收

① 同一组 `paths` 连发两次 ⇒ 同一个实例、round 递增、prior 注入（guard 修复轮不变）。
② 换成另一组 `paths` ⇒ 新实例、round 1、`priorOutput` 为空（不再把他批结论表当 prior）。
③ 两次发起的 `paths` 写法不同但指同一批档（相对 vs 绝对、顺序颠倒）⇒ 仍是同一实例。
④ 未显式传 `paths`（范围来自 `_touchedFiles`）⇒ 与另一次同样走回退面的发起同实例。
⑤ 设计轨行为零变（仍按 `docSetKey`）。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🟡 must fix before approval | New | `review-facts.mjs` 的 `codeReviewScopeKey`：「const norm = (list) => [...new Set((list ?? [])」对未校验的 `paths` 直接 `.filter`；同族消费面全部有 `Array.isArray` 守卫（`advisor/messages.mjs` 的 `resolveScopeFiles`「if (Array.isArray(paths)) return [...new Set(paths.map(normalize))]」、`advisor/notice.mjs` 的 `scopeSummary`「const items = (Array.isArray(list) ? list : [])」），而工具面「const resolved = resolveAdvisorLaunch(agent, reviewType, { documents, paths: args.paths ?? null })」把 `args.paths` 原样传入 ⇒ `paths` 传字符串即抛 TypeError，绕过 F21/N8 要求的可读拒因 |
| 2 | 🟡 | New | 设计 §2.2「（写法差异不误建新实例）」与实现不完全相符：`codeReviewScopeKey` 只做 `.map((p) => normAbs(p, cwd).replace(/\\/g, "/")))].sort()`——绝对形原样保留尾分隔符、win32 未归一大小写；项目既有判例 = `design-slots.mjs` 的 `batchPathKey`「return process.platform === "win32" ? s.toLowerCase() : s」 |
| 3 | 🔵 | New | `advisor-launch.mjs` 档首依赖枚举未随本批更新：「本档只依赖 `carrierField` ∥ `getAsyncPool`（async-settle.mjs）∥ `docSetKey` ∥」——实际新增 import 了 `codeReviewScopeKey` |
| 4 | 🔵 | New | 设计 §10 验证面清单未纳入本批新增机制：「验证轮次选择、无轮次封禁、新会话、prior、引文、报告定形」——§2.2 新增了「代码评审实例按被审范围键归属」，验证段未列该面 |
| 5 | 🔵 | New | 设计 §2.2「未携显式范围、范围取自回退面的发起用 `<implicit>` 这一个共享键」把 sentinel 说得过宽：`resolveAdvisorLaunch` 是「codeReviewScopeKey(paths, documents, agent.cwd) ?? IMPLICIT_CODE_SCOPE」——只 `paths` 走回退面而 `documents` 显式时，键由 documents 构成、不是 sentinel |

VERDICT: changes-required

计数：🔴 0 · 🟡 2（其一必修）· 🔵 3。发现 1 必修；发现 2 与 3–5 可选。

### 轮次 2（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🟡 must fix before approval | Fixed | `review-facts.mjs` `codeReviewScopeKey` 守卫已同形「const norm = (list) => [...new Set((Array.isArray(list) ? list : [])」；`advisor/repos.mjs` `findReviewRepos`（唯一 `paths.map` 消费面）零调用方，非法形不再有可达 TypeError |
| 2 | 🟡 可选 | Fixed | `review-facts.mjs` `codeReviewScopeKey` 的 `canon`「.replace(/\\/g, "/").replace(/\/+$/, "") || "/"」+ `process.platform === "win32" ? s.toLowerCase() : s`；设计 §2.2「分隔符、尾分隔符、win32 大小写均归一」与实现同词 |
| 3 | 🔵 | Fixed | `advisor-launch.mjs` 档首「本档只依赖 `carrierField` ∥ `getAsyncPool`（async-settle.mjs）∥ `codeReviewScopeKey` ∥ `docSetKey` ∥」与 import 行一致 |
| 4 | 🔵 | Fixed | `ADVISOR-CONVERGENCE.md` §10「代码评审实例的范围键续跑与分实例」已入清单 |
| 5 | 🔵 | Fixed | `ADVISOR-CONVERGENCE.md` §2.2「`paths` 与 `documents` **都未携**（范围整体取自回退面）的发起用 `<implicit>` 这一个共享键」与 `resolveAdvisorLaunch` 的 `?? IMPLICIT_CODE_SCOPE` 一致 |

计数：🔴 0 · 🟡 2（均已修）· 🔵 3（均已修）· 新发现 0。

VERDICT: pass

## §4 用户批准（主 agent）

**批准口径**：AUTO 模式（工具调用自动批准）。授权 = 用户当轮指令「修吧」（2026-12-01 01:14），对象与范围已在 §2 写明；本批只修代码轨实例范围归属，不动设计轨、不动评审提示词、不动轮次衰减规则。

## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



## 实施

`review-facts.mjs`：新增 `codeReviewScopeKey(paths, documents, cwd)`——两表各自归一为绝对路径（`normAbs`）、**分隔符统一为正斜杠**、去重、排序，再序列化成键；两边都空返 `null`。分隔符归一不是细节：`normAbs` 把相对形 join 到 cwd 后得到本机分隔符，而模型给的绝对形常是正斜杠，不归一就会因一个字符开新实例。

`advisor-launch.mjs`：`openCodeRun(agent, scopeKey = undefined)` —— 给了键就只认同键 OPEN 实例，不给则沿用旧语义（`effectiveAdvisorRound` 这类无范围可言的读面继续用它）；`resolveAdvisorLaunch` 接 `{ documents, paths }`，代码轨算键（空 ⇒ 常量 `IMPLICIT_CODE_SCOPE = "<implicit>"`），新建的 code 实例记下 `scopeKey`。`runningAdvisorOfScope` 的注释同步（并发面仍单线程，续跑面才按范围键）。

`agent-tools/advisor.mjs`：`resolveAdvisorLaunch(agent, reviewType, { documents, paths: args.paths ?? null })` —— 只把**显式** `paths` 交上去；回退值（`agent._touchedFiles`）仍照旧喂评审消息。不这么区分的话，guard 驱动的修复轮（模型常不传 `paths`）会因为回退表逐次变化而永远开新实例、丢掉收敛。

文档：`ADVISOR-CONVERGENCE.md` §2.2 补两段（规则 + 理由，含 `closeOpenCodeAdvisorRuns` 为何盖不住这个口）；需求档新增 F42。

## 验证

- 本批单测 `docs/batches/2026-12-01-advisor-code-scope.test.mjs`（收口前删除）**5/5 绿**：同范围续跑（prior 与轮次照常）∥ 换范围开新实例（round 1、无 prior）∥ 写法差异（相对∥绝对、顺序、重复项）不误建 ∥ 回退面共用隐含键且与显式范围区分 ∥ 设计轨零变。
- **反向探针**：把 `openCodeRun(agent, scopeKey)` 临时改回 `openCodeRun(agent)` 重跑，第 2 例以「换范围即新实例——这正是本批修的串台」失败、第 4 例以「显式范围不与回退面共实例」失败（两例返回同一个 reviewId）；恢复后 5/5 绿。断言在它该失败的地方失败过。
- 评审相关回归 6 档（`advisor-documents-required` ∥ `advisor-record-gate` ∥ `review-doc-scope` ∥ `review-standards-injection` ∥ `batch-close-token-consume` ∥ `advisor-sync-stale`）**30/30 绿**。
- `doc_check` gate **PASS**。

## 评审第 1 轮修复（5 条，全处置）

- **#1 🟡 必修 —— 入参非法形会抛 TypeError**。`codeReviewScopeKey` 原写 `(list ?? []).filter`：`paths` 传字符串时 `.filter` 不存在，在第一行就炸，而且这不是设计好的拒发（不带判据名/范围摘要/轮次，不登记 `_advisorRefusals`，F21/N8 两头落空）。可达性由工具面给出：`agent-tools/advisor.mjs` 把 `args.paths` 原样交下来，工具面无 schema 校验器。改法 = 与同族消费面同形守卫 `Array.isArray(list) ? list : []`（判例：`advisor/messages.mjs` 的 `resolveScopeFiles`、`advisor/notice.mjs` 的 `scopeSummary`），非法形退化为 `null` → `<implicit>`。
- **#2 🟡 可选 —— 归一不完整**。原实现只归一分隔符，`D:/repo/src/` 与 `D:/repo/src`、win32 上大小写不同仍是两个键——本该续跑的修复轮静默回 Round 1、丢 prior。按评审给的「补全归一」一支做（不是收窄文档）：尾分隔符剥除 + win32 小写（判例 = `design-slots.mjs` 的 `batchPathKey`）。设计 §2.2 的括注同步写明这三样。
- **#3 🔵 —— 档首依赖枚举缺项**：补 `codeReviewScopeKey`。
- **#4 🔵 —— §10 验证面清单未跟上**：加「代码评审实例的范围键续跑与分实例」。
- **#5 🔵 —— sentinel 表述比实现宽**：§2.2 改为「`paths` 与 `documents` **都未携**（范围整体取自回退面）」「回退面本身不入键」。

两条新断言把 #1/#2 钉住：字符串入参等同未携范围（不抛）；尾分隔符与 win32 大小写不误建新实例。

## 最终读数

- 本批单测 **7/7 绿**（新增 2 例后）。
- 评审相关回归 6 档 **30/30 绿**。
- 全量集成集 `node test/run.mjs` **305/305 绿、0 失败**。
- `doc_check` gate **PASS**。

## §6 验证与收口（父代理）

## 交付

代码评审实例补上范围维度：`codeReviewScopeKey(paths, documents, cwd)`（新增，住 `review-facts.mjs`，与设计轨的 `docSetKey` 同址同式）把 `paths` ∪ `documents` 归一为绝对路径后排序去重；`openCodeRun(agent, scopeKey)` 只认同键的 OPEN 实例；`resolveAdvisorLaunch` 接 `{ documents, paths }` 给新 code 实例记 `scopeKey`；工具面把**显式** `paths` 交上去（回退值 `_touchedFiles` 仍照旧喂评审消息，不入键）。范围键不同 ⇒ 新实例：round 1、无 prior、全量审查。

文档：`ADVISOR-CONVERGENCE.md` §2.2 补规则与理由（含 `closeOpenCodeAdvisorRuns` 为何盖不住这个口）、§10 验证面清单加一项；需求档新增 F42。

## 验证与收口

- 本批单测 **7/7 绿**（收口前删除）：同范围续跑 ∥ 换范围开新实例 ∥ 写法差异不误建 ∥ 回退面共用隐含键 ∥ 字符串入参不抛 ∥ 尾分隔符与 win32 大小写 ∥ 设计轨零变。
- **反向探针**：把 `openCodeRun(agent, scopeKey)` 临时改回 `openCodeRun(agent)`，第 2 例与第 4 例同时失败（两例拿到同一个 reviewId）——正是串台本体；恢复后全绿。
- 评审相关回归 6 档 **30/30 绿**；全量集成集 `node test/run.mjs` **305/305 绿、0 失败**；`doc_check` gate **PASS**。
- 评审两轮：轮 1 `changes-required`（🔴 0 · 🟡 2（一条必修）· 🔵 3，5 条全处置），轮 2 `pass`（5 条全 Fixed、0 新发现）。

## 修复自身的现场验收

本批三次评审的发起来本身就是验收：**轮 1 读的是本批三档**（给出带文件与原文的 5 条发现），**轮 2 走的是同一实例的续跑**（逐条核 Fixed、prior 正常注入）。对照 #101 ∥ #104 ∥ #114 那三次——同样的调用形回的全是上一批的结论表——串台已消。

## 边界

未做：设计轨的 `docSetKey` 归一保持原样（它同样不做分隔符/尾分隔符/大小写归一，但那属设计轨既有行为，且不在本批对象内；评审 #2 的修法说明里也点了这条）。评审提示词、轮次衰减、守卫推回规则一字未动。
