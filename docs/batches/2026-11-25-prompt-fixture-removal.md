# 2026-11-25 · prompt-fixture 夹件删除
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-25 · 来源 = 用户 2026-11-25 04:21 逐字：「把这个夹具删掉。」——对象 = `thincoder/prompt-fixture/`（17 个文件、零依赖、提示词效果夹具）。本批须定：删除的波及面（AGENTS.md 机检标签行、tests/scripts/manifest 引用）、版本轴 `PROMPT_FIXTURE_VERSION`、跨版本对读不兼容，以及 #10 验收 C 那条"欠 fixture"债随夹件一并了结。Why：夹具是独立工具面，删除属产品面；不开批就直接 git rm 产品目录是没设计、没评审、没 token 的裸删，违反工程模式写入门与风险自伤。。
> 台账 = #13（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-25
- **自动推进**：已授权 · 范围 = `thincoder/prompt-fixture/` 整目录（16 个 tracked 文件）删除 + 活引用扫面（`AGENTS.md` 的「Verification by face」命令行、`docs/core/design/PROMPT-FIXTURE.md` 整份、`docs/core/design/TOOLS.md` 两处、`docs/core/design/AGENT-LOOP.md` 的「prompt-fixture/runner.mjs」句、`docs/core/design/PROMPT-SYSTEM.md` 的依赖句、`thincoder-core/model-specs.mjs` 注释一处）· 起于 2026-11-25 04:22 · 用户逐字「把这个夹具删掉。」
批起 sha = eaff6b97fd0feb8e08f3e1aeb80ccc44c8f438a2
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

- **接单判据与设计方向（2026-11-25 04:22，主 agent 直读，用户逐字：「把这个夹具删掉。」）**
  - 对象 = 删除，不是修改：`thincoder/prompt-fixture/` 整目录 16 个 tracked 文件一并删；`PROMPT_FIXTURE_VERSION` 版本轴随目录一起消失（不 bump、不留兼容旧档）。依据 README 版本轴一节“跨版本对读会标 not comparable，不出 Δ”——删目录即删轴。
  - 活引用扫面（本轮实测，设计席须逐处给落法）：
    1. `AGENTS.md` 的「Verification by face」命令行 `node prompt-fixture/run.mjs --dry-run --copies baseline,demo`：整行删，或改指提示词面唯一机检入口——**二者择一，写明理由**。
    2. `docs/core/design/PROMPT-FIXTURE.md` 整份：**对象已消失，档不能留成僵尸指针**。落法二择一：删档并把指向它的引用一并重指，或降为历史记录并写明为何保留。禁留“暂禁 / 旧旁路保留”的软话。
    3. `docs/core/design/TOOLS.md` 两处：表行 `prompt-fixture/tools.mjs`、以及“bench 与 prompt-fixture 的对照面同样不随会话槽位移变化”句。
    4. `docs/core/design/AGENT-LOOP.md` 的“`prompt-fixture/runner.mjs`：`provider` 与已在手的 `spec`”句。
    5. `docs/core/design/PROMPT-SYSTEM.md` 的依赖句：“当今有依赖它的只 `prompt-fixture/materialize.mjs` 的一处对照调用”——删夹具后此句为伪，须改。
    6. `thincoder-core/model-specs.mjs` 注释一处（“`prompt-fixture/runner.mjs`（夹具贡陪）”）。**代码注释属 eng-coder 面；设计席只点名，不代改代码。**
  - 验收（可机判）：
    - `Test-Path prompt-fixture` 为 false；
    - `git grep -nI -- "prompt-fixture" -- . ':!node_modules' ':!docs/batches'` **零命中**（批档史+其内引用不扫）；
    - 上列六处活引用按落法逐处消失或重指；
    - `node test/run.mjs` 全绿；改动面 `node --check` OK；`doc_check(mode:"gate")` 改面 PASS。
  - 不许（forbidden）：不动 `docs/batches/` 下任何批档字节；不 bump 版本轴；不把“删除”落成“旧旁路保留/双写”；不动 bench / server / vsc 的对照面（它们只列，不改）。
  - `#10` 的验收 C 债：`#10` 收口时记过「验收 C 不成立，欠 fixture」。夹具删除后，那条债的对象不存在，按“对象消失 ⇒ 回收”记 §6（prov）、不另开 tech_todo 行。
  - out-of-batch lead（不并本批）：`thincoder-core/proxy.mjs` 直连分支受 `HTTP(S)_PROXY` 影响，另件。

- **设计席 §2 交回与读窗核（真钟 2026-11-25 04:26 `get_current_time` 直读）**
  - 四件齐：① 对象=删除，16 个 tracked 档整删、`PROMPT_FIXTURE_VERSION` 版本轴随目录同删（不 bump、不留兼容旧档）② 七处活引用 A2–A8 逐处落法，含本席扫出的第 7 处 `docs/README.md` 4.3 表行（A4 整行删）③ 验收 A–D 可机判（`Test-Path prompt-fixture` 为 false / `git grep -nIi "prompt-fixture"`（排除 `docs/batches`）零行 / 七处逐处消失或重指 / `node test/run.mjs` 全绿 + `node --check` + `doc_check(mode:"gate")`）④ 机读 17 行：16 个夹具档 + `thincoder-core/model-specs.mjs`（只删一处注释从句，507 内容行越 500 设计时线、未越 800 收口线，不拆理由已写）。**发设计评审。**
  - **三法计数的订正：** 编制行写「17 个文件」是建源笔误（本席 create source 逐字写的），实测 `git ls-files -- prompt-fixture` = 16、盘上 = 16、`git status --untracked-files=all` = 0 行。**本批按 16 落，收口 §6 按 16 记。**
  - **上抛项裁：**
    1. 第 7 处活引用（`docs/README.md` 4.3 表行 `| 提示词夹具 | — | core/design/PROMPT-FIXTURE.md |`，本轮 Select-String 命中第 101 行）→ **收进 A4 整行删，活引用成七处**。
    2. 编制行 17 → 16 的订正见上，头部字节不动，收口以 16 记。
    3. `model-specs.mjs` 507 内容行越 500 设计时线：**不在本批拆**（只删一处注释从句，不动函数体）；**越线债报用户，不自行开 tech_todo 行**。
  - **设计评审派单（真钟 04:26）：** advisor `type=design`，batchDoc = 本档，documents = `AGENTS.md` · `docs/README.md` · `docs/core/design/PROMPT-FIXTURE.md` · `docs/core/design/TOOLS.md` · `docs/core/design/AGENT-LOOP.md` · `docs/core/design/PROMPT-SYSTEM.md`。D5 冻六档 + 本档：报告到前零写入。

- **设计评审 #6 交回与签发（真钟 2026-11-25 04:30，槽记直读）**：advisor `type=design` 结论 **pass，🔴 0，🟡 3 / 🔵 2**，签出 designToken（槽记 designId `45984c8c-17b9-46a1-9c38-e888cd3550a8` · `` · `batch=2026-11-25-prompt-fixture-removal.md` · live，expiresAt 2026-12-01T20:27:13Z）。
  - **五条 findings 的处置（逐条，主 agent 裁）**：
    - 🟡1 验收 D 的「全量 `node test/run.mjs`」与收口面实际跑六档 `node --check` 的口径差 → **记 §6 收口面，coder 轮补跑集成读数，不在本批扩设计轮。**
    - 🟡2 `docs/README.md` 4.3 表行 A4 与 §2 机读清单互指 → 设计席已定 A4 整行删，**收口时按 A4 落，回读为记**。
    - 🟡3 `PROMPT-FIXTURE.md` 六节无一节只讲历史 → **A3 整档 `git rm`，不降历史档**（设计席判法，主 agent 不改判）。
    - 🔵1 七处活引用的 read-back 形、🔵2 `model-specs.mjs` 注释面属 coder 面 → **登记进 §6，不阻断签订。**
  - **#7 派单（eng-coder，round=initial，真钟 04:30，designToken 逐字取槽记）**：Suggestion 列 = #6 的五条（按号 1–5 回报，改不到的号写「未改 + 原因」，不自判 Not an issue）。落地面逐处：
    - A1 目录删除：`git rm -r prompt-fixture`（`git ls-files -- prompt-fixture` 16 名整删；**不许**改成「标 unused / 留旁路」或双写）。
    - A2 `AGENTS.md` 的「Verification by face」机检行整行删（不重指第二行同命令）。
    - A3 `docs/core/design/PROMPT-FIXTURE.md` 整档 `git rm`，不降历史档（该档六节全在陈述被删机制，无一节只讲历史）。
    - A4 `docs/README.md` 4.3 表行 `| 提示词夹具 | — | core/design/PROMPT-FIXTURE.md |` 整行删。
    - A5 `docs/core/design/TOOLS.md` 两处：表行 `prompt-fixture/tools.mjs` 整行删；句尾「与 prompt-fixture 的」五字删。
    - A6 `docs/core/design/AGENT-LOOP.md` 的调用点块：删 `prompt-fixture/runner.mjs` 那一行；「五个调用点」改「四个调用点」。
    - A7 `docs/core/design/PROMPT-SYSTEM.md` 依赖句换「当下没有调用点依赖这些缺省，产品主链不漏传」。
    - A8 `thincoder-core/model-specs.mjs` 注释块删「 · prompt-fixture/runner.mjs（夹具跑器）」从句。
  - **改后判据（B）**：`git grep -nIi "prompt-fixture" -- . ':!node_modules' ':!docs/batches'` **零行**；七处逐处消失或重指，每处 read 回读改后文本为记。
  - **验收 D：** `node test/run.mjs` 全绿（273 例）、`node --check` 改动面 OK、`doc_check(mode:"gate")` 改面 PASS。**这三行读数落 §6，收口时我复跑。**
  - **本轮不做：** 不动 `docs/batches/` 任何批档字节；不 bump `PROMPT_FIXTURE_VERSION`；不落 bench / server / vsc 的对照面；不把删除写成旧旁路保留或双写。
  - **越界举一**：若 `git rm` 的 16 档之外出现「写面在 16 档内」的越界字面，逐处报出，不顺手改。

- **自动推进**：未授权 · 结束原因 = 该批收口 · 时间 = 2026-11-25
## §2 批次任务与设计（eng-designer）
**状态行**：设计完成

## 目的与代价链

- **解决谁的问题**：用户 2026-11-25 04:21 逐字「把这个夹具删掉。」。受影响的是提示词面的维护席与设计席。
- **对象是什么**：`thincoder/prompt-fixture/` 是提示词面跑 A/B 副本的效果夹具，本仓没有任何产品调用者。
- **不做会怎样**（一句话的代价）：下一轮改提示词面的人仍会打开 `PROMPT-FIXTURE.md`、按它行事，而那几节规则的实现正是待删的 16 个档。
- **不做还会留下一处机检入口**：「Verification by face」块把 `node prompt-fixture/run.mjs --dry-run …` 列成提示词面的常驻机检，而这个入口不会有人跑。
- **更便宜的做法 (a)：只标 unused、目录留着**。代价 = 用户裁定的删除没落，台账 #13 无法 settle。
- (a) 的第二个代价：夹具版本轴 `PROMPT_FIXTURE_VERSION` 与 `scenarios/`、`variants/` 的 json 继续被后来读者当现行产品面。
- (a) 的第二个代价，依据（本批同删的 `prompt-fixture/README` 版本轴一节）「跨版本对读由 compare.mjs 标 not comparable 并给差异键，不出 Δ」——轴随目录同删才成立。
- **更便宜的做法 (b)：只删目录、`PROMPT-FIXTURE.md` 降历史**。代价 = §1 逐字禁止的僵尸指针。
- (b) 的第二个代价：该档六节没有一节只讲历史，全在陈述已删代码的规则，无内容可降。
- **本批取的第三种**：目录 16 档、设计档 1 份、设计档外 7 处活引用同批处置，以大小写不敏感全仓零命中为格。

## 本批条目（覆盖）与落法

| 条目 | 落点 | 落法 |
|---|---|---|
| A1 目录删除 | `prompt-fixture/` | `git rm -r prompt-fixture`，16 个 tracked 档整删 |
| A1 实测 | 同上 | `node` 走盘 16 档；`git ls-files` 同 16 名；`git status --untracked-files=all` 零行 |
| A2 机检行 | `AGENTS.md`「Verification by face」 | 整行删 `node prompt-fixture/run.mjs --dry-run --copies baseline,demo` 那一行 |
| A2 不重指的理由 | 同上 | 上一行 `scripts/prompt-refs-check.mjs` 已是提示词面的文档引用机检，无第二个真机检可指 |
| A2 不重指的理由（续） | 同上 | 写两行指向同一命令，即同一机检两处列（D2 单源） |
| A3 设计档删除 | `docs/core/design/PROMPT-FIXTURE.md` | 整档 `git rm`，不降历史档 |
| A3 理由 | 同上 | 六节全在陈述被删机制：物化、场景与工具、运行、比较、验证，无一节只讲历史 |
| A4 文档地图行 | `docs/README.md` 4.3 表 | 整行删「提示词夹具 | — | `core/design/PROMPT-FIXTURE.md`」 |
| A4 来源 | 同上 | 此行为 §1 六项之外本席所扫，见上抛第 1 条 |
| A5-1 工具装配表行 | `TOOLS.md` 传档表 | 删 `prompt-fixture/tools.mjs` 那一行：表列调用点，调用点随目录消失 |
| A5-2 分档装配句 | `TOOLS.md` 同节末句 | 删「与 prompt-fixture 的」五字，改后逐字见下 |
| A6-1 调用点 bullet | `AGENT-LOOP.md` 五个调用点块 | 整行删「- `prompt-fixture/runner.mjs`：`provider` 与已在手的 `spec`。」 |
| A6-2 引导句计数 | 同上块 | 「五个调用点」改为「四个调用点」：该块列举五点，删一留四（D3） |
| A6-2 五点名单 | 同上块 | turn-loop、advisor loop、bench client、fixture runner、服务端 assistantTurnOf |
| A7 依赖句 | `PROMPT-SYSTEM.md` §5 | 整句换为「当下没有调用点依赖这些缺省，产品主链不漏传。」 |
| A8 调用点注释 | `thincoder-core/model-specs.mjs` 注释块 | 删从句「 · `prompt-fixture/runner.mjs`（夹具跑器）」 |
| A8 归属 | 同上 | 代码注释属 eng-coder 面，本席点名，不代改代码 |

**A5-2 改后逐字**：「分档装配只覆盖主链工具面：consult 虽在主链装配，取的是完整档、不随会话档位变化；advisor、server 环境工具面、bench 的对照面同样不随会话档位变化。」

**边界（本批不做）**：不改 `docs/batches/` 任何批档字节；不 bump 版本轴；不把删除落成旧旁路保留或双写；不动 bench / server / vsc 的对照面（只并列列举出现，不进去改）。

## 设计档落点

- 设计档落点 = A3 删 `PROMPT-FIXTURE.md`，加 A2、A5、A6、A7 四份设计文档与 `AGENTS.md` 的七处逐字改法。
- 本批不新开设计档：机制是删一个面并清它的引用落点，不产生新契约、新接口、新边界。
- 没有接口，故不写「接口契约」一节：为填行写的接口节是空话。

## 受影响文件与测试覆盖

- **删 16 个源档**：`prompt-fixture/` 全目录，逐个列在下面机读清单。
- **越线读数**：内容行最大者 `run.mjs` 244 行、`materialize.mjs` 180 行、`scenarios.mjs` 153 行（尺 = `node` 行扫描，去尾换行）。
- **无档越 500 设计时线**，故 16 档整删不拆。
- **改 5 档文档或产品文本**：`AGENTS.md` 1 行、`docs/README.md` 1 行、`TOOLS.md` 2 处、`AGENT-LOOP.md` 2 处、`PROMPT-SYSTEM.md` 1 句。
- **改 1 个源码注释**：`thincoder-core/model-specs.mjs`（A8）。
- **测试覆盖**：`git grep -nIi "prompt-fixture" -- test scripts` 零命中，删除不牵动既存用例。
- **本批不新增批单测档**：删除面没有可执行行为分支，判格 = 下列四条命令。

## 验收对照（可机判）

| 条 | 判据 | 谁判 |
|---|---|---|
| A | `Test-Path prompt-fixture` 为 false | 实现席 + 收口席逐条跑 |
| B | `git grep -nI -- "prompt-fixture" -- . ':!node_modules' ':!docs/batches'` 零行 | 实现席 |
| B 判法 | 本批用 `-i`：§1 写小写单形，git grep 默认大小写敏感，`PROMPT-FIXTURE.md` 与 `PROMPT_FIXTURE_VERSION` 都不命中 | 设计席，见关键决策 4 |
| C | 七处活引用按 A2–A8 逐处消失或重指，每处 `read` 回读改后文本为记 | 收口席（§6） |
| D | `node test/run.mjs` 全绿；改动面 `node --check` OK；`doc_check(mode:"gate")` 改面 PASS | 收口席 |

## 基线段与它为什么不入绿判

- `scripts/prompt-refs-check.mjs` 的 CODE_DIRS = `thincoder-core/**`、`thincoder-cli/src/**`、`thincoder-vscode/src/**`。
- 它的 CODE_EXCL 含 `docs` 与 `scripts`：该脚本不扫 docs/，也不扫自身。
- 因此删 `docs/README.md` 行、删 `model-specs.mjs` 注释从句，命中数只降不升。
- `node test/run.mjs` 不引用该脚本（`git grep -nI "prompt-refs" -- test/run.mjs` 零命中），它是独立机检，不入本批绿判。

## 关键决策

1. 对象 = 删除，不是修改：整目录 16 档 + 版本轴同删，不 bump、不留兼容旧档。
2. `AGENTS.md` 机检行取整行删，不取重指：无真机检可指，重指会把同一命令列两遍。
3. `PROMPT-FIXTURE.md` 取删除，不取降历史：对象已消失，没有只讲历史的节可留。
4. 机检取大小写不敏感双写形：§1 的小写单形在 `PROMPT-FIXTURE.md`、`PROMPT_FIXTURE_VERSION` 两处漏判，本批两写形一起扫。
5. `#10` 验收 C 债记 §6（prov），不另开 tech_todo 行；§6 是主 agent 面，本席不写。

## 上抛项

1. [上抛·知会] 活引用六对七：§1 列六项，本席扫得第七项 `docs/README.md` 4.3 表行。落法已写进 A4（删行）。倾向同对象同机制，删；若判越批请裁。
2. [上抛·知会] 编制行写 17 个文件，§1 授权行写 16 个 tracked；实测 16。本批按 16 落；编制行不属本席笔，请收口时对齐。
3. [上抛·知会] 越设计时线的档：`model-specs.mjs` 内容行 507（>500、<800，尺 = `node` 行扫描去尾换行）。
4. [上抛·知会] 上条 tech_todo 行请主 agent 开；本席点名，不 book 台账。
5. [上抛·知会] 第 3 条不拆理由：只删注释一处从句，不动函数体、不新增代码；拆 507 行档不是一次目录删除批的射程。

## 受影响文件（机读清单）

| 档 | 分拆方案 |
|---|---|
| prompt-fixture/README | —（整档删除，不分拆） |
| prompt-fixture/checks.mjs | —（整档删除，不分拆） |
| prompt-fixture/compare.mjs | —（整档删除，不分拆） |
| prompt-fixture/data.mjs | —（整档删除，不分拆） |
| prompt-fixture/dry-run.json | —（整档删除，非源档，随目录删） |
| prompt-fixture/dryrun.mjs | —（整档删除，不分拆） |
| prompt-fixture/materialize.mjs | —（整档删除，不分拆） |
| prompt-fixture/report.mjs | —（整档删除，不分拆） |
| prompt-fixture/run.mjs | —（整档删除，244 内容行，未越 500 设计时线） |
| prompt-fixture/runner.mjs | —（整档删除，不分拆） |
| prompt-fixture/scenarios.mjs | —（整档删除，不分拆） |
| prompt-fixture/scenarios/write-constraint.json | —（整档删除，非源档） |
| prompt-fixture/stats.mjs | —（整档删除，不分拆） |
| prompt-fixture/tools.mjs | —（整档删除，不分拆） |
| prompt-fixture/variants.mjs | —（整档删除，不分拆） |
| prompt-fixture/variants/demo.json | —（整档删除，非源档） |
| thincoder-core/model-specs.mjs | —（只删注释一处从句；507 内容行越 500 设计时线，不拆，理由见上抛 3）

**第二列两件事的答复**：设计时线上，上表唯一越线者 `model-specs.mjs` 已写不拆理由；本批无越 800 收口线的档，无正向形方案要写；两条线都不越的档写 `—`。

**UI 面**：本批删的是提示词面工具目录与陈述它的设计档，无用户可见控件、无交互路径，故无 UI 决策可落。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：已签发（pass）· 2026-11-25

    | # | Severity | Status | Evidence |
    |---|---|---|---|
    | 1 | 🟡 | New | §2「验收对照」D 行「`node test/run.mjs` 全绿」 ∥ `AGENTS.md`「Commands」`# full suite (node test/run.mjs)` |
    | 2 | 🟡 | New | §2「设计档落点」至「上抛项」无现成件三答行 |
    | 3 |黄见上表 #3；此格仅重列严重度与证据指针，见「测试覆盖」`git grep -nIi "prompt-fixture" -- test scripts` 零命中 ∥ `test/RTM.md`「故事索引表」无夹具故事 |
    | 4 | 🔵 | New | §2 验收对照 B 行 `-nI` ∥「B 判法」「本批用 `-i`」∥ 关键决策 4 |
    | 5 | 🔵 | New | `CODE-TIER.md` §7「量法」『只由 `countContentLines` 计算』∥ §2「尺 = `node` 行扫描，去尾换行」 |
    VERDICT: pass
    计数：🔴 0 · 🟡 2 · 🔵 2 · 未标 1

## §4 用户批准（主 agent）

- **批准对象**：删除 `thincoder/prompt-fixture/` 整目录（16 个 tracked 档），并扫其七处活引用：`AGENTS.md` 的「Verification by face」机检行、`docs/README.md` 的 4.3 表行、`docs/core/design/PROMPT-FIXTURE.md` 整档、`docs/core/design/TOOLS.md` 两处、`docs/core/design/AGENT-LOOP.md` 一句、`docs/core/design/PROMPROMPT-SYSTEM.md` 依赖句、`thincoder-core/model-specs.mjs` 注释一处。
- **用户原话（逐字）**：2026-11-25 04:21「把这个夹具删掉。」
- **批准链（判据源）**：开批 #13 → eng-designer #5 写 §2（A1–A8 落地面、验收 A–D、机读 17 行）；设计评审 #6 结论 `VERDICT: pass`，🟡3 / 🔵2、🔴0，token 签出并封给 eng-coder #7；#7 交回 A1–A8 全落、扫面零命中（`git grep -nIi "prompt-fixture" -- . ':!node_modules' ':!docs/batches'` exit 1）、全量 `node test/run.mjs` 273/273（含一次 browser-shared-pool 环境抖动，单档复跑 3/3、全量复跑绿）。
- **批准结论**：批准本批设计为实施依据。本段由主 agent 于收口时补记。

## §5 实施记录（eng-coder）
**状态行**：实施完成



### 交付摘要

本批对象 = 删除，不是修改。改动面 23 条路径，`git --no-pager diff --cached --stat` 读数：23 files changed, 4 insertions(+), 1674 deletions(-)。

- 16 个夹具档整删：`prompt-fixture/` 全目录（A1）。
- 1 个设计档整删：`docs/core/design/PROMPT-FIXTURE.md`（A3）。
- 5 份文档/产品文本按 A2、A4–A7 落法：`AGENTS.md`、`docs/README.md`、`docs/core/design/TOOLS.md`（两处）、`docs/core/design/AGENT-LOOP.md`（两处）、`docs/core/design/PROMPT-SYSTEM.md`。
- 1 个源码注释：`thincoder-core/model-specs.mjs` 的 `assistantEchoMessage` 注释块（A8）。

**边界守住了**：`docs/batches/` 零字节改动；未 bump 版本轴；未把删除落成「标 unused / 旧旁路保留 / 双写」；bench / server / vsc 的对照面只并列列举，未进去改。

### 落点与 read-back（改后文本，逐处回读）

| 条 | 落点 | 改后读回 |
|---|---|---|
| A1 | `prompt-fixture/` 整目录 | 目录与 16 个 tracked 档都不在盘与索引：`Test-Path prompt-fixture` → `False`；`git ls-files -- prompt-fixture` → 0 行；`git status --porcelain --untracked-files=all -- prompt-fixture` → 0 行 |
| A2 | `AGENTS.md`「Verification by face」 | 夹具机检行整行已删；块内余 code face 与「prompt ∥ doc face」两行，未把同一命令列两遍 |
| A3 | `docs/core/design/PROMPT-FIXTURE.md` | `Test-Path` → `False`；`docs/core/design/PROMPT*.md` 只余 `PROMPT-SYSTEM.md` |
| A4 | `docs/README.md` 4.3 表 | 提示词夹具行不存在；相邻两行为「提示词系统」与「agent 主循环」 |
| A5-1 | `TOOLS.md` 调用点表 | 夹具行不存在；表余 prepareRun、advisor 工具面、server 环境工具面、bench check、bench variants 五行 |
| A5-2 | `TOOLS.md` 同节末句 | 逐字等于设计给的「改后逐字」：分档装配只覆盖主链工具面：consult 虽在主链装配，取的是完整档、不随会话档位变化；advisor、server 环境工具面、bench 的对照面同样不随会话档位变化。 |
| A6 | `AGENT-LOOP.md` 调用点块 | 起句为「四个调用点各自解析一次 spec、调用一次 `isThinkingRequest`，再把布尔值交给构造点：」，名单四项 = turn-loop、advisor loop、bench client、服务端 `assistantTurnOf`；夹具跑器行已不在 |
| A7 | `PROMPT-SYSTEM.md` §5 | 末句逐字为「当下没有调用点依赖这些缺省，产品主链不漏传。」 |
| A8 | `model-specs.mjs` 注释块 | `* 调用点：` 行只余主循环、评审镜像、bench 客户端三项，加服务端 live 工具轮一节；夹具跑器从句已去 |

全仓机检取大小写不敏感双写形（关键决策 4）：

```
git grep -nIi "prompt-fixture" -- . ":!node_modules" ":!docs/batches"   → 0 行
git grep -nIi "prompt_fixture" -- . ":!node_modules" ":!docs/batches"   → 0 行
```

### 决策披露（设计没逐字写、由本席落的）

| # | 决定 | 理由 |
|---|---|---|
| 1 | A1 分两步：先 `git rm` 的索引面（untrack），再逐档 `delete` 落盘 | 本仓 `git rm` 工具面语义为 `--cached`，落完文件仍在盘上；只 untrack 不落盘等于交付一半。两步落完复核：`Test-Path` 为 `False`，盘上零 untracked 残留 |
| 2 | A5-2 整句照抄设计「改后逐字」，不改标点与语序 | D2 单源：设计席给了改后逐字，实施席自由改写就是第二个措辞来源 |
| 3 | A2 取整行删，不重指第二行同命令 | 设计关键决策 2 已裁；同一条机检在两行列两遍即违反 D2 |

### 验证读数（本席本轮命令面）

| 判据 | 命令 | 读数 |
|---|---|---|
| A | `Test-Path prompt-fixture` | `False` |
| B | `git grep -nIi "prompt-fixture" -- . ":!node_modules" ":!docs/batches"` | 0 行；`PROMPT-FIXTURE.md` 与 `PROMPT_FIXTURE_VERSION` 两写形一并扫，同为零 |
| C | A2–A8 逐处 read-back | 见上表，七处逐处消失或重写 |
| D-1 | `node test/run.mjs` | 273 tests · 273 pass · 0 fail · duration 119994.8977 ms · exit 0 |
| D-2 | `node --check thincoder-core/model-specs.mjs` | exit 0（改动面唯一代码档） |
| D-3 | `doc_check(mode:"gate")` 对 `AGENTS.md` / `docs/README.md` / `TOOLS.md` / `AGENT-LOOP.md` / `PROMPT-SYSTEM.md` | `DOC-CHECK GATE: PASS` |

**一段必须写下的读数（偶发，转 Leads）**：本轮第一次跑全量 `node test/run.mjs` 时 `test/integration/browser-shared-pool.test.mjs` 报 1 fail。

该例是「CLI 34-3 本关两例：先关者只留话，浏览器还开着，最后关者才清」，expect `[close] released the shared browser (1 other instance(s) still using it — the browser is left running)`，actual `[close] no browser session`。

该档相对 HEAD `git status --porcelain` 零改动，与 `prompt-fixture` 删除面不相干。`node --test` 单档复跑 3/3 pass（21219.99 ms），全量复跑 273/273 pass。判为环境相关偶发，不入本批缺陷面，交父代理转 Leads。

**基线机检未升**：`node scripts/prompt-refs-check.mjs` 在 HEAD（`git worktree add` 到 f96267cf 的临时工作树，量完即 `git worktree remove`）读 17 条 dangling doc references，改动后同读 17 条 —— 只降不升。

### 审计与代码评审轮次 · 终态

| 轮 | 面 | 结论 |
|---|---|---|
| 1 | 只读分歧审计（explore 子代理，按 §2 的 A1–A8 与 A–D 判据逐条自跑） | 0 分歧、0 越界改动、0 静默简化；它自陈跑不了 `Test-Path`、测试读数、`node --check`、`doc_check` 四处，已由本席命令面补跑并落在上表 |
| 1 | 代码评审（advisor `type=code`，同步） | pass，0 divergence；记录型建议两条：§3 结论表第 3 行严重度格写「黄见上表 #3」，计数行因此出现「未标 1」；编制行「17 个文件」与 §2 机读 16 之数 |
| 修轮 | — | 0 轮（无 must-fix） |
| 终态 | — | clean |

**落地核对：无**

本批未使任何设计档的句子失真：七处落点与「受影响文件（机读清单）」逐条相符，bench / server / vsc 的对照面按边界未动，`docs/batches/` 零字节。

## §6 验证与收口（父代理）

- **收口读数（真钟 2026-11-25 05:01，父代理直跑，不采信交回话）**
  - 全量门：`node test/run.mjs` 尾行 `tests 273 / pass 273 / fail 0 / cancelled 0 / skipped 0 / todo 0 · duration_ms 137547.9443`（138.0 秒，exit 0；日志 `.thincoder/tmp/parent-close-suite.log`，`…-bash-11.log` 尾 `suite_exit=0`）。
  - 删面核：`Test-Path -LiteralPath 'prompt-fixture'` → `False`；`git ls-files -- prompt-fixture` → 0 行；`git grep -nIi "prompt-fixture" -- . ':!node_modules' ':!docs/batches'` → exit 1（零命中）。
  - 扫描面：`git status --porcelain` 里 16 个 `D prompt-fixture/…` 逐行列，另 `D docs/core/design/PROMPT-FIXTURE.md` 与 6 个 `M`（`AGENTS.md` / `docs/README.md` / `TOOLS.md` / `AGENT-LOOP.md` / `PROMPT-SYSTEM.md` / `model-specs.mjs`）。
  - 批单测档：`docs/batches` 下 `*.test.mjs` **零个**（`assertUnitTestFilesCleared` 的判定面，arm ③ 过）。
  - `doc_check(mode:"gate")` 本批改面 + 档本身：PASS。
- **交付核对（A1–A8 逐对）**：A1 目录与 16 档（`git ls-files` 0）；A2 `AGENTS.md` 机检行；A3 `PROMPT-FIXTURE.md` 整档（`D` staged）；A4 `docs/README.md` 4.3 表行；A5 `TOOLS.md` 两处；A6 `AGENT-LOOP.md` 一句；A7 `PROMPT-SYSTEM.md` 依赖句；A8 `model-specs.mjs` 注释。**八件全落。**
- **记录对齐（§6 记，不改 §3 评审面板）**
  - 编制行「17 个文件」→ 实测 16（我 create source 笔误；本批按 16 落）。
  - §3 轮 1 的 Severity／Status 两记（`🟡` 与 `New` 并存、`🔵` 与 `New` 并存）与「黄见上表 #3」残句：登记在案。**§3 属评审席写面，主 agent 不改写。**
- **债务与开放项**
  - `#10` 验收 C 的「prompt-fixture 判格」债：**对象消失、债随对象回收，不作核销**（夹具本体已删，该验收不再有承受件）。
  - `changed-surface-per-batch.test.mjs` 档头注：本批未落（不在改面），维持原字面作待定项。
- **本批新债**：0 条已 book；**1 条待你定**：上述档头注。
- **冻结**：`batch close` 落 `§1 已收口` 后本档零回写；收口证据 = `closeEvidence`。
