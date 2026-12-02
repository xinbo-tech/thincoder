# 2026-12-03 · repo-graph-outline-summary-action-fork
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-12-03 · 来源 = 用户 2026-12-03「都评审收口吧」的收口范围；触发 = 批 `2026-12-03-repo-graph-outline-workspace-base` 收口后，评审轮次 2 判 `stale`：记录中记为 Fixed 的第 1 条（全空仓汇总句按动作分叉）不在盘上，自记证据指针 `baseNote` 全仓零命中。。
> 台账 = #137「repo-graph-outline-summary-action-fork」（REPO-GRAPH · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-12-03
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = c9a06605a2d731f8b94d522a8a56729809320598
<§1 模板占位：本批条目 / 关键判据 / 授权口径>
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

### 目的与代价链

#134 的记录在 §3 轮次 2 与 §6 里声称「全空仓汇总句按动作分叉」为 Fixed，而**盘上从未发出那笔编辑**：`runWorkspaceFanout` 的汇总句对全部动作无条件宣称「相对 paths/glob/query 的首段等于某个子仓名时已按该仓剥过前缀」，而重基只在 `outline` 支发生。

代价：`context` / `impact` / `symbol` / `refs` 扇出全空仓时，模型被给一条**不实的基准说明**，它会据此改造入参写法而无效 —— 比不给说明更贵。

### 本批条目（覆盖）

| # | 条目 | 出处 | 本批动作 |
|---|---|---|---|
| 1 | 全空仓汇总句按动作分叉 | #134 评审轮次 2 #1（判 `stale`：记录称已修、盘上未修） | 本批落盘 |
| 2 | 绝对 glob 报错句两处各写一份 | #134 评审轮次 2 # 3（评审判 Accepted） | 同批单源 |

### 机制设计

- **汇总句分叉**：新增 `baseNote`，按 `action` 取值 —— `outline` 支声明 `paths` / `glob` / `query` 三条基准与 `<子仓名>/...` 的落仓，其余四动作只声明 `query` 基准。
- **报错句单源**：`tools/glob-dialect.mjs` 新增 `absoluteGlobRejection(expr)`（与 `firstAbsoluteGlobPattern` 同住，方言单一权威），`shared.mjs` 再导出；`agent-tools/doc-graph.mjs` 的扇出预检与 `doc-graph/outline.mjs` 的单仓路径两处调用点改为引它。返回 Error 而不直接抛，让各调用点自选抛出位置。

### 残差（不掩盖）

- 扇出预检的 `hasPaths` 判据是 `Array.isArray(paths) && paths.length > 0`，而 `outline.mjs` 的 `effectivePaths` 还会滤掉空白串 —— 对 `paths: [""]` 两处结论相反，该形仍会在子仓内各自抛错。
  **评审判非本修引入**（旧代码 `if (hasGlob)` 同样漏它），形态极偏（空串进 paths 数组），故不列入条目、**不掩盖**：登记在此备查。

### 上抛项

无。

### 库外

B 类：无外部面（纯仓内文案分叉与报错句单源），不联网。

**受影响文件（机读清单）**

```text
| 档 | 分拆方案 |
|---|---|
| thincoder-core/agent-tools/doc-graph.mjs | — |
| thincoder-core/doc-graph/outline.mjs | — |
| thincoder-core/tools/glob-dialect.mjs | — |
| thincoder-core/tools/shared.mjs | — |
| docs/batches/2026-12-03-repo-graph-outline-summary-action-fork.test.mjs | — |
```

### 记录更正的去处（已核，不假设）

`docs/batches/2026-12-03-repo-graph-outline-workspace-base.md` 已收口冻结，`§6` 与其余各节**均拒写**（实测：`edit §6` 回 `已收口档不回改`）。故该档里那句不实的 Fixed 不会被就地更正 —— **更正在本批**：本批 §1 的 `来源` 行、本 §2 与本批 §5 共同构成那份记录的勘误，且盘上实际行为以本批 §5 的回读为准。

用户若要在旧档里留可见的更正戳，唯一通道是重开（`§1 → 进行中` + 理由）；但那会推翻一个已记录的收口决定，且台账行 `已核销` 是终态 —— 故本批不擅自重开，只在此登记事实。

### §2.1 处置（CODE-TIER §2.1 设计时线 500）

本批改动的代码档按**改前长度**量：`shared.mjs` 改前 502 内容行（`> 500`），其余四档均 `≤ 500`。

`shared.mjs` **不拆**，理由：本批对它的净改动是**再加一行再导出**，越线在改前即已成立、幅度 2 行，不因本批新增；它已是抽走 glob 方言后的 catch-all 工具集合，内部没有单一内聚切点 —— 按主题切开要搬走一组互不相关的函数、波及仓内 63 个导入方，那是独立的重构议题，塞进这笔只改文案分叉的批属于加戏。

**登记为独立候选**：`shared.mjs` 越过设计时线（未过收口线），建议另开一批按主题切分。

机读清单里的 `—` 只表示「不过收口线（800）、机器不要求方案」，**不表示 §2.1 未越线**；`shared.mjs` 越了 §2.1，处置即本节。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

| # | 严重度 | 状态 | 证据 |
|---|---|---|---|
| 1 | 🟡（可选，不在本批必修） | New | `thincoder-core/agent-tools/doc-graph.mjs` 的 `runWorkspaceFanout` 预检 `if (hasGlob) {`（只读 `firstAbsoluteGlobPattern(args.glob)`）∥ `thincoder-core/doc-graph/outline.mjs` 的 `queryOutline` 便捷路由 `/[*?{\[]/.test(sectionQuery)` → `effectiveGlob = sectionQuery` → `throw absoluteGlobRejection(absPart)`；两处之下同一句被 `catch` 印成 `（该子仓查询失败：` 按子仓各出一行 |
| 2 | 🔵 | New | 批档 §2 机读清单 `thincoder-core/tools/shared.mjs` 行第二列 `—`（占位语义 `两条线都不越写 —`）∥ `docs/core/standards/CODE-TIER.md` §2.1「设计席自觉判断，并在过程记录里写下处置」；读数按 `batch-tier-gate.mjs` 的 `countContentLines` 量得越过 500（§2.3 把这条线排除在评审环节之外，故只报不判） |

VERDICT: pass
计数：🔴 0 · 🟡 1（可选）· 🔵 1

### 轮次 2（评审子代理）

| # | 严重度 | 状态 | 证据 |
|---|---|---|---|
| 1 | 🟡（可选） | Fixed | `thincoder-core/agent-tools/doc-graph.mjs` 的 `runWorkspaceFanout` 预检已扩为 `if (hasGlob || (!hasPaths && hasQuery && looksLikeGlob(args.query))) {`，随后 `const absPattern = firstAbsoluteGlobPattern(hasGlob ? args.glob : args.query)` 与 `if (absPattern) throw absoluteGlobRejection(absPattern)` —— 抛点仍在扇出循环之前，glob 形 `query` 不再退化成每子仓一行；glob 形判据单源 = `thincoder-core/tools/glob-dialect.mjs` 的 `looksLikeGlob`（`shared.mjs` 再导出），`outline.mjs` 便捷路由与 `doc-graph.mjs` 空仓判同引它。本轮无执行工具，未复跑批次单测（静态核实修复形与抛点位置） |
| 2 | 🔵 | Fixed | 批档 §2「§2.1 处置（CODE-TIER §2.1 设计时线 500）」已写下处置：`shared.mjs` **不拆**，理由：本批对它的净改动是**再加一行再导出**，越线在改前即已成立、幅度 2 行，不因本批新增；并写明「机读清单里的 `—` 只表示「不过收口线（800）、机器不要求方案」，**不表示 §2.1 未越线**」—— `docs/core/standards/CODE-TIER.md` §2.1 的「在过程记录里写下处置」已满足 |

VERDICT: pass
计数：🔴 0 · 🟡 0 · 🔵 0（上一轮 2 条均关闭：Fixed 2）

## §4 用户批准（主 agent）
## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



### 实施记录

- **落盘**（编辑回执 7/7）：`glob-dialect.mjs` 加 `absoluteGlobRejection`；`shared.mjs` 再导出它；`doc-graph.mjs` 导入并改用（扇出预检与汇总句两处）；`outline.mjs` 导入并改用（`effectiveGlob` 的绝对形分岔）。
- **盘面回读**（不只信回执）：旧句「已按该仓剥过前缀」全仓 grep **零命中**；`baseNote` 在 `doc-graph.mjs` 命中；`absoluteGlobRejection` 在四个改动档各有命中 —— 这正是上一笔翻车的地方，故本次只信回读。
- **端到端实测**（真跑工具面，非静态阅读）：`context` 扇出 → 只出 `query 按各子仓根解析。`、旧句 `false`；`outline` 扇出 → 三条基准；绝对 glob 在扇出与单仓**同句抛出**。
- **定向单测**（本批）：夹具 = 临时目录下 `projA` / `projB` 各带 `PROJECT-MANIFEST.json` 与 `docs/note.md`；**4/4 pass**。
- `lint`：各改动档 `Syntax OK`。

### 评审轮次 1 之后的再改（轮次 1 判 `pass`，其 🟡 #1 标为可选 —— 已复现并修，故该 `pass` 已失效，已发核验轮）

- **先跑失败侧（复现）**：`outline` 扇出 + `query: "D:/x/*.md"` ⇒ 未抛，回 **5 段**完全相同的「该子仓查询失败」。根因：`outline.mjs` 的便捷路由会把 glob 形 `query` 当 `effectiveGlob`，而扇出预检只看 `args.glob`。
- **修**：`tools/glob-dialect.mjs` 新增 `looksLikeGlob(s)`（`shared.mjs` 再导出）；三处重复的 glob 形判据（`doc-graph.mjs` 的预检与空仓判、`outline.mjs` 的便捷路由）改为引它；预检改为 `hasGlob || (!hasPaths && hasQuery && looksLikeGlob(args.query))`。
- **复证**：同入参现在**一次抛出**同句；相对 glob 形 `query` 仍走空仓汇总、**未误拦**。
- 读数：批次单测 + 图谱集成 **12/12 pass**。

### 核验轮结论

评审轮次 2 判 `pass`：轮次 1 的 🟡#1（预检补洞）与 🔵#2（§2.1 处置）均判 Fixed，无新增必修。附一条残差（`paths: [""]` 下预检与 `outline.mjs` 判据相反），评审判非本修引入、不列条目 —— 已登记在 §2「残差（不掩盖）」。

收口前读数：批次单测 6/6 + 图谱集成 6/6 = **12/12 pass**；盘面回读旧句全仓零命中；端到端四项实测（`context` 扇出 / `outline` 扇出 / 绝对形一次抛出 / 相对形未误拦）。

## §6 验证与收口（父代理）
