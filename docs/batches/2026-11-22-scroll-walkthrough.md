# 2026-11-22 · scroll-walkthrough
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-22 · 来源 = 来源 = 用户 2026-11-22 01:49 原话「你把vsc端打开，我要走查一下。」——走查 #2628 近底阈改 100px 后的 VSC 端交互。
> 台账 = #2629（render-core · 归批）。前情 = docs/batches/2026-11-22-scroll-near-bottom-100px.md §6（已收口 2026-11-22）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-22（被取代）
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = f4ac7974693a4d1a3a5a7c258c05940920e97187
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

覆盖账 = #2629

### 本批性质

- 本批不是新功能：它是 `docs/batches/2026-11-22-scroll-near-bottom-100px.md`（#2628，已收口）交付后的**用户目视走查**。代码与文档在 #2628 已落地并通过红绿两面，本批只承载走查过程与结论。
- 走查对象 = 近底阈从「半视口」改为固定 100px 之后的 VSC 端交互。

### 启动坐标

- 扩展开发宿主：`code --new-window --extensionDevelopmentPath=D:\teamcode\thincoder\thincoder-vscode D:\teamcode\thincoder`（`code` 解析到 `C:\Users\liwei\AppData\Local\Programs\Microsoft VS Code\bin\code.cmd`，版本 1.132.0，满足 `engines.vscode ^1.104.0`）。
- 扩展入口 `./extension.mjs`，无编译步骤；`@thincoder/render-core` 以 `file:../thincoder-render-core` 依赖，Junction 指向源树，改源即生效。

### 走查要点（本批改动的可感面）

1. 流式输出时默认贴底，新内容到达自动跟随。
2. 上滚超过 100px 即停跟（旧阈为视口一半：800px 视口要滚 400px 才停）。这是本批唯一目的。
3. 「回到底部」按钮在离底超过 100px 后出现。
4. 未读计数在离底 100px 以外不再清账。
5. 用拖条（非手势位移）把视口停在离底 100 至 400px 之间，也应停跟——旧阈下这一段仍会被判近底并拽回。

### 判据

- 走查结论由用户给出；本批不设机器判据（业务面判据已在 #2628 的 `VSC 2-2` 落地）。
- 用户报告的任何不一致按新发现处理：能修的走本批，超出 #2628 范围的报用户裁定。

### 走查发现（markdown 渲染异常，超出本批范围）

用户给截图指出 VSC 端 markdown 渲染不对。父侧读码核对后的事实：

- `md()` 解析正常（实测跑过）：`##` → `<h2>`、`**` → `<strong>`、反引号 → `<code>`、`- ` → `<ul>`。
- VSC 主消息两条路径都走 `md()`：流式 = `webview/streaming.js`「ctx.currentBubble.innerHTML = md(ctx.currentRaw)」；历史恢复 = `thincoder-render-core/flow/block.mjs`「`<div class="bubble content">${md(msg.text)}</div>`」。
- `paintLiveMd` 在 `thincoder-vscode` 与 `thincoder-desktop` 全目录**无调用点**——`thincoder-render-core/flow/live-md.mjs` 导出它，两端均未接（未被消费的导出面）。
- subagent 内容区走 `appendAdvisorChunk`，其 `tool` 分支用 `appendIntoLastTextNode` 写纯文本节点；该容器不做 markdown。

判定：主 agent 消息的 markdown 应正常；截图那段与「纯文本容器」一致，最可能是 subagent 内容区。这条超出 #2629 的走查范围，报用户裁定是否开批，未擅自施工。

**取代记录**：2026-11-22 · 由 D:\teamcode\thincoder\docs\batches\2026-11-22-advisor-content-markdown.md 取代 · 本批无实施记录（§5 未写）· §3/§4/§6 未补写 · 结算 1 行 · 改挂条件 0 行 · 操作者 = 主 agent
## §2 批次任务与设计（eng-designer）
**状态行**：（eng-designer 写入时更新）

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

## §3 设计评审（评审子代理）
## §4 用户批准（主 agent）
## §5 实施记录（eng-coder）
## §6 验证与收口（父代理）
