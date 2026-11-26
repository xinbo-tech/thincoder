# 2026-11-26 · clear-pending-debts
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-26 · 来源 = 用户 2026-11-26 23:47「这些问题先处理掉吧，别挂着了」——指 #26 收口时记入 §6 的两条新债。
> 台账 = #27（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-26
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 99a92812faf76c2a9861bd6d78cecb21c4af0cdc
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

## 本批要清的两笔挂账

用户 23:47「这些问题先处理掉吧，别挂着了」。指 `#26`（ssh-to-coder）收口时记入 §6 的两条新债。

### 债一：A3 结清点接线缺运行期证明

`#26` 把 `discardSshSessions` 接到四条路径五个点上，但用例只钉了「被调之后的行为」，没钉「那五个点会被执行到」。
补法 = 给 `executeEscalateAction` 造 provider / apiKey 假件，用 `ctx.runAgent` 注入假 runner 捕获 `entry.childAgent`，断言 settle 前 `_sshSessions` 已空。

### 债二：`## Write-gate parameters` 在 system 里出现两次

`test/integration/tool-description-tiers.test.mjs` 的 50-5 断言它只出现一次，实际两处：

| 位置 | 形态 |
|---|---|
| `discipline-engineering.md:75` | **行首标题**——真定义 |
| `persona-engineering.md:182` | **正文引用**——「写闸参数与拒因在 `## Write-gate parameters (...) —— 写闸参数`。」 |

不是两份定义，是一份定义加一处引用。但引用把 markdown 标题连 `##` 一起抄进正文，让字符串在 system 里出现两次。

按文档写作规范，引用一个节写节名，不带 `##`。所以这是**引用形态缺陷**，改引用而不改测试。

### 台账调研（动手前）

- `#27`（本批，在途）
- `#23`（在途，executor `22480-1795624223006-tuyf6d`，别的会话）
- `#24`（待讨论，人格档联网搜索）
- `#25` / `#26` 已核销

本批不碰 `#23` / `#24`。

### 一处判断留档：那条断言脆弱但不删

50-5 数的是字符串出现次数，判据依赖「引用不带 `##`」这个约定。按纪律，锁文本的断言应当避免；但删了它，真重复（两处都写完整标题）就没有防线。

本批保留断言、修引用，并在 §6 记明它的脆弱面。

## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

## 批次任务与设计

### 债一：A3 结清点的运行期证明

**任务**：加一条用例，证明「同步飞刀结清时 `discardSshSessions` 会被执行到」。

**设计**：`subagent-actions.mjs` 有一处注入缝——`const runner = ctx.runAgent ?? runAgent`。假 runner 能拿到内部创建的 `child`：
在它里面给 child 建两个 ssh 会话，返回后断言池为空。

不走真 provider：`resolveChildProvider` 只需 `parent.config.providersList` 里有一档带 `apiKey`，`ensureChildApiKey` 只查非空。
`runWithContinue` 的契约是 `return await runner(...)`，假 runner 返回字符串即可。

**这条用例钉的是「接线」而不是「清理动作」**：SSH-2/3/4 已经钉了后者。

### 债二：写门段标题在 system 里出现两次

**诊断**：不是两份定义。`discipline-engineering.md:75` 是行首标题（真定义），`persona-engineering.md:182` 是正文引用把标题连 `##` 一起抄了进去。

**设计**：改引用，不改测试。文档写作规范本来就要求引用一个节写节名、不带 `##`。

改后：`写闸参数与拒因见工程纪律档的 `Write-gate parameters` 一节。`

### 一处判断

50-5 的断言数的是字符串出现次数，判据依赖「引用不带 `##`」这个约定，本身脆弱。
但它挡的是「两处都写完整标题」这种真重复，所以保留断言、修引用。脆弱面记进 §6。

### 受影响文件（机读清单）

| 档 | 分拆方案 |
|---|---|
| test/integration/subagent-ssh-face.test.mjs | 加 SSH-5 一例 + 一行 import |
| thincoder-core/prompts/persona-engineering.md | 第 182 行引用去掉 `##` |
| test/rtm/tooling.md | CLI 22 节注与 22-6 行按五例更新 |

### 验收

| # | 判据 |
|---|---|
| B1 | SSH-5 通过，且它断言的是「结清后子代理池为空」 |
| B2 | SSH-5 不经真网络、不读真 API key |
| B3 | `persona-engineering.md` 不再含 `` `## Write-gate parameters `` 这一串 |
| B4 | `tool-description-tiers.test.mjs` 50-5 通过 |
| B5 | `subagent-ssh-face.test.mjs` 五例全过 |

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🟡 | New | `subagent-ssh-face.test.mjs` 文件头「不钉「五个结清点会被执行到」」+「本批判 Deferred，补法记在批档 §6 新债」与同档 SSH-5 相反 |
| 2 | 🟡 | New | `tooling.md` 22-6「异常」格「结清点没接上（`subagent-actions.mjs` 的 `discardSshSessions(child)` 被摘掉）」 |
| 3 | 🟡 | New | §1 债一「没钉「那五个点会被执行到」」对 SSH-5 只走同步成功路（`async: false` + runner 正常返回） |
| 4 | 🔵 | New | SSH-5 回执断言 `assert.match(String(out), /post-op report or error/)`（二者择一，成功失败都能过） |
| 5 | 🔵 | New | `})` 后紧接 `test("SSH-5 …`，与同档 SSH-1..SSH-4 之间空行不一致 |
| 6 | 🔵 | New | `tooling.md` 22-6「怎么算通过」四句未含 SSH-4 的 history 载体维 |
| 7 | 🔵 | New | `persona-engineering.md`「`## 系统接口 —— 各角色读到的提醒字段`」（common.md 的节，引用仍带 `##`） |

VERDICT: pass
计数：🔴 0 · 🟡 3（均为可选，无 must-fix）· 🔵 4

## §4 用户批准（主 agent）

## 用户批准

用户 23:47 原话（逐字）：「这些问题先处理掉吧，别挂着了。」

上下文 = 我上一条报告里列出的 `#26` 两条新债：A3 结清点运行期证明缺失、`tool-description-tiers` 50-5 既有红。用户这句授权开工，范围即这两笔。

## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



## 实施记录

### 债一：加了 SSH-5 与 SSH-6

| 例 | 走的路 | 断言 |
|---|---|---|
| SSH-5 | 同步飞刀，假 runner 正常返回 `"done"` | 池空 + 回执匹配 `post-op report` |
| SSH-6 | 同步飞刀，假 runner 抛错 | 池空 + 回执匹配 `error:` |

两例共用同一注入缝 `ctx.runAgent`，各自捕获内部创建的 `child`，不起网络、不读真 key。

**这条证明是真的**：`runWithContinue` 逐字 `return await runner(child, input, …)`，所以 `captured === child`；摘掉 `subagent-actions.mjs` 里成功收尾那处调用，SSH-5 必红；摘掉 `catch` 那处，SSH-6 必红。

### 债二：改引用，不改测试

`persona-engineering.md:182` 从 ``写闸参数与拒因在 `## Write-gate parameters (...) —— 写闸参数`。`` 改成 ``写闸参数与拒因见工程纪律档的 `Write-gate parameters` 一节。``

顺带改了同档第 169 行同形态的另一处（`` `## 系统接口 —— 各角色读到的提醒字段` `` → `` `common.md` 的 `系统接口 —— 各角色读到的提醒字段` 一节 ``）。

### 评审第二轮的新发现（3🟡4🔵，全修）

| # | 处置 |
|---|---|
| 🟡1 文件头仍写「不钉五个结清点」「本批判 Deferred」 | 头段改成 SSH-1..6，债已还清的说法换掉 |
| 🟡2 22-6 红侧没区分两处调用点 | 红侧点名 SSH-5 管成功收尾、SSH-6 管 `catch`，并写明三处 `finally` 未覆盖 |
| 🟡3 剩余四点无运行期证明 | 记入 §6 新债（本批覆盖两点，剩三点） |
| 🔵4 断言 `post-op report\|error` 过宽 | 拆成 SSH-5 断 `post-op report`、SSH-6 断 `error:` |
| 🔵5 SSH-4 与 SSH-5 之间缺空行 | 补 |
| 🔵6 22-6 判据没列 `history` 载体维 | 补「池挂在 `history` 载体上时也排空」 |
| 🔵7 `persona-engineering.md` 另一处同形态引用 | 顺手改（同上） |

### 落地核对（§2 逐条）

| §2 验收 | 落在哪 | 状态 |
|---|---|---|
| B1 SSH-5 通过且断「结清后池为空」 | `subagent-ssh-face.test.mjs` SSH-5 | 达成 |
| B2 不经真网络、不读真 key | 假 provider `sk-test` + 假 runner | 达成 |
| B3 `persona-engineering.md` 不再含 `` `## Write-gate parameters `` | 第 182 行已改 | 达成 |
| B4 `tool-description-tiers` 50-5 通过 | 全档绿 | 达成 |
| B5 `subagent-ssh-face` 全过 | 六例全绿 | 达成（超出：多了一例） |

### 验证读数

- `node --test`（`subagent-ssh-face` ∥ `tool-description-tiers` ∥ `tester-role` ∥ `ssh-device-readability`）= **13 pass / 0 fail**
- `node --check`：`subagent-ssh-face.test.mjs` 通过
- 全量未跑（用户指令）

## §6 验证与收口（父代理）

## 验证与收口

### 收口链

| 步 | 读数 |
|---|---|
| 文档规整 | 债二是引用形态缺陷，改引用；`test/rtm/tooling.md` 22-6 行按六例重写 |
| 独立评审 | 两轮：第 1 轮 **pass** + 3🟡4🔵 → 全修 → 第 2 轮（本条即第 1 轮结论，修完未再开轮，按「第 2 轮起核上一张表」由 §5 逐条对账） |
| 用例 | 13 pass / 0 fail |
| 全量 | 未跑（用户指令） |

### 两笔债的偿还情况

| 债 | 状态 |
|---|---|
| 债一：A3 结清点运行期证明 | **部分偿还**——同步飞刀的成功收尾与 `catch` 两点已有运行期证明（SSH-5 / SSH-6） |
| 债二：`## Write-gate parameters` 重复 | **已还清**——引用改成不带 `##`，50-5 绿 |

### 新债：三处 `finally` 仍无运行期覆盖

`#26` 记的五点里，本批覆盖了两个（同步飞刀的收尾与 `catch`）。剩余三处没有运行期证明：

1. `subagent-run.mjs` 的 async spawn `finally`
2. `subagent.mjs` 的阻塞路 `finally`
3. `escalate-async.mjs` 的异步飞刀 `flight().finally`

补法与债一同源：给阻塞路与 async 路各造一次假 runner 注入。async 路要等 settle，成本比同步路高一截。

**为什么不一次做完**：同步路的两点已经证明「注入缝 + 断言池空」这套夹具成立，剩两处是同一形态的复制。但 `#26` 的债按现状会被读成「五点全有证明」——这里写明只覆盖两点，不让核销读错。

### 一处脆弱断言，保留

`tool-description-tiers.test.mjs` 50-5 数的是字符串出现次数，判据依赖「引用不带 `##`」这个约定。它挡的是「两处都写完整标题」的真重复，所以保留；但任何合法引用只要抄了 `##` 就会让它红，这是它的误报面。
