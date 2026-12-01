# 供应商与模型（PROVIDER）· 设计

> 需求 = `docs/core/requirements/PROVIDER.md`。
> 相邻设计档：`CONTEXT-COMPACTION.md` 的请求预算与 `TIMEOUT-DIGEST.md` 的分窗。对齐 = 单点装配、同源规格。
> 勘察证据：已读 chat、retry、模型清单、窗口链、请求头、wait 与凭证守卫。相关 = 当前统一 core 面。

## 1. 模块

provider/core.mjs 编排；sse.mjs 读 OpenAI 流；anthropic/google/responses 是原生 transport；errors/retry/rate/normalize 负责共享规则；model-specs/model-context 负责规格；list-models 拉取候选。

统一返回 content、reasoning、toolCalls、usage、finishReason 与当前警告/中断/partial 字段。

## 2. chat 流程

1. providerSpec 取预算与能力。
2. 净化本地字段、图像与工具配对。
3. 校验密钥并分派 format。
4. 组请求体、rateGate、requestWithRetry。
5. 读流并修正 usage。
6. 处理中断/partial、过载与当前续写。
7. 返回统一结果。

压缩、越窗与图像自愈按各自显式路径，不进入普通 400 重试。

思考的 off 形按规格装配：Google 传输面上，`thinkAlwaysOn === true` 的族一个 `thinkingConfig` 都不发（关闭为 no-op），其余族发 `thinkingBudget: 0`。两条路径（传输层与标题链）共引 `think-off.mjs` 的 `googleThinkingOff`，它**只回答 wire 形态**；「能不能对用户宣称 OFF」归 `thinkOffPath`（单源 `MODEL-SPECS.md` §4，CLI `/think` 与 VSC 徽标均读它）。`thinkingLevel:"none"` 不是合法枚举，发它会把整次请求打成 400。发 `thinkingBudget: 0` 这一支**当前无真实上游读数**：唯一取到受理读数的 `gemini-3.8-flash` 属强制思考族（走零发支、永不收到这个字段），四条 pro/flash 行在本期 key 下均 404——它们的 off 宣称与这一支的受理同属未验证，待可达时重测。

## 3. 重试与超时

`provider/retry.mjs` 的 `requestWithRetry` 与 OpenAI 主链共用状态集、次数、退避和 Retry-After 语义。流已经产出后的续写与过载处理不属于这里的 HTTP 建连重试。

### 3.1 可重试输入与停止条件

- 可重试 HTTP 状态固定为 408、409、425、429、500、502、503、504。
- `request()` 抛出的非 AbortError 异常进入重试；AbortError 立即透传，不消耗后续尝试。
- 401、403 立即失败。其他 4xx 除 429 和上述可重试状态外立即失败，未列入的其余响应状态也直接抛错。
- 429 先经 `isNonRetryableError` 判断余额、计费或配额语义；命中后立即失败并发出 quota 等待相，不按限流重试。
- `response.ok` 立即返回。达到尝试上限后抛出带 attempts、最近状态与可用 cause 的错误，不再等待。

### 3.2 次数与普通退避

`MAX_RETRIES=3`，缺省 `maxAttempts=MAX_RETRIES+1`，因此总计 4 次尝试，即首次请求加 3 次重试。调用方可用 maxAttempts 覆盖次数。

前一次不是 429 时，第 2、3、4 次尝试前分别等待 1、2、4 秒，公式为 `2 ** (attempt - 1) * 1000`。429 已在当次响应后按 Retry-After 规则等待，下一次循环不叠加这组指数等待。

### 3.3 Retry-After

`parseRetryAfter` 接受非负秒数或 HTTP-date。合法正等待时间以 300 秒为上界；日期按当前时间换算，负等待截为 0。

头缺失、无法解析或换算后不大于 0 时，按本次请求内 rateLimitHits 依次回退到 15、30、60 秒；超过三档后仍用 60 秒。只有还有后续尝试时才等待并发出 retry 相，秒数向上取整。

### 3.4 中断与超时

`sleepInterruptible` 在 signal 已 aborted 时立即抛出 provider/sleep 来源的中断；等待期间 abort 也立即拒绝并移除监听器。无 signal 时使用共享 sleep hook。

头阶段使用 fetchTimeoutMs；body 首 chunk 与流中途按 TIMEOUT-DIGEST 分窗。abortInfo 保留真实来源。

## 4. 流与适配

readSSE 处理增量、完整快照、usage、畸形 tool calls 和中断。snapshot 内容按前缀补差，tool call 槽不重复追加。

Anthropic 转换 system、tool_use/tool_result；Google 映射 role、inlineData、thought 与 functionCall；Responses 处理 error 帧和当前 max_output_tokens 规则。

Google 工具参数声明在 `provider/google.mjs` 的 `normalizeTools` 一处投影。投影按「已实测被接受的字段」白名单保留，其余键在任意深度剥离；`type` 数组形折成单值（含 `null` 时置 `nullable`）；`items` 数组形取首元素；布尔属性 schema 折成空对象；`enum` 只发全字符串取值（proto 侧是字符串表，含非字符串就整键丢弃——不改写值型）。

本地 `$ref`（`#/definitions/<k>` ∥ `#/$defs/<k>`）在剥离定义表之前按根节点解析，解析不到或成环时降级为空对象；解析成功时 `$ref` 的兄弟键（`description` ∥ `default` ∥ `nullable` 等）并回结果，同键以兄弟为准。形态降级而请求照发，工具仍可调用。

标量键连值型一并校验——实测值型错配同样 400：`format`/`title`/`description`/`pattern` 只收字符串，`minimum`/`maximum`/`minLength`/`maxLength`/`minItems`/`maxItems` 只收有限数字，`propertyOrdering` 只收字符串数组；`default` 与 `example` 原样（任意 JSON）。

展开还受两道量墙约束：递归深度 24 层、单次投影节点预算 2000，越过即降级为空对象。为什么要有节点预算：`$ref` 组成的**无环** DAG 能在深度墙之内展开成指数级节点，而展开跑在请求装配路径上，深度墙单独拦不住它。

为什么必须投影：2026-12-01 对 gemini-4-neon 实测，同一 key 纯文本请求 200，带含扩展关键字的工具声明即 400 `INVALID_ARGUMENT`（「Unknown name … Cannot find field」）；工具声明来自本机工具与外部 MCP 服务器，形态不受本仓控制。为什么只在这里：`core.mjs` 的 google 分支是唯一的 OpenAI 形→Gemini 形转换入口，另起路径会让投影漏项。

normalizeToolPairing 修 owner 顺序与孤儿；escapeMessages 清孤立代理。净化只改线上载荷，不改人读史。

## 5. 规格

MODEL_SPECS 声明 context/maxOutput/thinking/续写/multimodal/reasoningEcho/effort 等当前能力。

lookupSpec 取末段、小写并按当前前缀匹配；specMatch 暴露是否命中。未知模型使用 DEFAULT_SPEC 并告警。

## 6. 上下文四层

providerSpecResolution 依次读取：

1. modelContext 的模型级 K 值。
2. listModels 缓存的 token 值。
3. 静态表 token 值。
4. DEFAULT_SPEC。

**旧键 provider.context 已退役**（2026-11-29 用户裁定）：它不是这四层里的任何一层，代码里不留读取面；仍写在配置文件里的该键不参与解析，要声明窗口请用 modelContext。

**档位上限是策略面，不在这四层里**：有效窗口 = min(providerSpec 的上下文, `agent.contextCaps[档位]` × 1024)，缺省 tiny 512 / normal 1024 / engineering 1024（K，2026-11-30 用户裁定翻倍）。四层回答的是「模型窗口」这个事实，档位不改变它；封顶在 `CONTEXT-COMPACTION.md` §2.1 的 `effectiveWindow` ∥ `budgetOf` 上落一次。

listModels 在既有成功拉取后按归一 baseURL 整条替换缓存；失败不清旧缓存。providerSpec 保持同步，未命中落下一层。

**返回形状门**：listModels 只在载荷形状读得出来（`data[]` ∥ `models[]` 是数组）时返回；形状读不出即**明确抛出**，不返回伪空清单（需求 §2 逐字）。「渠道如实报零个模型」（数组且空）照常返回 `[]`，与「载荷读不出」不同判。抛出后走既有失败面：`channelUnavailableMessage` 出失败长句，`classifyProbeFailure` 落 `malformed`；`probeChannelModels` 因此回 `{ ok:false, error }` 而非「可用但零候选」。

formatDeclaredContextK 统一 K/M 展示。异常值用当前阈值告警但照用。

**输出上限分两个面**：静态表的 `maxOutput` 是**能力面**（模型族最多能输出多少），现在同时是输出预留链的第三档（`CONTEXT-COMPACTION.md` §2.2.3）；同一份 `/models` 自报里的 `max_output_tokens ∥ max_completion_tokens` 走平行的 `listedOutputTokens` 读面进 reported 档，不改本表的 `maxOutput` 本体。自报值超过本表 `maxOutput` 四倍时告警一次，照用不截断。预算面判定（含四个档的优先级表与实调读数）见 `CONTEXT-COMPACTION.md` §2.2.3。

## 7. 模型选择

resolveProviderPlan({providers,defaultModel,slot}) 返回 state/source/channel/model/provider/reason。

渠道顺序：有 key 的槽渠道 → defaultModel 渠道 → 首个有 key 渠道。模型顺序：槽模型 → 同渠 defaultModel → null。

state=ok/fallback/invalid。fallback 必须明示，invalid 给配置引导。无 name 的条目在装载时过滤并记录 providersDropped，不改写原配置。

/model 打开时 reloadProviders 重读盘面，按 name 保留会话态；读失败明确报错，不拿旧表冒充现况。

### 7.1 切换回显的基准

切换成功后那一行报两个量，各读自己的单一出口：`ctx` = `policyBudget().window`（有效窗口，已过档位封顶——`CONTEXT-COMPACTION.md` §2.1）；`out` = `requestBudget().maxTokens`（本次实发 `max_tokens`——同档 §2.2）。单点实现 = `model-picker.mjs` 的 `modelEchoText`。

封顶生效时两栅都连封顶前的数一并写出：`ctx 1M→256K`（模型窗口 → 有效窗口）、`out 102K (capped from 128K)`（封顶前的请求量 → 封顶后的实发）。只报小了的那个数，读的人会以为模型本来就只有这么大。

等比缩过的输出另附一句 `scaled from <基准>`：`out 96K (spec, scaled from 384K)`；封顶与缩放同时生效时两段并写。缩前量读预算对象的 `requested`（同档 §2.2），基准读 `scaledFrom`（只在比例真的小于 1 时非 `null`）。不附基准，读的人会把「按档位缩过的量」当成模型能力。

未封顶的 `out` 附来源词 `explicit ∥ reported ∥ spec ∥ absent`（同档 §2.2.3 四档）。`spec.maxOutput` 不上这一行：它是模型**最多能**输出多少，不是这次请求会输出多少（同档 §2.2.1）；写上去就把能力当成了读数。

模型窗口只以「封顶前」那一栅的来源出现在这一行；一切派生读数（`limit` ∥ `threshold` ∥ 百分比分母）仍只从 `policyBudget` 取，端侧不另立算式。

### 7.2 菜单层级（名词优先 · 两级）

`/model` 是**两级面**，**名词优先**：先选渠道，再在该渠道的菜单里选模型或改设置。

- **L1**：渠道行（`action:"open-provider"`）+ `Management` 区的 `Add provider…` / `Remove provider…`。
- **渠道菜单**：设置组与模型组同屏，两个 header 作视觉分组（header 不参与选中与过滤——`pickers.mjs` 的 `pickerItems` 只收 `type:"item"`）。
  - `Settings`：`Set / change API key…` / `Set context window (K)…` / `Set provider proxy…` / `Set Google Search grounding…`（仅 `format === "google"` 的渠道有这一行——见 §10.1；非 Google 格式不显示一个存了也永远不发的开关），行上带该渠道现况（`has key` ∥ `ctx …` ∥ 代理**生效态** ∥ `grounding on/off`）——菜单本身即该渠道的读数面。代理态按 `PROXY.md` §1 的生效判据出词：`proxy` 仅当旗 ∧ `proxy.uri` 在案（读派生值 `proxyUri`），只开旗无 uri 报 `proxy (no uri)`——与写面回显同一口径，不把静默直连报成 `proxy`。
  - `Available models`：模型候选**就地展开**（运行期拉取），会话当前模型行带 `← session` 标记。选中一行即关整个 picker；设置项走完该流后重开本菜单。

开屏时光标落在设置组首项（模型候选异步落地前没有可指向的模型行）——这是有意的取舍，不是遗漏。

过滤是全局的：`pickers.mjs` 的 `pickerItems` 按 `text` 过滤全部 `type:"item"`，敲字时设置项也会一起消失，清空过滤即回。分组标签不受影响（header 不参与过滤）。

2026-12-01 用户两次裁定：① 此前 L1 的 `Set …` 项是**动词优先**——先选动作、再在流里重问一次渠道（用户刚选过的那个）；三个写面因此都带可选 `providerName` 参数，给了就跳过选渠道（不给仍自问——防御面，当前树内只有渠道菜单一个调用方）。② 模型表原占独立一级（`Models…` → 候选屏），多一跳不直观，现直接展开在设置项下方。

`Management` 只留增删渠道——渠道级设置全部挂在渠道行下，不再单列。

## 8. 请求头

withUserAgent 先移除任何大小写 user-agent，再写 ThinCoder/<surface>/<version>。setClientIdentity 由端启动调用。

最终头 = withUserAgent(provider.headers) 后叠内置协议头。${sessionId} 在每次请求时由 getSessionId 替换。

该装配覆盖当前 chat、Responses、Anthropic、Google、标题和模型清单等通路。

## 9. onWait 与凭证

waitStatusOf/waitStatusText 把 gate/retry/overloaded/quota 映射到核 i18n。warn、未知或缺秒返回 null。

addProviderEntry 在一次 persistRaw 中同时写条目与 key。chatImpl 在 resolve secrets 后、分派前拒绝空 key。

## 10. 图像与签名

stripImagesForTextModel 与 capHistoryImages 只处理请求副本。图像拒绝自愈用 stripRejectedImages、机读注记、llm:image-heal 和一次重发。

Google `convertMessages` 在保留文本和图像投影的同时，将 assistant `tool_calls` 转为 `functionCall`，将 tool 消息转为 `functionResponse`。工具结果不再经过普通文本 part；`functionResponse.response` 使用 `{ result: <工具文本> }`。结果名按三面依次取：消息 `name` ∥ 声明面 `tool_calls.id → 工具名` 表（同一份消息序里 assistant 声明过的 id 才是权威——旧会话与异 provider 历史的 id 不是 `<name>_<N>` 形）∥ 从调用 id 移除序号后缀。三面都取不到 ⇒ 该条结果退出本次请求副本并记 `google:unmatched-tool-result`，不整轮报错（`functionResponse.name` 是必填字段，Gemini 无法表达这条结果；丢掉一条结果 ∥ 整轮 400 失败，取前者）。连续同角色内容仍由同一出口合并。

`parseGeminiStream` 把响应 part 的 `thoughtSignature` 保存到 `extra_content.google.thought_signature`；`convertMessages` 在对应调用 part 逐字回带。历史里的真签名不是随手就有的：换 provider 续跑、压缩截断、或整个会话由别的模型写成时，`functionCall` 手里没有签名——而 Gemini 3 起**当前回合内每一步的首个 `functionCall`**必须带签名，缺则 400 `Function call … is missing a thought_signature`。所以本步首个 `functionCall` 缺签名时发官方哨兵 `skip_thought_signature_validator`（文档原文：哨兵用于跳过校验；它不伪造推理），同一步后续并行调用按官方示例保持不带字段（并行调用本来就只有首个 part 带签名）。校验只覆盖当前回合，历史旧轮不校验——哨兵只补在需要它的那一处。

### 10.1 搜索接地（Google Search grounding）

`providers[].grounding === true` 的 Google 渠道，每轮请求把内置工具 `google_search` 与 `functionDeclarations` 并列发出（`provider/google.mjs` 的 `buildToolList`），并同时发 `toolConfig.includeServerSideToolInvocations: true`（`buildToolConfig`）。两键是同一件事的两半：上游实测（2026-12-01，gemini-4-neon）只发 `google_search` 即 400「Please enable tool_config.include_server_side_tool_invocations to use Built-in tools with Function calling」。`tool_choice` 与接地同时存在时两项合进同一个 `toolConfig`，缺一即违约。

响应侧 `parseGeminiStream` 把 `candidate.groundingMetadata` 收成 `result.grounding = { queries, sources, supports }`：`webSearchQueries` 按字符串去重（计费按查询条数，这是用户能对上的读数）；`groundingChunks[].web` 按 `uri` 去重并保留 `{uri,title}`（缺 title 归空串）；`groundingSupports` 逐条保留 `{text,startIndex,endIndex,chunkIndices}`。没有元数据的轮次 `grounding` 恒为 `null`——没搜索就报来源是伪造。`searchEntryPoint.renderedContent`（官方搜索控件 HTML）不入结果：本仓不管渲染。

为什么不默认开：计费按模型实际发出的查询条数收（Gemini 3 及更新档 5,000 次/月免费，其后 $14/1,000；2.5 及更早按 prompt 计），一条提问可能触发多条查询。键落 `providers[].grounding` 而不是全局开关：同一个人可以一条渠道接地、另一条不接。

三端写面同判据（`true` 写、`false` 删键，不落 `grounding: false`）：CLI `/model` 渠道菜单的 `Set Google Search grounding…` 行（`provider-admin.mjs` 的 `setProviderGroundingFlow`）、桌面渠道行的复选框（`provider:setGrounding`）、VSC 渠道行的复选框（`setProviderGrounding`）。三端只在 `format === "google"` 的渠道显示该控件——别的格式的服务端没有这个工具，存了也永远不发（判据单源 = CLI 的 `supportsGrounding`，核发送条件 = `provider.grounding === true`）。

## 11. 验证

使用本地假端点验证四种 format、流与工具配对、重试负例、窗口四层、配置重读、请求头、缺钥零请求、wait 映射和图像一次自愈。
