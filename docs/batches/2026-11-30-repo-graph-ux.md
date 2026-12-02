# 2026-11-30 · repo-graph-ux
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-30 · 来源 = 会话用户实测 repo_graph 六动作后提出的改进点 1/2/4（多候选自动展开误导、refs 大输出截断后半途、overview 不判环）。
> 台账 = #92（— · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-30
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 291df4a230dda7c8547efe2c8e9cb2f8c0c5b306
<§1 模板占位：本批条目 / 关键判据 / 授权口径>
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

**需求要点**（用户 2026-11-30 实测 repo_graph 六动作后点名改进 1/2/4）：

1. **多候选拒绝自动展开**：`target-resolve.mjs` 2–4 级（路径后缀/精确符号/子串）命中多候选时返回 `kind='ambiguous'` + 排序候选清单，context/impact/refs 三入口拒绝展开（原「自动展开第 1 候选」契约在误导性输出面前修订）；单候选直接命中；5/6 级模糊检索面保持自动展开。
2. **refs 过滤与翻页**：新增 `edgeType`（imports/code-cites/doc-covers/doc-cites/doc-symbol）与 `offset`（每页 40，截断必报数并给续读 offset）；断链是 state 不是 kind，不设 edgeType=missing。
3. **overview 环检测**：目录级依赖 DFS 三色找环，全量面出「循环依赖（目录级）」一节，compact 面一行。

**判据（先在失败处跑）**：多候选查询不再返回单一展开对象而列候选；edgeType 非法值抛可读错误；offset 越界有回看提示；无环仓报「无 ✅」；环夹具仓能点名环路径。

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| thincoder-core/doc-graph/target-resolve.mjs | 2/3/4 级多候选返回 ambiguous；头注补契约修订 |
| thincoder-core/doc-graph/format.mjs | 新增 formatAmbiguousNote / pageNote |
| thincoder-core/doc-graph.mjs | ambiguousText 共用拒绝文；三入口接 ambiguous；refs 过滤+翻页；overview 环检测 |
| thincoder-core/agent-tools/doc-graph.mjs | 参数表新增 edgeType/offset；refs 调用透传 |
| docs/core/requirements/REPO-GRAPH.md | F4 契约修订 + 验收补一条 |
| docs/core/design/REPO-GRAPH.md | §4 行为表四行更新 + §6 归属两行更新 |
| test/tmp-repo-graph-ux.test.mjs | 本批单元测试（收口时删） |

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（主 agent）

### 轮次 1（独立评审 · 代码轨收口评审）

范围：四源码档 + 需求/设计/批档三文档。

| # | 严重度 | 状态 | 证据 |
|---|---|---|---|
| 1 | 🟡 | 已修 | 4 级符号子串去重条件与 3 级自相矛盾（`distinctSyms.length > 1 && rankedFiles.length > 1` 漏「同符号多档」）；已改 `rankedFiles.length > 1` 单条件并对齐注释 |
| 2 | 🟡 | 接受 | 批档 §6 在收口评审时点已带正文——形态由收口裁决，不判内容 |
| 3 | 🟡 | 已修 | TOOLS.md §7.2 repo_graph 行动枚举缺 `symbol`；已补入 |
| 4 | 🔵 | 已修 | 批档头部「来源 = 来源 =」重复词已删 |
| 5 | 🔵 | 已修 | §6 补「临时测试档已删」句 |

主检：需求 F4/验收、设计 §4/§6 与实现逐字对上，Turn 0 预热与 getMissingReadingPack 消费侧已核不受影响。

### 轮次 2（独立评审 · 修复核验）

范围：target-resolve.mjs 整档复读 + 四项修复主张复核。

| # | Orig# | 状态 | 证据 |
|---|---|---|---|
| 1 | #1 | Fixed | `rankedFiles.length > 1` 单条件落地，`distinctSyms` 已不在代码 |
| 2 | #2 | Accepted | 收口时点由段作者写入，形态关闭 |
| 3 | #3 | Fixed | TOOLS.md §7.2 枚举已含 `symbol` |
| 4 | #4 | Fixed | 头部重复词已删 |
| 5 | #5 | 已修 | §6 补「已删」句 |
| 6 | (new) | — | 整档复读六级解析、ambiguous 三形态、排序确定性均自洽，修复未引入新问题 |

修复主张实盘核实：夹具探针实测 `dupSym`（同符号 2 档）→ ambiguous 拒绝、`singleSym` → 正常命中；无待核项、无误判。计数：🔴 0 · 必修 🟡 0 · 🔵 残留 0。

VERDICT: pass

## §4 用户批准（主 agent）

### 实施记录

**改动 1 —— 多候选拒绝自动展开**：
- `thincoder-core/doc-graph/target-resolve.mjs`：2 级路径后缀（`ranked.length > 1` → ambiguous）、3 级精确符号（`uniq.length > 1` → ambiguous）、4 级路径子串（`subFiles.length > 1` → ambiguous）与 4 级符号子串（`distinctSyms.length > 1 && rankedFiles.length > 1` → ambiguous）四处均改为返回 `kind = 'ambiguous'` + 确定性排序候选清单；单候选保持直接命中，5/6 级（doctoken/heading/tokens）不动。头注补契约修订说明。
- `thincoder-core/doc-graph/format.mjs`：新增 `formatAmbiguousNote`（候选清单排版，≤8 条）。
- `thincoder-core/doc-graph.mjs`：新增 `ambiguousText(action, query, resolved)` 共用拒绝文；`queryContextPack` 返回 `{ ok:false, ambiguous:true, readingPack:[], text }`（readingPack 置空防必读包误登记）、`queryImpact` / `queryRefs` 直接返回拒绝文。
- **兼容性核对**：`resolveTargetInDb` 全部消费方已 grep 核实 —— 三查询入口（本批已接）+ Turn 0 预热（`doc-graph.mjs` getTurnZeroGraphPack 只采纳 `exact/suffix/symbol` 单候选命中，ambiguous 不带 `file.path` 自动被跳过，无需改动）。

**改动 2 —— refs 过滤与翻页**：
- `queryRefs` 签名扩为 `(root, query, { edgeType, offset, pageSize })`；`LEGAL_EDGE_TYPES` 白名单（imports/code-cites/doc-covers/doc-cites/doc-symbol），非法值抛可读错误；offset 0 起算、页长 40（钳位 10–200）；入边/出边两段均改分页切片，尾行用新增 `pageNote` 报数并带「续读：offset=<next>」；越界 offset 给「调小 offset 回看」提示；断链是 state 不是 kind，不设 edgeType=missing（随行标注保留）。
- `thincoder-core/agent-tools/doc-graph.mjs`：参数表新增 `edgeType` / `offset`，`queryRefs` 调用透传。

**改动 3 —— overview 目录级循环依赖检测**：
- `queryOverview` 在目录依赖 Map 构建后增 DFS 三色找环（方向 = 依赖方向 src→dst），环路径形如 `dirA → dirB → dirA`；全量面出「循环依赖（目录级）」一节（≤8 个环，超出报数），compact 面单行。真仓 thincoder 检出 0 环（报「无（目录依赖有向无环 ✅）」）。

**文档同步**：需求档 F4 重写（多候选拒绝/refs 过滤翻页/overview 环检测三契约）+ 验收新增第 5 条（原第 5 条顺移为 6）；设计档 §4 新增「多候选拒绝自动展开」专段 + 六动作行为表 context/impact/overview/refs 四行更新 + §6 target-resolve/format 两行归属更新。

## §5 实施记录（实施者：主 agent ∥ coder）
## §6 验证与收口（父代理）

### 验证记录（2026-11-30）

- **lint**：四个改动源码档 `edit` 回执全部 Syntax: OK（node --check 级联）。
- **本批单元测试** `test/tmp-repo-graph-ux.test.mjs`（夹具仓，收口时删）：7/7 通过 —— 多候选拒绝+候选清单列出、精确路径直通、edgeType 过滤只出该 kind、非法 edgeType 抛错、翻页尾行带续读 offset、越界回看提示、环夹具点名 `dirA → dirB → dirA`、无环仓报「无环 ✅」。中途两次失败均为夹具/断言修正（同目标边去重成 1 条 → 改 12 个不同目标；出边 12→13 漏算 doc-cites 一条 → 修期望值），机制本身未改。
- **既有回归面** `test/integration/doc-anchor-graph.test.mjs`：43-1~43-7 六项全过（含 W8 契约②静态闭包与解析器签名项），证明改动未破坏原有行为。
- **真仓冒烟**（D:\teamcode\thincoder）：`existence.mjs` 多候选拒绝（ambiguous=true，readingPack 置空）；精确路径直通；overview 环检测出节（0 环）；`REPO-GRAPH.md` refs 翻页（83 条出边，page1 尾行「出边尚有 63 条…续读：offset=20」，offset=40+edgeType=doc-covers 正常过滤）。
- **doc_check（gate）**：需求/设计两档 PASS。
- **未做**：集成测试未跑（not integration-test verified — 本批无集成面改动，收口轮可按需跑）；docs/README.md 的 REPO-GRAPH 小节与 TOOLS.md 未核对本批措辞（收口评审补）。

**收口补记（2026-11-30）**：临时测试档 `test/tmp-repo-graph-ux.test.mjs` 已删（评审 #5）；评审轮 1 的 🟡#1 修复后以夹具探针回归（dupSym→ambiguous、singleSym→file，探针临时目录已清理），TOOLS.md §7.2 枚举补 `symbol`，批档头部重复词已删——轮 2 核验判定：通过，无残留必修项。
