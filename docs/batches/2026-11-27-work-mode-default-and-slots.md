# 2026-11-27 · work-mode-default-and-slots
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-27 · 来源 = 用户 2026-11-27 口径三条：①恢复会话时从会话历史取模式；②启动时默认 normal；③/new 时从当前会话取模式。。
> 台账 = #32（— · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：进行中
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = acf127206520cb09a9baeef6a14a142889e8e506
<§1 模板占位：本批条目 / 关键判据 / 授权口径>
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

### 目的与代价链

现状：新会话起点 = `loadConfig().agent.mode`，而 `resolveWorkMode`（`thincoder-core/config-migrate.mjs`）在 `agent.mode` 键缺席时把遗留 `agent.engineering === true` 读成 `engineering`。一份只带遗留布尔、没有 `mode` 键的配置，会让每个 `/new` 都开工程模式。

用户 2026-11-27 定下的口径（逐条覆盖现行设计）：

1. 恢复会话从会话历史取模式：槽 `data.mode` 合法值优先；旧槽只有 `engineering` 布尔时读该布尔。
2. 启动时默认 normal：`agent.mode` 键缺席时不得回退 `agent.engineering`。
3. `/new` 从当前会话取模式：取当前槽 `data.mode`，不再取配置默认。

不做的代价：每个 `/new` 开工程模式，普通改动被拖进设计评审闸与文档写闸。

### 设计档落点

- `docs/core/requirements/CONFIG.md` §6「工作模式配置」：`agent.mode` 退出「新会话默认唯一来源」的表述；验收句「新会话采用配置默认」同改。
- `docs/core/requirements/SESSION.md` §6：恢复与 mode 的权威顺序写清（槽 mode → 旧槽布尔 → normal）。
- `docs/core/design/CONFIG.md` §5.4「互斥工作模式」：装载器读取合法 `agent.mode`；该键缺席时不再回退旧 `agent.engineering`；`agent.engineering` 只是运行期派生视图。
- `docs/core/design/SESSION.md` §8「标题与偏好」：恢复优先槽 mode；启动无一槽时 normal；`/new` 从当前会话槽取。

### 机制设计

- `resolveWorkMode(agentConfig)`：键在 → `normalizeWorkMode` + 枚举校验，非法回 normal；键不在 → `normal`（删除 `engineering === true` 回退）。
- `resolveSessionWorkMode(data, agentConfig)` 不动：槽 `mode` 合法 → 取；槽 `engineering` 键在场 → 旧槽迁解读；否则 `resolveWorkMode`。
- `cmd-new.mjs`：`initialMode = resolveSessionWorkMode(当前槽 data, loadConfig().agent)`。

### 验收对照

| 判据 | 跑法 |
|---|---|
| 磁盘 `agent` 段只有 `engineering: true`、无 mode 键时 `resolveWorkMode` 返回 normal | 单测直调 `resolveWorkMode` |
| 当前槽 `mode: "engineering"` 时 `/new` 的 initialMode 为 engineering | 单测直调 `resolveSessionWorkMode(槽 data, config)` |
| 恢复路径：槽 mode 合法 → 取槽；槽无 mode 键但有 engineering 布尔 → 读旧槽布尔 | 单测直调 |

### 关键决策

- **不把遗留布尔迁移为 engineering 落盘**：那是把旧配置冻结成显式工程模式，与用户第 2 条「启动默认 normal」相违。遗留键留在盘上、读取面忽略；清理属可选的迁移腿，另立台账。
- **保留 `resolveSessionWorkMode` 的旧槽布尔分支**：旧槽没有 `mode` 键时，那个布尔就是「会话历史」的全部内容，用户第 1 条要求从它取。

### 上抛项

原文的上抛项已被实测推翻：`test/` 下约 27 档 `config: { agent: { engineering: true } }` 夹具**不需要迁**。那批 agent 由 `createAgent` 直接吃派生位，闸门（batch 下载入判、`write-path` 文档闸、design-token、dispatch）读 `config.agent.engineering` 字段本身，不经 `resolveWorkMode`；真跑 work-mode 四档与 batch 四档，红零。经 `resolveWorkMode` 的读面只有装载（`config.mjs`）与 `prepareRun` 归一，二者在旧配置上现在都取 normal —— 这正是本批要的口径。

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| thincoder-core/config-migrate.mjs | — |
| thincoder-core/config-defaults.mjs | — |
| thincoder-cli/src/tui/cmd-new.mjs | — |
| docs/core/requirements/CONFIG.md | — |
| docs/core/requirements/SESSION.md | — |
| docs/core/design/CONFIG.md | — |
| docs/core/design/SESSION.md | — |

## §3 设计评审（评审子代理）

### 轮次 1（评审子代理）

### 代码评审 · round 1（全范围）

| # | 严重度 | 状态 | 证据 |
|---|---|---|---|
| 1 | 🔴 | New | `resolveSessionWorkMode` 末级 `return resolveWorkMode(agentConfig)`——config 的 `agent.mode` 充当新会话起点的第三级；对 requirements/SESSION §6「二者都缺时使用 normal」与 design/CONFIG §5.4「两者都不取配置默认」；调用点 = `cmd-new.mjs` 的 `initialMode` 行、`session-lifecycle.mjs` `applySession` 的 `setConfigWorkMode` 行（该行注释自陈「seeded from config.json」） |
| 2 | 🟡 | New | `cmd-new.mjs` 内 `setConfigWorkMode` 上一行注释原文「A new session starts from the persisted default, not from the previous slot's mode.」——与本档 `initialMode` 行实现、设计 SESSION §8 相反 |
| 3 | 🔵 | New | `cmd-new.mjs` 的 `initialMode` 行取 `agent.config?.agent`（可选链），同一段内 `setConfigWorkMode(agent.config, initialMode)` 无可选链 |

计数：🔴 × 1 · 🟡 × 1 · 🔵 × 1

VERDICT: changes-required

### 轮次 2（评审子代理）

| # | Orig# | File | Severity | Status | Notes |
|---|---|---|---|---|---|
| 1 | 1 | thincoder-core/session-lifecycle.mjs（`applySession`）· thincoder-core/config-migrate.mjs（`resolveSessionWorkMode`） | 🔴 | Unfixed | 恢复侧仍取配置默认：`setConfigWorkMode(agent.config, resolveSessionWorkMode(data, agent.config.agent))`；其上一行注「slots with neither field keep the new-session default seeded from config.json.」；`resolveSessionWorkMode` 末级仍 `return resolveWorkMode(agentConfig)`，仅因调用点不传实参才得 normal。cmd-new 一处已撤实参（`resolveSessionWorkMode(slotData)`）——/new 侧符合 requirements/SESSION §6「二者都缺时使用 normal」；旧槽恢复侧仍与 design/CONFIG §5.4「两者都不取配置默认」相反。 |
| 2 | 2 | thincoder-clinc/src/tui/cmd-new.mjs | 🟡 | Fixed | 旧注「A new session starts from the persisted default, not from the previous slot's mode.」本轮 read 已不存在；现值「新会话的运行时模式归一为从槽取到的值；不读回配置默认（注释与 design/SESSION §8 同义）」与 §8「`/new` 从当前会话的槽取模式，不取配置默认」同义。 |
| 3 | 3 | thincoder-cli/src/tui/cmd-new.mjs | 🔵 | Fixed | 两处口径已统一：`agent.config ??= {}` 在 `setConfigWorkMode(agent.config, initialMode)` 之前；`initialMode` 声明不再取 `agent.config?.agent`，无可选链分歧。 |

计数：🔴 × 1（未决）· 🟡 × 1 已修 · 🔵 × 1 已修

VERDICT: changes-required

## §4 用户批准（主 agent）
## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



### 改动（代码三处）

- `thincoder-core/config-migrate.mjs` — `resolveWorkMode`：`agent.mode` 键缺席时返回 `"normal"`，删除 `engineering === true → "engineering"` 的遗留回退；docstring 依据 SESSION.md §8 / CONFIG.md §5.4 改写。
- `thincoder-cli/src/tui/cmd-new.mjs` — `initialMode` 由 `loadConfig().agent.mode` 改为 `resolveSessionWorkMode(当前槽 data, agent.config?.agent)`：`/new` 从当前会话取，不取配置默认。
- `thincoder-core/config-defaults.mjs` — 第 45 行注释改为「配置层 work-mode 默认值；新会话起点是槽，不是这个键」。

### 文档（同批）

- `docs/core/design/SESSION.md` §8：恢复优先槽 mode，旧槽无 mode 键才读槽内 engineering 布尔；启动无槽 ⇒ normal；`/new` 从当前会话槽取。
- `docs/core/design/CONFIG.md` §5.4：`agent.mode` 键缺席即 normal，读取面忽略旧布尔。
- `docs/core/requirements/CONFIG.md` §6 与验收两条；`docs/core/requirements/SESSION.md` §6。

### 验证读数

| 判据 | 跑法 | 实测 |
|---|---|---|
| 遗留布尔配置不再得到 engineering | `resolveWorkMode({engineering:true})` | `"normal"` |
| 显式 mode 键仍是权威 | `resolveWorkMode({mode:"engineering"})` | `"engineering"` |
| 非法 mode 回落 normal | `resolveWorkMode({mode:"weird"})` | `"normal"` |
| 恢复取槽 mode | `resolveSessionWorkMode({mode:"engineering"}, cfg)` | `"engineering"` |
| 旧槽只有布尔时读槽布尔 | `resolveSessionWorkMode({engineering:true}, cfg)` | `"engineering"` |
| 无槽回退 config | `resolveSessionWorkMode(null,{engineering:true})` | `"normal"` |
| 磁盘无 mode 键时装载值 | `loadConfig().agent.mode` | `"normal"`；`.engineering = false` |
| work-mode 四档 | `node --test test/integration/{acp,desktop,server,vsc}-work-mode.test.mjs` | acp 4/4、desktop 2/2、server 2/2、vsc 2/2 |
| batch 四档 | `node --test` gates-reanchor / live-batch-lock / doc-write-gate / batch-multi-update | 9/9、18/18、6/6、5/5 |
| 改动 4 份文档的交付闸 | `doc_check mode=gate` | DOC-CHECK GATE: PASS |
| 三处代码语法 | `lint` ×3 | Syntax OK ×3 |

### 未做 / 边界

- 未跑全量集成：上述四档 work-mode 与四档 batch 为本改动相关面。not integration-test verified — the parent-side closeout run is the only integration-test run.
- 盘上遗留 `agent.engineering: true` 键留着未清：读取面已忽略，清理属可选的迁移腿（另立台账）。
- `thincoder-core/session.mjs` 与 `token-ttl.mjs` 里「`agent.mode` 缺键时用 `engineering` 布尔兜底」的保存面分支未动：它只在未归一的 agent 上生效，正常装载与 `applySession` 已保证 `mode` 键在场。

### 收口前状态

§1 进行中（台账 #32 在途）。§3 尚未有评审轮次；`batch close` 的 ② 臂要求 §3 读作「评审通过」—— 收口前需一轮代码评审（`advisor type=code`），或由用户裁定免评审收口。

## §6 验证与收口（父代理）
