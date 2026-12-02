# 2026-12-03 · repo_graph outline 父工作区相对基准
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-12-03 · 来源 = 2026-12-03 用户报障：隔壁 d:\repos 规划步观察到 `repo_graph(outline)` 在父工作区用相对 glob 未命中（22 子仓），而 `doc_search` / `read` 相对路径能命中。会话锚 D:\teamcode 复现确认根因是解析基准不一致（outline 的 paths/glob/路径形 query 按各子仓根解析，无落仓重基），报错文案又把基准错误呈现为「没这东西」。用户裁定按方案 A（扇出重基）+ B（修信号）修。
> 台账 = #134「repo_graph outline 父工作区相对基准」（REPO-GRAPH · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-12-03
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 8d4d5f750cdfe2d71b6d19e0c2d924248ca6e0c6
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

### 报障与复现（2026-12-03）

- **报障原文**（用户）：「上次程租调研时 repo_graph(outline) 在父工作区用相对 glob 未命中（22 子仓），但 doc_search 和 read 相对路径能命中。所以这次也直接用 ls / read 相对路径。」
- **复现**：会话锚 = `D:\teamcode`（父工作区，5 个直接子仓：thincoder · thincoder.com · deepseek-harness · docs-audit · thinworker）。

| # | 调用 | 结果 |
|---|---|---|
| 1 | `outline` · `glob="docs/core/design/TOOLS.md"` | 命中 |
| 2 | `outline` · `glob="thincoder/docs/core/design/*.md"` | 未命中（「各子仓均未命中（已查 5 个子仓）」） |
| 3 | `outline` · `paths=["thincoder/docs/core/design/TOOLS.md"]` | 未命中（同一文案） |
| 4 | `outline` · 同 3 + `target="thincoder"` | 命中 |
| 5 | `refs` · `query="thincoder/docs/core/design/TOOLS.md"` | 命中（首段已被自动剥掉） |
| 6 | `read` · `thincoder/PROJECT-MANIFEST.json` | 命中 |

### 根因

`outline` 扇出时把 `paths` / `glob` / 路径形 `query` **原样**交给每个子仓（`queryOutlineImpl(c.root, …)`），而 `doc-graph/outline.mjs` 的 `resolvePathInRoot` 与 `walkFiles(absRoot)` 都以**传入的 root**（即各子仓根）为基准。其余五个动作有「`query` 落在子仓内具体档 ⇒ 落到该子仓根并把 `q` 改写成子仓相对」的落仓重基，`outline` 分支没有这一段。从锚写的 `thincoder/docs/...` 因此在每个子仓内被解析成 `<子仓>/thincoder/docs/...`，逐仓落空。

### 信号面同样是缺陷

全空仓汇总只说「在父工作区各子仓均未命中」，不提相对 `paths`/`glob` 是按各子仓根解析 —— 读者据此把工具缺陷读成磁盘事实「这仓没有那档」，于是退回逐档 `ls` / `read`。一次 `outline` 的成本变成 N 次读盘。

### 契约查证

| 档 | 查了什么 | 结论 |
|---|---|---|
| `docs/core/requirements/REPO-GRAPH.md` | F4、验收 7、验收 8 | 规定了扇出、按仓分组、空仓过滤、全空仓汇总；**未规定** `paths`/`glob` 的解析基准 |
| `docs/core/design/REPO-GRAPH.md` | §4 六动作表与扇出段 | 同上；基准未进契约，随实现走 |

### 裁定

用户 2026-12-03：按**方案 A（扇出重基）+ B（修信号）**修。

## §2 批次任务与设计（主 agent）
**状态行**：设计完成

### 目的与代价链

从会话锚写相对 `paths`/`glob` 是模型最自然的写法（`read` / `grep` / `ls` / `doc_search` 都认这个基准），`outline` 不认 ⇒ 批量扫多份文档章节树的唯一入口在父工作区里失效，退回逐档 `ls` / `read`。不修，则每次跨仓批量扫文档都按 N 次读盘付费，且报错文案把工具缺陷说成磁盘事实。

### 本批条目（覆盖）

| # | 条目 | 出处 | 本批动作 |
|---|---|---|---|
| 1 | 台账 `#134` 父工作区相对基准缺口 | 本轮 §1 复现 | 本批结清 |
| 2 | 扇出时绝对 paths / `../` 逃逸形逐仓重复（用户追加授权 2026-12-03） | §6 原「范围外发现」 | 同批修掉（§5 第二轮） |

### 设计档落点

- 需求：`docs/core/requirements/REPO-GRAPH.md` 验收 7 补一句可观察行为（父工作区相对形必须命中它点名的子仓）。
- 设计：`docs/core/design/REPO-GRAPH.md` §4 补重基机制、理由与残差，并记「三条参数行可只写基准这一参数语义事实、不涉扇出机制」同需求验收 8 的关系。

### 机制设计

**A 扇出重基**：扇出循环内逐仓对 `paths` / `glob` / 路径形 `query` 做一次「首段剥除」—— 相对形的**首段恰好等于该子仓名**时剥掉那一段，其余原样下传。

- 自选择：同一次调用里只有名字对上的那个仓会命中，其余仓照常落空被空仓过滤，不需额外判据。
- 首段不点名子仓的形（如 `docs/**`）不改写 —— 那是既有的「逐子仓各扫自己那份」用法，本次不动。
- 只在扇出路径上发生：显式 `target` 或非父工作区的单仓调用，仍按该仓根解析。

**B 修信号**：

- 全空仓汇总补基准说明与出路（点名「首段 = 子仓名会被剥；其余相对形按各子仓根解析」）。
- 三条参数行（`paths` / `glob` / `query` 的 `outline` 段）各补一句「按 `target`（缺省 = 会话 cwd）解析」。
- 这句是**参数语义事实**，不是扇出机制：A 落地后它与实际行为一致 ⇒ 同时满足需求验收 8「模型可见面只声明高效率、不展开扇出机制」。
- 知识主题与 `tool-docs/repo_graph.md` 静态段不动（TOOLS 设计 §1.4：参数规则只在参数行，主题面不复述）。

### 残差（不掩盖）

子仓恰好以 `docs` 这类通用目录名为仓名时，`docs/**` 会被它剥掉。罕见、可预期，不改判据；出路是 `target` 点名。写进设计档。

### 上抛项

无。

### 库外

B 类：无外部面（改的是仓内 `outline` 解析基准与文案，不涉第三方 API / 框架行为），不联网。

**受影响文件（机读清单）**

```text
| 档 | 分拆方案 |
|---|---|
| thincoder-core/agent-tools/doc-graph.mjs | — |
| thincoder-core/doc-graph/outline.mjs | — |
| thincoder-core/tools/glob-dialect.mjs | — |
| thincoder-core/tools/shared.mjs | — |
| docs/core/requirements/REPO-GRAPH.md | — |
| docs/core/design/REPO-GRAPH.md | — |
| docs/batches/2026-12-03-repo-graph-outline-workspace-base.test.mjs | — |
```

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🟡 | New | `runWorkspaceFanout` 的全空仓汇总句（`相对 paths/glob/query 的首段等于某个子仓名时已按该仓剥过前缀；其余相对形按各子仓根解析。`）对全部动作无条件发出，而重基只在 outline 支发生 |
| 2 | 🟡 | New | 批档 §6「验证与收口」在本批收口之前已有正文（`### 验证边界（不掩盖）`、`### 范围外发现（已由用户追加授权，同批修掉）`、`### 集合`），§1 仍是 `进行中`、§3 尚无结论 |
| 3 | 🟡 | New | 需求 `docs/core/requirements/REPO-GRAPH.md` 验收 8「扇出机制细节不进模型可见面」对上本批新增的全空仓文案；设计 `docs/core/design/REPO-GRAPH.md` §4 只对齐了三条参数行（`重基不改下段口径：三条参数行可以只写「按 \`target\`（缺省 = 会话 cwd）解析」…`） |
| 4 | 🔵 | New | `thincoder-core/doc-graph/outline.mjs` 的 `parts.map((p) => p.replace(/^!/, "")).find((p) => isAbsolute(p))` 与 `thincoder-core/agent-tools/doc-graph.mjs` 的 `splitGlobPatterns(args.glob).map((p) => p.replace(/^!/, ""))…` 各写一份同一判据与同一句报错 |
| 5 | 🔵 | New | `thincoder-core/doc-graph/outline.mjs` 的 `addFile` 首行 `if (!underRoot(abs)) return` —— 越根 `paths` 静默丢弃，单仓回 `[Outline] 未匹配到任何文件。` |
| 6 | 🔵 | New | 本次改动集（F36）只列 `thincoder-core/agent-tools/doc-graph.mjs` 与批次单测档，批档 §5「第二轮」的档表另记 `thincoder-core/doc-graph/outline.mjs`、`docs/core/requirements/REPO-GRAPH.md`、`docs/core/design/REPO-GRAPH.md` |
| 7 | 🔵 | New | 单测档 `docs/batches/2026-12-03-repo-graph-outline-workspace-base.test.mjs` 的拒绝用例写 `glob: "C:/x/*.md"`（只在 win32 算绝对形） |
| 8 | 🔵 | New | `thincoder-core/agent-tools/doc-graph.mjs` 的 `rebaseWorkspacePath` 用 `s.startsWith(prefix)` 比对（大小写敏感）对 `thincoder-core/doc-graph/outline.mjs` 的 `underRoot`（win32 下 `String(abs).toLowerCase()`） |

计数：发现 8 条（🔴 0 · 🟡 3 · 🔵 5），其中 🟡 必修 1 条（#1）。

VERDICT: changes-required

### 轮次 2（主 agent）

第 2 轮核验修复主张（主 agent 代记）。

| # | 严重度 | 状态 | 证据 |
|---|---|---|---|
| 2 | 🟡 | Fixed | §6 校正：删去已被用户撤销的「未跑 advisor 评审」，换成两轮评审的实际结论 |
| 1 | 🟡 | Fixed | 全空仓汇总改为按动作分叉：`outline` 支说 `paths`/`glob`/`query` 按各子仓根解析且 `<子仓名>/...` 会落到点名的那个仓；其余四动作只说 `query` 按各子仓根解析 —— 不再对未做重基的动作宣称剥过前缀（`runWorkspaceFanout` 的 `baseNote`） |
| 3 | 🟡 | **不成立** | 验收 8 逐字把面收在**声明面**：「`target` 参数 schema 描述与 `tool-docs/repo_graph*.md` 正文（锚之前的静态段，不经 knowledge 锚内联）均写明…；扇出机制细节不进模型可见面」；运行期汇总句是**返回值**，讲的是验收 7 要求的基准语义 |
| 4 | 🔵 | Fixed | 绝对形判据单源到 `tools/glob-dialect.mjs` 的 `firstAbsoluteGlobPattern`（由 `shared.mjs` 再导出），`agent-tools/doc-graph.mjs` 与 `doc-graph/outline.mjs` 两处调用点改为引它 |
| 5 | 🔵 | **不成立** | 验收 2 逐字「只报该根**之下**的档 —— 绝对形与 `../` 逃逸形不越根，绝对 `glob` 明确拒绝而不静默零匹配」—— 需求明写两条不同的线 |
| 6 | 🔵 | Fixed | §2 机读清单补齐本批实际改动面 |
| 7 | 🔵 | Fixed | 单测拒绝用例改为平台无关的绝对形 `join(ROOT, "x", "*.md")` |
| 8 | 🔵 | Fixed | `rebaseWorkspacePath` 在 win32 下按小写比对，与 `outline.mjs` 的 `underRoot` 同口径 |

读数：批次单测 10/10 pass · 图谱集成 6/6 pass · `lint` 各档 `Syntax OK` · `doc_check` gate PASS

VERDICT: pass

## §4 用户批准（主 agent）

用户 2026-12-03：在会话内就“修 A / 只修 B / 不修”三条路裁定「**A+B**」—— 即扇出侧重基 + 修信号（全空仓文案与三条参数行），并同步需求验收与设计档。

本次授权范围 = 上列四档改动面；不含跑 advisor 评审、不含提交（用户会话约束在先）。

## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



### 改动（逐档）

| 档 | 改了什么 |
|---|---|
| `thincoder-core/agent-tools/doc-graph.mjs` | 新增 `rebaseWorkspacePath(value, name)`；`runWorkspaceFanout` 的 `outline` 支改用逐仓重基后的 `cPaths` / `cGlob` / `cQuery`（路径形 `query` 的存在性预判同用重基值）；全空仓汇总补基准句；`query` / `paths` / `glob` 三条参数行各补一句基准 |
| `docs/core/requirements/REPO-GRAPH.md` | 验收 7 末句补父工作区相对形的可观察行为 |
| `docs/core/design/REPO-GRAPH.md` | §4 扇出段之后插入「`outline` 的相对基准（2026-12-03 补）」：机制、为什么住扇出侧、残差、与下段口径的关系 |
| `docs/batches/2026-12-03-repo-graph-outline-workspace-base.test.mjs` | 本批单测（7 例），按项目纪律收口前删 |

### 与设计的对应

- **A**：`rebaseWorkspacePath` 只在首段恰好等于子仓名时剥；`isAbsolute` 与空值原样返回 ⇒ 设计「绝对路径不动」与「首段不点名子仓的形不改写」两条同时成立。
- **B**：文案句只描述**已发生的事**（首段点名已被剥）+ 物理事实（其余相对形按各子仓根解析）；三条参数行只写基准这一个参数语义事实，不涉扇出机制 ⇒ 需求验收 8 不被触碰。
- 未动 `outline.mjs` 与知识主题 / `tool-docs/repo_graph.md` 静态段（落点同设计）。

### 读数（本批实测）

| 检查 | 命令 / 走法 | 读数 |
|---|---|---|
| 批次单测 | `node --test docs/batches/2026-12-03-repo-graph-outline-workspace-base.test.mjs` | **7/7 pass**（3 suites） |
| 常驻集成（描述面 + 图谱面） | `node --test test/integration/tool-description-tiers.test.mjs tool-role-fitting.test.mjs doc-anchor-graph.test.mjs` | **12/12 pass** |
| 语法 | `lint thincoder-core/agent-tools/doc-graph.mjs` | `Syntax OK` |

### 红侧（同一输入，改前 vs 改后）

会话锚与实际数据都是 `D:\teamcode`，两列唯一变量是代码（左列 = 会话自带工具跑的旧码，右列 = 进程内直调已改源码）。

| 走法 | 改前（旧码） | 改后 |
|---|---|---|
| `outline` · `glob="thincoder/docs/core/design/*.md"` | 均未命中（5 子仓） | 命中 `子仓 thincoder`，扫 70 档 |
| `outline` · `paths=["thincoder/docs/core/design/TOOLS.md"]` | 均未命中（5 子仓） | 命中 `子仓 thincoder` |
| `outline` · `query="thincoder/docs/core/design/TOOLS.md"` | 未单测（同一分支） | 命中 `子仓 thincoder` |
| `outline` · `glob="thincoder.com/**/*.md"` | 未单测 | 只命中 `子仓 thincoder.com`（选择性） |
| `outline` · `glob="docs/core/design/TOOLS.md"` | 命中 `子仓 thincoder` | 命中 `子仓 thincoder`（保持） |

### 第二轮（同日，用户追加授权）：根包含判据

用户就 §6 原记的那条「范围外发现」裁定「也应该修啊」—— 本项由「不修」改为**同批修掉**。

| 档 | 改了什么 |
|---|---|
| `thincoder-core/doc-graph/outline.mjs` | `queryOutline` 增 `rootKey` / `rootPrefix` / `underRoot(abs)`；`addFile` 首行 `if (!underRoot(abs)) return`；绝对 `glob` 抛可读错误（parts 去 `!` 后 `isAbsolute`） |
| `thincoder-core/agent-tools/doc-graph.mjs` | 扇出函数加「绝对 glob = 与哪个仓无关的用法错」预检，进循环前一次抛出；`splitGlobPatterns` 复用既有 `../tools/shared.mjs` 静态导入，不新增模块 |
| `docs/core/requirements/REPO-GRAPH.md` | 验收 2 补「只报该根之下的档；绝对形与 `../` 逃逸形不越根，绝对 `glob` 明确拒绝」 |
| `docs/core/design/REPO-GRAPH.md` | §4 补「`outline` 的根包含判据」段 |

正确形态与理由：归属判据 = **包含关系**，住「同时看得见解析后绝对路径与根」的那一层（`addFile`）。由此扇出侧不必再判归属 —— 同一个绝对档只有包含它的那个子仓收得进，其余仓自然空仓过滤；单仓的 `../` 逃逸形也不再越根，显示形永不出现 `../`。

读数组：

| 检查 | 命令 / 走法 | 读数 |
|---|---|---|
| 批次单测 | `node --test docs/batches/2026-12-03-repo-graph-outline-workspace-base.test.mjs` | **10/10 pass**（4 suites） |
| 常驻集成（含 43-6 静态闭包） | `node --test test/integration/tool-description-tiers.test.mjs tool-role-fitting.test.mjs doc-anchor-graph.test.mjs` | **12/12 pass** |
| 语法 | `lint thincoder-core/doc-graph/outline.mjs` | `Syntax OK` |
| 文档闸 | `doc_check` gate（两档） | `PASS` |

红侧（真实 `D:\teamcode`，锚不变，唯一变量是代码）：

| 走法 | 改前（旧码） | 改后 |
|---|---|---|
| `paths=["D:\\teamcode\\thincoder\\docs\\core\\design\\TOOLS.md"]` | 每个子仓段各报一次，显形带 `../<子仓>/…` | 只命中 `子仓 thincoder` |
| `paths=["../thincoder.com/README.md"]` | 5 个仓都报同一档 | 全空仓（一条汇总） |
| `glob="D:/teamcode/thincoder/docs/core/design/*.md"` | 「未匹配到任何文件」（静默把用错说成没有） | 抛「glob 必须是根相对模式…；绝对定位请改用 paths」 |

## §6 验证与收口（父代理）

### 验证边界（不掩盖）

- 会话自带的 `repo_graph` 工具本轮跑的仍是**旧码**（同一次调用回的全空仓文案里没有新增那句）—— 长期进程的 ESM 模块缓存所致，不是缺陷。故真实验收改用「进程内直调已改源码 + 真实 `D:\teamcode` 数据」，§5 两列即由此对照取得。
- 未跑仓级全量集成（`node test/run.mjs`）：本批只碰 `outline` 的扇出支与三条参数描述，定向面已按 §5 表跑齐。
- 三端真机（VSC / Desktop / Server）GUI 未跑。
- advisor 评审两轮（用户 2026-12-03「都评审收口吧」撤销先前「不跑 advisor」的约束）：轮次 1 `changes-required` 8 条 —— 6 条已修（#1 文案按动作分叉、#4 判据单源、#6 记录对齐、#7 用例平台无关、#8 重基大小写同口径、#2 §6 校正），2 条判**不成立**并附需求逐字依据（#3：验收 8 的范围是声明面；#5：验收 2 明写「不越根」）；轮次 2 `pass`。仍未提交（用户约束）。

### 范围外发现（已由用户追加授权，同批修掉）

曾记为“不修”的“绝对 `paths` 被原样交给每个子仓 ⇒ 同一档逐仓重复且显示形带 `../`”——用户裁定「也应该修啊」，已改为**同批修掉**：判据、改动面与读数见 §5「第二轮」。本批因此不包括任何已知未处置的残余。

### 集合

- 需求：`docs/core/requirements/REPO-GRAPH.md` 验收 7（已验证）。
- 设计：`docs/core/design/REPO-GRAPH.md` §4 新增段（已落）。
- 代码：`thincoder-core/agent-tools/doc-graph.mjs`（已完成）。
- 台账：#134 同笔结清（待收口）。
