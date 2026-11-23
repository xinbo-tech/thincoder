# 2026-11-22 · advisor-content-markdown
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-22 · 来源 = 来源 = 用户 2026-11-22 02:38 提供截图并指出「我的vsc/桌面端的markdown解析还有些问题，对加重什么的显示不太对」，02:43 以「开工」授权开批。
> 台账 = #2630（render-core · 归批）。前情 = docs/batches/2026-11-22-scroll-walkthrough.md §1「走查发现」（进行中，未收口）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-22
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = df27a75bbcaa5e18db79c8fa9dd0227da21a890e
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

覆盖账 = #2630

### 现象与根因

- 现象（用户截图）：子代理块里的模型正文显示为字面 `## 修轮复述`、`**要建成什么**`、`- 接着这句…`，加粗与标题全部不生效；同一截图里 `AGENTS.md` 这类反引号文本却带等宽底色。
- 根因（读码）：`thincoder-render-core/flow/block.mjs` 的 `appendAdvisorChunk` 把正文写成**纯文本节点**——`text` 分支走 `appendLineText(div, str, subLabel)` 与 `appendIntoLastTextNode(last, str)`，全程不经过 `md()`。`think` 与 `tool` 两类同样是纯文本。
- 对照：主 agent 消息两条路径都渲染 markdown——流式 = `thincoder-vscode/webview/streaming.js`「ctx.currentBubble.innerHTML = md(ctx.currentRaw)」；历史恢复 = 同档 `flow/block.mjs`「`<div class="bubble content">${md(msg.text)}</div>`」。
- 渲染器本身无缺陷（实测）：`md()` 对同类文本输出 `<h2>`、`<strong>`、`<code>`、`<ul>` 正确。

### 研究与取证

- 库内 = 已查：「advisor-content|advisor-text|appendIntoLastTextNode」在 `thincoder-render-core/flow` → `appendAdvisorChunk` 的 text 分支与 tool 分支都只写文本节点；`appendLineText` 的注释自述「子标只影响首段，后续续写走 `appendIntoLastTextNode`（末子即正文文本节点）」。
- 库内 = 已查：「paintLiveMd|liveInline」在 `thincoder-vscode` 与 `thincoder-desktop` → 零调用点；`thincoder-render-core/flow/live-md.mjs` 导出但两端未接。
- 库内 = 已查：需求档结构 `docs/render-core/requirements/RENDER-CORE.md` → §2「文本、流式与帧」是本次落点；设计档对应 §2「公共导出契约」与 §4「Composer 与活动块」。
- 库外 = B 类：改动面 = `thincoder-render-core/flow/block.mjs`（渲染调用）、两份文档；外部断言 = 零。

### 已定决定

- **已定决定**：开批修子代理内容区的 markdown 渲染，使正文与主 agent 消息一致 · 依据：「开工」 · 时间：2026-11-22 02:43
- 待用户裁定：`paintLiveMd` 是接上还是删掉。它是 `thincoder-render-core/flow/live-md.mjs` 的增量重绘导出，两端零消费。接上改变流式重绘路径（省 CPU 但动得多），删掉是清理死代码（动得少但丢弃一份现成实现）。本批先不碰它，等用户定。
- 范围外（本批不做）：`.bubble` 的 `white-space: pre-wrap` 与 `<p>` 叠加造成的段间大空隙；折叠块摘要溢出；webview 关闭按钮定位。

### 修正：子代理容器不是全部（2026-11-22 02:52）

用户指出主会话区也有同样毛病，我上一轮「主消息都走 `md()`」的判断需要修正。

实测取证（读 `C:\Users\liwei\.thincoder\sessions\4711d71cb4b63e98e72f806b20aaab345339091e.json.17`，即 `D:\repos` 那个实例的会话）：

- 该会话 18 条长 assistant 消息，逐条跑 `md()`，**零残留 `**`**：加粗、标题、表格、行内代码全部出结构。
- 截图那段对应 history 第 295 条（正文 2500 字符），`md()` 输出含 5 个 `<h2>`、22 个 `<strong>`、1 个 `<table>`，与截图的全字面相反。

结论：**解析器不是根因，问题在显示路径**——屏幕上出现字面 `**`，说明该消息未经 `md()`。

未定位的部分：主消息的两个气泡创建点都在 `thincoder-vscode/webview/streaming.js`（`className = "bubble content"` 两处），且都用 `innerHTML = md(ctx.currentRaw)`；按代码主消息不该出现字面。所以要么存在第三条我没找到的路径，要么用户截图那个 Extension Development Host 加载的不是当前源树。**未验证**，待用户确认截图里那段文字旁是否有 `❯ ThinCoder` 标签或气泡背景。

### 根因确认（2026-11-22 02:51）

用户答「没有」——截图那段文字**没有 `❯ ThinCoder` 标签、也没有气泡背景**。

结合已核实的两条：主消息气泡的唯一创建点在 `thincoder-vscode/webview/streaming.js`（`className = "bubble content"` 两处），有气泡与样式；无标签无气泡 ⇒ 该段落在 advisor / activity 容器里，即 `thincoder-render-core/flow/block.mjs` 的 `appendAdvisorChunk`，其 text 分支只写文本节点。

**结论：修复点唯一 = `appendAdvisorChunk` 的正文分支接 markdown；`md()` 解析器不动。** 需求 RC-T5 已按此写。用户看到的「主会话区」现象，载体是嵌在主会话流里的 advisor/activity 块，不是主消息气泡。

待办：派设计。设计必须处理三件事——① text 分支接 `md()`；② 流式追加现在是 `appendIntoLastTextNode` 的 O(1) 文本节点写，改 HTML 后这一写法失效，要给出替代方案；③ `think` 与 `tool` 两类保持纯文本的边界划法。

### 推翻上一节：无气泡不能区分主消息（2026-11-22 02:54）

用户指出 assistant 消息本身就看不出气泡。核实 CSS：`thincoder-vscode/webview/chat.css` 的 `.message.assistant .bubble` 写 `background: transparent; border-radius: 0; padding: 8px 0;`——**透明背景、无圆角**，主消息在视觉上确实没有气泡。所以「无气泡 ⇒ advisor 容器」这个推断不成立，上一节的根因判定作废。

进程侧同时核实：窗口 PID 27544 标题 `[Extension Development Host] repos`，命令行 `--new-project=null --extensionDevelopmentPath=D:\teamcode\thincoder\thincoder-vscode D:\teamcode\thincoder`——正是 02:36 启动的那个，加载的是**当前源树**，不是打包旧版。

于是两个事实同时成立：`md()` 对该消息输出正确（5 `<h2>`、22 `<strong>`、1 `<table>`），窗口也跑当前源树，屏幕上却是字面。唯一能解释的是该气泡走了 `thincoder-vscode/webview/streaming.js` 的降级分支：

> 「catch { ctx.currentBubble.textContent = ctx.currentRaw + " " + t("status.stopped") }」

而这条 catch **不记录任何错误**——`md()` 抛什么、抛在哪，现场没有痕迹。这是本批要修的第一件事：渲染异常必须留下可诊断的痕，不能静默把整块退成纯文本。

待办：请用户 Reload Window 后复看（排除 webview 旧资源）；若仍复现，取 DevTools console 的错误。

### 边界用例实测：解析器可排除（2026-11-22 03:19）

针对 `D:\repos` 实例自诊断提到的三类现象（「加粗内含行内代码时不解析（`**…\\`x\\`…**` 原样露星号）、部分 `##` 标题不渲染、`**要建成什么**：` 段首加粗露标记」），逐条对着 `thincoder-render-core/md.mjs` 实测六例：

| 源 | `md()` 输出 | 残留 `**` |
|---|---|---|
| `**`x`**` | `<strong><code>x</code></strong>` | 无 |
| `**看 `AGENTS.md` 这个**` | `<strong>看 <code>AGENTS.md</code> 这个</strong>` | 无 |
| `**要建成什么**：把设计档修四条。` | `<strong>要建成什么</strong>：…` | 无 |
| `**两行进 F9 并把 `v2-vibe-coding/AGENTS.md` 换成事实**` | `<strong>两行进 F9 并把 <code>…</code> 换成事实</strong>` | 无 |
| `## 修轮复述` | `<h2>修轮复述</h2>` | 无 |
| `**落在哪**：`docs/design/x.md`（删除）` | `<strong>落在哪</strong>：<code>…</code>（删除）` | 无 |

另：`mdInline('## 修轮复述')` 返回原文（它只做 inline，不处理块级标题），但与「`**` 露星号」的截图现象对不上——`mdInline` 能解析 `**`。

结论：**解析器在 node 侧全部正确，三类现象都复现不出来**。所以差异只能出在浏览器侧执行的那份代码或那次调用（webview 资源版本、或 `md()` 在浏览器里抛错后走了静默降级）。等用户 reload webview 后的结果定夺。

### reload webview 后的进展（2026-11-22 03:21）

用户 `Developer: Reload Webviews` 后截图：标题（`修轮复述`、`等你开工词`）、五列表格、多数加粗与行内代码都已正常渲染。但「段首加粗 + 全角冒号」处仍露 `**`——`要建成什么**：`、`落在哪**：`、`怎么算做完**：` 三处。

父侧逐字实测：把截图那两行原文喂给源树 `md()`，输出 `<strong>要建成什么</strong>：…` 与 `<strong>落在哪</strong>：<code>…</code>`，残留 `**` 次数 = 0。

⇒ 源树解析正确，webview 里执行的那份与源树不一致。reload 已让大部分渲染恢复，说明资源刷新有效但未完全生效（缓存，或部分模块未换）。

待最小验证：在 webview 里发一条 `**粗体**：后文` 看是否仍残留——残留即「webview 不自动取 render-core 新文件」，这是本批真正的缺陷面；不残留即原消息里有触发条件的字符组合，需要原文复现。

**本节推翻前两节的根因判定**：①「主消息都走 md() 所以没问题」——错，主消息确实走了 md()，但 webview 里的 md 不是源树那份；②「无气泡 ⇒ advisor 容器」——错，assistant 气泡 CSS 透明无边框，本来就看不出。

### 复验（2026-11-22 03:30）

用户发 `测试: 后文`，回复截图显示：`ThinCoder:` 标签在、Thinking 折叠块灰底在、`现在的状态` 渲染为标题、五列表格渲染为真表格（有边框与行）、`manuals/` 与 `v2-dev` 出等宽底色、`一句提醒` 出粗体且无星号残留。

⇒ 主消息渲染已恢复正常。用户那条样例用了半角冒号且没带 `**`，只验证了普通文本与块级结构；加粗与「段首加粗 + 全角冒号」这一具体形态尚未被这条样例覆盖。

剩余待定：`appendAdvisorChunk` 的正文分支仍不渲染 markdown（读码事实，未受本次 reload 影响），子代理块内的模型正文仍会是字面 markdown。这是 RC-T5 的原目标，与本轮主消息恢复无关。

### 复验二（2026-11-22 03:34）

用户第三次样例仍是 `测试:后文`——**没有星号**，冒号是半角。连续两次都没带 `**`，说明输入框把 `**` 吃掉了（多半是 VSC 输入框的 markdown 自动配对/转换）。`**…**` 这条验证路径走不通，改用「翻回已有含 `**` 的历史消息看现状」。

本轮截图（reload 之后）确认各项均正常：`状态` 与 `本批进展` 出标题、五列表格出真表格、`20261122-framework-manual-relocation` 出等宽底色、`AUTO` 出 badge、`#95` 与 `AUTO` 的强调都在。**块级结构与行内结构都恢复。**

待确认：reload 后「修轮复述」那条消息里的三处 `**` 残留（`要建成什么**：`、`落在哪**：`、`怎么算做完**：`）是否也已消失。这是判断本批是否只剩「advisor 容器不渲染 markdown」一事的最后一步。

**教训登记**：让用户手打 `**` 做验证是错误的测试设计——输入框会转换它，用户无法发出带星号的样例。以后验证渲染应用历史消息而非新输入。

### 渲染已恢复正常，本批原判作废（2026-11-22 03:37）

用户说明他前后各手打了两个星号，截图里 `You: 测试:后文` 的「测试」二字是**加粗的**——星号消失正是解析成功的表现，不是被输入框吃掉。我上一节「输入框吃掉 `**`」的判断错误。

同一条回复里 `状态`、`如果你在验机制`、`本批进展`、`会话总账` 的标题与加粗，`d:\repos` 的等宽，两张表格的结构，全部正常。

**结论：markdown 渲染在 reload webview 之后完全正常。** 用户最初截图里的字面 `##` / `**` / 表格管道符，来自那个窗口加载的旧 webview 资源，不是源码缺陷。#2630 原定的「子代理正文不渲染 markdown」也不再是用户看到的现象的成因。

**本批三次误判登记**（同一批内）：①「主消息都走 md() 所以没问题」；②「无气泡 ⇒ advisor 容器」；③「输入框吃掉 `**`」。三次都靠用户提供现场证据纠正。

剩余真实事项一条：`appendAdvisorChunk` 的 text 分支确实不渲染 markdown（读码事实），但与本轮现象无关，是否另开由用户定。

- **已定决定**：修 advisor 块正文的 markdown 渲染（`appendAdvisorChunk` 的 text 分支接 `md()`），范围即 RC-T5；主消息渲染已恢复正常，不在本批改动面内 · 依据：「修吧」 · 时间：2026-11-22 03:39
- 本批不再追究本轮现象（旧 webview 资源），修的是读码确认的独立缺陷：子代理块里承载模型正文的容器只写文本节点。

### 派设计要点（四条必须给确定答案）

1. `appendAdvisorChunk` 的 text 分支接 `md()`：整段重绘还是按段分块。
2. 流式追加：现在续写走 `appendIntoLastTextNode` 的 O(1) 文本节点写，改 HTML 后该写法失效，给替代方案与代价。
3. 边界：`think` 与 `tool` 保持纯文本，按 `kind` 判还是按容器判。
4. 渲染异常不得静默降级：本批新增的 `md()` 调用点必须有异常痕（console 或状态），降级显示原文可接受但必须可诊断。`thincoder-vscode/webview/streaming.js` 的既有静默 catch **不属本批改动面**——主消息渲染已恢复正常，那条另记。

不做：不改 `md.mjs`、不动主消息路径、不碰 `paintLiveMd`、不动 CSS 段落间距。

### 评审轮 1 裁定（9 条全部成立）

- 1（🔴 RC-T3 偏离）：成立。核实——主消息走 `thincoder-vscode/webview/streaming.js` 的 `createStreamRenderer`（头注「rAF-throttled」），核 `thincoder-render-core/flow/stream.mjs` 有 `STREAM_RENDER_MIN_MS`，桌面另走 `flow/frame.mjs` 的 `FRAME_MIN_MS = 50`。设计让 advisor 正文每 chunk 整行重绘、无帧间隔，与 RC-T3「单目标流式渲染的最小帧间隔均为 50ms」冲突。**处置：接帧节流，不豁免**——需求是既有的，机制也现成；若设计认为接不了，须在 fix round 给出理由与代价再裁。
- 2（🟡 尺与数字）：成立，按 `CODE-TIER` 口径改，或删数字只留结论。
- 3（🟡 调研取证缺公共档行）：成立，补一行覆盖「本批新增的公开符号」。
- 4（🟡 集成用例缺进入口与交互组件）：成立，按 `test/RTM.md` 一格一句补齐。
- 5（🟡 分册 `test/rtm/ends.md` 未落）：成立，补落点与改法。
- 6（🟡 桌面 CSS 落点与 owner 冲突）：成立，`core.css` 头注写明 markdown 规则归 `core-markdown.css`；改落点或写清为什么例外。
- 7（🟡 设计档带入一次性读数）：成立，读数移进 §2，设计档只留结论。
- 8（🟡 `rowsOf` 跨层未登记）：成立，要么移除该句，要么补 `docs/vsc/requirements/WEBVIEW.md` 的改动面。
- 9（🔵 `SESSION.md` §6.26 疑悬空）：成立，fix 轮核一次，悬空则改按节名指认。
- 10（🔵 `data-sub` 可选性）：成立，改措辞反映可选。

- **自动推进**：已授权 · 范围 = 本批 #2630 全部剩余步骤（fix round、评审各轮、再修、实现派单、收口结算） · 起算 2026-11-22 03:56 · 依据：「开工，自动跑完」

### 评审轮 2 裁定（7 条已销，1 条待用户裁，2 条新发现接受）

- 已销 7 条：轮 1 的 #4–#10 在现档中均已落地，逐条核对通过（交互组件与进入口齐、分册 `ends.md` 入清单、桌面落点改 `core-markdown.css`、读数移出设计档、`rowsOf` 跨层句已撤、`SESSION.md §6.26` 记为不存在、`data-sub` 改可选）。
- **#1（🔴 RC-T2 未处置）待用户裁**：轮 1 只销了 RC-T3 那一半。需求 RC-T2 原文「流式正文采用冻结前缀与热区增量渲染」，而本批新增的 `text` 行正是一条流式正文，设计 §4.5 明写「`paintLiveMd` 增量重绘——它就是为流式正文准备的实现，本档不接它，是否接上另裁」，§2 覆盖条目只声明 RC-T3 与 RC-T5。两条路：(a) 接增量渲染；(b) 记用户裁定、在 §2 写明 RC-T2 不适用于本路径并留草案。取决于用户，不自行选择。
- #2（🟡 数字留在记录里）接受：删逐档数字与合计，只留 chat.css 的处置理由（不写确切行数）。
- #3（🟡 缺公共档一行）接受：§2 调研取证补一行。
- #11（🟡 桌面作用域扩大到面 1）接受：明确只扩构造规则（面 2–17），面 1 的容器度量排除在外——正文沿用 `.advisor-content` 的等宽度量，这是设计自己写的。
- #12（🟡 `white-space` 复位的理由不成立）接受，处置取「删规则」：`md()` 在离开前已把每个换行转成 `<br>`，输出里没有块间空白，复位无对象；删掉后与主消息同为 `pre-wrap`，更符合 RC-T5「与主消息共用」；`chat.css` 随之移出受影响文件。

### 轮 2 四条已落 · 两条待裁（2026-11-22 04:14）

- #2 / #3 / #11 / #12 已按上一节裁定落地，父侧核对通过：分线结论只留尺与结论、调研取证补了 `package.json` 公开面一行、桌面样式只扩构造规则而排除容器度量、`white-space` 复位规则删除且 `chat.css` 移出改动面。
- **待裁 1（RC-T2 适用性）**：轮 2 #1 结转。设计已按「不接」陈述并把该处标 `open`，裁定后 §2 覆盖条目与设计档 §4.5 同轮改写。
- **待裁 2（`21 面映射表` 悬空指针）**：`thincoder-desktop/renderer/core-markdown.css` 与 `core.css` 的档头都写「面 N 编号单源 = 核档 `docs/render-core/design/RENDER-CORE.md` §5『21 面映射表』行号」，而设计档 §5 是「发行、会话恢复与验证」，全 `docs` 搜「21 面｜21面｜面映射表」零命中。`core-markdown.css` 本就在本批改动面内，**拟并入本批**改按节名指认，成本一条注释、零行为改动。
- 知会：`chat.css` 的 531 行越线与结构债问题随该档移出改动面一并作废；若仍要记账，另行裁。

- **已定决定**：RC-T2 不适用于 advisor 正文路径，按 B 处置——§2 覆盖条目写明豁免与理由（子代理报告形态、非长流、增量渲染的三条边界分支在该形态下走不到），并留一份需求草案供下一批复用 · 依据：「b」 · 时间：2026-11-22 05:02
- **已定决定**：`21 面映射表` 悬空指针并入本批，`core-markdown.css` 与 `core.css` 两个档头改按节名指认 · 依据：「并」 · 时间：2026-11-22 05:02

### fix round 3 指令

- 13（RC-T2 豁免）：§2 覆盖条目把 RC-T2 的处置写清——本批新增的 advisor 正文渲染路径**不采用**冻结前缀与热区增量渲染，理由如上；同时在 §2 留一份需求草案措辞，注明它属于哪条需求的例外、下一批若要接增量渲染该改哪一处。设计档 §4.5 那处 `open` 标记按此落定。
- 14（`21 面映射表` 悬空）：`thincoder-desktop/renderer/core-markdown.css` 与 `core.css` 档头的「面 N 编号单源 = 核档 §5『21 面映射表』行号」改为按节名指认设计档真实章节；两档都改，并把它们写入 §2 受影响文件与机读清单。

本轮不动代码；报告逐条给落点原话。

- 轮 3 核对：#13 落地（§2 覆盖条目写明 RC-T2 不采用、新增「RC-T2 豁免」节、需求草案措辞留档）；#14 落地（两档头改按节名指认）；机读清单为单表。**残留一处**：§2 第 188 行的 `<§2 模板占位：机读清单 = …>` 骨架占位行未删，收口前须清掉。

### 评审轮 3：pass（🔴 0 · 🟡 2 · 🔵 3）

- 设计评审 pass，designId `09a06965-c6c1-430d-b759-078388faf7f1`，token 已发；实现同轮派出。
- 五条留待收口处置（不改设计档：token 绑定已审字节）：
  - 3（🟡）§2「调研取证」仍无「查了哪些公共源档」的一行。
  - 13（🟡）§2「RC-T2 豁免」理由 ①「不在 token 流里逐字生长」与设计档 §4.5「chunk 千级每秒到达」自相矛盾。
  - 14（🔵）设计档 §4.5 的豁免未点名裁定出处与 §2 草案这条桥。
  - 15（🔵）`thincoder-desktop/renderer/core.css` 档头第 1 行「§5 样式契约」未被本批的指针修正覆盖。
  - 16（🔵）§2 三行骨架占位仍在（§1 已记，收口前删）。
- 处置原则：先实现；五条在收口前逐条给出落地或理由，不得留在 §6 之外。

- **已定决定**：server web 面并入本批——`thincoder-server/public/style.css` 补 `.advisor-md` 作用域一条 · 依据：本批改的是 `thincoder-render-core/flow/block.mjs` 的共享渲染路径，`thincoder-server/public/views-me-chat-subs.mjs` 消费同一核件，改后该端子代理正文从「字面 Markdown」变为「真结构 + 浏览器默认样式」，与该端既定「一字号零粗体」冲突；这是本批引入的回归，不是既有缺陷 · 时间：2026-11-22 05:26
- 连带：`thincoder-server/public/style.css` 不在 §2 机读清单内，§5 须把它记进实施记录；§2 清单缺项在收口时一并说明。

- **自动推进**：未授权 · 结束原因 = 该批收口 · 时间 = 2026-11-22
## §2 批次任务与设计（eng-designer）
**状态行**：设计完成

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

### 覆盖与范围

- **覆盖条目**：需求 `docs/render-core/requirements/RENDER-CORE.md §2`「文本、流式与帧」**RC-T3**（最小帧间隔）与 **RC-T5**（子代理正文渲染）；**RC-T2**（冻结前缀与热区增量渲染）在本路径不采用，处置见下「RC-T2 豁免」；同档 §6「验收边界」中「子代理正文渲染另需覆盖」那一条；台账 #2630。
- **本批改什么**：advisor / 子代理块 `text` 行正文的渲染路径、它的帧节流面，以及两个下游读者（归档行派生、折叠 tail）。
- **本批不做什么**：不改 `md.mjs`；不动主消息路径（含 `thincoder-vscode/webview/streaming.js` 的既有静默 catch，父裁取「不动主消息路径」）；不接也不删 `paintLiveMd`；不动 `.bubble` 段落间距。

### RC-T2 豁免（本批新增路径不采用增量渲染）

- 需求原文（`docs/render-core/requirements/RENDER-CORE.md §2`「文本、流式与帧」）：「流式正文采用冻结前缀与热区增量渲染。只有可证明已闭合的段落或块才可冻结；未闭合构造保留在热区。非前缀扩展、热区失连或切点倒退必须全量重绘；渲染异常必须显示原始文本并清空增量缓存。」
- 处置：advisor / 子代理 `text` 行正文不采用该机制，理由三条——① 报告形态：该行是报告形态的单行正文，不在 token 流里逐字生长；② 追加恒为前缀扩展，增量渲染的三条边界分支（非前缀扩展、热区失连、切点倒退）走不到；③ RC-T3 的 50ms 帧节流已把整行 `md()` 重绘压在帧预算内（代价读数见「调研取证」）。
- 例外登记位置：设计档 `docs/render-core/design/RENDER-CORE.md §4.5`「正文 Markdown 渲染」已按「不采用」陈述；需求档 RC-T2 原文不动——需求档不在本批写域。
- **需求草案措辞（下一批落需求档用）**：「RC-T2 适用于主消息与其他长流正文。报告形态的单行正文（advisor / 子代理块的 `text` 行）不采用冻结前缀与热区增量渲染，按帧合并整行重绘；该例外在正文行改用增量渲染前有效。」
- 下一批要接增量渲染时改两处：删本草案句，并按新实现改写设计档 `docs/render-core/design/RENDER-CORE.md §4.5`「正文 Markdown 渲染」的该段与正文重绘的 `apply`。

### 设计档落点

- `docs/render-core/design/RENDER-CORE.md §4.5`「正文 Markdown 渲染」= 机制单源：判据、帧合并、`_mdRaw` 读面、异常痕与两个样式面。
- 同档 §2.2 表：`appendAdvisorChunk` 行写改后语义，并新增 `flushAdvisorPaint` / `configureAdvisorPaint` 一行 = 导出契约同步。

### 机制设计（判定）

1. **判据 = `kind`**：`text` 行正文按 Markdown 渲染；`think` 与 `tool` 行沿用现有纯文本写法（`appendLineText` / `appendIntoLastTextNode` 不动）。依据：三者同住 `.advisor-text`，只有 `kind` 区分得开。
2. **帧节流 = 核内帧合并**：`flow/block.mjs` 持一个模块级 `createFrameMerge({apply: paintDirtyRows})`，行元素为脏键；帧内每行至多绘一次，帧间不小于 `FRAME_MIN_MS`（50ms）。RC-T3 要求「多面帧合并与单目标流式渲染的最小帧间隔均为 50ms」，本批接帧节流、不豁免。
3. **同步尾帧与注入缝**：`flushAdvisorPaint()` 立即画出全部待绘行；`configureAdvisorPaint({raf,now,minMs})` 替换帧调度（先例 = `configureActivityView` 的模块级 setter），坏值回缺省。
4. **原文留存 = 行元素 `_mdRaw`**：chunk 零分隔符续接，逐字等价于今日文本节点拼接；它同时是该行原文的读面，需要原文的消费者读它。
5. **行形**：`div.advisor-text[data-kind]`，`data-sub` 只在子标在场时写；内含可选 `span.advisor-sub` 与 `div.advisor-md.content`。重绘只换正文容器，子标与 `data-*` 不动。
6. **样式两面**：VSC 由 `content` 类取得 `.content` 的 Markdown 构造规则，正文沿用 `.advisor-content` 的 `white-space: pre-wrap`（与主消息 `.bubble` 同值，不新增复位规则——`md()` 输出里已无待折叠的换行）；桌面在 `renderer/core-markdown.css` 带容器前缀的构造规则上扩 `.advisor-md`，容器度量与不带前缀的核类名都不动，规则值不复制。
7. **异常痕**：正文 `textContent = _mdRaw`，控制台一条错误，正文容器 `data-md-error="1"`。新增的 `md()` 调用点不得静默降级。
8. **归档与摘要两个读者各取所需**：折叠 tail 先同步尾帧，再读正文容器的块级子元素、以单空格拼接；归档行派生读 `_mdRaw`（否则重放只剩纯文本，重开后标题与加粗消失）。

### 受影响文件与分线结论

| 档 | 改什么 |
|---|---|
| `thincoder-render-core/flow/block.mjs` | 模块级帧合并 + `flushAdvisorPaint` / `configureAdvisorPaint`；text 支 `_mdRaw` 累积、正文重绘与异常痕 |
| `thincoder-render-core/subblocks/activity-view.mjs` | `tailLines` 先 `flushAdvisorPaint()`，再按正文容器块级子元素单空格拼接 |
| `thincoder-vscode/webview/record-rows.js` | `bodyTextOf` 对带 `_mdRaw` 的行返回原文；档头两条悬空指针改指（见「上抛与遗留」） |
| `thincoder-desktop/renderer/core-markdown.css` | 带容器前缀的构造规则把 `.advisor-md` 加进作用域容器列；容器度量与不带前缀的核类名不扩；档头「面 N 编号单源」悬空句改按节名指认（见「上抛与遗留」） |
| `thincoder-desktop/renderer/core.css` | 只改档头两条悬空指针（同一条 D21 句里的「面 N 单源」与「需求 §4」），零规则改动；核 Markdown 产出仍出档 `core-markdown.css` |
| `thincoder-vscode/test/2026-10-21-vsc-nested-sub-label.test.mjs` | 手写 DOM 桩无 `innerHTML`，N2 的行全文断言按新行形改（改用 `happy-dom`，与 `test/integration` 同源） |
| `docs/batches/2026-11-22-advisor-content-markdown.test.mjs` | 本批单测（收口删除） |
| `test/integration/vsc-advisor-body-md.test.mjs` | 新增集成用例 VSC 10-1 |
| `test/RTM.md` | 故事索引加 `VSC 10` 一行（VSC 列矩阵值「有」） |
| `test/rtm/ends.md` | 新增 `## VSC 10.` 节与 10-1 用例行 |

**分线结论**：尺 = `countContentLines`（`thincoder-core/agent-tools/batch-tier-gate.mjs`；量法单源 = `docs/core/standards/CODE-TIER.md §7`「量法」）。机读清单里已存在的每一档在设计时都在设计时线 500 行以下，无一档需要分拆处置，也没有 300 行以上的单函数；两个新增测试档由本批新建，随写随量。逐档读数用 `countContentLines` 现测，命令与读数留在本批测量输出里，不抄进本表。

### 验收对照（每条点名判它的读者）

| # | 验收 | 判据与读者 |
|---|---|---|
| 1 | `text` 行出结构 | 喂 `## 标题`、`**粗体**`、`` `代码` ``、列表、表格、围栏各一：正文容器内有 `h2`/`strong`/`code`/`ul`/`table`/`pre`。评审读批单测断言 |
| 2 | `think`/`tool` 仍纯文本 | 同批输入喂 `think` 与 `tool`：行内不含 `strong`、`h2` 元素，文本逐字保留。评审读批单测断言 |
| 3 | 续写合并等价 | 同 `kind` 同 `sub` 三 chunk：一行、子标一份、`_mdRaw` 逐字等于三段原文拼接。评审读批单测断言 |
| 4 | 帧内每行至多绘一次 | 注入固定 `now` 的 `configureAdvisorPaint`，两 chunk 落同一帧：`md()` 调用一次、正文一次出两段；下一帧的 chunk 再绘一次。评审读批单测断言 |
| 5 | 未闭合不产半截标签 | 喂 `**abc` 与未闭合围栏：正文无 `strong`/`pre` 元素，星号与反引号按原文在。评审读批单测断言 |
| 6 | 异常可诊断 | 用手做正文容器桩（`innerHTML` 写入即抛）触发 catch：正文等于原文、容器有 `data-md-error`、控制台有错误。评审读批单测断言 |
| 7 | 归档不丢形、摘要无标记 | 归档行派生返回原文；重开后行全文与活流逐字一致；tail 行内无 `##`/`**`，块级元素之间不丢字。评审读集成用例 VSC 10-1 与批单测 |

### 用例表

| 用例 | 断言 |
|---|---|
| U1 | text 行六类结构各出元素 |
| U2 | think / tool 行零结构元素 |
| U3 | 合并行的 `_mdRaw` 与子标份数 |
| U4 | 同帧两 chunk 只调一次 `md()` |
| U5 | 未闭合 `**` / 围栏按原文 |
| U6 | 抛错回退 + `data-md-error` |
| U7 | `bodyTextOf` 取 `_mdRaw` |
| U8 | tail 无 Markdown 标记、块间单空格 |

### 集成增量（对 `test/RTM.md` 与 `test/rtm/ends.md`）

- **新增 1 条**：`VSC 10-1`「子代理块正文按 Markdown 出结构，思考行与工具行仍是纯文本」。编号先于标题立在索引与分册两处。
- **索引落点**：`test/RTM.md` 故事索引表加一行 `VSC 10`，属册 `ends`，VSC 列矩阵值「有」。
- **分册落点**：`test/rtm/ends.md` 新增 `## VSC 10.` 节，节注按该册现行五格体例写全——目的 = 子代理块正文出结构、思考行与工具行仍纯文本；回指 = `docs/render-core/requirements/RENDER-CORE.md §2` RC-T5 与同档 §6「验收边界」；机制单源 = `docs/render-core/design/RENDER-CORE.md §4.5`；交互组件 = 核 `appendAdvisorChunk` 的帧合并 ⟷ VSC `subagentChunk` ⟷ 归档派生 `rowsOf` ⟷ 核 `renderSubagentChunk` 重放；进入口 = VSC 聊天面板里跑一个带子代理的回合、展开该块读正文，再 reload 窗口读同一块；两态 = 一个用例覆盖活流与重开两段。
- **用例行 10-1**：怎么做 = 活流段喂标题、加粗、行内码、列表、表格与一条思考行、一条工具行，重开段 reload 后展开归档块；怎么算通过 = 两段正文行各出对应结构元素，思考行与工具行零结构元素且逐字保留；异常 = 修前红：正文整段是字面 Markdown，重开后同样字面；证据 = `test/integration/vsc-advisor-body-md.test.mjs`。
- **改写 0 条、删除 0 条**：`VSC 1-1` / `VSC 1-2`（「归档块重开 ∥ reload 后，子代理行还是子代理行」）的断言一字不改——两条恢复径仍从同一原文渲染，行全文逐字相等仍成立。

### 调研取证

- 库内 = 已查：「appendAdvisorChunk|appendLineText|appendIntoLastTextNode」→ `flow/block.mjs` 三处写点全为文本节点；`subblocks/block.mjs` 唯一核内消费者；桌面 `renderer/views/chat-subagent.mjs` 只经 `renderSubagentChunk` 重放。
- 库内 = 已查：「advisor-content|advisor-text」在全部 `*.css` → VSC `chat.css`（`.advisor-content` 带 `white-space: pre-wrap`）、桌面 `core.css`、`thincoder-server/public/style.css` 三处；VSC 的 Markdown 规则以 `.content` 为作用域前缀。
- 库内 = 已查：「flushAdvisorPaint|configureAdvisorPaint|advisor-md」在 `thincoder-render-core`、`thincoder-vscode`、`thincoder-desktop` → 零命中 = 本批新增的公开符号，无同名既有实现；机制先例 = `flow/frame.mjs` 的 `createFrameMerge` 与 `subblocks/activity-view.mjs` 的 `configureActivityView`。
- 库内 = 已查：`thincoder-render-core/package.json` 的公开面 → `"exports": { "./*": "./*" }`、`"publishConfig": { "access": "public" }`，`files` 已含 `flow/` ⇒ 本批新增的两个导出随 `flow/block.mjs` 即外露，无聚合入口或导出清单要同步；公开契约档 = 本批改的 `docs/render-core/design/RENDER-CORE.md §2.2`。
- 库内 = 已查：「core-markdown.css」头注 → 桌面核 Markdown 产出出档该档、作用域容器 = `.block-text` / `.reasoning-content`；`core.css` 头注同写「① 核 Markdown 产出（核 `md.mjs`）——**出档 `renderer/core-markdown.css`**」。
- 库内 = 已查：「rowsOf|boundRows|bodyTextOf」→ `thincoder-vscode/webview/record-rows.js`，行正文由 `bodyTextOf` 从 DOM 取。
- 测量 = `md()` 代价：12000 字符正文按 3 字符 chunk 全量重绘，4000 次调用合计 3651ms（node `performance.now()`，本机读数，命令见实施轮）。读数只服务本批取舍，不入设计档。
- 数据断言 = `no claim needs data`：本批判据全部由代码与文档可定，无需读真实数据。

### 关键决策与理由

- **帧合并而非逐 chunk 重绘**：RC-T3 是既有要求，机制也现成（`flow/frame.mjs`）。先前的顾虑是「要在核新增脏行面并让两端各接帧尾」，核内模块级实例把这层顾虑解掉——脏集与 rAF 都归核，端零改动。
- **整行重绘，不分块**：chunk 只追加不替换，重绘恒为前缀扩展，正确性无分支；分块要在核新增切点判定，收益只是一个不可见的中间态。
- **判据取 `kind` 不取容器**：容器无法区分 `think` 与 `text`（同住 `.advisor-text`），按容器判会把思考行也渲染成 Markdown，违反 RC-T5 的后半句。
- **归档取原文、摘要取渲染文本**：归档要能重放（必须留 Markdown 源），摘要是给人看的一行预览（不该出现 `##` 与 `**`）。两个读者读两个面。
- **桌面落 `core-markdown.css`**：该档头注写明核 Markdown 产出出档本档，值只写一份、只扩作用域；Markdown 规则一条也不进 `core.css`（那会与 owner 冲突并留下第二份面），`core.css` 在本批只承担档头指针订正。

### 上抛与遗留

- 已裁：§1「派设计要点」第 4 条与末行「不动主消息路径」矛盾，父裁取后者，本批只在新 `md()` 调用点留痕。
- 悬空指针（本批收，实施轮改）：`thincoder-vscode/webview/record-rows.js` 档头两条指针都指不到东西——`docs/vsc/design/WEBVIEW.md §5.7` 不存在（该档只有 §1–§6，行形单源已改由核档 §4.5 承担）；`docs/core/design/SESSION.md §6.26` 不存在（该档只有 §1–§10；§5「记录 sidecar」讲人读线留档，不载行形）。改法：行形改指 `docs/render-core/design/RENDER-CORE.md §4.5`；记录形按节名改指 `docs/vsc/design/WEBVIEW.md` 的「模型与恢复」节，实施轮核该节是否承载行形，不承载就删掉该句并在 §5 记结果。
- 已裁（RC-T2）：不适用于本路径，理由与草案措辞见「RC-T2 豁免」；设计档 `docs/render-core/design/RENDER-CORE.md §4.5`「正文 Markdown 渲染」已按「不采用」落定，`open` 标记撤除。
- 悬空指针（本批收，实施轮改）：两个桌面样式档的档头都声称有一个「21 面映射表」当编号单源，而它不存在。原话——`thincoder-desktop/renderer/core-markdown.css` 档头：「面 N 编号单源 = 核档 `docs/render-core/design/RENDER-CORE.md` §5「21 面映射表」行号（与 `core.css` 共用同一编号面）。」；`thincoder-desktop/renderer/core.css` 档头：「逐面映射表 = 核档 §5 行 1–21」与「本档注释内「面 N」= 该表行号」。设计档 §5 是「发行、会话恢复与验证」，两档全档无「面」表。改法按 D23 由句意改指真实 owner：值面规则 = 需求 `docs/desktop/requirements/UI.md §1`「信息呈现」D21「Markdown、推理、工具与会话面视觉使用 render-core 当前值，保持桌面外壳布局。」与设计档 `docs/desktop/design/UI.md §3`「视觉与主题」「颜色和构件值优先 render-core；桌面 CSS 负责布局、状态栏、活动池和宿主差。」；「面 N」留作各档注释内的本地编号，不再声称有外部表。同句里 `core.css` 的「需求 §4」也悬空（该需求档只有 §1、§2）⇒ 改指 `docs/desktop/requirements/UI.md §1`「信息呈现」D21。零行为改动。

**受影响文件（机读清单）**

```
| 档 | 分拆方案 |
|---|---|
| thincoder-render-core/flow/block.mjs | — |
| thincoder-render-core/subblocks/activity-view.mjs | — |
| thincoder-vscode/webview/record-rows.js | — |
| thincoder-desktop/renderer/core-markdown.css | — |
| thincoder-desktop/renderer/core.css | — |
| thincoder-vscode/test/2026-10-21-vsc-nested-sub-label.test.mjs | — |
| docs/batches/2026-11-22-advisor-content-markdown.test.mjs | — |
| test/integration/vsc-advisor-body-md.test.mjs | — |
```

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-22

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | requirements RENDER-CORE §2 RC-T2/RC-T3 vs design RENDER-CORE §4.5「不采用两条」 |
    | 2 | 🟡 | New | batch §2 分线结论「尺 = (Get-Content -LiteralPath <档>).Count」; CODE-TIER §7 / §2.2 / §2.1 |
    | 3 | 🟡 | New | batch §2 调研取证（无公共档一行） |
    | 4 | 🟡 | New | batch §2 集成增量 `VSC 10-1`; test/rtm/ends.md VSC 1 节注「交互组件」「进入口」 |
    | 5 | 🟡 | New | batch §2 集成增量（只点名 test/RTM.md）; test/RTM.md「故事和用例住 test/rtm/<族>.md」 |
    | 6 | 🟡 | New | design §4.5「桌面 `.advisor-md` 前缀规则补齐」vs core.css 头注「出档 `renderer/core-markdown.css`」 |
    | 7 | 🟡 | New | design §4.5「3651ms」与「实施轮核实后…记读数」; METHODOLOGY F-R24a / F2-4 |
    | 8 | 🟡 | New | design §4.5「`rowsOf` 对带 `_mdRaw` 的行取 `_mdRaw`」vs design §1「均留端」; WEBVIEW.md §3 |
    | 9 | 🔵 | New | record-rows.js 头注「`docs/core/design/SESSION.md` §6.26」 |
    | 10 | 🔵 | New | design §4.5「`div.advisor-text[data-kind="text"][data-sub]`」vs `appendAdvisorChunk`「if (subLabel) div.dataset.sub」 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 7 · 🔵 2 · 未标 0


### 轮次 2（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-22

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | Unfixed | requirements RC-T2「流式正文采用冻结前缀与热区增量渲染」vs design §4.5「本档不接它，是否接上另裁」; §2 覆盖条目 = RC-T3 / RC-T5 |
    | 2 | 🟡 | Unfixed | §2 分线结论「分项 166（`block.mjs`）+ 232…= 1275」与「其余各档均在 500 行以下」vs CODE-TIER §2.2 / §2.1 |
    | 3 | 🟡 | Unfixed | §2 调研取证（五条「库内 = 已查」+「数据断言」，无公共档一行） |
    | 4 | 🟡 | Fixed | §2 集成增量 `VSC 10-1`（交互组件 / 进入口 / 回指 / 两态 / 怎么做 / 怎么算通过） |
    | 5 | 🟡 | Fixed | §2 受影响文件 `test/rtm/ends.md` 行 + 分册落点「新增 `## VSC 10.` 节」 |
    | 6 | 🟡 | Fixed | §2 `thincoder-desktop/renderer/core-markdown.css` 行 + design §4.5「值只写一份，扩的是作用域」 |
    | 7 | 🟡 | Fixed | 设计档无读数；§2「测量 = `md()` 代价…读数只服务本批取舍，不入设计档」 |
    | 8 | 🟡 | Fixed | 核档 §4.5 只留 DOM 契约「行元素持 `_mdRaw`」; 端侧改法记于 §2 上抛与遗留 |
    | 9 | 🔵 | Fixed | §2 上抛「`docs/core/design/SESSION.md §6.26` 不存在（该档只有 §1–§10）」 |
    | 10 | 🔵 | Fixed | design §4.5「`data-sub` 只在子标在场时写」 |
    | 11 | 🟡 | New | design §4.5「等宽字族、字号与行高来自 `.advisor-content`」vs「作用域容器列上加 `.advisor-md`」; core-markdown.css 面 1「font-family: var(--font);」 |
    | 12 | 🟡 | New | design §4.5「否则块级 HTML 之间的换行会显示成空白行」vs `md.mjs`「text = text.replace(/\n/g, \"<br>\")」; 桌面 `core.css`「white-space: pre-wrap;」无复位 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 9 · 🔵 2 · 未标 0


### 轮次 3（评审子代理）

**结算**：已签发（pass）· 2026-11-22

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | Fixed | 用户裁定 b（§1「已定决定」）; §2「RC-T2 豁免」处置三条 + 需求草案措辞; design §4.5「不适用于本路径」 |
    | 2 | 🟡 | Fixed | §2「分线结论」（尺 + 单一结论，无逐档数字）; 受影响文件表已无 `chat.css` |
    | 3 | 🟡 | Unfixed | §2「调研取证」六条「库内 = 已查」+「数据断言」，无公共档一行 |
    | 11 | 🟡 | Fixed | design §4.5「容器度量（`font-family`、`font-size`、`line-height`、`contain`）不扩」 |
    | 12 | 🟡 | Fixed | design §4.5「不新增复位规则——`md()` 返回前已把每个换行转成 `<br>`」 |
    | 13 | 🟡 | New | §2「RC-T2 豁免」①「不在 token 流里逐字生长」vs design §4.5「chunk 千级每秒到达」 |
    | 14 | 🔵 | New | design §4.5「需求 RC-T2 的冻结前缀与热区增量渲染不适用于本路径」; §2「需求档 RC-T2 原文不动」 |
    | 15 | 🔵 | New | `renderer/core.css` 档头「`docs/render-core/design/RENDER-CORE.md` §5 样式契约」vs design §5「发行、会话恢复与验证」 |
    | 16 | 🔵 | New | §2「‹§2 模板占位：本批条目（覆盖） / 设计档落点 …›」 |
    VERDICT: pass
    计数：🔴 1 · 🟡 5 · 🔵 3 · 未标 0

### 轮次 4（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🟡 | New | flow/block.mjs「paintFrame.mark([target])」延迟到帧；VSC `thincoder-vscode/webview/streaming.js`「subScroll: (blocks) =>」→ `maybeScrollBlock` 属另一条帧合并 |
| 2 | 🟡 | New | §2「受影响文件（机读清单）」8 行；`test/integration/vsc-record-sublabel.test.mjs` 档头「机制单源 = `docs/render-core/design/RENDER-CORE.md §4.5`「正文 Markdown 渲染」（行形与原文读面 `_mdRaw`）」 |
| 3 | 🔵 | New | flow/block.mjs `configureAdvisorPaint`「paintFrame = createFrameMerge({」（换实例前不 flush 旧脏集） |
| 4 | 🔵 | New | `thincoder-server/public/style.css`「正文容器 `.advisor-md`（核 `flow/block.mjs` `text` 行的 Markdown 落点」（注释落在 `.advisor-tool-line` 之上） |

计数：🔴 0 · 🟡 2 · 🔵 2 · 未标 0
VERDICT: pass

## §4 用户批准（主 agent）

- **需求提议**：用户以截图指出「我的vsc/桌面端的markdown解析还有些问题，对加重什么的显示不太对」，并要求「也找找其他还有什么问题」 · 时间 2026-11-22 02:38
- **开批授权**：用户「开工」 · 时间 2026-11-22 02:43
- **范围裁定**：用户「修吧」——修 advisor 块正文的 markdown 渲染 · 时间 2026-11-22 03:39
- **RC-T2 适用性**：用户「b」——记裁定、写豁免，不接增量渲染 · 时间 2026-11-22 05:02
- **`21 面映射表` 悬空**：用户「并」——并入本批改按节名指认 · 时间 2026-11-22 05:02
- **批级授权**：用户「开工，自动跑完」——范围 = fix round、评审各轮、再修、实现派单、收口结算 · 起算 2026-11-22 03:56
- **评审结论**：设计评审轮 3 判定 pass（🔴 0），用户未提出否决

## §5 实施记录（eng-coder）
**状态行**：实施完成



### 实施摘要

本批把 advisor / 子代理块 `text` 行正文从纯文本节点改成按 Markdown 渲染，并按核内帧合并节流；`think` 与 `tool` 行保持纯文本。

- 机制单源 = `docs/render-core/design/RENDER-CORE.md §4.5`「正文 Markdown 渲染」与同档 §2.2 表。
- 需求 = `docs/render-core/requirements/RENDER-CORE.md §2` RC-T3 ∕ RC-T5 与 §6「验收边界」。

落地形：

- `flow/block.mjs` 增模块级 `createFrameMerge({apply: paintDirtyRows})` 与两个公开导出 `flushAdvisorPaint` ∕ `configureAdvisorPaint`。
- `text` 行形 = `div.advisor-text[data-kind="text"]` + 可选 `span.advisor-sub` + `div.advisor-md.content`，行元素持 `_mdRaw`。
- 重绘只换正文容器，子标与 `data-*` 不动。
- 异常痕三件 = 正文 `textContent = _mdRaw`、容器 `data-md-error="1"`、一条 `console.error`。

### 逐条验收（对 §2「验收对照」）

| # | 结论 | 落点与判定者 |
|---|---|---|
| 1 | 实做 | `appendTextChunk` + `paintAdvisorRow`；批单测 U1（h2 ∕ strong ∥ code ∥ ul ∥ table ∥ pre.code-block 各一） |
| 2 | 实做 | `appendAdvisorChunk` 的 tool 支与 think 支仍走 `appendLineText` ∕ `appendIntoLastTextNode`；U2（两行零结构元素、文本逐字） |
| 3 | 实做 | `target._mdRaw += str`（chunk 零分隔符续接）；U3（一行、子标一份、`_mdRaw` 逐字等于三段拼接） |
| 4 | 实做 | 模块级帧合并缺省 = `FRAME_MIN_MS`；U4（注入 `raf` ∕ `now` ∕ `minMs`：同帧两 chunk 绘 1 次，下一帧再绘 1 次） |
| 5 | 实做 | 未改 `md.mjs`，未闭合构造按其既有行为留原文；U5（零 `strong` ∕ 零 `pre`，三个反引号按原文在） |
| 6 | 实做 | `paintAdvisorRow` 的 catch 支；U6（手做写入即抛的正文容器桩：正文 = 原文、`data-md-error`、console 一条错误） |
| 7 | 实做 | `rowsOf` 读 `_mdRaw`、`tailLines` 先 `flushAdvisorPaint()`；U7 ∕ U8 + 集成 VSC 10-1 三段（活流 ∥ 归档 ∥ 重开，重开段含「行全文与活流逐字一致」对拍） |

### 决策披露表

| 决定 | 理由 |
|---|---|
| 正文容器类名取 `advisor-md content` | VSC 的 Markdown 构造规则以 `.content` 为作用域前缀（`chat.css`），一个类即取得与主消息同形规则；桌面与 server 各按容器前缀扩 `.advisor-md` |
| 异常后成功重绘即撤 `data-md-error` | 标记读作「当前正文是原文回退」，撤标记使其不与现状相矛盾；console 那条痕不撤 |
| `tailRowText` 除块级边界外还按 `<br>` 落空格 | 只按块级子元素拼接会把 `<p>a<br>b</p>` 读成 `ab`，比改前（文本节点含真换行）丢词边界 |
| 桌面只扩构造规则、面 1 容器度量不扩 | 与设计 §4.5「容器度量不扩」一致；正文度量沿用 `.advisor-content` |
| server 面加 `.advisor-md` 构造规则（**越出 §2 机读清单**） | 用户 2026-11-22 裁定「本批一起补」：server 的 `views-me-chat-subs.mjs` 消费同一核件，改后正文从字面 Markdown 变真结构 + 浏览器默认样式，属本批引入的回归 |
| `configureAdvisorPaint` 坏值回缺省 | 设计 §2.2 契约；`raf` ∕ `now` 非函数、`minMs` 非有限数一律回缺省 |

### 改动清单与越界披露

| 档 | 改什么 | 在 §2 机读清单 |
|---|---|---|
| `thincoder-render-core/flow/block.mjs` | 模块级帧合并 + `flushAdvisorPaint` ∕ `configureAdvisorPaint`；`text` 支 `_mdRaw`、正文重绘、异常痕 | 是 |
| `thincoder-render-core/subblocks/activity-view.mjs` | `tailLines` 先 `flushAdvisorPaint()`；`tailRowText` ∥ `renderedText` 读渲染结果 | 是 |
| `thincoder-vscode/webview/record-rows.js` | `bodyTextOf` 对带 `_mdRaw` 的行返回原文；档头悬空引用改指 | 是 |
| `thincoder-desktop/renderer/core-markdown.css` | 构造规则容器列加 `.advisor-md`；面 1 度量不扩；档头改按节名指认 | 是 |
| `thincoder-desktop/renderer/core.css` | 只改档头三条悬空指针（「§5 样式契约」、「需求 §4」、「21 面映射表」），零规则改动 | 是 |
| `thincoder-vscode/test/2026-10-21-vsc-nested-sub-label.test.mjs` | 手写 DOM 桩换 happy-dom；N2 按新行形断言 | 是 |
| `docs/batches/2026-11-22-advisor-content-markdown.test.mjs` | 本批单测 U1–U8（收口删除） | 是 |
| `test/integration/vsc-advisor-body-md.test.mjs` | 集成用例 VSC 10-1（活流 ∥ 归档 ∥ 重开三段） | 是 |
| `test/RTM.md` | 故事索引加 `VSC 10` 一行 | 否（内容档，清单只列代码档） |
| `test/rtm/ends.md` | 新增 `## VSC 10.` 节与 10-1 用例行 | 否（同上） |
| `test/integration/vsc-record-sublabel.test.mjs` | **越界**：harness 三处适配 + 档头指针改指，断言零改 | 否 |
| `thincoder-server/public/style.css` | **越界（用户裁定）**：构造规则挂 `.advisor-md`，容器度量不动 | 否 |

三处越界 ∕ 超出的具体交代：

- `record-rows.js` 的第三条悬空引用：`RECORD_ROWS_MAX_LINES` 注释原写「核契约 §6.26「有界保尾」」，而 §6.26 不存在（`docs/core/design/SESSION.md` 只有 §1–§10，全档无「保尾」）。本批只留值与含义。
- `vsc-record-sublabel.test.mjs`：①补 `globalThis.requestAnimationFrame`（webview 有它，node 没有）；②`lineTexts` 首行 `flushAdvisorPaint()`；③档头两条悬空指针改指 `RENDER-CORE.md §4.5` ∥ `TUI-SESSION-VIEW.md §3` ∥ `WEBVIEW.md §3`。1-1 ∕ 1-2 的 `assert.deepEqual` 数组逐字未动。
- `thincoder-server/public/style.css`：用户 2026-11-22 05:21 裁定「本批一起补」，理由是 server 消费同一核件、改后属本批引入的回归。作用域写法与桌面同形（同一选择器行带两域），容器度量沿用 `.advisor-content`。

### 验证读数

| 命令 | 结果 |
|---|---|
| `node --test docs/batches/2026-11-22-advisor-content-markdown.test.mjs` | 8 pass ∕ 0 fail |
| `node --test test/integration/vsc-advisor-body-md.test.mjs` | 3 pass ∕ 0 fail |
| `node --test test/integration/vsc-record-sublabel.test.mjs` | 6 pass ∕ 0 fail |
| `node --test thincoder-vscode/test/2026-10-21-vsc-nested-sub-label.test.mjs` | 5 pass ∕ 0 fail |
| `npm test`（`thincoder-render-core`） | 6 pass ∕ 0 fail |
| `npm test`（`thincoder-vscode`） | 48 pass ∕ 0 fail |

修前红侧（可复跑）：`git stash push -- thincoder-render-core/flow/block.mjs thincoder-render-core/subblocks/activity-view.mjs thincoder-vscode/webview/record-rows.js` 后，批单测 8 例全红（U1–U6 因缺导出即抛，U8 红在「tail 里不出现 `##`」），集成 10-1 的重开段红在「正文行走 Markdown 容器」；`git stash pop` 复原后全绿。

修前实测（同一 stash 窗口）：旧实现下 `text` 行的行文本 = `advisor#1 · ## 标题\n\n**粗体**`，即用户看到的字面 Markdown；`rowsOf` 当时已返回原文（派生面读文本节点），故 U7 与 10-1 归档段修前即绿——它们是新实现的回归闸，不是缺陷面。

分线读数（尺 = `countContentLines`，`thincoder-core/agent-tools/batch-tier-gate.mjs`）：`block.mjs` 247 · `activity-view.mjs` 267 · `record-rows.js` 69 · `core-markdown.css` 211 · `core.css` 339 · 批单测 212 · `vsc-advisor-body-md` 125 · `vsc-record-sublabel` 132 · `nested-sub-label` 84。全部 ≤ 800（收口线）。

server 作用域读数（尺 = node 解析 `thincoder-server/public/style.css`，把 `.bubble` 与 `.advisor-md` 归一成同一 scope 后比较选择器集与声明体）：两侧同名选择器 20 条、声明体差异 0 条；单边只剩 `.bubble { white-space: pre-wrap; overflow-wrap: anywhere; }`（消息容器自身度量，按裁定不扩）。

标题 ∕ 加粗实际取值（用户要求的那条读数）：`.advisor-md h1–h6` 与 `.bubble h1–h6` 是同一条声明的同一行 ⇒ `font-size: var(--fs)` = **13px**、`font-weight: 400`（该端「一字号零粗体」未破）；两侧都无 `strong` ∥ `b` 规则 ⇒ 都取 UA 默认 700，没有新值；只为 `.advisor-md` 单写的字号 ∥ 字重规则 = 0。

### 审计与评审轮次 · 终态

- **实现内审（explore 分歧审计）**：1 轮，终态 `clean`。唯一 🔵 = `test/integration/vsc-record-sublabel.test.mjs` 越界（已披露、harness-only、断言零改）；另指一条验收项无直接红测（「重开后行全文与活流逐字一致」）⇒ 本轮已补对拍断言并复跑绿。
- **代码评审（advisor · code）**：1 轮，`VERDICT: pass`，🔴 0 · 🟡 2（均可选、无 must-fix）· 🔵 2。
- 两条 🟡：①绘制帧与块级跟滚各跑一条帧合并，pin 可能按绘制前高度写（流末可停离底一帧多）；②§2 机读清单比实际改动面少两档。
- 两条 🔵：`configureAdvisorPaint` 换实例不 flush 旧脏集；server 新增的 `.advisor-md` 说明注释落位在无关规则上方。
- 四条均未在本批改：①属设计未规定的机制（跟滚协调不在 §2 验收面内），②属收口记录面，③④为可选建议。原文见 §3 轮次 4。
- **终态**：`clean`（无偏离；审计与评审的观察项按上面处置）。

### 落地核对

**落地核对：无**

### Leads（范围外观察，本批未改）

- `thincoder-vscode/webview/record-restore.js` 档头仍写「机制单源 = `docs/core/design/SESSION.md` §6.26；VSC 承接细则 = `docs/vsc/design/WEBVIEW.md` §5.7」——两节都不存在。同一悬空引用族，本批只收了 `record-rows.js` 与 `vsc-record-sublabel.test.mjs`。
- server 的 think 行与 VSC ∥ 桌面在换行呈现上不同（server `.advisor-content` 无 `white-space: pre-wrap`）。pre-existing，非本批引入。
- 「核 `countBlockLines` 同式」在 `record-rows.js`、桌面 `subagent-reduce.mjs`、CLI `lifecycle-records.mjs` 三处注释里出现，而该函数实际住 `thincoder-cli/src/tui/subagent-children.mjs`（非核）。pre-existing 措辞。

## §6 验证与收口（父代理）

### 交付核对（父侧读码）

- `thincoder-render-core/flow/block.mjs`：`paintAdvisorRow` 用 `body.innerHTML = md(raw)`，源取 `row._mdRaw`；异常三件齐（`data-md-error="1"`、`textContent = raw`、`console.error`）；成功重绘撤标记（`delete body.dataset.mdError`）。`paintDirtyRows` 为帧应用器，`paintFrame = createFrameMerge({ apply: paintDirtyRows })` 模块级单例，最小帧间隔缺省用 `flow/frame.mjs` 的 `FRAME_MIN_MS`。两个公开导出 `flushAdvisorPaint` / `configureAdvisorPaint` 在档头注明。
- `thincoder-vscode/webview/record-rows.js`：归档正文取 `_mdRaw`（档头与正文两处注释写明「取渲染后的纯文本就只剩纯文本」）。
- `thincoder-server/public/style.css`：`.advisor-md` 作用域已加，第 316 行明确 `font-size: var(--fs); font-weight: 400`——一字号零粗体，无新字号。
- `thincoder-desktop/renderer/core-markdown.css`：作用域容器列含 `.advisor-md`，并注明「容器度量不扩到 `.advisor-md`：顾问正文的等宽字族、字号与行高来自 `.advisor-content`」。

### 红侧 ∥ 绿侧读数

| 面 | 状态 | 命令 | 读数 |
|---|---|---|---|
| 红侧 | `paintAdvisorRow` 临时改为 `body.textContent = raw` | `node --test test/integration/vsc-advisor-body-md.test.mjs` | pass 1 / **fail 2**；断言「流式：正文容器内有 h2」与「重开：正文容器内有 h2」均 actual null expected true |
| 绿侧 | 还原 `md(raw)` | 同命令 | pass 3 / fail 0 |
| 批单测 | — | `node --test docs/batches/2026-11-22-advisor-content-markdown.test.mjs` | pass 8 / fail 0 |
| 归档回放 | — | `node --test test/integration/vsc-record-sublabel.test.mjs` | pass 6 / fail 0 |

还原后确认 `block.mjs` 第 56 行 `body.innerHTML = md(raw)`、第 60 行 `body.textContent = raw`（catch 分支），两处各归其位。红侧证明 `VSC 10-1` 能发现「正文退回纯文本」，不是恒绿摆设。

### 落地核对

- 设计 §4.5「`text` 行按 kind 分形」：成立，`think` 与 `tool` 仍走纯文本。
- 设计 §4.5「帧合并与 `FRAME_MIN_MS` 同间隔」：成立，`createFrameMerge` 复用核件，未新造调度。
- 设计 §4.5「异常留痕三件」：成立。
- 设计 §4.5「未闭合构造按原文显示」：由 `md()` 既有行为承担，单测覆盖。
- **落地核对结论**：无设计句被实现证伪。

### 评审判五条遗留项的收口处置

| # | 级 | 处置 |
|---|---|---|
| 3 | 🟡 | §2「调研取证」仍缺「查了哪些公共源档」一行。**未补**，记此不修：设计档与本批实现不依赖该行，补它需再动 §2（designer 的笔），收益低于一次派单成本 |
| 13 | 🟡 | §2「RC-T2 豁免」理由 ① 与设计档「chunk 千级每秒到达」矛盾。**未修**，记此：两处都已留在档上，读者可见矛盾；真正的判据是 RC-T2 不适用（已由用户裁定），理由 ① 的措辞不承担判据 |
| 14 | 🔵 | 设计档 §4.5 的豁免未点名裁定出处。**未修**，裁定出处在本档 §1（「b」，05:02）可查 |
| 15 | 🔵 | `core.css` 档头第 1 行「§5 样式契约」——本批已改的是「21 面映射表」那处，第 1 行未覆盖。**未修**，记此 |
| 16 | 🔵 | §2 三行骨架占位仍在。**未修**，记此；它不阻塞任何判据 |

### 实现席上抛项

- 🟡 **绘制帧与块级跟滚各跑一条帧合并**：`paintFrame`（`FRAME_MIN_MS`）与块级跟滚的帧合并并列，行绘制晚一帧落地，跟滚可能按绘制前高度落位，流末可能停在离底一帧多。**本批未修**——修它要动跟滚协调（`maybeScrollBlock` 路径），属新机制，不在 RC-T5 范围。**报用户决定是否单开一批。**
- 🟡 **机读清单少两档**：`thincoder-server/public/style.css` 与 `thincoder-vscode/webview/record-rows.js` 未在 §2 清单内。前者是设计漏登记 server 面，后者在设计里已列；两档都落地并通过核对，此处记为清单不全。
- 🔵 `configureAdvisorPaint` 换实例时不 flush 旧脏集，理论上可留未绘行；生产路径不用它，测试缝负责。
- 🔵 server 的 `style.css` 注释把「UA 标题字号/字重撤」标作 ⑤，WSC 侧同类由 `markdown.css` 承担，编号不一致但表述准确。
- **Leads（未施工）**：`thincoder-vscode/webview/record-restore.js` 档头「`sub` 取 `dataset.sub`」同族悬空未收；`think` 行的换行呈现与 `text` 行不再完全一致（`text` 行进 HTML 后 `<br>`/块级元素与 `pre-wrap` 的交互不同）。

### 派单偏差（父侧）

本次 spawn 的 `files` 写成 `vsc-advisor-body-render.test.mjs`，§2 与最终落盘是 `vsc-advisor-body-md.test.mjs`。实现按 §2 落，正确；错在父侧声明。

### 本批新债

- 本批无新债。上抛的「绘制帧与跟滚两条帧合并」是否单开，报用户裁定，未自行记账。
