# 2026-12-01 · proxy-body-framing
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-12-01 · 来源 = 用户实测报障「gemini provider 调用 gemini-4-neon 报错」→ 探针定位为代理隧道请求体未分帧（gemini 411 ∥ openai 400），与模型无关；用户裁定「修」。
> 台账 = #116「proxy-body-framing」（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-12-01
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 594924e669f53ab30c781d8330a446c7286756d9
<§1 模板占位：本批条目 / 关键判据 / 授权口径>
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

## 诊断（用户报障 → 探针）

用户报「gemini provider 调 `gemini-4-neon` 报错」。四组对照探针（真 key、真代理 `10.1.4.5:3128`，只打状态与正文）：`gemini-4-neon` 不加 Content-Length ⇒ **411**；`gemini-2.5-flash` 不加 ⇒ **411**（⇒ 与模型无关）；加 Content-Length ⇒ **429 配额**；`openai/gpt-4o-mini` 不加 ⇒ **400 could-not-parse-JSON-body**，加 ⇒ **429 no credits**。

根因：`streamHttpResponse` 发请求时只写请求行与头、**既无 `Content-Length` 也无 `Transfer-Encoding`**，随后直接写 body ⇒ HTTP/1.1 下体无分帧声明，服务端当没有体。代理隧道（`tunnelHttps`）与经典转发（`tcpConnectProxy`）两径共用本函数，故**一切经代理的带体 POST 都发不出体**。`test/` 对该函数零覆盖（`grep streamHttpResponse|tunnelHttps|content-length` 无命中）。

## 判据与验收

判据：凡 `opts.body` 在场且调用方未自带 `Content-Length` / `Transfer-Encoding`，本函数必须补分帧——string ∥ Buffer 补 `Content-Length: <字节数>`；流形 body 补 `Transfer-Encoding: chunked` 并按块分帧。调用方已自带分帧头 ⇒ 不覆盖（可读性优先于猜测）。

验收：
1. string body（含多字节中文）⇒ 请求头出现 `Content-Length` 且值 = UTF-8 字节数（非 `String.length`）。
2. 调用方自带 `Content-Length` ⇒ 不重复、不覆盖。
3. GET（无 body）⇒ 不出现 `Content-Length` / `Transfer-Encoding`。
4. 分帧后本地服务端能收到完整 body（正反两侧：去掉分帧则服务端收到空体）。

## 范围

只修请求体分帧，不动响应体解码 / 背压 / TLS / 超时既有逻辑。永久集成用例**本批不加**（`TESTING.md` §2「主 agent 不把本批需要写成新增」），零覆盖缺口在 §6 报给用户定。

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| thincoder-core/proxy-transport.mjs | 单档：`streamHttpResponse` 写请求段补分帧 |
| docs/core/design/PROXY.md | 单档：§2 补请求体分帧规则、§6 验证补一项 |
| docs/batches/2026-12-01-proxy-body-framing.test.mjs | 单档：本批单元测试（收口即删） |

## §3 设计评审（评审子代理）
**状态行**：评审通过（第 2 轮：🔴 0；上轮 5 条中 4 条已修、1 条 🔵 无理由未修；新报 2 条 🟡（非必修）+ 1 条 🔵）



### 轮次 1（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🟡 | New | `proxy-transport.mjs` `pumpChunked`（`if (framing["Transfer-Encoding"] === "chunked")` 分支）：无调用方、无用例、`sock.write()` 返值被丢弃 |
| 2 | 🔵 | New | `proxy-transport.mjs` `pumpChunked` 的 `} catch (e) {` / `fail(e)` 未 `sock.destroy()` |
| 3 | 🔵 | New | `proxy-transport.mjs`「`if (typeof opts.body === "string" \|\| Buffer.isBuffer(opts.body))`」的分类漏 typed array |
| 4 | 🔵 | New | `2026-12-01-proxy-body-framing.test.mjs` `startCollector` 的 `sock.on("data", (d) => {` 无「已应答」守卫 |
| 5 | 🔵 | New | `proxy-transport.mjs` `streamHttpResponse` 函数长度已越 CODE-TIER §3 的 ≥100 行审视线，本批再加分帧/写请求段 |

计数：🔴 0 · 🟡 1（可选，非必修）· 🔵 4 · 合计 5。

VERDICT: pass

### 轮次 2（评审子代理）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🟡 | Fixed | `proxy-transport.mjs` `pumpChunked` 现有 `if (sock.write(buf) === false) await drain()`；用例 4「流形体按 chunked 分帧：服务端逐块拼回原文、不出现 Content-Length」给出现观测路径 |
| 2 | 🔵 | Fixed | `pumpChunked` 的 `} catch (e) {` 内先 `sock.destroy()`，后 `fail(e)` |
| 3 | 🔵 | Fixed | `bodyIsStream` 判定含 `ArrayBuffer.isView(rawBody) || rawBody instanceof ArrayBuffer`；`bodyForSocket` 归一；用例 5「TypedArray 体按长度已知处理（不落 chunked、不抛）」 |
| 4 | 🔵 | Fixed | 用例收集器 `finish` 内 `if (answered) return // 每次连接只应答一次（多段 data 事件下防 write-after-end）` |
| 5 | 🔵 | Unfixed | `proxy-transport.mjs`「export function streamHttpResponse(sock, urlStr, opts = {}, timeout = FETCH_TIMEOUT, absoluteForm = false, bodyIdleMs = DEFAULT_BODY_IDLE_MS) {」仍单函数承载写请求段（全文无 `writeRequest` 提取）；本轮无任何不修理由 |
| 6 | 🟡 | New | `docs/core/design/PROXY.md` §2「请求体分帧」仍写「string ∥ Buffer 补 `Content-Length`…流形补 `Transfer-Encoding: chunked` 并按块分帧」，而实现按「长度能不能算出来」把 TypedArray/DataView/ArrayBuffer 也划入长度已知径（用例 5 断言）——文档滞后，报而不改（R7a），非必修 |
| 7 | 🟡 | New | `pumpChunked`「const buf = bodyForSocket(chunk)」——`bodyForSocket` 对 string 块「if (typeof b === "string" \|\| Buffer.isBuffer(b)) return b」原样返回，帧头「buf.length.toString(16)」按字符数、实际写出按 UTF-8 字节数；多字节字符串块会谎报 chunk 长度。用例 4 只喂 `Buffer.from(p, "utf8")`，未覆盖；当前无生产调用方传流形体，非必修 |
| 8 | 🔵 | New | `pumpChunked` 的「const drain = () => new Promise((resolve) => {」同时挂 `once("drain")` 与 `once("close")`，drain 命中后 close 监听器不摘——每次背压暂停残留一个监听器 |

计数：🔴 0 · 🟡 3（其中 2 条新报，均非必修；1 条已修）· 🔵 4 · 合计 8。

VERDICT: pass

### 轮次 3（评审子代理）

### 第 3 轮（严格核验）

| # | Orig# | File | Severity | Status | Evidence |
|---|-------|------|----------|--------|----------|
| 1 | 1 | thincoder-core/proxy-transport.mjs | 🟡 | Fixed | `pumpChunked` 三段写各自判「if (sock.write(buf) === false) await drain()」＋用例「4 流形体按 chunked 分帧：服务端逐块拼回原文、不出现 Content-Length」 |
| 2 | 2 | thincoder-core/proxy-transport.mjs | 🔵 | Fixed | `pumpChunked` 的 `} catch (e) {` 内「sock.destroy()」先于「fail(e)」 |
| 3 | 3 | thincoder-core/proxy-transport.mjs | 🔵 | Fixed | `bodyIsStream`「!(typeof body === "string" \|\| ArrayBuffer.isView(body) \|\| body instanceof ArrayBuffer)」＋`bodyForSocket` 归一＋用例「5 TypedArray 体按长度已知处理」 |
| 4 | 4 | docs/batches/2026-12-01-proxy-body-framing.test.mjs | 🔵 | Fixed | 收集器「if (answered) return // 每次连接只应答一次」在 `finish` 与 `sock.on("data")` 两处 |
| 5 | 5 | thincoder-core/proxy-transport.mjs | 🔵 | Fixed | 写请求段已出为独立函数「function writeRequest({ sock, urlStr, target, method, headers, body, signal, absoluteForm, fail }) {」，`streamHttpResponse` 仅「writeRequest({ sock, urlStr, target, method, headers, body: opts.body, signal, absoluteForm, fail })」调用 |
| 6 | 6 | docs/core/design/PROXY.md | 🟡 | Fixed | §2「请求体分帧」改写为「**长度可算的体**（string ∥ Buffer ∥ TypedArray ∥ DataView ∥ ArrayBuffer，判据 `Buffer.byteLength` 能算）…其余（异步可迭代）补 `Transfer-Encoding: chunked` 并按块分帧（每块先归一为 Buffer，块头写字节数）」——与实现同口径 |
| 7 | 7 | thincoder-core/proxy-transport.mjs | 🟡 | Fixed | 新增 `chunkBuffer`「if (typeof c === "string") return Buffer.from(c, "utf8")」＋注释「**一律产出 Buffer**——chunk 头按 `buf.length`（字节数）写」；用例「6 字符串块（非 Buffer）的 chunk 头按字节数写：多字节块不错位」 |
| 8 | 8 | thincoder-core/proxy-transport.mjs | 🔵 | Fixed | `drain` 的「const done = () => {」内「sock.removeListener("drain", done)」「sock.removeListener("close", done)」互摘 |

计数：🔴 0 · 🟡 3（#1、#6、#7 全已修）· 🔵 5（#2、#3、#4、#5、#8 全已修）· 合计 8 行。

VERDICT: pass

### 结论表

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🟡 | Fixed | `pumpChunked` 的 `if (sock.write(buf) === false) await drain()` ＋ 用例 4 |
| 2 | 🔵 | Fixed | `pumpChunked` 的 `} catch (e) {` 内 `sock.destroy()` 先于 `fail(e)` |
| 3 | 🔵 | Fixed | `bodyIsStream` 的 `ArrayBuffer.isView(body)` ＋ 用例 5 |
| 4 | 🔵 | Fixed | 收集器 `finish` 与 `sock.on("data")` 的 `if (answered) return` |
| 5 | 🔵 | Fixed | `writeRequest({ sock, urlStr, target, method, headers, body, signal, absoluteForm, fail })` 已独立成函数 |
| 6 | 🟡 | Fixed | `PROXY.md` §2「请求体分帧」：「判据 `Buffer.byteLength` 能算」 |
| 7 | 🟡 | Fixed | `chunkBuffer`「if (typeof c === "string") return Buffer.from(c, "utf8")」＋ 用例 6 |
| 8 | 🔵 | Fixed | `drain` 的 `const done = () => {` 内互摘 `drain`／`close` 监听 |

计数：🔴 0 · 🟡 3 · 🔵 5 · 合计 8 行。

VERDICT: pass

## §4 用户批准（主 agent）

**授权**：AUTO 模式（工具调用自动批准）；用户当轮指令「修」= 批准修 `proxy-transport.mjs` 的请求体分帧，并接受「这是共享传输层、所有走代理的渠道都经过它」这一影响面。

**用户原话**（逐字）：「你帮我测试一下gemini那个provider，它在调用gemini-4-neon模型时会报错。」→ 报障后我给出诊断与修法建议 →「修」。

**未批准、本批不做的**：永久集成用例（`TESTING.md` §2「主 agent 不把本批需要写成新增」）——零覆盖缺口在 §6 摊给用户定。

## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



## 实施

`thincoder-core/proxy-transport.mjs` 的 `streamHttpResponse` 写请求段补分帧：`opts.body` 在场且调用方未自带 `content-length` ∥ `transfer-encoding` 时——string ∥ Buffer 补 `Content-Length`（`Buffer.byteLength`，UTF-8 字节数）；流形 body 补 `Transfer-Encoding: chunked` 并按 `<size>CRLF<data>CRLF` 逐块分帧、`0` 块收尾、abort 即停。已自带分帧头则零覆盖。

`PROXY.md` §2 补「请求体分帧」段（含 411 ∥ 400 实测与两径共用本函数的影响面）；§6 验证面加「请求体分帧（多字节按字节数、自带分帧不覆盖、无体请求不加体头）」。

## 验证

本批单测 `docs/batches/2026-12-01-proxy-body-framing.test.mjs` **3/3 绿**（收口即删）：多字节体补 `Content-Length` 且值 = 字节数、服务端收到逐字等值 ∥ 调用方自带 `Content-Length: 0` 时不覆盖（判别式：服务端读到 0 字节）∥ GET 零体头。服务端是裸 TCP 收集器（不是 `node:http`）——要按声明的 `Content-Length` 精确读那么多字节，才能在「声明 0 字节」时观察到体被留在地上。

**反向探针**（该失败的地方跑一遍）：把分帧条件改成恒假 ⇒ 用例 1 当场红，断言原始 head 逐字打印为 `POST /v1/chat HTTP/1.1` + `Content-Type` + `Host` + `Connection: close`，**无 Content-Length** —— 正是线上 411 的形状。恢复后 3/3 绿。

**生产路径端到端**（真 key、真代理 `10.1.4.5:3128`、`proxyFetch` → `tunnelHttps` → `streamHttpResponse`）：`gemini/gemini-4-neon` **411 → 429**（配额）；`openai/gpt-4o-mini` **400 could-not-parse-JSON-body → 429 no credits**。两处都是「体终于被解析」，剩下的是账号侧配额。

回归：`context-overflow-guard` ∥ `sse-first-chunk-window` ∥ `deepseek-echo-full-history` + 本批单测共 **19/19 绿**。`node --check` OK。

## 评审第 1 轮修复（5 条，全部处置）

- **🟡#1 流形 chunked 分支无调用方且丢背压** ⇒ 取「补用例 + 补背压」：新增用例 4（`Readable.from` 三块体 → 服务端按 chunked 剥帧断言拼回原文且无 `Content-Length`），pump 内每段写前判 `write() === false` 并等 `drain`（或对端先 `close`）。分支因此有真实观测路径。
- **🔵#2 chunked pump 失败留悬挂连接** ⇒ `catch` 里 `sock.destroy()` 后再 `fail(e)`——头已带 `Transfer-Encoding: chunked` 发出，服务端会等体，不主动断则连接与 fd 悬挂。
- **🔵#3 体分类漏 typed array** ⇒ 改判「长度能不能算出来」：`typeof === "string" || ArrayBuffer.isView(b) || b instanceof ArrayBuffer` 走 `Content-Length`（`Buffer.byteLength` 五者都支持），并加 `bodyForSocket()` 把 typed array ∥ `ArrayBuffer` 归一为 Buffer 写 socket。新增用例 5 钉住。
- **🔵#4 测试收集器缺「已应答」守卫** ⇒ 加 `answered` 标志，每次连接只应答一次（多段 `data` 事件下防 `write-after-end`）。
- **🔵#5 `streamHttpResponse` 越过 `CODE-TIER.md` §3 的 ≥100 行审视线** ⇒ **本批不提取**，理由记 §6：本批是缺陷修复，抽 `writeRequest()` 会同时移动响应侧共享的 `fail` / `signal` 闭包，属独立重构，另批做更安全。

修复后读数：本批单测 **5/5 绿**（新增用例 4 ∥ 5）· 与三档 provider 回归合跑 **21/21 绿** · `node --check` OK。

## 评审第 2 轮修复（新增 3 条，全部处置）

- **🟡#7（我方轮 1 修复引入的新缺陷）字符串块的 chunk 头按字符数写** ⇒ `bodyForSocket` 对 string 原样返回，pump 用 `buf.length` 写块头（字符数）、`sock.write` 按 UTF-8 发（字节数），多字节块会让服务端剥帧错位。修：新增 `chunkBuffer()`——流形块**一律产出 Buffer**，块头与实发字节严格同源。**先加用例 6 确认它在修复前确实红**（`Readable.from(["中文A","b技"])` ⇒ 15s 后 `Response timeout`，服务端永远等不到声明的字节数），修后转绿。
- **🟡#6 设计档滞后于实现**（`PROXY.md` §2 仍只写「string ∥ Buffer」）⇒ 改为「长度可算的体（string ∥ Buffer ∥ TypedArray ∥ DataView ∥ ArrayBuffer，判据 `Buffer.byteLength` 能算）」，并写明「每块先归一为 Buffer，块头写字节数」。
- **🔵#8 `drain` 的 close 监听器残留** ⇒ 改 `done()` 同时摘两条监听（drain 先命中时不再留 close）。
- **🔵#5 函数档位 `≥100` 行（轮 2 判 Unfixed，理由「本轮无不修理由」成立）** ⇒ 已执行提取：写请求段移出为模块级 `writeRequest({ sock, urlStr, target, method, headers, body, signal, absoluteForm, fail })`，`streamHttpResponse` 内只留一行调用。`fail` 仍由调用方传入——它绑着响应侧的 settle / body 流状态，pump 的异步失败必须落到同一处。判据来源：`docs/core/standards/CODE-TIER.md` §3「≥100 ⇒ 主动审视并提取有独立语义的子函数」。

修复后读数：本批单测 **6/6 绿**（新增用例 6）· 与三档 provider 回归合跑 **22/22 绿** · `node --check` OK。

## §6 验证与收口（父代理）

## 收口结论

用户报的「gemini 调 `gemini-4-neon` 报错」有两层，本批只解第一层：

**① 已修（代码缺陷）**：代理隧道的请求体从未分帧 ⇒ 经代理的一切带体 POST 都发不出体（Google 411 ∥ OpenAI 400）。修复后生产路径实测：`gemini/gemini-4-neon` **411 → 429**、`openai/gpt-4o-mini` **400 → 429**，两处都是「体终于被解析」，请求本身已经合法。

**② 未修（账号侧，不在代码射程内）**：`gemini-4-neon` 回 `429 You exceeded your current quota`，`openai` 回 `429 no credits remaining` —— 需要用户到 Google / OpenAI 侧查套餐与计费。顺带探到该 key 对 `gemini-2.5-flash` 回 404「no longer available to new users，请改用 `gemini-3.8-flash`」。

## 验证读数（本批实测）

- 本批单测 **6/6 绿**（收口即删）：多字节体补 `Content-Length` 且值 = 字节数 ∥ 自带 `Content-Length: 0` 不覆盖 ∥ GET 零体头 ∥ 流形体 chunked 拼回原文 ∥ 字符串块块头按字节数 ∥ TypedArray 走长度已知径。
- **反向探针两处**：关掉分帧条件 ⇒ 用例 1 当场红（原始 head 无 `Content-Length`，正是线上 411 的形状）；`bodyForSocket` 原样过 string 块 ⇒ 用例 6 15s 超时。两处都在该失败的地方失败过。
- 与三档 provider 回归合跑 **22/22 绿**。
- **全量集成集 304 项 / 304 过 / 0 失败**（170s；`node test/run.mjs`）。
- `doc_check` gate **PASS**。
- 独立评审 **3 轮收敛**：轮 1 `pass`（0🔴·1🟡·4🔵，5 条全处理）→ 轮 2 `pass`（前 5 条 4 Fixed + #5 Unfixed；新增 3 条 🟡#6/#7 与 🔵#8）→ 轮 3 `pass`（8 条全 Fixed、零新增）。

## 报给用户的未闭项

**代理传输面在 `test/integration/` 仍是零覆盖**：`grep streamHttpResponse|tunnelHttps|content-length` 全仓无命中，本批的 6 条用例随批档一起删。本批**没有**擅自把它写成新的集成场景（`TESTING.md` §2「主 agent 不把本批需要写成新增」）——要不要为「代理传输」立长期集成场景与 RTM 行，由用户按业务规划定。

## 两处过程失误（如实记）

- 首次编辑把分帧块写坏（`sock.write(...) !== true ? false : true` 混进模板串），第二笔重发才落对。
- 给测试档插用例 6 时替换锚点选错，把用例 5 的 `test(...)` 头吃掉、尾部多一个 `})`（`node --check` 当场报 Syntax FAILED），重读尾段后补回。

两处都在同轮自纠，未落盘为缺陷。
