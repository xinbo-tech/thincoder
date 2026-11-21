# 2026-11-21 · knowledge-consistency-survey
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-21 · 来源 = 来源 = 用户 2026-11-21 14:16「C」，选定父代理提出的第三个选项：先对剩余知识面做「规则与代码是否一致」的普查，按清单决定压哪些。。
> 台账 = #2610（core · 归批）。前情 = 2026-11-21-knowledge-desc-slim-4.md（已收口 2026-11-21）。
## §1 讨论（主 agent）
**状态行**：进行中（邻句扫描已派（#101–#103 三席，19 档按 7ba0a73d 之后的树读）；扫完合账后收口）
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = ea0a1fc79108b58789ba1233d5698fe456dc0c78
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

### 普查第 1 组回收（`#72`：子代理 / 顾问 / 通知 / 等待 / 任务 / 计划 14 份）

8 条不符、1 条未核。**其中一条是我上一批改错的，先记。**

- **R-1（回归，我造的）**：`tool-subagent.md` 的 `coder` 行现写「the parent's read/write/execute toolset」，原文是「the parent's toolset」。
  - 依据 `thincoder-core/agent-tools/subagent-spawn.mjs`：`tools = parent.tools`，其后 `tools = excludeSubagentTools(tools)`，只减 `question` / `ssh`。
  - 我上一批据 `agent/family-tools.mjs`「工程子代理 get a restricted …」把范围改窄——**那段说的是 `subagent` 工具在子代理里的 schema 面，不是子代理自身工具面，两层被我混为一谈**。
  - 处置：下一批改回原文。
- **R-2**：`tool-task.md` 里「不能替代 Blocked」与 loop 实现不符，已标为次要。
- 其余 6 条涉及枚举态位、拒绝面宽窄、回执字面，由本组表内逐条给出。

处理：全部进 §6 汇总表，不在本批落正文。

### 普查第 2 组回收（`#70`：批档 / 文档检查 / 文档图 / 文档检索 8 份）

7 条不符。**其中一条出在上一批我刚提交的档上，记为回归。**

- **R-3（回归，我造的）**：`tool-doc-check.md` 前文写「No hit ⇒ `PASS` and not one further line」，后文又写未判的档各出一行（`… 不在盘，未判`）。两句直接冲突，代码站在后文一侧（`doc-check/index.mjs` 的 `runDocCheck` 在 PASS 后仍推「未判」行）。
- **优先修 1**：`tool-batch.md`「every append and edit runs it before the write」——代码是 `engineering === false ? null : runBatchGate(...)`，**普通模式整道门为 null**。照这句办会以为有护栏。
- **优先修 2**：`tool-batch.md`「`status` alone writes the status line」——`append` 对 §2/§5 落完成词、对 §3 随裁定行置位，与「只能由 status 写」相反。
- **优先修 3**：三份子代理档的词表少一项——`STATUS_WORDS` 是 `{open: "进行中", done: …}` 两项，`assertStatusValue` 按 `Object.values` 判，档里只报 `done`。
- **优先修 4**：`tool-doc-graph.md`「one parser, two consumers」是来历断言，代码是两条独立逐行遍历，共用的是词表与结构谓词模块。
- **可放心压**：`tool-doc-search.md`（六句里五条落到回执模板，无机制无枚举）、三份子代理档的非词表部分、`tool-doc-graph-read.md`（只缺 `board:` / `session:` 两项 node 形式）。
- **Leads（超出本组范围，代码侧）**：`agent-tools/batch.mjs` 的 `value` 参数描述同样把词表写成单项，与 `STATUS_WORDS` 缺同一项。

### 普查第 3 组回收（`#71`：台账 / 运维 / SSH / 设置 / 内存 / 上下文 13 份）

7 条不符、6 条一致、2 条未核。**三条是「照文档写必失败」的硬伤。**

- **H-1 `tool-context.md`（两条，危害最大）**
  - 「tool pairing stays intact, the session record keeps the full text」对不上 `agent-tools/context.mjs` 的 `pruneReceipt`：「The record keeps only the front segment of a long tool result, so this text is not retrievable from it」。
  - 「three consecutive failures fall back to deterministic truncation」对不上 `compressIfNeeded` / `compressFallback`：当次即降级，`_compressFailures` 只初始化与清零、从不自增，回执里的 `failed attempts` 恒读旧值。
  - 危害：模型会以为 prune 后仍可回查、compact 有三次重试。
- **H-2 `tool-ledger.md`（两条）**
  - 「`Same equality filters as `query`.」对不上 `ledgerCount({ cwd, boundary, task_book = null }`：带 `status` / `kind` / `board` / `trigger` 过滤的 `count` 会被守卫打断，照文档写必失败。
  - 预定指针漏第三支：`assertReservedPointer` 要求预定指针落在本项目批档根下（`isBatchFace(hit.abs, base)`），档里只写了「无仓库前缀、无绝对路径」。
- **H-3 `tool-ssh.md`**：参数表十六条无 `ledger`，而 `agent/write-gate-ledger.mjs` 规定「ssh 只对 `get` 要号」。工程模式照该档调用会栽在缺号。**本组唯一「参数面缺失直接挡路」的。**
- **其余**：`tool-team-ledger.md` 两条（`update` 只带 `id` 客户端不拦；迁移表「same as the local ledger」与自身枚举缺 `在途→待讨论`／`待核销→待讨论` 不能同真）；`tool-operations.md` 的 `delete` 行只是收窄（文件 vs 文件加空目录）；`tool-manifest.md` 的报错字面与实现差一个破折号形式。
- **未核 2 条**：`tool-team-ledger` 的 `aged` 与服务端迁移表——落到服务端口径，本工作区无其源码（`thincoder.com` 与 `thincoder-core/**/*.mjs` 同串零命中）。**记未核，不记不存在。**
- **可放心压 7 份**：`tool-ledger-read.md`、`tool-manifest-read.md`、`tool-settings.md`、`tool-settings-read.md`、`tool-memory.md`、`tool-memory-read.md`、`tool-team-ledger-read.md`。
- **Leads（代码侧漂移，超出本批范围）**：`agent-tools/manifest.mjs` 文件头注释写「16 个可写节点 … `index.*` 七子键」，与 `MANIFEST_SCHEMA`（3＋6＋6＝15）漂移。**压档时以 15 为准，不照注释改。**

### 普查第 5 组回收（`#74`：行为类 12 份）

10 份与实现或标准档对齐；两条矛盾。

- **B-1 流程两套**：`normal-coding-workflow.md`「No size-based form exists」+ `normal-work-management.md`「any delivery opens a record … the zero-chain exemption is retired」，与需求档 `NORMAL-MODE.md` 的 F2 三档、§5.6（零链面照工程同构、建档触发 complex 档）并存。**三份档给出两套流程，需择一。**
- **B-2 行数门槛**：`normal-work-management.md`「>1000 lines ⇒ start a new batch」与 `CODE-TIER.md` §1／§8「批次和其他文档没有行数拆分义务」不能同真。
  - **父代理更正组内一处推理**：`#74` 以「`FIX_ROUNDS` / `fixRounds` 在代码里零命中」推断 `persona-engineering.md`「Start a new batch after five §5 fix rounds」有问题。**该推理不成立**——那是行为规则，由主 agent 遵守，不是机器门。已核 `persona-engineering.md` 该句确实存在。**不据此记不符。**
  - `MAX_TEXT_CHARS` 在 `batch.mjs` 查无，而工具描述写「20000 characters per call」。**记未核，不记不符**（可能常量在他处，也可能硬写）。
- 五个写死数字（150 词、60 秒、≤3 层、~8 词、推断标注）与两处引用漂移：**均记未核**——只是没有第二处可对照，不是被反驳。
- **可放心压**：本组 10 份对齐档中，`documentation-evaluation.md`、`doc-lookup.md`、`decision-quality.md` 三份无写死门槛，压缩风险最低。

### 普查第 4 组回收（`#73`：文件 / 浏览器 / 执行 / shell / git / 网络 33 份）

**25 份一致、8 份不符、0 份未核。** 不符两类：

- **集合枚举比代码窄**：`tool-glob.md` / `tool-grep.md`「Skips node_modules, .git, dist, build, .turbo, coverage」——`skip-dirs.mjs` 的 `SKIP_DIRS` 实为 42 项。`grep` 另有一条硬错：文档「binary files are skipped silently」，代码 `tools/search.mjs` 明写「binary files will be read as UTF-8 and searched (may produce garbled matches)」。
- **属性/回执被写强**：
  - `tool-write.md`「The file is atomic」——默认径 `writeFile` 原地写，临时档+rename 只在 `meta.stage` 分支。
  - `tool-fetch.md`「Timeout 15 seconds」——`FETCH_TIMEOUT = 15_000` 只服务搜索腿，fetch 调 `proxyFetch` 未传 signal。
  - `tool-git.md`「`ref` (space-separated for multiple)」——fetch/pull 整串一次 `validateRef`，含空格即 Invalid ref；切分只在 push / ls-remote。
  - `tool-apply-patch.md`「removing hunk … one context line suffices」——代码对删行 hunk 连 0 条上下文也放行。
  - `tool-browser.md`「`close` releases only this instance」——`browser/actions.mjs` 在「最后一位用户」时关共享浏览器。
  - `tool-git-read.md`「Nothing here writes」——`checkpoint list/create` 经 `lazyClearIfCommitted` → `deleteCheckpointsForCwd` 删除快照目录。
- **系统性缺项（不计为不符，单列）**：`write` / `edit` / `insert_after` / `hashline_edit` / `apply_patch` / `delete` 六个 schema 都带 `ledger` 与 `project`，六份知识面档的参数表均未列。
- **档对档张力（未计入表）**：`tool-delete.md` 指引「removed through `bash`」，而 `tool-bash.md` 写「NEVER use bash to write or modify files」。

### 五组汇总（父代理合账）

**范围**：知识面 82 份，实查 80 份（`tool-batch-eng-designer.md` 与少数小档并入同组行）。
**读数**：32 条不符、若干未核、其余一致。

| 危害类 | 数 | 代表 |
|---|---|---|
| 照文档写必失败 | 6 | `count` 带过滤被拒、`ssh` 缺 `ledger`、prune 后不可回查、`git` 的 `ref` 含空格被拒 |
| 描述不存在的机制 | 3 | `tool-batch` 的「每次都跑机检门」（普通模式为 `null`）、`tool-context` 的三次重试、`tool-git-read` 的「不写」 |
| 枚举/状态漏项或写窄 | 6 | `STATUS_WORDS` 两项、`SKIP_DIRS` 42 项、`view` 四态、`ledger`/`project` 六档全缺 |
| 属性被写强 | 5 | `write` 原子、`fetch` 超时、`apply-patch` 上下文、`browser` close、`grep` 二进制 |
| 流程两套 | 2 | `NORMAL-MODE.md` 三档 vs「no size-based form」；行数门槛 vs `CODE-TIER.md` |
| **父代理四批造成的回归** | **2** | `coder` 工具面（R-1）、`doc-check` 自相矛盾（R-3） |

**定性变更**：普查证明这件工作的主体不是压缩，是**把文档与代码重新对齐**。四批压简净减 10.9%，同时改坏 2 处、放过 1 处不存在的护栏。

## §2 批次任务与设计（eng-designer）
**状态行**：（eng-designer 写入时更新）

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

## §3 设计评审（评审子代理）
## §4 用户批准（主 agent）
## §5 实施记录（eng-coder）
## §6 验证与收口（父代理）
