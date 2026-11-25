# 批次档与段写入（BATCH-RECORD）· 设计

> 需求 = `docs/core/requirements/ENGINEERING-MODE-V2-SPEC-BATCH-SEGMENT.md`。
> 相邻设计档：`docs/core/design/LEDGER.md` 的逐行写核和 `PATH-RESOLUTION.md` 的统一解析。对齐 = 写前校验、失败零假成功；偏离 = 本档负责六段与生命周期。
> 勘察证据：已读当前 batch 工具契约、批次需求与联动设计。相关 = 动作、段写权、状态行和收口。

## 1. 载体机制

批次档贯穿一轮工作的讨论、设计、评审、批准、实施和收口。路径由 docRoot.batches 与显式参数决定，不假定本仓布局。

批次档是过程记录，可清理；长期规则必须进入状态文档。

### 1.1 六段的写入时点

一段写在它那一步里，不提前：段正文记的是那一步做了什么；提前写下的时候，那一步还没有发生，那段文字也就不是那一步的产物。

| 段 | 写入时点 | 判读 |
|---|---|---|
| §1 | 讨论进行中；裁定当场落 | 裁定行与它依据的讨论同在一段，不靠事后回填 |
| §2 | 设计时 | 正文随设计写成；评审发动时它引用的设计正文就在 §2 里 |
| §3 | 每轮评审收尾 | 一轮一个轮次块，轮次号递增 |
| §4 | 用户批准时 | §5 有实施正文 ⇒ §4 已有批准记录 |
| §5 | 实施交付时 | 记录的是已经发生的改动 |
| §6 | 只在收口 | 收口前为空 |

普通模式用同一张表，只是 §2 由主 agent 写、§5 由实施者写（主 agent 直作 ∥ 绑定 coder，§4.16）。

**「空」与「正文」按现成的判空谓词读**：本节说的「空」= `sectionContentState(src, seg)` 回 `empty`——段体除空行、标题行、`**状态行**：` 行、`<§N 模板占位：…>` 行与 `> 不适用` 行之外没有别的行（`batch-skeleton.mjs` 的 `EXCLUDED_LINE_RE`，空行另由 `NONEMPTY_RE` 排除）。故 `create` 写下的 `<§N 模板占位：…>` 不算正文：「收口前为空」说的是没有正文，不是没有字。

**§6 收口前留空，空不算缺段**：链完整性门在收口那一笔才跑（`assertCloseoutChainComplete`，段集 `CHAIN_SEGMENTS`），收口前没有读者读这一段。收口前的空白不是缺陷；把它当缺陷，就会有人先填一段占位进去，而那段文字正是这道门之后要读成「收口过了」的东西。

**提前写进 §6 的正文：评审只指出，收口定去留**：评审看得到的是实况——「这一段在本步之前就有正文」；它不判那段文字是预测还是记录。判真伪要等那一步真的落过：验证读数、台账结算这类处置只在收口那一轮才产生，评审时没有可对的事实。

去留由收口按事实定：本轮跑出的读数、台账处置、用户裁定对得上的留下，对不上的删掉；批起 sha、台账行号这类设计阶段就已确定的事实本身就是记录，核验即可。

这条规则挡的是一个能复现的漏过：设计期往 §6 写一句，`assertCloseoutChainComplete` 照旧返回——它只按 `sectionContentState(src, 6) !== "empty"` 判——收口照常完成、档被冻结，那段没人核验过的话自此就是本批的收口记录。

照走一遍：任取一份 §2 ∥ §3 ∥ §4 ∥ §6 都有正文的已收口批档，跑下面这条命令，它打 `undefined`、不抛——链门放行。

```bash
node --input-type=module -e "import {readFileSync} from 'node:fs'; import {assertCloseoutChainComplete} from './thincoder-core/agent-tools/batch-closeout.mjs'; console.log(String(assertCloseoutChainComplete(readFileSync('<批档路径>', 'utf8'))))"
```

同一份档 `sectionContentState(src, 6)` 读 `content`。故设计期先往 §6 写一句，与收口那一步写下的读数在链门前同形：链门只判这一段空不空，不判那行字是不是那一步的产物（空段的拒文由 `emptySectionSixError` 出：`§6 收口段为空（non-empty gate）`）。

**时点不设机械门**：提前写与写对在字节上无法区分，能给门的只有「非空」，而非空正是 §6 那一段要查的东西。故时点按上表分两步判读：评审指出哪一段在它那一步之前就有正文，不判真伪；收口定那段正文的去留——对得上的留下，对不上的删掉。收口时缺正文的段由链门拒。

**评审席那一侧由四份 advisor 提示词送达**：评审要判就得拿到这条规则，送达面 = `thincoder-core/prompts/` 的 `advisor-design.md` ∥ `advisor-round1.md` ∥ `advisor-round2.md` ∥ `advisor-round3.md`，各自「## Batch-record §3 landing」段的末部——即 §4.5 八面判读表里「评审席自身提示词」那一行。

**可执行形态**：工程设计轨的评审席不写 `§3`（§4.4，轮次块只由结算写），故它把提前写在 §6 的正文记成一条 finding 行——🟡，证据格指向那段正文；结算把结论表搬进 `§3`。评审席自己不 `append`，也不把这报成「§3 not written」。

**本节独占的是判读**：需求档 §② 14 复述「一段写在哪一步」这一条要求，与 §④ `AC-M3-12` 配套判「有没有时点」；提示词页 `thincoder-core/prompts/knowledge/project-records.md` 的六段映射页把同一张表写给装配到那份档的角色。判读规则——哪一段算提前写、§6 的空怎么读、提前写进去的正文怎么处置——只在本节；两处复述与本节不一致，由 §4.5 那条判读点名。

## 2. batchDoc 与 spawn 门

eng-coder 与 eng-designer 必须携带可读 batchDoc。普通模式 coder 可选绑定，绑定后获得自己 §5 的记录通道。

子代理 append/edit/status 不接受任意目标路径，目标来自绑定。depth-0 可显式 path；缺省时只有唯一在途批才可省略。

评审的 batchDoc 通过评审实例键传递，不使用全局“当前批次”状态。设计评审必须有当前账链；代码评审不强制设计凭证。

## 3. 交界面

- 任务、凭证和批次路径通过参数传递。
- 子代理写自己的段，父侧不代写为常态。
- 需要用户决定时上报主 agent。
- 写不进去时明确说哪段未写入。
- 多批并发不得串档。

## 4. batch 工具

### 4.1 动作与段写权

动作 = create、attach、append、edit、status、close、supersede、check、read。

| 身份 | 可写段 |
|---|---|
| 主 agent | 工程：§1/§4/§6；普通：§1/§2/§4/§5/§6 |
| eng-designer | §2 |
| eng-coder | §5 |
| 普通 coder，已绑定 | §5 |
| 工程模式代码轨评审席 | §3 |
| 普通模式评审席 | §3 |

工程模式的设计轨 `§3` 没有席位写者：轮次块只由设计评审结算写（§4.4）。工程模式的代码轨评审与普通模式评审仍写 `§3`——那两条路没有设计结算可代写，而收口的门读的是 `§3` 末轮轮次块自己写下的裁定行。

create/attach/close/supersede 只由 depth-0 主 agent 执行。check 与 read 只读；read 与 append/edit 同一个绑定面，但不是写入——它对每个持有批工具的席位都开着（§4.25）。

append/edit 使用同一身份段域。append 在段尾添加；edit 用 oldText/newText 精确替换自己段内区间，newText 空表示删除。

### 4.2 档绑定

| 调用方 | 绑定来源 |
|---|---|
| eng-designer / eng-coder | spawn batchDoc |
| 普通 coder | 可选 spawn batchDoc |
| advisor（绑定评审：设计轨 ∥ 代码轨 ∥ 普通模式） | 当前评审实例 batchDoc |
| 主 agent | 显式 path 或唯一在途批 |

绑定之外的批次档写入按跨批写门处理。批次自己的合法伴随件按当前规则处理，不借此扩大授权。

### 4.3 工具挂载

工程角色获得相应 batch 变体；绑定评审的**设计轨**在工程模式不获得批档写通道（§4.4），**代码轨**与普通模式仍获得 `§3` 通道。未绑定的普通 coder 不获得 §5 写通道。工具是否存在与动作是否允许都要符合当前角色。

挂载判据住 `advisorToolsFor`（`thincoder-core/advisor/loop.mjs`）：绑定、且不是「工程模式 ∧ 设计轨」时追加该工具。模式与评审轨两项输入缺一即判不出，故不许用默认值顶替。

两层守卫各管一个问题。挂载面判「这个评审实例拿不拿得到 batch 工具」：工程设计轨拿不到，工具不存在，调用到不了写函数。段白名单面（`allowedSegment`）判「拿到工具的调用方能不能碰这一段」：评审实例取 `§3`、eng-designer 取 `§2`、eng-coder 取 `§5`，depth-0 按模式取自己的段域。两处判据同源——同一对输入（模式 × 评审轨），不是两套规则。

工程设计的 `§3` 拒上，起作用的是挂载面；白名单那一支在那一路不可达，但仍要判：批单测直接调 `appendBatchRecord`、传评审 profile 打 `§3` 即走到它，评审实例越段打 `§2` 也由它拒。只守挂载面会留下「工具在、段不拒」的缺口，而代码轨 ∥ 普通模式的分岔正是从这里进来的。

### 4.4 §3 评审记录

工程模式的**设计轨**：`§3` 的轮次块只由设计评审结算写，评审席不写它，批工具的任何席位通道也不写它，`§3` 对那一路的一切工具通道只读，记错由新一轮覆盖，不靠 `edit` 修。**代码轨**与**普通模式**的 `§3` 不由结算写——代码轨没有结算进场，普通模式的结算整段跳过（不读档、不写 `§3`）；绑定评审席位照旧写 `§3`，块形与裁定规则同下；那条路上的伪戳丢弃（`dropStamp`）与两个状态行计划一并保留。

块形三件，按序：

1. 工具戳 `### 轮次 N（评审子代理）`——`N` 取骨架档 `nextRoundNumber`，不另立第二套计数。
2. 结算头一行：`**结算**：<已签发|未签发>（<原因>）· <日期>`。
3. 本轮结论三件，按序：结论表行 → 裁定行 → 计数行。评审的推理正文不进块——它留在评审报告里。

**结论表行**：取评审体里**最后一块**连续表行（行首允许前导空白、首字符 `|`，块内每行同形不中断）；该块首行切格、逐格按归一口径处理后须逐字等于 `#` ∥ `severity` ∥ `status` ∥ `evidence` 四格，第二行是分隔行（每格只含 `-`、`:` 与空白）。整块原样进块，一字不改、列不增删。取不到这样的表 ⇒ 块内写恒定标记 `本轮无结论表`，不回退整段落原文。

围栏代码块与四空格缩进块里的行不参与认表：报告里复述块形、举出表头样例都不构成结论表。同一立场见 `ADVISOR-GUARDS.md` §1.1——匹配块首行，避免把表格、引用或围栏里的相同文字当成失败尾。

**表头归一只做三件**（去两侧空白、去两侧反引号、小写化）：归一后逐字等于 `#` ∥ `severity` ∥ `status` ∥ `evidence` 四个词才认表。规范字面形 = `| # | Severity | Status | Evidence |`。为什么归一：评审实写的表头是大写 `Severity`，也可能裹反引号；逐字小写比对会把它们全判成「无结论表」，fail-closed 从兜底变成常态。三条归一都是格式噪声，不改语义——无关表仍要凑齐四个词才命中，闸不松。

报告侧契约把结论表钉在报告末尾：报告最后一块表就是它，表头逐字 `| # | Severity | Status | Evidence |`，一条 finding 一行；`Severity` 是 🔴 ∥ 🟡 ∥ 🔵，`Status` 首轮记 `New`、复核前轮时记 `Fixed` ∥ `Accepted` ∥ `Unfixed`，`Evidence` 放指针——节号、符号名或该行原文，行号不是指针。

承载面 = `thincoder-core/prompts/` 的 `advisor-design.md` ∥ `advisor-round1.md` ∥ `advisor-round2.md` ∥ `advisor-round3.md`，各带一段，首句逐字 `**Your report ends with the conclusion table**`；缺这一段，报告末尾就没有这张表，认表落到 `本轮无结论表`。

各轨自己的明细表（findings 表的 `Category` ∥ `Issue` ∥ `Suggestion`，复核表的 `Orig#` ∥ `Notes` 那类列）保持原形，不进块；进块的只有报告末尾那张四列结论表。

生产端与认表判据是同一条列形的两端：块内 `本轮无结论表` 记的是那一轮报告里没有这张表——承载面缺这一段，或报告没按契约写，落块都是这一句，不另设判据区分。

为什么按四列认表：只按首格认表挡不住报告结尾另起的无关表（核对记录那类）——块里看着有表、内容却是别人的记录，比空着更坏。为什么取最后一块：契约把结论表放在 findings 之后、裁定行之前。

**投递面只带最后一轮主输出。** 评审的推理正文留在评审报告里，digest 投递给模型的那一份同理：只带末轮结论表、裁定行与计数行（块形三件），不重述本轮的推理过程。

**那一形从哪来**：最终消息 = `entry.report` = digest body 原文（`subagent-async.mjs` 的 `const body = entry.error ?? entry.report ?? "(no report)"`）。

顾问按输出面合同把最终消息写成结论形，四份 advisor 提示词各带一段：`advisor-design.md` 的 `## Output Format`，以及 `advisor-round1.md` ∥ `advisor-round2.md` ∥ `advisor-round3.md` 的 `## Verdict Line`。入口不另裁，三处读点一处不动。

消费面因此不必各裁；`subagent-async.mjs` 的 digest body、`digest-account.mjs` 的未签收快照、settle 的读点，读到的是同一形。裁的是投递那一份，评审报告全文不动。

**待定（open）**：表行格内引到的日志路径与工具回显不剥，剥会动 findings 表。要另定一条剥法再动。

**裁定行**：由结算按本轮处置写出，不从评审体里挑——`pass` ⇒ `VERDICT: pass`（命中 `VERDICT_PASS_LINE`）；`changes-required` ⇒ `VERDICT: changes-required`（命中 `VERDICT_CHANGES_LINE`）；`no-pass-line` ⇒ `本轮无裁定行（评审未给出 VERDICT 行）`；`no-valid-echo` ⇒ `本轮未回显有效 token（评审回执不完整）`。

为什么由结算写：块内裁定、结算头与凭证结局必须三处同源；从评审体里挑会造出「块说 pass、结算头说未签发」的第三态。后两处置的说明行不命中任何一个裁定锚——未签发的轮次不许在 `§5` 门那一面读成一个裁定。

**计数行**：由结算按取到的表体算。表体 = 表头行与分隔行之后的行，这两行不计。逐行一次：先取 `severity` 那一格，格内命中的标记即该行档位；该格为空才落到行内最先命中的标记；三者皆无记「未标」。形 = `计数：🔴 <a> · 🟡 <b> · 🔵 <c> · 未标 <d>`，表取不到 ⇒ `计数：不可得出`。

为什么先取 `severity` 一格：那一格就是档位列；证据格里引用的档位标记（引判据、复述上一轮那类）不该改这一行的计数。格子空着是表没写全，那时才退回扫行。

为什么不取评审自己写的计数：那是一句自由文本，解析自由文本会漂——换一种说法、换一个位置，取法就得跟着改；表行是结构，按格取标记是确定性取行。

**整块全取**：结论表有几行进几行——一条 finding 一行，行数由评审自己的结论决定，取行不截断、不设行数常量。

为什么：截断要连带一条省略行与它自己的省略计数，等于在结论之外再造一层要维护的形态；撑大块的是推理正文，那一层已经挡掉。

结算头的原因两个族：处置四词与宿主不完整族的 kind 词。评审完整时取处置词——`pass` = 签发支；`changes-required` 与 `no-pass-line` = 裁定闸 `verdictGateFailure` 的对外拒因；`no-valid-echo` 见下段。评审不完整时取该 kind 词：那一轮的正文可能缺半，处置词读不出可信的结论。

`no-valid-echo` 由 `settleDesignReview` 的回显失败支派生：那支只返回消息常量 `NO_VALID_ECHO_MARK`「未回显有效 token——未签发」，没有自己的词，故与两个拒因词并列单列一个。

结算头说的是引擎怎样处置本轮，不是评审的裁定。读法：裁定看 `VERDICT:` 锚所在的那一行，`VERDICT: pass` ∥ `VERDICT: changes-required` 才是裁定；结算头那一行只说引擎处置。

缩进保留，两条理由：整块成为缩进代码块，文档检查的段长判据排除代码块；裁定锚允许前导空白，缩进后照旧命中，故状态行计划与 `§5` 门读的是同一份正文，零新解析。段标题锚 `^## §N` 与轮次块锚 `ROUND_HEADING_RE` 只认行首——块内三类行（表行、裁定行、计数行）都不以 `## §` 或 `### 轮次` 起头，两枚锚不会命中块内内容。

判的是当前状态的评审都落一块：`pass` ∥ `changes-required` ∥ 无裁定行 ∥ 未回显 ∥ 宿主不完整族。判据不看凭证结果——记录的是本轮说了什么，凭证结局写在结算头。被审档在结算前变了（封印算不出）或评审陈旧时不落块。

宿主不完整族（`context_limit` ∥ `turn_cap` ∥ `timeout` ∥ `empty` ∥ `interrupted` ∥ `review_failed`，判定见 `ADVISOR-GUARDS.md` §1.1）的块：结算头原因写该 kind 词，裁定行写恒定说明 `本轮评审不完整（<kind>），不产生裁定`，不命中任何裁定锚；结论表行与计数行按同一取法处理已产出的正文，正文没产出即 `本轮无结论表` 与 `计数：不可得出`；状态行不动。

状态行由结算按处置写：`pass` 走 `statusPassPlan`，`changes-required` 走 `statusResetPlan`，其余处置不动它。块文成形 = `designReviewBlock`（`thincoder-core/agent-tools/design-review-record.mjs`，纯函数、零 fs），写仍走结算的单通道。

代码轨评审的记录落点就是同一本批档的 `§3`：它没有结算可代写，故由绑定评审自己 `append` 块，裁定行闸 `R-G3` 照旧判它、置位仍由 `statusPassPlan` 那一笔。收口与 `§5` 写入门读的是末轮轮次块自己写下的裁定行——块没落就不可能有 pass，正常批因此不放行（§4.18）。段头区状态行不参与判定：它是结算那一笔的记录，不是凭据。

### 4.5 提示词与工具描述

提示词说明各角色的写入手段、拒收、失败上报和当前记录形状。工具描述是参数与动作的即时使用契约。报告侧结论表契约的承载面 = 四份 advisor 提示词（§4.4）。

六段的写入时点也进提示词：`thincoder-core/prompts/knowledge/project-records.md` 的六段映射页一并给出每段时点，声明句写成「each segment, its author and its moment」。同一节的收尾句只把 gates 与 lifecycle 排除在外（`gates and the lifecycle are not restated here`），不排除 structure rules——时点段本身就是结构规则，连它一起排除，新段落与声明句就相抵。

提示词面不靠引用设计档取得规则含义——读者手里未必翻得到设计档——故时点在那份档里自述；两处说法同义，判读规则的单源在 §1.1，写法不一致即评审该点名的事。

另一处复述在需求档 `docs/core/requirements/ENGINEERING-MODE-V2-SPEC-BATCH-SEGMENT.md` 的 §② 14 与 §④ `AC-M3-12`。那份档写的是要求，不是提示词面，故不在八面表里；它复述的与提示词页是同一条要求。

两处复述与本档 §1.1 的判读不一致时，判读以 §1.1 为准，差异由评审点名——需求档那一处同样适用，评审的判据面是 §1.1。

四份 advisor 提示词的「## Batch-record §3 landing」段末部同时要写上评审席这一侧的时点判读职责：把提前写在 §6 的正文记成一条 finding 行，证据格指向那段正文。`§3` 那一笔按轨分两支写清，口径与同一节八面判读表「评审席自身提示词」那一行相同：有工具的轨（代码轨 · 普通模式）照写 `§3`，落档失败要报；工程设计轨没有该工具，块由结算写，段内明写一路沉默、不报「§3 not written」。

时点与结论表在两条轨上都照常往报告里写——「一路沉默」只针对 `§3` 落档，不针对这条 finding。这一面的读者与判读就在那一行，两句在同一个段末部里，不另立一面。

`advisor-design.md` 的身份段另有一条范围句——「§4 / §5 / §6 stay outside that cap」，「their state — empty included — is no finding」。它与落档段这条职责句在同一份档里一前一后，范围不写清，读者会拿前一句否掉后一句。

其余三份 advisor 档的边界句只写评审对象 = 对象声明加评审范围内的档（`your review target = the review-object declaration`），没有这条「§4 / §5 / §6 不判」——这条范围段只在 `advisor-design.md`。

两者判的不是一件事：身份段限的是评审拿设计档去判什么——§4/§5/§6 的正文在评审那一轮还没写，按内容判它们，等于让设计为尚未发生的事负责；它不排除「某一时点某一段已经有正文」这类实况观察，那是记录现在的形状，不是那些段的结论对不对。一句分界：身份段管判什么，落档段管报什么。
两句落成后的读法就是这个分界：落档段报「§6 在本步之前已有正文」，身份段那句不把它判成越界。

写到 `§3` 写者的句子按模式 × 评审轨判读：工程设计轨的写者只有结算，评审席既拿不到批档写通道（§4.3），也没有可写的块（§4.4）。于是一句给评审席一个 `§3` 写口的句子，只在代码轨与普通模式下成立；写成无条件形，读者照它去 `append`，落不成还要报一句「§3 not written」——把一件本来正确的事报成失败。

每一面的处置由「谁读得到这份档」推，不由「这句话真不真」推：同一句无条件的话，读它的人手里有没有那件工具，处置就不同。三份描述档的装配面：

| 描述档 | 装配面（`thincoder-core/agent-tools/batch.mjs`） | 读者 |
|---|---|---|
| `tool-docs/batch.md`，内联 `knowledge/tool-batch` | `PROFILE_DOCS` 没有这个身份 ⇒ 走全量面（`batchTool` 的 `profileKey` 为空那一支） | depth-0 主 agent；两种模式、两条轨都在读它 |
| `tool-docs/batch-review.md`，内联 `knowledge/tool-batch-review` | 评审实例（`review = true` ⇒ profile `review`） | 只发给已经拿到批工具的评审实例 |
| `tool-docs/batch-eng-designer.md` ∥ `tool-docs/batch-eng-coder.md` | 按角色取 profile | 两个工程席位；两者都没有 `§3` 写面 |

八面逐面判读：

| 面 | 载体（档 + 拥有该句的条目 ∥ 段名） | 判读 |
|---|---|---|
| 主 agent 的派单 | `thincoder-core/prompts/persona-engineering.md`「## Review convergence」条目的 reviewer 派单句 | 两支写清：代码轨评审自己 `append` `§3`；设计轨的块由结算写，评审席没有该工具 |
| 批工具写面表 | `thincoder-core/prompts/knowledge/tool-batch.md`「Who may write what」那一组里 `design review (review binding)` 的行 | 代码轨与普通模式成立；设计轨没有这一行对应的席位 |
| 批工具 `§3` 规则 | 同档「§3 has its own rules」块的两句：结论表句 · 轮次戳句 | 两句同判：限定到代码轨与普通模式。设计轨的块成形于结算，评审席没有 `append`；轮次戳在那一路仍由工具盖（§4.7「工具生成轮次」），只是盖在结算写的块上 |
| 评审席侧工具说明 | `thincoder-core/prompts/knowledge/tool-batch-review.md` 全档 | 不带模式限定：这句话随评审实例的工具一起发出，读到它的席位手里都有那件工具；设计轨既收不到这份描述，也没有能写的段（§4.3），限定句在那一路没有可执行的读者 |
| 评审席自身提示词 | `thincoder-core/prompts/advisor-design.md` ∥ `advisor-round1.md` ∥ `advisor-round2.md` ∥ `advisor-round3.md`「## Batch-record §3 landing」段末部 | 按轨分两支写清：有工具的轨（代码轨 · 普通模式）照写，落档失败要报；工程设计轨没有该工具，块由结算写，段内明写一路沉默、不报「§3 not written」 |
| 普通模式收口 | `thincoder-core/prompts/knowledge/normal-work-management.md` 的 `**The author seats**` 句，逐字「`§3` = independent review」 | 与 §4.4 普通模式那一支读成同一件事：句子的席位表把 `§1` / `§2` / `§4` / `§5` / `§6` 留在普通模式主 agent 手里，把 `§3` 留给独立评审；§4.4 说普通模式的结算整段跳过，`§3` 由绑定的评审席位写 |
| 运行期 Approval Signal | `thincoder-core/advisor/messages.mjs` 的 `buildDesignApprovalBlock`；注入点 = `buildAdvisorUserMessage` 两处出口与 `advisor/run.mjs` 的 `buildPinnedBrief` | 按轨分两支：有工具的轨（代码轨 · 普通模式）照写「把 VERDICT 行 append 进 §3」，落档失败要报；工程设计轨块由结算按报告里的 VERDICT 行写，评审席没有该工具，句内只叫它把 VERDICT 行写进报告 |
| 子代理自身提示词 | `thincoder-core/prompts/persona-eng-designer.md`「## What you receive, and when you bounce」首句 ∥ `thincoder-core/prompts/persona-eng-coder.md` 首条 | 两句写同一条：批档住在过程档根下，`grep` ∥ `glob` ∥ `ls` ∥ `tree` 默认排除、取回要 `includeProcessDocs: true`；`doc_search` 不入索引；`read` 无此限；空结果不是档不存在，按 `batchDoc` 路径直读。`subagent-base.md` 不写：它为三类子代理共用，explore ∥ plan 没有批档也能执行，规则写在那里就同时把批工具说给了它们 |

为什么写面表与 `§3` 规则要加限定、评审席侧说明不加：前两面住在 `tool-batch.md`，那是全量面的描述——读它的是派单的主 agent，两条轨都读，句子里不带轨，读到的就是「评审席总能有 `§3` 写面」；后一份住在 `tool-batch-review.md`，随评审实例的工具一起发出，读到它的席位手里都有那件工具，在这样一份描述里写「本轨不适用」与手里的工具相矛盾——而设计轨那一路既收不到它，也没有可写的段。

为什么运行期 Approval Signal 这一面必须分两支：它随**每一次**设计评审发出，读者手里有没有 `batch` 工具由绑定与模式 × 评审轨共同决定（§4.3），所以同一句无条件的写口对工程设计轨的读者是空指令——照它去 `append`，落不成还要报一句「§3 not written」，把一件本来正确的事报成失败。上面几面靠「谁读得到这份档」分成不限定与限定两类，这一面判不了读者，只能把两支都写进句子本身。

挂载面判「拿不拿得到」（§4.3），说明面判「拿到之后怎么用」，两件事分开写。

为什么 `§3` 规则块里的两句同口径改：它们坐在一份档的同一个块里，说的是同一件事——评审席会 `append` `§3`。只限定前一句，读者读到的是「上一句被限定了、这一句没有」，比两句都没改更难判；同一份档、同一机制的句子按同一口径收窄。

为什么 `persona-engineering.md` 一面写「code track only」而工具描述写「code track and normal mode」：那份档只在工程模式装配（`thincoder-core/prompt-overlays.mjs` 的 `SCENARIO_SLOT_FILES` 把 `persona-engineering.md` 列在 `engineering` 行，`normal` 行读的是 `persona-normal.md`），普通模式读不到它，故两句在各自读者面前说的是同一件事——限定只切设计轨，没有删掉普通模式。

为什么四份 advisor 提示词的落档段要写「无工具则不写不报」：这四份档是评审席动手前读的最后一段，而它的读者分两轨——同一段文字进到工程设计轨的评审进程里，那里的工具集根本没有批工具（§4.3）。职责句不带这一支，评审席照它去落档，落不成还要报一句「§3 not written」，把一件本来正确的事报成失败。

上表前三面的限定句还须保住原文里仍然成立的规则：代码轨与普通模式上，结论表四列、`VERDICT` 行、计数、「证据格放指针、推理正文不进块」与「轮次戳由工具盖、不自写标题」照旧成立。限定只收窄适用范围，不删这些句子。

**批次循环的单源落面（提示词面）。**

- 落点：`thincoder-core/prompts/persona-engineering.md` 的一节。
- 节标题：`## Batch cycle (one authority section: the loop, its gates, its authors)`。
- 其余八处留勾要，形为两格：逐字规则名 + 消费面。不留「指回主节」型指针句。

该节按七条规则的闭枚举承载正文：

- `Batch cycle — the loop`
- `Batch cycle — six lifecycle rules`
- `Batch cycle — segments, authors and moments`
- `Batch cycle — review convergence and the §3 landing`
- `Batch cycle — closeout gate and record freeze`
- `Batch cycle — ledger settlement and the coverage account`
- `Batch cycle — landing check and §5`

**读面。** 场景到槽位的路径串只有一个来源，见下面两条。

- 设计面：`docs/core/design/PROMPT-SYSTEM.md` §5.2「场景→槽位矩阵」，逐字「槽位文件路径串以 `SCENARIO_SLOT_FILES`（`thincoder-core/prompt-overlays.mjs`）为唯一来源，本表是它的规则面。」
- 需求面：`docs/core/requirements/PROMPT-SYSTEM.md` §3.1 F-NM1 逐字「场景与槽位文件的映射以 `SCENARIO_SLOT_FILES` 一张表为唯一权威（同档）」。
- 本块不重列路径串，只判一件事：批次循环的七条规则，在每个场景的装配面上读不读得到（一处登记题 + 各席正文）。

| 场景 | 批次循环的正文家 | 一处登记的读法 |
|---|---|---|
| `engineering` | `persona-engineering.md` 的 `## Batch cycle (...)` 改名节（六条正文在其内）+ 各席正文 | 主节在槽位，可读；登记题 `batch-cycle-register` 也送到 |
| `eng-designer` | `persona-eng-designer.md` 的 `## What you receive, and when you bounce` 首条 + 段时点两表（`common.md` 展开）；主节不在其槽位 | 登记题经 `common.md` 展开；正文读自己席文件 |
| `eng-coder` | `persona-eng-coder.md` 的 `## Batch-record discipline` + 段时点两表（`common.md` 展开）；主节不在其槽位 | 登记题经 `common.md` 展开；正文读自己席文件 |
| `normal` | `discipline-normal.md` 的 `## Batch progress and session ledger` 块 + `knowledge/project-records.md` 两表（`common.md` 展开）；主节不在其槽位 | 登记题经 `common.md` 展开；正文读 `discipline-normal.md` 块 |
| `tiny`（mode，不是场景行） | 取所在场景的行 | `SCENARIO_SLOT_FILES` 没有 `tiny` 键；两个展开槽把独占一行的锚行原样交回 |

装配面的三条，逐字取自 `thincoder-core/prompt-overlays.mjs`：

- `const expanded = file === "common.md" || file === "discipline-normal.md"`
- `? expandKnowledgeTopics(content, { tiny: mode === "tiny" })`
- `: content`

`common.md` 与 `discipline-normal.md` 是仅有的两个展开槽；`persona-*.md` 不在展开面，故 knowledge 题住在任何 `persona-*.md` 里都不展开。极简档下 `expandKnowledgeTopics` 的回调按 `if (tiny || lazy) { kept.add(line.trim()); return line }` 把锚行整行放回，否则逐字 `return body + terminator`。

**读面的落法：正文落席，登记落 common 面。** 批次循环七条规则，同一条正文只在一个席文件里出现一次。落法三条：

1. `thincoder-core/prompts/knowledge/batch-cycle-register.md` 新建：七条逐字规则名 + 消费面，两列，一行一规则。这是批次循环的「一处登记」，每场景经 `common.md` 的 `{{knowledge:batch-cycle-register}}` 展开送入。
2. `persona-engineering.md` 的 `## Batch-record lifecycle (six rules)` 改名 `## Batch cycle (one authority section: the loop, its gates, its authors)`，节内首行引出登记题；六条正文不搬不删。
3. 各席正文住自己的席文件：段时点两表在 `knowledge/project-records.md`；batchDoc 必带条在 `persona-eng-designer.md`；§5 落笔与 `**落地核对：无**` 在 `persona-eng-coder.md`；六条生命周期、评审收敛、收口、台账结账在 `persona-engineering.md`。

**为什么正文落席、登记落 common 面。** 段作者面是每个写席的行动依据：eng-designer 写 §2，eng-coder 写 §5，normal-mode 的主 agent 写 §1/§2/`§6` 段。eng-designer 与 eng-coder 装配不到主节文件，`normal` 行取 `persona-normal.md`；三席读的是自己席下的正文。登记题只列七条规则名和消费面，不重述任何一条正文。A 行的「七条规则名齐」判据不依赖主节正文可读，它判登记题逐字。

**被否：七条正文全落 `{{knowledge:batch-cycle}}` 知识题展开面。** 代价是知识题变成全量面：explore / coder / plan / tester / consult 非批次读者也整本背批次循环正文，而批次循环的正文消费者只有工程席位与普通模式主 agent。`persona-engineering.md` 其余五节随该知识题拆。不在本批名单。

**被否：正文迁 `persona-engineering.md` 主节（九档处置表第 1/2/9 行的旧处置格）。** 代价是 eng-designer 与 eng-coder 装配不到该档，正文只剩 `engineering` 一场景可读，勾要行成为指不到正文的指针。本批择正文留席：主节只登记逐字规则名 + 消费面。

**两张表谁为准。**

作者面与权柄面各一份，主语不同，不是同一张表的两处抄写。

- 作者面 = `thincoder-core/prompts/knowledge/project-records.md` 的 `Assign one author to each segment:` 与 `Write Each segment only during its own step:` 两表。它答「谁写哪一段、在哪个时点写」。正文留该档，每场景经 `common.md` 的 `{{knowledge:project-records}}` 展开送入；主节 `Batch cycle — segments, authors and moments` 只登记规则名与消费面。
- 权柄面 = `thincoder-core/prompts/knowledge/tool-batch.md` 的 `Who may write what — identity decides, and a write outside your own section is refused:` 块。它答「工具拒谁」：按模式列出 append 与 status 的段域。
- 两处写法不一致时：作者事实以 project-records 两表为准，工具写面以 tool-batch 块为准；同一事实不两存，差异登一条 finding 给 eng-designer，读者不就地裁。
- 普通模式那一句（`normal-work-management.md` 的 `The author seats: normal mode has no designer role`）与两表同义：普通模式主 agent 持 eng-designer 与实施者两个席位，不构成本规则的第二处正文。

**P1 的落面。** P1 = 每一会话轮结束都报「本批进展」与「会话总账」两表，含自动消化轮。两处落点：

- `thincoder-core/prompts/discipline-engineering.md` 的 `## Batch progress and session ledger — this batch, this session` 块：首句逐字「The final reply to a finished user instruction carries two tables」。块内旧末句「That final reply is the only trigger for the two tables together: intermediate turns report no account, and a batch closeout turn adds no second copy of it.」整句被替换，换上的末句逐字「Intermediate turns still report the two tables: a digest-only turn (a subagent report arriving with no user message in it) closes with both tables, and a batch closeout turn adds its closeout evidence rather than dropping them.」
- `thincoder-core/prompts/discipline-normal.md` 的同一标题块：同一首句，同一新末句。

装配面读：`SCENARIO_SLOT_FILES` 的 `engineering` / `eng-coder` / `eng-designer` 行装配 `discipline-engineering.md`；`normal` / `explore` / `coder` / `plan` / `tester` 行装配 `discipline-normal.md`。

两处双读：① 每处块内首句与新末句都逐字在场；② 块内既无「only trigger」型句，也无「intermediate turns report no account」型否认句。两读都成立，P1 才算落成。

**零文档引用。**

- 提示词正文不出现具体文档路径，也不出现「见某档」「详见某档」型指针句。
- 允许出现的只有批档协议段号 `§1`–`§6`，与引文格式行里的 `docs/<area>/<name>.md` 占位。

**为什么零引用。**

一条规则的意思住在提示词自己的句子里，读者才能照着做。

指到设计档的句子，在模型手里的那份提示词上无处可去，只留一句「去别处看」，而那处不在。

成本另一面：八处各写正文的现状，让每一批先付一次八处核对。

**本档面的同步。**

- 上表「主 agent 的派单」一行的判读，其消费面是主节规则 `Batch cycle — review convergence and the §3 landing`：`§3` 的写者按轨分两支，代码轨的绑定评审自己 `append`，工程设计轨的块由结算写。该行判读句逐字不变。
- 上表「批工具写面表」的写者行，段作者事实以主节规则 `Batch cycle — segments, authors and moments` 的正文面为准；正文即 `project-records` 的两表，见上块。

落成后的读法是：八处勾要行逐条写这两条规则名，不留一条指不到正文的名字。

**证据纪律的分界。**

- 证据引文（`依据 <repo path>「逐字」`）留在产物面：§1 裁定行、§3 评审结论行、§5 实施记录。
- 不抄进主节正文，也不许把引文格式补进主节句尾。


### 4.6 文档与结构检查

append/edit 在写盘前执行当前文档检查。close/status→已收口检查本批变更区。

REFUSED 或无法形成有效通过结果时不得写成成功。检查范围按 DOC-CHECK，不另造规则。

### 4.7 不变量

- 段写权不削弱。
- 凭证不落档。
- 工具生成轮次。
- 工程模式设计轨的 `§3` 写者只有结算；代码轨与普通模式的写者是绑定评审席位。
- 状态行只有一个可读值（主动 status 与被动同笔写同一词表、同一段头区）。
- 失败明示。
- 并发批次隔离。
- 改动面按批判：绑定了批档的写记下它服务的批，收口只判本批的档（§4.18.1）。
- 普通模式不获得工程机械门。

### 4.8 验证面

验证段域、绑定、骨架、路径、凭证剥除、轮次、裁定、结算自写轮次块、块内结论表与计数、结算头、状态行、§1 授权行、冻结、重开、改动面的取材（归属 ∥ 认领，§4.18.1）、收口、补关、取代、check 与 read（段索引 ∥ 窗口 ∥ 缺 `offset` 的拒面 ∥ 已收口档可读）。

### 4.9 状态读取与冻结

段头区内恰一条 `**状态行**：` 才可读。零条或多条均为不可判，不能取首条猜测。

已收口档冻结。状态不可判时写门 fail-closed；修复由主 agent 按当前文档写面执行。

### 4.10 骨架

create 一次写入六段标题、档头、台账与前情行、状态行、§1 的 `未授权` 授权行（§4.24）和合法占位。死占位必须在正常写入前被真实值替换。

`§2` 的骨架占位以「目的与代价链」开头，排在「本批条目」占位之前：工程模式的子席只从 `§2` 取任务书，目的块缺失时清单外的取舍无从判断；三问定义与口号判定住 `discipline-engineering.md`。

`§1` 的状态行骨架写纯「进行中」，不带括注——骨架不产一个没有机制会清的假占位；`§1` 的括注仍由主 agent 人工写。`§2`/`§5` 的状态占位句留着，由 §4.12 的被动写覆盖。

档头台账行支持单行多编号。占位只用于骨架，不能长期充当真实编号。

### 4.11 create

create 需要 path、topic、source，可带 ledger、board、prev、date 或预定指针认领。

它通过批次—台账事务创建或接手工作项，写骨架，再把真实行号与 task_book 绑定。目标已存在时拒绝，不覆盖。

### 4.12 状态行：主动 status 与被动同笔写

`status` 只修改目标段受保护状态行。value 必须属于该段 STATUS_WORDS，note 只作为当前允许的附注。

写入面另有一条被动路：`append`/`edit` 往 `§2` 或 `§5` 写入非空正文，同一笔把该段状态行置成它的完成词——`§2` ⇒ `设计完成`，`§5` ⇒ `实施完成`。词表零扩（两态本就在 `STATUS_WORDS` 里），已是完成词则零写，写被拒则状态行不动。

「非空正文」用现成判空判据：排除空行、标题行、状态行、模板占位与「不适用」行之后仍有正文行（`batch-skeleton.mjs` 的导出面 `sectionContentState`，其排除类即 `EXCLUDED_LINE_RE`）。被动写不按模式分岔——两种模式下 `§2`/`§5` 都是同一台写面。

为什么被动而不靠纪律：段状态行是「这一段写到什么程度」在盘上的那一个可读值，而「段属主记得回头调 `status`」是纪律，纪律在最忙的那一轮最先漏。它不是下游门的凭据面：`§5` 写入门与收口门判的是 `§3` 末轮轮次块的裁定行，核销门判的是工作证据与锚批。`§3` 早就是这样被动写的（`statusPassPlan` 的 `Number(seg) !== 3` 守卫），`§2`/`§5` 挂同一条路。

append/edit 不得引入状态行——被动写是工具自己那一笔，不是正文里的行。edit 可删除非受保护的冗余形态行，但不得让段头区状态行数量增加。

### 4.13 close

close 需要 path、completed、closeEvidence。它先检查链完整性、文档、凭证和工作项，再写已收口并结算。本批提交 diff 读不出（`ok: false`）即拒收口，不静默少一腿（§4.18.1）。

close 不代写 §6。正常收口、补关和取代有不同前置，不能互相冒充。

### 4.14 路径归属

路径使用 PATH-RESOLUTION 与 batch-paths。读面要求可读，create 要求落在声明基底内并防止二次拼接。

工作区不向下猜项目。显式目标按目标所属项目处理。

### 4.15 引用

批次指针使用可解析文档路径与节名。引用长期规则时指向状态文档，不让状态文档引用批次作为规范来源。

### 4.16 普通模式

普通模式主 agent 折叠设计与实施管理席；绑定 coder 可写 §5。没有工程 designToken、强制 spawn batchDoc 或父侧写门。

评审工具的参数与账链契约仍按评审机制执行。

### 4.17 重开

status 将已收口 §1 改为进行中时必须带 note。工具追加重开记录，并回收允许回收的待核销行。

已核销和已废弃不因此复活。再次收口重新通过完整门。

### 4.18 收口分流

- 正常批：链完整（段集 = `CHAIN_SEGMENTS`，§2 / §4 / §6 各段须有正文）、`§3` 末轮轮次块携 pass 裁定（`lastRoundBlock` + `verdictGapOf`，不读段头区状态行）、用户批准、验证与完成证据齐全，且改动面读得出（本批提交 diff 读不出 ⇒ 拒收口，§4.18.1）。
- 补关：行集全归档且唯一读数为 open-but-settled；不补造历史段。
- supersede：对象已消失或永不实施，并有真实 successor；结算已完成行，退回其他在途行。

### 4.18.1 本批改动面的取材

档位臂要判的是「**本批**改动面里在盘的码档，越过收口线的那一档 §2 有没有它的方案行」。取材面若混进邻批的档，§2 那张表就从「本批的改动面」变成「窗口里所有批的改动面」，记录会说一件不真的事；两批同工作树并行时，任一方收口都会要求另一方补镜像行。

取材按批判，两腿，判据一在前：

- **判据一 = 写时归属**。记账那一刻「这笔写服务哪一批」在**绑定了批档的 agent 上**是已知的，所以每笔记账除路径之外同时写下它服务的批档——记账面 = `thincoder-core/agent/record-results.mjs` 与 `thincoder-core/agent/turn-loop.mjs` 里那两处 `agent._touchedFiles.push(abs)`，两处都按 `agent` 记、不看深度。
- **绑定只在子代理上有**。`agent._batchDoc` 的唯一赋值点是 spawn：`thincoder-core/agent-tools/subagent-spawn.mjs`「if (batchBound) child._batchDoc = batchDocAbs」；depth-0 主 agent 挂载时为 `null`（`thincoder-core/agent-tools/batch.mjs`「depth-0 主 agent 挂载时 = null——目标走 D-BR21 可选 path / 在飞扫描」）。未绑定的那一笔记路径、不入归属表（`recordAttribution` 对空绑定返回 `false`，不替它猜一个批），收口按本批判（见本文末段边界）。
- **归属表**。载体 = `thincoder-core/agent/batch-attribution.mjs`（纯函数、零 fs、零 import），挂 `agent._batchAttribution`，键 = 批档绝对路径、值 = 该批的绝对路径集。三个导出面：`recordAttribution(agent, paths, batchDoc)` 记账 · `attributedTo(agent, batchDoc)` 取某批的路径集（收口取「归属含本档」的那些）· `mergeAttribution(parent, child)` 并集合入（子代理的归属表随 `mergeChildMutations` 并回父侧，不靠路径再猜）。
- **判据二 = 提交 diff，按认领收窄**。`提交 diff` 是事后从 git 取的，天然没有批次标记；它的作用是兜住不经记账工具写的档（`bash` ∥ `execute` 落盘的档、脚本生成的档）。收窄方式 = 减去**别的批已认领**的档。两源对批档状态的要求不同（见下条）：观测源不看那一批收没收口，计划源按批档状态定区间上界。
- **认领要有观测支撑**。认领两源，性质不同。本会话归属表里别的批档是**观测**：它记的是「那一批写了这一档」这件已发生的事，那一批收口之后这个事实不变，故这一源**不看批档状态**——同会话并行的两批，后收口的一方正是靠它减掉先收口那一方的档。盘上另一份批档的 §2 机读清单只是**计划面**：它声明打算改哪些档，不证明真改了。单凭计划认领，一条永不兑现的计划就能把一档从每一批的判据里摘出去，那正好是静默放过。故清单这一源另加三条：该档确在**那份批档自己的**区间之内、那份批档与本次收口**同项目根**（路径按仓根相对归一后再比，win32 再折大小写）——跨项目同名的相对路径不认领、那份批档**状态可读**（`unknown` 与写锁同口按冻结处置，不给认领权）。
- **区间上界随批档状态定**。收口不改变归属事实：那一批写过的档仍是它写过的，所以**已收口的批同样靠计划面认领**，缺的只是上界。未收口 ⇒ 上界 = 现在的 HEAD（`committedDocs`，答「目前改到哪」）；已收口 ⇒ 上界 = **该批档最后一次被改动的提交**（`lastCommitOf` 取 `git log -1 --format=%H -- <批档>`，正常路径上就是收口提交），清单走 `committedDocsUpto(root, 批起 sha, 该提交)`。理由：收口批的区间若也取 HEAD 就永远往后长，「该档在它的区间之内」对它几乎恒真 ⇒ 计划面变成所有权，正是上一条要防的静默放过；钉死上界之后，认领面退回「那一批确实改过的档」。
- **上界取不到就不认领**。批档从未提交（`git log` 无输出）、不是 git 目录、那个提交读不到 ⇒ 按「认领不成立」处置：该档仍被判，fail-closed。
- **两源是并集，不是两票**。任一方认领即算认领（`changedSurface` 把两源并进同一个 `claimed` 集），故两源不必给出同一答案，也不会互相推翻——并集只往「少判」一个方向收窄，而判的方向仍由判据一（写时归属）压住。
- **提交 diff 读不出 ⇒ 拒收口，不静默少一腿**。`committedDocs` ∥ `committedDocsUpto` 的失败面是 `ok: false` + 空集（`thincoder-core/agent-tools/batch-regions.mjs`「跑不出（非仓 ∥ sha 不可解析）⇒ `ok: false` + 空集」）。空集若被当成「本批没有提交改动」，不经记账工具写的档就一档都判不到，而收口照样冻记录 ⇒ 业务失败变成了成功。故 `changedSurface` 取到 `ok: false` 即抛拒文（点名根、批起 sha、git 的下一步），收口不进行。批起 sha 取不到（`baseShaOf` = `null`）仍走既有处置：diff 腿不启动、判据 = 归属 + 认领——那是「没有基线可解」，与「有基线却读不出」不是同一件事。
- **邻居腿的失败面不拒收口**。`neighborListClaims` 按邻批各算的那几笔读不出——`baseShaOf` 回 `null`（那份批档没有「批起 sha」行）、`committedDocs` ∥ `committedDocsUpto` 回 `ok: false`、`lastCommitOf` 回 `null`——一律按「认领不成立」处置：`continue`，那一档照本批判，本批收口照跑。上一条的 `ok: false ⇒ 拒` 只属于 `changedSurface` 自己那一笔 diff。理由：邻批的缺陷拦下本批的收口时，拒文点名的是本批的根与批起 sha——说的不是它拦下的那件事，而方向的错比对错更贵。
- **认领的抽取面**。清单这一源须归到**具体那份批档**：认领要它自己的批起 sha，跨批合并后的路径集给不出这一条。两个面各取各的：批档目录 = `batchDirs`（`thincoder-core/doc-check/existence.mjs`）；机读清单行 = `machineListRowsOf`（`thincoder-core/agent-tools/batch-segment-vocab.mjs`，与档位门同一个解析面）。`existence.mjs` 另导出 `plannedPathsOf`，那是**跨批并集**，给不出「哪一份批档列了哪一档」。
- **两腿相反时判据一说了算**。同一档在归属表里属本档、又被邻批认领 ⇒ 本批的，判：一条直接的写记录不被另一个批的计划推翻。归属表里没有它、认领成立 ⇒ 不判，只报。两腿都不说话 ⇒ 本批的，判（认领不成立就当它是本批的，fail-closed）。
- **被别的批认领的档只报不判**：不判它的方案行，但回执里留一行 `[changed surface]` 点名它们，请人确认「是否本批」。判据收窄了，这件事仍然看得见。

`agent._touchedFiles` 的形状不动（读者有 `recent_changes`、`verify`、子代理调度、审计块多处），归属记在它旁边那张表上。

`[changed surface]` 的承载面 = 收口那一笔返回给调用方的回执文本，与 `[doc-check gate]` ∥ `[ledger reanchor]` 同面：`batch-lifecycle.mjs` 的 `close` 与 `status → 已收口` 两条回执串各内联一行，串由 `batch-closeout.mjs` 出。读者 = 收口这一笔的调用者，他正是决定「这些档算不算本批」的人。不写进批档、不进台账：它不是规范，是一次收口的读数。

归属只能从记账面取：`thincoder-core/agent/record-results.mjs` 与 `thincoder-core/agent/turn-loop.mjs` 两处都写「if (!agent._touchedFiles.includes(abs)) agent._touchedFiles.push(abs)」，按 `agent` 记、不看深度。

三个面——归属表、认领表、改动面条目——共用一把比较键：`surfaceKey`（`resolve` 后统一 `/` 分隔符，win32 折小写）。归一不做在记账面：`thincoder-core/agent/batch-attribution.mjs` 只存放原值、不持第二把尺（「路径只做**存放**，不在这里归一」），收口那一笔才归一——`selfAttributedOf` 取 `attributedTo` 的原值，再按归一键补一遍。

子代理那一笔记在它自己的 `agent` 上，再由 `thincoder-core/agent-tools/subagent-async.mjs` 的 `mergeChildMutations` 并回父侧：同一笔里走「for (const abs of merged) if (!parent._touchedFiles.includes(abs)) parent._touchedFiles.push(abs)」并路径，也走 `mergeAttribution(parent, child)` 并归属表。

写门不提供这条信息：`thincoder-core/agent/write-gate-ledger.mjs`「if (!(depth === 0)) return null // 子代理走既有 token 门」；子代理那条的绑定来自 spawn，赋值点是 `agent._batchDoc`（引文见「绑定只在子代理上有」那一条，这里不重引）。

三个方向各自的静默失效面（取舍的依据就在这里）：

| 方向 | 判据 | 在什么情况下会静默放过一个真的漏登记 |
|---|---|---|
| 甲 只按写时归属 | 归属表 | 不经记账工具写的码档（`bash` ∥ `execute` 落盘的、脚本生成的）根本不在归属表里，门看不见它们 |
| 乙 清单即契约 | 只判 §2 清单内的档 | 漏登记且该档没进改动面时永远不报——门不再主动发现漏登记 |
| 丙 只按 diff 提示 | diff 只提示 | 跨会话并行时，别的会话的批不在本会话归属表里，而 diff 又只作提示，它改的档两边都不判 |

故选甲 + 丙的组合：归属作判据（唯一带「归属」这个事实的来源），diff 作兜底再按认领收窄、余下的照判。乙的发现能力不能削。

边界：

- 不改档位门的越线判定与拒文（那是收口面的另一件事）。
- 不改写门的拒绝行为与报文（它仍要求 `ledger:"#N"`）。
- `baseShaOf` 返回 `null` 时 diff 腿不启动：判据 = 归属 + 认领，diff 腿不贡献条目。
- 记账时没有绑定批档的路径（`agent._batchDoc` 为空——depth-0 主 agent 的写、以及不携绑定的子代理）按本批判：它们不入归属表，故邻批收口之后仍会被本批要行。这是 fail-closed 的方向，代价是主 agent 独占写并提交的档会被邻批要一次镜像行。
- 归属表不出会话：它挂在 `agent` 上，随会话结束消失。别的会话开的批所写的档不进本会话归属表，跨会话那一半只能靠计划源补：计划源要求那份批档在 git 里有提交（已收口批的上界就是它自己的最后一次提交）⇒ 一份从未提交过的批档不给认领权，那一档仍会被要一行镜像行。与上一条是两个缺口：上一条是写入侧没有绑定，这一条是计划源依赖 git 能给出那份批档的提交。
- 已收口批的上界取「批档最后一次被改动的提交」，故已冻结的档再被改动（补关追记行 ∥ 重开）会把区间往后带一截：扩大方向只把档从「判」移进「只报」，且回执逐档点名，不静默。正常路径不受影响——已冻结档的变更走重开或新批（§8）。

「记账时没有绑定」与「归属表不出会话」两条与「认领不成立就当它是本批的」是同一句话：拿不准就往判的方向倒。

### 4.19 edit

oldText 必须在作者段内精确命中一次。越段、触及受保护状态行、引入新状态行、超过当前大小限制或死占位均拒绝。

edit 改记录不等于追认实现；收口仍需对账 §2、§5 和当前设计。

### 4.20 指针形态

证据指针使用节号、符号名或逐字锚。行号不作为持久坐标。

### 4.21 状态行与 attach

状态行值由三条路写入：status/close/reopen 等生命周期动作；append/edit 对 `§2`/`§5` 的被动同笔写（§4.12）；`§3` 随带裁定行的追加同笔置位或重置（`statusPassPlan` ∥ `statusResetPlan`，§4.4）。其他文本通道只能减少冗余形态行，不能产生第二个可读值。

attach 给现有在途批次补挂新工作项。需要新 title，并更新档头编号列表。已收口档先合法重开或另起新批。

### 4.22 评审绑定

工程模式的设计轨评审没有批档写面：轮次块由结算写（§4.4）。工程模式的代码轨评审与普通模式评审仍写 `§3`——两条路都没有设计结算可代写。评审在途冻结窗与批档写是不同写路，按 ADVISOR-GUARDS 分别判断。

### 4.23 评审通过与凭证

设计评审结算判 pass 时，工具保证 §3 状态行与凭证签发一致。轮次块与状态行进同一笔写：写档或凭证持久化失败时一并回写写前原文，不留有块无凭证的假授权。

代码评审不签设计凭证。

### 4.24 §1 的授权行

§1 段体里有一类固定的标记行：`- **自动推进**：<已授权|未授权> · <范围 · 时间 · 用户原话 | 结束原因>`。它是推进授权在盘上的载体，不是状态行（住段体而不是段头区，不参与 `readBatchStatusLine`），也不是工具门。

建批即写一条 `未授权`（新批的默认态由此正向表达，不从缺行去猜）；授权失效时追加一条 `未授权` 并写明原因。收口（`close` ∥ `status` 写 §1「已收口」）两条通路同源落这条行，末条已是 `未授权` 则不重复追加。读面 = 段内最后一条行首该形行的首词，缩进行与引用行不算。语义、词表与失效判据在 `docs/core/design/ENGINEERING-MODE-V2.md` §2.3 `E8`「整批放行在提示词里的单源落面」；本档登记该行的形、住所、建批默认、收口落行，以及下面一段的回执面。

回执面：`batch` 每次 §1 写入与每次 `close` 的回执附带当前授权行；落了 `未授权` 行的那一笔还附结束语（该批收口时为用户原话「授权任务已全部完成，自动推进授权结束」），所以授权结束是一句被读出来的话，不是一行要读者自己推的状态。

### 4.25 read

`read` 是六段的只读通道：把一份批档按段交回给已绑定它的席位。它治的是检索面那一层——过程档在 `grep` ∥ `glob` ∥ `ls` ∥ `tree` 里默认排除，`doc_search` 不收录它们，于是「查不到」与「不存在」在读者眼里同形。

**绑定**：目标 = §4.2，没有 `path` 参数。子代理与评审的目标来自 spawn 绑定 ∥ 实例键，depth-0 走 §4.2 的 path ∥ 唯一在飞批；给了 `path` 的子代理照 D-BR21 拒。

**只读**：零写盘、零台账事务、零 doc-check 门、零 `_batchWrites` 计数。冻结档（§4.9）读得到：冻结是写门，读一份已收口档正是下一批学上一批的方式。

**读域 = 整档，不受段写权约束**：席位要能读它写不到的段——§1 的裁定、§3 的上一轮、§5 的实施记录。写域仍按 §4.1，一个段都不多。

两种调用形：

| 参数 | 返回 |
|---|---|
| 只给 action | 段索引：档头区（编制 ∥ 台账 ∥ 批起 sha）+ 逐段一行（状态词 ∥ 正文行数；取不到状态行写「无状态行」）+ 尾行（绝对路径 ∥ 下一次调用的形） |
| `segment` + `offset` | 该段从 `offset` 起的一个窗口：首行回执 `§N · 行 a-b / 共 T`，其下是正文；未完则尾行给 `offset: b+1` |

**窗口长度**：`READ_WINDOW` = 200 行。一节常见几十到两百行，200 行一次读完一个大节，一次回吐仍压在可读范围；窗口只决定一次取回多少行，尾行永远给出下一个 `offset`，读者不必猜起点。

`offset` 无默认值：1 基、段体首行 = 1。只给 `segment` 不给 `offset` ⇒ 边界拒并点名 `offset`——默认值会替调用方选起点，错的那一次静默从中间读，而读者看不出少了半段。

**判据同源**：段体行集 = `sectionBodyLines`（住 `batch-segment-vocab.mjs`；段界判据 `sectionHeaderRe` 与 `/^## §\d/gm` 就在那份实现里）· 逐段状态词 = `readSectionStatusWord`（`§4` ∥ `§6` 字面「无状态词」，取不到写「无状态行」）· 判空 = `sectionContentState`。本动作不新造解析器。

**段号与 `offset` 的取法**：`segment` 走与 `append` ∥ `edit` ∥ `status` 同形的段号谓词（`§2` 与 `2` 同值）——那枚三行谓词在 `batch-record-write.mjs` 与 `batch-lifecycle.mjs` 各有一份副本，本动作取其一、不造第三种；取不到即拒并点名 `segment`，不回退成整档。`offset` 必须是 ≥ 1 的整数且不超过该段正文行数；越界或非整数即拒并点名 `offset` 与该段总行数。空窗口读起来像「这段读完了」，而它与「这段就到这里」是两件事。

**面**：全量面与三份 profile 描述档（`eng-designer` ∥ `eng-coder` ∥ `review`；普通模式 `coder` 与 `eng-coder` 共用同一份）都带这个动作。`PROFILE_ACTIONS` 是四个 profile 键共用的一枚常量（`thincoder-core/agent-tools/batch.mjs`），加一次即四键都有。只给写权而不给读权的席位，要先背下自己那一段才能对其余五段下有据的话。

**描述面与 schema 同改**：动作与参数进了 schema，说明也得进描述——读者从 enum 看见 `read`，从描述才知道 `segment` 与 `offset` 怎么给。说明正文住知识档（`thincoder-core/prompts/knowledge/tool-batch.md` 与各 profile 的同名档）；`thincoder-core/tool-docs/batch*.md` 只是标题行加一条 `{{knowledge:…}}` 锚，正文由知识档内联，故 shell 不承载动作枚举。

## 5. 行为与生命周期

### 5.1 批次边界

交付目标、阶段或条目集变化时另起批次。单档过长是拆分信号，不在状态文档保存具体行数。

评审没有机械轮次上限；持续同一失败时停下上报。修复轮复用设计与凭证。

### 5.2 条目在别处完成

工作证据写进台账 evidence。锚批仍需收口；补关和取代不能伪造实施或评审记录。

### 5.3 §6 收口

§6 记录验证、文档对账、新债、用户裁定和实际结算。没有文档改动时如实说明，不写虚假的 gate 通过。

### 5.4 落地核对

实施发现设计不成立时，修代码或走设计变更。不得把计划句留在状态文档后再以“陈旧”解释冲突。

通过评审之后才新提出来的修正不走这一条：它记进批档，设计字节不动，收口逐条给说法。两条的分界是「设计不成立」与「设计之外又新要的东西」，时序判据设计在 `docs/core/design/ENGINEERING-MODE-V2.md` §2.3 `E9`「评审通过后的时序」。

## 6. 多端

core 提供同一工具与规则。端侧只负责宿主会话、权限和界面，不维护另一份批次状态机或段写权。

## 7. 关键决策

| # | 决策 | 理由 |
|---|---|---|
| D-BR1 | 路径由声明与参数决定 | 可移植 |
| D-BR2 | spawn 检查 batchDoc 存在与可读 | 内容质量由执行者与评审负责 |
| D-BR4 | 子代理路径来自绑定 | 语法上避免写别批 |
| D-BR7 | 工具剥凭证 | 不能依赖模型记得 |
| D-BR19 | 状态词分段单源 | 防止骨架与门漂移 |
| D-BR21 | depth-0 可显式 path | 多批在飞时需要定位 |
| D-BR26 | 段域模式感知 | 普通模式席位不同 |
| D-BR33 | 作者可 edit 自己段 | 修正引用和记录不能被迫只追加 |
| D-BR38 | §3 轮次块只承载本轮结论表、裁定行与计数，评审的推理正文留在报告里 | 按表头四列认表、按 `severity` 格计数都是结构性取行，不解析自由文本——自由文本会漂，同一条说法不止一处要跟着改；读块的人要的是每条 finding 的处置，独白不是结论 |
| D-BR41 | 状态行值的写者只有工具（模型的 `status` 与正文同笔都由工具落笔，§4.12） | 两个写路同一词表、同一段头区，读侧只有一个可读值，机器读取不必猜 |
| D-BR42 | 现役档用 attach 接新事 | 不复活已核销行 |
| D-BR43 | 正文写入同笔置段完成词（`§2` ⇒ 设计完成 · `§5` ⇒ 实施完成） | 段状态行是「这一段写到什么程度」在盘上的记录面，不是 `§5` 写入门与收口门的判据（那两处判段内末轮轮次块的裁定行）；靠段属主记得调 `status` 还是靠纪律 |
| D-BR44 | 改动面取材按批判：绑定时的归属作主判据，提交 diff 只兜底、按别的批的**有观测的**认领收窄（观测源不看批档状态；计划源按批档状态定区间上界——未收口取 HEAD，已收口取该批档最后一次提交，取不到不给认领权），两腿相反时判据一说了算（§4.18.1） | 会话级触达账与工作树级 diff 都不区分「哪一批改的」，两批并行时任一方收口都要求另一方补镜像行；而归属在绑定时已知。认领要观测，因为邻批的 §2 清单是计划面——计划也能把一档从每一批的判据里摘出去 |
| D-BR45 | 一段只在它那一步写；§6 收口前留空，提前写进去的 §6 正文由评审指出、收口按事实定去留（§1.1） | 段正文记的是那一步做了什么，提前写下的那段文字不是那一步的产物；而链门只判非空，一段设计阶段写进去的正文足以让它通过——记录读起来像收口过，实际没有 |

## 8. 边界

不把批次当长期规范，不为普通模式添工程机械门，不做跨仓批档，不用 files 作为授权，不用语义猜测代替状态机。

已冻结档的变更通过重开或新批；需要长期保留的内容进入状态文档。
