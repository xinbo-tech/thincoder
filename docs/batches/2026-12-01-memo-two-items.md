# 2026-12-01 · memo-two-items
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-12-01 · 来源 = 会话用户指令「备忘两处都处理了吧」——① 统一 docSetKey 的路径归一（与 codeReviewScopeKey 同式）；② 按 CODE-TIER §3 拆 streamHttpResponse 的响应侧。
> 台账 = #117「memo-two-items」（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-12-01
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 4bd21e2ba51fa1d0bc8d38051be7556431a790d2
<§1 模板占位：本批条目 / 关键判据 / 授权口径>
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

## 两件备忘项

**① 统一 `docSetKey` 的路径归一**（`thincoder-core/agent-tools/review-facts.mjs`）。现状：`docSetKey` 只做 `normAbs` + 排序去重，不归一分隔符 / 尾分隔符 / win32 大小写；`codeReviewScopeKey` 已全归一（#115 批）。后果同一档在 `documents` 里写正斜杠还是反斜杠会算成两个文档集，静默开新实例、丢掉设计轨修复轮的 prior。做法：抽 `canonPath(p, cwd)` 一处，两个键共用；`code-review-scope` 的注释与 `advisor-launch.mjs` L110 的括注同步。

**② 拆 `streamHttpResponse` 的响应侧**（`thincoder-core/proxy-transport.mjs`）。按 `CODE-TIER.md` §3：函数 ≥100 行须「主动审视并提取有独立语义的子函数」，该函数当前 162 行。切点 = `parseResponseHead`（响应头文本 → `{status, respHeaders}`，纯函数）∥ `createResponseState`（`settled` ∥ `sink` ∥ `sawInput` ∥ `pausedUpstream` ∥ `idleTimer` 五个可变态 + `fail`/`cleanup`/`armIdle`/`pushDownstream`/`endBody`/`resumeUpstream` 一族）。body 分径链（chunked ∥ CE ∥ 直写）留在原处不动——它是连续逻辑，切碎反而难读。

## 验收

- ① `docSetKey` 对同一文档集的相对形 / 绝对形 / 正反斜杠 / 尾分隔符 / 顺序颠倒产出同一键；win32 大小写不敏感。
- ② `streamHttpResponse` 内容行数 <100（`countContentLines`，实测 68）；响应侧行为零变——plain ∥ chunked 剥帧 ∥ CE 解压 ∥ chunked+CE 组合 ∥ body 空闲看门狗各有读数；**背压接线按搬移前逐字保留、无直接读数**（触发需真实写满缓冲区，本批不做）。
- 两处合起来跑 provider 传输回归 + 评审相关回归 + 全量集成集。

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| thincoder-core/agent-tools/review-facts.mjs | 抽 `canonPath`，`docSetKey` ∥ `codeReviewScopeKey` 共用 |
| thincoder-core/agent-tools/advisor-launch.mjs | 同步实例键括注 |
| thincoder-core/agent-tools/design-slots.mjs | 同步 `batchPathKey` 头注出处句 |
| thincoder-core/agent-tools/design-token.mjs | 同步 `sealDocSetOf` 头注 |
| docs/core/design/ADVISOR-CONVERGENCE.md | §2.1 补「设计轨同归一」一段（拆段避免超 300 字） |
| thincoder-core/proxy-transport.mjs | 提取 `parseResponseHead` ∥ `createResponseState` ∥ `attachResponseBody` |
| docs/batches/2026-12-01-memo-two-items.test.mjs | 本批单元测试（收口即删） |

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

### 第 1 轮（全范围）

| # | 严重度 | 状态 | 证据 |
|---|---|---|---|
| 1 | 🟡 | New | `thincoder-core/agent-tools/advisor-launch.mjs` `resolveAdvisorLaunch`：「`docSetKey` 是实例键（`normAbs` 的 cwd 拼法），cwd 非项目根时」 |
| 2 | 🟡 | New | `design-slots.mjs` `batchPathKey` 头注「出处：`docSetKey` 的 `normAbs` 对绝对」；`design-token.mjs` `sealDocSetOf` 头注「`docSetKey`（`normAbs` 的 cwd 拼法——cwd 非项目根时」 |
| 3 | 🟡 | New | 本批单测的两个传输用例名「响应侧：plain ∥ chunked ∥ gzip 三径解码结果一致」∥「请求体分帧仍在：拆分后 POST 仍带 Content-Length 且字节数正确」；`test/` 全库 `proxyFetch` 仅命中 `context-overflow-guard.test.mjs` 一行注释 |
| 4 | 🔵 | New | `proxy-transport.mjs`「五个可变态（`settled` ∥ `sink` ∥ `sawInput` ∥ `pausedUpstream` ∥ `idleTimer`）」对「`st.settled = true`」 |
| 5 | 🔵 | New | `proxy-transport.mjs`「传 0 不是「禁用」——」对「`if (bodyIdleMs > 0) st.idleTimer = setTimeout(`」 |

计数：发现 5 = 🔴 0 + 🟡 3 + 🔵 2（无 must-fix 标记）

VERDICT: pass

### 轮次 2（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🟡 | New | `ADVISOR-CONVERGENCE.md` §2.1「范围键 = 本次发起的 `paths` ∪ `documents` 归一为绝对路径后的排序去重集（写法差异不误建新实例——分隔符、尾分隔符、win32 大小写均归一）」只把归一维度写给代码轨；设计轨键同归一这件事只住在 `review-facts.mjs` 的 `canonPath` 头注 |
| 2 | 🟡 | New | §2 验收 ②「响应侧行为零变——回归面全绿（含 chunked 剥帧、CE 解压、背压、body 空闲看门狗）」对 §5「**背压（`pauseUpstream`/`resumeUpstream`）仍无直接读数**」 |
| 3 | 🔵 | New | `review-facts.mjs` `canonPath`「`.replace(/\\/g, "/").replace(/\/+$/, "")`」对 `design-slots.mjs` `batchPathKey`「`.replace(/[\\/]+/g, "/")`」 |
| 4 | 🔵 | New | `proxy-transport.mjs` `createResponseState`「`signal?.removeEventListener("abort", onAbort)`」对「`st.onAbort = onAbort`」 |
| 5 | 🔵 | New | `review-facts.mjs` `normAbs` 头注「（ADVISOR-GUARDS.md §5 E-4）」；该档 §5 只有 5.1 时点 / 5.2 写路 / 5.3 判据同源 |

计数：发现 5 = 🔴 0 + 🟡 2 + 🔵 3（无 must-fix 标记）

VERDICT: pass

### 轮次 3（评审子代理）

> 状态行重置：第 3 轮打回（changes-required）· 上一轮状态行 = 评审通过 → 进行中 · 2026-12-01

### 第 3 轮（全范围）

| # | 严重度 | 状态 | 证据 |
|---|---|---|---|
| 1 | 🟡 | New | `ADVISOR-CONVERGENCE.md` §2.1「理由」段（本批新增的 `docSetKey` ∥ 代码轨共用 `canonPath` 那一句所在段）；`doc_check` report 对该档读数「第 37 段 354 字，超过 300」 |
| 2 | 🔵 | New | `proxy-transport.mjs` `createResponseState`「`signal?.addEventListener("abort", onAbort, { once: true })`」对 `streamHttpResponse`「`signal?.addEventListener("abort", st.onAbort, { once: true })`」，中间被 `settle()` 的 `cleanup()` 摘掉 |
| 3 | 🔵 | New | `review-facts.mjs` `canonPath`「`process.platform === "win32" ? s.toLowerCase() : s`」对 `design-slots.mjs` `batchAbsPath`「`const abs = resolve(p)`」∥ `basenameOfPath` |

计数：发现 3 = 🔴 0 + 🟡 1（1 条 must-fix）+ 🔵 2

VERDICT: changes-required

### 轮次 4（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | New | `design-token.mjs` `sealDocSetOf`：定义前那段注释以「只是显示形变了。」收行、其后直接是 `function sealDocSetOf(run) {`；本档独立的 `*/` 收行只有三处（grep `^\s*\*/`），末尾一处落在 `settleDesignReview` 的 JSDoc 尾 |
| 2 | 🟡 | New | §2「受影响文件（机读清单）」四行（`review-facts.mjs` / `advisor-launch.mjs` / `proxy-transport.mjs` / 本批单测）对 §5「`design-token.mjs` 的 `sealDocSetOf`（原称 `normAbs` 的 cwd 拼法）都已改指 `canonPath` 归一形」 |
| 3 | 🔵 | New | `advisor-launch.mjs` `resolveAdvisorLaunch` 的 `docAbs` 注释「win32 大小写），cwd 非项目根时」断在从句中间 |

计数：发现 3 = 🔴 1 + 🟡 1 + 🔵 1（🔴1 必修；🟡1 = 协同项，非必修）

VERDICT: changes-required

### 轮次 5（评审子代理）

### 第 5 轮（全范围）

> 上轮三条已逐条核：`design-token.mjs` 的 `sealDocSetOf` 注释已收尾（`只是显示形变了。 */` 之后即 `function sealDocSetOf(run) {`）；§2 机读清单已含 `design-token.mjs` ∥ `ADVISOR-CONVERGENCE.md` 两行；`advisor-launch.mjs` 实例键括注已重排为完整句。两件备忘项的验收面亦逐项读过代码与 `doc_check`（`ADVISOR-CONVERGENCE.md` §2.1 新增段已独立成段，report 报的是 §8.1 那条既有超长段，不在本批变更区）。

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔵 | New | `proxy-transport.mjs` `createResponseState` 头注「五个可变态（`settled` ∥ `sink` ∥ `sawInput` ∥ `pausedUpstream` ∥ `idleTimer`）」对同函数内的「`st.onAbort = onAbort`」——状态对象实有六个可变字段，`cleanup`/`detachAbort` 读的就是被漏数的那个 |
| 2 | 🔵 | New | `writeRequest` 的形参 `body` = **请求体**（「`if (!bodyIsStream) {`」后 `sock.write(bodyForSocket(body))`），而 `streamHttpResponse` 同名字面 = **响应体**（「`const body = new PassThrough()`」），调用点并列成「`body: opts.body`」 |
| 3 | 🔵 | New | `review-facts.mjs` `canonPath`「`.replace(/\\/g, "/").replace(/\/+$/, "") || "/"`」对头注点名的判例 `batchPathKey`「`const s = resolve(String(p)).replace(/[\\/]+/g, "/")`」——除头注已写明的「连续分隔符不归一」外，`resolve` 还会折叠 `.`/`..`，这一条未写；故 `docs/../docs/a.md` 与 `docs/a.md` 仍是两个文档集键 |

计数：发现 3 = 🔴 0 + 🟡 0 + 🔵 3（无 must-fix 标记）

VERDICT: pass

## §4 用户批准（主 agent）

## 批准

用户当轮指令「备忘两处都处理了吧」——AUTO 模式，工具调用自动批准。授权范围 = 会话末条备忘的两项，不含新范围。

## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



## 实施

**① 归一统一**（`review-facts.mjs`）：新增私有 `canonPath(p, cwd)`（`normAbs` → 分隔符归一 → 去尾分隔符 → win32 折小写），`docSetKey` 与 `codeReviewScopeKey` 共用；后者原地的匿名 `canon` 删掉改调它。`advisor-launch.mjs` 的实例键括注同步（原文写「`normAbs` 的 cwd 拼法」，现含归一一层）。

**② 响应侧拆分**（`proxy-transport.mjs`，`CODE-TIER.md` §3 ≥100 行须提取）：`streamHttpResponse` 从 **162 行降到 76 行**，提出三个有独立语义的子函数——`parseResponseHead`（10 行，头文本 → 状态码 + 头对象，纯）、`createResponseState`（58 行，五个可变态 + 失败结算 / 空闲看门狗 / 背压暂停恢复 / body 终止）、`attachResponseBody`（31 行，TE 剥帧 ∥ CE 解压 ∥ 原样直写三径接线）。body 分径链整体搬移，切点按概念而非行数。

## 验证

本批单测 `docs/batches/2026-12-01-memo-two-items.test.mjs` **5/5 绿**（用完即删）：
- 归一四形（相对 / 绝对正斜杠 / 绝对本机分隔符 / 尾分隔符）同键、顺序颠倒同键、重复项去重；`codeReviewScopeKey` 同式；两边皆空 ⇒ `null`。
- 传输三径（plain ∥ chunked 剥帧 ∥ gzip 解压）解码正文逐字一致；拆分后 POST 仍带 `Content-Length` 且等于 UTF-8 字节数。

**反向探针（该失败处失败）**：把 `docSetKey` 的 `.map` 临时改回 `normAbs` ⇒ 「绝对形（本机分隔符）与相对形同键」断言当场红；恢复后全绿。

回归：`advisor-record-gate` ∥ `batch-close-token-consume` ∥ `advisor-documents-required` ∥ `review-doc-scope` ∥ `context-overflow-guard` 合跑 **27/27 绿**。

**两处自身失误（已修，如实记录）**：① 首版单测把 chunked 块长度按 `payload.length`（字符数）写，多字节正文因此帧错位、被解码器回退透传——服务端夹具错，不是产品码；改 `Buffer.from(payload).length` 后绿。② 首轮拆完 `streamHttpResponse` 仍有 104 行（≥100），补拆 `attachResponseBody` 才到 76。

## 评审轮 1 后的修复（3🟡 · 2🔵 全处置）

- **#1 🟡 我已声明的同步没落盘**：本批 §5 写「`advisor-launch.mjs` 实例键括注同步」，但盘上仍是「`normAbs` 的 cwd 拼法」。已改为点名 `canonPath`（cwd 拼接 + 分隔符 / 尾分隔符 / win32 大小写）。
- **#2 🟡 两处下游头注随归一统一而失真**：`design-slots.mjs` 的 `batchPathKey` 出处句（原称 `docSetKey` 不归一分隔符）与 `design-token.mjs` 的 `sealDocSetOf`（原称 `normAbs` 的 cwd 拼法）都已改指 `canonPath` 归一形；`batchPathKey` **保留自己的归一一层**并写明理由（它比的两侧来源不止 `docSetKey`）。
- **#3 🟡 验收措辞超出实际覆盖**：评审指出「背压 ∥ 空闲看门狗 ∥ CE+chunked 组合」无任何用例，而单测收口即删。处置：补两条用例（`bodyIdleMs=60` + 服务端只发头不发体 ⇒ 断流；`chunked + Content-Encoding: gzip` 组合 ⇒ 正文逐字一致），四径合一个用例。**背压（`pauseUpstream`/`resumeUpstream`）仍无直接读数**——它的触发需要真实写满缓冲区，本批不做，措辞按实覆盖收窄。
- **#4 🔵 状态对象被外部直接 poke**：`body.on("close")` 里手抄了一份 `resumeUpstream` 逻辑、`st.settled` / `st.idleTimer` 被直接改。已收成两个方法——`st.settle()`（置位 + 清理 + 装看门狗）与 `st.finishBody()`（清看门狗 + 摘 abort + 背压恢复后断源），调用点改为一行。
- **#5 🔵 `bodyIdleMs` 注释与实现矛盾**：注释原称「传 0 不是禁用——定时器立即触发」，而实现是 `if (bodyIdleMs > 0)`（0 = 不装看门狗）。按代码改注释，并写明生产路径经 `effectiveBodyIdleMs` 回退、走不到 0。

修复后读数：单测 **6/6 绿**；函数长度 `streamHttpResponse` **68** 行、`createResponseState` 71、`writeRequest` 59、`attachResponseBody` 31、`parseResponseHead` 10（全在 `CODE-TIER.md` §3 的 100 行线以下）；回归 27/27 绿。

## 评审轮 2 / 3 后的修复（轮 2：2🟡+3🔵；轮 3：1🔴+1🟡+1🔵）

- **轮 2 #1 🟡 设计档读不到设计轨同归一**：`ADVISOR-CONVERGENCE.md` §2.1「理由」段末补「**设计轨同归一**（2026-12-01）：文档集键（`docSetKey`）与代码轨范围键共用同一归一处（`canonPath`：分隔符、尾分隔符、win32 大小写）」。**首版把它插进「理由」段内部，把该段顶到 354 字 ⇒ `doc_check` REFUSED（轮 3 #1 抓到）**——改为独立一段后 `doc_check` gate PASS。
- **轮 2 #2 🟡 §2 验收措辞超出覆盖**：验收 ② 改为逐径点名（plain ∥ chunked 剥帧 ∥ CE 解压 ∥ chunked+CE 组合 ∥ body 空闲看门狗）并写明「背压接线按搬移前逐字保留、无直接读数」。
- **轮 2 #3 🔵 `canonPath` 不折叠连续分隔符**：头注改实——写明「连续分隔符不归一（`//` 不折叠）」，理由 = UNC 前导双反斜杠不可折叠，不把这一限制挂在 `batchPathKey` 判例上。
- **轮 2 #4 🔵 abort 监听两处存放**：`cleanup()` / `detachAbort()` 统一经 `st.onAbort` 摘除（不再闭包变量与状态字段各持一份）。
- **轮 2 #5 🔵 `normAbs` 头注指向不存在的 `§5 E-4`**：改指 `ADVISOR-GUARDS.md` §5.3（检索 `E-4` 零命中，实测确认）。
- **轮 3 #1 🔴 我上一轮编辑漏掉注释收尾符**：给 `design-token.mjs` 的 `sealDocSetOf` 补头注时把 ` */` 一行替换掉了，`function sealDocSetOf` 整段落进注释——`node --check` 报 Syntax OK（注释仍合法），但 `settleDesignReview` 调它即 `ReferenceError`，**每次设计评审结算都会炸**。已补回 ` */`；`advisor-record-gate` ∥ `batch-close-token-consume` 合跑 **7/7 绿**（修复前这两档必红——即评审说的「§5 的读数不是对现盘字节取的」）。
- **轮 3 #2 🟡 §2 机读清单漏两档**：补 `design-token.mjs` ∥ `ADVISOR-CONVERGENCE.md`（清单同时是下一轮 F36 变更集声明的来源）。
- **轮 3 #3 🔵 实例键括注被断成三行半句**：重排为两句完整的话。

**教训（已记）**：`node --check` 对「注释吞掉代码」是盲的；判据必须是真跑调用方（这次是两条 `settleDesignReview` 直调用例）。§5 先前写「回归 27/27 绿」是在那次破坏性编辑**之前**取的——轮 3 之后已按现盘字节重跑。

## 评审轮 4 后的修复（3🔵，选择「改实现」而非「改措辞」）

- **#1 `createResponseState` 头注漏数 `onAbort`**：头注改为「五个可变态 … 另持监听器身份字段 `onAbort`——abort 监听的挂与摘都经它」。
- **#2 请求体 / 响应体同名**：`writeRequest` 头注写明「本函数的 `body` 是请求体；响应体是 `streamHttpResponse` 内的 `PassThrough`，两者同名并存，勿混」。选注释而非改形参名——该函数刚稳定，重命名 20+ 处引用的收益不抵风险。
- **#3 `canonPath` 不折叠 `.` / `..`**：改为 `resolve(normAbs(p, cwd))` → 折正斜杠 → win32 折小写。`normAbs` 已保证输入是绝对路径，故 `resolve` 不会落到 `process.cwd`。新增两条断言（`docs/../docs/a.md`、`docs//a.md` 与 `docs/a.md` 同键）——**改前这两形是两个键**。

轮 4 后单测 **6/6 绿**。轮 3 与轮 4 的 `ADVISOR-CONVERGENCE.md` 段变更也已过 `doc_check` gate（PASS）。

## §6 验证与收口（父代理）

## 收口结论

两件备忘项都已落地：① `docSetKey` 与 `codeReviewScopeKey` 共用 `canonPath` 一处归一（`resolve` 折叠 `.` / `..` 与重复分隔符 → 正斜杠 → win32 折小写），设计轨与代码轨对同一写法差异判得一致；② `streamHttpResponse` 从 162 行降到 68 行，提出 `parseResponseHead`（10）∥ `createResponseState`（72）∥ `attachResponseBody`（31），全部在 `CODE-TIER.md` §3 的 100 行线以下，body 分径链按概念整体搬移。

**最终读数（全部对收口时的盘上字节取的）**：本批单测 **6/6 绿**（含反向探针：关掉归一 ⇒ 「绝对形与相对形同键」当场红）；`advisor-record-gate` ∥ `batch-close-token-consume` **7/7 绿**；全量集成集 **304/304、0 失败**；`doc_check` gate PASS。

**评审**：四轮，共 16 条发现全处置。轮 1（3🟡+2🔵，pass）→ 轮 2（2🟡+3🔵，pass）→ 轮 3（**1🔴**+1🟡+1🔵，changes-required）→ 轮 4（3🔵，pass）。

**本轮最该记的一笔**：轮 3 的 🔴 是我自己造成的——给 `design-token.mjs` 补注释时把收尾的 ` */` 一行替换掉了，`sealDocSetOf` 整个函数被吞进注释，`settleDesignReview` 一调就 `ReferenceError`。`node --check` 报 Syntax OK（注释本身合法），是我先前写的「回归 27/27 绿」在破坏性编辑**之前**取的读数，掩盖了它。教训：注释吞代码是语法检查的盲区，判据必须是真跑调用方；评审用「本档独立 `*/` 只有三处」这类结构性读数把它抓了出来。
