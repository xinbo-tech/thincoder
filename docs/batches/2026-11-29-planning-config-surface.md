# 2026-11-29 · planning-config-surface
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-29 · 来源 = 用户 2026-11-29 00:09：「先按1做。」= 方案①：TUI /config 主菜单补 agent.planningNextMoves.enabled 与 intervalTurns 两条最小配置面。。
> 台账 = #57（TUI · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-29
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 18add09436001da78e5241a0d25f3c4018d092e0
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

## 本轮裁定（用户 2026-11-29 00:09）

> 「先按1做。」

批方案①：TUI `/config` 主菜单补规划步键面两条（`enabled` 开关 + `intervalTurns` 节拍），VSC/桌面留待方案②。**授权行**：本批无批级授权（普通对话下令，AUTO 模式）。

**边界**：只补「人能改」这一个缺口，不碰规划步本身的触发判据/提示文本/步进逻辑（`planning-step.mjs` 一行未动）；也不把 VSC/桌面设置页拉进本批。

## 评审响应表（两轮 code review，收敛）

| # | 轮次 | 严重度 | 发现 | 处置 | 落点 |
|---|---|---|---|---|---|
| 1 | R1 | 🔴 | 只改 intervalTurns 会把盘上的 planningNextMoves: false 摊成空对象再写成 enabled:true，把「关」静默改开（resolvePlanningConfig 只认 enabled === true） | Fixed | 新增单函数 spreadPlan(prev)：对象原样，false 简写还原为 {enabled:false}；两个 handler 同走它；补用例⑤ 覆盖这条路径 |
| 2 | R1 | 🔵 | 提问句键名手误 planningNextMMoves | Fixed | 逐字改回 agent.planningNextMoves.intervalTurns |
| 3 | R1 | 🔵 | 两条新成功行的 pushLabel 字形与本档其余 12 处不一致（第三个字形） | Fixed | 统一为 ❯ Config（两处） |
| 4 | R1 | 🔵 | CONFIG.md §5.7 值域行键名错字 reasoningEffIort | Fixed | 逐字改回 reasoningEffort |
| 5 | R1 | 🔵 | 显示判据 fail-open（=== false 才 off）与运行判据 fail-closed（!== true 即不跑）反向 | Fixed | 菜单条与 view 行改 === true ? on : off，与 verifyGuard 同形 |
| 6 | R2 | 🔵 | 用例⑤ 里一条断言键名写错（恒 undefined，永远通过） | Fixed | 改为断言 raw.agent.planningNextMoves.enabled === false（「关」随节拍以布尔保留落盘） |

R2 结论：旧 🔴 1 与旧 🔵 4 全数修复，新增 🔵 1 当场修完，VERDICT pass。

## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

## 2. 设计与微步

**动笔前已读**：`cmd-config.mjs`（393 行全本）、`config-helpers.mjs`（133 行全本）、`cmd-config-menus.mjs`、`config.mjs` 归一区间、`AGENT-LOOP.md` §7.3 设计（463 行全本）、`CONFIG.md` §5 专题键面。写入形状依据 `config.mjs` “独立「Planning next moves」规划步配置归一”一段原文，非猜测。

**受改动面（机读清单）**

| 档 | 改了什么 |
|---|---|
| `thincoder-cli/src/tui/cmd-config.mjs` | 主菜单增两条 item；增两个 handler（`saveProxy` 直写 —— 磁盘新鲜读 → mutate → mtime 门控 + `.bak` + 冲突放弃）；`view` 全量页补一行 |
| `docs/core/design/CONFIG.md` §5.7 | 新建「规划步」：键面、端面现状、值域、盘形两种 |
| `docs/batches/2026-11-29-planning-config-surface.test.mjs` | 批内 4 条（用毕即删） |

**微步与读数**

| # | 做 | 读数 |
|---|---|---|
| 1 | 主菜单两条 item（显示开启/关闭与节拍） | 首跑语法红：尾逗打漏一处 → 重排后 node --check OK |
| 2 | `enabled` handler：`enabled === false` 才是关，写回只写 `enabled` 一鍵 | 用例①：关→false，再选→true，对象形态不被 `false` 简写污染 |
| 3 | `intervalTurns` handler：`positiveIntValue` 拒 0/小数/非数 | 用例③：4 落盘；0/1.5/abc 三次均拒且盘上原值零改 |
| 4 | `view` 全量页补规划步行 | 同一次写入；行包含开关/节拍/模型档 |
| 5 | 盘上旧形 `planningNextMoves: false` | 用例④：归一为关，其余键仍取 DEFAULTS |
| 6 | 设计文档同轮 | `CONFIG.md` §5.7 新建（不是只改代码留文档到以后） |

**零回归面**：`planning-step.mjs` 未改一行；`/config` 其他 21 条 item 与四子菜单未动。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

### 全覆盖评审（代码评审 · 范围：cmd-config.mjs / config-helpers.mjs / cmd-config-menus.mjs）

| # | File | Severity | Status | Evidence |
|---|---|---|---|---|
| 1 | thincoder-cli/src/tui/cmd-config.mjs | 🔴 | New | `agent.planningNextMoves.intervalTurns` handler 的 `prev && typeof prev === "object"` 摊开式 × `config.mjs`「独立「Planning next moves」规划步配置归一」段的 `rawPlan === false` 分支（盘上 `false` 简写 ⇒ 写 intervalTurns 时丢 `enabled: false`，规划步被静默打开） |
| 2 | thincoder-cli/src/tui/cmd-config.mjs | 🔵 | New | `agent.planningNextMoves.intervalTurns` 提问句 `agent.planningNextMMoves.intervalTurns`（键名多一个 M） |
| 3 | thincoder-cli/src/tui/cmd-config.mjs | 🔵 | New | 两个规划步成功行 `pushLabel("❿ Config", …)`，全档其余 12 处为 `❯ Config` |
| 4 | docs/core/design/CONFIG.md §5.7 | 🔵 | New | 值域行 `reasoningEffIort`（大写 I，键名应为 `reasoningEffort`） |
| 5 | thincoder-cli/src/cmd-config | 🔵 | New | 主菜单规划步开关条与 `view` 行判 `enabled === false ? "off" : "on"`（fail-open），运行时 `resolvePlanningConfig` 判 `merged.enabled !== true`（fail-closed）：非布尔 `enabled` 显示 on 而规划步被跳过 |

计数：🔴 1 · 🟡 0 · 🔵 4。

VERDICT: changes-required

### 轮次 2（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | Fixed | `cmd-config.mjs` 规划步摊开面 `spreadPlan`：「...(prev === false ? { enabled: false } : prev && typeof prev === "object" && !Array.isArray(prev) ? prev : {})」；节拍 handler 走 `{ ...spreadPlan(raw.agent.planningNextMoves), intervalTurns: turns }`；`config.mjs` 归一「merged.agent.planningNextMoves = rawPlan === false」→ `{ ...DEFAULTS.agent.planningNextMoves, enabled: false }`。批内用例⑤（`planningNextSurface` 批档 test）种 `planningNextMoves: false` 写节拍 6 后断言 `loadConfig().agent.planningNextMoves.enabled === false`。 |
| 2 | 🔵 | Fixed | 提问句逐字回正：「agent.planningNextMoves.intervalTurns (current: ${curTurns} 轮；只收正整数——例 4 = 每 4 轮):」。 |
| 3 | 🔵 | Fixed | 两条新增成功行与全档 13 处 pushLabel 现同一字形「❯ Config」（含 `\u275e Config` 一处）。 |
| 4 | 🔵 | **Fixed** | `docs/core/design/CONFIG.md` §5.7 值域行：「`model` / `reasoningEffort` 为空或字符串（空 = 继承会话模型）」。 |
| 5 | 🔵 | Fixed | 显示面与运行判据同向（fail-closed）：主菜单条与 view 行均为 `ac.planningNextMoves?.enabled === true ? "on" : "off"`；`planning-step.mjs` resolvePlanningConfig 判 `if (merged.enabled !== true) return null`。 |
| 6 | 🔵 | New | 批内用例⑤ 第 120 行断言键写成 `planningMoves`：「assert.equal(raw.agent.planningMoves?.enabled, undefined, "不额外写空格键")」——指向不存在的键，恒真，读不到它声称检查的「不额外写空格键」。同用例 121 行的 loadConfig 断言仍覆盖 🔴 路径，故非阻断。 |

计数：🔴 0 · 🔵 1（新增）+ 5 条旧🔴/🔵 全数修复。

VERDICT: pass

## §4 用户批准（主 agent）
## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



**落盘面**

| 档 | 具体 |
|---|---|
| `cmd-config.mjs` 主菜单 | `agent.planningNextMoves.enabled = on/off（规划步…）`、`agent.planningNextMoves.intervalTurns = N 轮（距上次规划满节拍…）`（verifyGuard 后位） |
| `cmd-config.mjs` handler | 开关：`enabled === false` ⇒ 写 `true`；否则写 `false`。盘上可为 `false` 简写或对象覆写，`...prev` 只摊对象、不把 `false` 摊成真值；其余 11 键交装载期 DEFAULTS 补齐。
| `cmd-config.mjs` handler | 节拍：`positiveIntValue(String(val).trim())`；`null` ⇒ 一行「只收正整数」、continue、不落盘。
| `cmd-config.mjs` view | 一行：开关 / 间隔轮数 / 模型档（继承会话）。
| `CONFIG.md` §5.7 | 键面、端面现状、值域、`false` 简写与对象覆写两种盘形。 |

**实测**

- `node --test docs/batches/2026-11-29-planning-config-surface.test.mjs` → **4 pass / 0 fail**（首跑 2 红：`require` 在 ESM 下不存在 → 改 `readFileSync` 后绿）。
- 用例①断言的是盘上原文 + `loadConfig()` 归一读面，不是只断言 `pushLine` 文案。
- 用例③把非法三次写入后的**整份 raw 与写入前 deepEqual**：拒句确实零落盘，不是靠 continue 截断事实。

**未做**

- VSC / 桌面设置页仍无该键控件（方案②）。
- 真 TTY 未跑（无头环境）：菜单项拾取器仍属屏上字形面，读数面已由真 handle 环覆盖。

## §6 验证与收口（父代理）

## 收口证据

**交付面**

| 档 | 改了什么 |
|---|---|
| thincoder-cli/src/tui/cmd-config.mjs | 主菜单两条（enabled 开关、intervalTurns 节拍）；spreadPlan 单函数处理两种盘形；两个 handler 走 saveProxy 直写；view 全量页一行 |
| docs/core/design/CONFIG.md §5.7 | 新建「规划步」：键面、端面现状（CLI 有面，VSC/桌面留待方案②）、值域、两种盘形 |
| docs/batches/2026-11-29-planning-config-surface.test.mjs | 批内 5 条，用毕已删 |

**实测**

- node --test docs/batches/2026-11-29-planning-config-surface.test.mjs -> 5 pass / 0 fail（首跑 2 红：ESM 下 require 不存在，改 readFileSync；R1 修后又红 1：用例⑤ 自己写错键名，改正后绿）
- doc_check mode=gate（CONFIG.md 改动区间）-> PASS
- 真 TTY 未跑（无头环境）：菜单拾取器与屏上字形未截屏验证，但「选中 -> 落盘 -> loadConfig 读回」由真 handler 覆盖

**未改的范围**（交代清楚）

- planning-step.mjs 一行未改：规划步本身的触发判据、提示文本、步进逻辑。本批只补「人能开关、能调节拍」这一个面。
- ACP 的 session/set_config_option 仍只认 model/thinking/mode/workMode，本批未拉它入面。
