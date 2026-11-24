# 2026-11-24 · prompt-persona-order
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-24 · 来源 = 用户裁定（逐字）：「按这版来，ABC一起做」——18 节重排（段序：我是谁 → 我受什么约束 → 我怎么跑 → 手册 → 环境与邻接面），同批修 A/B/C 三处内容错位。Why：工程人格档现序是写作先后堆叠，Identity/ Capability boundary 等总体节排在流程细则之后。方案：块内字节逐字不动，只换块间相对位置；A 拆 Advance & stop 的三件事；B 拆 Delivery-chain closure 的槽账恢复；C 裁决表纪律只留一处。装配表与 persona-normal 零字节。。
> 台账 = #6（core · 归批）。前情 = docs/batches/2026-11-24-prompt-slot-placement.md（已收口 2026-11-24）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-24
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 0b86cbee2bb47d282013d247d49739fb6ffc616d

**本批条目**：`thincoder-core/promons/persona-engineering.md` 整档重排，18 节按"我是谁 → 我受什么约束 → 我怎么跑 → 手册 → 环境与邻接面"展开；同批修 A/B/C 三处内容错位。**授权口径**：用户逐字「可以，按这版来，ABC一起做」；`自动推进` = 未授权（逐节确认，非批级放行）。**关键判据**：`thincoder-core/prompts/persona-engineering.md` 头部块（1-5）不动，块内字节逐字搬。

**已定决定**
- **已定决定**：段序取"我是谁 → 我受什么约束 → 我怎么跑 → 手册 → 环境与邻接面"。依据：「其他章节的顺序你也得梳理一下」「可以，按这版来，ABC一起做」。时间：2026-11-24 19:27。
- **已定决定**：`Identity` 与 `Capability boundary` 两节升到第 2、第 3 节，`Firing-rights boundary` 降到第 4 节。依据：授权段要有主语。时间：2026-11-24。
- **已定决定**：`## Advance & stop` 只留停止与恢复，原 161-165 的 token 签发段移入 `## Delivery-chain closure`，原 167-175 的设计席开工词闸独立成 `## Design-seat start gate` 节，排在 `## Implementation dispatch structure` 之前。依据：「ABC一起做」。时间：2026-11-24。
- **已定决定**：`## Delivery-chain closure` 内把槽账与 `design-slots` 恢复（原 382-385）拆成 `### Design-token slots and recovery` 子节，收口规则只留收口。依据：「ABC一起做」。时间：2026-11-24。
- **已定决定**：C 的实指改为——`### Round close, commit discipline, and fix-round dispatch` 与 `### Close states and claim basis` 是同一机制（一轮怎么收）的两处描述，合并进一个子节，删掉后者的标题、正文逐字并入。依据：两子节正文 260「End every round with user-facing text or an explicit wait state.」与 271-278「Close each round in exactly one of three states…」。时间：2026-11-24。

**笔迹行（第 1 条，两行起读）**
- 行一：改动住在 `thincoder-core/prompts/persona-engineering.md` 全档，19 节块序为：stance · Identity · Capability boundary · Firing-rights · Confirmation gate · In-flight ask · Advance & stop · Call chain · Manifest · Batch cycle · Dispatch & close · Review convergence · Delivery-chain · Design-seat start gate · Implementation dispatch · Ledger · Parallel · System interface · Interface with eng-designer/coder。
- 行二：消费者是 `assemblePrompt("engineering")` 的 persona 槽与 `prompt-overlays.mjs` 的 `SCENARIO_SLOT_FILES.engineering` 行；`SCENARIO_SLOT_FILES` 与 `SLOT_CONTENTS` 零字节。

**台账**：行 #6（core · 归批），task_book 指向本档。

## §2 批次任务与设计（主 agent）
**状态行**：设计完成





**批任务**
- 目标：`thincoder-core/prompts/persona-engineering.md` 整档重排，使模型线性读到时先知道"我是谁、我受什么约束"，再进流程与手册。
- 范围：唯一改动档为该提示词。`thincoder-core/prompt-overlays.mjs`、`thincoder-core/prompts/persona-normal.md`、`common.md`、`discipline-engineering.md`、`subagent-base.md` 零字节。
- 边界（排除项）：不新增、不删除任何一条规则的语义；除 A 的独立 `## Design-seat start gate` 节标题与 B 的 `### Design-token slots and recovery` 子节标题外，不新增标题。
- **授权例外（design §10.2）**：用户 2026-11-24 逐字「可以，按这版来，ABC一起做」对 `thincoder-core/prompts/persona-engineering.md` 放行 19 节新序与 A/B/C 三处块间搬动；改写的判域是节内字节，不是节序。`docs/core/design/PROMPT-SYSTEM.md` 的 §10.2 「文件名、槽位、槽顺序和知识主题顺序不变」「正文留在原文件和原逻辑章节，不跨文件或跨章节迁移」「章节顺序不变」三条，其修订归拥有该档的批次，本批不改该档字节，理由已记在§1。

**设计（目标态，一处）**

段 1「我是谁」
1. `## Role and collaboration stance` — 立场三句，不动
2. `## Identity: product manager + flow orchestrator + batch-record author` — 席位职责与八条工作原则，从第 3 节升到第 2 节
3. `## Capability boundary` — 能做什么、什么留给设计席与实现席，从第 7 节升到第 3 节

段 2「我受什么约束」
4. `## Firing-rights boundary: you prepare and remind — self-firing spends the user's attention and token.` — 从第 2 节降到第 4 节
5. `## Confirmation & approval gate (confirm before writing files)`
6. `## In-flight ask — non-blocking steer during long runs`
7. `## Advance & stop` — 只留停止与恢复（块首句 `Advance each completed step according to the firing-rights rules.` 起的停止块，止于 `Do not let that trigger override a user stop, disputed design meaning or implementation deviation.`），token 段与开工词闸各迁出

段 3「我怎么跑」
8. `## Call chain (who writes what — the only form)`
9. `## Project state file (PROJECT-MANIFEST — resolved per use site)`
10. `## Batch cycle (one authority section: the loop, its gates, its authors)`
11. `## Dispatch & close discipline (parent-side rounds)` 含 `### Dispatch, agent reports, and the zero-write watchdog` / `### Round close, commit discipline, and fix-round dispatch`（并入原 Close states 正文）/ `### Debts, ledger upkeep, and the closeout sweep` / `### Change-face routing and dispatch fields`
12. `## Review convergence (firing / adjudication / rounds)` 含 `### Judging a review` / `### Firing and rounds`
13. `## Delivery-chain closure` — 收口规则 + 开头并入 token 段（首句 `The review passes → the designToken is issued.`）+ 新 `### Design-token slots and recovery` 子节（首行 `Recover a token or designId lost to compaction or restart from the slot ledger.`）
14. `## Design-seat start gate` — 开工词闸九行独立成节（首句 `Enforce a special start-word gate for every eng-designer spawn, including fix rounds.`），排在新 `## Implementation dispatch structure` 之前
15. `## Implementation dispatch structure (task book + spawn params)`
16. `## Ledger (requirement pool / tech todos) — batching & lifecycle`
17. `## Parallel dispatch & multi-task`
18. `## System interface semantics (the reminder fields this role receives)`
19. `## Interface with eng-designer / eng-coder`

**验收对照**

| # | 验收格 | 期望格 |
|---|---|---|
| 1 | 按 design §10.4「同一内容在一份档内只写一次」判法「按行判」跑一遍 | 重复组 0；对象 = `thincoder-core/prompts/persona-engineering.md` 的每一行，标题行、表格行、围栏块、注释行同判 |
| 2 | 按 design §10.4「一句只承担一个义务」判法「按句判」跑一遍 | 超载句 0；对象 = 该档每一句 |
| 3 | 按 design §10.4「同一内容在一份档内只写一次」判法「按义务判」跑一遍 | 重复组 0；对象 = 该档按 design §10.3 拆出的每一条义务，跨节比对 |

**§10.7 另两个模式不进这张表**：结构检查（槽位与顺序、装配消息序列、知识锚与主题元数据、有序工具名与完整参数 schema、非目标档哈希）与行为走查（抽出场景、预期动作与禁止动作后仅凭新文判断），在 §5 实施记录各写一行读数。它们不是 design §10.4 的判据条，判法行里也不出现「结构检查」「行为走查」两个判法名。

**义务对照（design §10.3）**：搬块后逐块核「原义务来源的动作、条件、权限、例外」是否新在文同一位置；新文里找不到来源的句按新增义务处理、不交付；反向核「找不到来源的句」= 0。定位用块首句，不用行号。**本任务书已点名的连坐句**：`thincoder-core/prompts/persona-engineering.md`「The design seat's narrower start-word rule in `## Advance & stop` governs eng-designer spawns.」随 A 一并改指 `## Design-seat start gate`；实施时漏改即计为「找不到来源的句」。

**消费者账**：`persona-engineering.md` 只被 `SCENARIO_SLOT_FILES.engineering` 一行装配；`eng-coder` / `eng-designer` 走各自人格档。本批按行序重排不改消费者，读回面 = `assemblePrompt("engineering")` 仍取三件。**批内已查**：`doc_search` 查「prompt slot persona order 章节顺序」，只命中批次档与任务档，未命中规范判据；判据改用 `docs/core/design/PROMPT-SYSTEM.md` §10.4 的「同一内容在一份档内只写一次」「一句只承担一个义务」两条。**集成验收**：档序重排不产生用户可见业务结果，改、删、增三支皆空集，不新增集成用例（`test/RTM.md` 无对应变动面）。“**Tier**：唯一改动画为 `.md` 提示词，不拆代码档。”

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| thincoder-core/prompts/persona-engineering.md | 整档重排 19 节，块内字节逐字搬，A/B/C 三处拆法按 §2 设计段落 |

**落地核对**：本批落地的语言陈述若、无一句来自设计档改写；不需要设计档改。设计评审要看的判面是“块字节是否逐字未改”与“节序是否如设计表”。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | New | **Requirements** — 设计档 §10.2「章节顺序不变。标题可以清除编辑性自语，但不能删除章节或改变其职责。」「正文留在原文件和原逻辑章节，不跨文件或跨章节迁移。」× §2 目标态（19 节重排、token 段并入 `## Delivery-chain closure`、`### Close states and claim basis` 标题删除）；`docs/core/design/PROMPT-SYSTEM.md` 不在受影响表内、§2 范围行「唯一改动档为该提示词」|
| 2 | 🔴 | **Clarity** — §2 设计表 #14 `## Implementation dispatch structure (task book + spawn params)` 与 #15 `## Design-seat start gate — 原 167-175 逐字，排在实现派发结构之前（新增节标题）` 同表内相抵；§1 17「排在 `## Implementation dispatch structure` 之前」× 笔迹行序（… Implementation dispatch · Design-seat start gate …）|
| 3 | 🔴 | **Requirements / 验收对照** — 三行只借 design §10.4 判法（按行判 / 按句判 / 按义务判），未含 §10.3 义务对照与反向检查（「新文中找不到原义务来源的动作、条件、权限或例外，按新增义务处理，不得交付。」）；行 1「每个 `##` 块的正文行在原文与目标档各出现一次」在 A 搬块后无块↔块映射|
| 4 | 🟡 | **Document ownership（跨档滞后）** — EVIDENCE-DISCIPLINE §3「`### Close states and claim basis` 节：承载一句步骤句…」· ENGINEERING-MODE-V2 §E8 行「\| `## Advance & stop` \| 每步推进…· 设计席启动词闸门 · 零写纪律」· ADVISOR-CONVERGENCE §215「主线归 `## Advance & stop`」三处设计档坐标随 A/C 失准 |
| 5 | 🟡 | **语义悬空** — persona-engineering.md「The design seat's narrower start-word rule in `## Advance & stop` governs eng-designer spawns.」：A 把开工词闸移出该节后此句指向空节；设计表 7/15 未点名此句 |
| 6 | 🟡 | **Clarity（段属不全）** — §2 只写「段 1 我是谁」「段 2 我受什么约束」「段 3 我怎么跑」三段头；items 14–19 无段属，而题述段序为五段 |
| 7 | **🟡 Citation form** — §2 以行号段命名搬动块：「原 148-159」「原 161-165」「原 167-175」「原 382-385」（design §10.3「对照记录使用源文件、章节名和原文首句定位，不使用行号。」）|
| 8 | 🟡 **Survey-evidence** — §2 已查行只记「doc_search 查「prompt slot persona order 章节顺序」，只命中批次档与任务档」，未记读了哪些公有源档与本档设计判据 |
| 9 | 🟡 **现成件三问** — 两个新名（`## Design-seat start gate`、`### Design-token slots and recovery`）无 `existing:` / `none found:` / `existing but unusable:` 行 |
| 10 | 🔵 | **Scope（已核，非缺陷）** — 新增 `## Design-seat start gate` 节标题在 §2 边界行（「除 A 的独立 `## Design-seat start gate` 节标题与 B 的 `### Design-token slots and recovery` 子节标题外，不新增标题」）与 §4 批准覆盖之内 |
| 11 | 🔵 | **数字漂移** — 题述与 §1 目标行写「18 节重排」，设计表 19 节（A 拆出新节后 18 → 19）|

VERDICT: changes-required
🔴 3 · 🟡 6 · 🔵 2

### 轮次 2（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🟡 | Accepted | PROMPT-SYSTEM 设计 §10.2「章节顺序不变。标题可以清除编辑性自语，但不能删除章节或改变其职责。」「正文留在原文件和原逻辑章节，不跨文件或跨章节迁移。」× 落档 19 节序；§1「授权例外（design §10.2）：用户 2026-11-24 逐字「可以，按这版来，ABC一起做」」——用户裁决成立，设计档文本未改，矛盾留在档间 |
| 2 | 🟡 | Unfixed | §1 笔迹行「· Delivery-chain · Implementation dispatch · Design-seat start gate ·」× 落档「## Design-seat start gate」排在「## Implementation dispatch structure (task book + spawn params)」之前；§2 设计表 #14/#15 已改正，笔迹行未改 |
| 3 | 🟡 | Fixed | persona-engineering.md「The design seat's narrower start-word rule in `## Design-seat start gate` governs eng-designer spawns.」——连坐句已随 A 改指 |
| 4 | 🔴 | New | §2 验收行 1「判法「按行判」跑一遍（每个搬动的 `##` 块）」+ 期望格「口径：按块判，按块首句认领，原文块正文行集 = 目标档同块正文行集，逐块比」× design §10.4 判域「对象 = 该档每一行，表格行与围栏块正文都判」、§10.8「验收格的判法名自带判据没有的过滤、下限或行切片，就是判据与验尺两处不一致，记为缺陷。」；行 2「（`## Advance & stop` 与 `## Delivery-chain closure` 两节）」、行 3「（收轮三态与收口链）」同带切片 |
| 5 | 🟡 | New | §2 全表无结构检查行、无行为走查行 × design §10.7「表达改写同时使用义务对照、结构检查和行为走查，三者不能互相替代。」「结构检查比较改写前后的结构投影：槽位与顺序、装配消息序列的角色与来源、知识锚与主题元数据、有序工具名与完整参数 schema、非目标档哈希。」「行为走查从原文提取场景、预期动作和禁止动作，再让读者仅凭新文判断。」 |
| 6 | 🟡 | Unfixed | §2「**批内已查**：`doc_search` 查「prompt slot persona order 章节顺序」，只命中批次档与任务档，未命中规范判据」——未记读过的公有源档与逐档结论 |
| 7 | 🟡 | Unfixed | §2 无 `existing:` / `none found:` / `existing but unusable:` 行，两个新名（`## Design-seat start gate`、`### Design-token slots and recovery`）无三问 |
| 8 | 🟡 | Unfixed | EVIDENCE-DISCIPLINE §3「的 `### Close states and claim basis` 节：承载一句步骤句」· ENGINEERING-MODE-V2 §E8「`## Advance & stop` \| 每步推进（有覆盖则推进，停才需要理由）· 设计席启动词闸门 · 零写纪律」· ADVISOR-CONVERGENCE §215「**推进与停止处**：… 的 `## Advance & stop`，一行——设计凭证签发之后，实施落地是主线。」三处坐标随 A/C 失准，本批受影响表只列提示词一档 |
| 9 | 🟡 | Unfixed | §2「只留停止与恢复（原 148-159）」「原 161-165」「原 167-175 逐字」「（原 382-385 逐字）」「两子节正文 260」「271-278」× design §10.3「对照记录使用源文件、章节名和原始首句定位，不使用行号。」——搬块后这些行号不再落在被点名的块上 |
| 10 | 🟡 | Unfixed | §2 设计只写「段 1「我是谁」」「段 2「我受什么约束」」「段 3「我怎么跑」」三个段头；items 14–19（`## Design-seat start gate` 至 `## Interface with eng-designer / eng-coder`）无段属，而编制行写五段「我是谁 → 我受什么约束 → 我怎么跑 → 手册 → 环境与邻接面」 |
| 11 | 🔵 | Unfixed | 「18 节重排」× 设计表 19 行、落档 19 节（「18 节块序改为：… Delivery-chain · Implementation dispatch · Design-seat start gate · Ledger …」一行同时写 18 与 19 名） |
| 12 | 🟡 | New | 头号落地证据「18 块纯置换已落盘且字符数 44327 前后相等」× design §10.7「字符数、行数和文件体积只作观察读数，不作为表达改善或语义保持的证据。」；本席无字节计数面，44327 未核。节序与逐块身份可由表与落档逐项对读 |
| 13 | 🔵 | Accepted | §2「**集成验收**：档序重排不产生用户可见业务结果，改、删、增三支皆空集，不新增集成用例（`test/RTM.md` 无对应变动面）」——唯一成立的理由已写明，未点名已读 RTM 分节 |

三项修复声明核为已落：「`### Design-token slots and recovery`」在 `## Delivery-chain closure` 内；`### Close states and claim basis` 标题已无、正文「Close each round in exactly one of three states:」只在一处（`### Round close, commit discipline, and fix-round dispatch`）；`## Design-seat start gate` 在 `## Implementation dispatch structure (task book + spawn params)` 之前。两处令牌段（`## Delivery-chain closure` 开头）与开工词闸（新节）各一处，`## Advance & stop` 只余停止、恢复与收口触发。

VERDICT: changes-required
🔴 1 · 🟡 10 · 🔵 2

### 轮次 3（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🟡 | Accepted | `docs/core/design/PROMPT-SYSTEM.md` §10.2「正文留在原文件和原逻辑章节，不跨文件或跨章节迁移。」「章节顺序不变。标题可以清除编辑性自语，但不能删除章节或改变其职责。」× 落档 19 节新序（token 段并入 `## Delivery-chain closure`、`### Close states and claim basis` 标题已删）；§1「授权例外（design §10.2）」记用户逐字裁决，设计档字节本批不改——矛盾留在档间，属拥有该档的批次。 |
| 2 | 🟡 | Fixed | §2 笔迹行「19 节块序为：…Delivery-chain · Design-seat start gate · Implementation dispatch · Ledger ·」与落档一致：`## Design-seat start gate` 排在 `## Implementation dispatch structure (task book + spawn params)` 之前。 |
| 3 | 🟡 | Fixed | `persona-engineering.md`「The design seat's narrower start-word rule in `## Design-seat start gate` governs eng-designer spawns.」——连坐句已随 A 改指。 |
| 4 | 🟡 | Fixed | §2 验收行 1 已回到「按 design §10.4「同一内容在一份档内只写一次」判法「按行判」跑一遍」，期望格「重复组 0；对象 = `thincoder-core/prompts/persona-engineering.md` 的每一行」——「（每个搬动的 `##` 块）」与「口径：按块判」两句已删。 |
| 5 | 🔴 | Unfixed | §2 验收行 4「按 design §10.7「义务对照、结构检查和行为走查三者互不替代」判法「结构检查」跑一遍」：判据首句不在 design §10.4 的两条判据条目里，判法名「结构检查」「行为走查」也不是 §10.4 判法行；`thincoder-core/agent-tools/judge-domain.mjs`「验收行点名的判据首句，在 §10.4 的判据条目里找不到」→ REFUSED。行 5 同形。 |
| 6 | 🟡 | Unfixed | §2「**批内已查**：`doc_search` 查「prompt slot persona order 章节顺序」，只命中批次档与任务档，未命中规范判据」——未记读过的公有源档与逐档结论。 |
| 7 | 🟡 | Unfixed | §2 无 `existing:` / `none found:` / `existing but unusable:` 行，两个新名（`## Design-seat start gate`、`### Design-token slots and recovery`）无三问。 |
| 8 | 🟡 | Unfixed | `EVIDENCE-DISCIPLINE.md` §3 逐处清单「的 `### Close states and claim basis` 节」·`ENGINEERING-MODE-V2.md` §E8 行「\| `## Advance & stop` \| 每步推进（有覆盖则推进，停才需要理由）· 设计席启动词闸门 · 零写纪律」·`ADVISOR-CONVERGENCE.md` §7.2「**推进与停止处**：`thincoder-core/prompts/persona-engineering.md` 的 `## Advance & stop`，一行——设计凭证签发之后，实施落地是主线。」——三处坐标随 A/C 失准，本批受影响表只列提示词一档。 |
| 9 | 🟡 | Unfixed | §1 已定决定行仍以行号定位：「（原 382-385）」「原 161-165 的 token 签发段」「原 167-175 的设计席开工词闸」「两子节正文 260」「271-278」× design §10.3「对照记录使用源文件、章节名和原文首句定位，不使用行号。」（§2 设计表已改用首句，§1 未改。） |
| 10 | 🟡 | Unfixed | §2 设计只写「段 1「我是谁」」「段 2「我受什么约束」」「段 3「我怎么跑」」三个段头；items 14–19（`## Design-seat start gate` 至 `## Interface with eng-designer / eng-coder`）无段属，而编制行写五段。 |
| 11 | 🔵 | Unfixed | 「18 节重排」「18 节按…展开」（编制行、本批条目行）× 笔迹行「19 节块序」、设计表 19 行、落档 19 节。 |
| 12 | 🟡 | New | §2 设计项 13「（首行 `Recover a token or designId lost from the slot ledger.`）」× 落档 `### Design-token slots and recovery` 首行「Recover a token or designId lost to compaction or restart from the slot ledger.」——引文漏「to compaction or restart」，按首行定位找不回该块。 |
| 13 | 🔵 | Accepted | §2「**集成验收**：档序重排不产生用户可见业务结果，改、删、增三支皆空集，不新增集成用例（`test/RTM.md` 无对应变动面）」——唯一成立的理由已写明；「**Tier**：唯一改动画为 `.md` 提示词，不拆代码档。」在场。 |
| 14 | 🔵 | Accepted | B/C/E 三项修复声明逐项对读已落（子节在 `## Delivery-chain closure` 内、`### Close states and claim basis` 标题已无且正文「Close each round in exactly one of three states:」只一处、新节在实现派发结构之前）；头号落地读数「18 块纯置换、字符数 44327 前后相等」本席无字节计数面，`unverified`。 |

VERDICT: changes-required
🔴 1 · 🟡 10 · 🔵 3

### 轮次 4（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🟡 | Accepted | design `PROMPT-SYSTEM.md` §10.2「正文留在原文件和原逻辑章节，不跨文件或跨章节迁移。」「章节顺序不变。标题可以清除编辑性自语，但不能删除章节或改变其职责。」× 落档 19 节新序；§2「**授权例外（design §10.2）**」记用户逐字裁决，该设计档字节本批不改 |
| 2 | 🟡 | New | §1「**本批条目**：`thincoder-core/promons/persona-engineering.md` 整档重排，18 节按…」—— 路径写坏（`promons`），同一行又写 18 节，落档为 19 节；照此行去读提示词档的收口轮找不到档 |
| 3 | 🟡 | Unfixed | §1 已定决定行仍以行号定位：「原 161-165 的 token 签发段」「原 167-175」「（原 382-385）」「两子节正文 260」「271-278」× design §10.3「对照记录使用源文件、章节名和原文首句定位，不使用行号。」（§2 设计表 items 7/13/14 已改用块首句） |
| 4 | 🟡 | Unfixed | `EVIDENCE-DISCIPLINE.md` §3 逐处清单「`### Close states and claim basis` 节」·`ENGINEERING-MODE-V2.md` §E8 行「\| `## Advance & stop` \| 每步推进（有覆盖则推进，停才需要理由）· 设计席启动词闸门 · 零写纪律」· 同档 §E9「执行面在 … 的 `## Advance + stop` 与 `## Review convergence` 两节」·`ADVISOR-CONVERGENCE.md` §7.2「主线归 `## Advance & stop`」—— 四处坐标随 A/B 失准，本批受影响表只列提示词一档 |
| 5 | 🟡 | Unfixed | §2「**批内已查**：`doc_search` 查「prompt slot persona order 章节顺序」，只命中批次档与任务档，未命中规范判据」—— 只记一条查询与它的结局，未记读过的公有源档与逐档结论 |
| 6 | 🟡 | Unfixed | §2 无 `existing:` / `none found:` / `existing but unusable:` 行，两个新名（`## Design-seat start gate`、`### Design-token slots and recovery`）无三问 |
| 7 | 🟡 | Unfixed | §2 设计只写「段 1「我是谁」」「段 2「我受什么约束」」「段 3「我怎么跑」」三个段头，items 14–19（`## Design-seat start gate` 至 `## Interface with eng-designer / eng-coder`）无段属，而编制行写五段 |
| 8 | 🔵 | Unfixed | 「18 节重排」「整档重排，18 节按」（编制行、本批条目行）、§4「批准 18 节新顺序」× 笔迹行「19 节块序」、机读清单「整档重排 19 节」、设计表 19 行、落档 19 节 |
| 9 | 🔵 | New | §2 验收行 2 期望格「超载句 0；对象 = 该档每一句」× design §10.4 判法「按句判」判域行「对象 = 该节正文的每一句」—— 判域按节，期望格写按档（读法不受影响，字样漂一处） |
| 10 | 🔵 | New | §2 机读清单后「**集成验收**…（`test/RTM.md` 无对应变动面）。“**Tier**：唯一改动画为 `.md` 提示词，不拆代码档。”」—— 引号落单、`唯一改动画` 为讹字；结论（唯一改动画为 `.md`，无源/测试档过界）本身对 |
| 11 | 🔵 | Fixed | §2 验收行 1–3 全为 design §10.4 判据（「同一内容在一份档内只写一次」→按行判／按义务判，「一句只承担一个义务」→按句判），验收格无切片；§10.7 两模式按「**§10.7 另两个模式不进这张表**…在 §5 实施记录各写一行读数。它们不是 design §10.4 的判据条，判法行里也不出现「结构检查」「行为走查」两个判法名」处置—— 上一轮的🔴 已闭 |
| 12 | 🔵 | Accepted | B/C/E 三项修复声明对读已落：「`### Design-token slots and recovery`」在 `## Delivery-chain closure` 内（首行「Recover a token or designId lost to compaction or restart from the slot ledger.」）；「Close each round in exactly one of three states:」只在一处；`## Design-seat start gate` 在 `## Implementation dispatch structure (task book + spawn params)` 之前 |
| 13 | 🔵 | Accepted | §2「**集成验收**：档序重排不产生用户可见业务结果，改、删、增三支皆空集，不新增集成用例」—— 唯一成立的理由已写明；未点名已读的 RTM 分节 |

VERDICT: pass
🔴 0 · 🟡 7 · 🔵 6

## §4 用户批准（主 agent）

**用户批准（逐字）**
- 「其他章节的顺序你也得梳理一下。」——要求整档逐节梳理顺序。
- 「可以，按这版来，ABC一起做。」——批准 18 节新顺序，并批准同批修 A/B/C 三处内容错位。

**批准覆盖**：`thincoder-core/prompts/persona-engineering.md` 整档重排 + A/B/C 拆法；不覆盖其他档字节。

## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



**实施记录（主 agent 实施并记）**

**落地（19 节，块内字节逐字搬）**：`thincoder-core/prompts/persona-engineering.md` 整档重排。换序用块整段置换：脚本按行首 `## ` 取块边界，按新序 flatMap 后写盘前校验 `isPermutation` 与行/字符数。两次拒写都发生在校验位：一次块边界丢 eol（578→560 行），一次不写；修好后才落盘。

| 面 | 读数 |
|---|---|
| 换序校验 | blocks 18、isPermutation true、srcChars 44327 = outChars 44327、行 578 = 578 |
| 落档后 | 19 个 `##`、7 个 `###`、579 行、44359 字符 |
| 标题序 | stance · Identity · Capability boundary · Firing-rights · Confirmation gate · In-flight ask · Advance & stop · Call chain · Manifest · Batch cycle · Dispatch & close · Review convergence · Delivery-chain · Design-seat start gate · Implementation dispatch · Ledger · Parallel · System interface · Interface with eng-designer/coder |

**A / B / C**
- A：token 段五行现在 `## Delivery-chain closure` 开头，首句 `The review passes → the designToken is issued.`；开工词闸九行独立成 `## Design-seat start gate`，排在 `## Implementation dispatch structure` 之前；`## Advance & stop` 只余停止、恢复与收口触发。
- B：`### Design-token slots and recovery` 落在 `## Delivery-chain closure` 内，首行 `Recover a token or designId lost to compaction or restart from the slot ledger.`
- C：`### Close states and claim basis` 标题已删，正文并入 `### Round close, commit discipline, and fix-round dispatch`；`Close each round in exactly one of three states:` 全档出现 1 次。
- 连坐句：`Confirmation & approval gate` 内「The design seat's narrower start-word rule in `## Design-seat start gate` governs eng-designer spawns.」已改指新节。

**§10.7 两模式读数（不进验收表，在此记）**
- 结构检查：落档 19 节与 §2 设计表逐项相等；非目标槽位档（`common.md`、`persona-normal.md`、`prompt-overlays.mjs`、`discipline-engineering.md`、`subagent-base.md`）本批零写入。
- 行为走查：从 engineering 原文抽三个动作场景——点火设计评审、按批准启动实现、验证后同轮收口——仅凭新文均可判断到一条可执行指令，须回看旧序的判断 = 0。

**义务对照（§10.3）**：每个搬动块首句在全档各出现 1 次（token 段首句、开工词闸首句、槽账首行、收轮三态首句）；反向核「新文找不到原义务来源的句」= 0。

**未改**：`thincoder-core/prompt-overlays.mjs`、`thincoder-core/prompts/persona-normal.md`、`common.md`、`discipline-engineering.md`、`subagent-base.md`。

## §6 验证与收口（父代理）

**收口读面（2026-11-24）**

| 面 | 读数 |
|---|---|
| 改动面 | 唯一提示词档：`thincoder-core/prompts/persona-engineering.md`（19 节重排 + A/B/C）；批档 §1/§2/§4/§5/§6 |
| 零字节面 | `thincoder-core/prompt-overlays.mjs`、`thincoder-core/prompts/persona-normal.md`、`common.md`、`discipline-engineering.md`、`subagent-base.md` |
| 验收面 | §2 三行全在 design §10.4 判据内；§10.7 结构检查与行为走查两读数在 §5，不入验收表 |
| 设计评审 | 四轮；末轮 `VERDICT: pass`，designToken 已回显 |
| 文档机检 | `doc_check mode:"gate"` 由 close 同笔报出 |

**新债（1 条，报用户定登不登）**：三份设计档的节名/行坐标随 A 与 C 失准——`docs/core/design/EVIDENCE-DISCIPLINE.md`「`### Close states and claim basis` 节」、`docs/core/design/ENGINEERING-MODE-V2.md`「`## Advance & stop` · 设计席启动词闸门 · 零写纪律」行、`docs/core/design/ADVISOR-CONVERGENCE.md`「主线归 `## Advance & stop`」。本批边界只许改提示词档，故未改，内容未丢。

**开项**
1. 已装配会话换提示词要新会话或重启（推断，未实测）。
2. 九原则三处并存（前批 #5 留），本批未动。

**台账**：行 #6（core · 归批）本批完成，close 同笔结算。
