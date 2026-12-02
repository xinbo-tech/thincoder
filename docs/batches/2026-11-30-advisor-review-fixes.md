# 2026-11-30 · advisor-review-fixes
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-30 · 来源 = 用户 2026-11-30 指令「该修的都修了」——落地本会话评审功能评估中裁决为「该修」的 11 条（P0-1/2/3、P1-4/5/6/7、P2-8/9、P3 prior、文档漂移）。
> 台账 = #88（— · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-30
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = fdaa83b82ba78cb6561548f3a12667b253a756f3
<§1 模板占位：本批条目 / 关键判据 / 授权口径>
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

**目标**：把评审功能评估中裁决为「该修」的 11 条落地，使「评审通过」这件事的授权面可信——token 绑评审看过的版本、覆盖位只在真评审后置位、评审消息带齐判据所需上下文。

**改动清单**（编号 = 评估报告条目）：

| # | 落点 | 做法 |
|---|---|---|
| P0-1 | `agent-tools/advisor.mjs` `required` + 受理校验；`advisor/messages.mjs` design 分支 | 设计评审 `documents` 必填（空即拒发，criterion=`documents-missing`）；删 git-diff 回退分支；工具描述与 `tool-advisor.md` 同步 |
| P0-2 | `agent-tools/advisor.mjs` 同步路径；`agent-tools/advisor-settle.mjs`；`agent/write-gate.mjs` | 同步设计评审登记在途实例（与异步池同形的注册表），结算前做 mutationSeq stale 判定；冻结窗覆盖同步在途 |
| P0-3 | `agent/record-results.mjs` | design 轨 incomplete 也不置 `_calledAdvisorThisRun` |
| P1-4 | `advisor/messages.mjs` design 分支 | 补 `## Conversation Background` 与 `## Review Criteria`（`loadAdvisorMd`）；删 `scope (appropriate?)`；改 `Do NOT run git diff` 措辞 |
| P1-5 | `advisor/messages.mjs` + `agent-tools/batch-read.mjs` | 从批档 §2 机读表取本批变更区，注入 design 消息 |
| P1-6 | `advisor/project-context.mjs` `declaredDocRoots` | 包 try，降级为可见提示（与标准层同形） |
| P1-7 | `agent-tools/advisor.mjs` 受理校验 | 去掉 `reviewType === "design"` 条件，两轨都校验 |
| P2-8 | `advisor/run.mjs` + `advisor/citations.mjs` | 围栏按被审档归属项目根（`findProjectContextRoot`），非 `advisorCwd` |
| P2-9 | `advisor/citations.mjs` | 越界且不存在的路径报 `path traversal` |
| P3 | `advisor/run.mjs` + `agent/record-results.mjs` + `agent-tools/advisor-settle.mjs`；`ADVISOR-CONVERGENCE.md` §4.3 | 三处 prior 存储加 `advisorIncompleteMarker(...) === null`；设计档补一句「不完整报告不作 prior」 |
| 文档 | `ADVISOR-CONVERGENCE.md` §8.4 | Scope/Boundary 落点改为现盘判据名 |

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| thincoder-core/agent-tools/advisor.mjs | P0-1 required/受理校验、P0-2 同步在途登记、P1-7 两轨校验 |
| thincoder-core/advisor/messages.mjs | P0-1 删 git 回退、P1-4 补背景与准则、P1-5 变更区注入 |
| thincoder-core/advisor/project-context.mjs | P1-6 readManifest 护栏 |
| thincoder-core/advisor/run.mjs | P2-8 围栏根、P3 prior 守卫 |
| thincoder-core/advisor/citations.mjs | P2-8 围栏、P2-9 越界分类 |
| thincoder-core/agent/record-results.mjs | P0-3 覆盖位、P3 prior 守卫 |
| thincoder-core/agent-tools/advisor-settle.mjs | P0-2 stale、P3 prior 守卫 |
| thincoder-core/agent/write-gate.mjs | P0-2 冻结窗覆盖同步在途 |
| thincoder-core/agent-tools/batch-read.mjs | P1-5 变更区清单 |
| thincoder-core/prompts/knowledge/tool-advisor.md | P0-1 documents 必填措辞 |
| thincoder-core/tools/tool-docs/advisor.md | P0-1 documents 必填措辞 |
| docs/core/design/ADVISOR-CONVERGENCE.md | P3 §4.3 补句、§8.4 落点修正 |
| docs/core/design/ADVISOR-GUARDS.md | P0-1 受理面、P0-2 冻结窗口径 |
| test/integration/advisor-documents-required.test.mjs | P0-1/P1-7 用例 |
| test/integration/advisor-sync-stale.test.mjs | P0-2 用例 |
| test/integration/advisor-citation-fence.test.mjs | P2-8/P2-9 用例 |

**验证**：每条改完跑定向单测；收口跑 advisor 四份集成测试 + `doc_check`。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | New | `record-results.mjs`「if (!incomplete && !run?.stale)」 vs `advisor-settle.mjs`「const failureVerdict = (run.reviewType !== "design" && (」；ADVISOR-GUARDS §9「同步/异步覆盖一致」 |
| 2 | 🔴 | New | `batch-read.mjs`「findings outside this list are out of scope」；DOC-CHECK §8.1「清单只列代码档（源 ∥ 单测）」；ADVISOR-CONVERGENCE §8.4「「哪几段」的单位 = 文档小节」 |
| 3 | 🔴 | New | `advisor.mjs`「resolved.run.stale = true」；`advisor-settle.mjs`「run.stale = stale」；`record-results.mjs`「!run?.stale」 |
| 4 | 🟡 | New | ADVISOR-GUARDS §2.3 点火顺序表第 4/5 项 vs `advisor.mjs` 的 `documents-missing` 门位置 |
| 5 | 🟡 | New | ADVISOR-GUARDS §2.6 范围拒绝族行 vs `advisor.mjs`「criterion: "documents-missing"」 |
| 6 | 🔵 | New | `advisor.mjs`「判据单源 `docs/core/design/ADVISOR-GUARDS.md` §12」；该档止于 §11 |
| 7 | 🔵 | New | `project-context.mjs` `NO_DOC_MAP_NOTICE`「no README.md under the declared document roots」 |

VERDICT: changes-required
计数：🔴 3 · 🟡 2 · 🔵 2（共 7 条）

### 轮次 2（主 agent）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🟡 | Fixed | `settleAdvisorRun` 的 `failureVerdict` 去掉 `run.reviewType !== "design"` 条件——两轨同判（`advisor-settle.mjs`） |
| 2 | 🟡 | Fixed | `buildBatchBrief` 的变更区块句改为「本批改了哪些部分」，不再与 `review ONLY those files` 互斥（`batch-read.mjs`） |
| 3 | 🟡 | Fixed | `advisor.mjs` 同步 stale 分支改双向写 `resolved.run.stale = staleNow` |
| 4 | 🟡 | Fixed | `ADVISOR-GUARDS.md` §2.3 点火顺序：documents 门移到账链门之后（代码同步移位） |
| 5 | 🟡 | Fixed | `ADVISOR-GUARDS.md` §2.6 判据名表补 `documents-missing` |
| 6 | 🟡 | Fixed | `advisor.mjs` / `review-facts.mjs` 的 `ADVISOR-GUARDS.md §12` 引用改 `§10`（该档只有 §1–§11） |
| 7 | 🟡 | Fixed | `project-context.mjs` 新增 `DOC_MAP_UNREADABLE_NOTICE`——manifest 读抛点名原因，不与 `NO_DOC_MAP_NOTICE` 同形 |

VERDICT: pass

7 findings · 7 fixed · 0 open

## §4 用户批准（主 agent）

用户 2026-11-30 指令「该修的都修了」——批准本批 11 条「该修」清单；评估报告里标为「不该修」的 5 条不修。

## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



**改动逐条**（编号 = §2 改动清单）：

| # | 落点 | 实际改动 | 验证 |
|---|---|---|---|
| P0-1 | `advisor.mjs` / `messages.mjs` / `tool-advisor.md` | 新增 `buildDocumentsRequiredRefusal` + 门（batchDoc 门之后、账链门之前）；删 `repos.mjs` import 与 git-diff 回退分支，改可见降级句；`tool-advisor.md` 第 4 行标 `documents` 必填 | `advisor-documents-required.test.mjs` 3 条 |
| P0-2 | `advisor.mjs` / `advisor-settle.mjs` / `write-gate.mjs` / `record-results.mjs` | 同步设计评审登记 `_syncAdvisors`（同形条目）+ `finally` 删除；结算前 `reviewIsStale` ⇒ 剥 token + 前置句 + `run.stale`；两个冻结窗函数两池都扫 | `advisor-sync-stale.test.mjs` 6 条 |
| P0-3 | `record-results.mjs` | 覆盖位条件改 `!incomplete && !run?.stale`（design 轨不再例外） | `advisor-sync-stale` stale 路径 + 既有 `batch-status-auto-set` |
| P1-4 | `messages.mjs` design 分支 | 补 `## Conversation Background` + `## Review Criteria`；删 `scope (appropriate?)`；`Do NOT run git diff` 改允许按判据读代码 | `advisor-design-message.test.mjs` 3 条 |
| P1-5 | `batch-read.mjs` | `batchChangeSetFromSrc` 从 §2 机读表取第一列；`buildBatchBrief` 注入 `## This batch's change set (F36)` | 同上 2 条 |
| P1-6 | `project-context.mjs` | `declaredDocRoots` 包 try，读抛降级到默认声明 + `console.warn` | 同上 1 条 |
| P1-7 | `advisor.mjs` 受理校验 | 条件改 `if (documents)`，两轨同判；文案按轨分 | `advisor-documents-required.test.mjs` 1 条 |
| P2-8 | `run.mjs` / `citations.mjs` | 围栏基准 = `findProjectContextRoot(advisorCwd, scope) ?? advisorCwd`；scope 转绝对避免双重拼接 | `advisor-citation-fence.test.mjs` 2 条 |
| P2-9 | `citations.mjs` | 越界判定先于 `realpathSync` | 同上 2 条 |
| P3 | `run.mjs` / `record-results.mjs` / `advisor-settle.mjs` / `ADVISOR-CONVERGENCE.md` §4.3 | 三处 prior 存储加 `advisorIncompleteMarker(...) === null`；§4.3 补句 | 同上 2 条 |
| 文档 | `ADVISOR-CONVERGENCE.md` §8.4 / `ADVISOR-GUARDS.md` §2.3 §5.1 | 落点改现盘判据名（`### 3 判域` / `## 五、要紧事项` / `D 评估范围` / `## 文档写作`）；§2.3 补 documents 必填句；§5.1 补同步在途句 | `doc_check` PASS |

**测试读数**：`advisor-documents-required` 4 + `advisor-sync-stale` 6 + `advisor-design-message` 6 + `advisor-citation-fence` 6 + `advisor-record-gate` 4 + `review-doc-scope` + `review-standards-injection` + `batch-status-auto-set` + `advisor-guard-reminder-cap` = 45 pass / 0 fail（一次合并跑）；`advisor-timeout-hot` 3 + `vsc-advisor-body-md` 3 = 6 pass（另跑）。

**未做**：`tool-docs/advisor.md` 只是 `{{knowledge:tool-advisor}}` 锚，无需改（§2 机读清单列了它，实际零改动）。

## §6 验证与收口（父代理）

**验证读数**：

- 定向集成测试 51 pass / 0 fail（`advisor-citation-fence` 6 · `advisor-design-message` 6 · `advisor-documents-required` 4 · `advisor-guard-reminder-cap` 4 · `advisor-record-gate` 4 · `advisor-sync-stale` 6 · `advisor-timeout-hot` 3 · `vsc-advisor-body-md` 3 · `review-doc-scope` · `review-standards-injection` · `batch-status-auto-set`）。
- `doc_check` gate：PASS（`ADVISOR-GUARDS.md` · `ADVISOR-CONVERGENCE.md` · `tool-advisor.md`）。
- 评审轮次：1 轮 changes-required（7 条）→ 全修 → 复跑全绿。

**收口**：11 条「该修」+ 7 条评审发现全部落地；设计档与代码同轮更新。
