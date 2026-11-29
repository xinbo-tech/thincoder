# 2026-11-28 · provider-list-models-shape-gate
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-28 · 来源 = 台账 #30（台账 thincoder · tech_todo · 板块 core）：listOpenai 形状读不出时返回伪空清单，违反 PROVIDGER 需求 §2「明确报错」。本批起于用户指令「#30 处理一下」（2026-11-28）。。
> 台账 = #30（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-28
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 7d734731d0e7b72556dcc1aeb688e39a98b4e73a
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

- **已定决定**：list-models 的载荷形状读不出（`data[]` ∥ `models[]` 非数组）是**明确报错**，不返回伪空清单。依据 `docs/core/requirements/PROVIDER.md` §2 逐字「list-models 网络/HTTP/解析失败明确报错，不返回伪空清单」。修法 = 实现符合既有约定（`string[]` + 抛），不改返回约定。
- **已定决定**：形状门落在三个 format 分支各自收集之前（`requireRows` 单点），**不把「数组内字段缺失」与「载荷形状读不出」同判**；`collect` 只做数组内部的防御性跳过。
- **已定决定**：补设计档 `PROVIDER.md` §6 一句，写明返回形状门与抛出后的失败面（`channelUnavailableMessage` 长句、`classifyProbeFailure` 落 `malformed`）。
- **门语义**：形状读不出 ⇒ `probeChannelModels` 回 `{ ok:false, error }`，配置面标「不可用」并明示原因，绝不出现「可用但零候选」。
- **不改面与理由**：`listModels` 返回形仍是 `string[]` + 抛错，不改成 `{ ok, list }` —— 返回形重判牵动六个消费面，且既有失败面（catch + M8 长句）已就位，属另一批的架构取舍。

## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

- **任务**：处理台账 #30（板块 core）——`listOpenai` 形状读不出时返回伪空清单，违反 PROVIDER 需求 §2「明确报错」。已核现状：`data?.data` 非数组时返回 `{ ids: [] }`，`listModels` 汇总后返回 `[]`。
- **分拆与判定点**：三处形状门各落在分页循环内（anthropic / google 每页各判）；形状读不出即抛，零模型（数组且空）照常返回 `[]` 是合法事实。
- **定向验收判据**：三分支读不出各抛 `unexpected payload shape`；`probeChannelModels` 落 `ok:false` + `malformed`；零模型照返 `[]`。

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| thincoder-core/provider/list-models.mjs | 三处形状门与头注口径 |
| docs/core/design/PROVIDER.md | §6 补返回形状门口径 |
| test/unit/list-models-shape.test.mjs | 定向单元测试，跟批删 |

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

### 轮次 1 结论表（评审子代理 · 代码评审）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🟡 | New | 批档 §5「定向验证读数」行指 `test/unit/list-lines-shape.test.mjs`；同档 §2 机读清单行为 `test/unit/list-models-shape.test.mjs`；盘上只有 `test/unit/list-models-shape.test.mjs`（全仓唯一命中） |
| 2 | 🟡 | New | `thincoder-core/provider/list-models.mjs` 头注 `MAX_PAGES` 行「任一分页失败即整体抛出，不部分返回」，对 `listAnthropic` 的「has_more 但无游标——无法继续，避免死循环」返回行与翻页上限耗尽后的 `return out` |
| 3 | 🔵 | New | 同档 `channelUnavailableMessage`：作 `status` 的 `error.message` 自带 `GET /models failed:` 前缀，长句又前置 `GET /models` |

计数：🔴 0 · 🟡 2（均为 optional，未标 must-fix）· 🔵 1

VERDICT: pass

## §4 用户批准（主 agent）

- 定向单测重跑（评审响应后）：`node --test test/unit/list-models-shape.test.mjs` → `tests 10 / pass 10 / fail 0`（exit 0）。
- 文稿检查（gate，本批改动区间）：`docs/core/design/PROVIDER.md` → `DOC-CHECK GATE: PASS`。
- 失败面实测：形状读不出三分支各抛 `unexpected payload shape (...)`；`probeChannelModels` 落 `ok:false` + `failure=malformed`；零模型（数组且空）照返 `[]`。
- 未跑集成：`not integration-test verified — the parent-side closeout run is the only integration-test run.`

## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



- 改 `thincoder-core/provider/list-models.mjs`：新增 `requireRows(rows, shape)` 形状门；`listOpenai` 以 `requireRows(data?.data, "data[]")` 取 rows 后建两张 `Map`（不再返回 `null`/空表），`listAnthropic` 与 `listGoogle` 的每页收集各包 `requireRows`。头注、`fetchJson` 与 `listModels` 的 docstring 同批收正到「形状读不出即抛」。
- 改 `docs/core/design/PROVIDER.md` §6：补「返回形状门」一段（判据、零模型不同判、抛出后的失败面）。
- 新增 `test/unit/list-models-shape.test.mjs`（定向单元测试，跟批删）：三 format 读不出各抛、零模型照返 `[]`、`probeChannelModels` 落 `ok:false`+`malformed`、baseURL 缺失仍明确报错、数组内非法 id 防御性跳过。
- 定向验证读数：`node --test test/unit/list-models-shape.test.mjs` → `tests 10 / pass 10 / fail 0`（exit 0）。
- 评审响应（评审 2b397bcd，pass）：① 批档路径手误已改；② `requireRows` 抛错去掉重复的 `GET /models failed: ` 前缀（`channelUnavailableMessage` 的槽已供端点名），并补头注说清「打到 MAX_PAGES 即返回已收集 = 截断，不报错」；③ anthropic 翻页预算重判属另一批，本批不动实现。
- 未跑集成：`not integration-test verified — the parent-side closeout run is the only integration-test run.`

## §6 验证与收口（父代理）

- **收口**：本批处理台账 #30。`thincoder-core/provider/list-models.mjs` 新增 `requireRows` 形状门，`listOpenai` / `listAnthropic` / `listGoogle` 三分支在收集前各过此门；形状读不出即抛，不再返回伪空清单；零模型（数组且空）照常返回 `[]`。
- **文档一致**：`docs/core/design/PROVIDER.md` §6 补「返回形状门」口径（需求 §2 逐字 / 零模型不同判 / 抛出后的失败面）。
- **评审**：`advisor type=code`（reviewId 2b397bcd）结论 pass（🔴 0 · 🟡 2 · 🔵 1），三条均响应：批档路径手误已改、翻页截断补注、形状错误 message 去重复前缀。
- **未做面（写明）**：`listModels` 返回约定不改为 `{ ok, list }`（牵动六个消费面，属另一批）；anthropic 翻页预算重判属另一批；未跑集成。
