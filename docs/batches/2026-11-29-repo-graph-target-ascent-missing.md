# 2026-11-29 · repo-graph-target-ascent-missing
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-29 · 来源 = 用户对话 2026-11-29「开第3批」—— 知识图谱评估分期表第 3 批：P0-3 `target` 上溯 + P1-4 `missing` 边误报。
> 台账 = #66（REPO-GRAPH · 归批）。前情 = 2026-11-29-repo-graph-code-doc-edges.md。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-29
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 6841cd8feebaac3fd71e7b77069c0feb38710398
<§1 模板占位：本批条目 / 关键判据 / 授权口径>
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

**批次任务**（本批 = 知识图谱评估分期表第 3 批）

- **① P0-3 `target` 上溯**：`agent-tools/doc-graph.mjs` 的 `resolveTargetRoot` 现在只做 `resolve(anchor, given)`，不做任何上溯或工作区判定。后果两族：把 `target` 指到项目内子目录（如 `thincoder-core`）会以该子目录为根建图，`files` 路径全变成相对子目录、`.git` 面消失；把 `target` 指到多项目父工作区（如 `D:\teamcode`）会把 5 个子仓当一棵树建图或直接撞冷建阈值。修法：目标目录无项目标记（`PROJECT-MANIFEST.json` / `.git`）时沿祖先链上溯到最近项目根；祖先链也无标记但直接子目录含项目根 ⇒ 除 `overview` 外的动作拒并列出候选子仓（`overview` 保留既有「列子仓清单」行为）；目标不存在 ⇒ 明确报错。
- **② P1-4 `missing` 边只对真断链**：`rebuildEdgesInTx` 对 `doc-path` 解析失败且 `raw` 含 `/` 时无条件落 `state='missing'`，不判盘上是否存在。实测 61 条 missing 里 **8 条指向盘上真实存在的档**（如 `docs/RELEASE.md -> thincoder-core/CHANGELOG.md` 四仓四份、`docs/cli/design/CLI-ENTRY.md -> bin/thincoder.cjs`），它们是被过程档排除 / 被扩展名过滤出图的档，不是断链；另有 4 条 `dst` 越根（如 `AGENTS.md -> ../AGENTS.md`）。修法：落 missing 前先判盘上是否存在该路径，存在则不落（它是「被排除出图」而非断链）；`dst` 越根者不落。

**证据读数（改动前，同连接）**

- `edges WHERE state='missing'` 共 61 条；其中 `existsSync(resolve(root, dst))` 为真 8 条；`dst` 以 `../` 或 `/` 开头 4 条。
- `discoverSubProjects` 与 `resolveProjectRootForFile` 已在 `doc-graph.mjs` 导出，但只有 `queryOverview`（L833）、`getTurnZeroGraphPack`（L1056）、`getMissingReadingPack`（L988）与 `advisor/run.mjs` 在用；`resolveTargetRoot` 一处都没用。
- `resolveDocPath` 已按源档目录解析（`store.mjs` 的 `fromDir` 支），所以「missing 边的 dst 没按源目录解析」不是缺陷，本批不动这一层。

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| `thincoder-core/agent-tools/doc-graph.mjs` | `resolveTargetRoot` 增加上溯与工作区判定；`execute` 把 `action` 传进去做 `overview` 例外。不拆。 |
| `thincoder-core/doc-graph/store.mjs` | `rebuildEdgesInTx` 的 `doc-path` 落 missing 分支前加盘上存在性与越根判定。不拆。 |
| `docs/core/design/REPO-GRAPH.md` | §4 `target` 语义补上溯与工作区拒绝；§3 第 3 步补 missing 只在盘上真不存在时落。 |

**验收对照**（复跑判据）

- ① 子目录上溯：`repo_graph(action="refs", query="thincoder-core/doc-graph.mjs", target="<repo>/thincoder-core")` 必须与不传 `target` 时给出同一档同一读数（同一 `files` 路径口径），证明进了项目根而不是子目录。
- ② 工作区拒绝：`target` = 多项目父目录时，`refs` / `context` / `impact` / `outline` 必须抛错并列出候选子仓；`overview` 仍返回子仓清单。
- ③ missing 误报清零：全量重抽后 `SELECT COUNT(*) FROM edges WHERE state='missing'` 必须比改动前的 61 少，且「盘上存在」子集为 0（改前 8）。
- ④ 单测：`node --test` 本批单测 + 上批两份 core 单测全绿。

**关键决策**

- 上溯只上溯到「最近带项目标记的祖先」，不猜、不跨盘符；祖先链无标记时按「工作区」处理而不是硬造一个根。
- `overview` 保留工作区行为：需求 F4 明写「多项目父工作区自动列子仓清单」，拒绝会砍掉已验收能力。
- missing 边只判「盘上有没有这个档」，不判「它为什么没进图」——后者需要第二套判据，属噪声源。
- 不新增 `state` 取值：`edges.state ∈ {ok, missing}` 是设计 §1 的闭集，本批不改词表。

**上抛项**

- 无（本批不动 schema、不动边词表；`code-cites` 悬空不落 missing 的裁定沿用第 2 批，见设计 §3）。

## §3 设计评审（评审子代理）
**状态行**：评审通过（0 🔴 · 0 🟡 · 1 🔵）



### 轮次 1（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔵 | New | REPO-GRAPH.md §4「`target` 的判根单源 = `resolveQueryRoot`……多项目父工作区只放行 `overview`（列子仓清单，需求 F4），其余四动作拒并列出候选子仓」与同档 §5「让以下两条护栏与显式工具调用在多仓工作区中同样精确落到子仓建图与检索」互相矛盾；当前实现只在 `explicitTarget` 时判根（`agent-tools/doc-graph.mjs`：`const root = explicitTarget ? resolveQueryRootOrThrow(targetAbs, action, mod) : targetAbs`），未显式传时先落子仓再判根。§4 同一句另漏记 `resolveQueryRoot` 尾态（`return { ok: true, root: dir }`），而需求验收 1「均可无 `PROJECT-MANIFEST.json` 直接查询」依赖该态；METHODOLOGY F7-1 要求设计答「当前如何实现」 |

VERDICT: pass

计数：🔴 0 · 🟡 0 · 🔵 1

## §4 用户批准（主 agent）
## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



**实施的档与改动**

- `thincoder-core/doc-graph.mjs`：新增导出 `resolveQueryRoot(absTarget)` —— 目标不存在 ⇒ `reason:"missing"`；目标是档 ⇒ 从其目录起算；目录带 `PROJECT-MANIFEST.json` / `.git` ⇒ 就是它；自己无标记但祖先链上有 ⇒ 最近那个；祖先链也无标记但直接子目录含项目根 ⇒ `reason:"workspace"` + 候选；都不成立 ⇒ 它自己（独立目录照旧开箱即用）。复用既有 `hasProjectMarker` / `discoverSubProjects`，未造第二套标记判据。
- `thincoder-core/agent-tools/doc-graph.mjs`：`resolveTargetRoot` 拆成 `resolveTargetInput`（纯解析）+ `resolveQueryRootOrThrow`（判根/拒绝）；`mod` 动态 import 提前到 outline 之前；显式 `target` 立即判根，未显式传时先保留会话锚让「query 指向子仓内档自动落仓」的既有能力先跑，落不到再判根；`overview` 对工作区放行（需求 F4 列子仓清单）。
- `thincoder-core/doc-graph/store.mjs`：`rebuildEdgesInTx` 的 `doc-path` 落 `missing` 分支加两道判别 —— `dst` 越根不落；盘上已存在该路径不落（它是被过程档/扩展名挡在图外，不是断链）。
- `docs/core/design/REPO-GRAPH.md`：§3 第 3 步把 `missing` 判据收紧为「盘上真不存在 + 不越根」；§4 补 `target` 判根单源 `resolveQueryRoot` 的上溯与工作区拒载语义。

**读数（同连接，无跨连接 WAL 抖动）**

- `edges by kind` = code-cites 831 · doc-cites 1248 · doc-covers 813 · doc-symbol 1447 · imports 4215。
- `state='missing'` = **50**（改动前 61）：盘上存在的误报 **8 → 0**，越根 `dst` **4 → 0**。
- `raw_refs kind='code-cite'` = 1311（未受本批影响）。
- `resolveQueryRoot` 三态实测：子目录 `thincoder-core` ⇒ `{ok:true, root:D:\teamcode\thincoder}`；工作区 `D:\teamcode` ⇒ `{ok:false, reason:"workspace", candidates:[thincoder, thincoder.com, deepseek-harness, docs-audit, thinworker]}`；不存在目录 ⇒ `{ok:false, reason:"missing"}`。
- 工具面实测：`repo_graph(refs, query="thincoder-core/doc-graph.mjs", target="<repo>/thincoder-core")` 按项目根口径返回（`doc-graph.mjs` 1151 行 · 出边 2 · 入边 5），与不传 `target` 同一档同一读数。
- `node --test` 两份 core 单测：16 test / 16 pass / 0 fail / 2421ms。

**中途被单测挡下的一处真缺陷**

- 第一次实现把所有工作区 target 一律拒绝，`2026-11-28-doc-graph-v2-context-pack.test.mjs` 的「多项目父工作区自动落子仓」用例立刻红：既有已验收能力是「未显式传 `target`、`query` 指向子仓内具体档 ⇒ 自动落到子仓根」。改成只对**显式** target 拒载后 16/16 复绿。这是「检查在它该失败的地方跑过」的实例——若只跑新写用例，这条既有契约会被我悄悄砍掉。

**未做与已知面**

- 界面走查未做（VSC / 桌面控制台对工作区拒载报错的可读性）——`unverified`。
- 跨连接读同一 WAL 库时 `code-cites` 计数会短暂读成 0（本批与第 2 批各见一次，同连接复读即恢复 831）；成因未定位，记在 #65-2 相邻面，不在本批处理。
- `not integration-test verified — the parent-side closeout run is the only integration-test run.`

## §6 验证与收口（父代理）

**评审结论与处置**

- 代码评审（`id 7`）：`VERDICT: pass`，7 条 —— Fixed 5（判据谓词与活测试保 `kind=test`、构造期三处截断留总数、判据注释、上一批 §5 读数、上一批 §2 验收行）、Accepted 1（`queryOverview` 三处截断归 P1-5）、Unfixed 1（图谱面四处消费仍用 `code-parsers.isProcessDocPath`，即第 2 批挂的 #65-3，归 P1-7 收尾）。未解决 🔴 = 0。
- 设计评审（`id 8`）：`VERDICT: pass`，1 条 🔵 —— §4 判根句与实现不符（漏「只对显式 `target` 生效」「未显式传时先落子仓」「无标记时以入参目录自身为根」三态）。按文档与代码一致原则改正 §4，未改判据；改后复跑 `doc_check gate` PASS、单测 16/16 绿。

**本批净效果**

- `state='missing'` 61 → 50，其中「盘上其实存在」的误报 8 → 0、越根 `dst` 4 → 0 —— `refs` 的断链反查不再把「被排除出图」误报成「断链」。
- `target` 判根单源化：子目录入参上溯到项目根、不存在明确报错、多项目父工作区除 `overview` 外拒载并列候选、无标记目录照旧开箱即用。
- 既有已验收能力「未显式传 `target` 时 `query` 落子仓」保留 —— 单测在它该失败的地方先红过一次，是这次保留的证据。

**遗留（不在本批，已挂账）**

- `#65-2` 跨连接 WAL 读数抖动（`code-cites` 偶读成 0，同连接复读恢复 831）：成因未定位。
- `#65-3` 图谱面四处仍用 `code-parsers.isProcessDocPath` 正则判据，归 P1-7 收尾。
- `#65-4` 缺「只重建边表」轻路径，改头注需全量重抽约 3 秒。
- 界面走查未做；`not integration-test verified — the parent-side closeout run is the only integration-test run.`
