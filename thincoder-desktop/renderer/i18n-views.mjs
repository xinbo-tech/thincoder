/**
 * i18n-views.mjs — 视图面词族第二档（「对齐第三批 · 小修族」新增词键 —— 在册拆分类：`renderer/i18n.mjs`
 * 词表面按视图面拆出本档，硬限消解 = 两档均 ≪500；机制 / 判据单源 = `docs/desktop/design/UI.md` §1
 * 「本批注（对齐第三批 · 小修族）」；**合并点 = `renderer/i18n.mjs` `HOST_DICT` 两语展开**——单一装配点仍
 * = `initDict`（本档零装配逻辑，纯词表）。
 *
 * 值源（逐键）：zh = CLI 逐字 ∕ en = VSC 逐字（`thincoder-vscode/locales/{en,zh}.json` —— **键名两形**：
 *  `welcome.*` / `tool.interrupted` / `error.retry` 一族 = 同名键〔同一控件同词〕；设置面十键 = **端侧键名**
 * （`settings.agent.*`）而**值**逐字同 VSC 对应键）；核 / VSC 两源皆无此键者 = 本端拟定（本地键位 / 本端提示面），
 *  键名与两语句面登记处即本档。
 * 分组（按消费视图面）：① 对话流（`views/chat-tool.mjs` · `views/chat.mjs` · `views/chat-guide.mjs`）；
 * ② 输入区（`mount-composer.mjs` · `attach.mjs`）；③ 审批面（`views/approval.mjs`）；④ 设置面
 * （`views/settings-sections.mjs` —— 具名控件十键）；⑤ 会话控制面（`renderer/mount-sessions.mjs` —— 会话模型轮 R13
 * 五键：选择器可及名 ∕ 空态 ∕ 改名 · 删除两控件 ∕ 删除确认句 —— **值逐字同 VSC 同名键**；R9 增二键
 * 〔`session.openFailed` ∕ `session.loadFailed` —— 失败面可见性 #486 toast 词面，本端拟定〕；#556 增一键
 * 〔`session.renameFailed` —— 改名失败径同 toast 面〕；#578③ 增一键
 * 〔`session.deleteFailed` —— 删除失败径同 toast 面〕）；
 * ⑥ **核卡族（「桌面处理流 · VSC 对齐」批 R1）**：核包 `cards/{permission,question,panel}.mjs` 内取词键
 * —— 消费面 = 核卡（经注册面投影入核 i18n），**值逐字同 VSC locales**（`thincoder-vscode/locales/*` 同名键）；
 * ⑦ **工具与服务段（R2 · 桌面功能对位批）**：`views/settings-sections-tools.mjs` 取词（段名 / 索引族名 /
 * 态词三 / 钮标二）—— 值逐字同 VSC locales（段名键 = 端侧键名 `settings.section.tools`，值取 VSC
 * `settings.toolsSection`；余键 = VSC 同名键逐字）；**P1 增两键（#697 · KD-69）** = `settings.indexDbSizeLabel`（本端
 * 拟定 —— 行面名 ∕ 值分列，组成式与 VSC `settings.indexDbSize` 整行模板不同）∥ `settings.indexOriginCounts`（值逐字同
 * VSC 同名键）；
 * ⑧ **核件搜索面（R6 · 桌面功能对位批）**：核 `search.mjs` 取词五键（占位 ∕ 上一跳 ∕ 下一跳 ∕ 关闭 ∕ 无匹配）
 * —— 键名与两语值皆 VSC `locales/{en,zh}.json` 的 `search.placeholder` ∕ `search.prev` ∕ `search.next` ∕ `search.close` ∕ `search.noMatch` 五键逐字。
 * ⑨ **状态文本段 index 两形（R4 · 桌面功能对位批）**：`renderer/views/statusline-segments.mjs` 取词（index kind 两相位
 * —— 表外四 kind 与压缩四态 = 核字典经 `t()` 投影直取，零新键）；键名与两语值皆 VSC `locales/{en,zh}.json` 的 `status.indexScan` ∕ `status.indexProgress` 两键逐字。
 * ⑩ **目标徽标可及名（R5 · 桌面功能对位批）**：`renderer/views/statusline.mjs` 取词（状态行**非段位元素** 🎯 ——
 * 字形直出零键；本键 = `aria-label`）；en 逐字 = VSC `renderStatusBar` aria-label 字面〔VSC 未本地化〕· zh 本端拟定；
 * 目标卡体内文词 = 核卡直取（`panel.goalDesc` / `goal.objective` 已住建档 ⑥ · `goal.criteria` = 核字典投影直取，零新键）。
 * ⑪ **设置补充族（R7 · 桌面功能对位批）**：env 段（proxy ∕ shell —— `views/settings-sections-env.mjs`）· tools 段两键行
 * （embedding ∕ websearch —— `views/settings-sections-tools.mjs`）· MCP 展开面（`views/settings-sections.mjs`）·
 * models 段（consult ∕ advisor —— `views/settings-sections-models.mjs`）· 段名两键（`views/settings.mjs` `SECTIONS`）·
 * agent 段 auto-think 具名第十一键（`views/settings-agent.mjs`）—— 值逐字同 VSC `locales/{en,zh}.json` 同名键
 * （键名同形者即同名；`settings.proxyTest*` 三键 = VSC webview 内字面收归键面（en 逐字）· zh 本端拟定；
 * `settings.section.*` / `settings.consultProvider` / `settings.pickProvider` / `settings.deleteKey` /
 * `settings.effortLabel` / `settings.noneMark` / `settings.agent.autoThink` = 本端拟定（值面登记处 = 本组）；**KD-77 ②（2026-10-07 · 台账 #1054）** 增 `settings.consultAddTitle`（会诊添加弹窗标题 —— 值逐字同 VSC 同批落地 `locales` 同名键））。
 * ⑫ **B10 W3 设置余面族**（MCP 编辑 ∕ 重连 · 子代理模型槽 · guard 开关 —— S8–S11 ∕ S14）：
 * MCP 表单结构化九键 + 两钮（值逐字同 VSC `settings.mcp.*` 同名键）· 重连两词（本端拟定）·
 * `settings.submodelGlobal`（VSC 逐字）· `settings.advisorGuard`（VSC 逐字）· `settings.reason.slotAuthority`（本端拟定）。
 * 两语键集须相等（增键两语同增、禁单语落键）。
 * ⑬ **斜径命令面（斜径命令面批 · 2026-10-01 · 台账 #761；2026-10-04 解锁批随正）**：核件 `composer/panel.mjs` 斜径拦截段取词
 * （两键——`/model` 恒受理随钮面门退场，反馈键集 −1）——值面单源 = `docs/desktop/design/UI.md` §1「本批注（slash 命令面 · 2026-10-01）」项 5
 * （en `slash.unknown` = CLI 前段逐字 + 携 `/help` 指引 ∥ 一键本端拟定）；`/plan` ENG 态拒复用在册键 `toolbar.planDisabled`（零新键）。
 * **`/help` 增量（同批 2026-10-01②）六键**（`slash.help.label` ∥ `slash.desc.{model,auto,plan,eng,help}`）——
 * 消费面 = 端装配面 `printHelp` 口经核 `formatHelp` 取词（非面板拦截段）；en 值 = CLI 同名命令 `desc` 逐字（机检）。
 * 零落盘 · 零 `node:` / 零裸包（渲染面静态闭包判据）。
 * ⑭ **凭据弹窗族（SSH 会话批 · 2026-10-14 · 台账 #1436）**：`renderer/secret-prompt.mjs` 取词三键
 * （`secret.label` 对话可及名 ∥ `secret.submit` ∥ `secret.cancel`）——值逐字同 VSC `locales/{en,zh}.json` 同名键
 * （同批三端词面对齐）；载荷 `keys.title` / `keys.prompt`（核字典键）与字段标签 `ssh.field.<name>` 不在本档
 * （核域键经 `config:read` 投影，缺键兜底 = 键名自身 ∥ 字段原名）。
 */
export const VIEWS_DICT = Object.freeze({
  en: {
    // ── ① 对话流（项 5 中止清扫 / 项 9 错误横幅重试 / 项 15 欢迎条三行）──
    "tool.interrupted": "interrupted",
    "error.retry": "Retry",
    // 错误横幅换模型钮（2026-11-30 用户要求）：开 `/model` 同一菜单，选定后重发末条用户消息。
    "error.switchModel": "Switch model",
    "welcome.heading": "Welcome to ThinCoder",
    "welcome.text": "Choose a provider and enter its API key to get started.",
    "welcome.textConfigured": "Ask about this workspace — the agent can read files, run commands, and edit code.",
    // 缺面族批补（#632 · 2026-09-29 登记兑现）：`@` 段补全 —— plain-text 形 = VSC `welcome.shortcutsHtml` 去标记同序。
    "welcome.shortcuts": "Type @ for file references · Enter to send · Shift+Enter for newline",
    // 排队期「待发送块」（收正轮 B12 新口径 · 参照 CLI `TUI.md` §7.5 逐字对位 —— 提示行 ⏳ + 不打断当前执行）
    "chat.pending.single": "⏳ Queued · Won't interrupt the current run — sent automatically",
    "chat.pending.multi": "⏳ Queued · ${count} messages (won't interrupt the current run, sent together)",
    "chat.pending.more": "… [${lines} lines — shown in full once sent]",
    // Google 搜索接地读数行（`ev:grounding` ⇒ `views/chat-tree.mjs` `groundingNode`）：本表只载词——尾词三键 = 单 ∕ 复数搜索 +
    // 「已接地」形；行面 `[web] <N> … · <来源>` 的标签与分隔符 = 格式字面（逐字同 CLI `onGrounding`）。
    "chat.grounding.search": "search",
    "chat.grounding.searches": "searches",
    "chat.grounding.grounded": "grounded",
    // ── ② 输入区（P26 发送失败 / P22 非栅格粘贴拒——`:${type}` 值逐字同 VSC）──
    "composer.send.failed": "Send failed (${reason}) — the text was kept",
    // 切模型 ∥ 档位写失败（#1121 修③）：词面按**来源**分家（`data-notice="prefs-failed"`）；「发送失败」词不可套用
    // （写面非发送——一词两义即失实）；`${reason}` = 回执码。消费面 = `renderer/composer-sync.mjs` `failedNotice`。
    "composer.prefs.failed": "Model switch did not take effect (${reason})",
    // 引导形（#673）：`provider-invalid` 词 —— 值逐字同 VSC `locales/en.json` `error.provider`（基准归一——两端可见面同词）。
    "composer.send.noProvider": "No provider configured — click ⚙ to set API keys",
    // 真因分类词（#840 · 2026-10-03）：`provider-invalid` ∧ `providerKind === "defaultModel"`（缺 ∥ 无效 defaultModel）
    // —— 状态陈述（指向真实可修的下一步）；本端拟定（消费面 = `renderer/composer-sync.mjs` `failedNotice`）。
    "composer.send.noDefaultModel": "Default model missing or invalid",
    // fallback 明示行（轻通道轮八 · 2026-10-03）：澄清半句 —— 与 VSC `banner.defaultModelFallback` 同构（banner 版带 ⚠ 前缀）；
    // 原「逐字复用 #840 键」收正（失败词 ∥ 态词分家）。消费面 = `renderer/composer-sync.mjs` `providerNotice`。
    "composer.send.noDefaultModelFallback": "Default model missing or invalid — using an available channel",
    // 缺档变体（2026-10-09 清除批）：载荷 `model` 缺 ⇒ 未设置变体（澄清半句换形 —— 「渠道可用、模型未定」；同键两字面）。
    "composer.send.noDefaultModelFallbackUnset": "Default model missing — channel available, model not chosen",
    "paste.unsupportedFormat": "Only png / jpg / gif / webp images are supported (got ${type})",
    // attach 文件支持批（2026-10-05 · 台账 #948）：六拒面 toast 词——值逐字同 VSC `locales/en.json` 同名键。
    "composer.attach.tooLarge": "File too large (max 256 KB): ${name}",
    "composer.attach.tooMany": "Too many text attachments (max 4): ${name}",
    "composer.attach.totalLimit": "Attachment total exceeds 512 KB for this turn: ${name}",
    "composer.attach.binary": "Not a text file (binary content): ${name}",
    "composer.attach.unsupported": "Unsupported file type: ${name}",
    "composer.attach.readFailed": "Could not read file: ${name}",
    // ── ③ 审批面（相抵① 超阈降级 = 摘要 + 计数，零外部查看器）──
    "approval.diff.large": "Large diff — ${n} lines (preview omitted)",
    // ── ④ 设置面 · agent 具名控件十键（P15——标签值同 VSC `settings.*` 同名键）──
    "settings.agent.maxTurns": "Max Turns",
    "settings.agent.subagentTurns": "Subagent Turns",
    "settings.agent.poolLimits.engCoder": "Eng-coder Pool",
    "settings.agent.poolLimits.other": "Other Roles Pool",
    "settings.agent.poolLimits.advisor": "Advisor Review Pool",
    "settings.agent.compactThreshold": "Compact Threshold (empty or 0 = auto — derived from the window and the output reserve; whole numbers)",
    // 档位上下文上限三键（CONTEXT-COMPACTION.md §2.1）：单位 K，缺省 512 / 1024 / 1024。空控制 = 不回写。
    "settings.agent.contextCaps.tiny": "Context cap — tiny (K)",
    "settings.agent.contextCaps.normal": "Context cap — normal (K)",
    "settings.agent.contextCaps.engineering": "Context cap — engineering (K)",
    "settings.agent.keepToolTurns": "Tool turns kept (0 = keep all — whole numbers)",
    "settings.agent.verifyGuard": "Verify Guard (push to verify before finishing)",
    "settings.agent.consultTurns": "Turn limit",
    "settings.agent.consultTimeoutMs": "Timeout (minutes)",
    "settings.agent.advisorEffort": "Review effort",
    // ── ⑤ 会话控制面（会话模型轮 R13 —— 键名与两语值皆 VSC 逐字：`en.json` 的 `session.title` 等同名键）──
    "session.title": "Session",
    "session.empty": "No sessions",
    "session.rename": "Rename",
    "session.delete": "Delete",
    "session.deleteConfirm": "Delete session \"${title}\"? This cannot be undone.",
    // #637（受占切换警告半幅——非失败面：核受占 = 切换成立 + 次存 fork；值沿 U-E 核定 ∕ CLI `handleSessionCommand` 语义）
    "session.occupied": "This session is in use by another live process — continuing will create a new copy on the next save.",
    // R9 · #486 失败面可见性（四键 —— 本端拟定；消费面 = `renderer/session-wire.mjs` toast；`renameFailed` = #556 增；`deleteFailed` = #578③ 增）
    "session.openFailed": "Could not open the session (${reason})",
    "session.loadFailed": "Could not load the session content",
    "session.renameFailed": "Could not rename the session (${reason})",
    "session.deleteFailed": "Could not delete the session (${reason})",
    // ── ⑥ 核卡族（R1 直消费 —— 核包取词；值逐字同 VSC `locales/en.json` 同名键）──
    "perm.wantsTo": "ThinCoder wants to run",
    "perm.approve": "Approve",
    "perm.approveAll": "Approve All",
    "perm.deny": "Deny",
    "perm.viewInEditor": "View in editor",
    "perm.batch.wantsTo": "ThinCoder wants to run ${count} tools: ${names}",
    "perm.batch.oneByOne": "One by One",
    "question.label": "Question",
    "question.mark": "❯",
    "question.submit": "Send",
    "question.customPlaceholder": "Or type your own answer…",
    "question.placeholder": "Type your answer…",
    "panel.taskDesc": "Agent tracks multi-step work here — created and updated automatically",
    "panel.goalDesc": "Long-running objective — runs until complete or cancelled",
    "goal.objective": "Objective",
    // ── ⑦ 工具与服务段（R2 · 桌面功能对位批 —— 段名值 = VSC `settings.toolsSection`；余键逐字同 VSC 同名键）──
    "settings.section.tools": "Tools & Services",
    "settings.indexSection": "Semantic Index",
    "settings.indexBuild": "Build Index",
    "settings.indexRebuild": "Rebuild Index",
    "settings.indexBuilding": "Building…",
    "settings.indexBuilt": "✓ Index built: ${files} files, ${chunks} chunks",
    "settings.indexNotBuilt": "Index not built. Vector search is inactive.",
    // B10 W2 · S12：embedding key 缺态词（值逐字同 VSC `locales/en.json` 的 `settings.mcp.testing`）
    "settings.indexNoKey": "No embedding API key configured.",
    // ── P1 两读两键（#697 · KD-69 —— 消费面 = `views/settings-sections-tools.mjs`）：`indexDbSizeLabel` = 本端
    //    拟定（·名键，同族先例 `settings.*Label`；值面 ≠ VSC 同名键 `settings.indexDbSize` 整行模板）；
    //    `indexOriginCounts` = 计数片段（两语值逐字同 VSC `locales` 同名键——VSC 行首 origin 前缀在其渲染面拼装）──
    "settings.indexDbSizeLabel": "Database size",
    "settings.indexOriginCounts": "code ${code} · doc ${doc}",
    // ── ⑧ 核件搜索面（R6 —— 核 `search.mjs` 取词键；键名与两语值皆 VSC 逐字：`thincoder-vscode/locales/en.json`）──
    "search.placeholder": "Search messages…",
    "search.prev": "Previous match",
    "search.next": "Next match",
    "search.close": "Close search",
    "search.noMatch": "No matches",
    // ── ⑨ 状态文本段 index 两形（R4 · 桌面功能对位批 —— 键名与值皆 VSC `locales/en.json` 逐字）──
    "status.indexScan": "Indexing: scanning ${n} files…",
    "status.indexProgress": "Indexing: ${done}/${total}…",
    // ── ⑩ 目标徽标可及名（R5 · 桌面功能对位批 —— en 逐字 = VSC `renderStatusBar` aria-label 字面；zh 本端拟定）──
    "status.goal": "Goal panel",
    // ── ⑪ 设置补充族（R7 · 桌面功能对位批 —— 键名同形者值逐字同 VSC `locales/en.json` 同名键）──
    "settings.section.env": "Environment",
    "settings.section.models": "Consultation & Advisor",
    "settings.proxySection": "Proxy",
    "settings.proxyUri": "Proxy URI (http://host:port)",
    "settings.proxyWeb": "Web tools (websearch/fetch)",
    "settings.proxyTest": "Test Connection",
    "settings.proxyTestRunning": "Testing…",
    "settings.proxyTestOk": "✓ OK (HTTP ${status})",
    "settings.proxyTestFailStatus": "✗ HTTP ${status}",
    "settings.proxyTestFail": "✗ ${reason}",
    "settings.noneMark": "—",
    "settings.shellSection": "Shell (bash tool)",
    "settings.shellSelect": "Shell",
    "settings.shellCustom": "Custom path…",
    "settings.shellPath": "Custom path",
    "settings.embeddingLabel": "SiliconFlow Embedding",
    "settings.websearchLabel": "Tavily API Key",
    "settings.embedKeyPlaceholder": "sk-...",
    "settings.websearchKeyPlaceholder": "tvly-...",
    "settings.addKey": "Add API Key",
    "settings.changeKey": "Change",
    "settings.save": "Save",
    "settings.cancel": "Cancel",
    "settings.keySet": "****",
    "settings.keyDelete": "✕",
    "settings.deleteKey": "Delete API Key",
    "settings.mcp.tools": "Tools",
    "settings.mcp.test": "Test",
    "settings.mcp.loading": "loading…",
    "settings.mcp.testing": "testing…",
    "settings.mcp.testOk": "✓ OK — ${count} tools, ${latency}ms",
    "settings.mcp.noTools": "no tools exposed",
    "settings.mcp.params": "params: ${names}",
    "settings.consultSection": "Consultation models (multi-model consult)",
    "settings.consultAdd": "+ Add consult model",
    "settings.consultAddTitle": "Add Consult Model",
    "settings.consultRemove": "Remove",
    "settings.consultActive": "Consultation active — ${n} model(s) will analyze in parallel when stuck",
    "settings.consultInactive": "Consultation is OFF — add models below to enable multi-model consults",
    "settings.consultProvider": "Consultation provider",
    "settings.advisorSection": "Advisor",
    "settings.advisorProvider": "Provider (empty = main model)",
    "settings.pickProvider": "Select provider…",
    "settings.pickModel": "pick a model…",
    "settings.inherit": "Inherit",
    "settings.effortLabel": "Effort",
    "settings.agent.autoThink": "Auto-think (classify task difficulty per turn)",
    // #1420 #1465 注入开关（PROMPT-SYSTEM.md §6.24 §6.27——值逐字同 VSC `locales/en.json` 同名键）
    "settings.injectProjectRules": "Project instruction injection (AGENTS.md / project_rules.md)",
    "settings.injectDocs": "Document injection (automatic relevant-doc recall)",
    "settings.injectMemories": "Memory injection (recall from previous sessions)",
    // 规划步（CONFIG.md §5.7）：键名与值逐字同 VSC `locales/en.json` 同名键。
    "settings.planningNextMoves": "Planning step (a planning reminder every N turns)",
    "settings.planningNextMovesHelp": "When off, the agent gets no periodic planning reminder. When on, it is nudged back on task every N turns.",
    "settings.planningIntervalTurns": "Planning reminder every N turns",
    "settings.planningIntervalTurnsHelp": "Turns between planning reminders. Positive integer, default 4 — 0, fractions and text are rejected and the value on disk stays unchanged.",
    // ── ⑫ B10 W3 设置余面族（MCP 编辑 ∕ 重连 · 子代理模型槽 · guard 开关 —— S8–S11 ∕ S14）──
    // MCP 表单结构化九键 + 两钮 = VSC `settings.mcp.*` 同名键逐字；重连两词 ∕ slotAuthority 拒写词 = 本端拟定。
    "settings.mcp.edit": "Edit",
    "settings.mcp.reconnect": "Reconnect",
    "settings.mcp.type": "Type",
    "settings.mcp.command": "Command",
    "settings.mcp.args": "Args (space-separated)",
    "settings.mcp.env": "Env",
    "settings.mcp.url": "URL",
    "settings.mcp.wsUrl": "WebSocket URL",
    "settings.mcp.token": "Auth token (Bearer)",
    "settings.mcp.headers": "Headers",
    "settings.mcp.kvAdd": "+ Add row",
    "settings.mcp.kvRemove": "Remove row",
    "settings.mcp.kvKey": "KEY",
    "settings.mcp.kvValue": "value",
    "settings.mcp.reconnecting": "reconnecting…",
    "settings.mcp.reconnectOk": "✓ Reconnected — ${count} tools",
    "settings.submodelGlobal": "Global default",
    "settings.advisorGuard": "Require advisor review",
    "settings.reason.slotAuthority": "Session-level option — change it from the input panel",
     // ── ⑬ 斜径命令面（斜径命令面批 · 2026-10-01 · 台账 #761 —— 消费面 = 核件 `composer/panel.mjs` 斜径拦截段
     //    ∥ `/help` 六键 = 端装配面 `printHelp` 口经核 `formatHelp` 取词；值面单源 = `docs/desktop/design/UI.md` §1 本批注项 5）──
     "slash.unknown": "Unknown command: ${name} (/help for available commands)",
     "slash.args": "This command does not take arguments here",
     "slash.help.label": "❯ Help",
     "slash.desc.model": "select model & manage providers",
     "slash.desc.auto": "toggle auto-approve",
     "slash.desc.plan": "toggle plan mode (design first, then implement)",
     "slash.desc.eng": "toggle engineering ↔ normal work mode",
     "slash.desc.tiny": "toggle tiny ↔ normal work mode",
     "slash.desc.normal": "select normal work mode",
     "slash.desc.help": "this list",
    // ── ⑭ 凭据弹窗族（SSH 会话批 · 2026-10-14 —— 值逐字同 VSC `locales/en.json` 同名键）──
    "secret.label": "Credential input",
    "secret.submit": "Submit",
    "secret.cancel": "Cancel",
  },
  zh: {
    // ── ① 对话流 ──
    "tool.interrupted": "已中断",
    "error.retry": "重试",
    // 错误横幅换模型钮（2026-11-30 用户要求）：开 `/model` 同一菜单，选定后重发末条用户消息。
    "error.switchModel": "换模型",
    "welcome.heading": "欢迎使用 ThinCoder",
    "welcome.text": "选择一个 provider 并填入 API key，即可开始使用。",
    "welcome.textConfigured": "就此工作区提问——agent 可以读取文件、运行命令、修改代码。",
    "welcome.shortcuts": "输入 @ 引用文件 · Enter 发送 · Shift+Enter 换行",
    // 排队期「待发送块」（逐字 = CLI `buildConvLines`）
    "chat.pending.single": "⏳ 待发送 · 不打断当前执行，自动发送",
    "chat.pending.multi": "⏳ 待发送 · ${count} 条消息（不打断当前执行，合并发送）",
    "chat.pending.more": "… [该条共 ${lines} 行——发送后完整显示]",
    // Google 搜索接地读数行（同上一一对应；值同义：`2 searches` ⇒ `2 次搜索`）
    "chat.grounding.search": "次搜索",
    "chat.grounding.searches": "次搜索",
    "chat.grounding.grounded": "已接地",
    // ── ② 输入区 ──
    "composer.send.failed": "发送失败（${reason}）——文本已保留",
    // 切模型 ∥ 档位写失败（#1121 修③）：词面按**来源**分家（`data-notice="prefs-failed"`）；「发送失败」词不可套用
    // （写面非发送——一词两义即失实）；`${reason}` = 回执码。消费面 = `renderer/composer-sync.mjs` `failedNotice`。
    "composer.prefs.failed": "模型切换未生效（${reason}）",
    // 引导形（#673）：`provider-invalid` 词 —— 值逐字同 VSC `locales/zh.json` `error.provider`（基准归一——两端可见面同词）。
    "composer.send.noProvider": "未配置 API Key — 点击 ⚙ 设置",
    // 真因分类词（#840 · 2026-10-03）：`provider-invalid` ∧ `providerKind === "defaultModel"`（缺 ∥ 无效 defaultModel）
    // —— 状态陈述（指向真实可修的下一步）；本端拟定（消费面 = `renderer/composer-sync.mjs` `failedNotice`）。
    "composer.send.noDefaultModel": "默认模型未设置或无效",
    // fallback 明示行（轻通道轮八 · 2026-10-03）：澄清半句 —— 与 VSC `banner.defaultModelFallback` 同构（banner 版带 ⚠ 前缀）；
    // 原「逐字复用 #840 键」收正（失败词 ∥ 态词分家）。消费面 = `renderer/composer-sync.mjs` `providerNotice`。
    "composer.send.noDefaultModelFallback": "默认模型未设置或无效 — 正在使用可用渠道",
    // 缺档变体（2026-10-09 清除批）：载荷 `model` 缺 ⇒ 未设置变体（澄清半句换形 —— 「渠道可用、模型未定」；同键两字面）。
    "composer.send.noDefaultModelFallbackUnset": "默认模型未设置 — 渠道可用、模型未定",
    "paste.unsupportedFormat": "仅支持 png / jpg / gif / webp 图片（收到 ${type}）",
    // attach 文件支持批（2026-10-05 · 台账 #948）：六拒面 toast 词——值逐字同 VSC `locales/zh.json` 同名键。
    "composer.attach.tooLarge": "文件过大（上限 256 KB）：${name}",
    "composer.attach.tooMany": "文本附件过多（每回合最多 4 个）：${name}",
    "composer.attach.totalLimit": "本回合附件合计超过 512 KB：${name}",
    "composer.attach.binary": "非文本文件（二进制内容）：${name}",
    "composer.attach.unsupported": "不支持的文件类型：${name}",
    "composer.attach.readFailed": "无法读取文件：${name}",
    // ── ③ 审批面 ──
    "approval.diff.large": "改动较大——${n} 行（预览省略）",
    // ── ④ 设置面 · agent 具名控件十键 ──
    "settings.agent.maxTurns": "最大轮次",
    "settings.agent.subagentTurns": "子代理轮次",
    "settings.agent.poolLimits.engCoder": "Eng-coder 并发池",
    "settings.agent.poolLimits.other": "其他角色并发池",
    "settings.agent.poolLimits.advisor": "advisor 评审池",
    "settings.agent.compactThreshold": "压缩阈值（留空或 0 = 自动——按当前窗口与输出预留现算；只收整数）",
    // 档位上下文上限三键（CONTEXT-COMPACTION.md §2.1）：单位 K，缺省 512 / 1024 / 1024。空控制 = 不回写。
    "settings.agent.contextCaps.tiny": "上下文上限 · tiny（K）",
    "settings.agent.contextCaps.normal": "上下文上限 · normal（K）",
    "settings.agent.contextCaps.engineering": "上下文上限 · engineering（K）",
    "settings.agent.keepToolTurns": "保留几轮工具记录（0 = 全部保留；只收整数）",
    "settings.agent.verifyGuard": "Verify 守卫（完成前回推 verify）",
    "settings.agent.consultTurns": "轮数上限",
    "settings.agent.consultTimeoutMs": "超时（分钟）",
    "settings.agent.advisorEffort": "审查强度",
    // ── ⑤ 会话控制面（会话模型轮 R13 —— 键名与两语值皆 VSC 逐字：`zh.json` 的 `session.title` 等同名键）──
    "session.title": "会话",
    "session.empty": "暂无会话",
    "session.rename": "重命名",
    "session.delete": "删除",
    "session.deleteConfirm": "确定删除会话 \"${title}\"？此操作不可恢复。",
    // #637（受占切换警告半幅——非失败面：核受占 = 切换成立 + 次存 fork；值沿 U-E 核定 ∕ CLI `handleSessionCommand` 语义）
    "session.occupied": "该会话正被另一活进程使用——继续将在下次保存时创建新副本。",
    // R9 · #486 失败面可见性（四键 —— 本端拟定；消费面 = `renderer/session-wire.mjs` toast；`renameFailed` = #556 增；`deleteFailed` = #578③ 增）
    "session.openFailed": "会话打开失败（${reason}）",
    "session.loadFailed": "会话内容加载失败",
    "session.renameFailed": "会话改名失败（${reason}）",
    "session.deleteFailed": "会话删除失败（${reason}）",
    // ── ⑥ 核卡族（R1 直消费 —— 值逐字同 VSC `locales/zh.json` 同名键）──
    "perm.wantsTo": "ThinCoder 想要执行",
    "perm.approve": "批准",
    "perm.approveAll": "全部批准",
    "perm.deny": "拒绝",
    "perm.viewInEditor": "在编辑器中查看",
    "perm.batch.wantsTo": "ThinCoder 想要执行 ${count} 个工具：${names}",
    "perm.batch.oneByOne": "逐个确认",
    "question.label": "提问",
    "question.mark": "❯",
    "question.submit": "发送",
    "question.customPlaceholder": "或输入你自己的回答…",
    "question.placeholder": "输入你的回答…",
    "panel.taskDesc": "Agent 在此跟踪多步骤任务 — 自动创建和更新",
    "panel.goalDesc": "长期目标 — 持续运行直到完成或取消",
    "goal.objective": "目标",
    // ── ⑦ 工具与服务段（R2 · 桌面功能对位批 —— 逐字同 VSC `locales/zh.json`；段名值 = `settings.toolsSection`）──
    "settings.section.tools": "工具与服务",
    "settings.indexSection": "语义索引",
    "settings.indexBuild": "构建索引",
    "settings.indexRebuild": "重新构建",
    "settings.indexBuilding": "构建中…",
    "settings.indexBuilt": "✓ 索引已构建：${files} 个文件，${chunks} 个块",
    "settings.indexNotBuilt": "索引未构建，向量搜索未启用。",
    // B10 W2 · S12：embedding key 缺态词（值逐字同 VSC `locales/zh.json` 的 `settings.mcp.testing`）
    "settings.indexNoKey": "未配置 embedding API key。",
    // ── P1 两读两键（#697 · KD-69 —— 消费面 = `views/settings-sections-tools.mjs`）：`indexDbSizeLabel` = 本端
    //    拟定（·名键，同族先例 `settings.*Label`；值面 ≠ VSC 同名键 `settings.indexDbSize` 整行模板）；
    //    `indexOriginCounts` = 计数片段（两语值逐字同 VSC `locales` 同名键——VSC 行首 origin 前缀在其渲染面拼装）──
    "settings.indexDbSizeLabel": "库大小",
    "settings.indexOriginCounts": "代码 ${code} · 文档 ${doc}",
    // ── ⑧ 核件搜索面（R6 —— 核 `search.mjs` 取词键；键名与两语值皆 VSC 逐字：`thincoder-vscode/locales/zh.json`）──
    "search.placeholder": "搜索消息…",
    "search.prev": "上一个匹配",
    "search.next": "下一个匹配",
    "search.close": "关闭搜索",
    "search.noMatch": "无匹配",
    // ── ⑨ 状态文本段 index 两形（R4 · 桌面功能对位批 —— 键名与值皆 VSC `locales/zh.json` 逐字）──
    "status.indexScan": "索引：扫描 ${n} 文件…",
    "status.indexProgress": "索引：${done}/${total}…",
    // ── ⑩ 目标徽标可及名（R5 · 桌面功能对位批 —— 同键两语同拍）──
    "status.goal": "目标面板",
    // ── ⑪ 设置补充族（R7 · 桌面功能对位批 —— 键名同形者值逐字同 VSC `locales/zh.json` 同名键）──
    "settings.section.env": "运行环境",
    "settings.section.models": "会诊与审查",
    "settings.proxySection": "代理",
    "settings.proxyUri": "代理 URI（http://host:port）",
    "settings.proxyWeb": "Web 工具（websearch/fetch）",
    "settings.proxyTest": "测试连接",
    "settings.proxyTestRunning": "测试中…",
    "settings.proxyTestOk": "✓ 连接正常（HTTP ${status}）",
    "settings.proxyTestFailStatus": "✗ HTTP ${status}",
    "settings.proxyTestFail": "✗ ${reason}",
    "settings.noneMark": "—",
    "settings.shellSection": "Shell（bash 工具）",
    "settings.shellSelect": "Shell",
    "settings.shellCustom": "自定义路径…",
    "settings.shellPath": "自定义路径",
    "settings.embeddingLabel": "SiliconFlow Embedding",
    "settings.websearchLabel": "Tavily API Key",
    "settings.embedKeyPlaceholder": "sk-...",
    "settings.websearchKeyPlaceholder": "tvly-...",
    "settings.addKey": "添加 API Key",
    "settings.changeKey": "修改",
    "settings.save": "保存",
    "settings.cancel": "取消",
    "settings.keySet": "****",
    "settings.keyDelete": "✕",
    "settings.deleteKey": "删除 API Key",
    "settings.mcp.tools": "工具",
    "settings.mcp.test": "测试",
    "settings.mcp.loading": "加载中…",
    "settings.mcp.testing": "测试中…",
    "settings.mcp.testOk": "✓ 正常 — ${count} 个工具，${latency}ms",
    "settings.mcp.noTools": "该服务未提供工具",
    "settings.mcp.params": "参数：${names}",
    "settings.consultSection": "会诊模型（多模型会诊）",
    "settings.consultAdd": "+ 添加会诊模型",
    "settings.consultAddTitle": "添加会诊模型",
    "settings.consultRemove": "移除",
    "settings.consultActive": "会诊已启用 — 卡住时 ${n} 个模型并行分析",
    "settings.consultInactive": "会诊未启用 — 添加模型后即可在遇到疑难时多模型会诊",
    "settings.consultProvider": "会诊渠道",
    "settings.advisorSection": "Advisor",
    "settings.advisorProvider": "Provider（留空 = 主模型）",
    "settings.pickProvider": "选择渠道…",
    "settings.pickModel": "选择模型…",
    "settings.inherit": "继承",
    "settings.effortLabel": "推理强度",
    "settings.agent.autoThink": "自动思考（按回合分类任务难度）",
    // #1420 #1465 注入开关（同上——值逐字同 VSC `locales/zh.json` 同名键）
    "settings.injectProjectRules": "项目指令注入（AGENTS.md / project_rules.md）",
    "settings.injectDocs": "文档注入（相关文档自动检索）",
    "settings.injectMemories": "记忆注入（往期相关记忆召回）",
    // 规划步（CONFIG.md §5.7）：键名与值逐字同 VSC `locales/zh.json` 同名键。
    "settings.planningNextMoves": "规划步（每 N 轮提醒一次回任务）",
    "settings.planningNextMovesHelp": "关 = 不再有周期性规划提醒；开 = 每 N 轮提醒模型回到任务上。",
    "settings.planningIntervalTurns": "规划提醒间隔（轮）",
    "settings.planningIntervalTurnsHelp": "两次规划提醒之间的轮数，取正整数，缺省 4；0、小数与文本一律拒，盘上原值不动。",
    // ── ⑫ B10 W3 设置余面族（同上）──
    "settings.mcp.edit": "编辑",
    "settings.mcp.reconnect": "重连",
    "settings.mcp.type": "类型",
    "settings.mcp.command": "命令",
    "settings.mcp.args": "参数（空格分隔）",
    "settings.mcp.env": "环境变量",
    "settings.mcp.url": "URL",
    "settings.mcp.wsUrl": "WebSocket URL",
    "settings.mcp.token": "认证令牌（Bearer）",
    "settings.mcp.headers": "请求头",
    "settings.mcp.kvAdd": "+ 添加行",
    "settings.mcp.kvRemove": "删除行",
    "settings.mcp.kvKey": "KEY",
    "settings.mcp.kvValue": "值",
    "settings.mcp.reconnecting": "重连中…",
    "settings.mcp.reconnectOk": "✓ 已重连 — ${count} 个工具",
    "settings.submodelGlobal": "全局默认",
    "settings.advisorGuard": "强制 advisor 评审",
    "settings.reason.slotAuthority": "会话级选项——请从输入面板修改",
     // ── ⑬ 斜径命令面（同上一一对应 —— 两键消费面 = 核件面板；`/help` 六键 = `printHelp` 口；zh 值面单源 = UI.md §1 本批注项 5）──
     "slash.unknown": "未知命令：${name}（/help 查看可用命令）",
     "slash.args": "此命令在此不接受参数",
     "slash.help.label": "❯ 帮助",
     "slash.desc.model": "选择模型并管理渠道",
     "slash.desc.auto": "切换自动批准",
     "slash.desc.plan": "切换计划模式（先设计，再实现）",
     "slash.desc.eng": "切换工程 ↔ 普通工作模式",
     "slash.desc.tiny": "切换极简 ↔ 普通工作模式",
     "slash.desc.normal": "选择普通工作模式",
     "slash.desc.help": "本清单",
    // ── ⑭ 凭据弹窗族（同上一一对应 —— 值逐字同 VSC `locales/zh.json` 同名键）──
    "secret.label": "凭据输入",
    "secret.submit": "提交",
    "secret.cancel": "取消",
  },
})
