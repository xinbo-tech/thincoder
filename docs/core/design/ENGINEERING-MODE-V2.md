# 工程模式（ENGINEERING-MODE-V2）· 架构设计

> 需求 = `docs/core/requirements/ENGINEERING-MODE-V2.md`。
> 相邻设计档：`docs/core/design/ARCHITECTURE.md` 的共享核与端壳边界。对齐 = 工程机制进 core；偏离 = 本档只描述工程流程与模块关系。
> 勘察证据：已读当前工程需求、MANIFEST、PORTABILITY、TESTING 和工具角色契约。相关 = 当前角色、写门、批次和凭证关系。

## 1. 需求层

### 1.1 总体设计

工程模式把流程放在实际工具与记录结构中：批次档承载过程，角色限定产物，advisor 提供独立评审，designToken 将批准设计绑定到实施，verify 记录验证结果。

### 1.2 架构条目

| # | 条目 | 设计归属 |
|---|---|---|
| E1 | manifest、台账、批次 | MANIFEST · LEDGER · BATCH-RECORD |
| E2 | 文档层与声明 | DOC-SYSTEM · DOC-DISCIPLINE |
| E3 | 角色与写权 | 本档 · PROMPT-SYSTEM · AGENT-LOOP |
| E4 | 委派、验证和检查 | AGENT-LOOP-SUBAGENT · TESTING · DOC-CHECK |
| E5 | phase 与 round | MANIFEST · AGENT-LOOP-SUBAGENT |
| E6 | 设计凭证 | ENG-TOKEN-BINDING · DESIGN-TOKEN-SETTLEMENT |
| E7 | plan 排除 | 本档 · AGENT-LOOP |

### 1.3 非功能要求

- 规则可迁移，失败可见，模块可独立验证，正常路径无多余等待。
- 语义判断不伪装成机械检查。
- 规则归属唯一，接口和状态可复核——一条规则只在一个模块内详述，其余模块引用它。
- 文档和测试量由维护价值决定，不按代码量增长——文档层只保留当前态，测试面按维护价值取舍。

### 1.4 边界

本档不复制各模块的字段、状态机和详细算法，不保存迁移清单或历史实施计划。

项目沟通方法——干系人角色、对外交付物的所有者与签收方式——属项目管理约定，由需求 §4 规定，本档的模块图不承载它。

## 2. 设计层

### 2.1 技术选型

| 面 | 选择 | 理由 |
|---|---|---|
| manifest | JSON | 机器状态与 schema 校验 |
| 台账 | SQLite | 状态约束、查询和事务 |
| 批次 | Markdown | 人读讨论、评审和交付记录 |
| 提示词 | core 内产品文本 | 运行期单一正本 |
| 写权 | 机械门与角色纪律分层 | 路径和凭证可机判，语义责任由角色承担 |
| 文档检查 | core 单引擎 | 判据、范围和解析统一 |

### 2.2 模块划分

| 模块 | 当前职责 | 详细设计 |
|---|---|---|
| M1 manifest | 项目声明、读取、写入、情境 | `MANIFEST.md` |
| M2 ledger | 工作项、状态机、结算 | `LEDGER.md` |
| M3 batch | 批次生命周期和段写权 | `BATCH-RECORD.md` |
| M4 write gate | 目标面、写权和冻结窗口 | `PORTABILITY.md` · `BATCH-LEDGER-REVIEW-UNIFY.md` · `CROSS-REPO-WRITE.md` |
| M5 subagent | 角色、任务书、调度和凭证校验 | `AGENT-LOOP-SUBAGENT.md` |
| M6 advisor | 设计/代码评审与收敛 | `ADVISOR-CONVERGENCE.md` |
| M8 doc check | 文档检查与锚点图 | `DOC-CHECK.md` · `DOC-GRAPH.md` |
| M9 prompt | 提示词与工具描述 | `PROMPT-SYSTEM.md` |
| M10 testing | 单元、集成和发布验证 | `TESTING.md` |
| M11 plan exclusion | 工具、命令和模式状态 | 本档 E7 |

模块可以共享 core 接口，但不通过另一份配置或文本复制业务规则。

### 2.3 架构方案

#### E1 三类记录

manifest 是项目声明，ledger 是工作项，batch 是一轮过程。批次与台账在收口时通过同一工具事务结算；manifest 不携带当前批次指针。

#### E2 文档体系

docRoot 决定文档层和落点。需求、设计、标准和过程各自归属；文档地图只负责导航。

#### E3 角色架构

| 角色 | 输入 | 输出 | 结构约束 |
|---|---|---|---|
| 主 agent | 用户意图、项目事实 | 需求、派单、裁决、收口 | 管理与确认面 |
| eng-designer | 整份批档（§1 裁决具约束力）、需求层、当前文档 | 设计与批次 §2 | 设计写权 |
| eng-coder | 批次 §2、designToken | 实现、验证、批次 §5 | 凭证与批次绑定 |
| advisor | 明确评审对象与证据 | 评审结论与批次 §3 | 只读代码与文档，限段写入 |
| explore | 结构化勘察任务 | 证据报告 | 只读 |

#### E4 规则架构

- 流程强度由任务性质定，不设「小改免流程」通道：任务大小只决定产物形式的长短，不决定是否走四步；想先改后补流程由用户改选普通模式。
- 工程角色的任务书 = 绑定批档，不带自由文本参数。
- eng-coder 从 §2 取任务：§2 是它的设计与验收来源，作者是 eng-designer。
- eng-designer 取整份批档：§1 承载父侧裁决且具约束力，§2 是它自己的笔；需求层只作核对面。
- 非工程角色使用 goal、knownFacts、scope、acceptance、reportFormat。
- files 用于冲突串行，dependsOn 用于结果依赖。
- 评审对象由参数与批次定义，不靠遍历仓库猜测。
- 写门使用 faceOf 与目标项目归属。
- 提示词与工具描述随规则变更同批更新。
- 测试与文档检查按当前业务面验证，不使用散文锚代替行为。

#### E5 情境架构

phase 由 manifest 保存。顶层工程会话通过 transient 情境行注入，保持幂等、单活体和压缩后恢复。

round 是工程角色 spawn 参数。fix 复用 designId 与 designToken，并在文档先行后处理评审发现。

#### E6 评审凭证

设计评审通过后，设计与会话槽中保存有效凭证。eng-coder spawn 必须携带 batchDoc、round 和有效 designToken；designId 只在多设计会话中携带，用于定位槽。单设计会话可不带 designId，带了就精确校验——查不到对应槽即报错，不做模糊匹配。

拒因按 `designTokenRefusal` 的七态区分：missing / mismatch / expired / invalid / batch-mismatch / seal-mismatch / seal-unreadable。消费不是第八态——批次完成后凭证被删除，旧凭证再用只会落回 missing；后续工作需要新评审与新凭证。

#### E7 plan 面排除

| 面 | 当前设计 |
|---|---|
| 工具装配 | 工程模式不提供 plan；普通模式保留 |
| CLI 与 ACP | 工程模式进入 plan 时明确拒绝 |
| VSC | 面板禁用或拒绝，并回弹实际状态 |
| 状态恢复 | engineering=true 时清除 planMode 与未注入 plan 提示 |
| 子代理 | 工程角色与工程子会话同样不获得 plan |

#### E8 整批放行在提示词里的单源落面

整批放行（go-ahead）不是「解锁推进」的开关，而是一次把该批的范围圈进来并记录：授权按批给一次，批内推进是默认，不因轮次类型而变，只有停止才需要理由。它的详述只在一处——`thincoder-core/prompts/persona-engineering.md` 里标题为 `## Firing-rights boundary: you prepare and remind — self-firing spends the user's attention and token.` 的那一节（标题全文，不是前缀）。

**详述节必须逐条在场**：定义（一句覆盖该批每一步点火的用户指令）· 判据是范围不是语气 · 不算放行的形状（无范围的「你看着办」类指令）· 授权面（批级授权覆盖该批的批准门，评审照跑）· 失效三条件（范围变 · 用户叫停 · 批跑完）· 仍停的形状 · 盘上状态行（批档 §1 的 `自动推进` 行：范围 · 自 · 用户原话）——最后一条是**记录**。

**两态：覆盖得住就推进，覆盖不住就等用户的话**（判据在 `docs/core/requirements/PORTABILITY.md` §4「推进交互」，本档不复述其内容）：

- 判据是这一步有没有被一条授权覆盖，不是要不要出示证据。**有批级授权且未失效** ⇒ 批内每一步都往前走：评审点火、修正、实施启动、收口；用户回合与消化轮（异步结果送达时自动开始的那一轮）适用同一条规则，没有哪一类轮次要多出示一道手续。
- **没有批级授权，或授权已失效** ⇒ 按工程模式当前规则执行：评审点火与实施启动等用户的话，设计席启动词闸门照旧。这不是「要证据」，而是这一步根本没有覆盖它的授权。
- `自动推进` 行是一条**记录**，不是前提：它说清这条授权何时、以什么范围、凭用户哪一句原话给出，让压缩后的会话读盘与读记忆得到同一个状态。该行不出场也不阻断推进；任一处把它读成「先出示这一行才往前走」，即读错。
- 仍停的形状是唯一要理由的一侧：在批级授权有效的批内，其中一条成立才停，没有它们时推进不再向用户要一次许可。

其余处只引用，不重述定义：

| 处 | 留下的东西 | 移入详述节的东西 |
|---|---|---|
| `## In-flight ask — non-blocking steer during long runs` | 批内默认值落在放行范围内、批外默认无授权——该节自己的后果 | 无 |
| `## Advance & stop` | 每步推进（有覆盖则推进，停才需要理由）· 设计席启动词闸门 · 零写纪律——该节自己的后果 | 盘上状态行 · 「不算放行的形状」 · 「判据是范围不是语气」 |
| `## Delivery-chain closure` | 摘要不是授权来源、不是停机点 · 链尾凭证与零写纪律 | 无 |
| `## Call chain (who writes what — the only form)` | 链上顺序本身 | 无 |

**「由谁点火 / 什么解锁实施」的绝对句必须两态都读得对**：有覆盖时不得再停，覆盖不住时不得自行点火。一句无条件的话只在其中一态上成立，所以每一句都要说出自己属哪一态。当前在册的句子：

1. `**Who fires**: design reviews and implementation starts are both fired by the user, not by you.` —— 无条件句，只说出「覆盖不住」那一态，须带批级授权的例外。
2. `(An agent that self-judges "discussion is settled" and fires review/development on its own is not engineering mode.)` —— 同上。
3. `Only an explicit sign-off after review unlocks eng-coder` —— 同上。
4. `## Call chain (who writes what — the only form)` 那一格的 `→ user approves → spawn eng-coder to implement.` —— 同上。
5. `- **Without a batch-wide go-ahead**, review firing and implementation starts still wait for the user's word as before` —— 已带条件，说的是「覆盖不住」那一态，与另一态并存即正确。

判法是**一问，不是一张名单**：这句话在「有批级授权」与「没有批级授权」两态下都读得对吗？有覆盖态读成「还得再向用户要一次许可」，或覆盖不住态读成「自己就可以点火」，都算读错。上列句子是当前在册的例子，新写一句同形的话同样受这一问管。

**落面纪律**：引用指向同一文件内的节标题，不写文档名与节号——提示词面不携带跨档引用（机检 = `node scripts/prompt-refs-check.mjs`）。本档提到某一节时写它的标题全文，提示词内的引用可以用足以唯一识别的标题前缀。

**Why 单源**：同一机制两处详述时，两代写法并存，读者与模型只能取最保守的那句，于是「推进是默认、停才需要理由」与「每一步都等用户点」在同一份提示词里同时读得通。

**边界**：判据在 `docs/core/requirements/PORTABILITY.md` §4「推进交互」，授权面的判据另在 `docs/core/requirements/ENGINEERING-MODE-V2.md` §8.2「评审与批准」与 §13.14「整批授权（FR36）」；本节只写它在提示词里的落面——定义、授权面、失效条件、停手清单照需求原义，本档不收窄也不放宽。

### 2.4 模块依赖

```text
MANIFEST → 文档根、项目归属、phase
LEDGER ↔ BATCH-RECORD → 工作项与过程结算
ADVISOR → 设计评审 → design token
SUBAGENT → token + batchDoc → ENG-CODER
WRITE GATE → 目标面 + 在途工作项
DOC-CHECK / DOC-GRAPH → 当前文档与变更区
VERIFY → 实际验证声明
```

依赖通过 core 导出和工具参数表达，端侧只传宿主状态。

### 2.5 整体数据流

1. 主 agent 与用户确认需求并登记。
2. 开批并绑定工作项。
3. eng-designer 读整份批档（§1 裁决具约束力）、调查并写设计，§2 由它自己写。
4. advisor 评审，必要时修复。
5. 用户批准或既有整批授权生效。
6. eng-coder 按设计与凭证实施。
7. 实施者审计、自修和验证。
8. 必要时进行代码评审与修复。
9. 主 agent 完成文档对账、收口和结算——交付核验通过即在本轮发生，不等用户指令。

### 2.6 关键技术决策

| # | 决策 | 理由 |
|---|---|---|
| KD1 | 三类记录分开 | 项目声明、待办和过程回答不同问题 |
| KD2 | 文档判据内置，路径声明外置 | 判据稳定，项目结构可迁移 |
| KD3 | 机械与行为责任分层 | 防止把语义责任交给路径检查 |
| KD4 | 提示词只有产品正本 | 避免运行期文本双源 |
| KD6 | 凭证绑定设计和会话 | 防止批准被复用到另一项工作 |
| KD8 | 工程模式卸载 plan | 避免与已有设计批准链竞争 |
| KD9 | 调度声明 files 与 dependsOn | 文件重叠和结果依赖由调度器处理 |
| KD10 | 工程模式下 planMode 恒 false：进入工程模式与恢复会话这两个点各清残留，未注入 plan 的判据取 reminder 常量组成员 | plan 与设计批准链竞争，残留的 planMode 会让 plan 面在工程会话里复活 |
| KD12 | 收口由交付核验触发，不由机械门判「核验通过」 | 等待只让已完成的交付停在半空，而用户容易忘记下那句指令；「核验通过」是语义判断，写成机械门只会替一个没做的收口亮绿灯 |

## 3. 验证

### 3.1 验收面

- 每类记录的作者、状态和写权。
- 设计评审、用户批准、凭证签发与消费。
- 用户批准、整批授权、暂停、范围变化与用户叫停各自的行为差异——判据在需求 §12 与需求 §8.2，本档不复述其内容。
- 整批放行的详述只在提示词里标题为 `## Firing-rights boundary: you prepare and remind — self-firing spends the user's attention and token.` 的一节；`## In-flight ask — non-blocking steer during long runs` ∥ `## Advance & stop` ∥ `## Delivery-chain closure` ∥ `## Call chain (who writes what — the only form)` 四处只剩引用与该节自己的后果——读者在这四处找不到定义句、失效三条件的第二份写出，也找不到「不算放行的形状」那条判据（它在详述节）。
- 每一句「由谁点火 / 什么解锁实施」的绝对句在两态下都读得对：有批级授权且未失效 ⇒ 批内推进，其中一条成立才停并等用户；没有批级授权 ⇒ 评审点火与实施启动等用户的话。在册五句：`Who fires` 一句、自判「讨论已定」就点火那句、`Only an explicit sign-off after review unlocks eng-coder` 一句、`## Call chain (who writes what — the only form)` 里 `→ user approves → spawn eng-coder to implement.` 一格、`- Without a batch-wide go-ahead, review firing and implementation starts still wait for the user's word as before` 一句。
- `自动推进` 行在详述节里读作记录，读不成前提：它出场时读出的范围与用户原话就是该批的授权面，它不出场不阻断推进；任何一节要求「先出示这一行」才往前走，即不成立——判据在 `docs/core/requirements/PORTABILITY.md` §4「推进交互」。
- 提示词面的机检：跑 `node scripts/prompt-refs-check.mjs`，本次改动**不新增命中**（命中集与改动前逐条相同）——放行详述以同文件内的节标题指位，不写文档名与节号，正是这条检查覆盖的形状；该档既有的命中落在本机制之外，不由本设计收回。
- 收口由交付核验触发：实施席交付并通过核验后，§6 写入、交付门、台账结算和批档冻结在同一轮完成，不等用户指令；交付未经核验通过则不收口。
- eng-coder 参数缺失、错误和过期。
- 批次收口与工作项结算的成功和失败回滚。
- 普通模式与工程模式的工具差异。
- plan 的工具、命令、面板和恢复行为。
- 文档检查只执行当前三项判据。

### 3.2 验证纪律

使用真实工具调用、结构化状态和可观察结果。不要用提示词某句存在、历史用例编号或一次计数作为当前机制正确的替代证据。
