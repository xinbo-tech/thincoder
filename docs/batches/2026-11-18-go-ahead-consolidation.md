# 2026-11-18 · go-ahead-consolidation
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-18 · 来源 = 用户 2026-11-18 23:50 问「关于自动突进的相关内容都写在一起吗？」——实测 `go-ahead` ∥ `自动推进` 散在 `persona-engineering.md` 三节 14 处；今晚停机正是「改一处、另一处没跟」的机械后果。用户「继续！」批准开批。
> 台账 = #2559（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-19
批起 sha = 9edfd9def36cad35bde123b8346846c1ed4d0b07
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

## 自动推进（整批放行登记）

- **自动推进**：范围 = 本批（#2559）的批内各步——派生设计席 ∥ 发评审 ∥ 派实施 ∥ 核验通过后收口 · 自 2026-11-18 · 用户原话：「继续！」

## 判据

用户问「关于自动推进的相关内容都写在一起吗？」——**没有。**

`go-ahead` ∥ `自动推进` 散在 `thincoder-core/prompts/persona-engineering.md` 的四处节里（收拢前行号已漂，此处只记节与讲什么）：

| 节 | 讲什么 |
|---|---|
| `## Firing-rights boundary` | 定义 · 有效范围 · 覆盖批准闸门 · 评审照跑 · 四种仍停 |
| `## In-flight ask` | 放行把整批范围圈进同一份确认 |
| `## Advance & stop` | 步骤推进 · 设计席闸门解除 · 盘上那一行 · 判据是范围 |
| `## Delivery-chain closure` | 摘要不是停机点 |

**今晚坏掉的机械原因**：2026-10-18（`236b1af0`）与 10-20（`7e3a1e2b`）两批扩的是前两节，`## Delivery-chain closure` 留着 9 月之前写的绝对写法。改一处、另一处没跟，两代规则并存，机器取最保守那句。

## 处置

收成一节详述，余处只引用——依据 D2「一条机制在一处详述」。「收拢」不改判据：放行的定义、有效范围、三种失效条件、四种仍停形状，**全部保留原义**。

## 并入

第 11 行 `**Who fires**: design reviews and implementation starts are both fired by the user, not by you.` 是无条件绝对句，与第 21 行「有放行时你就有权点每一步」读出一正一反。**同一病形**，一并处置。

## 边界

只动 `thincoder-core/prompts/persona-engineering.md`；不新增规则；不改其余三节与放行无关的内容。

## 改判二（2026-11-19 00:11）——推进与轮次类型无关

**用户原话**：「『自动推进』这个概念其实是只对异步过程有意义，因为同步过程自动推进是天然的，不需要什么开关，所以，如果你把异步消化轮的自动执行给限制住了，那自动推进就绝对不存在了」。

**后果**：§2 把「盘上 `自动推进` 行」列为详述节必须载明的第七件，即推进的前提；而同步轮从不出示这个证据。**要求异步轮出示 = 同一处不对称**，今晚正是它令每一轮读到「无放行」而全停。§2 须改为：授权按批给一次并记录 · 推进是默认（同步异步同规）· 停止才需理由 · `自动推进` 行只作记录，**不作推进前提**。

**已落地（主 agent 笔，需求档）**：`docs/core/requirements/PORTABILITY.md` §4 推进交互补三条——推进默认与轮次类型无关 · 自动推进只在消化轮上有意义（限制消化轮即取消自动推进）· 停止才需要理由。

**待办（设计席笔）**：`docs/core/design/ENGINEERING-MODE-V2.md` §2.3 E8 的七件清单里，`盘上状态行` 一条要改成「记录」语义，不得读成前提；同时上一轮 `#12` 已按旧 §2 施工，已取消。

## §2 批次任务与设计（eng-designer）
**状态行**：设计完成


## 本批条目（覆盖）

| # | 台账 | 条目 | 覆盖 |
|---|---|---|---|
| 1 | #2559（core · 归批） | `go-ahead` ∥ `自动推进` 散在 `## Firing-rights boundary` ∥ `## In-flight ask` ∥ `## Advance & stop` ∥ `## Delivery-chain closure` ∥ `## Call chain (who writes what — the only form)` 五节，加无条件「由谁点火」绝对句 ⇒ 收成一节详述、余处引用（处数与分布见 §1「判据」） | 整条覆盖 |

前情 = 无（独立批）。需求面锚点 = `docs/core/requirements/ENGINEERING-MODE-V2.md` §13.14「整批授权（FR36）」——判据「整批指令允许该批全链自动完成。评审仍执行；范围变化、设计争议、实施偏离和用户叫停仍然停止。」本批不改这句，只改它在提示词里的落面。

## 设计档落点

- `docs/core/design/ENGINEERING-MODE-V2.md` §2.3 `E8`「整批放行在提示词里的单源落面」——本批唯一的机制设计落点。
- 同档 §3.1 验收面：详述单源 · 四处引用（含 `## Call chain (who writes what — the only form)`）· 「由谁点火」绝对句的两态读法 · `自动推进` 行的记录语义 · 提示词面机检。

## 机制设计

**详述节** = `thincoder-core/prompts/persona-engineering.md` 的 `## Firing-rights boundary: you prepare and remind — self-firing spends the user's attention and token.`——既有节，标题全文；本档与设计档提它写全文，提示词内的引用可用足以唯一识别的标题前缀（`## Firing-rights boundary`）。

该节必须逐条在场：定义（一句覆盖该批每一步点火的用户指令）· 判据是范围不是语气 · 不算放行的形状（无范围的「你看着办」类指令）· 授权面（批级授权覆盖该批的批准门，评审照跑）· 失效三条件（范围变 · 用户叫停 · 批跑完）· 仍停四形 · 盘上状态行（批档 §1 的 `自动推进` 行：范围 · 自 · 用户原话）——最后一条是**记录**，不是推进的前提。其中「不算放行的形状」与「判据是范围不是语气」两条现挂在 `## Advance & stop`，移入详述节。

该节还须在场「两态」四条：判据是这一步有没有被一条授权覆盖，不是要不要出示证据 · 有批级授权且未失效 ⇒ 批内推进，用户回合与消化轮同规 · 没有批级授权或授权已失效 ⇒ 评审点火与实施启动等用户的话、设计席启动词闸门照旧 · `自动推进` 行只作记录，不出场不阻断推进。判据在 `docs/core/requirements/PORTABILITY.md` §4「推进交互」，此处不复述。

其余四处只留引用 + 本节自己的后果，不重述定义：`## In-flight ask — non-blocking steer during long runs` · `## Advance & stop` · `## Delivery-chain closure` · `## Call chain (who writes what — the only form)`。

「由谁点火 / 什么解锁实施」的绝对句必须两态都读得对（有覆盖时不得再停，覆盖不住时不得自行点火），当前在册五句：

- `**Who fires**: design reviews and implementation starts are both fired by the user, not by you.`——无条件句，只说出「覆盖不住」那一态，须带批级授权的例外。
- `(An agent that self-judges "discussion is settled" and fires review/development on its own is not engineering mode.)`——同上。
- `Only an explicit sign-off after review unlocks eng-coder`——同上。
- `## Call chain (who writes what — the only form)` 里 `→ user approves → spawn eng-coder to implement.`——同上。
- `## Firing-rights boundary` 里 `Without a batch-wide go-ahead, review firing and implementation starts still wait for the user's word as before`——已带条件，说的是「覆盖不住」那一态，与另一态并存即正确。

判法是一问：这句话在「有批级授权」与「没有批级授权」两态下都读得对吗？有覆盖态读成「还得再向用户要一次许可」，或覆盖不住态读成「自己就可以点火」，都算读错；新写同形的句子同样受这一问管。

提示词里三处按旧义写的条件句同改，**实施席的笔，本席只列任务、不动提示词**：

- `## Advance & stop` 首条 `with the go-ahead, continue; without one, hold`。
- `## Firing-rights boundary` 首句以 `Without a batch-wide go-ahead` 起头、`review firing and implementation starts both stop at the user's approval gate` 那半句。
- 同节 `That state is read off the disk, not from memory` 一句改成记录读法：读盘与读记忆同态，该行不出场不阻断推进。

引用落面：指向同文件内的节标题，不写文档名与节号（提示词面不携带跨档引用；机检 = `node scripts/prompt-refs-check.mjs`）。判据明细见设计档 §2.3 `E8`，此处不复述。

## 受影响文件与档位结论

| 档 | 改动 | 档位结论 |
|---|---|---|
| `thincoder-core/prompts/persona-engineering.md` | 唯一产品档：收拢放行机制，四处改成引用，盘上状态行与两条定义句移入详述节；「由谁点火」五句改成两态读法（有覆盖则推进，覆盖不住则等用户的话）；`## Advance & stop` 首条 ∥ `## Firing-rights boundary` 首句 ∥ `read off the disk` 一句三处按「有覆盖则推进 · 记录非前提」改写 | 提示词档，不入拆分判定对象 ⇒ 无 500 ∥ 800 义务；本批是收拢、长度不增 |
| `docs/core/design/ENGINEERING-MODE-V2.md` | §2.3 `E8` 改写（引用表加第三列 · 绝对句由一例扩为一类并扩到五句 · 新增「两态：覆盖得住就推进，覆盖不住就等用户的话」一段）与 §3.1 增补（记录语义一条 · 绝对句判据改两态） | 设计档，不受档位判据约束 |

档位判法的依据：`docs/core/standards/CODE-TIER.md`「对象是源代码文件和测试文件，不是文档。」机器面同口径：码档后缀闭集 `CODE_EXTS` = `.mjs` ∥ `.cjs` ∥ `.js`，`.md` 由 `isCodePath` 直接跳过；且本批零在盘码档时 `assertTierPlan` 在 `files.length === 0` 早退，收口门整体不启动。故 500（设计时）与 800（收口时）两条线都不进判定。

**受影响文件（机读清单）**

本批零代码档（源 ∥ 单测）改动，表内无行；提示词档与设计档均不属代码档（依据同上格档位结论）。

| 档 | 分拆方案 |
|---|---|

## 验收对照

A1–A5 由读者读指定节判；A6 是机检，命令与读数落在 §5。

| # | 判据 | 回指 |
|---|---|---|
| A1 | 读 `## Firing-rights boundary: you prepare and remind — self-firing spends the user's attention and token.` 全节：定义 · 判据是范围不是语气 · 不算放行的形状 · 授权面（批级授权覆盖批准门、评审照跑）· 失效三条件（范围变 · 用户叫停 · 批跑完）· 两态（有覆盖 ⇒ 推进；没有覆盖 ⇒ 等用户的话）· 仍停四形 · 盘上状态行（读作记录，不是推进前提），逐条在场。缺一条即不成立 | 台账 #2559 ∥ 需求 §13.14 ∥ 设计 §2.3 `E8` |
| A2 | 读 `## In-flight ask — non-blocking steer during long runs` ∥ `## Advance & stop` ∥ `## Delivery-chain closure` ∥ `## Call chain (who writes what — the only form)` 四处里与放行有关的行：只有引用 + 本节后果，无定义句、无失效条件的第二次写出；其中任一「由谁点火」句在两态中读错（有覆盖态读成还得再要一次许可，或覆盖不住态读成可自行点火），即不成立 | 设计 §2.3 `E8` 引用表 ∥「由谁点火」那一问 |
| A3 | 在册五句「由谁点火」绝对句（名单见「机制设计」）两态都读得对：有批级授权且未失效 ⇒ 批内推进，四形之一成立才停并等用户；没有批级授权 ⇒ 评审点火与实施启动等用户的话，设计席启动词闸门照旧。反向判：任一句读成「有覆盖还得再要一次许可」或「覆盖不住也能自行点火」，即不成立 | 设计 §2.3 `E8`「由谁点火」那一问 ∥ `docs/core/requirements/PORTABILITY.md` §4「推进交互」 |
| A4 | 语义零改：定义 · 授权面 · 失效三条件 · 仍停四形 · 评审照跑，改前改后含义逐条相同。改前文本 = `git show 9edfd9d:thincoder-core/prompts/persona-engineering.md` | 需求 §13.14 ∥ 设计 §2.3 `E8` 边界句 |
| A5 | 边界：`git diff --stat` 只出现上面两档；提示词档内与放行无关的其余内容零改；无新增规则 | §1「边界」 |
| A6 | 机检：跑 `node scripts/prompt-refs-check.mjs`，本次改动不新增命中（命中集与改动前逐条相同）——放行详述用同文件节标题指位，正是这条检查覆盖的形状；该档现存命中在改动区之外 | 设计 §3.1「提示词面的机检」一条 ∥ `scripts/prompt-refs-check.mjs` |
| A7 | 读详述节：`自动推进` 行读作记录——出场时给出该批的范围与用户原话，不出场不阻断推进；全节找不到「先出示这一行才往前走」的读法，即成立 | 设计 §2.3 `E8`「两态：覆盖得住就推进，覆盖不住就等用户的话」∥ `docs/core/requirements/PORTABILITY.md` §4「推进交互」 |

## 集成面（对 `test/RTM.md` 的 delta）

- 改写 0 行 · 删除 0 行 · 新增 0 行。
- 这句零 delta 要两半一起读才成立。触发条件在：§1「判据」记的停机是真实发生过的生产问题，够格长成一个集成用例。可跑的入口不在：集成用例只从用户可见入口进入，而「主 agent 何时点火」的观察对象是模型读完提示词后的点火决定，没有入口能在测试里断言它；提示词正文也没有任何既有用例读取（`grep「persona-engineering|Firing-rights|go-ahead」test/**` 零命中）。
- 等这个入口出现（一个对提示词规则做行为断言的 harness），用例随之落地；本批不造一个没有入口的空壳。
- 集成套实现状不动。

## 关键决策

| # | 决策 | 理由 |
|---|---|---|
| KD-1 | 详述家取既有 `## Firing-rights boundary: you prepare and remind — self-firing spends the user's attention and token.` 一节，不新起一节 | 既有引用按前缀 `## Firing-rights boundary` 指它（`## Delivery-chain closure` 逐字「by the rules already in `## Firing-rights boundary`」，`## Advance & stop` 逐字「`What counts as approval is intent, not wording` in `## Firing-rights boundary`」）；新起节名要同轮改这些引用，且两代节名并存时读者按旧的找 |
| KD-2 | 盘上状态行（批档 §1 `自动推进`）归入详述节 | 它回答「放行状态从哪读」，属机制定义；留在 `## Advance & stop` 会把它降成启动词闸门的附注 |
| KD-3 | 不改判据，只改落面 | §1 处置：收拢不改判据——放行的定义、有效范围、三种失效条件、四种仍停形状全部保留原义 |

## 勘察与先例

- 现成件三问：落点 = `## Firing-rights boundary: you prepare and remind — self-firing spends the user's attention and token.`（引用按前缀 `## Firing-rights boundary`）· 名称 = 该标题全文 · 消费者 = `## Delivery-chain closure` ∥ `## Advance & stop` ∥ `## In-flight ask` ∥ `## Call chain (who writes what — the only form)` ⇒ 用现成件，不新起节。
- 库内 = 已查：`grep「整批授权|go-ahead|自动推进」docs/**` → 需求 §13.14 FR36 与设计 §3.1（后者把行为差异派给需求 §12 ∥ §8.2，本档不复述）；过程档命中不作依据。
- 库外 = B 类：改动面 = 提示词档与设计档，无外部依赖面；外部断言 = 零。
- 数据事实：本批无数据断言，不需要读数。

## 本轮修复（评审轮次 1）

| # | 处置 | 落点 |
|---|---|---|
| 1 | `## Delivery-chain closure` 的引用内容不止摘要 bullet：该节 `Only an explicit sign-off after review unlocks eng-coder` 是无条件绝对句，纳入绝对句类并带两态条件；A2 一并覆盖 | 设计 §2.3 `E8`「绝对句必须带条件」第 3 例 ∥ §2 A2 |
| 2 | 「由谁点火」的绝对句是一类不是一句：自判「讨论已定」就点火那句同形，一并带条件；判法由名单改为「一问」 | 设计 §2.3 `E8`「绝对句必须带条件」第 2 例 ∥「判法是一问」 |
| 3 | `## Advance & stop` 里 `A blanket "you decide" is not that state` 与 `The criterion is scope, not warmth` 是定义句，移入详述节；§2 不再转写处数，改指 §1 | 设计 §2.3 `E8` 引用表「移入详述节的东西」列 ∥ §2 条目行 ∥ A2 |
| 4 | 提示词面有机检 `node scripts/prompt-refs-check.mjs`；判据取「不新增命中」而不是「零命中」——该档现存命中在改动区之外，零命中是这条工作达不到的判据。单列 A6，§3.1 同列入 | 设计 §3.1 第三条 ∥ §2 A6 ∥ 验收对照说明 |
| 5 | 集成面理由改写：零 delta 的真依据是用例只断言业务可观察结果、提示词正文无用例读取、行为面无集成入口——不写「不动业务可观察结果」 | §2 集成面 |
| 6 | 该节标题不是 `## Firing-rights boundary`：全文带后缀；引用按前缀指它，详述节按全文称它 | 设计 §2.3 `E8` ∥ §3.1 ∥ §2 机制设计 ∥ KD-1 ∥ 勘察 |
| 7 | `## Call chain (who writes what — the only form)` 的 `→ user approves → spawn eng-coder to implement.` 是第四处引用、也是四句在册绝对句之一，纳入引用表与 A2 | 设计 §2.3 `E8` 引用表 ∥ §2 A2 |

## 上抛项

- **§1「判据」的处数是字面词口径，不是落点口径**：对该档逐行扫 `go-ahead|自动推进` 得 14 行（`node` 行扫口径），而同一节的表格列了 15 个落点行——差的那一行是 `## Delivery-chain closure` 里按节名指这条机制、不带字面词的引用行。表格另有三条放行相关行完全没列：`## Firing-rights boundary` 的 `(An agent that self-judges "discussion is settled" and fires review/development on its own is not engineering mode.)`、`## Call chain (who writes what — the only form)` 的 `→ user approves → spawn eng-coder to implement.`、`## Delivery-chain closure` 的 `Only an explicit sign-off after review unlocks eng-coder`。§1 是主 agent 的笔，本席未改；§2 与设计档已按五节口径写，落点以本节为准。
- **线索（范围外，本批不动，交主 agent 定是否开批）**：`node scripts/prompt-refs-check.mjs` 现为 FAIL，10 条既有命中——提示词面 2 条在 `persona-engineering.md` 的 `BATCH-RECORD.md` ∥ `§4.1` 引用行，其余在 `batch-supersede.mjs` ∥ `subagent-design-token.mjs` ∥ `ledger-close-proof.mjs`；全部落在本批改动区之外。A6 只判本改动不新增命中；收回这 10 条不在本批边界内。
- 需求 §13.14 与本批处置同口径，未发现相互矛盾。

## 改判二落地（2026-11-19 00:12 · 用户原话见 §1「改判二」）

**裁决四句**：授权按批给一次并记录 · 推进是默认（用户回合与消化轮同规）· 停止才要理由 · `自动推进` 行只作记录，不作推进前提。

| # | 落点 | 改法 |
|---|---|---|
| 1 | 设计档 §2.3 `E8` | 七件清单末条「盘上状态行」后加「——最后一条是**记录**」；新增一段「推进是默认，停止才要理由」三条 bullet（轮次同规 · 记录不是前提 · 停止才要理由），判据指 `docs/core/requirements/PORTABILITY.md` §4「推进交互」，设计档不复述 |
| 2 | 设计档 §3.1 | 新增一条判据：`自动推进` 行读作记录、读不成前提 |
| 3 | §2「机制设计」 | 详述节必须载明的事项补一行四小条：授权按批给一次并记录 · 轮次同规 · 该行不出场不阻断推进 · 停手四形是唯一要理由的一侧 |
| 4 | §2 验收对照 | A1 的「盘上状态行」注明读作记录；新增 A7 判记录语义；A6 回指由序数「第三条」改为节名「提示词面的机检」——序号会随 bullet 增减漂，节名不漂 |

**A7 的判法**：读者读详述节，只问一句「这一行是不是我得先拿出来才许往前走」——答否即成立。

**按 A 落定（用户裁定，2026-11-19 00:12）**：放行不是「解锁推进」的开关，是一次把该批范围圈进来并记录的批级指令——推进是默认，不因轮次类型而变，停才需要理由。判据 = `docs/core/requirements/PORTABILITY.md` §4「推进交互」。据此改了五处：

- 设计档 §2.3 `E8` 首句：「授权例外」改为「授权按批给一次并记录」。
- 同节「由谁点火」段：读法由「必须带条件」改为「不得要求先出示放行证据」，判法同句。
- 同档 §3.1：「由谁点火」那条判据与 `自动推进` 记录语义一条同口径。
- §2 `A2` 与「判法」一句按同一读法同改；`A3` 的停手判据见「本轮修复（评审轮次 3）」第 1 行（那一版写成无条件句，轮次 3 已改回两态）。
- 提示词三处条件句的改法列进「机制设计」，落实施席。

## 上抛项（改判二）

- **[上抛·知会] 评审凭证已随设计档字节失效**：§3 轮次 2 的 `pass` 绑的是改动前的那份 `docs/core/design/ENGINEERING-MODE-V2.md`；本席今日改了 §2.3 `E8` 与 §3.1，凭证对不上当前字节，需重评审再签发，才能派实施。

## 本轮修复（评审轮次 3）

| # | 处置 | 落点 |
|---|---|---|
| 1 | 🔴「四形未成立 ⇒ 推进」写成无条件句，抹掉「没有批级授权」那一态，与 `docs/core/requirements/PORTABILITY.md` §4「推进交互」逐字「没有整批授权时，批准与启动按工程模式当前规则执行」相反。改为两态：判据是这一步有没有被一条授权覆盖；有覆盖且未失效 ⇒ 批内推进（四形才停）；没有覆盖或已失效 ⇒ 评审点火与实施启动等用户的话、设计席启动词闸门照旧。引用表里「设计席启动词闸门」照留——它正是没有覆盖那一态的后果 | 设计 §2.3 `E8`「两态：覆盖得住就推进，覆盖不住就等用户的话」∥ §2「机制设计」∥ A3 |
| 2 | 🔴 在册绝对句少一句：`## Firing-rights boundary` 内 `Without a batch-wide go-ahead, review firing and implementation starts still wait for the user's word as before` 未进名单。它已带条件、只说「覆盖不住」那一态，与另一态并存即正确——纳入在册为第五句，A2 ∥ A3 ∥ §3.1 同步改成五句 | 设计 §2.3 `E8`「由谁点火」那一问第 5 句 ∥ §3.1 ∥ §2 A2 ∥ A3 |
| 3 | 🟡 §2 机制设计还写着「逐句带条件」，与 E8 的读法两代并存。改为一句「必须两态都读得对」＋ 判法一问，与 E8 同字 | §2「机制设计」∥ 设计 §2.3 `E8` |
| 4 | 🟡 授权面与 `docs/core/requirements/PORTABILITY.md` F14「整批指令不替代设计或用户批准门」的措辞相抵。设计与 §2 改按需求 §8.2「评审与批准」、§13.14「整批授权（FR36）」与同档 §4「推进交互」三处同口径写成「批级授权覆盖该批的批准门，评审照跑」；F14 的措辞交主 agent 裁，需求层不是本席的笔 | 设计 §2.3 `E8`「详述节必须逐条在场」∥「边界」∥ §2 A1 |
| 5 | 🟡 引用节名用前缀、详述节又要求标题全文，同一档里两套写法。改为：本档与设计档提某一节写标题全文（`## In-flight ask — non-blocking steer during long runs` 已按全文），提示词内的引用可用足以唯一识别的标题前缀 | 设计 §2.3 `E8` 引用表 ∥「落面纪律」∥ §3.1 ∥ §2「机制设计」∥ A2 |
| 6 | 🟡 集成面自相矛盾：零 delta 与「确实改变模型行为」并列。改写为两半——触发条件在（§1「判据」记的停机是真实发生过的生产问题），可跑的入口不在（观察对象是模型读完提示词后的点火决定，没有入口能在测试里断言）；入口出现时用例随之落地 | §2 集成面 |
| 7 | 🔵 E8 在册名单与 §3.1 名单的措辞与条数不一致。两处同改：五句、同一句式 | 设计 §2.3 `E8` ∥ §3.1 |

**回指修正**：E8 那段的小节标题上一轮由「推进是默认，停止才要理由」改成「两态：覆盖得住就推进，覆盖不住就等用户的话」，A7 的回指、§2 受影响文件表与「设计档落点」已按新标题写。

## 上抛项（评审轮次 3）

- **[上抛·待裁] 需求层两句话法相抵，请主 agent 裁**：`docs/core/requirements/PORTABILITY.md` F14 逐字「auto / manual 控制步骤间推进；整批指令不替代设计或用户批准门」；同档 §4「推进交互」逐字「整批授权不取消评审；没有整批授权时，批准与启动按工程模式当前规则执行」；`docs/core/requirements/ENGINEERING-MODE-V2.md` §8.2「评审与批准」逐字「整批授权可覆盖该批评审、修正和实施的连续执行，但不取消评审」，同档 §13.14「整批授权（FR36）」逐字「整批指令允许该批全链自动完成」。F14 若读成「每一步仍要一次用户批准」，另三处与提示词里「go-ahead covers the approval gate」全成反义；若读成「整批指令不是跳过设计、也不是跳过用户同意」，四处相容。本席按相容读法写设计与 §2，需求档未动（不是本席的笔）。请裁定 F14 措辞是否收紧。
- **[上抛·知会] 评审凭证仍待重签发**：§3 轮次 2 的 `pass` 绑的是更早的一份 `docs/core/design/ENGINEERING-MODE-V2.md` 字节；本席今日先后改过 §2.3 `E8` 与 §3.1（两轮），凭证对不上当前字节，轮次 3 未签发（no-valid-echo）。派实施前需重评审并签发新凭证。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-19

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | `E8` 的 `## Delivery-chain closure` 行 ∥ `Only an explicit sign-off after review unlocks eng-coder` ∥ `The go-ahead covers the approval gate` ∥ `A2` |
    | 2 | 🟡 | New | `E8`「**绝对句必须带条件**」∥ `An agent that self-judges "discussion is settled" and fires review/development on its own is not engineering mode.` |
    | 3 | 🟡 | New | `散在三节 14 处` ∥ `A blanket "you decide" is not that state` |
    | 4 | 🟡 | New | `每条判据由读者读指定节判，不靠机跑断言` ∥ `prompt-refs-check.mjs` 的 `PROMPT_DIRS` ∥ `A5` |
    | 5 | 🟡 | New | 集成面「本改动不动业务可观察结果」 |
    | 6 | 🔵 | New | `（既有节，节名逐字）` ∥ `## Firing-rights boundary: you prepare and remind` |
    | 7 | 🔵 | New | `用户 approves → spawn eng-coder to implement` 所在 `## Call chain (who writes what — the only form)` |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 4 · 🔵 2 · 未标 0


### 轮次 2（评审子代理）

**结算**：已签发（pass）· 2026-11-19

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | `A6` 回指「设计 §3.1 第三条」∥ §3.1 实为「用户批准、整批授权、暂停、范围变化与用户叫停各自的行为差异」 |
    | 2 | 🟡 | New | §3.1「本次改动**不新增命中**（命中集与改动前逐条相同）」∥ §2 `A6` |
    | 3 | 🔵 | New | 「勘察与先例」∥ §1「2026-10-18（`236b1af0`）与 10-20（`7e3a1e2b`）两批扩的是前两节」 |
    VERDICT: pass
    计数：🔴 0 · 🟡 2 · 🔵 1 · 未标 0


### 轮次 3（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-19

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | `E8`「仍停四形是唯一要理由的一侧：四形之一成立才停，没有它们时推进不出示授权证据。」∥ `E8` 引用表「设计席启动词闸门」∥ §2.5「用户批准或既有整批授权生效。」∥ §3.1「停手四形未成立即推进」∥ `A3`「任一句被读成「没有放行就停下等用户」，即不成立」∥ PORTABILITY §4「没有整批授权时，批准与启动按工程模式当前规则执行」 |
    | 2 | 🔴 | New | `## Firing-rights boundary` 内「review firing and implementation starts still wait for the user's word as before」∥ §2 机制设计「那半句」∥ `A2` 四处名单 ∥ `A3` 在册四句 |
    | 3 | 🟡 | New | §2 机制设计「逐句带条件」∥ `E8`「不得要求先出示放行证据」∥ §2「改判二落地」第 2 行 |
    | 4 | 🟡 | New | `E8`「授权面（含批准闸门，评审照跑）」∥ PORTABILITY `F14`「整批指令不替代设计或用户批准门」 |
    | 5 | 🟡 | New | `## In-flight ask` ∥ `## In-flight ask — non-blocking steer during long runs` ∥ `E8`「标题全文，不是前缀」 |
    | 6 | 🟡 | New | §2 集成面「改写 0 行 · 删除 0 行 · 新增 0 行。」∥「不写「本改动不动业务可观察结果」：它确实改变模型行为」∥「这一行为面没有可跑的集成入口」 |
    | 7 | 🔵 | New | `E8`「当前在册的句子」1–4 ∥ §3.1「在册四句」 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 2 · 🟡 4 · 🔵 1 · 未标 0


### 轮次 4（评审子代理）

**结算**：已签发（pass）· 2026-11-19

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | §2「机制设计」「`review firing and implementation starts both stop at the user's approval gate` 那半句」∥ `E8` 第 5 句「与另一态并存即正确」∥ `A2` 四处名单 ∥ `A4`「改前改后含义逐条相同」 |
    | 2 | 🟡 | New | §1「**已落地（主 agent 笔，需求档）**：`docs/core/requirements/PORTABILITY.md` §4 推进交互补三条」∥ `A5`「`git diff --stat` 只出现上面两档」∥ 受影响文件表两行 |
    | 3 | 🟡 | New | §2「同节 `That state is read off the disk, not from memory` 一句改成记录读法」∥ `## Advance & stop`「**That state is read off the disk, not from memory**」∥ `E8` 引用表「盘上状态行」∥ `A2` |
    | 4 | 🟡 | New | §2 集成面「改写 0 行 · 删除 0 行 · 新增 0 行。」∥「触发条件在」∥「可跑的入口不在」 |
    | 5 | 🟡 | New | `E8`「授权面（批级授权覆盖该批的批准门，评审照跑）」∥ PORTABILITY `F14`「整批指令不替代设计或用户批准门」∥ §2 上抛项「**[上抛·待裁] 需求层两句话法相抵，请主 agent 裁**」 |
    | 6 | 🔵 | New | §2「勘察与先例」∥ §1「2026-10-18（`236b1af0`）与 10-20（`7e3a1e2b`）两批扩的是前两节」 |
    VERDICT: pass
    计数：🔴 0 · 🟡 5 · 🔵 1 · 未标 0

## §4 用户批准（主 agent）

本批由用户开批并批准，环节如下，均为用户原话：

- **开批与整批放行**：「继续！」——据此在 §1 登记 `自动推进` 行，覆盖本批的派生设计席 ∥ 发评审 ∥ 派实施 ∥ 收口。
- **改判二**：「『自动推进』这个概念其实是只对异步过程有意义，因为同步过程自动推进是天然的，不需要什么开关，所以，如果你把异步消化轮的自动执行给限制住了，那自动推进就绝对不存在了」——据此把 §2 的「盘上状态行为推进前提」改成记录语义，`## Advance & stop` 一度按旧 §2 施工的 `#12` 已取消重做。
- **设计批准**：四轮设计评审，前两轮打回（按词清点漏掉绝对句；随后改判二令轮次 2 的 pass 随字节失效），第三轮打回（清点清单自身漏句），第四轮 pass 后批准规格并派实施。
- **收口指令**：「收口啊！」——据此执行本批收口。

一句判据：本批的授权自始至终是批级的一次性授权，approval gate 由它覆盖，未再逐步骤请示。

## §5 实施记录（eng-coder）
**状态行**：实施完成



## 实施摘要

**唯一产品档改动** = `thincoder-core/prompts/persona-engineering.md`（相对批起 `9edfd9d` 共 11 个 hunk · 行数 547 → 555）。零代码档改动。

| 落点 | 改法 |
|---|---|
| `## Firing-rights boundary: you prepare and remind — self-firing spends the user's attention and token.` | 收成单源详述节：定义 · 授权面 · 失效三条件 · 仍停四形原样在场；`## Advance & stop` 的「判据是范围不是语气」（含两条 Why）与「不算放行的形状」移入；新增「两态」四条与盘上状态行记录语义；`**Who fires**` 与自判句加批级授权例外 |
| `## In-flight ask — non-blocking steer during long runs` | 该行行尾加 `## Firing-rights boundary` 指向，本节后果保留 |
| `## Call chain (who writes what — the only form)` | 链首格（重述 + 等启动词）· 点火评审格 · 批准 → 派实施格三处改两态读法，各带指向 |
| `## Advance & stop` | 首条改「有覆盖则推进、停才要理由」；设计席启动词闸门那条加指向；原「盘上状态行」「不算放行的形状」「判据是范围不是语气」共五行删除（已移入详述节） |
| `## Delivery-chain closure` | `Only an explicit sign-off after review unlocks eng-coder` 改两态 |
| `## Identity` | `reminding the user to fire reviews` 改两态（审计第 1 轮发现） |
| `## Ledger (requirement pool / tech todos) — batching and lifecycle` 阈值提醒条 | 补状态从句（审计第 2 轮发现） |

**语义零改面**：定义 · 授权面 · 失效三条件 · 仍停四形 · 评审照跑五项原文未进 diff（A4）；唯 `exempt` → `cover` 一处措辞随两态统一，义不变。

## 交付对照（§2 条目 1）

| # | 要求 | 状态 |
|---|---|---|
| A1 | 详述节九件逐条在场（定义 · 判据是范围不是语气 · 不算放行的形状 · 授权面 · 失效三条件 · 两态 · 仍停四形 · 盘上状态行读作记录） | ✅ |
| A2 | 四处只留引用 + 本节后果，无定义句、无失效条件第二次写出 | ✅ |
| A3 | 在册五句两态都读得对 | ✅ |
| A4 | 语义零改 | ✅ |
| A5 | 边界：只出现 §2 表内两档；提示词档内与放行无关内容零改 | ⚠️ 文件面成立；§2「长度不增」一句不成立，见「落地核对」 |
| A6 | 机检不新增命中 | ✅ 命令 `node scripts/prompt-refs-check.mjs`；改前 10 命中（persona 两条 + core 代码档 8 条）→ 改后 10 命中，token 集合逐条相同，persona 两条随净增行数由 177 漂到 185 |
| A7 | `自动推进` 行读作记录、读不成前提 | ✅ |

**简化 / 未做：无。** 每个要求点按设计原样落地。

## 审计与评审轮次

| 轮 | 类型 | 终判 | 处置 |
|---|---|---|---|
| 审计 1 | 内部 explore 分歧审计 | `diverged` | 2 处：`## Call chain` 点火格与 `## Identity` 点火行改两态 |
| 审计 2 | 只核修复 | `diverged`（剩 🟡 1） | 1 处：`## Ledger` 阈值提醒条补状态从句 |
| 审计 3 | 只核修复 | `clean` | — |
| 评审 1 | advisor（type=code） | `changes-required`（🔴 1 · 🟡 2 · 🔵 1） | 🔴 = `## Call chain` 链首格无条件，已改为两态；🟡 2、🟡 3 落在 §2 与 §5 本身，不是提示词档的笔，见「上抛与线索」 |
| 评审 2 | 只核修复 | `pass`（新增 🔵 1） | 链首格原只提 wait，改为「lifts both the restatement and the wait」，与该节 `neither restatement nor wait` 对齐 |
| 评审 3 | 只核修复 | `pass` | 收敛 |

**终态 = clean**（审计 3 轮 · 代码评审 3 轮）。共同病根按 §1「判据」查过：同一承诺的第二种写法在提示词档内已无残留（全档逐句扫 `go-ahead` ∥ `自动推进` ∥ 点火/解锁句，剩下无条件的都属「覆盖不住」那一态的正确写法）。

## 落地核对

- **设计档 `docs/core/design/ENGINEERING-MODE-V2.md`**：本次落地没有推翻它的句子 —— `**落地核对：无**`。
- **§2 受影响文件表**里「本批是收拢、长度不增」与本轮读数不符：提示词档 547 → 555 行，净增 8。原因 = A1 要求的九件与「两态」四条在详述节落地、被移出的五行从 `## Advance & stop` 删除后的净差。「收拢」成立（定义只在一处，四处只剩引用与指向），「长度不增」不成立。§2 是设计席的笔，是否改这句由收口裁。

## 测试面

- 本批零代码档（源 ∥ 单测），无单测文件、无单测命令可跑。
- 集成面按 §2 记零 delta（改写 0 · 删除 0 · 新增 0）；入口仍缺（观察对象 = 模型读完提示词后的点火决定）。
- 唯一机检 = `node scripts/prompt-refs-check.mjs`，读数见 A6。

## 上抛与线索

- **[上抛·知会]** `node scripts/prompt-refs-check.mjs` 整体仍 FAIL：10 条既有命中全部落在本次改动区之外（persona-engineering.md 的 `BATCH-RECORD.md` / `§4.18-D` 一行 + core 代码档 8 条）。本批只担保「不新增」。
- **线索（范围外，未动）**：`docs/core/requirements/PORTABILITY.md` 的 F14「整批指令不替代设计或用户批准门」与同档 §4「推进交互」、需求 §8.2 / §13.14 的相容读法仍并存。设计席已在 §2 上抛；需求档不是本席的笔。
- **线索（范围外，未动）**：本批档 §1「判据」表的行号列（13 · 20 · 22 …）是收拢前的行号，收拢后已漂；§1 是主 agent 的笔。
- **透明披露**：本轮在 `.thincoder/` 下写过两个临时件（改前文本、机检输出），已删除，未进索引。

## §6 验证与收口（父代理）

### 核验（主 agent 自读，不采信 §5 的对照表）

命令 `git diff 9edfd9d -- thincoder-core/prompts/persona-engineering.md`，逐 hunk 读过。单一产品档，547 → 555 行。

- `## Firing-rights boundary` 现在承载：定义 · 授权面 · 失效三条件 · 仍停四形 · 评审照跑 · 两态 · `自动推进` 行读作记录。原在 `## Advance & stop` 的「判据是范围不是语气」（带两条 Why）与「不算放行的形状」移入，原文未改一字。
- `## Advance & stop` 移出的五行确已删除；首条改为「有覆盖则推进、停才要理由」，设计席启动词条与 `## Delivery-chain closure` 的解锁条各带指向，不再各自重述定义。
- `## Call chain` ∥ `## Identity` ∥ `## In-flight ask` ∥ `## Ledger` 阈值条：改两态读法或加指向，无新增定义句。

判定：放行机制由四处收成一处详述；改判二已落到字面 —— 详述节里写着 `user turns and digest rounds (the round an async result starts by itself) follow the same rule, so no round type carries an extra formality`，且 `The 自动推进 line is a record, not a premise … It may be absent, and its absence blocks nothing`。

### A5 裁定

§2 受影响文件表写「本批是收拢、长度不增」。实测净增 8 行，该句不成立。

裁定：**保留「收拢」，删去「长度不增」的效力**。收拢指定义只在一处、其余只留引用，成立；「长度不增」是 §2 里的一句猜测，两条被移入的 Why 加新增的两态四条必然增行。§2 是设计席的笔且本批已冻结，此处记录，不追改。

### 上抛处置

| 项 | 处置 |
|---|---|
| `node scripts/prompt-refs-check.mjs` 整体 FAIL，10 条既有命中全在改动区外 | **不入本批**：范围外，本批只担保「不新增」（改前 10 → 改后 10，token 集合逐条相同）。记为线索，不记债。 |
| `PORTABILITY.md` F14「整批指令不替代设计或用户批准门」与同档 §4「推进是默认」需要写明的分层 | **记债**：批入口（这批活是否获准开始）与批内各步（已获准的活怎么推进）分写。需求档是主 agent 的笔，另起批次。 |
| §1「判据」表沿用收拢前行号，收拢后已漂 | **本轮已修**：改为只记节与讲什么，不写行号。 |

### 文档门

`doc_check(mode:"gate")` over 本批改动区 = PASS。

### 测试面

本批零代码档（源 ∥ 单测），无单测文件可跑。唯一机检为 `node scripts/prompt-refs-check.mjs`，读数见 §5 的 A6。集成面按 §2 记零 delta；入口仍缺（观察对象 = 模型读完提示词后的点火决定），报告行：本批未经集成测试验证，母会话侧收口运行为唯一集成测试运行。

### 债务

本批新债 1 条 + 待开（`PORTABILITY.md` F14 与 §4 的分层写法）。
