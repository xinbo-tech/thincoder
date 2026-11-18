# 2026-11-17 · 机读线快照保存与恢复
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-17 · 来源 = 用户 2026-11-17 00:22 的保存面/恢复面整改指令；病灶 = 重启后上下文必被撑满（磁盘 turnsCovered=36 / turns=834）。
> 台账 = #2516（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-18
批起 sha = 12af2a2eb7554d49781bfe833801e4609275788d
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

- **已定决定**：保存机读线、恢复时从机读线恢复 · 时间：2026-11-17 00:22
- **已定决定**：本批开工 · 时间：2026-11-17 00:22

**追加要求（2026-11-17 00:25）：不自加约束**

- 按现在的机读线保存和恢复；不改动要求本身。
- 改一处不能把现有的东西丢了。

主 agent 此前写在本段的改动形态约束（加不换、快照带轮区间等）已作废，全部删除。本批怎么做，由设计席按上述要求与下列实测事实自行判断。

**病灶读数（主 agent 实测，槽 `38478126….json.60`，2026-11-16）**

| 项 | 值 |
|---|---|
| `compactCheckpoint.turnsCovered` | 36 |
| `turns` 条数 | 834 |
| `note` | `[Context was truncated because summarization failed …]`（降级丢弃） |
| `history` 段 | 约 38.9 MB |
| `contextHistory` 段 | 约 11.3 MB |

恢复时装回 `turns[36..834]` 共 798 轮 ⇒ 重启即越过压缩线。**根因 = 压缩成果没有任何线快照，只靠 `turnsCovered` 一个整数重投影承载。**

**历史沿革（主 agent 用 `git diff 014d2f21^..014d2f21 -- thincoder-core/session.mjs` 读出）**

- 改前：`const contextHistory = agent.history.filter((m) => !isLegacyTransient(m))`，注释「machine context (possibly compacted) so CLI resume keeps the token savings」——存的是压缩后那条线本身。
- 改后（提交 `014d2f21`，2026-11-14）：`machineLineForSlot(turns, …)`，注释改为「`turns` 的派生」「它不可作恢复依据」。
- 后果：`contextHistory` 成为无读者的派生副本，仍占 11.3 MB、每次保存重写。

**主 agent 读码记录（2026-11-17 00:25 · 事实陈述，不对方案提要求）**

`coveredTurnCount`（`thincoder-core/agent/turn-projection.mjs`）用 `history.indexOf(m)` 判对象身份，`indexOf` 是 `===`；同函数内两条 `break`：

```
if (onLine.length === 0) break
if (!onLine.every((at) => at < cut)) break
```

`cut = tailStart`，且该调用发生在 `agent.history` 仍是压缩前旧数组时（`applyCompression` 在 `slice` 之前调用它）。第一次压缩时被吞的中段消息还在旧数组里 ⇒ `indexOf` 找得到、位置 < cut ⇒ 正常推进。

重建之后那些消息不在线上 ⇒ 下一次压缩从旧 `covered` 起步时 `marks[covered]` 已不在线 ⇒ `onLine.length === 0` ⇒ break ⇒ `covered` 原样返回。

即：一轮一旦被摘要吞掉，`turnsCovered` 就冻在它之前。此结论与现场读数 `turnsCovered = 36` 吻合；而 36 具体由哪一次压缩推出来，属推断，未复现。

`machineLineForSlot` 保存侧同样走 `list.slice(covered)`，所以它产出的 `contextHistory` 按同一个整数投影。

**本批目标（2026-11-17 00:27）**：退出前的机读线与重启恢复后装回的机读线一模一样。

这是本批的验收口径：退出那一刻内存里的机读线，与重启恢复后装回内存的机读线，两者内容一致。判它是否达成，就比这两条线。

**裁定（2026-11-17 00:46）**：存进槽的就是那条折叠后的线，恢复读回同一条；现行那套错误的保存/恢复面清除。

- **已定决定**：保存面存折叠后的那条机读线本身，恢复面读回同一条；现行那套错误的保存/恢复面清除 · 时间：2026-11-17 00:46
- **已定决定**：本批进入第二轮设计 · 时间：2026-11-17 00:46

**作废方向（本段记录处置）**

§2 现行方向整体作废：`machineSnapshot = { covered, spans, line }` 三件套、与 `turns` 投影并存的写法、快照归一判据，以及依赖它的单测 1–6 与验收 A0–A7，全部不再有效。

作废依据 = 在机读线上改是既定做法；保存面另拼一条线当真相，与该做法冲突。

§3 轮次 1 的 12 条评审发现全部针对上述作废方向，不再逐条裁决；重写后的 §2 重新发评审。

**边界（2026-11-17 00:44）**：没有要求恢复的东西，不许自己补。

读法：机读线整条存、整条装回，线上原来有什么，装回来就是什么——不存在「哪些消息需要补回」这件事。

**主 agent 读码记录（2026-11-17 00:57 · 更正 §2 上抛项 1 的前提）**

- **已定决定**：更正上抛项 1 里「下一回合首个请求会被 API 拒」这一错前提 · 时间：2026-11-17 00:57

错前提的来源：主 agent 于 2026-11-17 00:52 向用户陈述「那条尾巴会让首个请求 400」，设计席据此写进 §2 上抛项 1 与 `CONTEXT-COMPACTION.md` §6。该陈述未经读发送面，是错的。以下为本轮读码结果（逐字引文，均为 `D:\teamcode\thincoder` 内文件）：

1. 发送面已有配对归一：`thincoder-core/provider/normalize.mjs` 的 `normalizeToolPairing`，其文档注释写明「History can legitimately violate this — parallel read_image injects a user message between tool results, compaction splits, interrupted sessions leave dangling tool_calls — so sanitize at send time. History itself is left untouched.」
2. 它给「声明了但没有结果」的 tool_call 合成占位结果：「content: "[Tool result missing: the call was interrupted or its result was dropped by context compaction]"」。
3. 调用点在四条格式分支中的三条：`provider/core.mjs` 的 `messages = normalizeToolPairing(messages)` 分别位于 anthropic 分支、responses 分支、默认（OpenAI 兼容）分支；`google` 分支不调用。
4. 因此对 anthropic ∥ responses ∥ OpenAI 兼容三条路径，「装回一条尾部没有工具结果的调用」不会 400——发送面自己补齐占位结果，线本体不动。
5. `google` 分支把 `tool_calls` 直投 `functionCall`：「const part = { functionCall: { name: call.function?.name ?? call.name, args } }」，不跑配对归一。Gemini 上游对悬空 `functionCall` 是否拒收，**未验证**。

**本轮 fix 清单（编号 1..3，均由设计席落笔）**

1. §2 上抛项 1 的前半句前提按上面第 1–5 条更正；该条是否仍属「待裁」，由设计席按更正后的事实判断（若三条路径本就不 400，剩下的只是 google 未验，处置方式随之改变）。
2. §2 关键决策里「拒：装线前做配对收口」那条的尾句「代价记在上抛项 1」随上抛项 1 的改写调整——拒绝理由本体（它改线，与 A0 冲突）不受影响。
3. `docs/core/design/CONTEXT-COMPACTION.md` §6 里「崩在工具批中途…首个请求会因此被 API 拒…当前采用不摘」那段，按同一组事实更正；它与 §2 上抛项 1 是同一句话的两个落点。

**本轮不做**：不动 §2 其余段落、不动 `SESSION.md`、不动机制（保存面 ∥ 恢复面 ∥ 删除面）、不新增验收项或单测、不改 `CONTEXT-COMPACTION.md` 其他位置的「首个请求必 400」表述。

**Leads（不是本批发现，未处置）**：`CONTEXT-COMPACTION.md` §1.1 与 §1.2 另有几处「孤儿 tool 结果 ⇒ 首个请求必 400」的表述（讲的是折叠只挑 `role === "tool"`、以及投影面相邻 `assistant` 归并），与本轮读到的 `normalizeToolPairing` 行为可能不同源；是否过期未核，不属本批范围。

**主 agent 读码记录（2026-11-17 01:00 · 第二批更正：同一错前提的其余落点）**

- **已定决定**：更正 `CONTEXT-COMPACTION.md` 里三处同源的「首个请求必 400」结论，以及本批删除 §6 两支后留下的断链 · 时间：2026-11-17 01:00

这些位置不是本批新增的，但它们与本轮刚更正的那段讲同一批事实，且事实已经在同一份档里被写成相反的样子——留着就是一份档里两套说法。以下为当前位置与逐字原文（`D:\teamcode\thincoder\docs\core\design\CONTEXT-COMPACTION.md`）：

- §1.1 「只挑 `role === "tool"` 会留下没有调用的孤儿结果，首个请求必 400。」
- §1.1 「折叠以整组为单位，不产生孤立 tool 消息：一条 `assistant(tool_calls)` 与它的全部 `tool` 结果一起进出机读线，只动一边就留下孤立配对，首个请求必 400。」
- §1.2 「`tool` 会成为没有调用的孤儿结果、首个请求必 400。」
- §1.2 「它也叩不开形状约束——机读线上的约束只有一条：`tool_calls` 与其全部 `tool` 结果成对（§6 两支配对收口的判据都只判这一件）。」——本批已把「§6 两支配对收口」两支整段删除，这处指路指向的段落不存在了。

**已验事实**（与上一段同源，同一批逐字引文）：`normalizeToolPairing` 对「声明了但没有结果」的 `tool_call` 合成占位结果、丢弃孤儿 `tool` 消息，`thincoder-core/provider/core.mjs` 的 anthropic ∥ responses ∥ 默认（OpenAI 兼容）三条分支各调一次；`google` 分支不调，Gemini 上游对悬空 `functionCall` 是否拒收未验证。据此，「孤儿 `tool` 结果 ⇒ 首个请求必 400」在前三条路径上不成立。

**怎么改不由主 agent 定**：这三处都长在「折叠必须成组」这条规则的骨架上，规则本体（一条 `assistant(tool_calls)` 与它的全部 `tool` 结果一起进出机读线）本批不动它。要更正的是那个绝对结论与它所依赖的机制归属——是改成「发送面会补占位 / 丢弃孤儿，但补出来的不是原始结果、且 `google` 路径未归一」这类如实说法，还是别的写法，由设计席按事实与上下文判断；断链那处按 D14 同轮清掉，指路要么改指真实存在的段落，要么抹掉。

**本轮不做**：不动规则本体（成组进出那条）；不动 `SESSION.md`（§2 的恢复权威顺序已是「逐条原样装回：不从 `turns` 重拼、不从 `history` 补」，未见错句）；不动机制、验收项、单测；不动本档其他与「配对」「400」无关的段落。

**批级授权（2026-11-17 01:06）**

- **自动推进**：本批从此刻起一次跑完全链——设计 fix 轮 → 设计评审 → 裁决 → 通过即取 token 派实现 → 交付核对 → 收口；中间不再逐段停下来等用户点头 · 时间：2026-11-17 01:06
- 授权范围 = 本批自身的十项评审修、再审、实现与收口。
- 仍然停下并回报的四种情形：① 评审 🔴 修不动或须改设计语义；② 实现必须偏离已批准的机制；③ 用户叫停；④ 范围变大（新需求）。

**§3 轮次 2 结论：changes-required（1🔴 5🟡 4🔵），未签发 token**

已逐条裁决，十条全部接受，无一条以「既有」或「无关」推掉。

**本轮 fix 清单（编号 1..10，均由设计席落笔）**

1. 🔴（档归属）`CONTEXT-COMPACTION.md` §1.2 仍写机读线「经 `turns` 投影落槽」、并列「投影 ∥ 保存 ∥ 恢复读的都是裁过的记录」，而同档 §1.1「落的就是线本身」、§6「整条进槽」已是相反说法；本批删的正是这两个投影面，而 §2 的「设计档落点」只列了 §6 一处。
   落法：把 §1.1 与 §1.2 补进 §2 的「设计档落点」，在该档把落槽路径按新机制写一次（工具段在折叠那一刻进线；保存面与恢复面都不再投影 `turns`），§1.2 的两条预算与标记内容不动。
2. 🟡（跨档断链）`CONTEXT-COMPACTION.md` §7.2 的「（`SESSION.md` §2 恢复第 3 步，那条线上还留着折叠之前装进来的工具结果）」——`SESSION.md` §2 的恢复顺序现在只有两步；它写的回退条件（没有可用 `turns`）也已不是选择依据（现为 `contextHistory` 空）。
   落法：按名指路（「由 `history` 播种的那一步」）或去掉步骤号；条件按 `contextHistory` 空写。
3. 🟡（RTM delta）§2 的 RTM delta 写「改写：无。删除：无」，但 `test/rtm/tooling.md` 的 CLI 1 节注列着三个本批要删的符号（`machineLineForSlot` ∥ `activeTurnRaw` ∥ `restoreMachineFromTurns`）；A5 的 grep 判据范围是 `thincoder-core thincoder-vscode thincoder-desktop`，不含 `test/`，没人抓得到。
   落法：改写 = CLI 1 的节注（交互组件换成本批落成后的面：`saveSession` ⟷ `applySession` ⟷ 槽 `contextHistory`）；A5 的 grep 判据加上 `test/`。
4. 🟡（验收覆盖）§2 要求「`sessionReading` 同一顺序同一步」，但 A0–A6、单测 1–6 里没有对应项，`SESSION.md` §2 也没提这个消费者。而它正是用户看得见的面：重开一个压缩过的会话，状态行百分比今天取自 `turns` 投影，改后取自装回的线（`test/RTM.md` 已有 CLI 16 管这个读数）。
   落法：RTM delta 在 CLI 57 下补一条断言（或第二用例：重开压缩过的会话，百分比取自装回的那条线、不回到重启前的高度）；§2 补对应验收项与单测（打到 `sessionReading`）；`SESSION.md` §2 写明开放态读数同序。
5. 🟡（协调项）两条 `[知会]` 原先无主，已由主 agent 落台账：`#2517` = `google` 分支未归一（Gemini 上游对悬空 `functionCall` 是否拒收未验证）· `#2518` = 重启后 `turnsCovered` 冻住、降级报告 `discardedTurns` 读数偏小。
   落法：§2 上抛项 1 引用这两个行号；不再把它们留在正文里无人接手。
6. 🟡（验收边界）A0 判「逐条同内容，不是大致相同」，但 `SESSION.md` §2 保留了对病态相邻 `assistant` 的归并，没有验收项也没有单测覆盖那种线。
   落法：把例外写进 A0（唯独这一类线装回时被归并），或补一条断言写明这是唯一允许的差异。
7. 🔵（勘查证据）「外查：B 类……」只写了结论，没写查了哪些源。
   落法：写明查过哪些源，或写明为什么不适用。
8. 🔵（命名）计划新增的 `test/integration/loop-machine-snapshot.test.mjs` 带书前缀，同目录现有文件都是主题名。
   落法：改主题名，或写明为何这一个用书前缀。
9. 🔵（验收缺口）单测 5（保存后槽里无 `activeRaw` 键）没有验收项认领。
   落法：给它一条验收项，或并进 A5 的判据。
10. 🔵（清晰度）`SESSION.md` §2 解释「为什么不重建折叠身份账」用的理由（投影对象不在线上、`indexOf` 一律 −1）指向本批要删的投影面。
   落法：换成不依赖已删机制的表述（账无法从线上推导；重建出来的对象在 JSON 往返后都是新的），保留「只有新折叠才登记」这个结论。

**本轮不做**：不动三面机制（保存面取哪条线、恢复面怎么装、删哪些符号）；不动用户已定的读法（整条装回、不补注入）；不新增槽键；不动 `SESSION.md` §2 的「两步」结构本身（只按第 4 条补一句）；不动 `test/` 下任何实文件（那是实现轮的活，本轮只写 §2 的 delta 描述）；不重编 §2 的验收编号体系（只在既有 A0–A6 内增补）。

**fix 轮要求**：按上面编号 1..10 逐条报——改了什么、在哪个档的哪一句、改成什么。漏一条要说明为什么。

- **已定决定**：评审 `#9` 的 🔴 第 1 条按「保留折叠身份账播种」处置（不照删） · 时间：2026-11-17 01:14
  - 依据（本轮读码）：`turn-projection.mjs` 的 `restoreMachineFromTurns` 用同一个 `const msgs = turnRecordMessages(turns[i])` 同时喂 `line.push(...msgs)` 与 `marks.push(msgs)`，其注释自陈「与装回线上的对象是同一批」；`turnRecordMessages` 的工具段「按引用发出」；`applySession` 的 `agent.history = [...machineMerged]` 不改对象引用。故重建出来的账与装回线是同批对象，`retentionWindowStart` 今天在恢复槽上取得出真实起点。
  - 照删的代价：`retentionWindowStart` 在重启后返回 `history.length`（等价不收紧），`CONTEXT-COMPACTION.md` §1.2「保留窗因此始终完整落在保护尾里」与 §7.2「保留窗内那几轮的工具输出因此永远不在合格集里」在重启后失效，且设计档与批档都未声明。
  - 因此 `SESSION.md` §2 与 `§2` 机制段里「按它重建的账与线上对象一条也对不上」这句理由删除，换成「账与装回线同批对象，播种可用」；`seedCompressionState` 保持播种 `_compactCheckpoint` 与 `_turnFoldMarks` 两格，不受影响。
- **已定决定**：评审 `#9` 的 🟡 2 ∥ 3 ∥ 4 与 🔵 5 按评审建议修，不做裁量扩缩 · 时间：2026-11-17 01:14
  - 🟡 2：`CONTEXT-COMPACTION.md` 头注两行（先例句的「投影 ∥ 折叠 ∥ 恢复三面在 `turn-projection.mjs`」、勘察句的「槽机读线的落盘与装回 `saveSession` ∥ `applySession`」）补进 `§2` 设计档落点，并按落成后的事实改写。
  - 🟡 3：`CLI 57-1` ∥ `CLI 57-2` 各补交互组件与需求回指，使 `test/rtm/loop.md` 的故事头可按 `CLI 16` 的节注格式直接写出。
  - 🟡 4：验收命令补参数，写成 `node --test docs/batches/2026-11-17-machine-line-snapshot.test.mjs`。
  - 🔵 5：`CONTEXT-COMPACTION.md` §1.2「三处各裁一次」补出先行词（哪三面），或改为不点数的同义句。

- **已定决定**：撤销 01:14「保留折叠身份账播种」的裁决，🔴 第 1 条按 A 处置——账重启后为空，代价在设计档与 §2 写清 · 时间：2026-11-17 01:16
  - 撤销理由：01:14 那条依据用的是**现状**代码里的身份链（`restoreMachineFromTurns` 用同一份 `msgs` 同时喂 `line` 与 `marks`），而建立这条链的函数正是本批要删的。新机制下恢复面是槽 `contextHistory` 解析出的线，账只能按 `data.turns` 重建，`normalizeSlotTurns` ∥ `turnRecordMessages` 产出的是另一批对象，`history.indexOf` 全 −1。
  - 由 `eng-designer #10` 上抛并提出，主 agent 复核后认这个理由。B 案（按 `turns` 重投影装线以保住身份）与用户「恢复读回同一条」直接冲突，不采。
  - 落法：不重建账（设计原文保留）；代价写进 `CONTEXT-COMPACTION.md` §1.2 ∥ §7.2、`SESSION.md` §2、`§2` 机制段——重启后 `retentionWindowStart` 返回 `history.length`，保留窗在压缩切点与 prune 保护尾上都不收紧，直到新折叠登记；§1.2「保留窗因此始终完整落在保护尾里」与 §7.2「保留窗内那几轮的工具输出因此永远不在合格集里」两句加限定语，使读者一眼看出哪个窗口有效。
  - 不加验收项、不加单测：那是给要保住的行为用的，把 `history.length` 固化成断言等于把代价固化成规格。

- **落地核对（2026-11-17 01:45 · 主 agent）**：`#12` 复验通过——单测 7 pass / 0 fail、集成 2 pass / 0 fail（命令与读数见 §5）。代码逐行核过：`saveSession` 存 `agent.history` 逐条原文、`activeRaw` 键已删、四个投影函数与导出下线、`applySession` ∥ `sessionReading` 同序两步选线、`seedCompressionState` 账置空。设计档内五个被删符号零命中。

- **漂移处置（判「目标移动」，不判「代码错」）**：`CONTEXT-COMPACTION.md` §1.2 末句「改一条已在机读线上的消息，槽里那份仍是旧的，恢复面按它投影的结果跟着分叉」的两个理由本批全失效——保存面存的就是线本身（改它就是改那条线），恢复面没有投影。结论「不回头改写已被折叠的轮记录」仍对，理由须换成不依赖投影的时间点与事实归属。

- **轮次 6 fix 清单（派 eng-designer，六项）**：① §1.2 末句与「再投影不会再添一行」换理由，结论不动；② `SESSION.md` §2 ∥ §5 两处「机读线（`contextHistory` 与 `turns`）」改按存储键命名；③ `RULINGS_SHOWN` 与日志标签 `compaction:work-state-skip` 补三问；④ 三个 `reason` 各补可复现场景，或写明「需求 §4 要求、无独立场景」；⑤ 删机读清单 `session-lifecycle.mjs` 行的「越 500 则…」预案；⑥ 批档 §2 补行数复核命令与两个函数的函数档结论。

- **待落账（主 agent 侧）**：`projectTurns` 恢复面删除后全仓零调用方（只作对外导出面）——落台账「认账不排期」，不在本批删。

**用户 2026-11-17 02:03 裁定：跨轮只清工具调用，不重排内容（本批机制推翻重做）**

- **已定决定**：机读历史的跨轮处理只删工具调用消息与它配对的工具结果消息，其余消息保持原对象、原顺序、原文本；不重排、不改写、不替换成副本。11-13/11-14 引入的四段式（用户请求 ∥ 工具过程切片 ∥ 最终回复 ∥ 任务状态）作废。· 时间：2026-11-17 02:03
- **我错在哪（两条，第二条更重）**：其一，11-13 那份记录第 11 行把目标写成「只保留用户请求、最终回复和任务状态」，那时就把「重排」写进了需求。其二，我拿「任务状态当然应该有的吧」这种逼选问法换来的回答，当成对本机制的首肯，还写进需求档当依据。逼选问题的回答不是设计批准；把这种回答记成「用户确认」，等于用我自己的问法替用户立了据。
- **已经落地的**：需求档 `docs/core/requirements/SESSION.md` §1 第 9 行已改写为「跨轮清理只删工具调用消息与它配对的工具结果消息，其余消息连同在途段保持原对象、原顺序、原文本——不重排、不改写、不替换成摘要式副本」。任务状态那一句已从需求里撤掉——它不是用户提的要求。
- **本轮 fix 清单（设计席落笔，逐项对号）**：
  1. 两份设计档按新规则重写线成形：**最近两轮的工具调用与结果原样保留**；更早轮次删工具调用消息与配对工具结果，其余消息原序逐条原样保留。删掉四段式的一切描述（含 `turnRecordMessages` 作为线成形方式的地位）。
  2. 定一条边角：助手消息同时带文本与工具调用时，删工具调用块、留文本块，配对的结果消息整条删——写进设计档。
  3. 最近两轮保留照旧：`TOOL_PROCESS_WINDOW` = 2 与 `TOOL_PROCESS_MSG_CHARS` ∥ `TOOL_PROCESS_TURN_TOKENS` 两道预算维持现状，保留窗 `retentionWindowStart` ∥ `protectFrom` 继续保护这两轮——**都不拆**。变的只有更早轮。
  4. 线上不出现任何由机制合成的消息：没有状态行、没有摘要式副本、没有截断重写。`[Task state]` 一族从线成形退场；`turns.taskState` 仍生成落盘，供人读回查与端侧恢复。
  5. §2 的机制段、机读清单、验收行、RTM delta 按新机制重写；集成用例 `test/integration/anthropic-tool-roundtrip.test.mjs` 的 `CLI 1-3` 断言改为「线上没有 `tool_use` 与 `tool_result`，用户消息与助手文本仍在」。原断言里的 `[Task state]` 一项去掉。
- **不动**：本批已落的保存面/装回面方向不变（存线本身、逐条装回），要改的是「线是怎么成形的」那一段。

**工具调用的保留范围（用户 2026-11-17 02:15 裁定）**

- **已定决定**：机读线上的工具调用与结果只保留最近两轮 · 时间：2026-11-17 02:15
- **已定决定**：其余轮次清除工具调用及其配对结果 · 时间：2026-11-17 02:15
- **主 agent 的读法，不是用户引语**：线上不造副本、不截断重写、不追加合成状态行。用户对此只发过质问，未立过规则；本行标为读法，可一句话否掉。
- **作废**：我上一条给设计席的 A/B 二选一。B 漏了「只」，两个选项都不含「工具调用只在最近两轮」这条，框架是错的。

**线成形规则（主 agent 裁定 · 2026-11-17 02:18）**

- 最近两轮：工具调用与结果**留在线上**，原对象，不重写。
- 其余轮次：删掉工具调用消息与按 `tool_call_id` 配对的工具结果消息；该轮其余消息原对象、原序、原文。结果随调用一起删——留着孤立结果，发送面要么补占位要么丢弃，那是另一条线的事。
- 助手消息同时带文本与工具调用：删调用块、留文本块。
- 线上不出现任何合成消息：不造副本、不截断重写、不追加 `[Task state]` 行。
- 本规则不再回抛确认，由本裁定执行。批档此后只记决定，不抄用户原话。
- 上面标着「主 agent 读法」那一行的标记作废，按本规则成立。

**`CLI 1-3` 断言裁定（02:21）**

- 02:03 项 5（断言「线上没有 `tool_use` 与 `tool_result`」）与「最近两轮保留工具调用」相反，后者胜。项 5 作废。
- 夹具扩到三轮，一条用例覆盖两半规则：第 1 轮的工具调用与配对结果**不在**线上；第 2、3 轮的**在**；线上**没有**任务状态行；每轮的用户消息与助手文本逐条在。
- 单轮夹具下「保留窗内工具调用仍在」只是半个判据，不足以判本批的改动，故不采。

**两道预算的落点（02:21）**

- `TOOL_PROCESS_MSG_CHARS` ∥ `TOOL_PROCESS_TURN_TOKENS` 只管 `turns.toolProcess` 这份**记录副本**，不碰线上原文。线上不截断、不重写，与「不造副本」一致。

**保留窗保护是需求，不是代价（2026-11-17 02:32）**

需求 `CONTEXT-COMPACTION.md` §5 写的是「保留的两轮跳会话恢复后仍在——重启不改变这条边界；保留窗保护它们不被旧输出回收」，`SESSION.md` §2 却在下面写了一段「代价落在保留窗上」把它豁免掉。那是设计没做到，不是可以记成代价的事。本批内修掉：重启后 `retentionWindowStart` 仍须定位保留窗那两轮，压缩切点与 prune 保护尾照常收紧。身份账的恢复方式由设计席定；约束是不得按 `data.turns` 另造对象——那不是线上那批。

**保留窗豁免 `shrinkOversized`（2026-11-17 02:32）**

「最近两轮的工具调用与结果原样留在机读线上」与「无中段时 `shrinkOversized` 截断整条线上的超长 user/tool 消息」正面冲突，保留窗优先：`shrinkOversized` 只作用于保留窗之前那一段，保留窗内一条不改。代价是保留窗内一条超大工具结果会整条留在线上，直到该轮离开保留窗——这正是「原样」二字的含义，不另设例外。

**本轮 fix 范围（派 eng-designer，round=fix）**

修 §3 轮次 7 的 12 条（1–4 为 🔴，5–11 为 🟡，12 为 🔵）。评审的 `Suggestion` 列是建议，执行者是设计席，12 条全部采纳。上面两条裁定的位置：第 2 条是第 1 条的裁断（保留窗优先，`shrinkOversized` 让路）；第 1 条是第 5 条的正解（不再写「代价」，改成满足）。逐条按编号报告：编号 → 改动（文件路径 + 确切文字）。

本轮不做：① 不动代码，`thincoder-core/**` 一字不改；② 不动需求档，`docs/core/requirements/**`；③ 除上述 12 条与两条裁定外不自行加内容、不顺手改别的段。

**保留窗起点按结构定位，不按对象身份（2026-11-17 02:38）**

`retentionWindowStart` 现在靠 `_turnFoldMarks` 里的对象 + `history.indexOf` 换下标，重启后账空就是 `history.length`。这是旧机制的残留：旧线上是 `turnRecordMessages` 投影造的新对象，跟 `turns` 里的轮记录对不上，只能按身份认。新机制下线上就是原始消息，「哪几条属于哪一轮」是结构信息，不该靠运行期对象身份。

改法：让轮边界在消息上可判（每条消息带它所属的轮，或轮起点可识别），`retentionWindowStart` 从线上结构推出保留窗起点，重启与否都成立。`_turnFoldMarks` 不再承担这个职责。

一个必须处理的事实：线上 `role === "user"` 的不全是用户输入——压缩注记与 workState 注入也是 user（`context.mjs` 那几处 push）。所以「往前数两个 user」不能直接当轮边界，注入面要与真实轮起点可区分。

- **已定决定**：从本批之前的旧槽装回的线仍是旧形态（无 `turn`、带 `[Task state]` 行与工具切片），此项接受，不按缺陷追；此后新建会话与其槽必须完全符合本批规则 · 时间：2026-11-17 02:47

- **已定决定**：`thincoder-core/escape.mjs` 进 §2 机读清单（第十档），`stripLocalMessageFields` 的剥离条件加 `turn`，行数复核命令同步该档。核实依据：该函数现状条件是 `("transient" in m || "ts" in m)`，只认这两个键；只带 `turn` 的消息整条原样返回，`turn` 随请求发出，严格 OpenAI 兼容服务端会对消息级未知 key 报 `Extra inputs are not permitted`。本批的保留窗定位全建在 `turn` 上，这一档不在实现席的文件域内就不会被碰 · 时间：2026-11-17 02:48

- **已定决定**：`CONTEXT-COMPACTION.md` §1.1 的「`turn` 不上发送线：`stripLocalMessageFields`……剥掉它」一句改写成目标态（本批把 `turn` 加进该剥离点），不得写成已存在的事实——设计档是目标态，把待做的改动写成现状，实现席读到会以为不用动 · 时间：2026-11-17 02:48

- **本轮 fix 范围（round=fix，只做这三处，其余不动）**：① 机读清单补 `escape.mjs` 一行（含分拆方案与实跑行数）；② §2「行数复核与函数档位」的 `node -e` 命令文件清单同步加该档，与表逐行一致；③ 上述 §1.1 那一句改目标态。不重开 #18 那 12 条、不另找新问题、不动 §3–§6、不动台账、不改旧槽迁移叙述

- **已定决定**：`docs/core/standards/CODE-TIER.md` 的档位判据（函数 50 ∥ 100 ∥ 300、文件 500 ∥ 800）**不作本批任何裁量依据**。该套判据由主 agent 2026-09-05（提交 `61a5d1cb`）自行推导写入，非用户裁定；主 agent 2026-11-17 自认 · 时间：2026-11-17 02:56

- **已定决定**：`applySession`（140 行）∥ `saveSession`（101 行）本批**不拆**。理由与本批无关的档位条款无关：本批不改这两个函数的语义，把它们卷进改动面只扩大评审面与回归面 · 时间：2026-11-17 02:56

- **已定决定**：§2 与设计档中凡以 `CODE-TIER.md` 为依据的表述（函数档位结论、`applySession` ∥ `saveSession` 的上抛），改为只写读数、不引该档为判据；§2 的档位表保留是为了给收口门提供读数，不是因为该档能裁什么 · 时间：2026-11-17 02:56

- **本轮 fix 范围（round=fix，只做这两件）**：① 清 `CODE-TIER.md` 作依据的表述——§2「上抛项」里 `applySession` ∥ `saveSession` 那条整段删除（本批不拆已定，无待裁项）；§2「行数复核与函数档位」里以该档为判据的措辞改为只报读数；设计档如引该档为判据同改。② 补一条验收与一条单测：判 `stripLocalMessageFields`（`thincoder-core/escape.mjs`）对带 `turn` 的消息返回的对象不含 `turn`。失败侧 = 改前该输入返回的对象里 `turn` 仍在（现状条件是 `("transient" in m || "ts" in m)`，只带 `turn` 的消息整条原样返回）。这条在本批改动面内，缺它则 `turn` 漏到服务端这一路无人守。不重开 #18 那 12 条、不动 §3–§6、不动台账、不改旧槽迁移叙述

- **已定决定**：`docs/core/standards/CODE-TIER.md` 保留、不处置——文档不删、数值不改、`batch-tier-gate` 与提示词不动。本批只在「不作裁量依据」这一层与它切开，历史批档的引用不回溯 · 时间：2026-11-17 02:57

- **自动推进**：范围 = 本批全链（第 2 轮设计评审 → 评审意见处置 → 实现轮 → 集成复跑 → 收口）。依据 = 用户 2026-11-17 02:58 的批级授权 · 时间：2026-11-17 02:58

### 评审 #22 裁定（第 2 轮，2026-11-17 03:05）

第 2 轮判 changes-required（🔴4 · 🟡5 · 🔵1）。下列十条主 agent 逐条裁定为「接受」，由设计席按编号修、按编号报。

| # | 严重度 | 裁定 |
|---|---|---|
| 1 | 🔴 | `CONTEXT-COMPACTION.md` §1.2 三句改成副本的真实读者（人读回查 ∥ 端侧恢复）；预算值、双端截断形态、终止规则不动 |
| 2 | 🔴 | `SESSION.md` §2 检查点行改成按 `turn` 判；删掉指向已删身份账的说法 |
| 3 | 🔴 | 先核实九处注入器的真实调用，再定 `turn` 标注落点：该轮消息带、机制注入不带，二者兼顾。因该决定新增或改写的档一并补进机读清单与行数命令 |
| 4 | 🔴 | `thincoder-core/agent/run-start.mjs` 补进机读清单与行数命令，处置与理由写明 |
| 5 | 🟡 | RTM delta 扩到 `CLI 1` 目的行、1-3 与 1-5 两行、节注回指标题；写明两条用例服务的需求 |
| 6 | 🟡 | 标注入口给名字，按三问格式答（位置 ∥ 名字 ∥ 谁调） |
| 7 | 🟡 | `coveredTurnCount` 补一条验收 + 一条单测，带失败侧 |
| 8 | 🟡 | 清理 no-op 分支给复现命令（三步造场景），保留该分支 |
| 9 | 🟡 | A5 的 grep 集补 `_turnPending` ∥ `_turnFoldMarks`；载体档补进清单并清干净 |
| 10 | 🔵 | 单测编号重排，与验收行引用一致 |

本轮不做：不重开首轮 12 条；不动 `docs/core/requirements/**`；不动 `thincoder-core/**` 与 `test/**` 实文件；不动 §3–§6 与台账；不改已定四条裁定（`turn` 坐标 ∥ `shrinkOversized` 射程 ∥ 旧槽迁移边界 ∥ `turn` 不上发送线）。

## §2 批次任务与设计（eng-designer）
**状态行**：设计完成

**本批条目（覆盖）**

- 台账 #2516（requirement · board core · 归批）：机读线整条落到槽里、整条装回。
- 保存面 ∥ 恢复面（已落地，本批方向不变）：槽 `contextHistory` = 保存当刻 `agent.history` 本身；`applySession` ∥ `sessionReading` 逐条装回。
- 成形面（本批重做）：跨轮只删工具调用与配对结果，其余原对象原序原文；工具调用只在最近两轮保留。
- 保留窗内两轮：工具调用与结果原对象、原文、原顺序留在线上，不裁、不移、不重写。
- 保留窗身份（本批重做，§1 的 02:32 两条裁定）：轮归属是线上消息自带的 `turn`，起点与清理重启前后同一套判据；`shrinkOversized` 让路、不进保留窗。
- 线上不出现任何机制合成的消息：没有状态行、没有摘要式副本、没有截断重写；`[Task state]` 一族随四段式一起从线成形退场。
- 两道预算与 `TOOL_PROCESS_WINDOW` = 2 维持现状，但只落在 `turns.toolProcess` 这份记录副本上（人读回查与端侧的机器面），不再改线上原文。`FOLD_HINT_TOKENS` ∥ `protectFrom` ∥ `buildTurnTaskState` ∥ `taskStateText` ∥ `TASK_STATE_MARK` 同样维持现状。
- `turns.taskState` 照旧生成落盘（人读回查、端侧恢复），本批不删不改。
- 验收判据 = 装回的数组与存进槽的那条线同长 ∥ 同序 ∥ 逐条同内容；不是「内容大致相同」，也不是「压缩收益保住了」。
- 范围纪律：机读线整条存、整条装回，线上原来有什么装回来就是什么——不设计任何补注入逻辑，不把装回的线当缺件。

**设计档落点**

- `docs/core/design/CONTEXT-COMPACTION.md` §1.1：线成形的唯一出处——清理动作、保留窗两轮不动、`turn` 坐标、线上无合成消息、`shrinkOversized` 让路这条边界。
- `docs/core/design/CONTEXT-COMPACTION.md` §1.2：两道预算只约束 `turns.toolProcess` 副本；移出说明行只在副本里，不上线；保留窗起点的取法与三类残留。
- `docs/core/design/CONTEXT-COMPACTION.md` §4 ∥ §5.1 ③ ∥ §7.2 ∥ §10：降级链让路保留窗、合格集三类状态、验证清单。
- `docs/core/design/CONTEXT-COMPACTION.md` §6 ∥ §6.1：覆盖条数按 `turn` 判；`SUMMARIZE_PROMPT` 与 `COMPACTION_PREFIX` 的引文按现行句写。
- `docs/core/design/SESSION.md` §2 ∥ §10：`turn` 坐标、重启不改变保留窗边界、`toolProcess` 是裁剪副本；验证句随动。

**机制设计：跨轮清理（本批唯一改动）+ 整条落槽与装回（不变）**

成形面（`thincoder-core/context-push.mjs` ∥ `thincoder-core/context.mjs` ∥ `thincoder-core/agent/turn-projection.mjs` ∥ `thincoder-core/agent/turn-tool-process.mjs` ∥ `thincoder-core/context-degrade.mjs`）：

1. 轮归属的落点（三问）：位置 = `thincoder-core/context-push.mjs`，紧邻 `pushReal`；名字 = `pushTurnReal(agent, msg)`——先挂 `turn = agent._turns.length`（在跑的那一轮在 `_turns` 里的下标），再调 `pushReal` 双写两线、打 `ts`。
2. 谁调 = 四处写本轮自己消息的地方：`agent/setup.mjs` 的 `prepareRun`（用户输入）、`agent/turn-loop.mjs`（助手文本与 `tool_calls`）、`agent/record-results.mjs`（`tool` 结果与图像注入）、`agent/completion.mjs`（各分支助手回复）；`context.mjs` 的转口行加一个名字。
3. 机制注入不带 `turn`，九类已逐类核过真实调用（一）：压缩注记与占位、任务表 ∥ plan 提醒 ∥ 工作状态块由 `context.mjs` 的 `applyCompression` ∥ `reinjectAfterCompaction` 直推 `agent.history`。
4. （二）：环境 ∥ peer ∥ 时间 ∥ 端注入提醒与文档 ∥ 记忆注入在 `agent/setup.mjs`（`pushEnvStateReminder` ∥ `pushPeerReminder` ∥ `pushInjections` ∥ 时间行 ∥ `_pendingReminders`）；域文本与消化账目要求行在 `agent/run-start.mjs`。
5. 异步结果注入另成一类：`injectAsyncResult` ∥ `injectConsultResult` 与各异步族注入器（`agent-tools/` 下的 `subagent-async.mjs` ∥ `consult.mjs` ∥ `bash-async.mjs` ∥ `browser-async.mjs` ∥ `async-settle.mjs` ∥ `parent-channel.mjs` ∥ `advisor-async.mjs` ∥ `async-discard.mjs` ∥ `ssh-session.mjs`）走 `pushReal`、不走 `pushTurnReal`。
6. 它们两线都留档、是真实消息，但不属于任何一轮，因此不带 `turn`。判据是入口不是消息形态（端侧队列交来的下一步输入同理）。
7. 第 k 轮完成登记时（`registerCompletedTurn`），第 k−2 轮离开保留窗：取线上 `turn` 等于它的消息，`assistant(tool_calls)` 与按 `tool_call_id` 配对的 `tool` 结果删掉；该轮其余消息原对象、原顺序、原文本。
8. 混合消息（带文本 + `tool_calls`）⇒ 就地换成 `{ role, content }`，文本逐字不变；配对结果整条删。
9. 半可定位：调用已不在线上而结果还在 ⇒ 结果照删；只有调用而结果不在 ⇒ 调用照删。一条都取不到 ⇒ 不删、`logEvent` 记一行，线一条不动，后续轮次按各自 `turn` 照常清理。
10. 中止 ∥ 异常不登记的那一轮，其消息带的下标被下一轮复用：两段共享一个坐标，清理与保留窗按这个坐标判，不另立一套。
11. `turn` 是本地字段：`stripLocalMessageFields`（`escape.mjs`）在格式分发前剥它，与 `ts` ∥ `transient` 同一处、四张发送面共同经过。起点与清理都按它读，不靠运行期对象引用。

no-op 分支（第 9 条的后半）保留。三步复现：① 造 agent，`history` 里推第 1 轮用户输入与一次调用+结果（带 `turn: 0`），`registerCompletedTurn` 登记第 1 轮；② 把第 1 轮那几条从 `history` 删掉（等价 `applyCompression` 把中段换成注记）；③ 再登记第 2、3 轮——第 3 轮登记时第 1 轮离开保留窗。

读数 = 线前后逐字相等（零删除）、不抛；第 2 轮随后离开窗口时照常删得掉（本批单测 15）。

身份账整体退场：`_turnFoldMarks` ∥ `registerFoldMarks` ∥ `turnFoldPlan` ∥ `applyTurnFold` ∥ `applyTurnProjection` ∥ `_turnPending` ∥ `dropToolProcessFromLine` 删；`retentionWindowStart` 与 `coveredTurnCount` 改按 `turn` 读。

载体一并清干净（一）：`agent/run-start.mjs` 删 `applyTurnProjection` 的导入与那一次调用（注释块同删），`findTurnStartIndex` ∥ `createTurnLedger` 照旧；`thincoder-core/agent.mjs` 与 `thincoder-vscode/src/agent/setup.mjs` 的初始化键 `_turnPending` 删。

载体一并清干净（二）：`session-lifecycle.mjs` 两处 `_turnPending = null` 与两处 `_turnFoldMarks = []` 删；`thincoder-vscode/src/agent/agent-state.mjs` 的赋值与注释删；`thincoder-vscode/test/2026-11-06-vsc-turn-save-slots.test.mjs` 的键清单删掉这两个名字。

`shrinkOversized`（`thincoder-core/context-degrade.mjs`）射程止于 `retentionWindowStart(agent)` 之前：保留窗内一条不改（§1 的 02:32 裁定）。

依据：`依据 thincoder-core/escape.mjs「if (m && typeof m === "object" && ("transient" in m || "ts" in m)) {」`（本地字段的剥离点只有这一处，`turn` 加进同一处）。

依据：`依据 thincoder-core/provider/core.mjs「messages = stripLocalMessageFields(messages)」`（格式分发之前、四条发送面共同经过的那一处）。

依据：`依据 thincoder-core/agent/turn-tool-process.mjs「const gone = new Set(Array.isArray(record?.toolProcess) ? record.toolProcess : [])」`（现行摘除按副本认对象；副本与线上原文分离后它指不到任何线上对象，故删）。

依据：`依据 thincoder-core/agent/turn-projection.mjs「const expiring = agent._turns[agent._turns.length - TOOL_PROCESS_WINDOW] ?? null」`（离开保留窗那一刻已有接缝，清理挂在它上面）。

依据：`依据 thincoder-core/session.mjs「const contextHistory = (Array.isArray(agent.history) ? agent.history : []).filter((m) => !isLegacyTransient(m))」`（保存面已是线上的那条线本身）。

**机制设计：机读线整条落槽、整条装回**

保存面（`saveSession`，`thincoder-core/session.mjs`）：

- `contextHistory` = `agent.history` 逐条原文，只滤 `isLegacyTransient`（v1 老注入）；`transient` 标记的消息也在——它只影响人读线落盘（`legacyHistory` 才滤它），机读线上本来就在，滤掉装回来就不是同一条。VSC 端 `keepMachine` 已是这条口径（`依据 thincoder-vscode/src/extension/panel-session-write.mjs「const keepMachine = (m) => !isLegacyTransient(m)」`），两端从此同义。
- `turns` ∥ `compactCheckpoint` 照旧写：前者是轮记录（人读回查、VSC `agent-state.mjs` 恢复 `_turns`、覆盖账的起点），后者是压缩状态。两者都不再参与机读线的恢复。
- `activeRaw` 键删除：唯一读者是 `restoreMachineFromTurns`，而在途段现在就在线上，再存一份是同一段的第二个副本。存量槽里残留该键，无读者，随下次保存消失。
- `session-store.mjs` 不改：`fields` 是通用键值面，`contextHistory` 由 `saveProjectedSlot` 的既有形落盘。

恢复面（`applySession`，`thincoder-core/session-lifecycle.mjs`；`sessionReading` 同一顺序同一步）：

1. `contextHistory` 非空 ⇒ 机读线 = 它（同样只滤 `isLegacyTransient`）。
2. 否则 ⇒ `history`（`stripTruncatedToolArgs` 剥被 `slimForDisplay` 截断的 tool 参数）。
3. 装线前照旧过一道 `mergeAdjacentAssistantEchoes`（D-CC18 ∥ D-CC19，跨端同款；干净输入返回同一引用）。
4. `_turns` = `normalizeSlotTurns(data.turns)`；`_compactCheckpoint` = 槽值。保留窗起点与覆盖条数不播种、也不重建任何账：它们按线上消息的 `turn` 现读（§1 的 02:32 裁定），线与字段一起装回。

保留窗这条边界重启后照旧成立：压缩切点与 prune 保护尾继续为保留窗收紧，更早轮次的调用与结果在轮登记那一刻照常离开线上。`CONTEXT-COMPACTION.md` §1.2 ∥ §7.2 的保护因此不带「本进程内已折叠过至少一轮」的限定语；§5.1 ③ 的合格集空集状态仍是三类，成员换成：已登记轮不足窗宽 ∥ 本批之前的旧槽（消息上没有 `turn`）∥ 窗内那几轮在线上一条不剩。台账 #2519 记的那条代价本批不再成立，请主 agent 核销该行。

依据：`依据 thincoder-core/session.mjs「const contextHistory = (Array.isArray(agent.history) ? agent.history : []).filter((m) => !isLegacyTransient(m))」`（保存面存的已是线上那条线本身；本批不动这条）。

依据：`依据 thincoder-core/context.mjs「agent._compactCheckpoint = { note, turnsCovered }」`（压缩只把注记与一个条数交给保存面，线本身没有落点）。

**受影响文件（机读清单）**

```text
| 档 | 分拆方案 | 行数 |
|---|---|---|
| thincoder-core/agent/turn-projection.mjs | —（净删 `turnFoldPlan` ∥ `applyTurnFold` ∥ `registerFoldMarks` ∥ `applyTurnProjection` ∥ `_turnPending`；`coveredTurnCount` 改按 `turn` 读） | 310 |
| thincoder-core/agent/turn-tool-process.mjs | —（删 `dropToolProcessFromLine`；`retentionWindowStart` 改按 `turn` 读） | 168 |
| thincoder-core/context-push.mjs | —（新增 `pushTurnReal`：轮内消息的 `turn` 标注入口，紧邻 `pushReal`） | 51 |
| thincoder-core/context.mjs | —（转口行加 `pushTurnReal`，无新逻辑） | 398 |
| thincoder-core/context-degrade.mjs | —（`shrinkOversized` 射程止于保留窗起点） | 109 |
| thincoder-core/session.mjs | —（保存面已落地，无新符号） | 288 |
| thincoder-core/session-lifecycle.mjs | —（恢复面第 4 步：不播种账，起点与覆盖按 `turn` 现读；两处 `_turnFoldMarks = []` 与两处 `_turnPending = null` 删） | 475 |
| thincoder-core/escape.mjs | —（`stripLocalMessageFields` 的剥离条件取 `transient` ∥ `ts` ∥ `turn`，无新符号） | 152 |
| thincoder-core/agent/run-start.mjs | —（删 `applyTurnProjection` 的导入与那一次调用；`findTurnStartIndex` ∥ `createTurnLedger` 照旧） | 211 |
| thincoder-core/agent/setup.mjs | —（`prepareRun` 的用户输入改走 `pushTurnReal`） | 315 |
| thincoder-core/agent/turn-loop.mjs | —（助手文本与 `tool_calls` 改走 `pushTurnReal`） | 342 |
| thincoder-core/agent/record-results.mjs | —（`tool` 结果与图像注入改走 `pushTurnReal`） | 211 |
| thincoder-core/agent/completion.mjs | —（各分支助手回复改走 `pushTurnReal`） | 212 |
| thincoder-core/agent.mjs | —（初始化键 `_turnPending` 删） | 125 |
| thincoder-vscode/src/agent/agent-state.mjs | —（`_turnPending` 赋值与注释删） | 178 |
| thincoder-vscode/src/agent/setup.mjs | —（初始化键 `_turnPending` 删） | 329 |
| thincoder-vscode/test/2026-11-06-vsc-turn-save-slots.test.mjs | —（键清单删掉 `_turnPending`） | 398 |
| docs/batches/2026-11-17-machine-line-snapshot.test.mjs | — | 207 |
| test/integration/anthropic-tool-roundtrip.test.mjs | —（`CLI 1-3` 夹具扩到三轮） | 179 |
| test/integration/turn-history-projection.test.mjs | —（`CLI 1-5` 断言改写） | 228 |
```

新增面 = 一个新符号（轮内消息的 `turn` 标注入口，落在 `context-push.mjs`）+ 一处剥字段（`stripLocalMessageFields`）；其余全是删与改调用点——`turn-projection.mjs` 删 `machineLineForSlot` ∥ `restoreMachineFromTurns` ∥ `harvestActiveRaw` ∥ `activeTurnRaw`。

**行数复核（读数，供收口门）**

- 量法单源 = `countContentLines`（`thincoder-core/agent-tools/batch-tier-gate.mjs`；它按换行切分、弹掉末行换行产生的那个空尾段，本文读数即按它量）。复核命令在仓根跑，文件清单与本表逐行一致：

```bash
node -e "const fs=require('node:fs');import('./thincoder-core/agent-tools/batch-tier-gate.mjs').then(({countContentLines})=>{for(const f of ['thincoder-core/agent/turn-projection.mjs','thincoder-core/agent/turn-tool-process.mjs','thincoder-core/context-push.mjs','thincoder-core/context.mjs','thincoder-core/context-degrade.mjs','thincoder-core/session.mjs','thincoder-core/session-lifecycle.mjs','thincoder-core/escape.mjs','thincoder-core/agent/run-start.mjs','thincoder-core/agent/setup.mjs','thincoder-core/agent/turn-loop.mjs','thincoder-core/agent/record-results.mjs','thincoder-core/agent/completion.mjs','thincoder-core/agent.mjs','thincoder-vscode/src/agent/agent-state.mjs','thincoder-vscode/src/agent/setup.mjs','thincoder-vscode/test/2026-11-06-vsc-turn-save-slots.test.mjs','docs/batches/2026-11-17-machine-line-snapshot.test.mjs','test/integration/anthropic-tool-roundtrip.test.mjs','test/integration/turn-history-projection.test.mjs'])console.log(f,countContentLines(fs.readFileSync(f,'utf8')))})"
```

- 本批改动前实测（2026-11-17 03:14，仓根，同一 `node -e`，清单与上表逐行一致）：`turn-projection.mjs` 310 · `turn-tool-process.mjs` 168 · `context-push.mjs` 51 · `context.mjs` 398 · `context-degrade.mjs` 109 · `session.mjs` 288 · `session-lifecycle.mjs` 475 · `escape.mjs` 152 · `run-start.mjs` 211 · `agent/setup.mjs` 315 · `turn-loop.mjs` 342 · `record-results.mjs` 211 · `completion.mjs` 212 · `agent.mjs` 125 · vsc `agent-state.mjs` 178 · vsc `setup.mjs` 329 · vsc 用例档 398 · 本批单测 207 · 两个集成用例档 179 ∥ 228。二十档全部 ≤ 500，最大一档 `session-lifecycle.mjs` 475 只改几处取用；本批不拆分任何一档。
- 函数面读数（量法 = 从 `export function` 起到其闭合 `}`，含注释行；本批改动前，2026-11-17 02:57 实测）：`retentionWindowStart` 15 ∥ `coveredTurnCount` 15 ∥ `shrinkOversized` 37 ∥ `stripLocalMessageFields` 9。`coveredTurnCount` 本批换判据不换规模（仍是从检查点条数起逐轮问一轮）。新增的 `pushTurnReal` 按设计只做两件事——挂一个字段、转手给 `pushReal`。既有 `applySession` 140 ∥ `saveSession` 101 本批不拆（§1 2026-11-17 02:56 已定：本批不改这两个函数的语义）。

**测试覆盖（本批单测，收口删除）**

`docs/batches/2026-11-17-machine-line-snapshot.test.mjs`，跑 `node --test docs/batches/2026-11-17-machine-line-snapshot.test.mjs`（`docs/core/design/TESTING.md`「测试入口与门禁」：批次单元测试由 `node --test <档>` 直达，不进入仓根集成收集面），断言：

1. 一模一样：压缩过的 agent 保存后取槽，`JSON.stringify(槽.contextHistory)` 与保存当刻 `JSON.stringify(agent.history)` 逐字相等（含 `transient` 消息）；用该槽 `applySession` 后，`JSON.stringify(agent.history)` 与它逐字相等。
2. 摘要过的轮不重装：装回后 `agent.history.length` 等于保存时（压缩后）的长度、首条是摘要注记；槽里另塞一轮只存在于 `turns` 的记录，装回的线上也不出现它。
3. 旧槽回退：`contextHistory` 缺 ∥ 空 ⇒ 用 `history` 播种（tool 参数剥截断），不抛。
4. 压缩状态播种：槽带 `compactCheckpoint` ⇒ `_compactCheckpoint` 等于槽值；不带 ⇒ `null`。
5. 保存面不再写 `activeRaw`：保存后槽里无该键。
6. 保留窗不动、更早轮次清理：造四轮（每轮一次工具调用），第 3 轮登记后第 1 轮、第 4 轮登记后第 2 轮的 `assistant(tool_calls)` 与配对 `tool` 结果已不在线上；第 3 ∥ 4 轮逐字仍在且对象引用不变；纯问答轮只剩请求与回复。
7. 混合消息留文本：一条 assistant 同时带文本与 `tool_calls` ⇒ 清理后线上那条是 `{ role, content }`，文本逐字等于原文本，配对结果整条消失。
8. 其余消息原对象：清理后线上对象引用与清理前同一批（`Object.is` 抽检），唯一例外是单测 7 那一处替换；线上无任何机制追加的消息。
9. 打开态读数同序：同一槽的 `sessionReading` 读数等于把装回的那条线交 `historyPercent` 读出的值；把单测 2 那个只存在于 `turns` 的轮塞回槽里，读数不变（不回到重启前的高度）。
10. 保留窗起点重启后仍取得出：保存一个已压过、带 `turn` 字段的槽，`applySession` 后 `retentionWindowStart(agent)` 等于保存当刻的值；同一槽把 `turn` 字段全部剥掉再装回，起点回落到 `history.length`（等价不收紧）。
11. 保留窗豁免 `shrinkOversized`：造一条超过 `OVERSIZE_CONTENT_LIMIT` 的保留窗内工具结果，跑降级链后原文逐字未变、`retentionWindowStart` 之前那条同类消息被截断。
12. `turn` 不上发送线：`stripLocalMessageFields`（`thincoder-core/escape.mjs`）收到带 `turn` 的消息，返回的对象上不含 `turn` 键（`{ role: "user", content: "x", turn: 3 }` 进 ⇒ 出对象 `"turn" in r === false`）；同时带 `transient` ∥ `ts` ∥ `turn` 的消息三个键全无；三个键都不带的消息按引用原样返回（`Object.is`）。失败侧 = 改前剥离条件只认 `transient` ∥ `ts`（`依据 thincoder-core/escape.mjs「if (m && typeof m === "object" && ("transient" in m || "ts" in m)) {」`），只带 `turn` 的消息整条原样返回，本条断言红。
13. 覆盖条数按 `turn` 判：造一个带 4 条 `_turns` 与 `_compactCheckpoint = { note, turnsCovered: 2 }` 的 agent，`history` = 注记 + 若干带 `turn: 2` ∥ `turn: 3` 的消息；切割点越过第 2 轮全部消息 ⇒ `coveredTurnCount(agent, cut)` 返回 3。失败侧 = 改前按 `_turnFoldMarks` 的对象身份判，账为空（重启后即如此）⇒ 返回 2，本条红。
14. 标注入口分开：`pushTurnReal(agent, { role: "user", content: "x" })` 推入的消息带 `turn = agent._turns.length`；同一 agent 上 `pushReal(agent, { role: "user", content: "y" })`（异步注入面）推入的消息不带该键；机制注入（`agent.history.push` 的提醒）也不带。失败侧 = 改前没有 `pushTurnReal`，两条消息都不带 `turn`，保留窗起点与清理取不到坐标，本条红。
15. 清理 no-op 三步复现：① 造 agent 推第 1 轮用户输入与一次调用+结果（带 `turn: 0`）并 `registerCompletedTurn`；② 把第 1 轮那几条从 `history` 删掉；③ 再登记第 2、3 轮。断言 = 线前后逐字相等（零删除）、不抛；随后第 2 轮离开窗口时它的调用与结果照常删掉。

**验收对照（每条可判，判者 = 读这段并跑上面命令的人）**

- A0 退出前与重启后一模一样：本批单测 1。唯一允许的差异 = 装线前的 `mergeAdjacentAssistantEchoes`（D-CC18 ∥ D-CC19 的 400 门）：只有盘上带着病态相邻 `assistant` 的线会被归并，干净线逐条同内容。
- A1 线上有什么装回什么：本批单测 1 ∥ 2。
- A2 摘要过的轮不重装：本批单测 2；同一槽经 `sessionReading` 的打开态读数也取自装回的那条线——重开压缩过的会话，百分比不回到压缩前的高度（本批单测 9）。
- A3 旧槽零回归：本批单测 3。
- A4 压缩状态仍随槽播种：本批单测 4。
- A5 错误的保存/恢复面已清除：`grep -rn "machineLineForSlot\|restoreMachineFromTurns\|harvestActiveRaw\|activeTurnRaw\|dropToolProcessFromLine\|registerFoldMarks\|turnFoldPlan\|applyTurnFold\|applyTurnProjection\|_turnPending\|_turnFoldMarks" thincoder-core thincoder-vscode thincoder-desktop test` 零命中（判据 = 删净，不是「另有新名」）；保存后的槽里也没有 `activeRaw` 键（本批单测 5）。
- A6 更早轮次只删工具调用与配对结果：造四轮（每轮一次工具调用），第 3 轮登记后第 1 轮只剩用户消息与助手文本，无 `tool_calls`、无配对 `tool` 结果、无任何追加行（本批单测 6）。
- A7 混合消息留文本：一条 assistant 同时带文本与 `tool_calls` ⇒ 线上剩 `{ role, content }`，文本逐字等于原文本，配对结果整条消失（本批单测 7）。
- A8 保留窗两轮不动：同一夹具下第 3 ∥ 4 轮在清理前后逐字相等、对象引用不变（本批单测 6）。
- A9 其余消息原对象：删除后线上对象引用与删除前同一批（`Object.is` 抽检），唯一例外是 A7 那一处替换（本批单测 8）。
- A10 保留窗起点重启后仍取得出：同一份已压缩的槽，重启前后 `retentionWindowStart` 相等；剥掉 `turn` 后回落到 `history.length`（本批单测 10）。这一条是需求 `docs/core/requirements/CONTEXT-COMPACTION.md` §5 的「保留窗保护它们不被旧输出回收」在重启面上的判据——满足，不是代价。
- A11 保留窗豁免 `shrinkOversized`：保留窗内那条超大结果原文逐字不变，窗起点之前的同类消息照常被截断（本批单测 11）。
- A12 本地字段 `turn` 不上发送线：`stripLocalMessageFields`（`thincoder-core/escape.mjs`）对带 `turn` 的消息返回的对象不含 `turn`；带 `transient` ∥ `ts` 的照旧剥净；三个键都不带的消息原样返回（本批单测 12）。失败侧 = 改前只带 `turn` 的消息整条原样返回，`turn` 随请求发出。判据出处 = `docs/core/design/CONTEXT-COMPACTION.md` §1.1「`turn` 不上发送线」。
- A13 覆盖条数不再靠运行期的对象账：账为空（重启后即如此）时，`coveredTurnCount` 仍越过「这一轮的消息都在切割点之前」的那些轮（本批单测 13）。失败侧 = 改前按 `_turnFoldMarks` 的身份判，账空即停在槽值。
- A14 轮归属的落点分开：`pushTurnReal` 推入的消息带 `turn`，`pushReal`（异步注入面）与机制注入推入的不带（本批单测 14）。判据出处 = `docs/core/design/CONTEXT-COMPACTION.md` §1.1 的落点段（位置 ∥ 名字 ∥ 谁调）。
- A15 清理 no-op 分支保留且线不动：三步场景（造轮 → 抹掉该轮消息 → 再登记两轮）下线前后逐字相等、不抛，后续轮次照常按各自 `turn` 清理（本批单测 15）。

**关键决策与被拒方案**

- 拒：`machineSnapshot = { covered, spans, line }` 那套（另起一个键、另配一套归一判据、另存一份轮区间）。要存的是同一份东西，却要多一个键、多一套判据、多一份账。整条线落 `contextHistory`，零新键、零判据。
- 拒：恢复时按 `turns` 重投影（今天这条路）。它就是 §1 记的病灶：`turnsCovered` 停住、重启把被摘要的轮整条装回来；而且重投影造的不是压缩那条线——注记后的占位、并入 `tail[0]` 的占位、回注的任务表 ∥ plan ∥ 工作状态块都不在投影里。
- 拒：装线前做配对收口（`harvestActiveRaw` 那两扫）。它改线，与 A0 冲突；它的来由是「在途段另存一份、装线前要修」，而在途段现在就在线上。发送面对 anthropic ∥ responses ∥ OpenAI 兼容三条路径已在发送前补占位结果、线本体不动，剩下的只有 google 分支未验（上抛项 1）。
- 拒：给线加「归一判据」（非空 ∥ 是数组 ∥ 跨度合法…）。`contextHistory` 的判据就是它自己：数组即线，非数组即缺；多一条判据就多一处把好线判成坏线的地方。
- 拒：保留窗起点沿用 `_turnFoldMarks` 的对象身份（跨槽存下标 ∥ 按 `data.turns` 重建账）。两张都是运行期引用：下标会随压缩重建与装线归并漂，重建出来的是另一次解析造的另一批对象，`history.indexOf` 全返回 −1（§1 的 02:38 裁定）。轮边界是数据本身的结构，改为消息自带的 `turn` 字段，重启前后同一套判据。
- 拒：把「保留窗重启后不收紧」记成代价。需求要求的是「保留两轮跳会话恢复后仍在」，记成代价等于拿设计没做到去豁免需求（§1 的 02:32 裁定）。
- 拒：删 `turns` ∥ `compactCheckpoint`。两者仍有读者（VSC `agent-state.mjs`、人读回查、下一回合压缩的起点）。本批清的是「用它们拼机读线」这条路，不是它们本身。

**上抛项（两条都已由主 agent 落台账，行号在此，不留在正文里无人接手）**

1. [知会][台账 #2517] 崩在工具批中途的尾不构成「首个请求必被 API 拒」：`assistant(tool_calls)` 已入线、工具结果未回时存下的线尾，装回来仍是它；发送面对空配对已有归一——`normalizeToolPairing`（`thincoder-core/provider/normalize.mjs`）给声明了却没有结果的 `tool_call` 合成占位结果、丢弃孤儿 `tool` 消息，线本体不动。
   - 三条分支在发送前都调它：`thincoder-core/provider/core.mjs` 的 anthropic ∥ responses ∥ 默认（OpenAI 兼容）三处 `messages = normalizeToolPairing(messages)`。`google` 分支不调它，Gemini 上游对悬空 `functionCall` 是否拒收**未验证**——#2517 收的就是这一项。
   - 本批不装「装线前配对收口」：它改线，与「装回逐条同内容」冲突（见关键决策）。google 那一路若要收口，落点在发送面的 google 分支，不在恢复面。
2. [知会][台账 #2518 ∥ #2519] 两行都落在 `coveredTurnCount` 与保留窗起点这一格，本批的改法各改了一半，请主 agent 复核后处置：
   - #2518（`discardedTurns` 重启后偏小）：起因写的是「账重启后为空 ⇒ 停在起点」。本批把覆盖判据改按 `turn` 读（§6），账不再参与 ⇒ 该起因不再成立；读数仍会停在「窗内那几轮在线上一条不剩」处，那是判据本身，不是缺陷。
   - #2519（保留窗重启后不收紧）：本批已按需求修掉，保留窗在重启后照常收紧；该行请核销。
   - 这一格本批加了两条断言，判的都是行为不是把某个值固化成语义：A13（覆盖条数不靠运行期对象账）、A10 ∥ A11（起点与截断边界）。

**RTM delta（`test/RTM.md`）**

- 新增故事 `CLI 57`「重启后装回的机读线与退出前逐条一致，摘要过的轮不再重装」，属册 `loop`；两个用例号先在索引立（`CLI 57-1` ∥ `CLI 57-2`，标题随用例落）；用例档 `test/integration/session-machine-line-restore.test.mjs`。
- `CLI 57` 的故事头节注（`test/rtm/loop.md` 按 `CLI 16` 的格式直接写）：需求回指 = `docs/core/requirements/SESSION.md` §1「存储与恢复」∥ `docs/core/requirements/CONTEXT-COMPACTION.md` §4「摘要与双线」；设计回指 = `docs/core/design/SESSION.md` §2「槽 JSON 与恢复」∥ `docs/core/design/CONTEXT-COMPACTION.md` §6「摘要与恢复」；交互组件 = 槽 `contextHistory` ⟷ 核 `saveSession`（写面）⟷ 核 `applySession` ∥ `sessionReading`（读面）⟷ CLI 状态行读数（`ctxCacheOf` → `status-line.mjs`）；进入口 = 真 CLI 里压过一次、关进程重开同一会话再问一句；两态（行序）= 57-1 正常 · 57-2 正常。
- 新增用例 `CLI 57-1`：真 CLI 里压过一次、关进程重开同一会话再问一句 ⇒ 重开后的机读线与退出前逐条一致，被摘要的轮不回来；保留窗那两轮的工具调用与结果仍在，且第二次压缩不回收它们。
- 新增用例 `CLI 57-2`：同一夹具下看状态行百分比 ⇒ 取自装回的那条线，不回到压缩前的高度（读数面与 `CLI 16` 同一个，本例管的是恢复后的取值）。
- 改写 `CLI 1` 的目的行与节注（`test/rtm/tooling.md`）：目的行现写「更早轮只留用户请求、最终回复与任务状态」，与需求 `docs/core/requirements/CONTEXT-COMPACTION.md` §5 相反——改成「更早轮删掉工具调用与配对结果、其余消息原序原样保留；线上不出现任务状态行」。
- `CLI 1` 节注两处同步：设计回指的标题按现行标题写（`docs/core/design/CONTEXT-COMPACTION.md` §1.1「轮次的跨轮成形」，现文写的是「轮次机读投影」，该标题已不存在）；交互组件保持本批落成后的面——`saveSession` ⟷ `applySession` ⟷ 槽 `contextHistory` ∥ `retentionWindowStart`，三个已删符号不再出现；进入口照旧。
- 改写 `CLI 1-3` 行（同档；用例 `test/integration/anthropic-tool-roundtrip.test.mjs`）：怎么算通过里「最近两轮的工具过程、最终回复与任务状态」改成「每一轮的用户消息与助手文本、最近两轮的工具过程；第 1 轮的工具调用与结果不在线上；线上没有任务状态行」。
- 改写 `CLI 1-5` 行（同档；用例 `test/integration/turn-history-projection.test.mjs`）：去掉「与任务状态」，改成「每一轮的用户消息与助手文本」；`[Task state]` 断言随本批一起改写——判「线上有该轮的用户请求与助手文本、且没有任何任务状态行」，保留窗那两轮的工具调用与结果原样在。
- 两条新用例各服务的需求写在这里：`CLI 57-1` 服务 `docs/core/requirements/CONTEXT-COMPACTION.md` §5「轮次边界的机读历史」（更早轮删工具调用与配对结果、其余原样、重启不改变保留窗边界）与 `docs/core/requirements/SESSION.md` §1「存储与恢复」；`CLI 57-2` 服务同一份需求 §5 的读数面——重开后的百分比取自装回的那条线。
- 删除：无。

**调查与先例线**

- 库内已查：`docs/core/design/CONTEXT-COMPACTION.md` §1.1 ∥ §1.2 ∥ §4 ∥ §5.1 ③ ∥ §6 ∥ §6.1 ∥ §7.2 ∥ §10、`docs/core/design/SESSION.md` §2 ∥ §5 ∥ §10、`thincoder-core/session.mjs`（`saveSession`）、`thincoder-core/session-lifecycle.mjs`（`applySession` ∥ `seedCompressionState` ∥ `sessionReading`）、`thincoder-core/agent/turn-projection.mjs`（待删函数与其导出 ∥ `coveredTurnCount`）、`thincoder-core/agent/turn-tool-process.mjs`（`retentionWindowStart` ∥ `dropToolProcessFromLine` ∥ `TOOL_PROCESS_*` 常量）、`thincoder-core/context-degrade.mjs`（`shrinkOversized` ∥ `pruneStaleToolOutputs`）、`thincoder-core/context-push.mjs`（`pushReal` 单点）、`thincoder-core/escape.mjs`（`stripLocalMessageFields`）、`thincoder-core/token-window.mjs`（`splitHistory` 的 `protectFrom`）、`thincoder-core/context.mjs`（`applyCompression` ∥ `SUMMARIZE_PROMPT` ∥ `registerCompletedTurn`）、`thincoder-core/history-window.mjs`（`isRealUserMsg`——它按前缀认机器行，认不出压缩注记，故不作轮边界判据）、`thincoder-core/session-store.mjs`（`saveProjectedSlot`）、`thincoder-vscode/src/extension/panel-session.mjs` ∥ `panel-session-write.mjs`、`test/RTM.md`（CLI 56 已占，57 为空号）∥ `test/integration/turn-history-projection.test.mjs`。
- 库内已查（本轮新增，核 `turn` 的落点）：`thincoder-core/agent/setup.mjs`（`prepareRun` 的输入推入与 env ∥ peer ∥ 端注入 ∥ 时间行 ∥ 待办提醒六处）∥ `agent/turn-loop.mjs` ∥ `agent/record-results.mjs` ∥ `agent/completion.mjs` ∥ `context.mjs`（`applyCompression` ∥ `reinjectAfterCompaction`）。
- 库内已查（本轮新增，核载体）：`agent.mjs` ∥ `thincoder-vscode/src/agent/setup.mjs` ∥ `thincoder-vscode/src/agent/agent-state.mjs` ∥ `thincoder-vscode/test/2026-11-06-vsc-turn-save-slots.test.mjs`；九个异步注入器按名核过调用面（清单见机制段第 5 条）。
- 先例：提交 `014d2f21` 之前的形（`contextHistory` 存的就是那条线，§1 历史沿革段），VSC 端至今按这条口径读槽；本批是把核拉回与它同义，不是另造一条线。这条先例只覆盖**保存 ∥ 恢复**两面；线成形那一面（11-13 ∥ 11-14 的四段式）没有可回退的先例，它是被作废的方向，不是先例。
- 台账已查：`ledger query`（cwd = 本仓）⇒ 同面在途行只有 #2516；#2517 ∥ #2518 ∥ #2519 是本批上抛后落的行；#2514 已核销，#2515 待讨论但面是历史批档落地核对，不在本机制上。
- 数据事实：§1 的盘上读数（`turnsCovered`=36 ∥ `turns`=834 ∥ `history` 38.9 MB ∥ `contextHistory` 11.3 MB）来自主 agent 实测，本席未复测（槽在用户数据目录，不属本仓）；设计不依赖任何具体数值。
- 外查 = B 类，两问逐条答：① 改动面有无外部面 = 无——本批改的是 `thincoder-core/agent/turn-projection.mjs` ∥ `agent/turn-tool-process.mjs` ∥ `context-push.mjs` ∥ `context-degrade.mjs` ∥ `session.mjs` ∥ `session-lifecycle.mjs` ∥ `escape.mjs` 七个仓内模块，加两份设计档与三份测试档；其中没有依赖清单 ∥ 锁文件 ∥ 上游 API 调用 ∥ 协议实现 ∥ 浏览器或设备驱动。② 结论面有无关于外部系统的断言 = 零——本批结论只说仓内代码行为（`saveSession` 写哪条线、`applySession` 从哪个键装回、`stripLocalMessageFields` 在哪一处剥字段、`normalizeToolPairing` 在哪三条分支被调用）；唯一涉及外部的一句是「Gemini 上游对悬空 `functionCall` 是否拒收」，本批未作断言、标 `未验证` 并落台账 #2517，设计不依赖它。

**本轮更正（§1 的 00:57 ∥ 01:00 两批更正，落笔 = 设计席）**

- §1 00:57 清单第 1、2 条已在上面落着，核对无待补：上抛项 1 已是更正后的 `[知会]` 形态（三条分支发送前归一、线本体不动、`google` 未验），关键决策「拒：装线前做配对收口」的尾句已随之改写，本段无「代价记在上抛项 1」。
- `docs/core/design/CONTEXT-COMPACTION.md` 更正五处，事实同一组：孤儿 `tool` 结果与声明了却没结果的 `tool_calls` 在归一分支上由发送面补齐或丢弃（`依据 thincoder-core/provider/normalize.mjs「History itself is left untouched.」`），不是「首个请求必 400」；`google` 分支不跑这条归一，上游是否拒收未验证。
  - §1.1 两处（只挑 `role === "tool"` 的后果、折叠只动一边的后果）、§1.2 两处（移出说明取 `user` 的理由、机读线形状约束那句）改为如实说法。
  - 断链按 D14 同轮清掉：§1.2 指向「§6 两支配对收口」的括号改指折叠规则本身；§10 的验收项「在途段尾端孤立的调用与结果的收口」是被删两支的验收项，一并删除。
- 规则本体未动：折叠仍以整组为单位，一条 `assistant(tool_calls)` 与它的全部 `tool` 结果一起进出机读线；改动只落在「只动一边会怎样」这句后果上。
- D14 预期残留 = 0，判据 = `grep "首个请求必 400\|配对收口" docs/core/design/CONTEXT-COMPACTION.md` 零命中（读数记在 §5 ∥ §6 的收口行，不搬进设计档）。
**§3 轮次 2 十条 fix（落笔 = 设计席，逐条对号）**

1. 🔴 档归属：`CONTEXT-COMPACTION.md` §1.2 的落槽路径两处重写（「裁剪与移出都做一次」与「槽里到底有什么」两条）——工具段在折叠那一刻随轮记录进机读线，保存面存的就是那条线本身，保存面与恢复面都不再投影 `turns`；§2「设计档落点」补 §1.1 ∥ §1.2 ∥ §7.2 三节。
2. 🟡 跨档断链：`CONTEXT-COMPACTION.md` §7.2 残留场景的回退条件改成「`contextHistory` 空、机读线由 `history` 播种的旧槽（`SESSION.md` §2 恢复顺序的回退项）」，步骤号不再出现；`SESSION.md` §2 的两步结构本身未动。
3. 🟡 RTM delta：改写项从「无」改为「`CLI 1` 的节注（`test/rtm/tooling.md`）」——交互组件换成本批落成后的面（`saveSession` ⟷ `applySession` ⟷ 槽 `contextHistory`）；A5 的 grep 判据范围加上 `test`。
4. 🟡 验收覆盖：单测补第 7 条（`sessionReading` 与装回的线同序）、A2 补对应判据、RTM delta 增 `CLI 57-2`；`SESSION.md` §2 补「打开态读数按同一顺序选线」，§10 验证句随动。
5. 🟡 协调项：上抛项 1 ∥ 2 各带台账行号 #2517 ∥ #2518，段首写明两条都已落台账、不留在正文里无人接手。
6. 🟡 验收边界：A0 写明唯一允许的差异 = 装线前的 `mergeAdjacentAssistantEchoes`（D-CC18 ∥ D-CC19 的 400 门）——只有盘上带着病态相邻 `assistant` 的线会被归并，干净线逐条同内容。
7. 🔵 勘查证据：「外查」改为两问逐条答（改动面外部面 = 无；结论面外部断言 = 零，唯一未验证项落 #2517，设计不依赖它）。
8. 🔵 命名：用例档改名 `test/integration/session-machine-line-restore.test.mjs`（同目录按主题命名，去掉书前缀），机读清单与 RTM delta 两处同改。
9. 🔵 验收缺口：单测 5 并入 A5 的判据（保存后的槽里无 `activeRaw` 键）。
10. 🔵 清晰度：`SESSION.md` §2 的「不在恢复时重建折叠身份账」理由换成不依赖投影面的说法（盘上只有消息的文本、没有身份；装回数组的对象是解析新造的，重建的账与线上对象一条也对不上），「只有新折叠才登记」这个结论不变。

十条之外未动：三面机制（保存面取哪条线 ∥ 恢复面怎么装 ∥ 删哪些符号）、用户已定的读法（整条装回、不补注入）、槽键集合（不新增）、`SESSION.md` §2 的两步结构、`test/` 下任何实文件（本轮只写 delta 描述）。

**§3 轮次 7 十二条 fix（落笔 = 设计席，逐条对号；含 §1 的 02:32 两条裁定与 02:38 裁定）**

1. 🔴 §4 与 §1.1 相撞（保留窗内的工具结果被 `shrinkOversized` 截断）：`CONTEXT-COMPACTION.md` §4 第 3 支删掉「保留窗内的工具结果按原文在线上…达到门槛的那几条落进这一支」，改成「**射程止于保留窗起点之前**：`retentionWindowStart(agent)` 之后的消息一条不改…代价写明：那一轮离开前，压缩可能因窗内那条大消息而无事可做，由越窗守卫如实报错（§5）」；§1.1 的「已知代价」段同步，并把「§4 的 shrinkOversized 不是这条的例外」整句换成「`shrinkOversized` 让路」。
2. 🔴 身份稳定性与「锚点被替换」的矛盾、以及半可定位的调用组没有结论：旧论证（「身份不随压缩重建数组而漂」「锚点那条消息被替换」）整段删除，换成结构性判据——§1.1 新增「轮归属是线上消息自带的坐标」等五段；半可定位的结论写死为「调用消息已不在线上而结果还在 ⇒ 结果照删…反过来只有调用而结果不在 ⇒ 调用照删」，一条都取不到 ⇒ 不删 + no-op 留痕。
3. 🔴 §1.2 仍在讲「整组移出机读线」「会把请求和槽一起撑大」「模型必须分得清」：§1.2 开头四段与预算表重写为副本语义（表头「越限时（只动副本）」；末段「线上那条不改：两道预算一道也不作用在 `agent.history`…线上唯一的截断面是 §4 的 `shrinkOversized`，它同样不进保留窗」），「相邻 `user` 因此不是这条线的新形状」改成「相邻 `user` 只出现在副本里，不上线」，终止规则里的「不在机读线上」改成「不在记录副本里」。
4. 🔴 RTM delta 漏了 `[Task state]` 断言所在的用例：`test/integration/turn-history-projection.test.mjs` 的 `CLI 1-5` 断言 `openedText.includes("[Task state]")`；§2 的 RTM delta 增「改写 `CLI 1-5`」（判「线上有该轮的用户请求与助手文本、且没有任何任务状态行」），并删掉「新增 / 删除：无」这一行的旧写法。
5. 🟡 `SESSION.md` §2 的「代价落在保留窗上」整段删除、改成满足：换成「保留窗起点不靠运行期的对象账…」与「重启因此不改变保留窗这条边界…」两段；§2 机制段的恢复面第 4 步改为不播种账、并写明重启后照常收紧；A10 ∥ 单测 10 落判据；上抛项 2 请主 agent 核销 #2519。
6. 🟡 §1.1 的「存在待折项、却在机读线上定位不到待折段 ⇒ 不折叠、清掉待折项」用的是四段式词汇：改成「那一轮该离开保留窗、却在机读线上一条它登记的消息都定位不到 ⇒ 不删、清掉这次清理项…」，可达场景句改成「带那一轮 `turn` 的消息已不在机读线上」。
7. 🟡 §6.1 两处「现行句」的引文与代码对不上：`SUMMARIZE_PROMPT` 与 `COMPACTION_PREFIX` 现在都已带着改写后的措辞，故段首句改成「现行 `SUMMARIZE_PROMPT` 把保真度分给在飞项…」、① 的引导句改成「判『是否已完成』的那一句（现行句，逐字）」、尾句段改成「现行尾句已把『缺什么去哪儿找』落成两个具名面」。
8. 🟡 行数复核命令的文件清单与改动面表不一致：机读清单补到九档，复核命令改成同一份清单（逐行一致），读数按 02:33 实测写（`turn-projection.mjs` 310 ∥ `turn-tool-process.mjs` 168 ∥ `context-push.mjs` 51 ∥ `context-degrade.mjs` 109 ∥ `session.mjs` 288 ∥ `session-lifecycle.mjs` 475 ∥ 单测 207 ∥ `anthropic-tool-roundtrip` 179 ∥ `turn-history-projection` 228），旧的「三档」表与旧读数行删除。
9. 🟡 「删 `dropToolProcessFromLine`」与「`turn-tool-process.mjs` 本批不改」相撞：机读清单把 `turn-tool-process.mjs` 与本批新触达的 `context-push.mjs` ∥ `context-degrade.mjs` 一并列上；「本批不改」那句连同 `turn-task-state.mjs` 等六档清单删除（保留窗、两道预算与 `protectFrom` 维持现状已在「本批条目」与 §1.1 ∥ §1.2 写明）。
10. 🟡 A6 与机制段的触发点对不上：A6 改成「造三轮（每轮一次工具调用），第 3 轮登记后第 1 轮只剩用户消息与助手文本」；单测 6 改成四轮并写明第 3 轮登记后第 1 轮、第 4 轮登记后第 2 轮离开线上、第 3 ∥ 4 轮逐字仍在且引用不变；A8 删掉「（现状口径，用户裁定前不改）」。
11. 🟡 先例线把「保存/恢复」的先例用到了「线成形」面：改成「这条先例只覆盖**保存 ∥ 恢复**两面；线成形那一面（11-13 ∥ 11-14 的四段式）没有可回退的先例，它是被作废的方向，不是先例」。
12. 🔵 「库内已查」漏了本轮实际读过的档：补 `agent/turn-tool-process.mjs` ∥ `context-degrade.mjs` ∥ `token-window.mjs`（另补 `context-push.mjs` ∥ `escape.mjs` ∥ `context.mjs` ∥ `history-window.mjs`）；`history-window.mjs` 一行写明它为什么不能当轮边界判据（`isRealUserMsg` 只排除 `[System reminder:` 前缀，认不出压缩注记）。

**02:38 裁定（保留窗起点按结构定位）的落法**

- `_turnFoldMarks` 整个退场：`registerFoldMarks` ∥ `turnFoldPlan` ∥ `applyTurnFold` ∥ `applyTurnProjection` ∥ `_turnPending` ∥ `dropToolProcessFromLine` 一并删。
- 轮归属改成消息自带的 `turn` 字段：轮内消息在进线那一刻标注（`context-push.mjs` 的标注入口），机制注入不标；`stripLocalMessageFields`（`escape.mjs`）在格式分发前剥掉它。
- `retentionWindowStart` 与 `coveredTurnCount` 都改按该字段读，重启前后同一套判据。
- 不用「数 `role === "user"`」推轮边界：线上 user 里混着压缩注记与工作状态注入。

**本轮不动**

- ① `thincoder-core/**` 一字不改（本轮只写设计档与 §2）；② 不动需求档 `docs/core/requirements/**`；③ 不动 `test/` 下任何实文件。
- ④ 不动保存面与恢复面取用的那条线（存线本身、逐条装回）；⑤ 槽键集合不新增——`turn` 是消息上的本地字段，不是新键。

**§3 轮次 8 十条 fix（落笔 = 设计席，逐条对号）**

1. 🔴 副本读者三处（`docs/core/design/CONTEXT-COMPACTION.md` §1.2）：切片首项那行从「是给模型的」改成「给读这份副本的人的（人读回查 ∥ 端侧 `_turns`——它不上机读线，模型读不到）」；巨量参数那句从「因此直达请求」改成「这份副本因此可越过 `TOOL_PROCESS_TURN_TOKENS`——读副本的人拿到的是完整的那一组，线上那条与请求面都不受影响」；载体那句补出读者（回查这条记录的人与端侧 `_turns` 恢复面）。预算值、双端截断形态、终止规则一字未动。
2. 🔴 `docs/core/design/SESSION.md` §2 的检查点行：`turnsCovered` 改成「压缩当刻算出的已覆盖条数，判据按线上消息的 `turn`（`CONTEXT-COMPACTION.md` §6），不按运行期对象身份」——指向已删身份账的说法整句删除。
3. 🔴 九类注入器逐个核过真实调用后，落点定为 `pushTurnReal(agent, msg)`（`thincoder-core/context-push.mjs`，紧邻 `pushReal`）：轮内四处消息带、机制注入与九族异步注入不带（异步注入走 `pushReal`）。设计档 §1.1 与机制段各写一次；因该决定新触达的 `context.mjs` ∥ `agent/setup.mjs` ∥ `agent/turn-loop.mjs` ∥ `agent/record-results.mjs` ∥ `agent/completion.mjs` 进机读清单与行数命令。
4. 🔴 `thincoder-core/agent/run-start.mjs`（211）进机读清单与行数命令，处置写明：删 `applyTurnProjection` 的导入与那一次调用（注释块同删），`findTurnStartIndex` ∥ `createTurnLedger` 照旧。
5. 🟡 RTM delta 扩到 `CLI 1` 的目的行、`1-3` ∥ `1-5` 两行与节注标题（现文「轮次机读投影」→ 现行「轮次的跨轮成形」），并写明 57-1 ∥ 57-2 各服务的需求。
6. 🟡 标注入口给了名字，三问齐：位置 = `context-push.mjs`，名字 = `pushTurnReal(agent, msg)`，谁调 = 四处写本轮消息的地方。
7. 🟡 `coveredTurnCount` 补单测 13 与 A13，带失败侧（改前按对象身份判、账空即停在槽值）。
8. 🟡 no-op 分支保留，机制段写了三步复现与读数（线一条不动、后续轮照常清理），并落成单测 15 ∥ A15。
9. 🟡 A5 的 grep 集补 `_turnPending` ∥ `_turnFoldMarks`；载体档 `thincoder-core/agent.mjs` ∥ vsc `src/agent/setup.mjs` ∥ vsc `src/agent/agent-state.mjs` ∥ vsc `test/2026-11-06-vsc-turn-save-slots.test.mjs` 全部进清单，清法逐档写明。
10. 🔵 单测编号重排为 1..15，验收行 A0–A15 的引用逐条对齐（原 6/8 与 7/9 的错位一并修正）。

依据：`依据 thincoder-core/context-push.mjs「export function pushReal(agent, msg) {」`（轮内入口紧邻它，标注后转手，不另开写缝）。

依据：`依据 thincoder-core/agent-tools/bash-async.mjs「pushReal(parent, {」`（异步注入族走 `pushReal`；同一形在 `subagent-async.mjs` ∥ `consult.mjs` ∥ `async-settle.mjs` 等九处各一）。

依据：`依据 thincoder-core/agent/run-start.mjs「  applyTurnProjection(agent)」`（删的就是这一行与它的导入）。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-17

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | `SESSION.md` §2 step 1 「它当时能发，装回来就能发」 × `CONTEXT-COMPACTION.md` §6 「首个请求必 400」；批档 §2 「装回来的也是它」 |
    | 2 | 🔴 | New | `CONTEXT-COMPACTION.md` §1.1 「不参与恢复」 × `SESSION.md` §2 「无 `turns` ⇒ 用 `contextHistory`」/「旧槽回退」 |
    | 3 | 🔴 | New | 批档 §2 「不连续 ⇒ `null`，该轮按「未装线」处理」；`SESSION.md` §2 「区间不连续 ⇒ `null`」 |
    | 4 | 🟡 | New | 批档 §2 A4「本批单测 4 通过」× 单测 4「坏快照（`spans` 越界 ∥ `line` 非数组）」 |
    | 5 | 🟡 | New | 批档 §2 「打开态读数 `sessionReading` 与 `applySession` 同序」；A0–A7 无该项 |
    | 6 | 🟡 | New | 批档 §2 「RTM delta」段；对照 `test/rtm/loop.md` CLI 56 节注「进入口 =」 |
    | 7 | 🟡 | New | 批档 §2 「新增符号落在 `turn-projection.mjs`」；对照 `CONTEXT-COMPACTION.md` §1.2 「按三问逐个回答」 |
    | 8 | 🟡 | New | `SESSION.md` §2 `covered` 行 × `CONTEXT-COMPACTION.md` §6 「覆盖边界在保存面按线本身量」 |
    | 9 | 🟡 | New | `session-lifecycle.mjs` 的 `applySession`、`session.mjs` 的 `saveSession`；`CODE-TIER.md` §3 「主动审视并提取有独立语义的子函数」 |
    | 10 | 🔵 | New | 批档 §2 「外查：…外部断言为零…⇒ B 类」 |
    | 11 | 🔵 | New | 批档 §2 「代价是槽里多存一条线」；§1 病灶读数 「约 38.9 MB」/「约 11.3 MB」 |
    | 12 | 🔵 | New | 批档 §2 机读清单 `test/integration/loop-machine-snapshot.test.mjs` |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 3 · 🟡 6 · 🔵 3 · 未标 0


### 轮次 2（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-17

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | `CONTEXT-COMPACTION.md` §1.2 「它挂在轮记录上、经 `turns` 投影落槽」 × §1.1 「落的就是线本身」；批档 §2 设计档落点只列 §6 |
    | 2 | 🟡 | New | `CONTEXT-COMPACTION.md` §7.2 「`SESSION.md` §2 恢复第 3 步」 × `SESSION.md` §2 「否则 ⇒ 由 `history` 播种」 |
    | 3 | 🟡 | New | 批档 §2 「改写：无。删除：无。」 × `test/rtm/tooling.md` CLI 1 「交互组件 = …」；A5 grep 范围不含 `test/` |
    | 4 | 🟡 | Unfixed (round 1 #5) | 批档 §2 「`sessionReading` 同一顺序同一步」；A0–A6 无该项；RTM delta 只有 CLI 57-1 |
    | 5 | 🟡 | New | 批档 §2 上抛项 「`google` 分支不调它…**未验证**」 ∥ 「该读数重启后偏小」；台账行只有 #2516 |
    | 6 | 🟡 | New | 批档 §2 「逐条同内容；不是「内容大致相同」」 × `SESSION.md` §2 「只有盘上带着病态相邻 `assistant` 的线会被归并」 |
    | 7 | 🔵 | Unfixed (round 1 #10) | 批档 §2 「外查：B 类——改动面 = 仓内会话槽读写与恢复，外部断言为零。」 |
    | 8 | 🔵 | Unfixed (round 1 #12) | 批档 §2 机读清单 `test/integration/loop-machine-snapshot.test.mjs` |
    | 9 | 🔵 | New | 批档 §2 单测 5 「保存面不再写 `activeRaw`」；A0–A6 无对应行 |
    | 10 | 🔵 | New | `SESSION.md` §2 「投影出来的对象从不在装回的线上」 |
    | P1 | 🔴 | Fixed | `SESSION.md` §2 「逐条原样装回：不从 `turns` 重拼、不从 `history` 补」；批档 §2 上抛项 1 以 `normalizeToolPairing` 取代原「400」断言 |
    | P2 | 🔴 | Fixed | `CONTEXT-COMPACTION.md` §1.1 「机读线的恢复源是槽里的 `contextHistory`——保存当刻那条线本身」；「不参与恢复」已不在场 |
    | P3 | 🔴 | Fixed | 批档 §2 关键决策 「拒：`machineSnapshot = { covered, spans, line }` 那套」——`spans` 非连续分支随机制删除 |
    | P4 | 🟡 | Fixed | 验收 A3 ↔ 单测 3 「`contextHistory` 缺 ∥ 空 ⇒ 用 `history` 播种（tool 参数剥截断），不抛」 |
    | P7 | 🟡 | Fixed | 批档 §2 「新增面 = 零个新符号：本批只删、只改调用点」 |
    | P8 | 🟡 | Fixed | `SESSION.md` §2 已无 `covered` 量法行；保存面量法不再两处并存 |
    | P9 | 🟡 | Fixed | 机读清单 `—（本批净删投影支与 marks 播种，新增 = 一处 `contextHistory` 选取…）`——两函数只减不增 |
    | P11 | 🔵 | Fixed | 批档 §2 「`activeRaw` 键删除」，不再有「槽里多存一条线」的代价 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 4 · 🟡 9 · 🔵 5 · 未标 0


### 轮次 3（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-17

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | `SESSION.md` §2 「按它重建的账与线上对象一条也对不上」 × `restoreMachineFromTurns` 「与装回线上的对象是同一批」/「line.push(...msgs)」/「marks.push(msgs)」 × `turnRecordMessages` 「工具段消息按**引用**发出」 × `retentionWindowStart` 「return earliest >= 0 ? earliest : history.length」 |
    | 2 | 🟡 | New | `CONTEXT-COMPACTION.md` 头注 「投影 ∥ 折叠 ∥ 恢复三面在 `turn-projection.mjs`」；批档 §2 设计档落点只列 §1.1 ∥ §1.2 ∥ §6 ∥ §7.2 |
    | 3 | 🟡 | New | 批档 §2 「新增用例 `CLI 57-1`：真 CLI 里压过一次…」× `test/rtm/loop.md` CLI 16 节注「需求回指 = …；交互组件 = …；进入口 = …」 |
    | 4 | 🟡 | New | 批档 §2 「跑 `node --test`」× `TESTING.md` 「`node --test docs/batches/<档>.test.mjs`」 |
    | 5 | 🔵 | New | `CONTEXT-COMPACTION.md` §1.2 「三处各裁一次只会得到三份互不相同的副本」 |
    | P1 | 🔴 | Fixed | `CONTEXT-COMPACTION.md` §1.2 「落槽路径只有一个方向——…保存面存的就是那条线本身…两向都不再按 `turns` 重投影」 |
    | P2 | 🟡 | Fixed | `CONTEXT-COMPACTION.md` §7.2 「`contextHistory` 空、机读线由 `history` 播种的旧槽（`SESSION.md` §2 恢复顺序的回退项…）」 |
    | P3 | 🟡 | Fixed | 批档 §2 「改写 `CLI 1` 的节注（`test/rtm/tooling.md`）」；A5 判据含 `test` |
    | P4 | 🟡 | Fixed | 批档 §2 单测 7 ∥ A2 ∥ `CLI 57-2`；`SESSION.md` §2 「打开态读数 `sessionReading` 按同一顺序选线」 |
    | P5 | 🟡 | Fixed | 批档 §2 上抛项 「[知会][台账 #2517]」∥「[知会][台账 #2518]」 |
    | P6 | 🟡 | Fixed | 批档 §2 A0 「唯一允许的差异 = 装线前的 `mergeAdjacentAssistantEchoes`」 |
    | P7 | 🔵 | Fixed | 批档 §2 「外查 = B 类，两问逐条答」 |
    | P8 | 🔵 | Fixed | 批档 §2 机读清单 `test/integration/session-machine-line-restore.test.mjs` |
    | P9 | 🔵 | Fixed | 批档 §2 A5 「保存后的槽里也没有 `activeRaw` 键（本批单测 5）」 |
    | P10 | 🔵 | Unfixed | `SESSION.md` §2 「盘上只有消息的文本、没有身份…一条也对不上」——形式已换，替换后的理由与代码相反（见本轮 #1） |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 2 · 🟡 8 · 🔵 5 · 未标 0


### 轮次 4（评审子代理）

**结算**：已签发（pass）· 2026-11-17

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | `SESSION.md` §2「`contextHistory` 是机读线本身」 × 同节「机读线（`contextHistory` 与 `turns`）」 |
    | 2 | 🟡 | New | 需求 `SESSION.md` §1「恢复机读历史时使用用户请求、最终回复和任务状态」 × 设计 `SESSION.md` §2「不从 `turns` 重拼」 |
    | 3 | 🟡 | New | `CONTEXT-COMPACTION.md` §1.2「按三问逐个回答」 × §6.1「`RULINGS_SHOWN` = 2」 |
    | 4 | 🟡 | New | 批档 §2 机读清单「（批起 481 内容行…）」——无复核命令、无函数档结论 |
    | 5 | 🔵 | New | `CONTEXT-COMPACTION.md` §6.1「`openLedger` 抛错（库档在盘、但读不开）」 |
    | 6 | 🔵 | New | 批档 §2「数组即线，非数组即缺」 × 单测 3「`contextHistory` 缺 ∥ 空」 |
    | 7 | 🔵 | New | 批档 §2「越 500 则把装线选取整体搬进 `turn-projection.mjs`」 × CODE-TIER §2.1「不进入拆分讨论」 |
    VERDICT: pass
    计数：🔴 0 · 🟡 4 · 🔵 3 · 未标 0

### 轮次 5（评审子代理）

### 交付核对（实施面评审 · 机读线整条落槽/整条装回）

对象 = 批次 2026-11-17-machine-line-snapshot 的实施面（`thincoder-core/session.mjs` · `session-lifecycle.mjs` · `agent/turn-projection.mjs` · 本批单测 · `test/integration/session-machine-line-restore.test.mjs`）。设计档只作判据读入，RTM 三档文本按声明排除。

已核（逐条对设计）：
- 保存面 —— `session.mjs` 「const contextHistory = (Array.isArray(agent.history) ? agent.history : []).filter((m) => !isLegacyTransient(m))」= 线上那条线本身，`transient` 保留；`turns` ∥ `compactCheckpoint` 照旧；无 `activeRaw` 键。
- 恢复面 —— `applySession` 「const fallbackLine = ch.length > 0 ? ch : full.map(stripTruncatedToolArgs)」+ 装线前 `mergeAdjacentAssistantEchoes`；`seedCompressionState` 播 `_compactCheckpoint` 与空 `_turnFoldMarks`；`sessionReading` 同序。
- 清除面 —— A5 判据全仓 grep（`thincoder-core thincoder-vscode thincoder-desktop test`）四个符号零命中，命中只在 `docs/batches/*.md` 历史批档。
- 单测 1–7 ∥ 用例 CLI 57-1 ∥ 57-2 与 §2「测试覆盖」「验收对照」逐条对得上。

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🟡 | New | `turn-projection.mjs` `export function projectTurns(turns) {` + 同档头注「预算面 ∥ 诊断面按同一拼法读」；全仓 grep `projectTurns` 只有定义与头注两处（无调用方）——被删恢复面的残留 |
| 2 | 🟡 | New | 本批单测 1「人读线仍滤 transient（落盘口径不变）」× `session.mjs` `baseHistory: agent._fullHistory ?? []`（夹具无 `_fullHistory` ⇒ 槽 `history` 为 `[]`，断言不可能失败） |
| 3 | 🔵 | New | 本批单测夹具注释「未绑定记录存储的模式 F」× `saveSession` 首保存即 `bindRecordStore`（走的是 `saveProjectedSlot` 支） |
| 4 | 🔵 | New | `session-lifecycle.mjs` `agent._turns = normalizeSlotTurns(data.turns)` × `seedCompressionState` 内 `const turns = normalizeSlotTurns(data?.turns)`（同一 `turns` 解析两次） |
| 5 | 🔵 | New | `session-machine-line-restore.test.mjs` `.match(/context (\d+)%/)?.[1]` 与 `SCENE_TIMEOUT_MS = 240_000`——读数为 0 时端侧不渲染该段 ⇒ `Number(undefined)` |
| 6 | 🔵 | New | `session.mjs` 两处同义注释「contextHistory = 机读线本身」∥「Machine line (contextHistory)：机读线本身」 |
VERDICT: pass
计数：🔴 0 · 🟡 2 · 🔵 4 · 未标 0


### 轮次 6（评审子代理）

**结算**：已签发（pass）· 2026-11-17

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | `CONTEXT-COMPACTION.md` §1.2 「读的人按那一轮回查时就把丢弃量与不对的轮对上」 |
    | 2 | 🟡 | New | `CONTEXT-COMPACTION.md` §6.1 「换到不提供 `node:sqlite` 的运行时跑同一次压缩，动态 `import` 即抛」 × `thincoder-core/package.json` `"node": ">=22.13.0"` ∥ `thincoder-cli/package.json` `"node": ">=24"` |
    | 3 | 🔵 | New | `CONTEXT-COMPACTION.md` §2.5 「核内两面 = stats 第 6 行」 |
    | 4 | 🔵 | New | `CONTEXT-COMPACTION.md` §6.1 「上溯到界返回 `null`，这是常态场景」 × 同节「起点即停（`if (dir === edge) return null`）」 |
    | 5 | 🔵 | New | 批档 §2 「先例：提交 `014d2f21` 之前的形（`contextHistory` 存的就是那条线，§1 历史沿革段）」 |
    VERDICT: pass
    计数：🔴 0 · 🟡 2 · 🔵 3 · 未标 0


### 轮次 7（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-17

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | `CONTEXT-COMPACTION.md` §1.1 「不裁、不移、不重写」× §4 「保留窗内的工具结果按原文在线上（§1.1），达到门槛的那几条落进这一支」× requirement §5 「最近两轮的工具调用与结果原样留在机读线上」 |
    | 2 | 🔴 | New | §1.1 「身份不随压缩重建数组、蒸馏换数组而漂」× §1.2 「锚点那条消息被替换时」；`shrinkOversized` 「agent.history = next」；no stated outcome for a partially locatable call group |
    | 3 | 🔴 | New | §1.2 「会把请求和槽一起撑大」/「整组移出机读线」/「模型必须分得清」× §1.1 「保留窗内线上不再有预算」× §1.2 「副本不进线（§1.1）」 |
    | 4 | 🔴 | New | batch §2 RTM delta 「新增 / 删除：无。」 × `turn-history-projection.test.mjs` 「assert.ok(openedText.includes("[Task state]")」 × §1.1 「`[Task state]` 一族从线成形退场」 |
    | 5 | 🟡 | New | `SESSION.md` §2 「代价落在保留窗上…不再为保留窗收紧」 × requirement §5 「保留窗保护它们不被旧输出回收」 |
    | 6 | 🟡 | New | §1.1 「存在待折项、却在机读线上定位不到待折段 ⇒ 不折叠、清掉待折项」 |
    | 7 | 🟡 | New | §6.1 「`SUMMARIZE_PROMPT` 现行句，逐字」/「现行尾句是…」 × `SUMMARIZE_PROMPT` 「Earlier requests may already be completed」 × `COMPACTION_PREFIX` 「ledger's open rows for any missing work state」 |
    | 8 | 🟡 | New | batch §2 「三档都 ≤ 500 设计线；命令与上节「行数复核」同形」 × that command's file list |
    | 9 | 🟡 | New | batch §2 「删 `dropToolProcessFromLine`」 × 「`turn-tool-process.mjs`（168）… 本批**不改**」 |
    | 10 | 🟡 | New | batch §2 A6 「`applyTurnProjection` 后第 1 轮只剩用户消息与助手文本」 × mechanism 「第 k 轮完成登记时」 |
    | 11 | 🟡 | New | batch §2 「先例：提交 `014d2f21` 之前的形」 — save/restore face only |
    | 12 | 🔵 | New | batch §2 「库内已查」 list omits `turn-tool-process.mjs` / `context-degrade.mjs` / `token-window.mjs` |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 4 · 🟡 7 · 🔵 1 · 未标 0


### 轮次 8（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-17

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | `CONTEXT-COMPACTION.md` §1.2 「切片首项那行是给模型的」×「落在这组里的巨量参数因此直达请求」× 同节「它只活在这份副本里，不上机读线」 |
    | 2 | 🔴 | New | `SESSION.md` §2 「`turnsCovered` = 压缩当刻按折叠身份账算出的已覆盖条数」× `CONTEXT-COMPACTION.md` §6 「判据按线上消息的 `turn` 算」 |
    | 3 | 🔴 | New | §1.1 「异步结果注入）不带」× `pushReal` 「export function pushReal(agent, msg) {」× `bash-async.mjs` 「pushReal(parent, { role: "user"…」 |
    | 4 | 🔴 | New | §2 机制 「`applyTurnProjection` … 删」× `run-start.mjs` 「applyTurnProjection(agent)」；机读清单十档无该档 |
    | 5 | 🟡 | New | `test/rtm/tooling.md` 「更早轮只留用户请求、最终回复与任务状态」× §2 delta 「改写 `CLI 1-3`（`test/integration/anthropic-tool-roundtrip.test.mjs`）」 |
    | 6 | 🟡 | New | §2 「一个新符号（轮内消息的 `turn` 标注入口，落在 `context-push.mjs`）」；§1.2 三问只答 `stripLocalMessageFields` |
    | 7 | 🟡 | New | §2 机制 「`retentionWindowStart` 与 `coveredTurnCount` 改按 `turn` 读」；A0–A12 只覆盖前者 |
    | 8 | 🟡 | New | §1.1 「可达场景 = 轮内被压缩过一次」——无观测引文、无可复现命令、无单测 |
    | 9 | 🟡 | New | A5 grep 含 `dropToolProcessFromLine` 而不含 `_turnPending`；`agent.mjs` 「`_turnPending: null`」 |
    | 10 | 🔵 | New | §2 测试覆盖编号 1–6、8、9、7、10–12 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 4 · 🟡 5 · 🔵 1 · 未标 0


### 轮次 9（评审子代理）

**结算**：已签发（pass）· 2026-11-17

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | §1.1 「工具结果）进线那一刻带 `turn`」 × §2 机制 2 「`agent/turn-loop.mjs`（助手文本与 `tool_calls`）」 × `turn-loop.mjs` 「agent.history.push({ role: "tool", tool_call_id: tc.id, content: "[Tool execution interrupted — results discarded]" })」 |
    | 2 | 🟡 | New | `test/rtm/tooling.md` 「回指 = `docs/core/requirements/PROVIDER.md`「图像与工具回放」」 × §2 delta 「改写 `CLI 1-3` 行」；「两条新用例各服务的需求写在这里」 |
    | 3 | 🟡 | New | §1.2 「这一行落在**触发它的那一轮**的任务状态上」 × 「账记进前一轮」 |
    | 4 | 🔵 | New | §1.1 「轮下标跨进程不变」 × `normalizeSlotTurns` 「if (!t || typeof t !== "object") continue」 |
    | 5 | 🔵 | New | §1.1 「`turn` 是消息上的一个本地字段，随线逐字落槽」 × `slimForDisplay` 「return { ...m, content: m.content.slice(0, 500)」 |
    VERDICT: pass
    计数：🔴 0 · 🟡 3 · 🔵 2 · 未标 0

### 轮次 10（评审子代理）

> 状态行重置：第 10 轮打回（changes-required）· 上一轮状态行 = 评审通过 → 进行中 · 2026-11-17

### 实现轮代码评审（跨轮清理 ∥ turn 坐标 ∥ 按 turn 读 ∥ shrinkOversized 让路）

| # | 严重度 | 状态 | 证据 |
|---|--------|------|------|
| 1 | 🟡 | New（must fix） | `turn-projection.mjs` `retireTurnToolProcess` 的 `history[i] = { role: "assistant", content: text }`（丢 `reasoning_content`、`tool_calls` 删后与下一条 assistant 相邻）× `context-echo.mjs` `isAssistantEchoPair` 的 `&& !prev.reasoning_content` × `context.mjs` D-CC18 注「an assistant WITHOUT reasoning_content directly followed by another assistant is rejected 400」；`mergeAdjacentAssistantEchoes` 只在恢复面（`session-lifecycle.mjs` ∥ `panel-session.mjs`）调，发送面无 |
| 2 | 🟡 | New | `agent/turn-loop.mjs` 内建工具结果仍走 `pushReal(agent, {` 且 `tool_call_id: \`web_search_call_${btr.id}\``——不带 `turn`，不参与跨轮清理（只被下一 run 的 `repairHistory` 当孤儿 tool 丢弃）；设计 §1.1 的四落点只列「助手文本与 `tool_calls`」 |
| 3 | 🟡 | New | `turn-projection.mjs` 的 `history.splice(i, 1)` 改变线长，无 `rebaseMeasured`；同批三个结构编辑面（`context-degrade.mjs` 的 `rebaseMeasured(agent, estBefore, estAfter, { inPlace: true })`、`context.mjs` 压缩面）都有 |
| 4 | 🟡 | New | `context.mjs` 两处「按折叠身份账算——轮投影与压缩共用同一张账」注释（`coveredTurnCount` 取用点与其上调用点）——身份账本批已整体退场 |
| 5 | 🔵 | New | `agent.mjs` 「登记只置事实与折叠计划——机读线在下一轮起点（`beginRun`）才折叠。」与实现相反：清理在 `registerCompletedTurn` 内即做 |
| 6 | 🔵 | New | `turn-projection.mjs` 的 `logEvent("ev:turn-cleanup-noop", …)` 用 `ev` 当域，与设计 §6.1 的「域:动作」族（`slot:rotate` ∥ `llm:error`）不同形 |
| 7 | 🔵 | New | vsc 用例注释「`buildTopLevelAgent` 不播种五个轮载体（`_turns` 等）」与 `thincoder-vscode/src/agent/setup.mjs` 的 `_turns: [], _turnLedger: null, …` 相反，且该用例实际用 `createAgent` |

VERDICT: changes-required
计数：🔴 0 · 🟡 4 · 🔵 3 · 未标 0（第 1 条标 must fix）

### 轮次 11（评审子代理）

**代码评审 · fix 验证轮（第 11 轮）**

对象 = 批次实现轮的 fix 轮七条（跨轮清理 ∥ turn 坐标 ∥ 按 turn 读 ∥ shrinkOversized 让路）。逐条按当前盘上文件复核，另核发送面 ∥ 设计档 §1.1 ∥ §3.1 ∥ §10 与三份测试档。

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🟡 | Fixed | `turn-projection.mjs` `if (typeof m.reasoning_content === "string") next.reasoning_content = m.reasoning_content`；单测 7 断言 `reasoning_content: "REASONING-STAYS"` |
| 2 | 🟡 | Accepted | `turn-loop.mjs` `pushReal(agent, {` + `tool_call_id: \`web_search_call_${btr.id}\`` 未改；理由成立（代码 = 设计 §1.1 四落点；改则属设计裁定）——但 §5「上抛 / 知会」只有 `projectTurns` 与两条代价，缺这一行记录 |
| 3 | 🟡 | Fixed | `turn-projection.mjs` `rebaseMeasured(agent, estimateTokens([...removed, ...replacedFrom]), estimateTokens(replacedTo), { before, measuredEnd })`；形与 `token-window.mjs` 的 `{ inPlace = false, before = null, measuredEnd = null }` 对得上 |
| 4 | 🟡 | Fixed | `context.mjs`「按线上消息的 `turn` 算——起点与清理读同一个字段」× 两处；`compressIfNeeded` 头注改「那三类状态（已登记轮不足窗宽∥ 本批之前的旧槽…∥ 窗内那几轮在线上一条不剩）」 |
| 5 | 🔵 | Fixed | `agent.mjs`「（`retireTurnToolProcess`）——下一轮起点（`beginRun`）不碰线。」 |
| 6 | 🔵 | Fixed | `turn-projection.mjs` `logEvent("turn:cleanup-noop", { reason: "turn-not-on-line", turn: turnIndex })`；`ev:turn-cleanup-noop` 全仓零命中（只剩 §3 历史行） |
| 7 | 🔵 | Fixed | vsc 用例「它自带四个轮载体（`_turns` ∥ `_turnLedger` ∥ `_turnStartLen` ∥ `_turnResponseEnd`）」∥「`buildTopLevelAgent` 同样播」 |
| N1 | 🟡 | New | 设计 §3.1「prune ∥ shrink ∥ 压缩 ∥ 蒸馏都只改动机读线的一部分」∥「**形态** = 三种编辑都是「替换非删除」」——代码已对第四个编辑面（跨轮清理，且是删除）重定基线，文档清单与形态句未随动 |
| N2 | 🔵 | New | 新加的 `rebaseMeasured` 调用无失败侧覆盖：单测档内 `_usageAtLen` ∥ `_lastPromptTokens` 零命中 |

计数：🔴 0 · 🟡 2（其中 1 条已 Fixed、1 条 Accepted、1 条 New 为文档滞后，未标 must fix）· 🔵 2（均已 Fixed，另 1 条 New 为覆盖建议）· 未标 0

VERDICT: pass

## §4 用户批准（主 agent）

- **批级授权（2026-11-17 01:06）**：范围 = 本批从设计 fix 轮 → 设计评审 → 裁决 → 实现 → 交付核对 → 收口，中途不再逐段停等点头（同条记在 §1 的授权行）。据此本批不单设批准门：评审通过即取 token 派实现。
- **授权的续接**：其后用户两次「自动跑完」、三次「继续」，均指向同一条授权——未撤回、未缩范围。三次追问「为什么停」记的是推进节奏，不是撤销。
- **本段的边界**：授权不覆盖四种情形——🔴 修不动或须改机制语义 ∥ 实现须偏离已定机制 ∥ 用户叫停 ∥ 范围变大。遇到即停并回报，不停的情形继续往下走。

## §5 实施记录（eng-coder）
**状态行**：实施完成



### 实施记录（eng-coder）

**交付摘要**：机读线整条落槽、整条装回。

- 保存面 `saveSession`：`contextHistory` = 保存当刻 `agent.history` 逐条原文（只滤 `isLegacyTransient`，`transient` 消息保留）；不再写 `activeRaw`。
- 恢复面 `applySession` ∥ 打开态读数 `sessionReading`：两步选线（`contextHistory` 非空取之 ⇒ 否则 `history` 经 `stripTruncatedToolArgs`），装线前仍过 `mergeAdjacentAssistantEchoes`；压缩检查点随槽播种、折叠身份账置空。
- `turn-projection.mjs`：删四个投影函数与其导出。零新符号。

**文件面（逐档 + 理由）**

- `thincoder-core/session.mjs`：`contextHistory` 取线改原文；删 `activeRaw` 写入（唯一读者已删）；`turns` ∥ `compactCheckpoint` 照旧；头注三处随实情改写，删掉一处与后文重复的同义注释。
- `thincoder-core/session-lifecycle.mjs`：`applySession` 两步选线（不再调 `restoreMachineFromTurns`）；`sessionReading` 同一顺序；`seedCompressionState(agent, data)` 只播 `compactCheckpoint` 与空账，轮记录改用已归一的 `agent._turns`（一次解析）。
- `thincoder-core/agent/turn-projection.mjs`：删 `machineLineForSlot` ∥ `restoreMachineFromTurns` ∥ `harvestActiveRaw` ∥ `activeTurnRaw` 与导出；档头「三面同尺」→「两面同尺」并写明 `contextHistory` 不经本档；四处指向恢复面投影的旧注释同步（含 `projectTurns` 的「当前仓库内零调用方」）。
- `docs/batches/2026-11-17-machine-line-snapshot.test.mjs`：本批单测 7 条（§2「测试覆盖」逐条，含 A2 的第 7 条），收口删除。
- `test/integration/session-machine-line-restore.test.mjs`：CLI 57-1 ∥ CLI 57-2，共用一次场景（真 CLI 两程：四轮对话 + 第 4 轮模型主动压缩 + 关进程 `session/load` 重开再问一句）。
- `test/RTM.md` ∥ `test/rtm/loop.md` ∥ `test/rtm/tooling.md`：RTM delta 三处（索引行、`CLI 57` 故事头与两用例、`CLI 1` 节注改写）。

**越清单披露**：`test/rtm/loop.md` 不在本席 spawn 的文件清单、也不在 §2 机读清单里，而 §2「RTM delta」明令故事节注写进它（按 `CLI 16` 格式）——按 §2 执行，此处如实登记。

**验证读数**

- `node --test docs/batches/2026-11-17-machine-line-snapshot.test.mjs` → tests 7 / pass 7 / fail 0。
- `node --test test/integration/session-machine-line-restore.test.mjs` → tests 2 / pass 2 / fail 0。
- 邻面零回归（同一次调用）：上述两档 + `turn-history-projection` + `context-percent-calibrated` → tests 12 / pass 12 / fail 0；`context-overflow-guard` + `tiny-mode` + `vsc-work-mode` → tests 16 / pass 16 / fail 0。
- A5：`git grep -nE "machineLineForSlot|restoreMachineFromTurns|harvestActiveRaw|activeTurnRaw" -- thincoder-core thincoder-vscode thincoder-desktop test` → 零命中（exit 1）；`activeRaw` 在源码面同样零命中（只在关闭批档的历史正文里）。
- 内容行数（`countContentLines`）：`session-lifecycle.mjs` 475 ∥ `session.mjs` 288 ∥ `turn-projection.mjs` 310 ∥ 单测 207 ∥ 集成 232——均 ≤ 500。
- **失败侧读数**（判据能红）：把恢复面临时改回 `projectTurns(normalizeSlotTurns(data.turns))`（`applySession` ∥ `sessionReading` 两处），单测 1 ∥ 2 ∥ 3 ∥ 7 变红（4 fail）；同一改动下集成 57-1 红在「重开后首条应是摘要注记」、57-2 红在「turns 里多一条不在线上的轮记录，读数不变」。改回后复跑全绿。

**内审与代码评审**

- 内部审计（`explore`，只读）：12 条要求点逐条 PASS；1 条判为任务书自相矛盾（§2 机读清单未列三档 RTM 文件，而 §2 RTM delta 点名要改）——实现席按 RTM delta 执行，已在上方披露。
- 代码评审（`advisor` type=code，写入 §3 轮次 5）：VERDICT pass，🔴 0 · 🟡 2 · 🔵 4。
- 六条处置：🟡1 `projectTurns` 零调用方残留 —— 删符号超出 §2「只删四个」的清单，本席只把头注改成如实说法并上抛；🟡2 单测 1 的 transient 断言恒真 —— 夹具补 `_fullHistory` 并加一条「人读线确实写出了内容」的守卫断言，失败侧已验（`fullHistory: null` ⇒ 1 fail）；🔵3 夹具注释改实情；🔵4 归一一次（`seedCompressionState` 读 `agent._turns`）；🔵5 状态行读数断言先判在场；🔵6 删 `saveSession` 重复注释。
- 终态：**clean**（评审 pass、六条全部当轮落地、复跑 12 ∥ 16 全绿）。

**落地核对**：`docs/core/design/CONTEXT-COMPACTION.md` §1.2 有一句随本批落成而不再成立——「不回头改写已被折叠的轮记录：改一条已在机读线上的消息，槽里那份仍是旧的，恢复面按它投影的结果跟着分叉。」其中「恢复面按它投影的结果」已无对象（恢复面装的是槽 `contextHistory` 逐条原文，不投影）；前半句与结论仍成立。属设计席笔域，本席不改，交收口裁「代码错 ∥ 目标移动」。

**决策披露**

- 集成场景走「模型主动压缩」而非自动阈值触发：600K 压缩线在固定开销与短对话之上不可达，可走的真支是模型调 `context` 工具主动压，二者走同一条 `applyCompression` ⇒ 同一条落槽 ∥ 恢复路。
- 集成夹具给问句加了 CJK 正文（非业务探针）：状态行的 `context N%` 在 0% 时不显示（端侧零值不显示门），两边都要有可比 token 量，压缩收益才落成一个百分比；并加了一条「没画出 context 段」的显式失败说明。
- 单测 4 夹具补两条轮记录：`normalizeCheckpoint` 把 `turnsCovered` 夹在 `turns.length` 以内（既有归一口径），空 `turns` 下「等于槽值」无从成立。

**上抛 / 知会**

- [知会] 新债候选 1 条：`thincoder-core/agent/turn-projection.mjs` 的 `projectTurns` 全仓零调用方（恢复面删除后剩下，只作对外导出面保留）。本批不清——超出 §2「只删四个函数」的范围，请主 agent 决定是否落账。
- 本批按 §1 裁决不为两条代价加验收项/单测（保留窗重启后不收紧、`turnsCovered` 重启后停在槽值），记账在 #2518 ∥ #2519，本席未加断言。

### 实施记录（eng-coder · 线成形 / 跨轮清理轮，2026-11-17）

**交付摘要**

- 轮归属：消息自带 `turn`，唯一标注入口 `pushTurnReal(agent, msg)`（`context-push.mjs`，紧邻 `pushReal`）；机制注入与九族异步注入仍走 `pushReal`，不带坐标。
- 跨轮清理：第 k 轮登记时第 k−2 轮离窗，只删它的 `assistant(tool_calls)` 与按 `tool_call_id` 配对的 `tool` 结果；混合消息就地换 `{ role, content }`，文本逐字，有 `reasoning_content` 则原样带上。
- 清理的其余面：该轮其余消息原对象原序原文；一条都取不到 ⇒ 不删 + `turn:cleanup-noop` 留痕；收尾按身份重定 §3.1 实测基线。
- 判据面：`retentionWindowStart` 与 `coveredTurnCount` 改按 `turn` 读；`shrinkOversized` 射程止于窗起点。
- 退场：`_turnFoldMarks` ∥ `registerFoldMarks` ∥ `turnFoldPlan` ∥ `applyTurnFold` ∥ `applyTurnProjection` ∥ `_turnPending` ∥ `dropToolProcessFromLine`。
- 未动：保存面 ∥ 恢复面（`saveSession` ∥ `applySession` ∥ `sessionReading`）与槽键集合。

**验收对照（A0–A15，判据 = 单测编号）**

| 验收 | 状态 | 判据 |
|---|---|---|
| A0 退出前与重启后一模一样 | ✅ | 单测 1（逐字；唯一允许差异 = 装线前 `mergeAdjacentAssistantEchoes`） |
| A1 线上有什么装回什么 | ✅ | 单测 1 ∥ 2 |
| A2 摘要过的轮不重装 | ✅ | 单测 2 ∥ 9 |
| A3 旧槽零回归 | ✅ | 单测 3 |
| A4 压缩状态随槽播种 | ✅ | 单测 4 |
| A5 错误保存/恢复面已清除 | ✅ | 十一符号 `git grep -E` 零命中（scope `thincoder-core thincoder-vscode thincoder-desktop test`）＋单测 5 |
| A6 更早轮只删工具调用与配对结果 | ✅ | 单测 6 |
| A7 混合消息留文本 | ✅ | 单测 7（串 ∥ 多模态 part 数组两条夹具） |
| A8 保留窗两轮不动 | ✅ | 单测 6（第 3 ∥ 4 轮逐字 + `Object.is`） |
| A9 其余消息原对象 | ✅ | 单测 8（`Object.is` 抽检、无机制追加行） |
| A10 保留窗起点重启后仍取得出 | ✅ | 单测 10 |
| A11 保留窗豁免 `shrinkOversized` | ✅ | 单测 11 |
| A12 `turn` 不上发送线 | ✅ | 单测 12 |
| A13 覆盖条数不靠运行期对象账 | ✅ | 单测 13 |
| A14 标注入口分开 | ✅ | 单测 14 |
| A15 清理 no-op 分支保留且线不动 | ✅ | 单测 15 |

**文件面（本轮逐档 + 理由）**

- `context-push.mjs`：新增 `pushTurnReal`（挂坐标后转手 `pushReal`）。
- `context.mjs`：转口加 `pushTurnReal`；三处旧注释改按 `turn` 的说法（删「折叠身份账」，「两类状态」→「三类状态」）。
- `escape.mjs`：`stripLocalMessageFields` 的剥离条件取 `transient` ∥ `ts` ∥ `turn`。
- `turn-projection.mjs`：删折叠族与 `applyTurnProjection`；新增私有 `retireTurnToolProcess`（含基线重定）；`coveredTurnCount` 改判据；登记接缝改调清理。
- `turn-tool-process.mjs`：删 `dropToolProcessFromLine`；`retentionWindowStart` 重写为按 `turn` 取。
- `context-degrade.mjs`：`shrinkOversized` 加窗起点守卫。
- `session-lifecycle.mjs`：删两处 `_turnPending` 与两处 `_turnFoldMarks`；`seedCompressionState` 不再置账。
- `agent/run-start.mjs`：删 `applyTurnProjection` 的导入与那一次调用。
- `agent/setup.mjs` ∥ `turn-loop.mjs` ∥ `record-results.mjs` ∥ `completion.mjs`：四处轮内消息改走 `pushTurnReal`（builtin 工具结果仍 `pushReal`，见上抛）。
- `agent.mjs` ∥ vsc `setup.mjs` ∥ vsc `agent-state.mjs`：删 `_turnPending` 的初始化与赋值。
- 测试面：本批单测重写为 15 条；`anthropic-tool-roundtrip`（`CLI 1-3` 扩到三轮）与 `turn-history-projection`（`CLI 1-5` 断言改写）。

**越清单披露（清单外改动，逐条给理由）**

- `test/rtm/tooling.md`：§2「RTM delta」点名要改（`CLI 1` 目的行 ∥ 节注回指与标题 ∥ 1-3 ∥ 1-5 两行）——按 delta 执行；前几轮只落了一半，本轮补齐余下四行并补一条需求回指 `docs/core/requirements/CONTEXT-COMPACTION.md` §5。
- `thincoder-vscode/test/2026-11-06-vsc-turn-save-slots.test.mjs` 的 B5：§2 只让删键清单里的 `_turnPending`，但该用例原来断言机读线带 `TASK_STATE_MARK`——改前实测已红（任务状态行本批退场），故同笔改成「线上无任务状态行」+「工具段原样在线上」，并改掉一句与现状相反的载体注释。

**与任务书的偏离（1 处，评审第 11 轮判成立）**

- §2 机制段第 8 条写「就地换成 `{ role, content }`」。实现保留原消息的 `reasoning_content`（当它有该字段）。
- 理由：`context-echo.mjs` 的 `isAssistantEchoPair` 与 `context.mjs` 的 D-CC18 注记（「an assistant WITHOUT reasoning_content directly followed by another assistant is rejected 400」）说明丢掉回声字段会造出一条本仓已实测 400 的形状，而发送面没有回声归并（归并只在恢复面）。
- 边界：设计档 §1.1 的原句只约束「它的文本逐字不变」，不含「只许两个键」；A7 对不带该字段的消息逐字不变。

**验证读数**

- `node --test docs/batches/2026-11-17-machine-line-snapshot.test.mjs` → tests 15 / pass 15 / fail 0。
- `node --test test/integration/anthropic-tool-roundtrip.test.mjs` → 3/3；`turn-history-projection.test.mjs` → 2/2；`session-machine-line-restore.test.mjs` → 2/2（同一次三档并发里 57-1 红过一次，见 Lead）。
- 邻面：`context-overflow-guard` + `compaction-work-state-block` + `digest-empty-round` → 14/14；`tiny-mode` 面 16/16；`thincoder-vscode/test/2026-11-06-vsc-turn-save-slots.test.mjs` → 5/5。
- A5：`git grep -nE "machineLineForSlot|restoreMachineFromTurns|harvestActiveRaw|activeTurnRaw|dropToolProcessFromLine|registerFoldMarks|turnFoldPlan|applyTurnFold|applyTurnProjection|_turnPending|_turnFoldMarks" -- thincoder-core thincoder-vscode thincoder-desktop test` → 零命中。

**评审轮**

- 内部审计（`explore`，只读，判据 = 批档 §2 + 两份设计档）：差异 7 条（1 🟡 + 4 🔵 新发现，2 条为已申报残留），无 🔴。处置：🟡 混合消息在 `content` 是 part 数组时被整条删 ⇒ 原样保留（单测 7 补数组夹具）；🔵 `pushTurnReal` 的 `: 0` 伪造下标 ⇒ 删；🔵 单测 6 第 4 轮缺 `Object.is` ⇒ 补；🔵 `tooling.md` 节注缺需求回指 ⇒ 补；🔵 `turn` 随 `slimForDisplay` 落槽这一事实 ⇒ 记录在此（`{ ...m }` 展开保留 `turn`，人读线与槽 `history` 都带它，发送面剥掉）。
- 代码评审第 10 轮（`advisor` type=code）：VERDICT **changes-required**，🔴 0 · 🟡 4 · 🔵 3。七条处置：🟡1（must fix）混合消息丢回声 ⇒ 保留 `reasoning_content` + 单测 7 断言；🟡2 内建工具结果不带 `turn` ⇒ 未改，属设计落点表的裁定题（见上抛）；🟡3 清理改变线长却未重定 §3.1 基线 ⇒ 加 `rebaseMeasured`；🟡4 `context.mjs` 的「折叠身份账」注释与「两类状态」⇒ 改写；🔵5 `agent.mjs` 的 `beginRun` 才折叠 ⇒ 改写；🔵6 事件名 `ev:turn-cleanup-noop` ⇒ `turn:cleanup-noop`；🔵7 vsc 用例的载体注释 ⇒ 按实情改写。
- 代码评审第 11 轮（fix 复核）：VERDICT **pass**，6 条 Fixed、1 条 Accepted（内建工具结果那条）；两条 New 为文档/覆盖滞后（设计档 §3.1 的编辑者清单与形态句未含跨轮清理——报而不改；新加的 `rebaseMeasured` 无失败侧单测——可选加固）。
- 终态：**clean**（审计与两轮评审的每一条都当轮落地或明示上抛，复跑全绿）。

**上抛 / 待裁**

- [上抛·待裁] 内建工具结果（`agent/turn-loop.mjs` 的 `pushReal` + `web_search_call_<id>`）算不算「本轮自己的消息」：算 ⇒ 改走 `pushTurnReal` 并随轮清理离场；不算 ⇒ 设计 §1.1 的落点表应写明它由 `repairHistory` 兜。本轮按设计落点表原样保留。
- [上抛·待裁] 设计档 `docs/core/design/CONTEXT-COMPACTION.md` §3.1：代码已把跨轮清理当第五个编辑面并重定基线，而该节仍写「prune ∥ shrink ∥ 压缩 ∥ 蒸馏」，形态句仍写「三种编辑都是「替换非删除」」——清理是删除。代码侧不改，请设计席决定补哪一句。
- [上抛·知会] Lead：`test/integration/session-machine-line-restore.test.mjs` 的 57-1 ⑤（`restartedSlot.contextHistory.length > exitLine.length`）在同一次三档并发调用里红过一次，单跑与复跑同一命令均绿——疑为读槽与落盘的时序竞态，不是本批机制缺陷；该档不属本席清单，未改。
- [上抛·知会] 新债候选 2 条待主 agent 落账：① `projectTurns` ∥ `turnRecordMessages` 全仓零调用方（前一轮已上抛，仍未处置）；② 上述 57-1 ⑤ 的时序竞态断言。

**落地核对**

- 落在 `docs/core/design/CONTEXT-COMPACTION.md` §3.1，随本轮落成而不再成立的一句逐字是：「**形态** = 三种编辑都是「替换非删除」：prune 把 content 换成 stub、shrink 截成头尾、压缩把中段换成注记。」
- 为何不再成立：跨轮清理是该节未列的第五个编辑面，且它是真删除（`history.splice(i, 1)`）——编辑者清单从四个变五个，形态从「都是替换非删除」变成「四类替换 + 一类删除」。
- 同节公式本身容得下（`_usageAtLen'` 那条已覆盖「剪切」），所以是清单句与形态句要补，不是规则要改。属设计席笔域，本席不改，交收口裁「代码错 ∥ 目标移动」。

## §6 验证与收口（父代理）


### 验收对照（A0–A15，判据 = 本批单测编号）

A0–A15 逐条 ✅，判据表在 §5「验收对照（A0–A15，判据 = 单测编号）」，本段不复抄。

### 复跑读数（§5 记，收口时未重跑，注明取数时点）

- 单测：`node --test docs/batches/2026-11-17-machine-line-snapshot.test.mjs` → tests 15 ∕ pass 15 ∕ fail 0（该档已于本收口删除）。
- 集成：`anthropic-tool-roundtrip` 3/3 · `turn-history-projection` 2/2 · `session-machine-line-restore` 2/2。
- 邻面：`context-overflow-guard` + `compaction-work-state-block` + `digest-empty-round` 14/14 · `tiny-mode` 16/16 · vsc `2026-11-06-vsc-turn-save-slots` 5/5。
- A5 退场符号：`git grep -nE "machineLineForSlot|restoreMachineFromTurns|harvestActiveRaw|activeTurnRaw|dropToolProcessFromLine|registerFoldMarks|turnFoldPlan|applyTurnFold|applyTurnProjection|_turnPending|_turnFoldMarks" -- thincoder-core thincoder-vscode thincoder-desktop test` → 零命中。

### 落地核对处置

§5 记的一条：`docs/core/design/CONTEXT-COMPACTION.md` §3.1 的「三种编辑都是「替换非删除」」随本批落成而不再成立。收口裁定 = **目标移动，不是代码错**。

依据：该设计档现有独立小节「保留窗与跨轮清理」，且「三种编辑都是」那句逐字已不在盘（本轮 `grep "三种编辑都是"` 零命中）。实现无需要改，改动面在设计档，已由后续轮次落成。本批不为此派代码轮。

### 上抛项去向（§5「上抛 / 待裁」逐条）

- **内建工具结果算不算本轮自己的消息** → 本批按下发落点表原样保留（由 `repairHistory` 兜），未在收口新立规则；该判断属设计档 §1.1 落点表的笔域，仍开。
- **设计档 §3.1 补哪一句** → 已由后续轮次落成「保留窗与跨轮清理」小节（见上「落地核对处置」），本条关闭。
- **57-1 ⑤ 三档并发偶发红** → 新开 `#2530`（条件触发），不在本批修；证据原句留在该行。

### 新债

本批新债 1 条：`#2530`（57-1 ⑤ 并发时序）。另两条已在外处置：`#2523`（`projectTurns` 零调用方）为本批上抛、已单独落账；`#2518` ∥ `#2519` 已废弃（用户 2026-11-17 13:53「那两行就台帐删掉，别挂着误导人了」）。

### 收口动作

- 单元测试档 `docs/batches/2026-11-17-machine-line-snapshot.test.mjs` 于本收口删除（用后即删），其验证读数留在 §5 与本节。
- 台账：`#2516` 在途 → 待核销 → 已核销；`#2519` 保持已废弃。
- 文档面：本批改动过的设计档 `CONTEXT-COMPACTION.md` 已在本轮收口随批档同判（`doc_check` gate）。
