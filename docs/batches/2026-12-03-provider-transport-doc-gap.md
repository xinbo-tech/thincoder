# 2026-12-03 · provider-transport-doc-gap
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-12-03 · 来源 = 用户本会话指令「文档是不是应该补啊！」；缺口由两条只读支线查出（四类事实在文档树零文字）。
> 台账 = #136「provider-transport-doc-gap」（— · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-12-03
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 8ab36146a14a67281aade8cce45064a4f7020e60
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

**目标**：把四个 transport 的形制事实补进 `docs/core/design/PROVIDER.md`，让「系统现在怎么建的」在文档里有落点，不再只住在代码里。

**用户指令（逐字）**：「文档是不是应该补啊！」

**查证行**：本轮实读了 `docs/core/requirements/PROVIDER.md` 与 `docs/core/design/PROVIDER.md` 两份整档（需求 §1 「chat/createProvider 对 OpenAI 兼容、Anthropic、Google、Responses 提供统一结果与错误语义」；设计 §4 「readSSE 处理增量、完整快照、usage、畸形 tool calls 和中断」）。

**缺口读数**：`docs` 全树 grep 十四个关键词，`previous_response_id` ∥ `x-api-key` ∥ `anthropic-version` ∥ `streamGenerateContent` ∥ `errFrameError` ∥ `input_tokens_details` ∥ `mergeToolCalls` ∥ `sanitizeSchema` ∥ `builtinToolsFor` ∥ `isStatefulHost` ∥ 双轨 ∥ 状态化 ∥ 开链 ∥ 认证头 —— 十四词全部零命中（非过程档）。

**四类空缺**（本批要补的）：端点与认证；四条流各自的帧模型（结束信号 ∥ usage 时机 ∥ finishReason 落点 ∥ idle 看门狗 ∥ 错误帧）；usage 与 tool_calls 的归一归属；Responses 的状态化链。

**待用户裁、本批不写的两项**：需求档 §6 是否补「四条 transport 的工具回放共性」；Google 的 apiKey 走 URL query 与需求 §5「凭据和敏感配置不进入日志」之间的张力。

## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

**归属决定**：全部补进 `docs/core/design/PROVIDER.md`，用**子节**（§2.1 ∥ §2.2 ∥ §4.1 ∥ §4.2）而非新一级节。理由：插入一级节会让现存的 §5–§11 全部重编号，而 `CONTEXT-COMPACTION.md` ∥ `MODEL-SPECS.md` 等异档按小节号引用本档（例：本档 §7.1 反向引用 `CONTEXT-COMPACTION.md` §2.1 ∥ §2.2）。

**为什么补而不改代码**：本批只做事实转述，不改任何 `.mjs`。查出的两处行为不对称（温度夹取、规格入口）写进文档为当前行为，是否要改由用户裁。

**库外 = 已查**：无外部面（本批只转述本仓源码与既有文档，不断言任何外部服务行为）。

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| docs/core/design/PROVIDER.md | §1 补一句归属（哪些共享、哪些四条各一份）；§2 下加 §2.1 四条 transport 的请求形制、§2.2 Responses 的状态化链；§3 补第二份重试实现的归属；§4 下加 §4.1 三条非 OpenAI 流的帧模型、§4.2 归一归属与已知不对称；§6 补规格入口不对称的指针 |

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

轮次 1 · 交付验证评审（全范围）

| # | 严重度 | 状态 | 证据 |
|---|---|---|---|
| 1 | 🔴 | New | PROVIDER.md §6「OpenAI 形 ∥ Google 由本节的 `providerSpec` 取（§4.2）」∥ §4.2「Google 面按原值发出，不夹取、不取整」；`tempRange` 在 provider 层只被 core.mjs ∥ anthropic.mjs ∥ responses-request.mjs 读，google.mjs 零处 |
| 2 | 🟡 | New | PROVIDER.md §2.1「`provider.chatPath` 只有这一条读。」∥ generate-title.mjs「const chatPath = provider.chatPath ?? "/chat/completions"」 |
| 3 | 🟡 | New | doc_check(report)「docs/core/design/PROVIDER.md 第 146 段 356 字，超过 300」= §4.2「usage 四处：」段（本批新增）∥ 批档 §4「无超长段落」 |
| 4 | 🟡 | New | PROVIDER.md §4.1 表 usage 取值时机行 Anthropic 格「`message_delta`」∥ 同节「否则 `message_start` 被静默丢掉，连带丢 usage」 |
| 5 | 🟡 | New | 批档 §4「本批验证读数（2026-12-03）」（§6 的验证正文本体，落在收口步骤之前） |
| 6 | 🟡 | New | PROVIDER.md §2.1「apiKey 随 URL query，无认证头」∥ requirements/PROVIDER.md §5「凭据和敏感配置不进入日志」 |
| 7 | 🔵 | New | PROVIDER.md §4.2「（含快照帧的前缀补差与丢弃计数）」 |
| 8 | 🔵 | New | PROVIDER.md 新增 §2.1 ∥ §2.2 与 core.mjs「§2.2 发送面同源」撞号；该指称的含义由 run-stages.mjs「`CONTEXT-COMPACTION.md` §2.2「stats、守卫和压缩使用同一预算对象」」坐实 |

计数：🔴 1 · 🟡 5 · 🔵 2（其中 #2 ∥ #3 ∥ #4 标 must-fix；#5 ∥ #6 为过程记录 ∥ 协同项，不阻断）

VERDICT: changes-required

### 轮次 2（评审子代理）

轮次 2 · 交付验证（只核验轮次 1 八条发现的修复主张）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🔴 | Fixed | PROVIDER.md §4.2「温度区间只在三面被读：Anthropic 与 Responses 的发送面走静态表 `specForModel(provider.model)`，OpenAI 形走四层链 `providerSpec(provider, settings)`（§6）。**Google 不读 `tempRange`**」∥ §6「**Google 不读 `tempRange`**」两处同口径；代码复核：`tempRange` 在 thincoder-core/provider 只被 core.mjs ∥ anthropic.mjs ∥ responses-request.mjs 读，google.mjs 零处，且 google.mjs「temperature: modelParams?.temperature」原值发出 |
| 2 | 🟡 | Fixed | PROVIDER.md §2.1「四条 transport 的分派内只有 OpenAI 形读 `provider.chatPath`。另有一处读在标题链（`generate-title.mjs`）」；代码复核 generate-title.mjs「const chatPath = provider.chatPath ?? "/chat/completions"」 |
| 3 | 🟡 | Fixed | docs/core/design/PROVIDER.md §4.2「usage 归一四处，各写一份，映射到同一内部形状：」已拆成一条引语加四行列表；本轮 doc_check(report) 命中 6 处（第 27 段 460 字 ∥ 第 265/267/271/273/277 段），无一落在本批改动内 |
| 4 | 🟡 | Fixed | PROVIDER.md §4.1 表 usage 取值时机行 Anthropic 格「`message_start` 与 `message_delta`（后者覆写）」；代码复核 anthropic.mjs「if (json.message?.usage) result.usage = json.message.usage」（message_start）与「if (json.usage) result.usage = json.usage」（message_delta） |
| 5 | 🟡 | Fixed | 批档 §4「本段归位说明：本段原载的是验证读数（属 §6 的正文本体），已按评审发现 #5 移入 §6；本段只留批准本身。」——§4 已无验证正文 |
| 6 | 🟡 | Accepted | 批档 §4「两项裁定后各自落文档树（设计档该格 ∥ 需求 §5），别只留在批档里。」（协同项，R5：待用户裁，理由成立，关闭） |
| 7 | 🔵 | Fixed | PROVIDER.md §4.2「（快照帧下 arguments 是覆盖不是追加；无名槽丢弃与丢弃计数；缺 id 合成 `call_<N>`）」；代码复核 sse.mjs「slot.arguments = snapshot && existed ? arg : slot.arguments + arg」 |
| 8 | 🔵 | Accepted | PROVIDER.md §7.1 已补文档名：「（有效窗口，已过档位封顶——`CONTEXT-COMPACTION.md` §2.1）」「（本次实发 `max_tokens`——`CONTEXT-COMPACTION.md` §2.2）」；残余裸引只在 provider/*.mjs 注释（本批改动之外，已在 §6 修复记录如实记未做）——🔵 非阻断，理由成立 |
| 9 | 🟡 | New | 批档 §6 在这一步之前有正文：§6 载着「**验证读数（2026-12-03 · 收口轮）**」与修复记录，而本档 §1 状态仍为「进行中」（收口未落）——留什么由收口定 |

计数：Fixed 6 · Accepted 2 · New 🟡 1（🔴 0 · 🟡 1 · 🔵 0）

VERDICT: pass

## §4 用户批准（主 agent）

**用户批准（逐字）**：「收口吧」——2026-12-03。

**本段归位说明**：本段原载的是验证读数（属 §6 的正文本体），已按评审发现 #5 移入 §6；本段只留批准本身。

**本批范围内已定的事**：补写方案（用子节、不插一级节）与「只转述事实、不改任何 `.mjs`」两项由本批自决并写在 §2。

**未结项（带出本批，不随流程档消失）**：

- 需求档 §6 是否补一条覆盖四条 transport 的工具回放共性句。
- Google 的 apiKey 走 URL query（设计档 §2.1 已如实记）与需求 §5「凭据和敏感配置不进入日志」之间的张力 —— 要不要在需求侧或代码侧处置。

两项裁定后各自落文档树（设计档该格 ∥ 需求 §5），别只留在批档里。


## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



**实施记录（主 agent，2026-12-03）**

改了一个文件、六处，全部在 `docs/core/design/PROVIDER.md`：

| # | 位置 | 改动 |
|---|---|---|
| 1 | §1 | 补一句归属：哪些四面共享、哪四项四条各一份实现（指 §4.1 ∥ §4.2） |
| 2 | §2 下新增 §2.1 | 四条 transport 的请求形制：八行对照表（端点 ∥ 认证 ∥ 系统提示 ∥ 角色名 ∥ 工具结果 ∥ 图像 ∥ 思考控制 ∥ 续写）加七条「只在 OpenAI 形上」的机制清单 |
| 3 | §2 下新增 §2.2 | Responses 的状态化链：三张 host 名单、链 key 与失效重发、四处请求体异形、服务端执行的内置 `web_search` |
| 4 | §3 | 补第二份重试实现的归属（`core.mjs` 自带那份与 `provider/retry.mjs` 并列，及其三项额外诊断） |
| 5 | §4 下新增 §4.1 ∥ §4.2 | 四条流的帧模型七行对照表；归一归属（usage 四处 ∥ tool_calls 五处 ∥ finishReason 四处）与两处规格不对称 |
| 6 | §6 | 补「规格入口不是唯一的」指针（温度区间在 Anthropic ∥ Responses 走静态表 `specForModel`） |

**没有写的（有意留白）**：需求档一字未动（两项待用户裁，见 §1）；代码一字未动；两处行为不对称（Google 不夹取温度、Anthropic ∥ Responses 走静态表取区间）只如实记录当前行为，本批不造「为什么」，是否要改由用户裁。

**旁枝备忘**：空档期另有一实例 pid=31284 活跃；本批只碰这一个文件以避让。

## §6 验证与收口（父代理）

**验证读数（2026-12-03 · 收口轮）**

- `doc_check` `report`（整档判）：改前 7 处命中，其中**只有 1 处落在本批改动内**（§4.2 的 usage 段落，356 字）。改后 6 处命中，**全部在本批改动之外**（第 27 段 460 字 = §2 的思考 off 形段；第 265–277 段共 5 处 = §10 的图像与签名段）；本批新增文本零命中。
- **gate 模式的读数不能作证**：本批两轮 `doc_check mode:gate` 都报 `DOC-CHECK GATE: PASS`，而 `report` 模式同时查出本批改动内的超长段落 —— 本会话里 gate 没取到改动区间（本批档在途、未被绑定），于是它「什么都不判」也读作 PASS。所以「零命中」这四个字只有 `report` 能证，这是评审发现 #3 的实质。
- 正向核对：新写进的符号名逐个回源码确认存在（`isStatefulHost` ∥ `isStoreRequiredHost` ∥ `isNonStatefulHost` ∥ `chainKey` ∥ `builtinToolsFor` ∥ `normalizeUsageCache` ∥ `normalizeUsage` ∥ `mergeToolCalls` ∥ `finalizeToolCalls` ∥ `mergeRetryToolCalls` ∥ `toolBlocks` ∥ `mapAnthropicStopReason` ∥ `mapGeminiFinishReason` ∥ `parseAnthropicStream` ∥ `parseGeminiStream` ∥ `readResponseStream` ∥ `specForModel`）；评审 #2 的证据（`generate-title.mjs` 的第二处 `chatPath` 读）已回源核过。
- 未跑：任何 `.mjs` 单测与集成测试 —— 本批零代码改动。not integration-test verified — the parent-side closeout run is the only integration-test run.

**修复记录（轮次 1 → 收口）**

| 评审 # | 处置 | 落在哪 |
|---|---|---|
| 1 🔴 | 改：温度区间来源收窄到真读它的三面，Google 单列「不读 `tempRange`」 | 设计档 §4.2 首条 ∥ §6 段 |
| 2 🟡 | 改：`chatPath` 那句收窄为「分派内只有 OpenAI 形读」，并点名标题链那处读 | 设计档 §2.1 |
| 3 🟡 | 改：`usage 归一四处` 段拆成一条引语加四行列表（356 → 合规）；并按真读数重写本节验证行 | 设计档 §4.2 ∥ 本段 |
| 4 🟡 | 改：usage 时机行 Anthropic 格补 `message_start`（与同节 BOM 注解同口径） | 设计档 §4.1 |
| 5 🟡 | 改：验证正文归 §6，§4 只留批准本身与未结项 | 批档 §4 ∥ §6 |
| 6 🟡 | 留：待用户裁，裁定后落文档树（§4 未结项） | — |
| 7 🔵 | 改：tool_calls 表 OpenAI 形格改为「快照帧下 arguments 是覆盖不是追加」加缺 id 合成 | 设计档 §4.2 |
| 8 🔵 | 半改：本档内可达的那半已做（§7.1 四处裸引「同档 §2.2」补上文档名）；剩下那半在代码注释里（`provider/core.mjs` 等处的裸引），属本批改动之外的文件，未动 | 设计档 §7.1 |

**本批未做的（如实记）**：需求档一字未动；代码一字未动；评审 #6 的两项待用户裁。
