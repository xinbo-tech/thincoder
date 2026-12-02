# 2026-11-30 · advisor-ux-anchor
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-30 · 来源 = 来源 = 会话用户要求消解工具摩擦（上轮摩擦分析表），选定 ①（advisor workspace 拒绝文附锚定项目）与 ④（openGraphDb/syncGraph JSDoc 互指）两项落地。
> 台账 = #94（— · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-30
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 23a7ea1194f6b4123acc3a7be8cfbdd835ddc13a
<§1 模板占位：本批条目 / 关键判据 / 授权口径>
## §2 批次任务与设计（主 agent）
**状态行**：（主 agent 写入时更新）

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（主 agent）

### 轮次 1（主 agent 代记）

| # | 严重度 | 状态 | 证据 |
|---|--------|------|------|
| 1 | 🔴 | 已修 | REPO-GRAPH.md §2 归属矛盾（monorepo 扫描误记 store.mjs 名下，实住 resolvers.mjs `buildJsResolver`）→ §2 标题与条目改指 resolvers.mjs，与 §6 对齐 |
| 2 | 🟡 | 已修 | review-doc-scope.test.mjs 档头「§12 用例设计」悬空 → 重锚 §10「评审文档路径与受理」 |
| 3 | 🟡 | 已修 | 新用例 6-6 无 RTM 登记处 → batch-ledger.md 故事 6 补节注与 6-6 行；测试档头改「6-1 … 6-6」 |
| 4 | 🔵 | 接受 | 6-6 定义在 6-5 前，纯可读性；RTM 节注已声明该行序 |

轮 1 另核对面零发现：touchedCandidateHint 前缀判据与设计 §10 逐字吻合；advisor.mjs 接线位置与 6-6 四格一致；view.root=null 不流入 isInside；schema/store 迁移与增量面与 REPO-GRAPH.md §3 一致。

### 轮次 2（主 agent 代记）

| # | 严重度 | 状态 | 证据 |
|---|--------|------|------|
| 1 | 🔴 | Fixed | REPO-GRAPH.md §2 标题与条目已指 resolvers.mjs，与 §6 一致 |
| 2 | 🟡 | Fixed | 档头已锚 §10「评审文档路径与受理」，ADVISOR-GUARDS.md §10 在盘 |
| 3 | 🟡 | Fixed | batch-ledger.md 节注「6-6 边界」+ 6-6 用例行在位；测试档头「6-1 … 6-6」 |
| 4 | 🔵 | Accepted | 行序已由节注声明 |

VERDICT: pass

## §4 用户批准（主 agent）

## 实施记录（2026-11-30）

**改动 ① advisor workspace 拒文「实发相容提示」**：
- `review-facts.mjs` 新增导出 `touchedCandidateHint(candidates, touchedFiles)`：逐字前缀匹配（分隔符归一 + 大小写不敏感——Windows 漂移免疫），**零推断**——零命中 ∥ 多命中 ∥ 空候选 ∥ 非数组一律返回 null（宁缺勿错）。证据面 = `agent._touchedFiles`（advisor.mjs 范围回退面已在消费的同一张表，口径零新立）。
- `advisor.mjs` 文档范围拒文（`scope-not-doc` 的 workspace/无根分支）：候选全列行之前插入一行 `This session has touched files under <root> — that is the project your work belongs to; anchor there or pass absolute paths.`——仅当恰好一个候选根被改动记录命中时。**提示永不改变拒发判定本身**（判定先行、提示只作证据）。
- 设计档 `ADVISOR-GUARDS.md` §10 同轮同步：新段写明提示的证据源、零推断语义与「不改变判定」契约。

**改动 ④ doc-graph 图库双入口 JSDoc 互指**：
- `schema.mjs` `openGraphDb`：头注改写为「唯一建库入口 + 内部建库面」，点名两个调用面（① store.mjs 同步门面 / ② 已知库新鲜的直调方 gc-cmd ∥ rebuild-cmd），指明「要先解析落库请走 syncGraph」。
- `store.mjs` `syncGraph`：JSDoc 补「对外建议入口」行 + 返回形明确（`{ db, changedCount, deletedCount, fileCount }` ∥ 冷仓限额 `{ db: null, skippedCold: true }`）——指回 `openGraphDb` 的裸库面。

**测试**：`review-doc-scope.test.mjs` 新增 CLI 6-6（四格：命中点名 ∥ 零命中不加行 ∥ 多命中不加行 ∥ 无记录不加行；四格均断言零 LLM、拒发判定不变）；既有 6-1~6-5 五例断言逐字未动。

**验证读数**：`review-doc-scope` 6/6 绿（新 6-6 + 既有五例全过）· `advisor-documents-required` 4/4 绿（既有 documents 门回归）· `doc-anchor-graph` 6/6 绿（图谱链路零受累，覆盖 schema/store 改动面）· doc_check gate PASS · lint 全部 Syntax OK。

## §5 实施记录（实施者：主 agent ∥ coder）
## §6 验证与收口（父代理）

## 收口结论（2026-11-30）

本批 = 工具易用性小增强两笔，纯诊断文案/注释/文档改动、零行为变更：
① advisor workspace 锚拒文加「实发相容提示」——候选根恰有一个被本会话改动记录（`agent._touchedFiles`，与范围回退面同源）命中时点出它；零命中 ∥ 多命中 ∥ 无记录一律不加行（零推断，宁缺勿错）；提示永不改变拒发判定。设计档 §10 同轮同步，RTM 故事 6 补 6-6 登记行。
④ doc-graph 图库双入口 JSDoc 互指——`openGraphDb`（裸库面）与 `syncGraph`（对外建议入口）各自写明调用面二分与返回形，消解「直调猜错 API 形态」的摩擦。

评审两轮收敛（轮 1 = 1🔴+2🟡+1🔵 全处置，轮 2 复核 VERDICT pass）；顺带修掉 REPO-GRAPH.md §2 的模块归属矛盾（monorepo 扫描实住 resolvers.mjs）。

验证汇总：review-doc-scope 6/6（新 6-6 四格 + 既有五例逐字未动）· advisor-documents-required 4/4 · doc-anchor-graph 6/6 · doc_check gate PASS · lint 全部 Syntax OK。
