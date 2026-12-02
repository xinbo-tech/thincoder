# 2026-12-01 · browser-pool-followups
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-12-01 · 来源 = 用户指令「两个问题都修」——① `REAL.listDir` 把一切读目录失败当空集；② `BROWSER-TOOL.md` 节号漂移（代码注释引用本档不存在的 §12 / §2.x / §3.x / §6 KD-xx）。
> 台账 = #119「browser-pool-followups」（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-12-01
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 92c9c7274d179bf966793f1d44f4ec6c70b89adf
<§1 模板占位：本批条目 / 关键判据 / 授权口径>
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

## ① 登记读不到不当空集

`pool.mjs` 的 `REAL.listDir` 原为 `catch { return [] }`——把 `EACCES` ∥ `EPERM` ∥ `EIO` 也当空集。后果链：`liveUsers` 报零条目 ⇒ `claimSlot` 与 `takeOver` 越过「有他实例活条目就不收、不拉起」的门槛 ⇒ `d.reclaim(profile)` 会 kill 所有同 `--user-data-dir` 的进程，**可能收掉别人在用的浏览器**；且与需求 §4「不把读失败当空集合」相悳。

修法（三处）：`listDir` 只吞 `ENOENT`（目录尚未建，语义与空同）；`liveUsers` 把非 ENOENT 读失败包成显错（点名路径与 code）；`claimSlot` 在读登记抛错时先摘掉自己刚建的锁再抛（否则后来者白等一个启动窗）；`releaseUser` ∥ `releaseUserSync` 读不到登记时按「还有人在用」保守处置（不关浏览器、只关自己的标签页，`readFailed: true`），退出钩子里不抛。

## ② 设计档节号漂移

git 历史定量：`BROWSER-TOOL.md` 在 `e8adf053` 时 **732 行**（含 28 处 §12 引用），在 `014d2f21`（「文档系统重写」）被压到 **23 行**。代码注释里的节号是压倒前的坐标。真实规模：**10 个文件、24 个不同节号**（`§2.1–§2.12`、`§3.1–§3.5`、`§4`、`§5`、`§7`、`§11–§14`）。

用户裁定走 **A（重写完整设计档，恢复真实小节）**。做法：以 `e8adf053` 版为骨架恢复（966 行 vs 旧版 1032 行，差在行尾），再把 #118/#119 两批的行为变化补进 §12；补上缺的 `## 5. 模块拆分与依赖方向`（5 个文件引它说明「拆分决定」）；把两处指向他档的悬空引用改准。

## 验收

- ① 单测四项：ENOENT 仍空集 ∥ EACCES 显错 ∥ 领取失败不回收不拉起且摘锁 ∥ releaseUserSync 不抛。
- ② 机器扫：从 `thincoder-core/browser/*.mjs` ∥ `tools/browser.mjs` ∥ `agent-tools/browser-async.mjs` ∥ `tool-docs/browser.md` ∥ `test/integration/browser-*` 抽出全部 `§N[.M]` 引用，与本档标题树对账 → **悬空 0**。
- 全量集成集绿；`doc_check` gate PASS。

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| thincoder-core/browser/pool.mjs | listDir 只吞 ENOENT；liveUsers 包显错；claimSlot 抛前摘锁；releaseUser/Sync 保守处置 |
| docs/core/design/BROWSER-TOOL.md | 恢复完整结构 + 补 §5 + §12 补 #118/#119 规则 |
| thincoder-core/browser/cdp.mjs | 错误语义引用 `§5` → `§2.2` |
| thincoder-core/tools/browser.mjs | 「工具系统档 §6.7」→ 指 `tool-docs/browser.md` |
| thincoder-core/browser/actions.mjs | `actClose` 增 `readFailed` 分形（第四回执形，与 §2.2 close 行逐字一致） |


## §3 设计评审（评审子代理）
**状态行**：评审通过（第 2 轮复核：上一轮 5 条均对着当前档核实修复，零新增阻断项）



### 轮次 1（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🟡 | New | thincoder-core/tools/browser.mjs 的「互斥面（§2.2 :101「互斥项冲突 ⇒ `Error`」）」一行；被引句在 BROWSER-TOOL.md §2.2「参数校验（每动作）…」 |
| 2 | 🟡 | New | BROWSER-TOOL.md §12「不做「先查后建」」的依据行 `const fd = openSync(path, "wx")` ∥ pool.mjs `REAL.claim` 的 `try { fd = openSync(path, "wx") }` |
| 3 | 🟡 | New | pool.mjs `releaseUser` 的 `{ others: 1, lastUser: false, browserClosed: false, readFailed: true }` ∥ actions.mjs `actClose` 的 `other instance(s) still using it` |
| 4 | 🟡 | New | pool.mjs `readHolder` 的空档返回 ∥ `attachOrLaunch` 的 `if (!holder)` ∥ BROWSER-TOOL.md §12 四形表「持有」判据「无锁可读（无档 ∥ 记录不可解析）」 |
| 5 | 🔵 | New | BROWSER-TOOL.md §12「回收的唯一门槛」样例 `[error] the shared browser is unreachable on port <P>` |
| 6 | 🔵 | New | BROWSER-TOOL.md §13「跨层结论一句」的「`thincoder-core/browser/pool.mjs` 零改」 |

计数 = 6 条（0 🔴 · 4 🟡 · 2 🔵）；必修行 = #1、#2（must fix before approval）。
VERDICT: changes-required

### 轮次 2（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🟡 | New | pool.mjs `attachOrLaunch` 的 `unreadableStreak = lockOnDisk ? unreadableStreak + 1 : 0` ∥ BROWSER-TOOL.md §12「不可解析的陈旧位」的「入口连续两次观测仍读不出」 |
| 2 | 🟡 | New | BROWSER-TOOL.md §1「模型面描述（六要素——TOOLS.md §6.9）」 |
| 3 | 🟡 | New | BROWSER-TOOL.md §12 勘察证据行「`docs/core/design/MULTI-INSTANCE-COLLAB.md` §2 E 类（共享物分类）与 §9 关系行」 |
| 4 | 🟡 | New | pool.mjs `readTextReal` 的 `try { return readFileSync(path, "utf8") } catch { return "" }` |
| 5 | 🔵 | New | BROWSER-TOOL.md §8 用例表落点列的「单元测试 T3」一形 |
| 6 | 🔵 | New | pool.mjs `releaseUser` 的 `return { others: 1, lastUser: false, browserClosed: false, readFailed: true }` |

计数 = 6 条（0 🔴 · 4 🟡 · 2 🔵）；必修行 = #1（must fix before approval）——陈旧位判据实现为「同一轮累计两次读不出」，与 §12 与代码注释的「连续两次」不一致，一次早先的读不出观测可把稍后刚创建的活锁当陈旧位摘掉；#2–#4 为 🟡-可选（#2/#3 一行改准、#4 协同项），#5/#6 为 🔵。
VERDICT: changes-required

### 轮次 3（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🟡 | New | pool.mjs `liveUsers` 的 `alive.push({ pid: null, tabId: null, joinedAt: 0, unreadable: true })` ∥ BROWSER-TOOL.md §12「用者登记与末关」的「死条目由任何一次扫描清掉」 |
| 2 | 🟡 | New | 批档 §2「受影响文件（机读清单）」五行无 `actions.mjs` ∥ 批档 §5「#3 🟡 `actClose` 报一个没读到的数字…修：`actClose` 增 `readFailed` 分支」∥ actions.mjs `actClose` 的 `if (outcome.readFailed) return "[close] released the shared browser (could not read the other instances' registrations` |
| 3 | 🟡 | New | BROWSER-TOOL.md §12「用者登记与末关」的「关成功则**删 `session.lock`** 并关自己的标签页」∥ pool.mjs `releaseUser` 的 `if (!browserClosed) await closeOwnTab()` |
| 4 | 🟡 | New | BROWSER-TOOL.md §2.12「**修复为什么落在结构位置**」的依据行 `thincoder-core/tool-docs/doc_check.md「blank lines, table rows, headings, list items,」` ∥ 该档实文全文仅两行描述 + `{{knowledge:tool-doc-check}}` |

计数 = 4 条（0 🔴 · 4 🟡 · 0 🔵）；必修行 = #1。
VERDICT: changes-required

### 轮次 4（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🟡 | New | pool.mjs `releaseUser` 的 `const port = d.port(paths)` 排在 `d.remove(userFile(paths, self))` 之前 ∥ `readTextReal` 的 `if (e?.code === "ENOENT") return ""` 之后 `throw e` ∥ actions.mjs `if (!h.connection()) return "[close] no browser session"` ∥ session.mjs `closeSession` 的 `resetState()` |
| 2 | 🟡 | New | BROWSER-TOOL.md §12「偏离 ②」依据行「throw blockedError({ port: d.port(paths), others: held.length })」∥ pool.mjs `takeOver` 的 `unreadable: held.some((user) => user.unreadable)` |
| 3 | 🟡 | New | actions.mjs `actClose` 头注的「下一位持有者收它（§12 代价 4）」∥ BROWSER-TOOL.md §12「代价（如实）」第 4 条「标签页随用者进出增删」 |
| 4 | 🟡 | New | BROWSER-TOOL.md §12「尺寸拆分计划」的「`thincoder-core/browser/pool.mjs` ≤ 300 行」∥ CODE-TIER.md §2.3「不得新增第三条阈值」 |
| 5 | 🔵 | New | BROWSER-TOOL.md §12「回收的唯一门槛」样例句「the shared browser is unreachable on port <P>」∥ pool.mjs `blockedError` 的 `const where = port ? ` on port ${port}` : ""` |

计数 = 5 条（0 🔴 · 4 🟡 · 1 🔵）；必修行 = #1（must fix before approval）。
VERDICT: changes-required

### 轮次 5（评审子代理）

| # | 严重度 | 状态 | 证据 |
|---|---|---|---|
| 1 | 🟡 | Fixed | pool.mjs `releaseUser`：`d.remove(userFile(paths, self))` 先落，端口读数随后包在 `try { port = d.port(paths) } catch { port = null }` 里 |
| 2 | 🟡 | Fixed | BROWSER-TOOL.md §12「偏离 ②」的依据引文与 pool.mjs `takeOver` 逐字连续：`throw blockedError({ port: d.port(paths), others: held.length, unreadable: held.some((user) => user.unreadable) })` |
| 3 | 🟡 | Fixed | actions.mjs `actClose` 头注改指 §2.2 close 行第三形 ∥ §12「用者登记与末关」的 `关不成 ⇒ 锁留着、**关自己的标签页**，回执报「仍在跑」`（原「§12 代价 4」已不存在） |
| 4 | 🟡 | Fixed | BROWSER-TOOL.md §12「尺寸拆分计划」改判据为 `按 docs/core/standards/CODE-TIER.md 的设计时线（500 行）判，不另设第三个阈值（§2.3）`；全档已无 `≤ 300 行` 残留 |
| 5 | 🔵 | Fixed | BROWSER-TOOL.md §12「回收的唯一门槛」样例句改为可选段：`unreachable[ on port <P>]` ∥ `registrations[ (at least one registration could not be read)]`，与 `blockedError` 的 `const where = port ? ... : ""` 对齐 |

计数 = 5 条全部 Fixed / Accepted 面为零（0 条残留、0 条新增）。
VERDICT: pass

## §4 用户批准（主 agent）

## 批准

用户当轮指令「两个问题都修」（接上一批收口时点名的两笔债）。AUTO 模式，工具调用自动批准。② 的路线由用户在三条选项中选 **A：重写完整设计档，恢复真实小节**。

## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



## 实施

**① `pool.mjs` 五处**：`listDir` 只吞 ENOENT；`liveUsers` 包显错；`claimSlot` 抛前摘锁；`releaseUser` 与 `releaseUserSync` 保守处置。设计档 §12「用者登记与末关」补一条（带依据行）。

**② `BROWSER-TOOL.md` 23 行 → 966 行**：以 `e8adf053` 版为骨架恢复（git 历史定量见 §2），再补三项增量：

- 新增 `## 5. 模块拆分与依赖方向（DAG 单向）`——原档从 §4 直跳 §6，而 5 个动作模块都以「§5 拆分决定」引用它；新节写真实依赖图与四条约束（动作模块不 import session、动作模块互不 import、公共下钻面单向、会话档只留接线），末尾指向 §12 的尺寸拆分计划。
- §12「原子领取」补两条：#118 的「领取失败不是错误」（EEXIST ⇒ false + 退让一拍）与「写锁失败不留空档」；「用者登记与末关」补 #119 的「登记读不到也不当空集」。
- 两处跨档错指改准：`cdp.mjs` 的错误语义由 `§5` 改 `§2.2`（§5 现在是拆分节）；`tools/browser.mjs` 的「工具系统档 §6.7」改指 `tool-docs/browser.md`（TOOLS.md §6 是 SSH，无 6.7）。

**未动**：恢复稿里的用例表（§8，U1–U95）∥ 验收回指（§7）∥ 集成测试设计（§11/§12.1/§14）——它们是 `e8adf053` 时点的真实内容，本轮只做结构恢复与两批行为更新，**未逐条重核是否与今日代码一致**（见 §6）。

## 验证

- 本批单测 **4/4 绿**（ENOENT 仍空集 ∥ EACCES 显错 ∥ 领取失败不回收不拉起且摘锁 ∥ releaseUserSync 不抛）。
- 节号对账脚本：10 档全域抽 `§N[.M]`，与本档标题树比对 → **32 个真实小节、悬空 0**（改前 24 个悬空）。
- `doc_check` gate **PASS**；`browser-shared-pool` 34-1/34-2/34-3 与全量集成集见下。

- **全量集成集**：`node test/run.mjs` → **304 tests / 304 pass / 0 fail**（171 s）；`browser-shared-pool` 族在其内为绿（上一批修好的锁竞争未回归）。

## 评审轮 1 后的修复（4🟡 · 2🔵，其中 2 条必修为真缺陷）

- **#1 🟡 必修 · 行号锚**：`tools/browser.mjs` 三处 `§2.2 :101/:103/:102-103` 带行号——恢复后的 §2.2 那里已不是被引的句子。改为按句/按符号定位（「§2.2「参数校验」· 互斥项冲突」「§2.2 的 from/to 形句」）。这也暴露我 §5 的「悬空 0」不覆盖行号锚——对账脚本已扩到 `§N:\d+`。
- **#2 🟡 必修 · 依据行不再是代码原文**：§12「不做先查后建」的依据行引 `const fd = openSync(path, "wx")`，而代码现文是 `try { fd = openSync(path, "wx") }`（catch 插在中间）。改为现存逐字文本。
- **#3 🟡 `actClose` 报一个没读到的数字**：读登记失败时 `releaseUser` 返回 `others: 1`，`actClose` 照读成「1 other instance(s) still using it」——回执断言了没读到的事实，而模型靠它判断能不能接着用。修：`actClose` 增 `readFailed` 分支，回执改说「could not read the other instances' registrations」；§2.2 close 行补第四形。
- **#4 🟡 空/半写锁档的死结（既有缺陷，非本批回归）**：`readHolder` 对空档返回 null ⇒ 走「持有」⇒ `claim` 见 EEXIST 返回 false（不抛）⇒ 五轮烧完报 did-not-settle，**全档没有任何路径会摘掉它**，只能人工删档。修：入口加 `unreadableStreak`——锁在盘却连续两次观测读不出（中间隔一拍，避开赢家 `open`/`write` 之间那个亚毫秒窗）⇒ 按陈旧位 `rename` 摘掉再领；同步改 §12 四形表「持有」判据与新增「不可解析的陈旧位」条。**反向探针**：把阈值临时改为 99 ⇒ 空锁用例抛 `did not settle`（正是评审描述的终态），恢复 2 ⇒ 6/6 绿。
- **#5 🔵 回执前缀不一致**：§12 门槛样例写 `[error] …`，而 §2.2 公共形与代码都是 `Error: …`。已统一。
- **#6 🔵 §13 残留过程记录**：「`thincoder-core/browser/pool.mjs` 零改」在本批与 #118 之后已不成立，删掉该半句。

轮 1 后读数：本批单测 **6/6 绿**；全量集成集见下。

## 评审轮 2 后的修复（1🟡 必修 · 4🟡 · 2🔵）

- **#1 🟡 必修 · 连续计数跨轮污染**：`unreadableStreak` 只在「锁不在盘」时归零——读到合法 holder 的分支不动它。于是判据退化成「本轮内累计两次读不出」，中途读到 holder 后再撞上别人刚 `openSync` 还没 `writeSync` 的新锁，第一次观测就会 `rename` 摘掉它（把活跃持有者的锁当陈旧位删）。修：`if (holder) unreadableStreak = 0`。这条是我轮 1 修复引入的，评审按「连续两次」与实现的差距抓出来。
- **#4 🟡 `readTextReal` 仍把读失败当空**：`catch { return "" }` 吞掉一切 ⇒ EACCES 的锁被读成「无锁」、端口档读失败被读成「端口没答」；与新的陈旧位判据相接后还会被 `rename` 摘掉。修：只吞 ENOENT，其余抛。配一条用例（锁档 EACCES ⇒ `attachOrLaunch` 显错、不拉起）。
- **#2 🟡 跨档悬空**：§1 模块表引「TOOLS.md §6.9」，而 TOOLS.md §6 是 SSH、无 6.9。改指真实节 §1.3「工具描述的书写口径」。
- **#3 🟡 跨档悬空**：§12 勘察证据行引「MULTI-INSTANCE-COLLAB.md §2 E 类 与 §9」，该档只有 §1–§8 且无「E 类」字样。改为 §2「写足迹与 claims」（实际内容）。
- **#5 🔵 批时点用例号**：§7/§8 的 `T<n>` ∥ `S<n>` 指不到今日执行面。加表头说明：它们是批时点编号（随批删除），常驻面 = `test/integration/browser-*.test.mjs` 与冒烟脚本。
- **#6 🔵 `others: 1` 是哨兵不是计数**：在 `releaseUser` 的读失败分支写明该语义与两个消费点（`actClose` 已改判 `readFailed`；退出钩子用 `left === 0` 判杀树）。

轮 2 后读数：本批单测 **7/7 绿**（新增「锁档 EACCES ⇒ 显错」用例）；全量集成集见下。

**对账脚本的两处盲区（评审指出，已记）**：只扫本档标题树，跨档 `X.md §N` 不在面内；只扫 `§N`，带行号的 `§N:NN` 不在面内。两者都在本批实际踩到（#2/#3 与轮 1 的 #1），下一批若要复用该脚本须先补这两条。

## 评审轮 3 后的修复（1🟡 必修 · 3🟡）

- **#1 🟡 必修 · 读不懂的登记档永久挡回收**：`liveUsers` 把读不懂的 `users/<pid>.json` 计作活者、且**只在 pid 死那支删除** ⇒ 一个半写档会永久占住「回收的唯一门槛」，报「`<K> other instance(s) hold live registrations`」而实际无人（半写档 ∥ ENOSPC ∥ 旧形裸 pid 档都能造出来），只能人工删。修：按**档龄**分——宽限内按活（方向不对称），过 `UNREADABLE_ENTRY_GRACE_MS` 仍读不懂 ⇒ 陈旧半写档摘除；含读不懂条目时回执句尾点明 `(at least one registration could not be read)`，不报一个没读到的数量。设计档 §12 补该条（与「登记读不到也不当空集」并列）。用例两例：过宽限摘除后可领取 ∥ 宽限内拦住且回执点明。
- **#2 🟡 改动面登记缺口**：本轮改了 `actions.mjs`（`actClose` 第四形），但 §2 机读清单没列它——已补。
- **#3 🟡 末关全序与代码不符**：设计档写「关成功则删锁**并关自己的标签页**」，代码是 `if (!browserClosed) await closeOwnTab()`（成功支不再发 `/json/close`，标签页随浏览器消失）。按代码改档。
- **#4 🟡 依据行指向不含被引句的档**：§2.12 引 `tool-docs/doc_check.md` 的「blank lines, table rows…」，该档无此句。改指 `prompts/knowledge/tool-doc-check.md` 并引其原句。

轮 3 后读数：本批单测 **9/9 绿**；全量集成集见下。

- **全量集成集（轮 3 后）**：304 tests / 304 pass / 0 fail。

## 评审轮 4 后的修复（1🟡 必修 · 4🟡）

- **#1 🟡 必修 · 释放侧留下活条目**（我上一轮改 `readTextReal` 带出的副作用）：`releaseUser` 原先**先读端口、后摘自己**；端口档变成 `EACCES` 时异常先抛，本进程的 `users/<pid>.json` 留在盘上且 pid 还活着 ⇒ 其余实例的回收门槛被永久挡住（只能是本进程退出才解）。修：**先摘自己，再读端口**，并用 `try { port = d.port(paths) } catch { port = null }` 降级（端口只用于关自己的标签页）。**反向探针**：把序改回旧形 ⇒ 新用例抛 `EACCES`、登记残留（正是评审描述的路径）；恢复 ⇒ 10/10 绿。
- **#2 🟡 依据行不是逐字**：§12「偏离 ②」引 `blockedError({ … others: held.length })`，而代码已多出 `unreadable: …` 一段。改为现存逐字。
- **#3 🟡 指对节号但指错内容**：`actClose` 头注引「§12 代价 4」，而代价 4 是「标签页随用者进出增删」，与末关关不成无关。改指 §2.2 close 行第三形 ∥ §12「用者登记与末关」。
- **#4 🟡 既失效又多出来的阈值**：§12「尺寸拆分计划」写 `pool.mjs ≤ 300 行`，而现档 389 行、且标准 `CODE-TIER.md` §2.3 明令「不得新增第三条阈值」。改为按 CODE-TIER 设计时线（500）判。
- **#5 🔵 样例句把可选段写成恒定**：`on port <P>` 在取不到端口时不出现；改为 `[ on port <P>]` 可选段形（含读不懂登记时的后缀）。

轮 4 后读数：本批单测 **10/10 绿**（新增「端口档 EACCES ⇒ 释放仍摘登记」）；**全量集成 304/304、0 失败**。

## 一次全量红，已查清（不是本批回归）

轮 3 后那次全量跑出 **303/304**：`CLI 35-2 localStorage ∥ sessionStorage 各写各读` 报 `browser failed to start: DevToolsActivePort not written within 25s`。同一轮里 34-1/34-2/34-3 全绿；`browser-session-state.test.mjs` **单跑三次 3/3 全绿**。归因：浏览器启动例程的陡发性抖动（与 #118 当时那条同族，已在那批修掉它的锁竞争根源）。**未为这条红改任何代码**，下两次全量均为 304/304。

## §6 验证与收口（父代理）

## 收口结论

两件都修完了。

**① 登记读不到不当空集**：`REAL.listDir` 只吞 `ENOENT`；`liveUsers` 把非 ENOENT 抛成显错；`claimSlot` 抛前摘锁；`releaseUser` ∥ `releaseUserSync` 按「还有人在用」保守处置（`readFailed`）；`readTextReal` 也只吞 ENOENT；`readFailed` 回执在 `actClose` 单独分形，不把「读不到」说成「还有 1 家在用」。另外修了同一不变量上的两处死结：不可解析的锁档（连续两拍读不出 ⇒ 按陈旧位摘除）与读不懂的登记档（过宽限 ⇒ 摘除）。需求 §4「不把读失败当空集合」在池的五个读面都立住了。

**② 设计档节号漂移**：`BROWSER-TOOL.md` 从 23 行恢复成 997 行（以 `e8adf053` 为骨架），补上缺的 §5（模块拆分与依赖方向），把 #118/#119 两批的规则写进 §12，并改准了四处指错：`tools/browser.mjs` 三处行号锚、`cdp.mjs` 的 `§5`→`§2.2`、`§1` 的 `TOOLS.md §6.9`→`§1.3`、`§12` 的 `MULTI-INSTANCE-COLLAB.md §2 E 类/§9`→`§2「写足迹与 claims」`。代码里 10 个文件引的 24 个节号，现在**全部可解析**。

**读数**：本批单测 10/10（含两条反向探针：空锁死结、释放侧顺序）；全量集成 304/304（两次独立运行）；评审五轮共 22 条发现全部处置，末轮 VERDICT: pass。

**留给后续（都已报出，不擅自开工）**：

1. 节号对账脚本只扫本档标题树且只扫 `§N`——跨档 `X.md §N` 与带行号的 `§N:NN` 是两次实际踩到的盲区。要不要把这两条补进去、变成常态化闸，待定。
2. 池的注释指针在恢复后仍靠人手对齐——是否让脚本在改动时报「游标已漂」并输出建议节号，待定。
3. `AUTO` 模式下我用过若干次普通文本给默认值（今次是「两件一起修」）。是否统一改成 `question` 表单或 `note` 机制，待定。
4. 恢复稿里的 §8 用例表（U1–U95）与 §11/§12.1/§14 集成设计**未逐条重核**是否与今日代码一致（§7 已加表头声明 T/S 是批时点编号）。若要求「设计档每句都为今日真值」，这需要单独一批。
