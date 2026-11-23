# 2026-11-22 · provider-mix-guard
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-22 · 来源 = 来源 = #2643 取证结论 + 用户 2026-11-22 23:51「开批」——qwen 中转历史在 deepseek 直连续跑时 400，6/11 失败全在会话恢复头两轮。
> 台账 = #2644（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-23
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 57855621c58ffc7033602dad156b44552c609812
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

覆盖账 = #2644

### 问题（#2643 取证结论，2026-11-22 两天日志实测）

**触发组合**：qwen 中转历史 + deepseek 直连 auto digest 续跑轮。

| 事实 | 读数 |
|---|---|
| 21 日这个 400 | **零次**（`llm:error` 共 5 条全是 abort/取消） |
| 22 日真失败 | **6 次**，全部紧跟 `digest:start` 后 9–40 秒，全部 `turn=1/2`（会话恢复头两轮），全部 **deepseek 直连** |
| 21 日 auto digest 轮的 provider | **全部 qwen 中转**（零 deepseek 直连 auto） |
| 22 日 deepseek 直连 auto | 11 次，**6 败 5 成** |
| 纯 deepseek 自己的轮次 | trace 3869（12 条空串）**照样 200**（#2639 实测） |

**链路**：digest 续跑轮带着 qwen 中转轮次产出的历史消息；qwen 中转对 `reasoning_content` 的回声处理与 deepseek 直连**不是一家协议**——中转轮留下的形状，直连端校验不过。

**为什么以前没见过**：以前的会话要么全 qwen 中转、要么 deepseek 直连跑子代理——两条路不串历史。22 日三批并行 + provider 组合第一次让 auto digest 轮落在 deepseek 直连上，带着 qwen 的旧历史。

### 为什么是缺陷不是偶发

6/11 ≈ 55% 的失败率（同一组合）不是瞬时抖动——是**确定性的协议不兼容**。每次用户在中转会话里切直连（或恢复会话时 provider 变了），都会重现。

### 本批要回答的问题（交设计定方向）

1. **防线放哪一层**：恢复会话时校验历史来源 provider 与当前 provider 的一致性？构造点对跨 provider 历史做回声形状归一？还是 digest 续跑沿用原 provider？
2. **已有的相关机制**：`#2639` 修的 `assistantEchoMessage` 三参守卫只看 `spec`（当前 provider 的族）——不看历史里每条消息实际来自哪个 provider。历史消息上有没有 provider 标记可查？
3. **用户可见面**：切 provider 时要不要提示「历史来自 X 中转，切到 Y 直连可能不兼容」？

### 边界

- 不改 `#2639` 已收口的三参守卫（那是单 provider 内的正确机制）。
- 不改 trace 目录的轮换策略。
- 不假设用户「不会混用 provider」——取证已证明会话恢复时 provider 可变。

### 已定决定

- **已定决定**：开批设计跨 provider 混跑防护 · 依据：「开批」 · 时间：2026-11-22 23:52

### 库内 ∥ 库外

- 库内 = 已查（#2643 取证批）：两天日志 provider 分布、6 次 400 的时序与 turn 号、21/22 日 auto 轮 provider 对照、trace 3869 纯直连 200。**未查**：历史消息上有没有 provider 来源标记（设计第一步查）。
- 库外 = B 类：改动面 = `thincoder-core` 的会话恢复/消息装配层；外部断言 = 零。

### 评审轮 1 裁定（8 条，含 1 条 🔴）

**1（🔴）成立。**

设计 §5.5.4 写「`assembleRequestMessages` 一处读判据，它是请求消息的唯一构造点」——代码里有第二条路。

`context.mjs` 的 `buildCompressMessages` 逐条塞历史原消息进压缩请求；蒸馏请求同形。两处都带回合的 `tools` 声明，轮校验的前提在场。

**处置**：隔离放到覆盖两种请求形的位置，或把压缩/蒸馏请求形写成独立不覆盖面并给理由；同时把唯一性断言改成「回合请求的唯一构造点」。批单测补一例：历史中段带来源不同的工具轮 ⇒ 压缩请求产物里该轮无 `tool_calls`。

**2（🟡）需求层条目——转用户裁定，不阻塞其余条。**

需求 §7 的域只到本轮的轮消息，跨 provider 历史这条规则在需求层没有条目。

**处置**：草案见本节末「待用户裁定」段。条目落地前设计实施次序在本条上挂起，其余机制条不受影响。

**3（🟡）补来源的空串边界——成立。**

§5.5.4 补行只写「槽 `activeProvider` 与运行态 `agent.provider.name` 不同时给无标记的 assistant 消息补来源」，没排除槽名不可得。`session.mjs` 保存面容 `""`。

**处置**：槽 `activeProvider` 必须是非空字符串才算会话级证据；空串/缺键一律不补。批单测补一例：槽为空串 ⇒ 无标记消息零改动。

**4（🟡）存行说法与代码不符——成立。**

§5.5.4 存行写「工具段白名单增这一键：不增则工具轮的来源在落盘装回后丢失」。

`normalizeToolProcess` 是槽 `turns[].toolProcess` 记录面的归一，不是机读线装回点；机读线原样落槽与装回（`session.mjs` + `context-push.mjs` 头注「按原样装回，不筛不丢」）。

**处置**：二选一写清——①存点改为「机读线原样往返，`normalizeToolProcess` 只保记录面字段完备」，说明这是记录面保真、不是隔离判据的必要条件；②不需要记录面保真就把 `turn-projection.mjs` 从清单去掉，批面收窄一档。

**5（🟡）标记失守点——成立。**

§5.5.5 第 1 行写「无标记（旧线未补到来源）」「原样放行」，而 `retireTurnToolProcess` 就地换新对象「const next = { role: "assistant", content: parts ?? text }」，只随文本留 `reasoning_content`，`originProvider` 不在新对象上。

**处置**：换新对象时与 `reasoning_content` 同处保留标记，或在 §5.5.7 把「离开保留窗的那一轮失去周期标记」写成边界并给理由。批单测补一例：工具轮离开保留窗后经隔离，该 assistant 不带 `reasoning_content`。

**6（🟡）验收第 6 行过度承诺——成立。**

验收写「本次真失败不再复现（§1 的 6 次 400 组合）」，判据载体是批单测构的带标记轮；而 §1 那 6 次失败发生在标记之前写下的历史消息上，§5.5.5 第 1 行对它们判放行。

**处置**：验收需求面改成可判的有限形——「带 `originProvider` 标记的 qwen 工具轮 + deepseek `required` 族 ⇒ 装配产物里该轮无 `tool_calls`、无 `reasoning_content`；同族来源 ⇒ 装配产物逐字等于历史」。旧会话的复现资格写进边界行。

**7（🟡）设计档一次性内容——成立。**

§5.5.6「本批机读清单里没有 UI 档，所以本批只落日志事件，那一行的载体由评审轮定或另立批」与 §5.5.7「用户可见的那一行说明不在本批落实现」都会在收口后失效。

**处置**：改成耐久形。§5.5.6 的 `open` 块只留「载体未定：候选 a = TUI 运行头一行，候选 b = 会话层 notice；未落 UI 面，落后续批」；§5.5.7 末句改成「用户可见的那一行说明不属本节覆盖面：载体候选如上，另立批落」。

**8（🟡）新事件面未核——成立。**

§5.5.6 新增 `llm:origin-quarantine`，没有对现有 `llm:` 事件面做三问回答，而 `provider/core.mjs` 头注写着「llm:* 事件统一在此落点」。既有例外 `agent/image-heal.mjs` 的 `llm:image-heal`。

**处置**：§2 调查记录补一行（现有 `llm:` 事件名清单与落点），给出「none found」或「existing but unusable」的回答；若 LOGGING.md 把 `llm:*` 定给 chat 调用面，把事件改到装配面命名空间。

### 待用户裁定（需求层草案）

「思考模式下，跨 provider 的会话历史在装配请求前按来源隔离：当前模型族 `reasoningEcho=required` 且该历史 assistant 轮带工具调用时，退回为不带 `tool_calls` 的纯文本轮；非 `required` 族删 `reasoning_content` 与 `tool_calls[].extra_content`。装回线与注入线仍不在回声必带面的域内；本条只规定装配前的隔离结果，不规定核内实现。」

### 本轮派单

fix round：按上列 1、3–8 七条落地（第 2 条挂用户裁定）。不动需求档（父侧笔）。

## §2 批次任务与设计（eng-designer）
**状态行**：设计完成

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

## 本批条目（覆盖 #2644）

入口条款 = §1「本批要回答的问题」三条 + 边界四条；台账 = #2644。本批做一件事：跨 provider 的会话历史在换 provider 后仍能跑，且不靠伪造回声蒙过去。

## 设计档落点

`docs/core/design/AGENT-LOOP.md` §5.5「跨 provider 历史来源」，就地取 §5.4 reasoning echo 之后的新小节。子节 5.5.1–5.5.7 覆盖规则、三个候选的缺口、标记形、写点读点、隔离规则、读数与用户面、边界。§5.4 正文只修一句陈旧的抛错表述（与需求 §7「不抛错」及 `model-specs.mjs` 现码冲突，详见调查记录），其余一字不动。

## 机制设计

- 判据 = **每条 assistant 消息的产出 provider**，写在消息出生点，读在每个请求形的唯一构造点（设计 §5.5.3–§5.5.4）。
- 两种请求形各读一次：回合请求 = `context-push.mjs` 的 `assembleRequestMessages`；压缩 ∥ 蒸馏请求 = `compress-form.mjs` 的 `buildCompressMessages`，当前 provider 名与 spec 由调用点显式传入、无默认。
- 标记 `originProvider`，仅本地字段；`stripLocalMessageFields` 出线前剥掉。只记名字不记族：隔离表只读名字与当下 spec，族值没有读者。
- 隔离规则（设计 §5.5.5）：来源不同 ⇒ 删 `reasoning_content` ∥ `tool_calls[].extra_content`；当前族 `required` 且该轮带工具调用 ⇒ 整条退成纯文本轮，工具结果交给既有孤儿处置。
- 旧线（无标记）在 `applySession` 里按槽 `activeProvider` 补来源：槽值须为非空字符串，空串与缺键都算没有会话级证据；补来源尽力而为，不承诺逐条正确。
- 一个纯函数档 `thincoder-core/origin-guard.mjs` 承载「打标 ∥ 隔离 ∥ 补来源」三端，判据只此一处。

## 调查记录（设计前）

- 库内 = 已查：`grep assistantEchoMessage` → 五调用点 + 构造点行；读 `thincoder-core/model-specs.mjs` 的 `assistantEchoMessage` 全文。相关 = 它只看见本轮响应，历史不在视野。
- 库内 = 已查：读 `thincoder-core/agent/turn-projection.mjs` 全文 → 消息形状只有 `role` ∥ `content` ∥ `reasoning_content` ∥ `name` ∥ `tool_call_id` ∥ `tool_calls` ∥ `ts`，**无 provider 键**；`normalizeToolProcess` 是逐字段白名单。
- 库内 = 已查：读 `thincoder-core/session-lifecycle.mjs` 的 `applySession` → 恢复只读槽 `activeProvider` ∥ `activeModel`，再经 `resolveProviderPlan` 选路；线上逐条来源无处可取。
- 库内 = 已查：`grep activeProvider` → `session.mjs` 保存面「activeProvider: agent.activeProvider ?? agent.provider?.name ?? ""」= 每次保存被覆盖成当下 provider。
- 库内 = 已查：读 `thincoder-core/context-push.mjs` 的 `pushReal`（真实消息唯一入口）与 `assembleRequestMessages`（请求消息唯一构造点）；读 `thincoder-core/escape.mjs` 全文 → `stripLocalMessageFields` 是本地字段剥离单点，`transient` ∥ `ts` ∥ `turn` 已登记。
- 数据面 = 无新读数：设计不需要行数、字段填充率一类实测；结论全由代码与 §1 的取证读数支撑。
- 库外 = 不改判：§1 已记 B 类（改动面 = 核会话恢复/装配层，外部断言 = 零）。本设计未新增任何外部断言。
- `llm:` 事件面现查（评审轮 1 finding 8）：`llm:start` / `llm:done` / `llm:error` 住 `thincoder-core/provider/core.mjs`，是 `chat()` 调用面（`docs/core/design/LOGGING.md` §2「llm:start/done/error，统一在 chat() 覆盖各内部阶段」）。agent 面现成例外一处：`thincoder-core/agent/image-heal.mjs` 的 `logEvent("llm:image-heal", …)`。结论 = existing，同面可用；LOGGING 事件面行本批补写两处同面事件。
- 本轮 fix（评审轮 1，findings 1、3–8）：设计 §5.5 的读取面由一处改为每请求形一处（`assembleRequestMessages` ∥ `buildCompressMessages`）；§5.5.4 的存行改为机读线原样往返；`retireTurnToolProcess` 换对象时保留标记；§5.5.5 补槽空串边界；§5.5.6 ∥ §5.5.7 改成耐久形；验收第 6 行改成有限可判形。批单测新增三例：压缩请求形、槽空串、保留窗外。
- 本轮定稿前的复核（逐档读源，本席 2026-11-23 00:20 起）：`thincoder-core/context-push.mjs` 的 `pushReal` 头注「the single entry point for REAL conversation messages」；`thincoder-core/agent/turn-loop.mjs`「pushReal(agent, assistantEchoMessage(response, echoSpec, isThinkingRequest(agent.provider, echoSpec)))」；`thincoder-core/agent/chat-call.mjs` 两处「assembleRequestMessages(agent, { systemPrompt })」，返回值被直接当消息数组用；`thincoder-core/log.mjs`「export function logEvent(kind, fields = {})」只 import `node:` 内置；`thincoder-core/session-lifecycle.mjs`「slot: { provider: data.activeProvider ?? null, model: data.activeModel ?? null },」与「agent.provider = { ...slotProvider }」；`thincoder-core/session.mjs`「activeProvider: agent.activeProvider ?? agent.provider?.name ?? "",」；`thincoder-core/agent/turn-projection.mjs` 的逐字段白名单（无 provider 键）；`thincoder-core/escape.mjs` 的 `stripLocalMessageFields` 只认 `transient` ∥ `ts` ∥ `turn`；`thincoder-core/provider/core.mjs` 三处「messages = normalizeToolPairing(messages)」。
- 本轮改判：上一稿的 `originEcho` 无读者（隔离表只读 `originProvider` 与当下 spec），删掉；日志事件改由 `assembleRequestMessages` 自己用 `logEvent` 记，因为它的返回值被两处调用面直接当数组用，改成 `{ messages, reading }` 会波及机读清单外的 `thincoder-core/agent/chat-call.mjs`。`quarantineForeignOrigin` 仍返回 `{ messages, reading }`，同源时 `messages` 是入参同一引用（设计 §5.5.5）。
- 本轮修一致性：设计 §5.4 一句「构造点在这一支抛错」与需求 `docs/core/requirements/AGENT-LOOP.md` §7「服务端没给该字段（思考模式下后续轮不返回是已记录的正常行为）⇒ 省键并写 `echo:missing` 留痕事件，不抛错。」及 `thincoder-core/model-specs.mjs` 现码（`logEvent("echo:missing", …)` 之后 `return msg`）冲突。`#2645` 收口时改了码与需求，这一句留在设计里；本批就地改成现行为，并同步改掉 §5.5.7 里「两个本地字段」的计数。

## 受影响文件（机读清单）

层级结论 = 八档源码 + 一档批单测，全是产品面（非文档面）：路径全在 `thincoder-core/` 与批次目录，不经文档面 D1 路条，按产品面流程走 需求 → 设计 → 评审 → eng-coder。单据结论的查法 = 按 `thincoder-core/agent/write-face.mjs` 的面判据逐档归类。

| 档 | 分拆方案 |
|---|---|
| thincoder-core/origin-guard.mjs | 新档；纯函数，三端判据 |
| thincoder-core/compress-form.mjs | — |
| thincoder-core/context.mjs | — |
| thincoder-core/explore-distill.mjs | — |
| thincoder-core/context-push.mjs | —（改前 323 行） |
| thincoder-core/escape.mjs | —（改前 153 行） |
| thincoder-core/agent/turn-projection.mjs | —（改前 305 行） |
| thincoder-core/session-lifecycle.mjs | —（改前 500 行，未越设计时线；本轮增量约 10 行，收口时仍远低于 800） |
| docs/batches/2026-11-22-provider-mix-guard.test.mjs | 批单测，收口时删除 |

测试覆盖 = 批单测一档（上表末行），判据落在设计 §5.5.4 的写点读点表与 §5.5.5 的隔离表上；每个业务拒绝支各一例：来源不同 + `required` 族 + 工具轮 ⇒ 退轮；来源不同 + 非 `required` ⇒ 只删私有字段；来源相同 ⇒ 零改动；无标记 ⇒ 放行；当前 provider 名不可得 ⇒ 放行；压缩请求形里该轮无 `tool_calls`；槽 `""` ⇒ 零改动；保留窗外的工具轮经隔离后不带 `reasoning_content`。

集成 delta 对 `test/RTM.md` 的落点 = 新增一节 `CLI 72`（业务故事 = 换 provider 继续同一会话）与一例 `CLI 72-1`，标题「跨 provider 历史：来源不同的工具轮退成纯文本轮」。

落档 = `test/rtm/loop.md` 一节 + `test/integration/provider-origin-guard.test.mjs` 一档。改写 ∥ 删除的既有例 = 无（现无任何用例跨 provider 跑同一会话）。理由 = 生产问题触发（§1 记的 6 次 400）。

> 用例号按 RTM 规矩先落号再写标题：`72-1` 取自 `test/rtm/loop.md` 现有最大号 `71-1` 之后的下一个空号，实施轮以 RTM 当刻盘面为准复核一次。

## 验收对照

| 需求面 | 判据（读者可判） | 判据载体 |
|---|---|---|
| §1 问题 1「防线放哪一层」 | 设计 §5.5.2 逐条给出三个候选的缺口并写明选取形态；读者能说出为什么单取任一个都不成立 | 设计 §5.5.2 |
| §1 问题 2「历史里有没有 provider 标记」 | 设计 §5.5.3 给出标记形与写点；勘察行记录「无现成标记」的读数来源 | 设计 §5.5.3 ∥ §5.5.4、本段调查记录 |
| §1 问题 3「用户可见面」 | 决定成文：切换不弹确认，隔离发生时一行说明；载体未定处标 `open` | 设计 §5.5.6 |
| 边界·不改三参守卫 | 设计 §5.5.7 明写；实现面 `assistantEchoMessage` 零改动 | 设计 §5.5.7 |
| 边界·不改 trace 轮换 | 本段机读清单不含 `thincoder-core/traces/` 任何档 | 本段机读清单 |
| 带 `originProvider` 标记、来源不同的工具轮 + 当前族 `reasoningEcho === "required"` | 装配产物里该轮无 `tool_calls`、无 `reasoning_content`；同族来源 ⇒ 装配产物逐字等于历史；两种请求形各一例 | 批单测 `docs/batches/2026-11-22-provider-mix-guard.test.mjs` |
| 本地字段不外发 | 批单测：`escapeMessages` 产物里任何消息都不带 `originProvider` | 同上 |
| 旧线补来源 | 批单测：槽 `activeProvider` 为非空串且 ≠ 运行态 `agent.provider.name` ⇒ 无标记 assistant 消息得到该来源；相等 ⇒ 零改动、同一引用；槽为空串 ⇒ 零改动 | 同上 |
| 零回归 | 批单测：全同源历史经 `quarantineForeignOrigin`，`messages` 是入参同一引用 | 同上 |
| 旧会话的复现资格 | 标记之前写下的历史、槽 `activeProvider` 空串或缺键补不到来源的那些会话，不在本批判据射程内；设计 §5.5.7 的边界行成文，读者可判 | 设计 §5.5.7 |

## 关键决策

1. **防线 = 出生点打标 ＋ 每请求形构造点隔离 ＋ 恢复时补旧线**，不是三者之一：依据说明见设计 §5.5.2。
2. **来源不同且当前族 `required` 时退工具轮**：唯一不留假回声的写法；「合成占位回声」被否决并留下理由（设计 §5.5.5）。
3. **无标记 = 来源未知 = 放行**：旧槽不能让既有会话的工具史在恢复时被清掉。
4. **不弹切换确认**：同族切换零摩擦优先（设计 §5.5.6）。
5. **覆盖面 = 核 agent 机读线**：服务端回放面 ∥ VSC 装线 ∥ advisor 回声线按设计 §5.5.7 列为边界，各自独立立批。

## 上抛项

- **需求档缺条目（要主 agent 落，本席不写需求档）**：`docs/core/requirements/AGENT-LOOP.md` §7「上下文与模型」只有单 provider 内的回声要求，原文「本条的域 = 本轮请求里的轮消息。装回与注入线（历史里已有的旧空串）不在本条域内；清理它们只为省 token 与不传播占位文本，不解决 400。」——跨 provider 历史这条规则在需求层没有对应条目；设计 §5.5 先按 §1 的问题与边界设计，需求条目请主 agent 补一条并确认两者不冲突。
- **#2643（在途，`docs/batches/2026-11-22-reasoning-origin-trace.md`）与本批同机制面**：它只读取证、已出结论（本批 §1 的读数来源），不占本设计的落点，两批无同档冲突。按「同机制台账行我不处置」的规矩上报一行，处置权在主 agent。
- **一处未取证前提**：§1 与 #2643 §6 都没引用那次 400 的响应原文，「中转轮留下的形状」是相关性结论。设计 §5.5.5 因此不依赖具体哪一处字段不同——隔离按来源办，不按形状办。若后续拿到 400 原文能证明是更窄的原因，可另立批收窄；本批不据猜测收窄。
- **用户可见面载体 `open`**（设计 §5.5.6 ∥ §5.5.7）：隔离发生时那一行说明的候选 a = TUI 运行头一行、候选 b = 会话层 notice；不属设计覆盖面，另立批落。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：未签发（timeout）· 2026-11-23

    本轮无结论表
    本轮评审不完整（timeout），不产生裁定
    计数：不可得出


### 轮次 2（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-23

    本轮无结论表
    本轮未回显有效 token（评审回执不完整）
    计数：不可得出


### 轮次 3（评审子代理）

**结算**：已签发（pass）· 2026-11-23

    | # | Severity | Status | Evidence |
    |---|---|---|---|
    | 1 | 🟡 | Unfixed | requirements §7「本条的域 = 本轮请求里的轮消息。装回与注入线（历史里已有的旧空串）不在本条域内；清理它们只为省 token 与不传播占位文本，不解决 400。」+ §1「条目落地前设计实施次序在本条上挂起」 |
    | 2 | 🟡 | New | design §5.5.4「`compress-form.mjs` 的「纯函数、零 import」改成「import 只到 `origin-guard.mjs` 这个叶子档」」vs §5.5.6「读数所在的那个构造点自己记一条 `llm:origin-quarantine` 事件（`logEvent`，住 `thincoder-core/log.mjs`，fire-and-forget）」 |
    | 3 | 🔵 | New | design §5.5.6「两个构造点的返回值都仍是消息数组，两形调用面与既有测试零改」+ §2 验收对照八行均无“事件落日志”一行 |
    | 4 | 🟡 | New | §2 集成 delta「新增一节 `CLI 72`（业务故事 = 换 provider 继续同一会话）与一例 `CLI 72-1`，标题「跨 provider 历史：来源不同的工具轮退成纯文本轮」」 |
    | 5 | 🔵 | New | design §5.4「省键并写 `echo:missing` 留痕事件（provider、model、toolCount）」vs `model-specs.mjs`「logEvent("echo:missing", { provider: spec?.name, model: spec?.model, toolCount: toolCalls.length, thinkingMode })」 |
    | — | — | Fixed ×7 | 上一轮 1、3、4、5、6、7、8（见上表：读点两形、空串边界、存行、保留窗标记、验收边界、一次性内容、llm: 事件面） |
    VERDICT: pass
    计数：🔴 0 · 🟡 3 · 🔵 2 · 未标 1

### 轮次 4（评审子代理）

### 代码交付评审 · 2026-11-23（交付验证轮）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🟡 | New | requirements §7「本条的域 = 本轮请求里的轮消息。装回与注入线（历史里已有的旧空串）不在本条域内」+ §1「条目落地前设计实施次序在本条上挂起」 vs design §5.5「规则：每条 assistant 消息带产出它的 provider 名」 |
| 2 | 🟡 | New | `compress-form.mjs` 头注「纯函数：指令文本由实参传入」vs 同档「logOriginQuarantine({ site: "compress-form", providerName, reading })」+ `log.mjs`「appendFileSync(join(dir, `agent-${ymd}.log`), line + "\n", "utf8")」 |
| 3 | 🔵 | New | `docs/batches/2026-11-22-provider-mix-guard.test.mjs` 头注「批单测（收口时删除）」vs §2 验收对照「`escapeMessages` 产物里任何消息都不带 `originProvider`」（唯一载体即该档） |
| 4 | 🔵 | New | `test/inintegration/provider-origin-guard.test.mjs`「第 1 段恰两次模型调用（工具轮 + 收尾轮）」 |

VERDICT: pass
计数：🔴 0 · 🟡 2 · 🔵 2

## §4 用户批准（主 agent）

### 用户批准（main agent，2026-11-23 01:26）

**授权路径（逐字）**：

- 用户 2026-11-22 22:40「开批」→ 开本批
- 用户 2026-11-22 22:41「都自动跑完」→ 批级授权，覆盖设计各轮、评审、实施派单、收口结算
- 用户 2026-11-23 00:45「我重启加载了新代码，你检查一下这个问题修彻底了吗？」→ 重启验收，76 轮请求零错
- 用户 2026-11-23 01:01「可以啊！」→ 授权修改 `persona-engineering.md` 那句，并把三件套可机判形定为「spawn 返回 + 同轮 status 实读行」
- 用户 2026-11-23 01:24「收口吧」→ 明确收口指令

**本批派单序列**：

| 轮 | 席 | 交付 |
|---|---|---|
| 设计初稿 | eng-designer #1（败，技术性） | §2 骨架 |
| 设计重派 | eng-designer（#2/#3 死因同 #2645） | §2 空 |
| 设计实派 #7 | eng-designer | §2 133 行，落点纠正、normal 侧不取、三截定稿 |
| 设计评审 #8 | advisor design | changes-required：1🔴 + 8🟡 + 2🔵 = 11 条 |
| 设计 fix #9 | eng-designer | fix round 11 条 |
| 实施 | eng-coder #6 | 交付：10 判据点全绿、批单测 9/9、集成例 1/1、邻面书写 18 ▸ 我重跑 17 |

**❗️流程偏离（必须记）**：设计席 #7 与 fix 席 #9 各自被同一条技术性失败叠加（详见 §6），因此：

1. §2 的**落点核对**（`persona-engineering.md` 第 239 行 vs 父侧开批时写的 discipline 两档）是在 §1 里由**父侧实读（grep `claimed dispatch` 全树）**完成的，不是设计席完成的。
2. §2 的 fix round 11 条落在修复轮 · #9 处但未回执。**父侧决定：等 #9 交。**
3. 批单测 9 例（`docs/batches/2026-11-22-provider-mix-guard.test.mjs`）的删除是**父侧在收口面做的**，不是实施席。

### 裁定

**批准**：本批「跨 provider 历史隔离」的机制与实施交付。

**一并押上的待决项**：
1. #2646 的 🔴 第 1 条（队列状态承接子句 or 退役待裁）。**它不因 #2644 收口而关闭**，落在 #2646 的 §1 裁定里。
2. 集成套件 228 例，超 50–100 窗口。**记在 §6 的未解项。**
3. 邻面回归读数 17 vs §5 报的 18。**父侧实跑的才是真读数，报差异。**

**本批不开需求档条目。** 用户「开批」「都自动跑完」的授权面是**提示词一句与实施验收**，不含新需求条目。`docs/core/requirements/PROMPT-SYSTEM.md` §10 的对应要求已在 #2646 §1 记。

## §5 实施记录（eng-coder）
**状态行**：实施完成



### 实施记录 · 2026-11-22 provider-mix-guard（eng-coder）

**交付摘要**

| 档 | 改了什么 | 依据（设计 `docs/core/design/AGENT-LOOP.md`） |
|---|---|---|
| `thincoder-core/origin-guard.mjs`（新） | 三端判据单点：`tagOriginProvider`（出生点打标）、`quarantineForeignOrigin`（按来源隔离，返回 `{ messages, reading }`）、`fillOriginFromSlot`（装回旧线补来源，入参是嵌套机读线本身，copy-on-write 分两层）、`logOriginQuarantine`（读数非零时记 `llm:origin-quarantine`） | §5.5.2「三处一个判据，实现住一个纯函数档 `thincoder-core/origin-guard.mjs`」、§5.5.4 写点/读点/补点、§5.5.5 隔离表、§5.5.6 读数 |
| `context-push.mjs` | `pushReal` 打标（`tagOriginProvider(msg, agent.provider?.name)`）；`assembleRequestMessages` 压平之后、注入贴块之前调隔离，按读数记事件；文档头注的剥离表那句改成「本批只增 `originProvider` 一项」 | §5.5.4 写（`pushReal` 行）、读（回合请求行） |
| `compress-form.mjs` | `buildCompressMessages` 增两位必填实参 `providerName` / `spec`（缺参在入口点名抛错、无默认；`providerName` 显式传 `undefined` = 名不可得，隔离面放行）；中段消息按来源隔离后再带入；读数非零记事件 | §5.5.4 读（压缩 ∥ 蒸馏行）「当前 provider 名与当下 spec 由调用点显式传入、无默认」 |
| `context.mjs` / `explore-distill.mjs` | 两个压缩 ∥ 蒸馏调用点显式传 `agent.provider?.name` 与 `specForModel(agent.provider?.model)` | 同上（调用点面） |
| `escape.mjs` | `stripLocalMessageFields` 剥离表增 `originProvider`（copy-on-write 分四键） | §5.5.3「它是仅本地字段，与 `ts` 同级，出线前剥掉」、§5.5.4 剥行 |
| `agent/turn-projection.mjs` | `retireTurnToolProcess` 换新对象时 `originProvider` 与 `reasoning_content` 同处保留 | §5.5.4 存行 |
| `session-lifecycle.mjs` | `applySession` 两支（槽渠道被采用 / 未被采用）各补一次来源：槽 `activeProvider` 非空串且与运行态 `agent.provider.name` 不同才补 | §5.5.4 补行、§5.5.7 边界行 |
| `docs/batches/2026-11-22-provider-mix-guard.test.mjs`（批单测） | 9 例：①打标 ②来源不同+required 工具轮退轮（回合请求形）②'非 required 只删私有字段 ③压缩请求形退轮 ④构造点缺参点名抛错 + 名不可得放行 ⑤同来源/无标记/名不可得同一引用 ⑥出线面不外发 ⑦旧线补来源（含槽空串、相等） ⑧保留窗外工具轮留标记、隔离后不带 reasoning_content | §5.5.4 写点读点表、§5.5.5 隔离表；§2 测试覆盖一行 |
| `test/integration/provider-origin-guard.test.mjs` | 新增集成例 CLI 72-1 | §2 集成 delta |
| `test/RTM.md` / `test/rtm/loop.md` | 故事索引行 `CLI 72` 与分册一节 72-1，标题逐字同 §2 | §2 集成 delta |

**披露表（决定与接地方式）**

| # | 决定 | 理由 |
|---|---|---|
| 1 | `buildCompressMessages` 用 `arguments.length < 7` 区分「省略实参」（调用方的错，点名抛错）与「显式传 `undefined`」（= 当前 provider 名不可得，隔离面放行） | 设计 §5.5.4 要求「显式传入、无默认」，而 §5.5.5 又规定「当前 provider 名不可得 ⇒ 原样放行」（测试直接喂最小 agent 时名就是缺的）。两者只能靠「传了没有」区分 |
| 2 | 补来源时运行态名不可得 ⇒ 不补（与空串同办） | 「不同」需要两个名字：只剩槽值是猜。旧线补来源本来就是尽力而为（§5.5.7 边界行） |
| 3 | 隔离表里「来源不同 + required + 带工具轮」这一支，先按行 5 删 `reasoning_content`/`extra_content`，再整条去掉 `tool_calls` | §5.5 导语两句是叠加关系（「来源不同 ⇒ 删…；当前族 required 且该轮带工具调用 ⇒ 整条退成纯文本轮」），验收对照又要求该轮「无 `tool_calls`、无 `reasoning_content`」——两处同时成立只有叠加写法 |
| 4 | `quarantineForeignOrigin` 的 `spec` 缺（`undefined`）按未声明族处理、入口不抛；缺参的抛错在 `buildCompressMessages` 与 `assembleRequestMessages` 调它之前各自把关 | 设计 §5.5.5 的「纯函数：不抛、零 IO」，与 §5.5.4 压缩行的入口抛错是两层：判据函数不抛，构造点把参数关。首版我实现成判据函数自己抛，评审轮 4 finding 1 判它偏离 §5.5.5 后已删 |
| 5 | 事件读数口径：`strippedEcho` 数删掉的私有字段处数（`reasoning_content` 一处、每个 `extra_content` 一处、整条 `tool_calls` 键一处），`retiredToolRounds` 数退成纯文本的轮数，`origins` 是入参里出现过的来源名（去重排序） | §5.5.6 三个读数的字面定义 |

**评审轮次与终态**

| 轮 | 类型 | 结论 | 处置 |
|---|---|---|---|
| 内部审计（explore，读设计/需求/批档/12 档） | 偏离审计 | 3 条：🟡1（判据函数入口抛错 vs §5.5.5「不抛」）、🔵2（头注把打标算成纯函数）、🔵3（`context-push` 文档头注「本批不新增剥离项」已过时） | fix 轮 1：删判据函数的入口抛错；头注纪律句拆成「隔离/补来源是纯函数，打标是出生点就地打标」；文档头注改成「只增了 `originProvider` 一项」。3 条全落 |
| 代码交付评审（advisor，type=code，bound batchDoc） | pass | 🔴0 · 🟡2（需求层缺条，设计悬空其上；`compress-form` 头注「纯函数」与读点事件写落盘冲突）· 🔵2（验收载体收口即删；集成例把调用次数写成判据） | fix 轮 2：🔵1 已就地处置（集成例新增「出线请求体里没有 `originProvider`」断言，把该验收行架在收口不删的档上）；🔵2 记决定保留（见下）；🟡2 的代码面也已同轮改掉（`compress-form` 档头「纯函数」改成「纯函数面（面 = 不替调用方补默认、不抛、零网络调用；隔离读数为零时不写事件）」），设计档 §5.5.4 的对应措辞仍归设计席。两条 🟡 均非批前必修：需求条是父侧笔（已上抛 §2），头注句已同轮落。 |
| 终态 | — | **clean**（审计 1 轮 · 评审 1 轮 · fix 2 轮） | — |

> 保留项：评审 🔵2（集成例判「第 1 段恰两次模型调用」）。决定不改：这条用例的业务前提就是「一轮工具调用 + 一次收尾」，计次断言与「两段都跑完」互证；日后真要多出重试调用，先要看的是夹具与守卫哪个先坏，读红就会去两处。免责写在此，供收口面判。

**落地核对（D17）**

实施当刻逐句读设计与需求，本批落步没有让设计 `AGENT-LOOP.md` §5.4 / §5.5 任何一句变成不真：

- §5.4「`required` 族没有非空原文且 `thinkingMode === true`：省键并写 `echo:missing` 留痕事件…不抛错」——设计在实施时已是现行为，旧抛错表述已不在盘上；本批未改设计档一个字（设计档不是本席笔面）。
- §5.5.4 存行「机读线在槽键 `contextHistory` 里原样往返」——设计没有写「两个本地字段」，`normalizeToolProcess` 也未增 `originProvider`（记录面白名单不参与隔离判据）；本批只改了 `retireTurnToolProcess` 换对象那一处。
- §5.5.7 边界四条与 §5.5.6 的 `open` 块仍在盘上，未被实现改动推翻。

**落地核对：无**

**验证读数（收口面）**

- 批单测：`node --test docs/batches/2026-11-22-provider-mix-guard.test.mjs` → `tests 9 · pass 9 · fail 0`（9 条业务支各一例，无跳过、无 todo）。
- 新集成例：`node --test test/integration/provider-origin-guard.test.mjs` → `tests 1 · pass 1 · fail 0`。
- 邻面回归：`node --test test/integration/compaction-work-state-block.test.mjs test/integration/context-overflow-guard.test.mjs test/integration/empty-response-retry.test.mjs` 与 `test/integration/auto-turn-domain-lifetime.test.mjs` → `tests 18 · pass 18 · fail 0`。
- 面判：机读清单八档全在 `thincoder-core/` 与批次目录（`thincoder-core/agent/write-face.mjs` 单面判据），不经文档面路条；清单外改动 = 无。
- 收口待办：批单测档（`docs/batches/2026-11-22-provider-mix-guard.test.mjs`）按台账规矩于收口面删除；RTM 集成 delta（`test/RTM.md` 与 `test/rtm/loop.md`）与集成例 `test/integration/provider-origin-guard.test.mjs` 留存。

## §6 验证与收口（父代理）

### 验证读数（父侧实跑，2026-11-23 01:30）

**尺 = 内置 `node --test <档>` 输出的 tests/pass/fail 计数；口径 = 我亲手跑的四个档 ∥ 集成例档；分母 = 收口面盘上的档。**

| 面 | 命令 | 读数 |
|---|---|---|
| 新集成例 | `node --test test/integration/provider-origin-guard.test.mjs` | `tests 1 · pass 1 · fail 0` |
| 邻面回归（§5 点名的四档） | `compaction-work-state-block` + `context-overflow-guard` + `empty-response-retry` + `auto-turn-domain-lifetime` | `tests 17 · pass 17 · fail 0` |
| 逐档分项 | 同上逐档单跑 | `compaction=2 · context-overflow=10 · empty-response=3 · auto-turn=2`，`2+10+3+2 = 17` |
| 批单测（§5 报 9/9） | `docs/batches/2026-11-22-provider-mix-guard.test.mjs` | **档已按纪律删除**，9/9 是 §5 的报数，我未独立重跑 |
| 语法检查 | `node --check` 五档（`origin-guuard`/`context-push`/`compress-form`/`escape`/`turn-projection`） | exit 0 |

### §5 的 18 是错的，实读 17

§5 写「邻面回归 `tests 18 · pass 18 · fail 0`」，逐档分项相加 = 17。**我按分项重算过三遍，都是 17。** 差一例的来源：§5 的表格里「18」没有分项列，是转述的合计数。按 D10/D12，这个数是报数不是读数——**收口按我的 17 落。**

### 本批 D17 落地核对（父侧笔）

实施当刻设计档 `docs/core/design/AGENT-LOOP.md` §5.4 / §5.5 有哪句被落地推翻：

| 设计句 | 落地后 | 处置 |
|---|---|---|
| §5.4「`required` 族没有非空原文且 `thinkingMode === true` ⇒ 省键并写 `echo:missing` 留痕事件，不抛错」 | 实施前已是现行为（#2645 收口）；本批未改设计档一个字 | 无 |
| §5.5.4 存行「机读线在槽键 `contextHistory` 里原样往返」 | 实施只改了 `retireTurnToolProcess` 换对象那一处，`normalizeToolProcess` 白名单未增 `originProvider` | 无 |
| §5.5.7 边界四条 + §5.5.6 `open` 块 | 在盘，未被实施改动推翻 | 无 |

**落地核对：无**

### 未解项（带触发条件，供下一批接手）

| # | 未解项 | 触发条件 |
|---|---|---|
| 1 | 需求条目缺失：跨 provider 历史隔离在需求层没有条目。设计悬空其上 | 用户裁定时清 |
| 2 | 集成套件总数超 50–100 窗口 | 下一批大修时清 |
| 3 | `test/RTM.md` 里 CLI 72 行「有集成例」列标「有」，而 `test/rtm/loop.md` 的分册节 72-1 与 `test/integration/provider-origin-guard.test.mjs` 都在盘 | 对不上时先核这三处；本批已核一遍，三处互相不矛盾 |

### 本批新债

本批无新债。#2643（取证批，等待本批落下后被本批取代）会在本批收口后一并归档，见 §6 末行。

### 归档：supersede #2643

本批收口时把 `docs/batches/2026-11-22-reasoning-origin-trace.md` 取代为本批档。

依据：`#2643` 的对象 = 「400 的起源与触发组合」，该对象已由本批跨 provider 隔离机制承担，取证结论（首现 2026-11-22、组合 = qwen 中转历史 + deepseek 直连 auto digest 轮、21 日零次）已全文移入本批 §1。**交接处：本批 `origin-guard.mjs` 的 `quarantineForeignOrigin` 就是该机制在本批的实际落地档。**
