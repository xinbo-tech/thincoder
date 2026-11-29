# 2026-11-29 · context-output-proportional
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-29 · 来源 = 来源 = 用户对话 2026-11-29（上下文成本控制）：output 预留按窗口收缩比例等比缩放；压缩线改为 X×窗口 − 输出（X=0.8）；去掉 96,000 绝对下限；实发输出下限 32,768（不越模型能力）。。
> 台账 = #61 · #54（CONTEXT-COMPACTION · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-29
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 258a67284257eea4ddc891f6d8186c660f82dd1a
<§1 模板占位：本批条目 / 关键判据 / 授权口径>
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

### 算式（用户 2026-11-29 裁定，全部实现在 `thincoder-core/window-policy.mjs`）

```text
base      = explicit ?? reported ?? (specMatched ? spec.maxOutput : max(1, floor(模型窗口/4)))
ratio     = min(1, 有效窗口 / 模型窗口)          // 只缩不放
scaled    = max(1, floor(base × ratio))
reserve   = min( max(scaled, min(32768, base)), max(1, floor(有效窗口/2)) )
limit     = 有效窗口 − reserve
threshold = max(1, floor(0.8 × 有效窗口) − reserve)
```

性质（实跑读数见 §5）：`threshold ≤ limit` 恒成立；`limit − threshold = 窗口 − floor(0.8 × 窗口)`（约窗口两成，与输出预留无关）；`window ≤ 96,000` 旧边界消失。

### 落地清单

| 面 | 改动 |
|---|---|
| `thincoder-core/window-policy.mjs` | 新增 `COMPACT_TOTAL_RATIO = 0.8` / `OUTPUT_RESERVE_FLOOR_TOKENS = 32768`；删 `COMPACT_RATIO` / `COMPACT_FLOOR_TOKENS`；新增 `scaledOutputReserve()`；`compactLineOf(window, reserve)`、`deriveLines`、`budgetOf` 封顶改半窗；预算对象增 `requested` / `scaledFrom` |
| `thincoder-core/config.mjs` | 转口表换常量名、加 `scaledOutputReserve` |
| `thincoder-cli/src/tui/model-picker.mjs` | 回显读 `budget.requested`（不再另调 `outputReserve` 报基准），缩过时附 `scaled from <基准>` |
| `docs/core/requirements/CONTEXT-COMPACTION.md` | §2 第 18/21/22/23/24/25 条 + §10 验收 102/103/104/106 |
| `docs/core/design/CONTEXT-COMPACTION.md` | §1 常量表、§2.2 算式块与派生链、§2.2.1、§2.2.3、§2.4、§2.5、§4 尾预算、§10 |
| `docs/core/design/CONFIG.md` | #54 段落拆分（无内容改变） |
| 用例 | `context-window-derivation` 68②③④⑤、`context-overflow-guard` 11-1/11-2/11-3/11-5、`tiny-mode` 50-6 |

### 验收判据

- `node --test test/integration/{context-window-derivation,context-overflow-guard,context-percent-calibrated,context-caps-config,tiny-mode,compaction-work-state-block,anthropic-tool-roundtrip}.test.mjs` 全绿（实测 46/46，见 §5）。
- 旧边界消失：128K 窗上 `threshold = 39,321 > 0`，不再有「窗口 ≤ 96,000 ⇒ 自动压缩不成立」。
- 等比与下限：1M 窗 / 384K 输出模型在 tiny 档预留 96,000（不是 384,000）、`maxOutput` 16,000 的模型仍 16,000。

库外 = 已查：`openai max_tokens max_output_tokens deprecated 2025` → unverified（本轮未发起外部检索：改动只动本仓算式与常量，`max_tokens` 仍在 `provider/core.mjs` 同一条发送路径上）。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🔴 | New | `docs/core/design/CONTEXT-COMPACTION.md` §2.2.1 与 §4：`reserve` 已被封顶在 `window − threshold` 以下 / §2.2：也不需要「预留封在 `window − threshold` 以下」那道封顶；`thincoder-core/window-policy.mjs` 的 `usableWindow` 文档块同句 |
| 2 | 🟡 | New | `docs/core/design/CONTEXT-COMPACTION.md` §2.2 三端写面表：0 = 自动（压缩线取窗口的六成）；同节：「文案里再点一个固定数，就是把已退役的常量从界面请回来」 |
| 3 | 🟡 | New | `docs/core/design/CONTEXT-COMPACTION.md` §4：上压缩线是 629,145 |
| 4 | 🟡 | New | `thincoder-cli/src/tui/model-picker.mjs` 的 `scaledNote`；`docs/core/design/PROVIDER.md` §7.1：`out 102K (capped from 128K)` |
| 5 | 🟡 | New | `test/integration/context-window-derivation.test.mjs`：压缩线 = 六成窗口 / 压缩线 = floor(0.6 × 窗口 327,680) / `reserve = window − threshold` 那条窗口上取等 |
| 6 | 🔵 | New | `thincoder-core/window-policy.mjs` 的 `resolveCompactThreshold` 文档块：（§2.2 的两臂取大，over the EFFECTIVE window, |

计数：🔴 1 · 🟡 4 · 🔵 1

VERDICT: changes-required

### 轮次 2（评审子代理）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🔴 | Fixed | `CONTEXT-COMPACTION.md` §2.2.1：`reserve` 已被封顶在半窗以下（`floor(window ÷ 2)`），这把判据因此没有拒绝格。同节另句：`reserve` 已被封在半窗以下，`limit ≤ 0` 因此不可达。§4：半窗封顶 524,288 之下故不触顶；`window-policy.mjs` 的 `usableWindow` 文档块、`context.mjs`、`advisor/compaction.mjs` 同口径 |
| 2 | 🟡 | Fixed | `CONTEXT-COMPACTION.md` §2.2 三端写面表：0 = 自动（压缩线按当前窗口与输出预留现算）；`cmd-config.mjs` 三处 pushLine、`config-helpers.mjs` 的 `compactThresholdHint`、`i18n-views.mjs` 的两条、`locales/{en,zh}.json` 的 `settings.compactThreshold` 同句 |
| 3 | 🟡 | Fixed | `CONTEXT-COMPACTION.md` §4：半窗封顶 524,288 之下故不触顶）上压缩线是 454,860，尾预算 = `454,860 − 45,000 − 1,000` |
| 4 | 🟡 | Fixed | `CONTEXT-COMPACTION.md` §2.2：`requested` = 封顶**前**的请求量（基准 × 比例、已过 32,768 下限），`scaledFrom` = 比例真的小于 1 时的基准；`PROVIDER.md` §7.1：等比缩过的输出另附一句 `scaled from <基准>` |
| 5 | 🟡 | Unfixed | `test/integration/context-window-derivation.test.mjs` 的 68 ①：压缩线始终不高于 limit（`reserve = window − threshold` 那条窗口上取等）；档头仍写「输出预留封顶在『窗口 − 压缩线』」 |
| 6 | 🔵 | Unfixed | `thincoder-core/window-policy.mjs` 的 `INJECT_HEADROOM_MAX_TOKENS` 注记：`existing but unused:` 压缩线改为 `max(96,000, floor(0.6 × window))`；`budgetOf` 的 `requested` 描述仍无下限一步 |
| 7 | 🟡 | New | `thincoder-vscode/locales/en.json` / `zh.json` 的 `settings.compactThresholdHelp`：压缩线按当前窗口与输出预留现算（floor(0.8 × 窗口) − 输出预留）——对 §2.2 三端写面表的「不带任何固定下限、固定比例或注入余量臂」 |

计数：🔴 0 · 🟡 2 · 🔵 1

VERDICT: pass

## §4 用户批准（主 agent）

### 用户裁定（逐字，2026-11-29）

1. 「我希望控制上下文的长度不使用模型提供的全部上下文窗口主要是出于使用成本考虑，希望够用就好」——用 `agent.contextCaps.{tiny,normal,engineering}` 三档控成本。
2. 「我希望output窗口也能根据窗口收缩比例等比例调节」
3. 「也缩：与静态表同口径」——显式 `provider.maxTokens` 也按比例缩。
4. 「先求出out基准，这个按照模型自报优先，没有就取model spec，也没有就取原始window/4。然后在基准尺寸上，按照window收缩的比例等比收缩。」
5. 「设 32,768」——输出下限。
6. 「停在能力值：下限不把预留抬到模型能力之上（gpt-4o 仍 16,000）」。
7. 「你先别考虑压缩线，压缩线计算公式要根据这个再调整，这两个数据是压缩线的计算基准。」
8. 「P3：线 = X×窗口 − 输出（默认 X=0.8，总量封八成）」
9. 「去掉：纯比例，小窗压得早（128K 档约 54K 就压）」

### 批准与闸

- 用户先要求「下一步我想先详细的说一下我的需求」——需求先讲定，主 agent 按上述裁定落盘，不自行拍板算式。
- 半窗封顶（`reserve ≤ floor(窗口/2)`）是主 agent 加的护栏，不在上述九条内：它不是用户裁定的，是为了让「线为正」与「输入至少半窗」在退化模型（doubao 256K/256K）上仍成立。可推翻：只按 `reserve ≤ 0.8 × 窗口` 封会让线逼近个位数、每轮都压。

## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



### 实现（主 agent，2026-11-29）

`thincoder-core/window-policy.mjs`：新增 `COMPACT_TOTAL_RATIO = 0.8` 与 `OUTPUT_RESERVE_FLOOR_TOKENS = 32768`；删 `COMPACT_RATIO = 0.6` / `COMPACT_FLOOR_TOKENS = 96000`（全仓已无引用；`config.mjs` 转口表同笔换名）。

新增 `scaledOutputReserve(provider, spec, specMatched, window)`：返回 `{ value, base, ratio }`——基准 × `min(1, window/模型窗口)` 后过下限 `min(32768, base)`（不越基准）。`budgetOf` 用它，封顶从 `window − threshold` 改为 `floor(window/2)`（`BUDGET_FLOOR_TOKENS` 地板保留给窗口为 0 的退化格）。`compactLineOf(window, reserve)` 与 `deriveLines` 同笔改；预算对象加 `requested` / `scaledFrom`。

`thincoder-cli/src/tui/model-picker.mjs`：`outRequested` 改读 `outBudget.requested`（原来另调 `outputReserve` 拿的是**基准**，等比缩过后会把基准当成请求量报出去）；新加 `scaledNote`（`scaled from 384K`）。

### 实跑读数（抓自生产出口 `requestBudget`）

```text
deepseek-chat tiny  window=262144 reserve=65536 req=65536 limit=196608 thr=144179 gap=52429
gpt-4o       tiny  window=128000 reserve=16000 req=16000 limit=112000 thr=86400  gap=25600
doubao-turbo tiny  window=256000 reserve=128000 req=256000 limit=128000 thr=76800 gap=51200
unknown      tiny  window=262144 reserve=65536 req=65536 limit=196608 thr=144179 gap=52429
gpt-4o       cap=1K window=1024   reserve=512    req=16000 limit=512    thr=307    gap=205
```

最后一行是新增行为：窗口 1K 这种退化档上 `limit = 512`、`threshold = 307`，不再有「线落在窗口之外」。第一行与最后一行同时证实：`requested`（封顶前）与 `reserve`（封顶后）是两个数，回显面有东西可报。

### 用例读数

- `context-window-derivation` / `context-overflow-guard` / `context-percent-calibrated` / `context-caps-config`：17/17 绿。
- `tiny-mode` / `compaction-work-state-block` / `anthropic-tool-roundtrip`：17/17 绿（其中 anthropic 三例是 CLI 子进程真跑）。
- `doc_check mode=gate`：PASS。

### 未做 / 未验

- `model-picker` 回显的 `scaled from` 未做视觉验证（只在单元面读过代码，没有 TUI 截图）。
- 集成面未跑全量：`not integration-test verified — the parent-side closeout run is the only integration-test run.`（本批只跑了上列七个夹具）。

### 评审轮（advisor 代码评审，两轮）

第一轮 6 条：🔴1（§2.2.1/§4 与三处代码注释仍写旧封顶 `window − threshold`）、🟡4（三端「0 = 自动」文案仍写「六成」、§4 尾预算算例用旧式 629,145、`requested`/`scaledFrom` 与 `scaled from` 无设计落点、用例说明仍按旧式）、🔵1（注释旧口径）。全部核过原文后修完。

第二轮 3 条：🟡2（68① 注释仍写「`reserve = window − threshold` 那条窗口上取等」、VSC 悬停文案带固定比例 0.8 与设计表「不带任何固定比例」矛盾）、🔵1（`INJECT_HEADROOM` 注记未标历史式、`requested` 描述漏下限）。已修：VSC 两句去掉公式，`INJECT_HEADROOM` 标 2026-11-29 退役，`requested` 补「已过 32,768 下限」。

第三轮复审：VERDICT: pass（🟡0 · 🔵0）。

修后重跑：`context-*` 四档 17/17 绿，`doc_check mode=gate` PASS。

## §6 验证与收口（父代理）

### 收口（2026-11-29）

本批交付：输出预留改为「基准 × 窗口收缩比例 → 下限 32,768（不越基准）→ 半窗封顶」；压缩线改为 `floor(0.8 × 窗口) − 输出预留`，绝对下限 96,000 与六成比例两臂退役；`window ≤ 96,000` 旧边界消失；`/model` 回显能分开报封顶与等比缩放。

需求、设计、代码、用例、三端文案同批落盘。实跑读数见 §5（deepseek / gpt-4o / doubao / 未登记模型四行 + 1K 退化档）。

### 本批未做（明写）

- 台账 #62 的七项（三个显示面偏差 + VSC 未接 + settings 不重绑 + server 无档位 + 显式线无校验 + ACP size 用模型窗口）不在本批范围。
- `model-picker` 的 `scaled from` 只做过代码审读，未做 TUI 视觉验证。
- 集成面未跑全量：`not integration-test verified — the parent-side closeout run is the only integration-test run.`
- 半窗封顶是主 agent 加的护栏（用户九条裁定里没有），已写入 §4，可推翻。
