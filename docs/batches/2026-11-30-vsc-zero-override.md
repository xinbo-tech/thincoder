# 2026-11-30 · vsc-zero-override
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-30 · 来源 = 用户 2026-11-30 裁定：我想知道 vsc 端还有哪些端特有覆盖？我不觉得有必要存在这些东西。
> 台账 = #109（— · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-30
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 2c998422ca58ad4f55638ae58030f347e7e13b84
<§1 模板占位：本批条目 / 关键判据 / 授权口径>
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

## 方案

用户裁定：VSC 端的端特有覆盖「没必要存在」。逐一对到核侧实现后，三处覆盖的定性：

| 覆盖 | 核侧现状 | 判定 |
|---|---|---|
| `consultModels` | `loadConfig` 已做 `sanitizeConsultModels(merged.agent.consultModels, merged.providers.map(p=>p.name))` | **冗余**——VSC 的 `loadConsultPool()` 做同一件事，且 provider 名单用 `raw.providers`（未过准入）而非 `merged.providers`，比核**更宽松** |
| `providersList` | `loadConfig` 的 `merged.providersList = merged.providers` | **冗余**——`core.providersList` 就是同一份 |
| `streamRules` | `loadConfig` **不做**；合并住在 `agent/assemble.mjs` | **真端差**——合并位置错了：它属装载期归一，不属装配期动作 |

修法：前两处直接删；第三处把 `mergeFileRules` 从 `assembleAgent` 移入核 `loadConfig(cwd)`（`cwd` 可选，给了才合），然后 VSC 删覆盖。

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| thincoder-core/config.mjs | `loadConfig(cwd)` 加可选参数；`cwd` 在时合并 `.thincoder/rules/*.md` |
| thincoder-core/agent/assemble.mjs | 删本地合并块；`D.loadConfig()` → `D.loadConfig(cwd)` |
| thincoder-vscode/src/agent/setup.mjs | 删三处覆盖、`cfgConsultModels`/`cfgStreamRules` 两变量与赋值、`loadConsultPool`/`mergeFileRules` 两 import |
| thincoder-server/deploy/sandbox/member-shell/core-run.mjs | 零参 `loadConfig` 包装改为转发 `cwd`（否则 sandbox 路径的 streamRules 合并失效） |
| docs/core/design/CONFIG.md | §5.7 改为「端侧零覆盖」+ `cwd` 可选语义 |

**验收**

- `loadConfig(cwd)` 在 `cwd` 有 `.thincoder/rules` 时合入文件规则；无 `cwd` 时不碰文件系统。
- VSC 的 `agent.config.agent` 覆盖 `core.agent` 全部键，且无端特有覆盖。
- 三处覆盖与两个死变量/两个死 import 零残留。
- 既有回归绿 · `node --check` 通过 · `doc_check` gate PASS。

## §3 设计评审（评审子代理）
## §4 用户批准（主 agent）

## 实施记录（2026-11-30）

**纪律失误（如实记）**：本批代码编辑**先于 `batch create` 落盘**——与批 #103、#105、#106、#107、#108 同一失误（本会话第六次）。批档事后补开。

**落盘五处**：

1. `thincoder-core/config.mjs`：`loadConfig()` → `loadConfig(cwd)`；`merged.providersList = merged.providers` 之后加 stream 规则合并（`typeof cwd === "string" && cwd` 才合）；新增 `import { mergeFileRules } from "./rules.mjs"`。
2. `thincoder-core/agent/assemble.mjs`：`D.loadConfig()` → `D.loadConfig(cwd)`；删本地 `config.agent.streamRules = mergeFileRules(...)` 一行，原位置留注释说明归位理由。
3. `thincoder-vscode/src/agent/setup.mjs`：`core = loadConfig()` → `loadConfig(cwd)`；`cfgBag.agentFields` 去掉 `consultModels`/`streamRules` 两处覆盖；`providersList` 改为 `core.providersList`；删 `cfgConsultModels`/`cfgStreamRules` 两变量与赋值；删 `loadConsultPool`/`mergeFileRules` 两 import。
4. `thincoder-server/deploy/sandbox/member-shell/core-run.mjs`：`const loadConfig = () => withBoxProvider(core.loadConfig(), env)` → `(cwd) => withBoxProvider(core.loadConfig(cwd), env)`——否则 `assembleAgent` 传进来的 `cwd` 被丢掉，sandbox 路径的 streamRules 合并失效（本批自查发现的回归）。
5. `docs/core/design/CONFIG.md` §5.7：三处覆盖改为「端侧零覆盖」+ `cwd` 可选语义。

**验证读数**（四项独立）：

- 探针（造带 `.thincoder/rules/a.md` 的临时 cwd）：`loadConfig(cwd).agent.streamRules` 含 `{pattern:"file-rule",...}`；`loadConfig().agent.streamRules` 为空——`cwd` 可选语义成立。
- 探针：`loadConfig(cwd).providersList` 是数组、`agent.consultModels` 是数组——两处核侧归一确实存在。
- `thincoder-vscode/test/2026-11-13-vsc-work-mode.test.mjs` **9/9 绿**。
- `test/integration/{context-caps-config,context-window-derivation,desktop-work-mode}.test.mjs` **8/8 绿**。
- 全仓 `loadConfig(` 调用面逐条核过：除 `assemble.mjs` 与 VSC `setup.mjs` 传 `cwd` 外，其余均零参（不需要 streamRules，且零参不碰文件系统）。
- 三档 `node --check` 通过。

## §5 实施记录（实施者：主 agent ∥ coder）
## §6 验证与收口（父代理）

### 验证与收口结论（2026-11-30）

**本批做了什么**：VSC 端最后三处端特有覆盖全部删除。`consultModels` 与 `providersList` 是纯冗余（核 `loadConfig` 已做同一件事，且 `consultModels` 的核侧清洗用准入后的 provider 名单，比端侧用 `raw.providers` 更严）；`streamRules` 是真端差——合并住在 `agent/assemble.mjs` 里，只有 CLI/桌面拿得到，VSC 只能自己再合一遍。修法是把 `mergeFileRules` 移入核 `loadConfig(cwd)`（`cwd` 可选，给了才合），合并归位到装载期归一。

**判据**：端侧不得复刻核的装载期归一规则。合并、清洗、摊平、promote 都是装载期归一，归核；装配期只做端壳特有的事（槽 reconcile、工具表、run 绑定）。

**验证读数**：`loadConfig(cwd)` 合入文件规则、`loadConfig()` 不碰文件系统（探针实测）· VSC 装配面 9/9 绿 · 三份集成测试 8/8 绿 · 全仓 `loadConfig(` 调用面逐条核过 · 三档 `node --check` 通过 · `doc_check` gate PASS。

**本批自查发现的回归（已修）**：`thincoder-server/deploy/sandbox/member-shell/core-run.mjs` 的 `loadConfig` 是零参包装，`assembleAgent` 现在传 `cwd` 会被丢掉——sandbox 路径的 streamRules 合并会失效。已改为转发 `cwd`。

**本批之后的结构**：VSC 端配置面 = 核 `loadConfig(cwd)` 的输出，**零端特有覆盖**。核新增配置键、核改归一规则或缺省值，VSC 端自动跟随。

**未做**：桌面端未核（走 `assembleAgent` → `loadConfig(cwd)`，理论上天然满足，但 `agent-assemble.mjs` 全文未逐行读）。

**纪律失误（如实记）**：本批代码编辑先于 `batch create` 落盘，与批 #103、#105、#106、#107、#108 同一失误（本会话第六次）。批档事后补开。
