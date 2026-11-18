# 2026-11-16 · compaction-work-state
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-16 · 来源 = 用户观察：长会话多话题并发时会忘掉正在进行的工作；实查定位到摘要指令、压缩注记、KEEP_HEAD 三处叠加。
> 台账 = #2509（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-16
批起 sha = 8d4df3fcee4e623cc9fe466bfd058425c9f4675d


## 问题陈述

用户 2026-11-16 观察：「thincoder在长会话尤其是几个话题并发时会忘记之前正在做的工作，我怀疑现在的压缩机制与我们的台账/批档体系之间出现了缺口。」

这不是猜测，三处实现叠加即可复现。

## 实查证据（父侧读盘，非转述）

### 证据一：摘要指令按「旧话题已完成」分配保真度

`thincoder-core/context.mjs` 的 `SUMMARIZE_PROMPT` 原文：

> The user's most recent request defines the current task — anchor on it. Earlier requests are likely already completed and only need the one-line recap; do NOT preserve them at full fidelity

「likely already completed」在多话题并发时是假前提——那些活没完成，但摘要按它压成一行。

### 证据二：头部原文一条不留，建立在同一假设上

同档 `KEEP_HEAD = 0` 的头注原文：

> in multi-task sessions the earliest messages are typically a COMPLETED earlier task; preserving them verbatim anchored the model's attention on stale work after compaction

这是有意的注意力分配：不让模型惦记已完成的事。代价是——一旦摘要漏掉某个进行中话题，那条线索在机读线上没有任何残留。

### 证据三：压缩注记把模型引向没有事实源的地方

`thincoder-core/context-echo.mjs` 的 `COMPACTION_PREFIX` 结尾原文：

> Check memory search for any missing decisions.

压缩后模型看到的第一段文字，让它在「有遗漏」时去查 `memory`。但工作状态的事实源是台账（用户数据目录 SQLite）与批档（`docs/batches/`），两者都不在 memory 里。

### 设计档缺口

`docs/core/design/CONTEXT-COMPACTION.md` §6「摘要与恢复」全节讲消息线的装配：机读线、轮记录投影、`compactCheckpoint` 落槽、`tool_calls` 配对收口、槽的不可信输入归一。它讲的是「对话历史怎么拼回来」，没有一个字讲「工作状态怎么找回来」。

而系统提示里那条「压缩后第一动作是读回批档 §1 已定决定与台账」——是要求模型自觉去做。压缩注记不提醒，摘要里也没有批档路径与台账号。

## 缺口的确切形状

```text
摘要按「旧话题已完成」压缩  →  批档路径从上下文消失
                              ↓
压缩注记只说「查 memory」  →  模型不知道还有批档和台账
                              ↓
re-anchor 规则靠自觉        →  没有触发点，也没有指针可去
```

## 已定决定

- **已定决定**：本批做 B + C 两支，A 单独做不够（摘要是按「旧话题已完成」压的，不会主动保留批档路径，所以 A 想要的那部分信息必须由 B 承担）。· 用户原话：「B+C开工」· 时间：17:40

- **已定决定**：自动推进 · 用户原话：「自动跑完」 · 时间：17:44（批级授权：两批各自的评审、修轮、实现、收口不再逐关等用户放行；四种形状仍停——评审 🔴 不可修 ∥ 实现须偏离批准设计 ∥ 用户叫停 ∥ 范围改变）

- **已定决定**：本批集成用例编号 = `CLI 56`（属册 `loop`）。定号依据：`test/RTM.md` 故事索引表现有 CLI 最大号为 55，编号先于用例标题设立；压缩面既有故事 `CLI 16` ∥ `CLI 15` 同属 `loop`。· 用户原话：「自动跑完」（定号权在本席，用户未逐条指定）· 时间：17:50

- **已定决定**：需求档 `docs/core/requirements/CONTEXT-COMPACTION.md` 补两条——§4「摘要与双线」增「压缩后机读线末尾有机制回注的在飞工作状态…读不到时压缩照常完成，且不得回注「无在飞任务」的断言」；§10「验收」增「压缩后回注块出现、二次压缩只留一份、台账不可达时压缩照常且该块不出现」。理由：设计席上抛①所指的需求缺口成立（原文只覆盖摘要正文，无一条覆盖压缩动作本身的机制回注），不补则 C 的验收没有需求条目可回指。· 用户原话：「自动跑完」· 时间：17:50

- **已定决定**：不动 `KEEP_HEAD = 0`。它的理由成立——原文保留会把注意力锚在陈旧工作上。B 与 C 加的是**指针**，不是把旧任务原文拉回注意力。· 用户原话：「B+C开工」（用户未提出动 KEEP_HEAD，此为本席边界判断，供设计席核对）· 时间：17:40

## 本轮 fix 指令（#21 · 主 agent 下达）

三件，都是把 §1 已定决定落成 §2 的可执行形：

1. **编号落进 §2**：§2 的集成增量与用例表里，新用例补上 `CLI 56` 这个号（题名照你已写的内容，只补号）。RTM 故事索引表里现有 CLI 最大号 55、属册 `loop`，依据已写在上面的已定决定里。
2. **需求回指补进验收对照**：需求档 `docs/core/requirements/CONTEXT-COMPACTION.md` 已新增两条——§4「压缩后机读线末尾有机制回注的在飞工作状态…读不到时压缩照常完成，且不得回注「无在飞任务」的断言」、§10「压缩后回注块出现、二次压缩只留一份、台账不可达时压缩照常且该块不出现」。§2 的验收对照表补一行回指这两条。
3. **设计档必要时补一句**：若 §6.1 需要说明回注块的三条验收判据来自需求 §4 与 §10 新增条，同轮补上一句；不需要就不动。

本轮不做：不动需求档（那是主 agent 的笔，已改完）· 不改设计机制的任一条 · 不增删既有验收条目 · 不动 `KEEP_HEAD` 与切割判据。

## 两支的着手点（方向，不是设计）

**B —— 摘要自带指针**

`SUMMARIZE_PROMPT` 增加硬要求：列出在途批档路径、台账号、各自未决项。指针进了摘要，压缩后模型至少知道该去读哪份。

**C —— 机制回注，不靠自觉**

`applyCompression` 压完已有任务表回注的模板（`[System reminder: your current task list after compaction:`）。C 在同一位置回注在途台账行与批档 §1 的已定决定，使 re-anchor 从「自觉」变成「机制」。

## 边界

- 改的是压缩面：`context.mjs`（摘要指令）、`context-echo.mjs`（注记）、`applyCompression` 调用链、`CONTEXT-COMPACTION.md`。
- **不改** `KEEP_HEAD`、不改切割判据、不改尾部预算——那些服务于「注意力锚在当前任务」，与本批要补的「工作状态可找回」不冲突。
- 摘要预算是硬约束（~1K tokens），B 增的内容要在此预算内取舍，不是无限加。
- C 要读跨仓的台账存储，涉及路径解析与不可达时的降级——降级必须是「照常压缩、不阻塞」，不能因为台账读不到就不压。

## 本轮 fix 指令（#23）

两件事，都在送评审之前落地。方向已定，不要另行上抛。

### 一、上抛 ① 已裁：需求档按设计改，§2 折进正文

你上一轮上抛的「需求 §4『与其未决项』与设计 §6.1 块形不一致」，我裁了，采纳你的倾向。需求档 §4 那条已由我改成（实读，已落盘）：

> 压缩后机读线末尾有机制回注的在飞工作状态：在途批档的路径与其既定边界（`§1` 已定决定摘录）、台账未结项及其编号。块只给路径与继续点；未决项的正文留在批档里，按路径读。该块由机制生成，不以摘要作者是否记得为准。读不到时压缩照常完成，且不得回注「无在飞任务」的断言。

所以 §2「上抛项 ①」现在描述的是一个**已经不存在的不一致**，必须按下面改：

- 删掉「①（待裁 · 本轮已上抛）…」整行。
- 把结论折进「关键决策」，作为一条带理由的决策，并补一条你论证里没写、但更硬的依据：`- **已定决定**：` 是提示词层面写死的固定形（决定 · 用户原话 · 时间三段），机制可以稳定地重新生成它；「未决项」在批档里没有单一锚点，读它等于让块自己变成猜测的产物。回注块的价值正在于它不靠猜。
- 验收对照第 2 行里那句「块内批档行放什么（未决项 ∥ 已定决定摘录）见上抛项 ①」删掉，改指上一条决策。

### 二、设计档 §6.1 缺 B 的增量原文，补上

现状：设计档 §6.1「摘要自带指针」只写「`SUMMARIZE_PROMPT` 增加一条硬要求——列出在飞批档路径、在途台账行号、各自未决项」，**没有给要追加进提示词的原句**。`thincoder-core/context.mjs` 的 `SUMMARIZE_PROMPT` 是本批最核心的一处措辞，交给实现席临场发挥，等于把设计决定推给下游。

要补两样：

1. **要追加进 `SUMMARIZE_PROMPT` 的原文**（英文，与既有提示词同语体），逐字写进设计档 §6.1，实现席照抄、不自行改写。
2. **它与既有那句的关系**。`SUMMARIZE_PROMPT` 现有两句是「The user's most recent request defines the current task — anchor on it.」与「Earlier requests are likely already completed and only need the one-line recap; do NOT preserve them at full fidelity」。§6.1 现在写「两条都不动」——若那句「likely already completed」原样保留，新指令与它是并存的：一句降旧请求的正文保真度，一句要求在飞清单。**这个并存关系必须在设计档里写明**，并且要说清：新指令加进去之后，摘要在什么情形下仍然可以把一条旧话题压成一行、什么情形下不许。

如果走查后判定那句假前提非改不可，那就改，并把「改哪句、改成什么」逐字写进设计档。两种走法都可以，但必须选定一种写死，不能留「实现时再说」。

### 本轮不做

- 不动 `KEEP_HEAD = 0`、切割判据、尾部预算。
- 不动需求档（已由我改完）。
- 不扩条目：本批仍是 B · C · 伴随面三条，不因这次修正长出第四条。
- 不动 `CLI 56` 的编号与用例行、不动机读清单的五档。

## 本轮 fix 指令（#25）：评审 #24 的 2🔴 + 10🟡 + 1🔵

评审结论 = `changes-required`，无 token。十一条我全部裁定为「本轮修」，没有 defer。方向如下，逐条对应评审编号。

### 🔴 1：块内台账行的状态集合取错

需求 §4 写的是「台账未结项及其编号」，设计 §6.1 的查询写死 `status: "在途"`，而同一节两段之前的裁法自己写的是「四个未结态（待讨论 ∥ 待设计 ∥ 在途 ∥ 待核销）」。`ledger-db.mjs` 的 `PENDING_STATUSES` 就是这四态。

**修法**：查询取四态（`PENDING_STATUSES`），块形状里的 `[<state>]` 因此才成立。行数变多由有界机制承担——收紧次序与整块上限已在，不要为了行数把状态集合再砍回去。

### 🔴 2：降级语义两说，且「台账库不存在」根本不是失败

同一节里「降级」写「该环整段不出现」（部分省略），「契约」写「降级给 `null`」（整块消失）。而 `ledgerQuery` 在库不存在时返回 `[]`（`ledger-cmd.mjs` 的注记是「库不在 = 空账」），所以验收 row 4 的「台账库不存在 ⇒ 块不出现」在设计里没有对应机制。

**我先把需求口径钉死**（§10 我已改，逐字）：

> 台账读失败时压缩照常完成，且该块不出现；台账库不存在按空账处理，不算读失败。

**修法**：

- 降级统一为「任一环读失败 ⇒ `workStateBlock` 返回 `null` ⇒ 整块不出现」，删掉「该环整段不出现」这个部分省略的说法。契约那一条是对的，让降级段服从它。
- 把「读失败」的判据逐项写清：`openLedger` 抛错 ∥ `node:sqlite` 动态 import 失败 ∥ `docRoot.batches` 指到的目录不可读 ∥ manifest 读不到 ∥ 推不出项目根。**库不存在不在这一列**，它是空账，块照出、只少台账行。
- 验收 row 4 三个输入改成「读失败」的三个真输入（库文件存在但不可读 ∥ `node:sqlite` import 失败 ∥ manifest 读不到），并把「库不存在 ⇒ 块照出、台账行为零」单列一条，它是空账不是降级。

### 🟡 逐条

- **3 持久化边界**：设计 §6.1 补一句——回注块随机读线，不落 `compactCheckpoint`；重启后摘要还在、块不在，原因是什么、要不要紧。这是边界，写清楚就够，不必让它持久化。
- **4 有界自相矛盾**：整块 ≤ 2000、单行 ≤ 240，但块形状允许批档行「路径 + 两条各 ≤240」≈500 超出单行界。选定一个口径写死（建议：单行界管条目行、批档行的两条决定各自受它约束而整行不受），并让验收 row 3 的读数与所选口径一致。
- **5 集成用例档名与机读清单**：`CLI 56` 的用例档要有文件名，进 §2 受影响文件机读清单（行数 = 新）。`test/RTM.md` 与 `test/rtm/loop.md` 是 `.md`，机读清单不必列，但要在增量里点名。`CLI 56` 的节注字段（交互组件 ∥ 进入口 ∥ 需求回指）在增量里给出，别留给实施席编。
- **6 零条情形**：全环可读、确实没有在飞任务时，块是「不出现」还是「出现但正文只有头尾」。选一个写死并给出理由，验收 row 2 的断言跟它对齐。注意需求只禁止「无在飞任务」这类断言，两种读法都不违反需求——所以必须由你定。
- **7 先例坐标**：§2 补「最近先例」一行，带实现坐标 ∥ 设计档章节 ∥ 先例批次，并写清对齐点或偏离理由。设计档首那段不算，评审看的是 §2。
- **8 勘察证据**：§2 补「勘察证据」一行：查过哪些公开来源档、有没有相关。查到「无相关」也要写，不写等于没查。
- **9 三问**：`WORK_STATE_REINJECT_PREFIX`、`workStateBlock`、`stripWorkStateReinjection`、新模块各补一条三问答案。重点答 `TASK_REINJECT_PREFIX` 那套「加前缀 + 注入前滤旧前缀」的既有写法：是复用（一个 helper 两个前缀）还是不可用，理由要具体。
- **10 契约的可达性**：`applyCompression` 在 `context.mjs` 里没有 export，单测档够不着。要么导出它，要么把验收 row 6 改成经 `compressFallback` / `compressIfNeeded` 触达并写清路径。另外 `workState` 是必填参数，谁算它、用哪个 `cwd` 与 `boundary`，补一张消费者行（照 §2.3 那张表的形状）。
- **11 摘要指令的枚举面**：现在的句子要求摘要列出「for every batch record whose §1 status line is not closed」，而摘要作者没有列目录的手段——要么漏，要么编一条路径。把措辞收到「它在本段对话里实际见过的那些」，或明确写「机制块是唯一枚举面，摘要只列见过的」。编出来的路径比没有更糟。
- **12 降级覆盖**：六种输入里三种没有验收行。补上，或逐个说明它为什么不需要单独测（例如与已覆盖的某一环同源）。
- **13（🔵）**：`CODE-TIER.md` 的设计时线在 §2.1 不是 §2.2，改正；度量法写上 `countContentLines`。

### 本轮不做

- 不动 `KEEP_HEAD = 0`、切割判据、尾部预算、摘要篇幅目标。
- 不再扩条目，仍是 B · C · 伴随面三条。
- 不改需求档（§10 那条我已改完，其余按现文）。
- 不动 `CLI 56` 的编号本身。

## 二轮评审 `#28` 的裁定（`#29` 执行）

六条逐条判：`#1` 接受 · `#2`/`#3`/`#4` 接受 · `#5`/`#6` 接受。

### 🔴1 降级面收窄到三环（这条我给具体口径，不要自行发挥）

评审的核实我逐条对过代码，全部成立：

- `batchDirs`（`thincoder-core/doc-check/existence.mjs`）对 manifest 读不到**不抛**——`} catch { /* 读不到声明面 ⇒ 走约定目录：判据不因声明面坏掉而停机 */ }`，随后 `return [join(root, "docs", "batches")]`。这是**刻意的既不停机口径**，不是缺陷。
- `owningProject`（`thincoder-core/manifest-discovery.mjs`）认项目根靠 `if (existsSync(join(dir, MANIFEST_REL))) return dir`，界上 `if (dir === edge) return null`。所以 manifest 不在 ⇒ 项目根推不出 ⇒ 撞的是「推不出项目根」那一环，manifest 那一环根本走不到。
- 「目录 stat / 打开失败」这条判据**没有承接方**：`batchDirs` 不做 stat，`collectMarkdownFiles` 对读不到的目录吞成空集（设计档自己引了这句）。

**改成三环，`workStateBlock` 返回 `null` 只在三种情况：**

1. 推不出项目根（`resolveLedgerRoot(cwd, boundary)` 返 `null`）；
2. `openLedger` 抛错（库档在盘、读不开）；
3. `node:sqlite` 动态 import 失败。

**「manifest 读不到」并进第 1 环**：它是同一个谓词的另一面（没有 manifest 就没有项目根），不单列。

**「批档目录读不到 / 枚举为空」不作降级**：按零本批档处理，块照出、只少批档行。理由写成一句——`batchDirs` 与 `collectMarkdownFiles` 对声明面与目录的读失败是**刻意不停机**的（`doc_check` 的既有口径），回注块跟同一口径；而台账读不到才是要整块消失的，因为台账行是块的核心事实，批档面只是路径清单。这与需求 §4 的「读失败」同义——那句后面紧跟「台账库不存在按空账处理，不算读失败」，可见「读失败」指的就是读台账这一面。

**验收跟着改**：`§2` 验收对照 row 4 由「五个读失败输入」改成「三个读失败输入 + 两条不降级的反面读数」：

- 三个降级输入各一条：块 `null`、压缩照常完成、压缩返回值与无该机制时一致，三者互不可代；
- 两条反面读数：manifest 读不到 ⇒ **块照出**、批档行按约定目录算；批档目录读不到 ⇒ **块照出**、只少批档行。这两条钉的是「不停机」口径，别写成降级。

`§2`「测试覆盖」节按同一口径改（三正两反，共五条），不要留「五输入各撞独立抛出点」那句——它现在是假话。

### 🟡2 需求落点引文换成需求现行文字

设计档 §6.1 末尾「需求落点」引的是需求改前的措辞，现状已不是那样：

- 引的是「读不到时压缩照常完成…」「台账不可达时压缩照常且该块不出现」；
- 需求 §4 现文：「读失败时压缩照常完成，且该块不出现；台账库不存在按空账处理，不算读失败，也不得回注「无在飞任务」的断言。」
- 需求 §10 现文：「…台账读失败时压缩照常且该块不出现、台账库不存在时按空账处理并照出块。」

掉的那两个词（读不到→读失败、不可达→读失败）正是「读失败」与「空账」分界所系，而这节整套语义建在这个分界上。照现行文字重引，不要保留「不可达」这个词。

### 🟡3 状态档上的「本批」字样去掉

设计档 §6.1 有两处按批次叙述的写法：「本批把它从档内私有改为导出…」「前者要改任务表回注那一格（**本批边界外**）…本批选第三条」。状态档写当前事实，不写这批改了什么。改成：

- 前者 → 直陈「`applyCompression` 是导出面，`workState` 这条契约住在它身上」，改动史留在批档。
- 后者 → 把偏离理由写成常态理由（「不共用：任务表那格自带的私有常量与内联 filter 不成面，抽公共面要动那一格」），去掉「本批选第三条」。

### 🟡4 `chat-compact.mjs` 不是 `compressFallback` 的调用点

设计档 §6.1 契约段写「它是导出面（…`thincoder-server/src/agent/chat-compact.mjs` 转口），**调用点同批补参**」，消费者表又列一行「`compressFallback` 的跨档调用点（`thincoder-server/src/agent/chat-compact.mjs` 转口的下游）| 调用方 await 一次 `workStateBlock` 后传入」。

核对结果：`thincoder-server/src/agent/chat-compact.mjs` 里 `compressFallback` **只有转口、没有调用**——`assertCoreFace(mod, ["compressIfNeeded", "compressFallback"], "context")` 与 `compressFallback: mod.compressFallback,` 两处，全档无第三处。它唯一的调用点是 `context.mjs` 的 `if (compressFallback(agent)) return true`，在核内。

改成照实写：`compressFallback` 在 server 侧是转口（装载期校验 + face 绑定，零调用点），补参只发生在 `context.mjs` 内部那一处；`compressIfNeeded` 的 server 调用点（`core.compressIfNeeded(compactPad, threshold, …)`）**签名不变**，因为 `workState` 是它在核内自己算的。

`§2` 受影响文件表里 `chat-compact.mjs` 那一行的理由（「其下游调用点需同批补参」）照同一口径改。

### 🔵5 补一句锚点假设

`cwd` 与 `boundary` 都取 `agent.cwd`，而 `owningProject` 是先看起点、界上即停（`if (dir === edge) return null`）。所以块只在**会话锚就是项目根**时出得来；会话锚在项目内层子目录时落进「推不出项目根」，块不出现。

在消费者表下面补一句：这是与台账工具面同一条既有约束（台账面 `boundary` 也取会话锚），块缺席不是新缺口。一句话即可，不要展开。

### 🔵6 把计算点绑到可达性门之后

消费者表第一行现在写「本函数在 `applyCompression` 之前 await 一次 `workStateBlock`」——「之前」也覆盖了压根不压缩的路径，那会在每一回合都白读一次盘加开一次库。

改成：计算点在 §5.1 流程的**第 ⑤ 步可达性门通过之后、摘要请求之前**算一次；第 ⑥ 步摘要失败转 `compressFallback` 时**复用同一个值**，不重读。这样没压缩的回合零 I/O，一次压缩只读一次。

### 边界（本轮不做）

不动需求档（`读失败` 的口径已够用，🔴1 的修法不需要改它）· 不动 `KEEP_HEAD = 0` / 切割判据 / 尾部预算 · 不扩条目 · 不动 `CLI 56` 编号 · 不动 `#21` 的「五档不动」结论。

## 三轮评审 `#31` 裁定（`pass` 但**不发 token**，先补两条会分叉的缺口）

`#31` 判 `VERDICT: pass`，🔴 0 · 🟡 3 · 🔵 2，token 已发（`ee93663c…`）。**我不发这个 token**，先让设计席补三条再重送。理由不是这五条有多严重，是其中两条会让实现席在缺设计的地方自己拿主意——那正是本会话已经栽过一次的坑。

### 为什么先修：两条会分叉

**🟡1 伴随面（`COMPACTION_PREFIX` 尾句）在两条文档里都没有措辞。** `#31` 查得准：`§2` 条目 3 只写「尾句把模型指向 `memory`…改为指向批档与台账」，并宣称「机制单源 = 设计档 §6.1」；而 §6.1 全篇没有一处讲 `COMPACTION_PREFIX`，唯一的出现是在三问的 `existing but unusable:` 答案里当坐标提了一句。验收 row 6 也只读「尾句不再指向 `memory`，指向批档与台账」。

结果就是：这**一句模型会读到的中文**没有出处。让实现席临场编，等于把设计决定推给下游——`#23` 已经为 B（`SUMMARIZE_PROMPT`）判过同一件事：措辞不留档，编出来的句子和设计意图对不上，事后无从核对。

**🟡2 插入点没钉死，而验收行断的是位置。** 验收 row 2 读「压缩落地后机读线**末尾**出现一条以 `WORK_STATE_REINJECT_PREFIX` 起头的 `user` 消息」，需求 §4 也写「机读线末尾」。设计只说「与任务表回注同一处（`applyCompression` 末尾）」。但 `applyCompression` 末尾在 planMode 开启时还会再压一条 plan-mode 提醒——照「同一处」字面做，块落在倒数第二条，这条验收在 planMode 会话里就是假话。两种做法都能过「块出现了」那一半，过不了「末尾」那一半。

### 五条逐条处置

| # | 处置 | 修法 |
|---|---|---|
| 1 | 修 | 设计档加一小节（放 §6 或 §6.1 均可），把 `COMPACTION_PREFIX` 尾句的新措辞写出来，并写清它为什么改成指向批档与台账（工作状态的事实住在批档与台账里，`memory` 没有）。措辞要具体到可直接落字，不是「指向批档」四个字 |
| 2 | 修 | 钉死插入位置：块压在 plan-mode 提醒**之后**（那就真是末尾，§4 与验收 row 2 的字面同时成立），或在设计里写明 planMode 时哪一条为准。二者选一，写死，不留选择给实现席 |
| 3 | 修 | 设计档 §10「验证」补上 §6.1 这组读数（块出现且在末尾 ∥ 二次压缩只留一份 ∥ 三个台账读失败块不出来而压缩照常 ∥ 空账与零条块照出），与§10 里其他机制的条目同一种写法 |
| 4 | 修 | 降级那条日志：要么给一条读数（`logEvent` 被调一次、带原因），要么把那半句删掉；并把 `logEvent` 点名（§1.1 的同款句子是点了名的，§6.1 这句没点） |
| 5 | 修 | `§2` 的档位结论旁边补 `applyCompression` 的函数档位视角：它已在 100 行审视线上，本批又往里加第三段回注；写清是「一条概念、内联保留」的理由，还是本批要提取。只写结论与理由，不必改代码 |

### 边界

本轮**只动** `docs/core/design/CONTEXT-COMPACTION.md` 与批档 `§2`。不动需求档、不动 `§1`、不动代码、不动 `CLI 56` 编号与用例行。

## 第四轮评审（`#33`）裁定

`#33` = `VERDICT: pass`，🔴 0 · 🟡 4 · 🔵 2，token ``，designId `08cbfba7-6b5a-47c7-908a-47344c25dfd5`。

**不放行改文档**：评审已通过，此刻动设计档或 `§2` 会封掉这个 token，实现席就得等一轮重审。四条 🟡 与两条 🔵 记在下面，实现交付之后由设计席清理（与 `digest-redeliver-marker` 那批同一路径）。

### 逐条

| # | 严重度 | 裁定 | 说明 |
|---|---|---|---|
| 🟡1 | 设计档内部同一机制两处矛盾 | **修**（实现后） | §5「降级链」第 2 项「连续失败达到当前上限后确定性 fallback」与 §9「失败可以先来几次，达到上限那一步才降级」，和 §5.1「摘要失败一次就走到丢弃」+ 需求 §2「摘要失败一次即转丢弃，不等连续失败累计」+ `compressIfNeeded` 第 ⑥ 步的实际行为相反。评审自己判为预存问题、与本批改动无关，我同意这个定性——但它落在本批 §6.1 新写的消费者表所指的第 ⑥ 步上，读者会顺着新表读到旧口径。修法：让 §5.1 第 ⑥ 步做唯一描述，§5 那一项与 §9 那句删掉或改成同口径 |
| 🟡2 | 验收面漏批档行内容 | **修**（实现后） | 需求 §4 明写「在途批档的路径与其既定边界（`§1` 已定决定摘录）」，而 `§2` 的验收行只判「块出现」「四态行齐」「带批档那一行不受单行界」——没有一条断言批档行里真有路径与决定。设计 §6.1「块的形状」把切片规则写死了，却无人验证。补一条读数：指一本 §1 带三条以上已定决定的在途批档，块里应出现项目根相对路径与至多两条决定，各截到 `·` 之前 |
| 🟡3 | import 形未写 | **部分采纳** | 采纳动作（把批档枚举那一面的 import 形写进 §6.1，与台账那条动态 import 并列），**否掉理由**。它说新模块会经 `batch-lifecycle.mjs` → `design-slots.mjs` → `advisor-async.mjs` 兜回 `context.mjs` 形成静态环——环真实存在（`thincoder-core/agent-tools/advisor-async.mjs` 里确为 `import { pushReal } from "../context.mjs"`），但这类环在本仓是既有常态：`thincoder-core/agent-tools/context.mjs` 直接 `import { pruneStaleToolOutputs } from "../context.mjs"`，`thincoder-core/agent/digest-account.mjs`、`thincoder-core/agent/turn-loop.mjs` 等十余处同理，且长期跑绿。所以「会造成环」不构成新风险，只构成「别让实现者自己选」这一条理由 |
| 🟡4 | 状态档上的施工账 | **修**（实现后） | 设计档 §6.1 仍有「而那一格本批一字不动」与两处「实现席照抄，不自行改写」。状态档写当前事实，不写这批改了什么、也不对某个席位下指令 |
| 🔵5 | 决定条目的选取顺序未钉 | **修**（实现后） | 「最多两条」没说取前两条还是后两条；本批 `§1` 自己有五条已定决定，读者看不出真实块长什么样。钉死顺序后，🟡2 补的那条读数才可判 |
| 🔵6 | `context.mjs` 行数 | **不修，留作读数差** | `§2` 记批起 358，评审逐行数到末行得 359（同法 `context-echo.mjs` = 99，与表一致）。两者都远在 500 线下，结论不变；收口门按批起快照比 |

### 一条要记的方法教训

`#33` 的报告尾带了 `[host-verified] 0/3 citations match` —— 它引 `thincoder-core/agent-tools/advisor-async.mjs` 的那句 `import { pushReal } from "../context.mjs"`，被判「file unreadable」。实测该文件在盘、该句就是它的内容。**检查器按相对路径解析失败时给出的「读不到」，和「引文不存在」打印成同一个形状**，若不复核就会把一条真证据当伪造撤掉，或反过来把伪造当真。这条待后续批次核对检查器的解析根，记账备查。

### `#35` 实现交付核实（主 agent 实读，2026-11-16 20:12）

**读数**：`node test/run.mjs` → `tests 227 / pass 227 / fail 0`、exit 0。`#30` 时为 225，本批新增 `CLI 56-1`∥`56-2` 两例正是差额。`git diff HEAD --stat` 共 14 档，表外档 `thincoder-core/context-echo.mjs` 的 2 行改动是 `COMPACTION_PREFIX` 新尾句，属设计要求。

**逐条对设计锚（全部对上）**：

- `thincoder-core/compaction-work-state.mjs` 新档：**243 行**（本轮 `countContentLines` 实读。该量法就是数行数、末行换行不计，所以这里「文件行」与「内容行」是同一个数；`#35` 报告写 225，与实读不符，按实读）。三常量 `WORK_STATE_REINJECT_PREFIX` ∥ `WORK_STATE_MAX_CHARS = 2000` ∥ `WORK_STATE_LINE_CHARS = 240` 形如 §6.1。
- 降级三环 `no-project-root` ∥ `sqlite-import-failed` ∥ `ledger-open-failed`，各自 `skip()` 后返 `null`。
- 批档面 `loadBatchFace` 失败按 `walk = () => []` 吞掉、块照出（§6.1「批档面读不到不作降级」）。
- `assembleBlock` 零条时正文只有首行与尾行：块照出——`null` 已被读失败占用。
- `thincoder-core/context.mjs` 抽出 `reinjectAfterCompaction(agent, workState)`，三段顺序写死「任务表 → plan 提醒 → 工作状态块」，故 planMode 下块仍在末尾。
- `assertWorkState` 必填无默认、缺传当场抛并点名参数；`applyCompression` ∥ `compressFallback` 两处同款。
- `workStateBlock({ cwd, boundary })` 的调用点落在可达性门之后、摘要请求之前：没压缩的回合零 I/O，一次压缩只读一次盘。
- `SUMMARIZE_PROMPT` 假前提句已换，并新增 `WORK STILL IN FLIGHT: list it as pointers, not prose…` 一条。
- `test/integration/compaction-work-state-block.test.mjs` 216 行 ∥ `test/RTM.md` 登记 `CLI 56`（册 `loop`）∥ `test/rtm/loop.md` 节注。

**一条裁定被我判错，记录在案**：

`#33` 的 🟡3 我此前裁为「静态环在本仓是既有常态，不需写进设计」，依据是 `thincoder-core/agent-tools/context.mjs` 静态引 `../context.mjs` 亦照常工作。

`#35` 实测推翻。`thincoder-core/compaction-work-state.mjs` 的注释记：「静态引进来就把整条 `context.mjs` 加载链拖进环里死锁（实测：`import("thincoder-core/context.mjs")` 永不落定）」。

原因是 `thincoder-core/advisor/loop.mjs` 带顶层 `await import`（本轮实读：该档第 35–37 行三条 `await import(...)` 落在模块顶层，不在函数内），那一环与既有那条不同类。实现已改为两个面都走动态 import：台账链因 `ledger-db.mjs` 静态引 `node:sqlite`，批档链因这条环。

**于是 🟡3 的处置从「不需要」变为「要写」**：

这个判断现在只活在代码注释里，设计档 §6.1「读面与单源」只写了台账链一条义务。

§6.1 必须补上批档链这一条并给出死锁实测的理由，否则下一个人照设计静态引会拿到一个永不落定的 import。

### 派单：清 `#33` 六条（设计席 fix round，实现已交付，seal 已解除）

规则：**实现已落地**，所以这轮可以改设计档——但仍然只改文档，不动实现码。改完设计档与本批档 §2 必须同口径。

- **🟡1 降级触发两说**：设计档 §5「降级链」第 2 项与 §9「呈现」那句，说 fallback 发生在「连续失败达到上限」，而 §5.1 第 ⑥ 步与需求档 §2 都说「摘要失败一次即转丢弃」。实现取后者。删掉那两处或改成同一口径，一处描述、别处只指路。
- **🟡3 import 形（内容见上一节）**：§6.1「读面与单源」补批档链那条义务，并写清两个面各自必须动态 import 的理由（台账链 = `ledger-db.mjs` 静态引 `node:sqlite`；批档链 = `advisor/loop.mjs` 顶层 `await import` 造成的死锁，附实测结论）。
- **🟡4 施工账**：§6.1 的「本批一字不动」改成常设理由（那一格带私有常量与内联 filter，抽公共面要动它）；「实现席照抄，不自行改写」改成说明这两段是提示词的规范措辞。
- **🔵5 选取顺序**：§6.1「块的形状」写明取 §1 里**文档顺序的头两条**（实现即 `RULINGS_SHOWN = 2` + `slice(0, 2)`）。
- **🟡2 验收补读数**：批档 §2 验收对照补一条——指一份 §1 带三条以上 `- **已定决定**：` 的在途批档，块要出它的项目根相对路径与至多两条决定、每条截到 `·` 之前；另指一条超长路径，收紧次序要把省略条数写出来。
- **🔵6 行数**：不在本轮。`thincoder-core/context.mjs` 已因本批增长，收口时按 `CODE-TIER` 的 tier reading 重取，届时对照 500 线与函数档位。

**边界**：`§5`∥`§9`∥`§6.1` 与批档 `§2` 之外一律不动；实现码、`test/rtm/loop.md`、需求档都不改。需求档 §2 已经是对的，若发现它也要动，停下来上抛，别自己改。

**派单补一条（`#35` 报告上抛第 2 条，已 send 给 `#38`）**：实现里第二/三档收紧只留 `…`、没写出省略条数，而 §6.1「越限收紧次序」写的是「每次收紧都写出省略条数」。两处必须收到一处：要么每档都写出条数，要么说明哪一档不写及理由。`#35` 已交付，故以设计档描述实际行为为准；若设计席判断是实现错，上抛而不是自行改口径——改代码是新一轮实现，要另有授权。

**`#35` 报告另两条读数（本轮实收）**：`applyCompression` 由 105 内容行降到 87（函数档位处置见效）；红跑 = 临时把注入条件改恒假后集成 `1 pass / 1 fail`、单测 `13 pass / 2 fail`，恢复后全绿——判据能红的那一半有读数。

**🔵6 行数裁定（本轮实读，用收口门自己的尺）**

量法 = `countContentLines`（`thincoder-core/agent-tools/batch-tier-gate.mjs`，注释「内容行数（末行换行不计）——本档是它唯一的消费面」）。它数的就是行数，所以「文件行」与「内容行」是同一个数，不是两个口径。

三档实测：

- `thincoder-core/context.mjs`：批起快照 **358** ∥ 工作树 **398**
- `thincoder-core/context-echo.mjs`：两处均 **99**
- `thincoder-core/compaction-work-state.mjs`：工作树 **243**（快照无此档 ⇒ §2 第三列写「新」，已对）

结论两条：§2 给 `context.mjs` 的 358 **是对的**，`#33` 报的 359 是它自己「逐行数到末行」手数的另一把尺，作废 · `#35` 报告写新档 225 亦与实读不符，按 243。

影响：无一份档越过 500 线，§2 的「无一份档越过设计时线」结论不变。

## §2 批次任务与设计（eng-designer）
**状态行**：设计完成（#33 六条落地：§5 降级链第 2 项与 §9 那句统一为「摘要失败一次即转丢弃」、单点描述指 §5.1 第 ⑥ 步；§6.1「读面与单源」补批档链动态 import 义务与死锁实测理由；施工账改常态理由（三处）；新增 §6.1「取法」钉死文档顺序头两条；「有界」按条目级省略 ∥ 字符级截断两种单位写死并说清哪一档不报条数；§10 补批档行与收紧条数读数；§2 补验收 row 8、测试覆盖与两条关键决策（🔵6 行数留收口重取））



### 本批条目（覆盖）

- **B · 摘要自带指针**：`SUMMARIZE_PROMPT`（`thincoder-core/context.mjs`）两处——把「Earlier requests are likely already completed…」那句改写为「may already be completed + 在飞例外」，并在其后增一条硬要求：列出在飞批档路径、在途台账行号、各自未决项。两段英文逐字原文写死在设计 §6.1「摘要指令的改法」，实现席照抄、不自行改写。设计落点 = `docs/core/design/CONTEXT-COMPACTION.md` §6.1「摘要自带指针」∥「摘要指令的改法」。
- **C · 机制回注**：压缩落地时在机读线**最后一条**位置注入工作状态指针消息（`user` 角色，自带前缀，注入前滤掉旧版本）。三段回注同住 `reinjectAfterCompaction`，顺序 = 任务表 → plan 提醒 → 工作状态块，故 `planMode` 会话里块也在末尾。设计落点 = `docs/core/design/CONTEXT-COMPACTION.md` §6.1「注在哪里」∥「契约」。
- **伴随面 · 压缩注记的指路词**：`COMPACTION_PREFIX`（`thincoder-core/context-echo.mjs`）尾句把模型指向 `memory`，而工作状态的事实源是台账（用户数据目录 SQLite）与批档（`docs/batches/`）。改为指向批档与台账。依据 §1 证据三：`thincoder-core/context-echo.mjs`「Check memory search for any missing decisions.」——B/C 落地而注记不改，压缩后模型读到的第一段文字仍把它引去没有事实源的地方。设计落点 = `docs/core/design/CONTEXT-COMPACTION.md` §6.1「压缩注记的尾句」（新尾句逐字写死在那里，实现席照抄）。

设计面不重述机制细节：机制单源 = 设计档 §6.1。

**最近先例**：

- 实现坐标 = `thincoder-core/context.mjs` 的任务表回注：`TASK_REINJECT_PREFIX` 常量 + 注入前 `filter` 掉旧前缀 + 条件 `push`，三件都在 `applyCompression` 末尾。
- 设计档章节 = `docs/core/design/CONTEXT-COMPACTION.md` §1.2「整段移出的载体是切片自己的首项」——那里论证了回注为什么取 `user` 角色。
- 先例批次 = 把任务表回注从摘要正文里移出来那一批，档内只留结论不留批名（依据 `thincoder-core/context.mjs`「no longer embedded in the summary body (would duplicate and grow stale)」），坐标即这条注释。
- 对齐点 = 前缀常量 + 注入前滤掉旧前缀 + 注在同一位置 + `user` 角色 + 条目不进摘要正文。
- 偏离点 = 不复用那两处代码。任务表那条是档内私有常量加内联 `filter`，抽成带前缀参数的公共函数换不到东西（两条线仍只在各自处出现）；前缀常量与滤旧那一行因此各留原处，理由详见设计 §6.1「本节的函数与常量三问」的前缀那条。回注的**顺序与位置**是另一件事，那一条抽成 `reinjectAfterCompaction`（函数档位见「关键决策」）。

**勘察证据**：

- 已读 = `docs/core/design/CONTEXT-COMPACTION.md`（全档）· `docs/core/standards/CODE-TIER.md` §2.1 ∥ §7 · `test/rtm/loop.md` 的 CLI 11 ∥ CLI 15 ∥ CLI 16 三节（节注字段形状与「证据」列约定）。
- 已读代码面 = `thincoder-core/context.mjs` ∥ `context-echo.mjs` ∥ `ledger-cmd.mjs` ∥ `ledger-db.mjs` ∥ `agent-tools/batch-lifecycle.mjs`。
- 相关 = §1.2 的 `user` 回注理由、§6 的 `compactCheckpoint` 形状、loop.md 的节注字段约定。
- 无相关 = 没有既有的「工作状态回注」设计或先例可对齐；B 的指令与新模块都是新写的东西。

### 验收对照（每条一个读者可判的读数）

| # | 条目 | 验收（谁读、读到什么算对） | 需求出处 | 设计出处 |
|---|---|---|---|---|
| 1 | B | 读 `thincoder-core/context.mjs` 的 `SUMMARIZE_PROMPT`：改写句与新增句与设计 §6.1「摘要指令的改法」两段英文逐字一致；新增句列出在飞批档路径 + 台账行号 + 各自未决项，且限定「只列本段对话里实际见过的」、明写不许编路径与编号；差异一处或缺少该条即未落 | 需求 §4「摘要与双线」的「摘要保留当前任务、设计决策、文件、未决点和约束，区分已完成与进行中」 | 设计 §6.1「摘要自带指针」∥「摘要指令的改法」 |
| 2 | C | 压缩落地后机读线末尾（`planMode` 会话里也压在 plan 提醒之后）出现一条以 `WORK_STATE_REINJECT_PREFIX` 起头的 `user` 消息；台账行按四态取（待讨论 ∥ 待设计 ∥ 在途 ∥ 待核销），不是只取「在途」；同一会话压两次 ⇒ 只有一条（旧的被滤掉）；三个降级环全可读且零条时块**照出**、条目区为空 | 需求 §4「压缩后机读线末尾有机制回注的在飞工作状态」· 需求 §10「压缩后回注块出现、二次压缩只留一份」；块内批档行放什么见「关键决策」里「块里放『§1 已定决定』摘录，不放『未决项』正文」一条；零条为何照出见设计 §6.1「降级」末两条 | 设计 §6.1「注在哪里」∥「块的形状」∥「降级」 |
| 3 | C 有界 | 伪造 50 条未结台账行 ⇒ 块总长 ≤ `WORK_STATE_MAX_CHARS`，且被砍的条目数写在块里（零静默截断）；每条台账行与每条无批档的批档行各自 ≤ `WORK_STATE_LINE_CHARS`；带批档的那一行（路径 + 两条已定决定）不受单行界、只受整块界 | —（需求无对应条目：有界是设计取舍） | 设计 §6.1「有界」 |
| 4 | C 降级 | 三个读失败输入各跑一次——① 推不出项目根（manifest 不在盘 ∥ 会话锚落项目内层）② 库档在盘但读不开（`openLedger` 抛）③ `node:sqlite` 动态 import 失败——每次压缩照常完成、块 `null`、压缩返回值与无该机制时一致；且不出现「无在飞任务」一类断言。三条各撞一个抛出点，各要一条读数，不互代。另两条反面读数**不是降级**：manifest 在盘但读不出 ⇒ 块**照出**、批档行按约定目录 `docs/batches` 算；批档目录读不到 ⇒ 块**照出**、只少批档行；三个读失败各留一行 `compaction:work-state-skip`，`reason` 与该环对应（读 `todayLogPath()`，测试缝 `_setLogsDirForTest`），空账与零条两形零条该行 | 需求 §4「读失败时压缩照常完成，且该块不出现；台账库不存在按空账处理，不算读失败，也不得回注「无在飞任务」的断言」· 需求 §10「台账读失败时压缩照常且该块不出现」 | 设计 §6.1「降级」 |
| 5 | C 空账 | 库档不在盘跑一次：块**照出**、台账行为零、批档行照列，压缩返回值不变。反面读数 = 同一入口在 row 4 的 ② 下块不出现——空账与读失败两形可分辨 | 需求 §10「台账库不存在时按空账处理并照出块」 | 设计 §6.1「降级」∥「库不存在不在此列」 |
| 6 | 伴随面 | 读 `thincoder-core/context-echo.mjs` 的 `COMPACTION_PREFIX`：尾句与设计 §6.1「压缩注记的尾句」那句逐字相同（差异一处即未落），且不再把 `memory` 当查找指向 | —（§1 证据三；需求无对应条目） | 设计 §6.1「压缩注记的尾句」 |
| 7 | 契约 | `applyCompression`（本批导出）与 `compressFallback` 的 `workState` 缺传 ⇒ 抛且报文点名该参数（不是静默无块）；传非字符串且非 `null` 同判 | —（设计级契约，需求不涉及） | 设计 §6.1「契约」 |
| 8 | C 批档行内容 | 指一本 `§1` 带三条以上 `- **已定决定**：` 的在途批档 ⇒ 块里出现它的项目根相对路径（`/` 分隔）与**文档顺序头两条**决定，每条截到 `·` 之前，超出部分写成「（另 N 条读档）」且 N = 总数 − 2；另造数本长路径在飞批档使整块越过 `WORK_STATE_MAX_CHARS` ⇒ 每条批档行的已定决定整段让位、写成「N 条已省略，读档」（N 为真值），路径保留（过长处以 `…` 收），条目仍挤不下被整条丢时块内有一行「另省略 N 条」——条目级省略必写条数，字符级截断只留 `…` | 需求 §4「在途批档的路径与其既定边界（`§1` 已定决定摘录）」 | 设计 §6.1「块的形状」∥「取法」∥「有界」 |

### 关键决策

- **两支都做，C 承重**：摘要由模型写，写漏即丢；回注由机制写，压缩发生必有。只做 B 等于把确定性押在遵守指令上，只做 C 则块里只有指针、没有各自未决项。设计 §6.1 已写死这层分工。
- **不动 `KEEP_HEAD = 0`、切割判据、尾部预算**（§1 已定决定「不动 `KEEP_HEAD = 0`」）。本节补的是指针，不是把旧任务正文拉回注意力。
- **块里放「§1 已定决定」摘录，不放「未决项」正文**：批档里 `- **已定决定**：` 是提示词层面写死的固定形（决定 · 用户原话 · 时间三段），机制可以稳定地重新生成它；「未决项」在批档里没有单一锚点，读它等于让块自己变成猜测的产物——回注块的价值正在于它不靠猜。未决项的正文留在批档里，块给路径与继续点。需求 §4 已按此改写（§1 已定决定「需求档补两条」之后的裁定）。

- **零条时块照出，正文只有首尾**：`null` 已经被「读失败」占用，零条若也返回 `null`，读的人与读验收的人都分不出「读了、没有」与「没读到」，而验收 row 4 与 row 5 正是靠这一格分辨。块出现时不写任何「无在飞任务」的断言，需求禁止的那句话因此不出现。
- **降级只留一形**：读台账这一面失败 ⇒ `null` ⇒ 整块不出现。「该环整段不出现」那半形删掉——两说并存时，少一行到底意味着读失败还是零条，读的人判不出来，而这正是块要回答的问题。**批档面读不到不作降级**：`batchDirs` 与 `collectMarkdownFiles` 对声明面与目录的读失败是刻意不停机（`doc_check` 的既有口径），回注块跟同一口径，按零本批档处理、块照出。台账行是块的核心事实，批档面只是路径清单——这是两面的分界。
- **台账取四态，不为行数砍回去**：需求写「台账未结项」，`thincoder-core/ledger-db.mjs` 的 `PENDING_STATUSES` 就是那四个未结态的定义处；只取「在途」会把待核销与待讨论的活整批漏掉。行数变多由有界机制承担，状态集合不缩。
- **单行界管条目行，不管带批档的那一行**：批档行是「路径 + 两条已定决定」，两条决定各 ≤ `WORK_STATE_LINE_CHARS`，整行不受它管；否则 240 字符装不下路径加两条决定，形状与界限自相矛盾。整块 2000 字符仍是硬上界。

- **决定摘录取文档顺序头两条，顺序钉死**：`§1` 正文里按文档顺序取头两条（`RULINGS_SHOWN` = 2，`slice(0, RULINGS_SHOWN)`），超出部分报「（另 N 条读档）」。顺序不钉，读者无法从档上算出块里会出现哪两条；取短的或取新近的，会让同一份批档在两个时刻出两个块。设计落点 = §6.1「取法」。
- **省略分两种单位，条数只报在条目级**：条目级（决定超两条 ∥ 决定整段让位 ∥ 条目整条丢弃）各写出条数；字符级（台账行标题截短 ∥ 第三档标题整条让位 ∥ 过长路径）只留 `…`——截的是字符预算，报字符数对读的人没有用处，而 `…` 已让「被砍过」与「本来就没有」可分辨（§1.2 的标记规则）。设计落点 = §6.1「有界」。

- **函数档位：三段回注提取为 `reinjectAfterCompaction`**：`applyCompression`（`thincoder-core/context.mjs`）实测 105 内容行，已在 `docs/core/standards/CODE-TIER.md` §3 的「≥100 主动审视并提取有独立语义的子函数」档（读数与命令见「受影响文件」的函数档位一条）。本批的处置是提取，不是把三段 push 内联加进去：抽出的面 = 「压缩后把继续点按固定顺序放回机尾」，顺序（任务表 → plan 提醒 → 工作状态块）因此在一个函数体里读得出，验收 row 2 的「末尾」也从一句注释变成结构事实。改动是逐字搬家三段 push、不新增行为；`workState` 由调用方给，helper 不读盘。

- **否掉的候选：改 `NOTE_ESTIMATE` 把回注块计入尾部预算**。块随在飞条目数变长，而 `NOTE_ESTIMATE` 是一个定值；把它算大就是在每次压缩里多留一份头和尾的余量，代价落在一条常态路径上。选的是与任务表回注同一条既有残余（`context.mjs` 头注「同向低估…不会把本该压的格拦下」）：低估有界、方向安全，守卫面仍抛三实数。
- **否掉的候选：复用 `findInFlightBatch`**。它在 0 个或 ≥2 个在飞批档时抛（`thincoder-core/agent-tools/batch-lifecycle.mjs`），而多本在飞批档并存合法（2026-10-27 用户裁定）。回注面要「全部列出来」，默认定位面要「唯一目标」——两个问题。块内改用 `collectMarkdownFiles` + `readBatchStatusLine` 两个既有面。
- **否掉的候选：新增一条 `re-anchor` 工具让模型自己查**。压缩后模型不知道该查，正是本批要修的缺口；再加一个「需要模型自觉调用」的面，等于把同一个前提搬了个位置。

### 受影响文件（机读清单）

| 档 | 分拆方案 | 行数 |
|---|---|---|
| thincoder-core/compaction-work-state.mjs | — | 新 |
| thincoder-core/context.mjs | — | 358 |
| thincoder-core/context-echo.mjs | — | 99 |
| thincoder-server/src/agent/chat-compact.mjs | — | 321 |
| docs/batches/2026-11-16-compaction-work-state.test.mjs | 单测档，收口删除 | 新 |
| test/integration/compaction-work-state-block.test.mjs | — | 新 |

- 行数 = 批起快照读数，量法 `countContentLines`（`thincoder-core/agent-tools/batch-tier-gate.mjs`）——标准档 §7 规定这一个量法，手数与编辑器行号都不是同一把尺。
- 无一份档越过设计时线：设计时线 = `docs/core/standards/CODE-TIER.md` §2.1「设计时：500」，最大者 358 行（`thincoder-core/context.mjs`），故本批没有分拆处置要写。
- 函数档位先于文件档位（`CODE-TIER.md` §3）：`applyCompression` 实测 105 内容行——量法 = `import { countContentLines } from "./thincoder-core/agent-tools/batch-tier-gate.mjs"`，对 `function applyCompression(` 到它收尾 `}` 那一段取读数，输出 `{"startLine":76,"endLine":180,"span":105,"contentLines":105}`。已在「≥100 主动审视并提取」那一档，处置见「关键决策」的函数档位一条（提取 `reinjectAfterCompaction`）。
- `thincoder-server/src/agent/chat-compact.mjs` 进清单的理由：`compressFallback` 的 `workState` 必填无默认，该档是它的转口（`assertCoreFace(mod, ["compressIfNeeded", "compressFallback"], "context")` 与 `compressFallback: mod.compressFallback`），零调用点——补参不发生在这一档。**实施轮的活**：扫 `compressFallback(` 的调用点（全仓唯一一处 = `context.mjs` 的 `if (compressFallback(agent)) return true`）补参，不许加默认值；`compressIfNeeded` 的 server 调用点（`core.compressIfNeeded(compactPad, threshold, …)`）签名不变，`workState` 是它在核内自己算的。
- 实施轮附带一处注释同步：`context.mjs` 里 focus 块头注写「`SUMMARIZE_PROMPT` 文本零改」（依据 `thincoder-core/context.mjs`「`SUMMARIZE_PROMPT` 文本零改」）——B 落地后该断言不再成立，同批改为「除 B 的两处外文本零改」，注释与代码同步。
- 两份 `.md` 不进机读清单（`.md` 不计行数），但本批要写：`test/RTM.md` 的索引行与 `test/rtm/loop.md` 的 `## CLI 56.` 节。

### 测试覆盖

单测档 = `docs/batches/2026-11-16-compaction-work-state.test.mjs`（与批档同名同目录、收口删除）。跑法：`node --test docs/batches/2026-11-16-compaction-work-state.test.mjs`。

- 覆盖面 = 上表 1–8。
- 降级三个输入各一条（推不出项目根 ∥ `openLedger` 抛 ∥ `node:sqlite` import 失败）：块 `null`、压缩照常完成、压缩返回值与无该机制时一致——反面那一半是判据能失败的那一半。
- 两条不作降级的反面读数：manifest 在盘但读不出 ⇒ 块**照出**、批档行按 `docs/batches` 算；批档目录读不到 ⇒ 块**照出**、只少批档行。
- 空账一条：库档不在盘 ⇒ 块在、台账行为零。它与上面三条互为反面，两条都跑才分辨得出「读失败」与「没有」。
- 零条一条：三个降级环全可读、零条目 ⇒ 块在、条目区为空。
- 契约一条：`applyCompression` 与 `compressFallback` 各缺传 `workState` 一次，断言抛出且报文点名该参数。`applyCompression` 本批导出，这条不经间接触达。
- 伴随面一条：`COMPACTION_PREFIX` 尾句与设计 §6.1「压缩注记的尾句」那句逐字相同（差异一处即未落）。
- 批档行内容两条（row 8）：一本 `§1` 带三条已定决定的在途批档 ⇒ 块里有它的项目根相对路径、文档顺序头两条决定（各截到 `·` 之前）与「（另 1 条读档）」；数本长路径在飞批档使整块越 `WORK_STATE_MAX_CHARS` ⇒ 决定整段让位写成「N 条已省略，读档」（N 为真值），路径过长处以 `…` 收、说明段不被切，条目整条被丢时块内有「另省略 N 条」。反面那一半：条数与真值一致且非零，静默截断（只有 `…`、没有条数）在条目级处出现即未落。
- 日志一条：三个降级输入各写一行 `ev = "compaction:work-state-skip"` 且 `reason` 与该环对应（`_setLogsDirForTest` 指到临时目录后读 `todayLogPath()`）；空账、零条与两条不作降级的反面读数各零条该行。

### 集成增量（`test/RTM.md`）

故事号 = `CLI 56`（属册 `loop`），号由 §1 已定决定「本批集成用例编号 = `CLI 56`」定下。落点三处同一批写入：索引表 `test/RTM.md` 的 `CLI 56` 行 · `test/rtm/loop.md` 的 `## CLI 56.` 节 · 用例档 `test/integration/compaction-work-state-block.test.mjs`。

- **新增一例**：`CLI 56`「压缩后带得回在飞工作状态：压两次只留一份，台账读不到时照常压缩」。
- 用例行两条：`56-1` 压缩后机读线末尾带以 `WORK_STATE_REINJECT_PREFIX` 起头的块、台账四态行齐、同一会话压两次只剩一条；`56-2` 台账库档在盘但读不开 ⇒ 压缩照常完成、块不出现。
- 节注字段（`test/rtm/loop.md` 的节注行，按该册既有形状给全，不留给实施席编）：目的 = 压缩之后模型仍知道有哪些活在飞、去哪儿读；需求回指 = `docs/core/requirements/CONTEXT-COMPACTION.md`「摘要与双线」∥「验收」；设计回指 = `docs/core/design/CONTEXT-COMPACTION.md`「工作状态的找回」；交互组件 = `thincoder-core/compaction-work-state.mjs`（块生成）· `thincoder-core/context.mjs`（注入与滤旧）· `thincoder-core/ledger-cmd.mjs`（台账读）· `thincoder-core/agent-tools/batch-lifecycle.mjs`（批档枚举）；进入口 = CLI 会话跨过压缩线自动压一次 ∥ 同一会话再压一次；三态（行序）= 56-1 正常 · 56-2 错误（降级）。
- 「证据」列 = `test/integration/compaction-work-state-block.test.mjs`。
- **改写**：零例。本册 `CLI 11` ∥ `CLI 16` 的判据面是守卫、丢弃、派生链与百分比，不判机读线末尾的消息集合——这是照那两张用例行读出的推断，不是跑过的读数；实施轮若回注块让压后估算越过 `CLI 11` 的余量，先复核那一例的夹具，不改用例判据。
- **删除**：零例。

### 上抛项

- **②（已裁）需求档补 C 的条目、集成号定在 `CLI 56`**：两条由 §1 已定决定「需求档补两条」∥「本批集成用例编号 = `CLI 56`」落下，需求 §4 ∥ §10 与上「集成增量」已按它们重写。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-16

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | 设计 §6.1「读面与单源」`ledgerQuery({ cwd, boundary, status: "在途" })` vs 需求 §4「台账未结项及其编号」· §6.1 裁法「四个未结态」· `PENDING_STATUSES` in `ledger-db.mjs` |
    | 2 | 🔴 | New | 设计 §6.1「降级」「该环整段不出现」 vs 「契约」「降级给 `null`」· 需求 §10「台账不可达时…该块不出现」· 验收对照 row 4「块不出现」· `ledgerQuery`'s `库不在 = 空账` |
    | 3 | 🟡 | New | 设计 §6「`compactCheckpoint` = `{ note, turnsCovered }`」· `SESSION.md` §2「摘要注记 + 其后轮记录的投影 + `activeRaw`」 |
    | 4 | 🟡 | New | 设计 §6.1「有界」「整块 ≤ `WORK_STATE_MAX_CHARS`，单行 ≤ `WORK_STATE_LINE_CHARS`」 vs 块的形状「各 ≤ `WORK_STATE_LINE_CHARS`」 |
    | 5 | 🟡 | New | 记录 §2「集成增量」「`test/integration/` 下的用例档」· `test/rtm/loop.md` 的 `证据` 列 · §2「受影响文件（机读清单）」 |
    | 6 | 🟡 | New | 验收对照 row 2「压缩落地后机读线末尾出现一条以 `WORK_STATE_REINJECT_PREFIX` 起头的 `user` 消息」· 设计 §6.1「降级」 |
    | 7 | 🟡 | New | 记录 §2 无最近先例行（最接近者为「关键决策」「选的是与任务表回注同一条既有残余」）· 设计档首「最近先例：…」 |
    | 8 | 🟡 | New | 记录 §2 无勘察证据行 · 设计档首「勘察证据：已读触发、切割、降级…」 |
    | 9 | 🟡 | New | 设计 §6.1「`WORK_STATE_MAX_CHARS` 与 `WORK_STATE_LINE_CHARS` 的出处三问」仅覆盖两个常量 · 「与任务表回注同款」无三问答案 |
    | 10 | 🟡 | New | 验收对照 row 6「`applyCompression` / `compressFallback` 的 `workState` 缺传」· `context.mjs` 的 `function applyCompression(agent, headEnd, tailStart, note)`（未导出） |
    | 11 | 🟡 | New | 设计 §6.1「摘要指令的改法」②「for every batch record whose §1 status line is not closed, its project-root-relative path」 |
    | 12 | 🟡 | New | 设计 §6.1「降级」（六输入）vs 验收对照 row 4（三输入） |
    | 13 | 🔵 | New | 记录 §2「无一份档越过设计时线（`CODE-TIER.md` §2.2）：最大者 358 行。」· CODE-TIER §2.1「设计时：500」· §7 量法 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 2 · 🟡 10 · 🔵 1 · 未标 0


### 轮次 2（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-16

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | 设计 §6.1「降级」「manifest 读不到，`docRoot.batches` 因此解析不出来；」· §6.1「读面与单源」「`batchDirs(root)`（`thincoder-core/doc-check/existence.mjs`）——manifest 的 `docRoot.batches` 一处解析」· `existence.mjs`「} catch { /* 读不到声明面 ⇒ 走约定目录：判据不因声明面坏掉而停机 */ }」· `manifest-discovery.mjs`「if (dir === edge) return null」· 记录 §2 验收 row 4「五个输入各撞一个独立抛出点，各要一条读数，不互代」 |
    | 2 | 🟡 | New | 设计 §6.1「需求落点」「台账不可达时压缩照常且该块不出现」 vs 需求 §10「台账读失败时压缩照常且该块不出现、台账库不存在时按空账处理并照出块」 |
    | 3 | 🟡 | New | 设计 §6.1「契约」「本批把它从档内私有改为导出」· §6.1「本节的函数与常量三问」「本批选第三条：新模块自带前缀常量与 `stripWorkStateReinjection`」 |
    | 4 | 🟡 | New | 记录 §2「其下游调用点需同批补参」· 设计 §6.1 消费者表「`compressFallback` 的跨档调用点（`thincoder-server/src/agent/chat-compact.mjs` 转口的下游）」· `chat-compact.mjs`「compressFallback: mod.compressFallback,」（无调用点） |
    | 5 | 🔵 | New | 设计 §6.1 消费者表「`cwd` = 推导项目根的起点，`boundary` = 会话锚（上溯上界）」· `manifest-discovery.mjs`「if (dir === edge) return null」 |
    | 6 | 🔵 | New | 设计 §6.1 消费者表「本函数在 `applyCompression` 之前 await 一次 `workStateBlock`」 vs §5.1 第 ⑤ 步可达性门 |
    | P1 | 🔴 | Fixed | 设计 §6.1「读面与单源」四态过滤行 · `ledger-db.mjs`「export const PENDING_STATUSES = ["待讨论", "待设计", "在途", "待核销"]」 |
    | P2 | 🔴 | Fixed | 设计 §6.1「降级」「整块不出现」·「库不存在不在此列」·「零条」（余留问题见本表 #1） |
    | P3 | 🟡 | Fixed | 设计 §6.1「不落槽」 |
    | P4 | 🟡 | Fixed | 设计 §6.1「有界」「**条目行**（台账行，与无批档的批档行）≤ `WORK_STATE_LINE_CHARS`」 |
    | P5 | 🟡 | Fixed | 记录 §2 集成增量「用例档 `test/integration/compaction-work-state-block.test.mjs`」· 节注字段行 |
    | P6 | 🟡 | Fixed | 设计 §6.1「零条」· 记录 §2 验收 row 2「五环全可读且零条时块**照出**」 |
    | P7 | 🟡 | Fixed | 记录 §2「**最近先例**」 |
    | P8 | 🟡 | Fixed | 记录 §2「**勘察证据**」 |
    | P9 | 🟡 | Fixed | 设计 §6.1「本节的函数与常量三问」 |
    | P10 | 🟡 | Fixed | 设计 §6.1「契约」「本批把它从档内私有改为导出」· 消费者表 · 记录 §2 验收 row 7 |
    | P11 | 🟡 | Fixed | 设计 §6.1「摘要指令的改法」②「never invent a path or a row number」 |
    | P12 | 🟡 | Fixed | 记录 §2 验收 row 4 五输入 |
    | P13 | 🔵 | Fixed | 记录 §2「设计时线 = `docs/core/standards/CODE-TIER.md` §2.1「设计时：500」」·「量法 `countContentLines`」 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 3 · 🟡 13 · 🔵 3 · 未标 0


### 轮次 3（评审子代理）

**结算**：已签发（pass）· 2026-11-16

    本轮无结论表
    VERDICT: pass
    计数：不可得出


### 轮次 4（评审子代理）

**结算**：已签发（pass）· 2026-11-16

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | §5「降级链」"连续失败达到当前上限后确定性 fallback" · §9「呈现」"达到上限那一步才降级" · §5.1 "摘要失败一次就走到丢弃，不等连续失败" · 需求 §2 "摘要失败一次即转丢弃" |
    | 2 | 🟡 | New | 记录 §2 验收对照 row 2 "出现一条以 `WORK_STATE_REINJECT_PREFIX` 起头的 `user` 消息" · 需求 §4 "在途批档的路径与其既定边界（`§1` 已定决定摘录）" · 设计 §6.1「块的形状」 |
    | 3 | 🟡 | New | 设计 §6.1「读面与单源」"`collectMarkdownFiles(dir)`（`thincoder-core/agent-tools/batch-lifecycle.mjs`）" · `advisor-async.mjs` "import { pushReal } from \"../context.mjs\"" · `batch-ledger-view.mjs` "await import(\"../ledger.mjs\")" |
    | 4 | 🟡 | New | 设计 §6.1「本节的函数与常量三问」"而那一格本批一字不动" · 设计 §6.1「摘要指令的改法」"实现席照抄，不自行改写" |
    | 5 | 🔵 | New | 设计 §6.1「块的形状」"`§1` 已定决定：<最多两条，各 ≤ WORK_STATE_LINE_CHARS>`" |
    | 6 | 🔵 | New | 记录 §2 受影响文件 "thincoder-core/context.mjs \| — \| 358" vs 逐行数到末行 359 · 同法 `context-echo.mjs` = 99，与表一致 |
    VERDICT: pass
    计数：🔴 0 · 🟡 4 · 🔵 2 · 未标 0

### 轮次 5（评审子代理）

实施轮代码评审（评审对象 = 压缩后回注工作状态块 + `context.mjs` 三段回注 + 注记尾句 + 两档测试）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🟡 | New | `thincoder-core/compaction-work-state.mjs` 的 `ledgerLineOf`「const title = tight >= 2 ? cutLine(fullTitle, TITLE_TIGHT_CHARS) : fullTitle」与「— batch ${where}」· `batchLineOf` 的「条已省略，读档」· 设计 §6.1「有界」「越限的收紧次序 = 已定决定摘要 → 台账行标题 → 只留批档与台账号」 |
| 2 | 🔵 | New | `assembleBlock` 的「return render([], 0)」· dropTail 循环上界「dropTail <= entries.length」 |
| 3 | 🔵 | New | 设计 §6.1「有界」「每次收紧都写出省略条数」· `ledgerLineOf` 的「… — batch ${where}」 |
VERDICT: pass
计数：🔴 0 · 🟡 1 · 🔵 2 · 未标 0

## §4 用户批准（主 agent）

- **批准形**：用户原话「这是个新的方向，你怎么可能做在一个批档里？B+C开工。」（全文），时点 = 2026-11-16。
- **批准范围**：设计档 §6.1 的 B（摘要指令带指针）+ C（压缩落地回注工作状态块）两支，加伴随面 `COMPACTION_PREFIX` 尾句；§2 八行验收。
- **二次批准**：无。`#33` 评审的四条 🟡 与两条 🔵 全记「实现后修」，由 `#38` 一轮清完，属评审发现的补正，不越本批准范围。

## §5 实施记录（eng-coder）
**状态行**：实施完成



### 交付摘要

| 档 | 落什么 |
|---|---|
| `thincoder-core/compaction-work-state.mjs`（新） | `WORK_STATE_REINJECT_PREFIX` ∥ `WORK_STATE_MAX_CHARS = 2000` ∥ `WORK_STATE_LINE_CHARS = 240` ∥ `workStateBlock({cwd, boundary})` ∥ `stripWorkStateReinjection(history)`；块生成、有界收紧、三环降级留痕、两条动态 import 面全在这一档 |
| `thincoder-core/context.mjs` | `SUMMARIZE_PROMPT` 两句（逐字照抄设计 §6.1）；`applyCompression` 导出 + 必填 `workState`；抽出 `reinjectAfterCompaction(agent, workState)`（任务表 → plan 提醒 → 工作状态块，唯一落点）；`compressFallback(agent, workState)`；`compressIfNeeded` 在可达性门之后算一次 `workState`、第 ⑥ 步复用；两处注释同步（`NOTE_ESTIMATE` 残余那句、focus 块头注的「`SUMMARIZE_PROMPT` 文本零改」） |
| `thincoder-core/context-echo.mjs` | `COMPACTION_PREFIX` 尾句改指向批档 §1 与台账在途行（逐字 = 设计 §6.1「压缩注记的尾句」） |
| `docs/batches/2026-11-16-compaction-work-state.test.mjs`（新） | 本批单测档 15 条（验收 1–7 + 两条不作降级的反面读数 + 空账 + 零条 + 日志 + 滤旧） |
| `test/integration/compaction-work-state-block.test.mjs`（新） | 集成用例 `CLI 56-1` ∥ `CLI 56-2` |
| `test/RTM.md` ∥ `test/rtm/loop.md` | `CLI 56` 索引行 + `## CLI 56.` 节（目的 ∥ 需求回指 ∥ 设计回指 ∥ 交互组件 ∥ 进入口 ∥ 三态 ∥ 证据） |
| `thincoder-server/src/agent/chat-compact.mjs` | **未改**——它在 §2 清单里的理由是「转口」，实施轮扫描确认全仓 `compressFallback(` 只有一处调用点（`context.mjs` 的 `if (compressFallback(agent, workState)) return true`），签名变更不需要它动 |

`/simplify`：跳过（无新增注释；改动集中在两个已有函数与一个新模块，注释与实现的同步在改动内完成）。

### 决策披露（逐条对照 §2 验收表）

| # | 状态 | 交付 |
|---|---|---|
| 1 (B) | ✅ Done | `SUMMARIZE_PROMPT` 改写句 + 新增 WORK STILL IN FLIGHT 句；新增句点名「批档项目根相对路径 / 台账 `#<row>` / 各自未决或未做完」三项，并写死「只列本段对话里实际见过的」与「不许编路径与编号」 |
| 2 (C) | ✅ Done | 压缩落地后机读线末尾一条 `WORK_STATE_REINJECT_PREFIX` 起头的 `user` 消息；三段顺序固定，`planMode` 下块压在 plan 提醒之后；台账按 `PENDING_STATUSES` 四态取；压两次只留一条；三环全可读且零条时块照出、条目区为空 |
| 3 (C 有界) | ✅ Done | 整块 ≤ 2000；台账行与无决定的批档行各自 ≤ 240；带已定决定的批档行不受单行界、只受整块界；越限按「决定摘要 → 台账标题 → 只留批档与台账号」收紧，再不行从尾部整条丢并写「另省略 N 条」 |
| 4 (C 降级) | ✅ Done | 三环各一条读数：推不出项目根 ∥ `openLedger` 抛 ∥ `node:sqlite` 动态 import 失败 ⇒ 块 `null`、压缩照常完成、返回值与有块那形只差一条消息、各留一行 `compaction:work-state-skip`（`reason` 对上）；两条反面读数（manifest 在盘读不出 ⇒ 块照出、批档行按 `docs/batches` 算；批档目录读不到 ⇒ 块照出、只少批档行）零痕 |
| 5 (C 空账) | ✅ Done | 库档不在盘 ⇒ 块照出、台账行为零、批档行照列、零痕；与 4② 互为反面 |
| 6 (伴随面) | ✅ Done | `COMPACTION_PREFIX` 尾句逐字一致，且不再出现 `Check memory search` |
| 7 (契约) | ✅ Done | `applyCompression` ∥ `compressFallback` 缺传 `workState` 抛且报文点名该参数；非字符串且非 `null` 同判；`null` 合法 |

### 与设计的偏差 / 设计面缺口（交设计席）

1. **批档枚举面的 import 形：改了实现，不改设计**——`collectMarkdownFiles` 走**动态 import**。设计 §6.1「读面与单源」表只写 `collectMarkdownFiles(dir)`（未钉 import 形），而静态引会把 `thincoder-core/context.mjs` 整条加载链拖进 `batch-lifecycle → design-slots → advisor-async → agent/loop`（`agent/loop.mjs` 带顶层 `await import`）那条既有环并死锁：实测 `import("thincoder-core/context.mjs")` 在 5 s 内永不落定，且同进程后续 import 一并被污染。改成动态后 `context.mjs` 1 ms 内加载完成。`readBatchStatusLine` 与 `batchDirs` 两个轻面仍静态引。这一条是 §1 第四轮 🟡3 判「修（实现后）」的施工项之一，请设计席把 import 形写进 §6.1 表格那一行。
2. **「最多两条」的选取顺序：实现在码里定，设计档仍未钉**——实现取 `§1` 文档顺序**前两条**，超出报「另 N 条读档」。设计 §6.1「块的形状」只写 `<最多两条>`。同属 §1 第四轮 🔵5 判「修（实现后）」的施工项。
3. **省略标记的字面由实现定形**——设计只说「每次收紧都写出省略条数」，未给字面。落地为：决定超两条 `（另 N 条读档）`、决定整段让位 `N 条已省略，读档`、标题截短/让位 `…`、条目整条丢 `· … 另省略 N 条`。评审 🔵3 指出第二/第三档只有 `…` 没有条数，与设计那句的对应关系需设计席收口（要么 5.3 补实现，要么把设计那句收窄）。
4. **工作状态块的消息不带 `ts`**——与任务表回注同款（`reinjectAfterCompaction` 三段一视同仁）；设计未要求 ts，也未禁止。

**落地核对：无**（本次落地没有让设计档的任何句子失真：上面四条都是设计**没写**的地方，不是设计**写错**的地方）。

### 评审后的修正（1 轮）

- 评审 🟡1（真缺陷，已修）：单行界原本是「拼好整行再盲截」，长标题下被切掉的是行尾的 `— batch <路径>`——正是本批要修掉的「没有指针」。现改为**标题先让、路径后让**：台账行先按行界算标题预算（截短留 `…`），`— batch <路径>` 永不被行界切；批档行第一档的「N 条已省略，读档」由新增 `pathThenNote` 前置保住，不再等在行尾被切。
- 评审 🔵2（已修）：`assembleBlock` 末尾的不可达兜底改为显式「只剩首尾两行」并注明当前不可达，不再留着一条会静默丢条目的返回。

### 验证读数（命令 + 结论；读数只在本档与命令输出里）

- `node --test docs/batches/2026-11-16-compaction-work-state.test.mjs` → `# tests 15 · # pass 15 · # fail 0`。
- `node --test test/integration/compaction-work-state-block.test.mjs` → `# tests 2 · # pass 2 · # fail 0`（`CLI 56-1` 正常态 + 压两次只留一份；`CLI 56-2` 台账读不开的降级态）。
- 全仓集成集 `node --test test/integration/*.test.mjs` → `# tests 227 · # pass 227 · # fail 0`（含本批两例，未撞 `CLI 11` ∥ `CLI 16` 的余量判据）。
- **反面读数（红跑）**：把注入条件临时改成恒假后重跑——集成档 `# pass 1 · # fail 1`（56-1 红），单测档 `# pass 13 · # fail 2`（注入位置那条与降级两形对照那条红）；恢复后两组全绿。判据能失败，绿水不是自证。
- 函数档位（`CODE-TIER.md` §3）：`applyCompression` 由 105 内容行降到 87（量法 `countContentLines`，取 `export function applyCompression(` 到收尾 `}`）；新模块 `compaction-work-state.mjs` 225 内容行。`context.mjs` 现 399 行（§2 表记 358 是批起快照，本批 +41），仍远在设计时 500 线下。
- `doc_check(mode:"gate")` 于本轮所写两档 `.md`（`test/RTM.md` ∥ `test/rtm/loop.md`）→ `DOC-CHECK GATE: PASS`。

### 审计与评审轮次、终态

- **内部发散审计 1 轮**（`explore` 只读）：终态 `divergent`（1 静默简化 + 1 读数缺失 + 2 设计欠账）。处置：静默简化（第三档收紧不留标记）已修；读数缺失（降级 ② ∥ ③ 缺「返回值与无该机制时一致」、③ 未走压缩路径）已补；「已定决定取到 `·` 之前」补了会红掉的断言；「无决定的批档行 ≤ 单行界」补了读数；两条设计欠账见上「与设计的偏差」1 ∥ 2。
- **内部代码评审 1 轮**（`advisor type=code`）：`VERDICT: pass`，🔴 0 · 🟡 1 · 🔵 2；🟡1 与 🔵2 本轮修完，🔵3 是设计要求收口项（见上 3）。轮次记录在 §3 轮次 5。
- **终态 = `clean`**（无未修的 🔴 ∥ 🟡）。

### 落地事实补充

- `git status` 中另有他席在本批之外改的档（`docs/core/design/AGENT-LOOP-ASYNC-POOL.md` ∥ `thincoder-core/agent/*` ∥ `docs/core/requirements/CONTEXT-COMPACTION.md` 等），本席未动、未 `git add`；本席只 stage 了自己写的 7 个档。
- 集成用例档与单测档都在 §2 机读清单内；无清单外改动。

## §6 验证与收口（父代理）

### 一、验收对照（§2 八行逐条）

| # | 条目 | 结论 | 依据 |
|---|---|---|---|
| 1 | B 摘要指令 | ✅ | 单测「验收 1」：`SUMMARIZE_PROMPT` 两段英文与设计 §6.1 逐字一致，新增句钉住三项与「不许编」 |
| 2 | C 回注块 | ✅ | 单测「验收 2」三条（块列批档与台账四态行、注入点在机读线末尾且 `planMode` 下压在 plan 提醒之后、零条照出）+ 集成 `CLI 56-1` |
| 3 | C 有界 | ✅ | 单测「验收 3」两条（50 条未结行 ⇒ 整块 ≤ 上界且被砍条数写在块里；单行界管条目行、不管带已定决定的批档行） |
| 4 | C 降级 | ✅ | 单测「验收 4 ①②③」三环各一条 + 「反面读数 A∥B」两条不作降级 + `CLI 56-2` |
| 5 | C 空账 | ✅ | 单测「验收 5」：库档不在盘 ⇒ 块照出、台账行为零、批档行照列，与 4② 互为反面 |
| 6 | 伴随面 | ✅ | 单测「验收 6」：`COMPACTION_PREFIX` 尾句逐字一致，且不再把 `memory` 当查找指向 |
| 7 | 契约 | ✅ | 单测「验收 7」：`applyCompression` ∥ `compressFallback` 缺传 `workState` ⇒ 抛且点名该参数 |
| 8 | C 批档行内容 | ⚠️ 前半有读数、后半缺 | 前半（三条决定 ⇒ 文档顺序头两条 + 「另 1 条读档」，且截到 `·` 之前）由「验收 2」第 211–214 行断言判住；后半「已定决定整段让位写成 `N 条已省略，读档`」无专设读数——见「四、新债」 |

第 8 行的 ⚠️ 不是缩水，是如实：row 8 是 `#38` 在第四轮评审后补进 §2 的验收行，而实现先于它。前半落在既有断言里，后半（批档行的决定让位）在单测档里 `grep 已省略` 零命中——该档随本批收口删除，故这一档收口后无判者，已记债。

### 二、读数（本轮实取）

- 本批单测档：`node --test docs/batches/2026-11-16-compaction-work-state.test.mjs` → `tests 15 / pass 15 / fail 0`（本轮删除前最后一次）。
- 本批集成用例：`CLI 56-1` ∥ `CLI 56-2` 各绿。
- 全仓套件：`node test/run.mjs` → `tests 227 / pass 227 / fail 0`，exit 0（与 `digest-redeliver-marker` 批共用同一次干净读数）。
- 行数（本轮 `countContentLines` 实读，收口门自己的尺）：`thincoder-core/context.mjs` 批起 358 ∥ 工作树 398；`thincoder-core/context-echo.mjs` 均 99；`thincoder-core/compaction-work-state.mjs` 243。无一份越 500 设计时线。
- `doc_check(mode:"gate")`：`docs/core/design/CONTEXT-COMPACTION.md` ∥ `test/RTM.md` ∥ `test/rtm/loop.md` → `DOC-CHECK GATE: PASS`。

`§5` 报的「新模块 225 内容行」「`context.mjs` 现 399 行」与本轮实读（243 ∥ 398）不符；后者是 `split('\n').length`（含末项空串）而非 `countContentLines`。按本轮实读为准，结论（无档越线）不变。

### 三、落地核对

**无。** 设计档 §6.1 与其余各节的句子在落地后仍成立。`§5`「与设计的偏差」四条都是设计**没写**的地方（import 形、选取顺序、省略字面、消息不带 `ts`），不是设计**写错**的地方；其中三条已由 `#38` 写进设计档 §6.1，第四条（不带 `ts`）与任务表回注同款，设计未要求也未禁止。

### 四、§5 与 §1 的一处坐标对账

`§5`「与设计的偏差」第 1 条把带顶层 `await import` 的档写成 `thincoder-core/agent/loop.mjs`。该路径不存在——本轮 `glob thincoder-core/**/loop.mjs` 只命中 `thincoder-core/advisor/loop.mjs`，其第 35–37 行三条 `await import(...)` 落在模块顶层。同一错坐标在 `§1` 已改正并附实读，本节以 `§1` 为准，`§5` 那句不另改（该段是实施席当轮的判断记录，笔权在实施席）。

### 五、新债

**本批新债 1 条 + `#2513`**（`tech_todo` · `trigger=条件`）：工作状态块「批档行的已定决定整段让位（`N 条已省略，读档`）」那一档无机械读数，单测档随收口删除后无判者。复启条件 = 下次动 `compaction-work-state.mjs` 的收紧逻辑时补一条断言。

### 六、集成集

本批集成增量 = **新增 1 例**（`CLI 56`，册 `loop`，两用例 `56-1` ∥ `56-2`）· 改写 0 · 删除 0；`test/RTM.md` 与 `test/rtm/loop.md` 各补一行/一节。

现存量：`test/integration/*.test.mjs` 报 **227 例**，远高于 ≈50–100 上限窗。存量状态、非本批造成；裁旧场景是独立处置，另记台账 `#2512`。
