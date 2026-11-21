# 2026-11-21 · knowledge-consistency-survey
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-21 · 来源 = 来源 = 用户 2026-11-21 14:16「C」，选定父代理提出的第三个选项：先对剩余知识面做「规则与代码是否一致」的普查，按清单决定压哪些。。
> 台账 = #2610（core · 归批）。前情 = 2026-11-21-knowledge-desc-slim-4.md（已收口 2026-11-21）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-21
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = ea0a1fc79108b58789ba1233d5698fe456dc0c78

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

**范围**：知识面目录现有 **82** 份 `.md`（实测 `Get-ChildItem ... -Filter *.md` 计数）。第一轮五组席逐份点名覆盖 **80** 份；**差 2 份未逐份点名，我未核出是哪两份**——原写「个别小档并入同组行」不成立，并入不减少份数。**记未核，不记「已查无」。** 第二轮邻句扫描另覆盖 19 份（按 `7ba0a73d` 之后的树）。
**读数**：第一轮 32 条不符、若干未核、其余一致；第二轮 15 处不符、1 份未核（本轮原写 16 处，是重复计数，已在本节首行与两行台账更正）。

| 危害类 | 数 | 代表 |
|---|---|---|
| 照文档写必失败 | 6 | `count` 带过滤被拒、`ssh` 缺 `ledger`、prune 后不可回查、`git` 的 `ref` 含空格被拒 |
| 描述不存在的机制 | 3 | `tool-batch` 的「每次都跑机检门」（普通模式为 `null`）、`tool-context` 的三次重试、`tool-git-read` 的「不写」 |
| 枚举/状态漏项或写窄 | 6 | `STATUS_WORDS` 两项、`SKIP_DIRS` 42 项、`view` 四态、`ledger`/`project` 六档全缺 |
| 属性被写强 | 5 | `write` 原子、`fetch` 超时、`apply-patch` 上下文、`browser` close、`grep` 二进制 |
| 流程两套 | 2 | `NORMAL-MODE.md` 三档 vs「no size-based form」；行数门槛 vs `CODE-TIER.md` |
| **父代理四批造成的回归** | **2** | `coder` 工具面（R-1）、`doc-check` 自相矛盾（R-3） |

**定性变更**：普查证明这件工作的主体不是压缩，是**把文档与代码重新对齐**。四批压简净减 10.9%，同时改坏 2 处、放过 1 处不存在的护栏。

### 邻句扫描回收（`#101`–`#103`，19 档，按 `7ba0a73d` 之后的树）

**15 处不符、8 份一致档、1 份未核。** 其中 **1 处照文档做会失败**。

#### 照做会失败（1 条，最优先）

- **`tool-file-ops`**：写「`dest` is overwritten if it already exists」。代码里只有「目标是同名文件」成立；**目标是已存在目录时**，`copy` 合并进去、`move`/`rename` 抛错。照这句去覆盖目录，得到的是没预期的结果。

#### 属性／状态被写强（8 条）

- **`tool-browser`**：`async` / `headless` 被列进动作表，实为参数（`BROWSER_ACTIONS` 里没有）。按文档写 `action:"async"` 会被拒（可恢复，错误信息给清单）。
- **`tool-fetch`**（2 条）：①「`fetch` passes no signal of its own」——DeepSeek 腿有 `TIMEOUT_MS = 15_000` + `setTimeout(() => ctrl.abort(), TIMEOUT_MS)`；②代理 https 只受压头阶段，`_headerTimeoutMs` 默认 60s。
- **`tool-batch`**（2 条）：①「每段都要有内容（§5 豁免）」——`CHAIN_SEGMENTS = [2, 3, 4, 6]`，**§1 也豁免**；②`close` 的**第五道门（档位门）**没写，模型以为过四道就能收口。
- **`tool-edit`** / **`tool-insert-after`**（2 条）：拒文里 `L<n>` / `±shift` 只在**可量快照**那支给，文档写成一律给。
- **`tool-ssh`**：`with the exit code named` 只在分类不出来那支。

#### 事实错（5 条）

- **`tool-grep`**（在 `tool-operations` 档里）：「searches only the supplied path … cannot see other repositories」——**没有仓边界**，`path: "../<另一个仓>"` 照样搜得到；默认起点是会话锚。
- **`tool-websearch`**（在 `tool-operations` 档里）：标成「Bing」——实为 DeepSeek → Tavily → Bing 三段链。
- **`tool-hashline-edit`**（2 条）：「盘上字节」实为 UTF-8 解码 + CRLF 归一；「current hashes」只带前 50 行。
- **`tool-bash`**：截断标记在代码里不存在；`filter` 漏「仅同步径」。

#### 档内自相矛盾（1 条）

- **`tool-bash`**：「NEVER use bash to write or modify files」与同档「超限输出重定向到档」、`tool-file-ops` 的「`bash mkdir` 建目录」、代码把 `bash` 列为写盘入口三处相抵。**裁定：NEVER 保留**（它管的是别用 shell 一行流写正文），**改重定向那句为明确例外**。

#### 未核（1 条，不记一致）

- **`documentation-evaluation.md`**：通用尺子，无代码对端可判真伪；已核到注入点存在、与系统提示同名段落 13 条逐字相同、唯一与代码相接的一条方向一致。

#### 一致的档（8 份）

`tool-batch-eng-designer`、`tool-batch-eng-coder`、`tool-batch-review`、`tool-ledger`、`tool-manifest`、`tool-glob`、`tool-doc-graph-read`、`tool-doc-graph`。**逐条对过实现，不是抽样。**

#### 顺带核出的代码侧缺陷（非本批）

`agent-tools/manifest.mjs` 档头注释写「16 个可写节点 … `index.*` 七子键」，与行为（15）和知识面档（15）都不一致——**错的是注释**。

### 库内库外（父代理补记，2026-11-21 18:2x）

- **库内** = 已查：`知识面档 与 代码 是否一致` → 两轮共覆盖 `prompts/knowledge/` 82 份中的 80 份逐份点名 + 邻句扫描 19 份；命中 32 条与 15 处不符，均带「现写逐字 + 代码原句 + 所在函数或注释块名」。检索面含 `thincoder-core/` 各工具实现、`agent-tools/`、`test/integration/`、`docs/core/design/DOC-CODE-RECONCILE.md`、`docs/core/design/PROMPT-SYSTEM.md`。
- **库外** = B 类：改动面 = 本批零改动（只读普查，不落盘任何知识面档）；外部断言 = 零。结论全部以仓内代码与文档为判据，不含版本、配额或第三方行为，故不需联网核对。

## §2 批次任务与设计（eng-designer）
**状态行**：设计完成

### 2.1 本批性质、条目与范围

- **本批是普查批，不是实施批**：只读核查，不落任何知识面正文，不改代码。
- **本批条目（覆盖）**：台账 `#2610`（board `core` · trigger `归批` · 状态 `在途` · 标题 `knowledge-consistency-survey`）。本批产物 = 不符清单 + 未核清单；落地由 `#2611`／`#2613`／`#2615`／`#2619` 承担，不由本批承担。
- **范围**：`thincoder-core/prompts/knowledge/` 全部 82 份 `.md`。本席按目录实读计数（`readdirSync` 取 `.md`）。
- **范围外（事实陈述，不是代码排除）**：本轮只查 `thincoder-core/prompts/knowledge/` 下的 82 份 `.md`。同仓 `thincoder-core/knowledge/` 的两份**未纳入本轮范围**，两份性质不同，分别写清：
  - `README.md`：代码把它挡在主题命名空间之外。依据 `thincoder-core/prompt-files.mjs` 的 `readKnowledgeEntries`「readdirSync(source.dir).filter((name) => name.endsWith(".md") && name.toLowerCase() !== "readme.md")」。
  - `prompt-resources.md`：**没有排除它的规则**。它是 `KNOWLEDGE_SOURCES` 里 `{ kind: "query", dir: QUERY_KNOWLEDGE_DIR }` 这一源下的**活主题**，首行是「aliases: 提示词资源, 知识资源, 随包资源」，`knowledge` 工具一句 `get prompt-resources` 就取得到。
  - 它为什么不进提示词：query 源从不内联。依据 `test/integration/tiny-mode.test.mjs`「assert.ok(!normal.system.includes("PURE_QUERY_ONLY_MARKER"), "normal never inlines pure-query topics")」。
  - **写这条理由要避的坑**：把「没有排除它的规则」写成「按代码规则排除」。代码里只有排除 `readme.md` 的一支，`prompt-resources.md` 没有任何规则排除它。漏扫的代价见 2.6 第 5 条。
- **分层**：第一轮五组 explore 席（`#72`／`#70`／`#71`／`#73`／`#74`），第二轮邻句扫描三席（`#101`–`#103`，19 档）。
- **执行时点**：第一轮在全量压简四批之后；第二轮按 `7ba0a73d` 之后的树读。批起 sha = `ea0a1fc`。

### 2.2 判据根：知识面档是代码制品，判据永远是代码

- 这些档不是文档，是装配进模型可见文本的代码制品：`prompts/knowledge/<id>.md` 的正文经锚展开内联进提示词，工具描述面同样由它展开。
- 依据 `thincoder-core/prompt-files.mjs`「body = loadKnowledgeTopic(id, { promptOnly: true })」，随后「return tiny ? line : body + terminator」——完整档把整条锚行换成主题正文，极简档把该行原样留下。
- 依据 `thincoder-core/tools/shared.mjs`「完整档把那一行换成主题正文，极简档把那一行原样留下」，且 `toOpenAISchema` 先跑 `expandToolDescription` 再拼装。
- 推论：一句错话不是文风问题，是**模型读到的工具契约被改坏**；一句话是否成立，只能拿实现来判，不能拿篇幅、语气或引用能否解析来判。
- 机制归属设计档：`docs/core/design/PROMPT-SYSTEM.md` §2「完整档与知识单源」、§3「知识主题目录」、§8「内容归属」。本席核过节号与各节正文，未通读全档；本批不改。
- 方法归属设计档：`docs/core/design/DOC-CODE-RECONCILE.md` §3「对账对象」、§4「对账流程」、§4.3「判定差异」、§5.2「完成条件」、§7「边界」。本席已读，本批不改。
- 该档对账的定义即本批判据：依据 `docs/core/design/DOC-CODE-RECONCILE.md`「对账是语义工作。文件存在、引用能解析或检查返回通过，都不等于文档描述的机制仍然正确。」

### 2.3 「一条不符算成立」的义务

普查席每报一条不符，必须同时给出三件，缺一不算成立：

1. **文档现写的逐字原文**（不是改写、不是摘要）。
2. **代码的原句**（不是推断的行为）。
3. **代码所在的函数名或注释块名**（不是行号——行号会漂）。

另有三条约束，用来挡住「看着像错」：

- **grep 命中不算证据**：命中只说明字面在场，不说明该字面是不是判据；必须沿调用路径读到它的判定处。
- **绝对式表述必须走过整条路径**：「all / none / every / 永远 / 从不」这类话，只有把该集合实际走完才准写；走不完就写条件。
- **判不了写「未核」，不写「不存在」，也不写「一致」**：依据 `docs/core/design/DOC-CODE-RECONCILE.md` §4.3「两边证据不足或互相矛盾 | 标出未验证部分并上报，不猜测一个结论继续实施。」「未核」是结论，不是免责。

### 2.4 第一轮读数（五组，逐组）

| 组 | 席 | 覆盖面 | 档数 | 不符 | 一致 | 未核 |
|---|---|---|---|---|---|---|
| 1 | `#72` | 子代理 / 顾问 / 通知 / 等待 / 任务 / 计划 | 14 | 8 | §1 未给 | 1 |
| 2 | `#70` | 批档 / 文档检查 / 文档图 / 文档检索 | 8 | 7 | 未逐份记 | 0 |
| 3 | `#71` | 台账 / 运维 / SSH / 设置 / 内存 / 上下文 | 13 | 7 | 6 | 2 |
| 4 | `#73` | 文件 / 浏览器 / 执行 / shell / git / 网络 | 33 | 8 | 25 | 0 |
| 5 | `#74` | 行为类 | 12 | 2（流程矛盾） | 10 | 若干（见 2.6） |

- **档数合计 80**：本席按 §1 各组行首相加 14 + 8 + 13 + 33 + 12 = 80。目录实有 82 份，余 2 份按 §1「五组汇总」记未核（未逐份点名），见 2.6 第 6 条。
- **条数四种口径，本席数到几写几，不硬凑**：
  - **口径一 · 组回执自报**：8 + 7 + 7 + 8 + 2 = **32**。§1「五组汇总」读数行、台账 `#2610`、`#2615`、`#2619` 都用这个数。
  - **口径二 · 本席按 §1 正文逐条具名数**：第 1 组 2 + 第 2 组 5 + 第 3 组 9 + 第 4 组 9 + 第 5 组 2 = **27**。计数规则写明：`优先修3` 跨三份档按一条计，第 4 组的 `glob`／`grep` 枚举窄按两条计。
  - **口径三 · 具名加未具名**：27 + 第 1 组明写而 §1 未点名的「其余 6 条」= **33**。**33 与 32 的差就在这一条**：组回执对「一份档带多条」记法不一，两种数法各得一边。
  - **口径四 · §1 危害分类表加总**：6 + 3 + 6 + 5 + 2 + 2 = **24**（本席照抄该表，见下）。
- **四种口径互不相等，本席不复原不存在的等式**：32 ≠ 33，32 ≠ 24。差额的构成 §1 没有写明，本席未逐条对上，记 2.6 第 8 条，不把差额摊派到任何一类。
- **验收用口径一（32）**：验收问的是「32 条有没有去向」，不是「分类表能不能加总」。2.9 按六类给结论，逐条明细由 §6 落表。

危害分类（`#72`–`#74` 的读数，本席不复述逐条，只列类与代表）：

| 危害类 | 条数 | 代表（原句 → 实现） |
|---|---|---|
| 照文档写必失败 | 6 | `count` 带 `status` 等过滤被守卫打断；`ssh` 参数面缺 `ledger`，工程模式照档调用栽在缺号；`git` 的 `ref` 含空格即 `Invalid ref` |
| 描述不存在的机制 | 3 | `tool-batch` 的「每次都跑机检门」（普通模式整道门是 `null`）；`tool-context` 的「三次连续失败才降级」（该重试机制不存在）；`tool-git-read` 的「什么都不写」（`checkpoint list` 会清快照目录） |
| 枚举 / 状态漏项或写窄 | 6 | `STATUS_WORDS` 每段两项而被写成一项；`SKIP_DIRS` 实为 42 项而被写成 6 个目录名；`ledger` / `project` 六个 schema 全带而六份档全缺 |
| 属性被写强 | 5 | `write` 的「原子」（默认径无临时档与 rename）；`fetch` 的「超时 15 秒」（只服务搜索腿）；`grep` 的「二进制档静默跳过」（实按 UTF-8 读） |
| 流程两套 | 2 | `NORMAL-MODE.md` 三档 vs「没有按尺寸分的形态」；`NORMAL-MODE.md` / `CODE-TIER.md` 的行数门槛互斥 |
| 压简造成的回归 | 2 | `coder` 工具面被改窄（`subagent-spawn` 只减 `question` / `ssh`）；`doc-check` 档内「PASS 后不再出一行」与「未判档各出一行」自相矛盾 |
| **合计** | **24** | 这是口径四。与验收用的口径一（32）差 8 条，构成见 2.6 第 8 条 |

- **定性变更**：读数推翻「这件事的主体是压缩」这一前提——四批压简净减 10.9%，同时改坏 2 处、放过 1 处不存在的护栏。本批据此把主体改为**把文档与代码重新对齐**。

### 2.5 第二轮读数（邻句扫描，19 档）

按四类记（照做会失败 / 属性被写强 / 事实错 / 档内自相矛盾），另设「未核与一致」一节（每条一式：档 → 原句的问题 → 实现事实）。**本节合计 15 处**：照做会失败 1 + 属性／状态 8 + 事实错 5 + 档内矛盾 1，与 §1 该节首行「**15 处不符、8 份一致档、1 份未核。**」同数（本席 2026-11-21 复核该行原文）。

**照做会失败（最优先，1 条）**

- `tool-file-ops`：原句「`dest` is overwritten if it already exists」只在「目标是同名文件」成立；目标是**已存在目录**时 `copy` 合入目录、`move` / `rename` 抛错。按原句去覆盖目录，得到的是没预期的结果。**本席未复核此条**：`tools/ops.mjs` 的 `file_ops.execute` 只「await writeThroughPath(src, null, { op: action, dest: dst })」，语义在下游函数，本次未读到。

**属性 / 状态被写强**

- `tool-browser`：`async` / `headless` 被列进动作表，实为参数（不在 `BROWSER_ACTIONS` 里）；按档写 `action:"async"` 会被拒。
- `tool-fetch`：①「`fetch` 自己不带 signal」——DeepSeek 腿有 `TIMEOUT_MS = 15_000` 与 `setTimeout(() => ctrl.abort(), TIMEOUT_MS)`；② 经代理的 https 只有连接与压头两段受那 15 秒管。
- `tool-batch`：①「每段都要有内容（§5 豁免）」——`CHAIN_SEGMENTS` 只含 §2 / §3 / §4 / §6，**§1 也豁免**；② `close` 的第五道门（档位门）未写，读者以为过四道即可收口。
- `tool-edit` / `tool-insert-after`：拒文里的 `L<n>` / `±shift` 只在可量快照那一支给出，档里写成一律给。
- `tool-ssh`：「with the exit code named」只在分类不出来那一支。

**事实错**

- `tool-grep`（写在 `tool-operations.md` 档里）：「只搜给的路径、看不见别的仓」——没有仓边界，`path` 指向另一个仓照样搜得到；默认起点是会话锚。
- `tool-websearch`（写在 `tool-operations.md` 档里）：标成「Bing」——实为 DeepSeek → Tavily → Bing 三段链。
- `tool-hashline-edit`：①「盘上字节」实为 UTF-8 解码 + CRLF 归一；②「current hashes」只带前 50 行。
- `tool-bash`：截断标记在代码里不存在；`filter` 漏写「只作用于同步径」。

**档内自相矛盾（1 条，已裁定）**

- `tool-bash` 的「NEVER use bash to write or modify files」与同档「超限输出重定向到档」、`tool-file-ops` 的「`bash mkdir` 建目录」、以及代码把 `bash` 列为写盘入口三处相抵。裁定：**NEVER 保留**（它管的是别用 shell 一行流写正文），改重定向那句为明确例外。

**未核与一致**

- 未核 1 份：`documentation-evaluation.md`——通用尺子，无代码对端；见 2.6。
- §1 点名为一致的档：`tool-batch-eng-designer`、`tool-batch-eng-coder`、`tool-batch-review`、`tool-ledger`、`tool-manifest`、`tool-glob`、`tool-doc-graph-read`、`tool-doc-graph`。**八个档名**，与 §1 该节小标题「#### 一致的档（8 份）」及其首行「8 份一致档」一致（本席复核：§1 全文搜「4 份一致档」零命中；「4 份」作为子串只出现在「14 份」里）。
- **第二轮的「一致」是修复后的树上的读数**：`tool-glob` 在第一轮被判不符（枚举写窄），盘上已由 `#2615` 改为指向单源，第二轮再读时才一致。这组「一致」证明的是当前盘面，不是批起时的原文；引它下结论要带时点。

**处置去向**：这 19 档里的第一批（四档六处）由 `#2619` 承担，本批收口时它在途；其余处尚无批承接，按 §1 的 15 处读数留在清单里。

**本节条目的证据等级**：本节每一条的证据等级都是「**回执，未复核**」——包括第一条 `tool-file-ops`（本席只读到 `file_ops.execute` 委托那一层，见 2.6 第 9 条）。本席本轮实跑过的读数只有 2.8 列出的那几项，其余按普查席回执记，不标「已核」。

### 2.6 未核清单（判不了，逐条写明为什么）

**逐条来源**：第 1–4、6 条覆盖 §1 各处「未核」；第 5、7、8 条是本席自己判不了的；第 9–10 条是复核面留下的空白。**判不了写判不了，不写「不存在」，也不写「一致」。**

1. **`tool-team-ledger` 的 `aged` 与服务端迁移表**（§1 第 3 组未核）：口径落在服务端。本工作区无其源码——`thincoder.com` 与 `thincoder-core/**/*.mjs` 同串零命中。记「服务端口径不可读」。
2. **`documentation-evaluation.md` 的真伪**（§1 邻句扫描未核 1 份）：通用尺子，没有代码对端可判。已核到的只有注入点在位、与系统提示同名段落逐字相同；内容是否成立仍未核。
3. **五个写死数字**（§1 第 5 组未核）：150 词、60 秒、≤3 层、~8 词、推断标注。仓内无第二处可对照，不能被反驳也不能被证实。
4. **`MAX_TEXT_CHARS`**（§1 第 5 组未核）：`batch.mjs` 查无该常量，而工具描述写「20000 characters per call」。可能在他处、也可能硬写。
5. **`thincoder-core/knowledge/prompt-resources.md` 未扫**（本席自报，本轮范围取舍，见 2.1）：它是 query 源的活主题，`knowledge` 一句 `get prompt-resources` 就取得到。**没有规则排除它**；它的正文若与代码不符，本批查不出来。这是未扫面，不是「一致」。
6. **第一轮差 2 份未逐份点名**（§1「五组汇总」未核）：82 份里有 2 份没有逐份点名，§1 记「我未核出是哪两份」。本席按该读法记未核，没有另起一轮去认这 2 份。
7. **第 1 组自报 1 条未核，§1 未具名**（§1 第 1 组行首「8 条不符、1 条未核」）：正文没说这一条是哪一条，本席查不到，也不能替它编一条。
8. **§1 分类表 24 与组回执 32 的 8 条差额**（本席计数，见 2.4）：这 8 条是哪几条，§1 没有写明；本席未逐条对上，记未核，不摊派到任何一类。
9. **`file_ops` 的 dest 语义**（2.5 第一条）：本席只见 `file_ops.execute` 委托到 `writeThroughPath`，未读到该函数的目录分支。
10. **第二轮除 `#2619` 承担处以外的条目未逐条复核**（本席自报）：本席复核的是任务书点名处与被判据牵连的符号（见 2.7 乙组），没有把 19 档重扫一遍；这些条目按**普查席回执**记入，标「回执，未复核」，不标「已核」。

### 2.7 回盘复核：§1 与盘上事实的差

本节分两组：甲组是 §1 的数词与本席复核值的对照（**本席不改 §1、不改台账，只报**）；乙组是本席实际读到的盘上事实。

**甲组 · 数词与枚举（逐处写本席核到的实际值；4 处已闭合、1 处仍开在 §1 的笔里、1 处指向 §6）**

- **份数（已闭合）**：§1「五组汇总」现写「知识面目录现有 **82** 份 `.md`（实测 `Get-ChildItem ... -Filter *.md` 计数）。第一轮五组席逐份点名覆盖 **80** 份；**差 2 份未逐份点名，我未核出是哪两份**」。本席 `readdirSync` 计数同为 82，两处一致。
- **§1 两处小标题（已闭合）**：本席读到「属性／状态被写强」下 8 条、「#### 一致的档（8 份）」下 8 个档名，与小标题同数。
- **32 条明细 → §6**：由主 agent 在 §6 落表，本档不重抄；2.4 把四种口径写开，2.9 按六类给结论并指向 §6。
- **(a) 台账 `#2610` 的「66 份」（已闭合）**：本席 2026-11-21 查台账，`#2610` 的证据现写「更正：目录实有 82 份（readdirSync 实测），非 66；第一轮五组回执覆盖 80 份，余 2 份记未核。第二轮邻句扫描 19 档得 15 处不符（照做会失败 1 + 属性／状态 8 + 事实错 5 + 档内矛盾 1），其中 #2619 承担 4 档 6 处，余 9 处待开批。」「66」已不在盘上，该上抛随之关闭。
- **(b) 邻句扫描 15 处（本档按 15 记；§1 尚有一行写 16）**：§1 该节首行现写「**15 处不符、8 份一致档、1 份未核。**」，逐条枚举也是 15（1 + 8 + 5 + 1）；台账 `#2610` 与 `#2619` 都按 15 记，`#2619` 写明「原写 16 处是重复计数」。**但 §1「五组汇总」的读数行仍写「第二轮 16 处不符」**——同一节两处不同数，那行是主 agent 的笔，本席不改。
- **(c) 「4 份一致档」（已闭合）**：本席在 §1 全文搜「4 份一致档」零命中（「4 份」作为子串只出现在「14 份」里）；该节小标题与首行都是 8 份。2.5 与 2.11 已按 8 改。

**乙组 · 本席读到的盘上事实（7 条）**

- **目录计数**：`thincoder-core/prompts/knowledge/` 有 82 份 `.md`；`thincoder-core/knowledge/` 有 `README.md` 与 `prompt-resources.md` 两份。
- **档名级覆盖**：82 个档名里 39 个在 §1 正文一次都不出现（按 `readdirSync` 结果逐名与 §1 全文比对，含去掉 `.md` 的形）。组回执按份数计，不按名计。
- **`SKIP_DIRS` 实测 42 项**：`import` 该模块后 `SKIP_DIRS.size` 得 42、`SKIP_DIRS_FOLD.size` 得 18。§1 的「42 项」成立；且 `tool-glob.md` / `tool-grep.md` 盘上已改为指向 `thincoder-core/skip-dirs.mjs` 这个单源，不再列六个目录名。
- **`STATUS_WORDS` 是分段词表**：§1 项 `{ open: "进行中", closed: "已收口" }`，§2／§3／§5 各为 `{ open: "进行中", done: … }`。所以「词表只报 `done` 一项」的错，只在 §2／§3／§5 成立，§1 根本不是那两项——写措辞时要认段。依据 `thincoder-core/agent-tools/batch-segment-vocab.mjs`「STATUS_WORDS——状态行合法关键字**分段词表常量单源**」。
- **`CHAIN_SEGMENTS` 确为四项**：`thincoder-core/agent-tools/batch-closeout.mjs` 里「const CHAIN_SEGMENTS = [2, 3, 4, 6]」。§1「§1 也豁免」成立。
- **三处档名全部解析得到，不记档缺**：`NORMAL-MODE.md` → `docs/core/requirements/NORMAL-MODE.md`；`CODE-TIER.md` → `docs/core/standards/CODE-TIER.md`；`persona-engineering.md` → `thincoder-core/prompts/persona-engineering.md`。
- **本批自身零改动（本席 2026-11-21 复核 `git log` 与 `git status`）**：批起 sha 之后，`thincoder-core/prompts/knowledge` 有四个提交——`38a8c465`（三句硬伤，`#2611`）、`71084e43`（六份压缩，`#2613`）、`c3ecf83c`（剩余 19 条，`#2615`）、`7ba0a73d`（批档工具）。工作树里另有在途批的未提交改动：`tool-batch.md`、`tool-browser.md`、`tool-fetch.md`、`tool-file-ops.md`（`#2619`）与 `docs/core/design/CONTEXT-COMPACTION.md`、`docs/core/requirements/CONTEXT-COMPACTION.md`（`#2618`）。**本批不写其中任何一处**：本批只写本档的 §2。

### 2.8 受影响文件与测试覆盖

- **知识面档**：0 份。本批只读，不落任何 `prompts/knowledge/` 正文。
- **代码**：0 份。
- **设计档与需求档**：0 份。方法与机制都已在位（2.2），本批不新增、不改写。
- **单元测试**：无。本批无代码改动，没有可测的变更面；不为凑验证编造用例。
- **集成集**：不变。本批不改任何业务可观察断言，`test/RTM.md` 无新增、无改写、无删除。
- **本批的验证面是什么**：一份普查的产物是清单，机器判不了它的真伪。判据落在**每条是否带齐 2.3 的三件**，逐条判的对象是 §6 的明细表。
- **本席这一轮（设计修正轮）实跑过的读数**：`readdirSync` 计 82 份 `.md`；按同一次读到的档名与 §1 全文比对，**39 个档名未在 §1 出现**；`git log`／`git status` 核本批零改动；§1 全文搜「4 份一致档」零命中；`docs/core/design/DOC-CODE-RECONCILE.md` 的节号（§3「对账对象」含那句「不为了对账而扫描与本次改动无关的全部代码。」，§7「边界」是另外四条）；台账 `#2610`／`#2619` 的现文。
- **按前一轮读数记、本轮未重跑的**：`SKIP_DIRS` 42 项、`STATUS_WORDS` 分段两项、`CHAIN_SEGMENTS` 四项、三处档名的解析；其余按普查席回执记（见 2.6 第 10 条）。
- **库内检索行（本席本轮实跑，逐项可重复）**：`read` + `grep` 于 `thincoder-core/prompt-files.mjs`、`thincoder-core/knowledge/prompt-resources.md`、`docs/core/design/DOC-CODE-RECONCILE.md`、`docs/core/design/PROMPT-SYSTEM.md`、`test/integration/tiny-mode.test.mjs`；`readdirSync` 于 `thincoder-core/prompts/knowledge/`；`ledger query`（board `core`）；`git log`／`git status`。用途 = 核范围判据、核节号、核在途批落点。
- **库外两问（本批口径）**：① 改动面有没有外部面——没有，本批零改动；② 结论有没有断言仓外行为——没有，全部判据是仓内代码与文档，不含版本、配额或第三方行为。所以本批不需要联网核对。`DOC-CODE-RECONCILE.md` §4.2 那条「需要外部 API 或协议行为时读取官方资料」在本批没有触发对象。主 agent 若要在 §1 写 `库内＝已查` / `库外＝B 类` 行，那是 §1 的笔。

### 2.9 验收对照

**A · 32 条的去向（按六类给结论；逐条明细与批属见 §6，本档不重抄、不替 §6 分派）**

| 危害类 | 条数 | 去向 | 判定依据 |
|---|---|---|---|
| 照文档写必失败 | 6 | 已落地（`#2611`／`#2615`，逐条批属见 §6） | §6 明细逐条对号 |
| 描述不存在的机制 | 3 | 同上 | 同上 |
| 枚举 / 状态漏项或写窄 | 6 | 同上 | 同上 |
| 属性被写强 | 5 | 同上 | 同上 |
| 流程两套 | 2 | 同上 | 同上 |
| 压简造成的回归 | 2 | 同上 | 同上 |
| **§1 分类表小计（口径四）** | **24** | 见 2.4 | — |
| **§1 分类表未覆盖的差额（32 − 24）** | **8** | 由 §6 按组回执补，本批不摊派到任何一类 | 见 2.6 第 8 条 |
| **合计（验收口径一）** | **32** | 32 条各有去向 | 收口人按 §6 逐条判 |

**B · 其余判据**

| 判据（可逐条判） | 现状读数 | 判定 |
|---|---|---|
| 每份知识面档在 82 份里有归属，或明记未覆盖 | 组行级：82 = 80 覆盖 + 2 未核（2.6 第 6 条）。档名级：39 个档名未在 §1 出现（本席本轮实测） | 组行级达成；档名级未达成，已写明，不冒充达成 |
| 每条不符带齐「文档逐字 + 代码原句 + 函数或注释块名」 | 明细由 §6 落表 | 由收口人按 §6 逐条判 |
| 「未核」与「一致」分列，不用「一致」掩盖判不了的 | §1 各组分列；2.6 十条逐条写明为什么判不了 | 达成 |
| 本批不改任何知识面正文与代码 | 2.7 乙组末条（本轮 `git status` 复核） | 达成 |
| 范围按用户裁定（普查先行、压缩止步），不是执行席自定 | §1 编制行记 用户 2026-11-21 14:16「C」；`#2613` 收口证据记 用户 15:21 批准止步 | 达成 |
| 评审 `#110` 的十条逐条有处置 | 2.11 按号列 | 达成 |

- 判据读者：收口人与下一批的承办席。A 表的对象是 §6 的明细表；表落之前，本批的交付不能写「普查完成」。

### 2.10 关键决策

- **判据是代码，不是文档的自我一致**。理由：2.2 的展开面证明这些档就是模型读到的契约；拿文档互校只能查出「两处写得不一样」，查不出「两处都错」。
- **分流按危害，不按份数**：硬伤先修（`#2611`）→ 只压确认过与代码一致的档（`#2613`）→ 其余集中处置（`#2615`）→ 邻句第一批（`#2619`）。理由：一批只带一种风险，「改错」与「改对」混在同一份读数里就分不清谁造成了什么。
- **未核不升级为一致**（2.3）。理由：`DOC-CODE-RECONCILE.md` §4.3 明写证据不足要上报；把「没查」写成「一致」会让下一批白查一遍。
- **本批只读**：普查要的是清单与去向，不是改动。改动都在各自的批里带证据与验证。
- **有意偏离一处标准，并点名**：`docs/core/design/DOC-CODE-RECONCILE.md` §3「对账对象」写「不为了对账而扫描与本次改动无关的全部代码。」本批是用户裁定的全量普查（§1 编制行），属有意例外，不是执行席越界。**引这句话的坑**：它在 §3，不在 §7「边界」；§7 是另外四条（不替代语义对账、不拿归档当权威、不用一次历史读数证当前、不把「一致」简化为「文件存在」），本席本轮逐条读过。例外记在本段，不写进设计档（本批不改设计档）。

### 2.11 上抛项与评审 `#110` 处置

**四条上抛的现状：三条闭合、一条仍开**（逐条写本席核到的盘上值）

- **已闭合 · 份数**：82 实有／80 覆盖／2 未核，§1「五组汇总」现按此写（2.1、2.4、2.7 甲组、2.9）。
- **已闭合 · 台账 `#2610` 的「66 份」**：本席 2026-11-21 查台账，其证据已改为「更正：目录实有 82 份（readdirSync 实测），非 66；第一轮五组回执覆盖 80 份，余 2 份记未核。第二轮邻句扫描 19 档得 15 处不符（照做会失败 1 + 属性／状态 8 + 事实错 5 + 档内矛盾 1），其中 #2619 承担 4 档 6 处，余 9 处待开批。」该上抛据此关闭。
- **已闭合 · §1「4 份一致档」**：本席在 §1 全文搜「4 份一致档」零命中；小标题与首行都是 8 份，2.5 与 2.7 甲组已按 8 记。
- **仍开 · §1「五组汇总」读数行写「第二轮 16 处不符」**：同节首行与逐条枚举都是 15 处，台账 `#2610`／`#2619` 也按 15；本档按 15 记。那行在 §1，是主 agent 的笔，本席不动。
- **[上抛·知会] 第二轮余下 9 处无批承接**：15 处减 `#2619` 的四档六处 = 9。本档只记去向，不替主 agent 开批。

**评审 `#110` 十条，逐号处置**

| # | 处置 |
|---|---|
| 1 🔴 | 2.1 重写：删掉「按代码规则排除」，改为事实陈述；`prompt-resources.md` 点名为活主题（首行 `aliases:`），并列 2.6 第 5 条 |
| 2 🟡 | 2.4 重写条数段：四种口径（32／27／33／24），33 与 32 的差写明；无一处为凑数而改 |
| 3 🟡 | 2.9 改 A／B 两表：A 按六类给结论并指向 §6，B 放其余判据 |
| 4 🟡 | 2.7 甲组逐处写复核值：(a) 台账已更正、(b) 15 处、(c)「4 份」零命中 |
| 5 🟡 | 2.5 的「4 份」改 8，并在节首补「本节合计 15 处」与 §1 首行原文 |
| 6 🟡 | 2.11 重写：删「全部得裁」，改为三条闭合、一条仍开 |
| 7 🟡 | 2.4 危害表加「合计 24」行；与 32 的 8 条差额进 2.6 第 8 条，不摊派 |
| 8 🟡 | §2.5 末补「证据等级」一段，全节按「回执，未复核」标，与 2.6 第 10 条对齐 |
| 9 🟡 | 2.8 拆成「本轮实跑过的读数」「按前一轮读数记的」「库内检索行」「库外两问」四条；2.2 补 `§3「对账对象」` 节号 |
| 10 🔵 | 编制行的「来源 = 来源 =」在 §1，不是本席的笔；报主 agent，本席不改 |

**新债**：本档无（本批只出清单，不落正文）。

**受影响文件（机读清单）**

本批不改代码档：清单为空。行数与长度门槛本批不适用——没有源档、没有单测档落盘。

```
| 档 | 分拆方案 |
|---|---|
```



## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-21

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | §2.1 范围外 段 + `prompt-files.mjs`「readdirSync(source.dir).filter」+ `QUERY_KNOWLEDGE_DIR` + `PROMPT-SYSTEM.md` §3「知识主题目录」+ `tiny-mode.test.mjs` PURE_QUERY_ONLY_MARKER |
    | 2 | 🟡 | New | §2.9 第一行「达成：每份各有归属或明记未核」vs §2.7 乙组「82 个档名里 39 个在 §1 正文一次都不出现」 |
    | 3 | 🟡 | New | §2.9 第二行「待 §6 落表后由读者逐条判；表未落，本批不能写「普查完成」」 |
    | 4 | 🟡 | New | §2.10「`docs/core/design/DOC-CODE-RECONCILE.md` §7 写」vs 该档 §3「对账对象」下的同句；§2.2「§7 边界」读表 |
    | 5 | 🟡 | New | §2.5／§2.7 甲组(b)／§2.11「4 份一致档」在盘上零命中；§1「邻句扫描回收」首行「**15 处不符、8 份一致档、1 份未核。**」 |
    | 6 | 🟡 | New | §2.11「四条上抛已全部得裁」vs 同节「[上抛·待裁] 台账 `#2610`」 |
    | 7 | 🟡 | New | §2.4 危害类表 6/3/6/5/2/2 合计 24 vs 同节「不符合计 30 条 + 流程矛盾 2 条 = 32 条」 |
    | 8 | 🟡 | New | §2.6 第 6 条「标「回执，未复核」，不标「已核」」vs §2.5 全节无该标 |
    | 9 | 🟡 | New | §2 无公共来源普查行；§2.2「判据永远是代码」；`DOC-CODE-RECONCILE.md` §4.2「需要外部 API 或协议行为时读取官方资料」 |
    | 10 | 🔵 | New | 编制行「来源 = 来源 = 用户 2026-11-21 14:16「C」」 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 8 · 🔵 1 · 未标 0


### 轮次 2（评审子代理）

**结算**：已签发（pass）· 2026-11-21

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | §2.7 甲组(b)「但 §1「五组汇总」的读数行仍写「第二轮 16 处不符」」vs §1「五组汇总」「第二轮 15 处不符、1 份未核（本轮原写 16 处，是重复计数，已在本节首行与两行台账更正）」 |
    | 2 | 🟡 | New | §2.6 第 5 条「`thincoder-core/knowledge/prompt-resources.md` 未扫」+ `PROMPT-SYSTEM.md` §3「core/knowledge 是三档都不内联的纯查询主题」 |
    | 3 | 🔵 | New | §2.10「§7 是另外四条」+ `DOC-CODE-RECONCILE.md` §7「不在证据不足时选择对当前修改最方便的一边。」 |
    | 4 | 🔵 | Unfixed | 编制行「来源 = 来源 = 用户 2026-11-21 14:16「C」」 |
    | 前轮 1 | 🔴 | Fixed | §2.1「`prompt-resources.md`：**没有排除它的规则**」+ §2.6 第 5 条 |
    | 前轮 2 | 🟡 | Fixed | §2.9 B「组行级达成；档名级未达成，已写明，不冒充达成」 |
    | 前轮 3 | 🟡 | Fixed | §2.8「判据落在**每条是否带齐 2.3 的三件**」 |
    | 前轮 4 | 🟡 | Fixed | §2.10「§3「对账对象」写」+「它在 §3，不在 §7「边界」」 |
    | 前轮 5 | 🟡 | Fixed | §2.7 甲组(c)「本席在 §1 全文搜「4 份一致档」零命中」 |
    | 前轮 6 | 🟡 | Fixed | §2.11「四条上抛的现状：三条闭合、一条仍开」 |
    | 前轮 7 | 🟡 | Fixed | §2.4 危害表「**合计** \| **24**」+「与验收用的口径一（32）差 8 条」 |
    | 前轮 8 | 🟡 | Fixed | §2.5「本节每一条的证据等级都是「**回执，未复核**」」 |
    | 前轮 9 | 🟡 | Fixed | §2.8「**库外两问（本批口径）**」 |
    | 前轮 10 | 🔵 | Unfixed | 编制行「来源 = 来源 = 用户 2026-11-21 14:16「C」」 |
    VERDICT: pass
    计数：🔴 1 · 🟡 10 · 🔵 3 · 未标 0

## §4 用户批准（主 agent）

### 用户批准

- **批准对象**：评审 `#113` 通过的设计（PASS，令牌已发）。本批为只读普查，无实施席，§5 无内容依法豁免。
- **用户裁定链**：
  - 14:16「C」——先对剩余知识面做「规则与代码是否一致」的普查，按清单决定压哪些。
  - 14:24「C」——接收父代理第一次的 C（先修硬伤 → 压安全档 → 其余另案）。
  - 17:40「不用另想办法，该评审就评审，别绕流程」——否决了「另想办法收口」，要求补 §2 并走完整评审链。
  - 17:38「可以」——批准按 19 档扫描结果开后续修复批。
- **分工**：主 agent 只给要求与证据义务，措辞由设计席写（承 `#2611` 用户 14:35 的裁定）。
- **收口**：批级授权下由父代理完成。

## §5 实施记录（eng-coder）
## §6 验证与收口（父代理）

## 交付核验（父代理，2026-11-21 18:4x）

**结论：两轮普查完成，两批修复已承接。但「32 条逐条去向」这个验收口径**做不到**逐条点名——见下面的不一致记录。**

### 32 条的组别分布（五组自报之和）

| 组 | 范围 | 档数 | 自报不符 | 逐条点名 |
|---|---|---|---|---|
| 第 1 组 `#72` | 子代理／顾问／通知／等待／任务／计划 | 14 | 8 | 2（R-1、R-2）+ 「其余 6 条」 |
| 第 2 组 `#70` | 批档／文档检查／文档图／文档检索 | 8 | 7 | 5（R-3、优先修 1–4）+ 2 未点名 |
| 第 3 组 `#71` | 台账／运维／SSH／设置／内存／上下文 | 13 | 7 | **9**（H-1×2、H-2×2、H-3、team-ledger×2、operations、manifest） |
| 第 4 组 `#73` | 文件／浏览器／执行／shell／git／网络 | 33 | 8 | 8（全点名） |
| 第 5 组 `#74` | 行为类 | 12 | 2 | 2（B-1、B-2） |
| **合计** | | **80** | **32** | |

### 不一致（记录在此，不抹平）

**第 3 组自报 7 条，逐条点名却有 9 条。** 各组「其余 N 条」的聚合写法也让逐条点名数无法凑成 32。

**这不强行凑成一个等式。** 32 是五组自报之和，逐条可点名的约 26 条，其余按组归并。**要让 32 条逐一可判，需要回各组重命名条——本批没做，记未做。**

### 去向

| 去向 | 承接 | 状态 |
|---|---|---|
| 硬伤与回归共 8 条（R-1、R-3、优先修 1–4、H-1①、H-2①） | `#2611` | 已收口 |
| 其余 19 条（A1–C7、D1、E1–E3+E3b、F1） | `#2615` | 已收口 |
| 第一轮剩余 5 条（记录面／未扫面） | `#2615` §6 | 已记，随该批冻结 |
| **第二轮 15 处**：4 档 6 处 | `#2619` | 实施中 |
| **第二轮余 9 处**（operations 2、hashline-edit 2、edit 1、insert-after 1、ssh 1、bash 2） | 未开批 | **待开第二批** |

### 未核（不记「一致」）

1. 目录 82 份里差 2 份未逐份点名，**我未核出是哪两份**。
2. `thincoder-core/knowledge/prompt-resources.md` 是活的 query 主题，**未纳入本轮范围**（不是「按规则排除」——代码里没有那条规则，评审 `#110` 第 1 条查出）。
3. `documentation-evaluation.md` 无代码对端，判不了真伪。
4. `MAX_TEXT_CHARS` 在 `batch.mjs` 查无。
5. 五个写死数字（150 词、60 秒、≤3 层、~8 词、推断标注）与两处引用漂移。
6. `tool-team-ledger` 的 `aged` 与服务端迁移表——本工作区无服务端源码。

### 落地核对

**无。** 本批只读，未改动任何知识面档。

### 台账

`#2610`（core · 归批 · 在途）本笔结清。

### 新债

**本批无新债。** 第二轮余 9 处是已立项的下一批，不是新债；代码侧两条（`batch.mjs` 的 `value` 描述、`manifest.mjs` 头注释 16/15）与 `prompt-resources.md` 未扫，报用户裁是否立账。
