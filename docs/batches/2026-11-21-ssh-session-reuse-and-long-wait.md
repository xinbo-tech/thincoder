# 2026-11-21 · ssh-session-reuse-and-long-wait
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-21 · 来源 = 用户 2026-11-21 19:04「那边收工了，你可以开工了。」承接同日两条提问：长会话中途以「No response requested.」停顿需敲继续、以及 ssh 会话池被开新会话用光。。
> 台账 = #2624（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-21
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = f7b553a25e334ec15e654aad9f298d518ef9fbfa
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

**前情** = 无（独立批）。上一个批 `2026-11-21-compact-line-ratio-and-tiny-decap.md` 已收口，与本批无共用档。

**本批范围**：ssh 工具用法教学两条 —— ① 长等待不得以轮询形态消耗回合；② 长命会话必须复用与回收。落在唯一运行期提示词副本与负责的机制文档上，不改工具签名。

**不覆盖**：给 `ssh` 增加 `async` 参数（现有 `send` 的大 `timeoutMs` 已能一次等到终态，不必改代码）；会话池上限与闲置回收的机制本身（`SSH_SESSION_MAX = 4`、`SSH_IDLE_MS = 600_000` 现状即正确）；零文本收工在提示词里已有的那句规矩（本批只把它与长等待挂上关系）。

**自动推进**：已授权 · 范围：本批全部步骤——设计评审 → 评审修正轮 → 用户批准（本授权即批准依据）→ 实施 → 复核 → 收口 · 用户原话：「自动跑完」 · 时间：2026-11-21 21:17

## 已定决定

- **已定决定**：两条 ssh 问题合并为一批处理 · 用户原话：「我还有另一个跟ssh有关的问题你一起修了吧」 · 时间：2026-11-21 18:58
- **已定决定**：落点只改提示词与机制文档，不给 ssh 工具加 async 参数、不改工具签名 · 用户原话：「这个得我们再提示词或者工具面里教它怎么做才行，否则下次还会发生。」 · 时间：2026-11-21 18:51
- **已定决定**：密码认证主机走 ssh 会话的一次长等待（大 `timeoutMs` + 远端自带硬边界），密钥认证主机走宿主后台任务；密码主机上禁止宿主 shell 直连 ssh · 用户原话：「密码认证」 · 时间：2026-11-21 18:55
- **已定决定**：阈值并用两条 —— 预计超过 30 秒，或对同一观测连续两次读数无变化 · 时间：2026-11-21 18:55（我提的默认，用户在 19:04 给开工语前未反对）
- **已定决定**：受众 = 主 agent 硬约束，子代理无会话与后台通道故上抛父级 · 时间：2026-11-21 18:55（同上默认）
- **已定决定**：会话复用四则 —— 先查再复用、同机不开第二个、任务完即关、会话号丢失先查清单 · 用户原话：「ssh其实是支持长会话可以多轮使用的，但是现在好像并没有教模型如何用，所以它每次都建新的，很快就把会话池用光了。」 · 时间：2026-11-21 19:02
- **已定决定**：本批开工 · 用户原话：「那边收工了，你可以开工了。」 · 时间：2026-11-21 19:04

## 勘察（开工前已完成）

- 库内 = 已查：`ssh 会话复用 长等待 轮询 规则` → 命中 `docs/core/requirements/TOOLS.md` §5「SSH」（原文只有能力陈述、无用法规则）∥ `docs/core/design/TOOLS.md` §6「SSH」（同上）∥ `thincoder-core/prompts/knowledge/tool-ssh.md`（有 `A session survives across tool calls.`、有 `list` 动作，但无「先 list 再复用」、无长等待规则，且路由表第 5 行把一次性命令推向 `bash ssh host <command>`）∥ `thincoder-core/agent-tools/ssh-session.mjs`（`SSH_SESSION_MAX = 4`、`SSH_IDLE_MS = 600_000`、池满拒绝报文列出存活 id）∥ `thincoder-core/agent-tools/ssh-transport.mjs`（`waitSettled` 的 `Math.max(1, Number(timeoutMs) || SSH_TIMEOUT_MS)` 只有下界、无上界夹取）∥ `thincoder-core/agent-tools/ssh-vault.mjs`（`configDir/ssh-credentials.json`，DPAPI，`save` 复选框缺省不勾）。
- 现象实证：隔壁会话 `C:\Users\liwei\.thincoder\sessions\6c286d231ad031766862ba8b53d62506a2c6ca1e.json.12`（cwd `D:\xinbo-network`）里 `ssh session cap reached` 至少 6 次，编号涨到 `ssh#133`；且同档有 5 条 `role=assistant`、内容恰为 `No response requested.`、`tool_calls` 为空，其中 18:22:28 那条之后 7 秒用户发 `继续`。
- 库外 = B 类：改动面 = `thincoder-core/prompts/**` 的 ssh 与共享纪律档、`docs/core/requirements/TOOLS.md` §5、`docs/core/design/TOOLS.md` §6；外部断言 = 零（不改依赖、协议、外部接口与第三方行为）。

## 设计评审第一轮裁决（主 agent，2026-11-21 21:26）

评审 `VERDICT: pass`，🔴 0 · 🟡 4 · 🔵 4。逐条回源核对，八条全部成立。

| # | 严重度 | 裁决 | 核对 |
|---|---|---|---|
| 1 | 🟡 | Dispatched | §2 把 CLI 22 说成「文档已全、缺实现」。我实读 `test/RTM.md` 有 `CLI 22` 行（`有 ∥ 缺 ∥ 缺`），`test/rtm/tooling.md` 的 `## CLI 22.` 段已有 22-1 到 22-5 五行并各点名 `ssh-device-readability.test.mjs` ∥ `ssh-file-transfer.test.mjs`。§2 的表述与 RTM 现状不符。 |
| 2 | 🟡 | Dispatched | 设计 §6.3 的四条与需求 §5「会话复用与回收」逐字同构，违反 D2 单权威源。需改成设计侧的具体落法（判据从哪来、id 从哪取），不复述需求句。 |
| 3 | 🟡 | Dispatched | 设计 §1.3 明写「描述面的散文一律英文」，验收一字未提语言的落地口径，实施席可能写成中文。 |
| 4 | 🟡 | Dispatched | 设计 §6.5 只点名 `prompts/knowledge/tool-ssh.md`，未点 `persona-engineering.md` 那条与新规则同场并列读的第二处。 |
| 5–8 | 🔵 | Dispatched | 按 §3 结算表原文更正（我上一版描述与结算表不符，已改）：⑤ §2 写 `discipline-engineering.md` 改前 506 行，与实读 508 行不符（两数都越 500，结论不变）；⑥ §2「勘察依据」缺公开源一行；⑦ 设计 §6.2「判定不了时先建一次会话」在 §1 勘察里无场景支撑，属无数据分支；⑧ §2 验收对照把「`timeoutMs` 缺省值与 `SSH_TIMEOUT_MS = 60_000` 相等」写成待验项，而该值早已存在于 `tool-ssh.md` 的 `default 60000`，属既有事实不构成验收。 |

处置：八条全派设计修正轮，改完复评第二轮拿新令牌再实施。

## 设计评审第二轮裁决（主 agent，2026-11-21 21:39）

评审 `VERDICT: pass`，🔴 0 · 🟡 3 · 🔵 3。六条逐条回源核对，全部成立；按「通过即实施」先拿令牌派实施，六条全部在收口前结算。

| # | 严重度 | 裁决 | 核对与去向 |
|---|---|---|---|
| 1 | 🟡 | Dispatched（收口前设计修正轮） | 设计 §6.3 把 `list` 的行归给 `ssh-session.mjs` 的 `statusLine`；该符号定义在 `ssh-transport.mjs`，而 `ssh-session.mjs` 的 `listSsh` 自建一行且多一段 `user <u>`。引用面与形状两处都不准。 |
| 2 | 🟡 | Dispatched（收口前 §2 补行） | 需求 §5「远端命令自带硬边界保证一定返回」与设计 §6.5「路由表一行同轮收窄」都没有验收行；照现验收实施，路由行不收窄也能全绿，而那正是设计 §1.4「两面不得相反」要防的。 |
| 3 | 🟡 | Fixed（父侧自验） | 契约读数只读 `tool-ssh.md` 本体，不判 `{{knowledge:tool-ssh}}` 装配面。实施交付后由我在收口前跑一次装配面读数（`toOpenAISchema(sshTool, "normal").description` 无未解析锚且含主题稳定行），结果写 §6。 |
| 4 | 🔵 | 报用户裁定 | 30 秒 ∥ 连续两次无变化是我的默认值，§1 已记为「我提的默认」；现成硬约束。是否保留由用户定，需求档改动归我，不在本批自行改。 |
| 5 | 🔵 | Dispatched（收口前设计修正轮） | `listSsh` 过滤 `connecting ∥ ready`，故 `list` 会出 `connecting` 行；设计 §6.3 只写 `ready` 行是复用对象，未处置该中间态。 |
| 6 | 🔵 | Fixed（本 agent，需求档） | 需求 §7 验收「SSH 凭据与传输」未涵盖 §5 新增四条用法规则，已在 §7 补入长等待形态选择与会话复用回收两项。 |

## 实施交付核验与一条上抛的裁定（主 agent，2026-11-21 21:52）

自读自跑（不采信子报告）：

- 装配面：`expandKnowledgeTopics(loadToolDoc("ssh"), {tiny:false})` 后 0 个未解析锚，`**Long waits:**` ∥ `**Session reuse:**` ∥ 30 秒触发 ∥ 密码主机禁令 ∥ 路由收窄 ∥ 子代理上抛六条探针全为 true；`tiny:true` 渲染 168 字符、只留首行用途句，与设计 §1.2 常驻面口径一致。
- 判红端：同一组探针跑 HEAD 版 `thincoder-core/prompts/knowledge/tool-ssh.md`（`git show HEAD:…`，8,413 字符），**六条全部 ABSENT** ⇒ 检查在改前会红，不是探针自带答案。
- 需求 §7 验收：我上一轮声称已补而实际未落，本轮已补入「长等待形态选择验三条」与「会话复用回收验三条」两段。

**上抛第 9 条裁定：不改提示词。** 上抛称提示词 `Output:` 首行把 `list` 并入「start with the session status line」，与设计 §6.3 两形描述相抵。我实读 `thincoder-core/agent-tools/ssh-session.mjs` 的 `listSsh`：

- 行形 = `` `[ssh (${idLabel(e)}) ${e.host}${e.user ? ` user ${e.user}` : ""} — ${e.state} · idle ${idle}s]` ``，与 `statusLine` 同为方括号状态行，差别只有多一段 `user <u>` 与状态词。
- 结论：提示词那句**成立**，设计 §6.3 的两形描述是精度补充而非相反表述，不构成 D11 的规则相反。不派实施席、不开新一轮评审。

## §2 批次任务与设计（eng-designer）
**状态行**：设计完成

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

## 本批条目（覆盖）

需求 = `docs/core/requirements/TOOLS.md` §5「SSH」的四段加粗规则与末段落点，逐段对应到设计：

| 需求条目（§5） | 本批处置 |
|---|---|
| **长等待不轮询** | 设计 = `docs/core/design/TOOLS.md` §6.2；提示词 = `thincoder-core/prompts/knowledge/tool-ssh.md` |
| **会话复用与回收** | 设计 = 同档 §6.3；提示词 = 同档 |
| **轮次收尾** | 设计 = 同档 §6.4 第一段；只与长等待挂上关系，规矩本身不重写 |
| **子代理上抛** | 设计 = 同档 §6.4 第二段 |
| 末段：唯一运行期提示词副本、不改工具签名 | 设计 = 同档 §6.5 |

不覆盖（承 §1 已定决定）：`ssh` 不新增 `async` 参数；`SSH_SESSION_MAX` / `SSH_IDLE_MS` 不改；零文本收工那句既有规矩不重写。

## 设计档落点

单点 = `docs/core/design/TOOLS.md` §6「SSH」，本批在既有三段落之后新增 §6.1–§6.5。既有三段的机制陈述不动。

新增各节的分工：§6.1 池与拒文（回收依据的来源）；§6.2 长等待两形态与认证面分工；§6.3 复用判据与 id 来源；§6.4 轮次收尾的本体位置与子代理；§6.5 教学落点与路由行收窄。规则条文一律留在需求 §5，设计不复述。

提示词面由实施席落地，本席只定规则与落点，不写提示词正文。

## 机制设计

规则是模型的行为约束，不是工具契约：`ssh` 的 schema、参数行与执行面都不动。落点选 ssh 工具的动作语义面 `thincoder-core/prompts/knowledge/tool-ssh.md`，理由有三条：

- 该主题经 `thincoder-core/tool-docs/ssh.md` 的 `{{knowledge:tool-ssh}}` 锚进工具描述展开面，正常档与工程档都可见；
- 提示词母版三端同源，改一份即三端生效；
- 参数行只写「这一笔填什么」（本档 §1.4），用法规则进参数行就是放错面。

长等待的形态分工取自现有代码事实，不新增机制：密钥 / agent 主机走 `bash` 的后台形态（进程退出时 digest 开一轮）；密码主机走一次 `send` 加大 `timeoutMs`，等待只夹下界、无上界，能一次等到终态。

认证面判定不引入新通道：密钥成功时不出凭据窗，出过凭据窗或用上保存件的就是密码主机；尚未连过的主机第一次接触取会话形态的 `connect`，会话形态在任何主机上都成立（设计 §6.2）。

既有约束不进新机制：`timeoutMs` 是上界、不是一段固定等待。

等待在设备转为等你输入时结束；一条安静下去的操作继续等而不半路交回。依据 `thincoder-core/prompts/knowledge/tool-ssh.md`「a prompt or an answer prompt (`--More--`, y/n, password) ends the wait, and a slow operation that goes quiet keeps waiting instead of returning half its output.」

所以远端命令必须自带硬边界。复用与回收用的是现有的 `list` 回执与池满拒文，不新增参数、不改常量。

**已查无新建**：新名称、新组件、新端点、新参数皆无。规则住既有主题：

- `existing:` `thincoder-core/prompts/knowledge/tool-ssh.md` · name: `tool-ssh` · consumers: `thincoder-core/tool-docs/ssh.md` 的 `{{knowledge:tool-ssh}}` 锚 → `toOpenAISchema` 三端装配。
- `existing:` `thincoder-core/prompts/knowledge/tool-bash.md` 的 `async` 行 · name: `async`（`Depth-0 only`）· consumers: 密钥主机的后台形态与子代理上抛两条规则都引它；本批不改该档。

## 勘察依据

库内 = 已查：`ssh 长等待 轮询 会话复用 规则 落点` → 命中三处：需求 `docs/core/requirements/TOOLS.md` §5「SSH」（四条规则已成文）∥ 设计 `docs/core/design/TOOLS.md` §6（改前无用法规则）∥ `thincoder-core/prompts/knowledge/tool-ssh.md`（无长等待、无复用规则）。

- 同题第二组：`thincoder-core/prompts/persona-engineering.md` 的收尾句（零文本规则本体）∥ `thincoder-core/prompts/knowledge/tool-bash.md` 的 `async` 行（`Depth-0 only`）∥ `thincoder-core/tool-docs/ssh.md`（只有简介与主题锚）。
- 库外 = B 类：改动面 = `thincoder-core/prompts/knowledge/tool-ssh.md` 与 `docs/core/design/TOOLS.md` §6；外部断言 = 零（不改依赖、协议、外部接口与第三方行为）。

本席实读（本轮逐处打开，不引子代理报告）：

- `docs/core/requirements/TOOLS.md` §5「SSH」——四条规则与落点末段已在需求面成文，本批照它设计，不改它。
- `docs/core/design/TOOLS.md` §6「SSH」改前只有三段机制陈述，无用法规则；本批在此扩写。
- `thincoder-core/prompts/knowledge/tool-ssh.md` 53 行（`countContentLines`）：有 `Sessions: at most 4 live at once`，无复用四条、无长等待规则；路由第 5 行把一次性命令推向 `bash ssh host <command>`，未按认证面收窄。
- `thincoder-core/agent-tools/ssh-session.mjs`：`SSH_SESSION_MAX = 4`、`SSH_IDLE_MS = 600_000`；池满拒文含存活会话清单，依据「ssh session cap reached (${live.length}/${SSH_SESSION_MAX} live: ${live.map(idLabel).join(", ")})」。
- `thincoder-core/agent-tools/ssh-transport.mjs`：`export const SSH_TIMEOUT_MS = 60_000`；等待截止「const deadline = Date.now() + Math.max(1, Number(timeoutMs) || SSH_TIMEOUT_MS)」只夹下界、无上界——大 `timeoutMs` 是现成能力。
- `thincoder-core/prompts/knowledge/tool-bash.md` 48 行：`async` 行写明「Depth-0 only」与「the result arrives as a digest when the process exits」，子代理上抛那条的依据在此。
- `thincoder-core/tool-docs/ssh.md`：工具级母版只有一句简介与主题锚，不承载规则——§6.5 据此落点。
- `docs/core/standards/CODE-TIER.md`、`docs/core/standards/METHODOLOGY.md`：本批合规（见「档位与时点」与「验收对照」）；METHODOLOGY §8 明确禁止用散文锚代替行为验证，本批验收据此设计。
- 台账：`#2624` 已由主 agent 立行（在途，本批）。已读两页逐行看过——`core` 首页 10 行（在途 `#2625` 与 `#2624`，余皆已核销）、`TOOLS` 首页 10 行（皆已核销或已废弃）。`#2625`「prompt-discipline-guards」同为在途，落点是 persona / discipline 的规则面，与本批的 `prompts/knowledge/tool-ssh.md` 不同档、不同机制；登记为并行面，其事项不归本批处置。其余未逐行读的台账行未核。

数据事实：`no claim needs data`（各条均由代码与文档判定）。

## 档位与时点

量法 = `countContentLines`（`thincoder-core/agent-tools/batch-tier-gate.mjs`），设计时点逐档实测：

| 档 | 改前内容行数 | 结论 |
|---|---|---|
| `thincoder-core/prompts/knowledge/tool-ssh.md` | 53 | 不越 500，不进入拆分讨论 |
| 本批单测档（新建） | 未落盘 | 按落盘长度计，预计远低于 500 |

`docs/core/design/TOOLS.md` 是文档，不进入文件档位判据（CODE-TIER §1）。

## 受影响文件（机读清单）

```text
| 档 | 分拆方案 |
|---|---|
| thincoder-core/prompts/knowledge/tool-ssh.md | — |
| docs/batches/2026-11-21-ssh-session-reuse-and-long-wait.test.mjs | — |
```

改动面就这两档：`thincoder-core/prompts/knowledge/tool-ssh.md` 由实施席改，单测档由实施席新建、收口前删除。`thincoder-core/prompts/persona-engineering.md`、`thincoder-core/prompts/knowledge/tool-bash.md`、`thincoder-core/tool-docs/ssh.md` 只读不改；设计档 `docs/core/design/TOOLS.md` 住设计面，不进代码档清单。

## 验收对照

需求 §5 的每条规则都要有一个人能判的面。判者是读者（主 agent 或维护者），读的是下面点名的段与句。

| 需求条目 | 判据（什么算对、什么算错） | 落点 |
|---|---|---|
| 长等待不轮询 | 读者在 ssh 主题里能说出两个触发条件（预计超过 30 秒 ∥ 对同一观测连续两次读数无变化）与「不得再发下一次同一观测」；缺任一条或两条写成可选建议即错 | `tool-ssh.md` 的长等待条；需求 §5「长等待不轮询」；设计 §6.2 |
| 形态按认证面分工 | 读者能说出密钥 / agent 主机走 `bash` 后台、密码主机走一次 `timeoutMs` 长等待，且密码主机禁止 `bash` 直连 ssh；两形态写反或并列成「任选」即错 | `tool-ssh.md` 同一段；设计 §6.2 |
| 远端命令自带硬边界 | 读者在 ssh 主题的密码主机条里读出：`timeoutMs` 是这次等待的上界，所以远端命令必须自带一条使它返回的硬边界；把 `timeoutMs` 读成「等这么久就会拿到结果」、或允许一条不会返回的命令即错 | `tool-ssh.md` 长等待条的密码主机条；需求 §5「长等待不轮询」；设计 §6.2 里 `timeoutMs` 是上界那一段 |
| 会话复用与回收 | 读者能说出四条：先 `list` 再复用、同机不开第二个、任务完即关、号丢失先查清单；池满按拒文清单回收而不重试；`list` 里只有 `connecting` 行时等它转为 `ready`，不新建。缺一条即错 | `tool-ssh.md` 会话条与 `list` 条；设计 §6.3 |
| 轮次收尾 | 读者把 `thincoder-core/prompts/persona-engineering.md` 的 `End every round with user-facing text or an explicit wait state.` 与 ssh 主题的长等待条并列读：两处不相反，且 ssh 主题没把长等待写成例外；两处任一相反即错 | 设计 §6.4；`persona-engineering.md` 的 Round close 段；`tool-ssh.md` |
| 语言与保留面 | 新增段落的散文一律英文；协议字面与回执值（`ssh#N`、`timeoutMs`、`settle`、`--More--`）原样保留。出现中文散文句、或把协议字面译成中文即错 | 设计 §1.3；`tool-ssh.md` 新增段 |
| 子代理上抛 | 读者能指出子代理无 ssh 工具、无后台通道，长等待上抛父级 | 设计 §6.4；`tool-bash.md` 的 `async` 行 |
| 不改工具签名、三端同源 | `ssh` 工具 schema 的键集与 action 枚举不变；规则只在提示词面。改动该 schema 即错 | 设计 §6.5 |
| 路由行按认证面收窄 | 读者读 `tool-ssh.md` 路由首条，能看出 `bash ssh host <command>` 只适用于密钥 / agent 主机、密码主机改走会话长等待；把它读成无条件推荐、或与长等待条并列成「任选」即错 | `tool-ssh.md` 路由首条；设计 §6.5 末段；需求 §5「长等待不轮询」 |

契约面机器读数（批次单测 `docs/batches/2026-11-21-ssh-session-reuse-and-long-wait.test.mjs`，跑法 `node --test docs/batches/2026-11-21-ssh-session-reuse-and-long-wait.test.mjs`）：

- 主题的 action 清单与 `ssh` 工具 schema 的 action 枚举逐项相等；
- 主题里 `timeoutMs` 写的缺省值与 `SSH_TIMEOUT_MS = 60_000` 相等。

两条都是防漂移的结构契约，不是本轮的证明：它们在改前就成立（`tool-ssh.md` 的 `Parameters` 段已写 `default 60000`）。判据的成立靠两端都跑——落盘原文必须过；另在内存里把主题的 action 清单删掉一项、把 `timeoutMs` 缺省值改成别的值，同一份检查必须判红。

散文面由上面的读者判据承担：METHODOLOGY §8 不许拿措辞当正确性的替代物，结构检查只判结构与契约。

## 评审修正轮处置（第一轮，本席）

| 评审 # | 处置 | 落在哪 |
|---|---|---|
| 1 | 集成 delta 改按 RTM 现状：`CLI 22` 在 CLI 端为「有」，五条用例点名，改写理由改成「本批不改它们断言的面」 | §2「集成测试 delta」 |
| 2 | 设计 §6.3、§6.4 改为判据来源与本体位置，规则条文指回需求 §5，不再复述 | 设计 §6.3、§6.4 |
| 3 | 验收新增「语言与保留面」一行：英文散文、协议字面原样保留，并写明出错形态 | §2「验收对照」 |
| 4 | 点名 `thincoder-core/prompts/persona-engineering.md` 的 `End every round with user-facing text or an explicit wait state.` 为第二处并列读的位置 | 设计 §6.4、§6.5；§2「验收对照」 |
| 5 | 行数读数改为 `countContentLines` 实测（507），量法与取值并列 | §2「关键决策」 |
| 6 | 勘察依据补「库内 = 已查」两行与「库外 = B 类」一行，改动面点名到档 | §2「勘察依据」 |
| 7 | 「判定不了时」改成「第一次连接之后才可见」，补 `Key-first` 依据句与首次接触取会话形态的顺序 | 设计 §6.2 |
| 8 | 契约读数改成防漂移结构契约：写明改前也成立、判红靠两端都跑 | §2「验收对照」契约面 |

## 评审修正轮处置（第二轮，本席）

| 评审 # | 处置 | 落在哪 |
|---|---|---|
| 1 | §6.3 改成两形并举：`list` 行由 `listSsh` 自建、登录用户已知时多一段 `user <u>`（引 `ssh-session.mjs` 的原句）；冠行 `statusLine` 归 `ssh-transport.mjs`，只用于各动作与传输回执的首行 | 设计 §6.3 的两形段（`list` 行 ∥ 冠行） |
| 2 | 验收补两行：需求 §5「远端命令自带硬边界保证一定返回」与设计 §6.5 的路由行收窄，各写明判据与出错形态 | §2「验收对照」 |
| 5 | §6.3 补 `connecting` 中间态：与 `ready` 同为存活、同占池帽一格；它不是 `send` 的接收端（`sendSsh` 拒并点名状态），只有它时等转 `ready`、不新建 | 设计 §6.3 的存活状态段与三支判据段；§2「验收对照」会话复用与回收行 |

他席共三条，不在本节处置：#3 装配面读数由父侧自验进 §6；#4 两个阈值由用户裁定、需求档归主 agent；#6 需求 §7 验收由主 agent 补（现文已含「SSH 长等待形态选择与会话复用回收」）。

## 关键决策

- **规则住提示词、不进工具签名**：现有 `send` 的大 `timeoutMs` 已能一次等到终态（`waitSettled` 只夹下界），加 `async` 参数是重复机制。用户原话「这个得我们在提示词或者工具面里教它怎么做才行」。被否方案：给 `ssh` 加 `async`——被否的试验依据 = `ssh-transport.mjs` 的 `Math.max(1, Number(timeoutMs) || SSH_TIMEOUT_MS)`。
- **认证面决定形态**：密码主机在宿主 shell 里没有终端，也没有会话的 askpass 包装档，`bash ssh` 会卡在密码提示上，所以密码主机只能走会话长等待。用户原话「密码认证」。
- **两个阈值并用**：预计超过 30 秒，或对同一观测连续两次读数无变化。单用时间阈值漏掉「读数不变但等待很久」的情形；单用读数阈值漏掉一次就慢的命令。此条由我提、用户在开工语前未反对（§1 已记）。
- **复用四条**：先查再复用、同机不开第二个、任务完即关、号丢失先查清单。用户原话「 ssh其实是支持长会话可以多轮使用的，但是现在好像并没有教模型如何用，所以它每次都建新的，很快就把会话池用光了。」
- **轮次收尾只接入不重写**：既有规矩已覆盖零文本收工，本批的增量是「长等待不是例外」这一句关系。
- **被否方案：规则只进 `discipline-engineering.md`**。判据两条：该档越过 500 行的设计时线（`countContentLines` 读数 507，本轮实测）；规则是工具用法，读者在 `tool-ssh` 的展开面，不在工程纪律段。被否的试验依据 = 该档读数与全文无 ssh 段落。

## 集成测试 delta

`无`。三件事各自为零：

- **改写**：无。`test/RTM.md` 的 `CLI 22`「SSH 接网络设备：读得清、拿得全、判得准」在 CLI 端已是「有」，`test/rtm/tooling.md` 的 `## CLI 22.` 段有 22-1 至 22-5 五行，分别点名 `test/integration/ssh-device-readability.test.mjs` 与 `test/integration/ssh-file-transfer.test.mjs`。这五条断言工具行为（清理后的输出窗、就绪判定、硬超时、传输回执、`get` 写门），没有一条断言提示词里的用法规则；本批不改这些回执或行为。
- **删除**：无。
- **新增**：无。本批的可观察变化只在模型读到的提示词上；没有跨组件、可由用户直接观察的新行为，不属于集成用例的断言面。

现套件规模与窗口按收口面读；本批不增例。

## 上抛与 Leads

- `[lead]` 代码注释多处引 `docs/core/design/TOOLS.md` §6.22（如 `thincoder-core/agent-tools/ssh-session.mjs` 头注与 `ssh-transport.mjs` 的 `waitSettled` 注），该节号在设计档不存在——§6 改前无子节，改后为 §6.1–§6.5。本批不动这些注释（改动面是提示词与规则），由主 agent 决定是否另立一行或并入某批。
- `[上抛·知会]` §1「设计评审第一轮裁决」把第 5–8 条概括为「`files` 清单与 §6 实际改动面不一致；组 B 未写既有约束；§2 §2.7 不设数字的依据未点名；§2.11 与需求重复」，与 §3 评审表第 5–8 行不是同一组；§2 也没有 §2.1–§2.11 这类编号节。本席按 §3 的编号逐条处置，见「评审修正轮处置」。§1 那四条描述能对上的也落了：`files` 清单与改动面已声明一致、既有约束写进设计 §6.2、契约读数的成立依据已点名、与需求重复的段落移出设计 §6.3／§6.4。编号差异请主 agent 在对齐时裁定。
- `[上抛·待裁]` 提示词面 `thincoder-core/prompts/knowledge/tool-ssh.md` 的 `Output:` 首行把 `list` 与 `connect` / `send` / `read` / `secret_input` / `close` / `put` / `get` 并列成「start with the session status line」，而 `list` 的行由 `listSsh` 自建，登录用户已知时多一段 ` user <u>`（依据 `thincoder-core/agent-tools/ssh-session.mjs`「e.user ? ` user ${e.user}` : ""」）。设计 §6.3 现按两形写，两处描述同一机制不一致。提示词面归实施席，本席不改；修法二选一：把 `list` 从这句移出，或在句末点明 `list` 每行带登录用户段。复现：读该档 `Output:` 首行与 `listSsh` 的返回行。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：已签发（pass）· 2026-11-21

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | §2「集成测试 delta」 — 「`CLI 22`…状态是「缺」」 vs `test/RTM.md` row `CLI 22 \| tooling \| 有 \| 缺 \| 缺` and `test/rtm/tooling.md` §「CLI 22. SSH 接网络设备」 rows 22-1…22-5 |
    | 2 | 🟡 | New | 设计 §6.4 「每轮以面向用户的文本或明确的等待态结束」 = 需求 §5「轮次收尾」 verbatim; §6.3 same shape |
    | 3 | 🟡 | New | 设计 §1.3 「**语言一律英文；协议字面与回执值分开处理。**」 vs §2 验收对照 all-「读者能说出」rows |
    | 4 | 🟡 | New | §2 验收对照「两处并列读一致」/ 落点「提示词既有句」 — unnamed; actual home `thincoder-core/prompts/persona-engineering.md`「End every round with user-facing text or an explicit wait state.」 |
    | 5 | 🔵 | New | §2 关键决策 「该档改前 506 行」 vs `discipline-engineering.md` last line 508 (both >500) |
    | 6 | 🔵 | New | §2「勘察依据」 no public-source line; §1 勘察 「库外 = B 类…外部断言 = 零」 |
    | 7 | 🔵 | New | 设计 §6.2 「判定不了时先建一次会话」 — no scene in §1 勘察's observation |
    | 8 | 🔵 | New | §2 验收对照 「`timeoutMs` 缺省值与 `SSH_TIMEOUT_MS = 60_000` 相等」 — unchanged line `default 60000` already in `tool-ssh.md` |
    VERDICT: pass
    计数：🔴 0 · 🟡 4 · 🔵 4 · 未标 0


### 轮次 2（评审子代理）

**结算**：已签发（pass）· 2026-11-21

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | 设计 §6.3「`thincoder-core/agent-tools/ssh-session.mjs` 的 `statusLine`」 vs `ssh-session.mjs` 的 `listSsh` 自建行「`${e.user ? \` user ${e.user}\` : ""}`」 与 `ssh-transport.mjs` 的 `statusLine` |
    | 2 | 🟡 | New | §2 验收对照「与「不得再发下一次同一观测」」未覆盖需求 §5「远端命令自带硬边界保证一定返回」；设计 §6.5「路由表里「一次性命令 → `bash ssh host <command>`」一行同轮收窄」无验收行 |
    | 3 | 🟡 | New | §2 验收对照「契约面机器读数」两条均读 `tool-ssh.md` 本体；设计 §6.5「改这一份即三端生效」的装配面未判 |
    | 4 | 🔵 | New | §1「阈值并用两条 —— 预计超过 30 秒，或对同一观测连续两次读数无变化（我提的默认，用户在 19:04 给开工语前未反对）」 |
    | 5 | 🔵 | New | 设计 §6.3「同一主机的 `ready` 行即复用对象，`list` 里没有该主机才 `connect`」 vs `listSsh` 的「e.state === "connecting" \|\| e.state === "ready"」 |
    | 6 | 🔵 | New | 需求 §7「SSH 凭据与传输」 vs 需求 §5 的四条用法规则 |
    VERDICT: pass
    计数：🔴 0 · 🟡 3 · 🔵 3 · 未标 0

## §4 用户批准（主 agent）

## 用户批准

本批批准由批级授权承载。§1「自动推进」行逐字：`已授权 · 范围：本批全部步骤——设计评审 → 评审修正轮 → 用户批准（本授权即批准依据）→ 实施 → 复核 → 收口 · 用户原话：「自动跑完」 · 时间：2026-11-21 21:17`。

据该授权，设计档在第二轮评审 `VERDICT: pass` 后获批准；实施按其令牌落地。批准对象 = `docs/core/requirements/TOOLS.md` §5 ∥ §7 与 `docs/core/design/TOOLS.md` §6.1–§6.5 在本批收口时的盘上内容。

一处仍待用户裁定：30 秒 ∥ 连续两次无变化两个阈值是我提的默认值，不是用户原话；已按默认实施并在 §6 记为未结项，用户改口径时按新口径重开一轮。

## §5 实施记录（eng-coder）
**状态行**：实施完成


**实施席** = eng-coder · 轮次 = 实施轮 1 · 设计令牌来自设计评审 round 2（`VERDICT: pass`）。

## 交付摘要

改动面 = 两档（与 §2「受影响文件（机读清单）」一致，无清单外改动）：

- `thincoder-core/prompts/knowledge/tool-ssh.md`（改）：路由表「一次性命令」一条按认证面收窄；新增 `**Long waits:**`（两条触发与「不得再发下一次同一观测」、按认证面分工的两形态、密码主机禁 `bash ssh`、首次接触取会话形态）与 `**Session reuse:**`（复用四则、池满按拒文清单回收、长等待不豁免轮次收尾、子代理上抛）；开头那句「密码主机出凭据窗」补成「或静默复用保存件」。
- `docs/batches/2026-11-21-ssh-session-reuse-and-long-wait.test.mjs`（新建）：本批单测，两条结构契约 + 两个判红端；收口前删除，读数留在本节。

未动：`ssh` 工具 schema 与 action 枚举、`SSH_SESSION_MAX` / `SSH_IDLE_MS`、`thincoder-core/tool-docs/ssh.md`、`thincoder-core/prompts/persona-engineering.md`、`thincoder-core/prompts/knowledge/tool-bash.md`。新增散文全英文，协议字面原样（`ssh#N`、`timeoutMs`、`async`、`connect`、`close`、`list`、`send`）。

## 交付对照表（需求 §5 逐条）

| # | 需求条目 | 状态 | 落点 |
|---|---|---|---|
| 1 | 长等待不轮询：两条触发 + 不得再发下一次同一观测 | ✅ 已落 | `tool-ssh.md` 的 `**Long waits:**` 首条（「Two triggers: …」/「Either one means change shape — never send the next identical read」） |
| 2 | 形态按认证面分工：密钥 / agent → 宿主后台；密码 → 会话一次长等待；密码主机禁 `bash` 直连 ssh | ✅ 已落 | 同块后四条；判据两半互斥（形括号内「showed no credential window and reused no saved credential」对「showed the credential window, or one that reused a saved credential」） |
| 3 | 会话复用与回收：复用四则 + 池满按拒文回收、不重试 | ✅ 已落 | `**Session reuse:**` 前五条 |
| 4 | 轮次收尾：长等待不是例外 | ✅ 已落（只写关系） | 同块「When a long wait outlives the round … A long wait is no exception to that close.」；本体仍在 `persona-engineering.md`「End every round with user-facing text or an explicit wait state.」 |
| 5 | 子代理上抛 | ✅ 已落 | 同块末条 |
| 6 | 唯一运行期提示词副本、不改工具签名、路由一行同轮收窄 | ✅ 已落 | 全仓只有 `thincoder-core/prompts/knowledge/tool-ssh.md` 一份主题；路由首条改为「on a key / ssh-agent host … a password host takes the session's long wait instead」；schema 零改（单测逐项比对 action 枚举） |

## 审计与评审轮次

| 轮次 | 形式 | 结论 | 处置 |
|---|---|---|---|
| 1 | 内部 explore 分歧审计（只读，对设计 §1.3/§1.4/§6 与需求 §5、METHODOLOGY §8） | `VERDICT: clean`：A–I 九项全一致，交付面 0 缺陷 | 无需改；带出 3 条非本交付遗留 |
| 2 | advisor 代码评审 第 1 轮 | `VERDICT: changes-required`：🔴 0 · 🟡 4（其中 1 条 must-fix）· 🔵 4 | 修 #1 / #7 / #8；#2–#6 属他席或记录面，上报父侧 |
| 3 | 自修轮 1（按 must-fix） | 两档改毕，判据与测试同时收紧 | 认证面括注补齐、常量取口改转口、变异作用域绑定已定位行 |
| 4 | advisor 代码评审 第 2 轮（只核 fix claims） | `VERDICT: pass`：in-scope 三条 Fixed、无新 🔴；#2–#6 保持 Accepted（父侧） | 收敛 |

终端状态 = `clean`（1 轮审计 + 2 轮代码评审 + 1 轮自修）。

评审 8 条的处置：

| # | 严重度 | 处置 | 落在哪 |
|---|---|---|---|
| 1 | 🟡 must-fix | 修：密钥 / agent 形态的括注补「and reused no saved credential」，开头句补「or reuse a saved credential silently」，两形态命中面互斥 | `tool-ssh.md` 开头句与 `**Long waits:**` 的第二条 |
| 2 | 🟡 | 不改（他席）：需求 §7 与 §1 第 6 条的声称不一致 | 上报父侧 |
| 3 | 🟡 | 不改（判据归 §2）：契约①维持「主题清单 = schema 枚举」，与设计 §1.3 整串复列禁令的张力上报 | 上报父侧 |
| 4 | 🟡 | 本条即本节「验证读数」补齐 | 见下 |
| 5 | 🔵 | 不改：路由标题属既有结构，设计 §6.5 只要求同行收窄 | 上报父侧 |
| 6 | 🔵 | 不改：加「某句话仍在场」的断言违反 METHODOLOGY §8；覆盖率由读者判据承担 | 上报父侧 |
| 7 | 🔵 | 修：`SSH_TIMEOUT_MS` 改经 `ssh-session.mjs` 转口取 | 单测 import 行 |
| 8 | 🔵 | 修：判红端改走 `replaceOnLine`，按前缀定位后只改该行 | 单测 `replaceOnLine` |

## 验证读数（实施轮，2026-11-21）

- `node --test docs/batches/2026-11-21-ssh-session-reuse-and-long-wait.test.mjs` → `tests 4 / pass 4 / fail 0`（收口前删档，读数即此）。
- 判红端在同一份检查内跑过：删掉 action 清单一项、把 `timeoutMs` 缺省值改成 `30000`，同一检查各自判红（不是另写一份检查）。
- 装配面：`expandKnowledgeTopics(loadToolDoc("ssh"))` 含 `**Long waits:**` 与 `**Session reuse:**`、无未解析锚、收窄后的路由句在展开面内。
- 既有集成用例 `node --test test/integration/tool-description-tiers.test.mjs` → `tests 3 / pass 3 / fail 0`（三档描述装配、写门参数面、CJK 保留面与 enum 复列口径未被本批破坏）。
- `countContentLines`：`tool-ssh.md` 74、本批单测 64 —— 均在 500 设计时线与 800 收口线之下。

## 设计漂移与落地核对

**落地核对：无**（本批落地没有让设计档任一陈述不成立；`docs/core/design/TOOLS.md` §6.5 的路由收窄、§6.2 的两形态、§6.4 的关系句都已按设计落地）。

以下两处既有设计漂移不是本批落地造成的，§1 第二轮已派设计修正轮，实施席不改设计档：

- `docs/core/design/TOOLS.md` §6.3「复用判据的来源」写「`thincoder-core/agent-tools/ssh-session.mjs` 的 `statusLine`」——`statusLine` 定义在 `thincoder-core/agent-tools/ssh-transport.mjs`（`ssh-session.mjs` 只是导入），且 `listSsh` 自建一行、多一段 `user <u>`：`[ssh (ssh#1) host user root — ready · idle 3s]`。
- 同节写「同一主机的 `ready` 行即复用对象」——`listSsh` 的过滤是 `e.state === "connecting" || e.state === "ready"`，`list` 会出 `connecting` 行；主题侧按需求 §5 写「reuse the live session」，没有替设计补这一中间态。

## 父侧事项

- `[上抛·待裁]` 需求 §7 与 §1 第 6 条声称不一致：§1 记「已在 §7 补入长等待形态选择与会话复用回收两项」，而 `docs/core/requirements/TOOLS.md` §7 现文仍只有「验证注册/角色矩阵、…、SSH 凭据与传输、输出全文可达。」。需求面归主 agent。
- `[上抛·待裁]` 设计 §1.3「整串复列 enum 即第二副本」与 §2 契约①「主题 action 清单 = schema 枚举」并存：择一——记例外，或把断言改指工具定义的 `action.enum` 与 `timeoutMs.description`。
- `[上抛·知会]` §2 验收对照仍缺两行（§1 第二轮 #2 已派「收口前 §2 补行」）：需求 §5「远端命令自带硬边界保证一定返回」与设计 §6.5「路由一行同轮收窄」各一行。实施面两处都已落地，缺的是验收行。
- `[上抛·知会]` `git status` 里 `docs/core/design/TOOLS.md` 与 `docs/core/requirements/TOOLS.md` 的改动不是本席所改；本席只动 `thincoder-core/prompts/knowledge/tool-ssh.md` 与本批单测档。

## §6 验证与收口（父代理）

## 6.1 交付验证（主 agent 自读、自跑）

- 装配面读数：`expandKnowledgeTopics(loadToolDoc("ssh"), { tiny:false })` 展开后 **0 个未解析锚**；六条探针（`**Long waits:**` ∥ `**Session reuse:**` ∥ `past 30 seconds` ∥ ``Never run `bash ssh` against a password host`` ∥ `a password host takes the session's long wait instead` ∥ `hand the long wait up to the parent`）全为 true；`tiny:true` 渲染 168 字符、只留首行用途句。
- 判红端：同一组探针对 HEAD 版 `thincoder-core/prompts/knowledge/tool-ssh.md`（`git show HEAD:…`，8,413 字符）**六条全部 ABSENT** ⇒ 检查在改前会红。
- 相关集成三档 8 例：**8 pass ∥ 0 fail**，含 CLI 22-1…22-5（SSH 设备可读性与 SCP/SFTP 传输五条全绿）、CLI 50-4 ∥ 50-5 ∥ 50-7（描述分档与书写口径）。
- 提示词正文：路由表一行收窄为「a password host takes the session's long wait instead」；新增 `**Long waits:**` 与 `**Session reuse:**` 两块；散文全英文，协议字面保留原文。
- 需求 §7 验收：补入「长等待形态选择验三条」与「会话复用回收验三条」。

## 6.2 单位与规模

- 批次单测：`docs/batches/2026-11-21-ssh-session-reuse-and-long-wait.test.mjs` 存在时通过，收口前已删除，盘上无残留。
- RTM 增量：无（设计 §2 判定本改为提示词正文，不给任何用例断言加码）。
- 集成套件规模：`test/integration` 74 档（同一读数口径下与上一批相同，本批未新增档）。

## 6.3 落地核对（D17）

- 设计 §6.1–§6.5 与需求 §5 ∥ §7 的句子，与盘上 `tool-ssh.md` 与代码现状一一对得上；无被落地反证的句子。
- 一处精度差异经裁定不成缺陷：提示词 `Output:` 把 `list` 并入状态行族，代码 `listSsh` 的行确为同形方括号状态行、只多一段 `user <u>`；设计 §6.3 的两形描述是补充。裁定理由见 §1。

## 6.4 未结与债务（报用户，不自行记账）

1. **两个阈值待你裁定**：30 秒 ∥ 同一观测连续两次无变化是我提的默认，非用户原话。改口径按新口径重开一轮。
2. **RTM 的 CLI 22 状态列与实况不符**：`test/RTM.md` 的 `CLI 22` 行写 `有 ∥ 缺 ∥ 缺`，而 22-1…22-5 五条实现在 `test/integration/ssh-device-readability.test.mjs` 与 `ssh-file-transfer.test.mjs` 且本轮 8/8 全绿。属 RTM 登记面失真，建议归批修正。
3. `read` 路径的 `timeoutMs` 是否同样无上界夹取：**unverified**（本轮只验了 `send`）。

## 6.5 简化与偏离

无。提示词与机制文档按批准设计落地，未删改任何既有参数行。
