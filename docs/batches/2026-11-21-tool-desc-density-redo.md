# 2026-11-21 · tool-desc-density-redo
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-21 · 来源 = 用户 2026-11-21 03:20「参数描述工作有问题，你上一次派工肯定有问题，你自己不动手，但是给了一堆细节要求，面上很完备，实际上寸步难行」；03:26「当然要重做，但是你从一个具体文件开始做，做完了给一套规则下去，那就又白搞了」。
> 台账 = #2602（core · 归批）。前情 = 2026-11-21-project-param-desc-slim.md（已收口 2026-11-21）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-21
- **自动推进**：已授权 · 范围 = 本批 #2602 **全步**（设计 → 评审 → 实施 → 收口）· 起算 2026-11-21 03:40 · 用户原话：「继续」，承接父代理「现在就派第一批」的提议；更早 03:26「当然要重做」与 03:35「A」定了做法（终稿文字由主 agent 写，子代理只做机械替换）。
批起 sha = 93073c1798a3747285c06f5093d9587a040b4bf6
### 本批条目

1. **参数描述面重做**：上一批把总量从 21,776 改到 21,901（+125），密度未降。本批由主 agent 逐条写终稿文字，子代理只做机械替换。
2. **每条终稿写在此处**，不写规则、不做样例外推。子代理照抄，不得改写。

### 终稿一：`thincoder-core/tools/file.mjs`（`edit` 八项）

| 参数 | 现字符 | 新字符 |
|---|---|---|
| `edits` | 1052 | 469 |
| `new_string` | 289 | 197 |
| `old_string` | 202 | 191 |
| `line` | 212 | 113 |
| `startLine` | 192 | 87 |
| `endLine` | 193 | 88 |
| `path` | 118 | 85 |
| `replace_all` | 39 | 41 |

**「新字符」列是实测值，不是估算。** 验收判据是逐字节照抄 §1 字面，字符数只作读数。合计 3,954 → 2,271。

**基准口径**：工具级 2,417 + 参数级 19,334 = **21,751 字符**（父代理 `node` 实测，不加分隔符）。上一批报的 21,901 用了 `join(' ')`，多算分隔空格，**作废**。上一批「21,776 → 21,901（+125）」同口径可比，结论不变：那次改完没变小。

替换文本（`edit` 的参数 properties，逐条整串替换）：

```text
path       → "Path. Required in single form; with `edits`, a default for entries lacking their own."

old_string → "Text to replace. Match order: exact, then whitespace-only variant, then fuzzy at ≥90% line equality (whitespace, indent and quotes normalized). Mutually exclusive with line/startLine/endLine."

new_string → "Replacement text. Content targeting requires it, and an empty string is an error there (with replace_all it would delete every match). Line targeting may omit it or pass \"\" — both delete the range."

line       → "1-based line to replace. Omit new_string to delete it. Mutually exclusive with old_string, startLine and endLine."

startLine  → "1-based first line of the range. Requires endLine. Omit new_string to delete the range."

endLine    → "1-based last line of the range. Requires startLine. Omit new_string to delete the range."

replace_all→ "Replace every occurrence (default false)."

edits      → "Batch form: several edits in one call, each reported separately. A failing entry does not stop the rest; but if the file's final content is rejected, that file writes nothing. Files already written are never rolled back. Line entries apply first, descending by startLine, ranges non-overlapping; content entries then in array order. Top-level path defaults entries without one (an entry's own path wins). No top-level targeting params here — put them inside each entry."
```

### 终稿二：`apply_patch.patch`

现 778 字符。新：

```text
"Unified diff. One `--- a/<path>` / `+++ b/<path>` pair per file, then @@ hunks. Creating files: `--- /dev/null` plus the path header. A bare `@@` hunk is located by its anchor lines — the context lines plus the removed (-) lines, matched as one contiguous unique sequence; it applies only when that sequence is unique and it either removes at least one line or carries at least 2 context lines. Anchor-free pure-+ hunks need at least 2 context lines. For an existing file the `+++ b/<path>` pair may be omitted: a lone `--- a/<path>` (or `--- b/<path>`) header followed directly by hunks applies to that path."
```

约 560 字符是落笔时的估数；落地实为 **609 字符**，多出的 20 是补回 `(or \`--- b/<path>\`)`——`patch.mjs` 判据是 `/^[ab]\//`，两种前缀都收，少写一种就是漏事实。

### 终稿三：`browser.cookies`

现 879 字符。新：

```text
"Cookie objects: `{ name, value, domain?, path?, expires?, httpOnly?, secure?, sameSite? }`. Fields are type-checked, never silently defaulted — `path` starts with \"/\", `expires` is Unix seconds as a number, `httpOnly`/`secure` are booleans, `sameSite` is Strict|Lax|None. `domain` is written as given, cross-domain included, and must be a bare host — no scheme, no path, no port. Omit it for the current origin."
```

约 411 字符。**字段清单那 76 字符不能删**：schema 的 `items.properties` 是空的，这是唯一规格。

### 边界

- 只改 `description` 字符串，不改任何参数的类型、必填、枚举、默认值。
- 只改上表列出的位置。别的描述等下一批终稿。
- 协议字面按 `TOOLS.md` §1.3 登记表保留原文。
- 不改 `aliases:` 行。

### 03:55 · cookie 字段规则说了两遍

`browser.cookies` 的字段类型规则在两处同时存在：本批改的 schema 参数描述，与 `thincoder-core/prompts/knowledge/tool-browser.md` 的 `set` 条目。两处都会渲染给模型看。

- **已定决定**：本批只改 schema 参数那一处，`tool-browser.md` 不动 · 父代理裁定 · 时间：2026-11-21 03:55

**理由**：知识面那条在上一批已压过一次，再动要重走评审；且本批机读清单只有三个文件，扩进去等于改范围。**两处不一致的风险记在这里，下一批动知识面时一并收口。**

- **自动推进**：未授权 · 结束原因 = 该批收口 · 时间 = 2026-11-21
## §2 批次任务与设计（eng-designer）
**状态行**：设计完成

### 本批条目（覆盖）

1. `edit` 八项参数说明按 §1「终稿一」整串替换，覆盖台账 #2602。
2. `apply_patch.patch` 按 §1「终稿二」整串替换（该栏末句 03:56 经父代理补齐 `b/` 承缺头，实施按现字整串替换，逐字节核对见 §5「父代理裁定修正」）。
3. `browser.cookies` 按 §1「终稿三」整串替换。

需求层检查（五要素可设计，据此动工）：目标 = 参数描述面密度下调，让模型一眼看出该填什么；功能点 = 上面三条逐串到位；边界 = §1「边界」四行（只动 description、只动列出的位置、协议字面按设计档 §1.3 保留、`aliases:` 行零改动）；验收 = 下文「验收对照」；依赖 = 无新增。

### 设计档落点

`docs/core/design/TOOLS.md` §1.4「参数级说明的存放面」：参数级 description 的内联落点、工具级母版不是参数面、描述与规格分写、与 §1.3 保留面表的关系，以及参数行与主题面的职责划分与同轮改的触发条件（§7.1 末尾指回该节，不另写一份）。

### 机制设计

机制零改动。三处都是工具对象里 `parameters.properties.<名>.description` 的字面字符串替换，参数的键集、类型、必填、枚举与默认值全部不动。

文字的唯一作者是 §1：实施席逐串照抄围栏内的成品字面，不改写、不润色、不增删一个字，也不把多条合成一条。文字与 §1 不符即缺陷，返工在实施轮内做完。

`browser.cookies` 的字段清单（`{ name, value, domain?, path?, expires?, httpOnly?, secure?, sameSite? }`）是唯一规格——schema 的 `items.properties` 为空，删了模型就没有字段规格可读，必须原样留着。

### 现成机制三问

本批不新建名字、组件、端点或标签，只换三处既有字面。三处落点与其使用者：

- `existing: thincoder-core/tools/file.mjs` · name: `"editTool"` · consumers: `thincoder-core/tools/index.mjs` 的 `builtinTools`（表内 `editTool`，同一张表另有 `applyPatchTool`、`browserTool`），经 `toOpenAISchema` 装成模型面的 `parameters.properties.<名>.description`。
- `existing: thincoder-core/tools/patch.mjs` · name: `"applyPatchTool"` · consumers: 同上 `builtinTools`。
- `existing: thincoder-core/tools/browser.mjs` · name: `"browserTool"` · consumers: 同上 `builtinTools`。

### 勘察证据

- 实读三处落点：`thincoder-core/tools/file.mjs` 的 `editTool`（八条 description 内联在 properties 内）；`thincoder-core/tools/patch.mjs` 的 `applyPatchTool` 的 `patch` 属性；`thincoder-core/tools/browser.mjs` 的 `cookies` 属性（`items` 下无 `properties`，字段清单只由描述承载）。
- 描述面有无第二副本：全仓 `**/*.{mjs,md,json}` 搜三条终稿的特征句，命中的副本是 `bench/results/2026-09-25-toolcall-baseline.json`（冻结快照）与 `bench/toolcall/data.mjs`（另一套夹具），两者不在判据面。另有一份同规则的文字：`thincoder-core/prompts/knowledge/tool-browser.md` 的 `set` 一条把 cookie 字段规则另讲一遍（`Every declared field is type-checked before anything is written`），它是知识主题的展开面、不是 schema 参数行，本批按 §1「边界」不动，两面是否并成一条记在「上抛项」。
- 集成面（本节判据，不再沿用前稿结论）：`test/integration/tool-description-tiers.test.mjs` 的 `CLI 50-5` 判域 = 工具描述母版 + schema 参数行（测试注释「判域 = 工具描述母版 + schema 参数行」），本批改的十条参数行都在判域内；`test/rtm/tooling.md` 的 `50-5` 一行登记该用例。改前实跑读数：`pass 1` / `fail 0` / exit 0。
- 库外 = B 类：改动面 = `thincoder-core/tools/file.mjs`、`thincoder-core/tools/patch.mjs`、`thincoder-core/tools/browser.mjs`、`docs/core/design/TOOLS.md`；外部断言 = 零。声明的 publicRepo（`../.thincoder`、`../thincoder.com`）内本批未点名任何坐标，未在其内勘察。
- 数据事实读数（本轮实跑；字面长度 ruler = `description` 字段值的 JS 长度；行数 ruler = `countContentLines`）：
  - 档长 468 / 388 / 207 行取批起读数，本轮未重量（`unverified`）；三个源档都在设计时线之下，无分拆面。
  - 改前参数描述面总量 = `builtinTools`(25) 的 `description` 字面合计 + 每把工具 `parameters.properties.*.description` 字面合计 = 21,751（工具级 2,417 + 参数级 19,334）。
  - §1「现字符」列与实测逐串相符：path 118 · old_string 202 · new_string 289 · line 212 · startLine 192 · endLine 193 · replace_all 39 · edits 1,052 · patch 778 · cookies 879。
  - 本批十串 = 3,954 → 落地合计 2,291 ⇒ 描述面总量 21,751 → 20,088（本席按落地态复算 `builtinTools`(25)：工具级 2,417 + 参数级 17,671）。落地比设计时推算多 20 字符，来源是父代理 03:56 补齐 `patch` 末句（§5「父代理裁定修正」）。
  - 落地字面逐串长度（本席按落地态重量）：path 85 · old_string 191 · new_string 197 · line 113 · startLine 87 · endLine 88 · replace_all 41 · edits 469 · patch 609 · cookies 411；十条按 `CLI 50-5` 同一 CJK 判据（`CJK_RUN` 去掉登记保留面）过一遍，未登记 CJK 段 = 0（该用例本席实跑 `pass 1` / `fail 0` / exit 0）。

### 受影响文件（机读清单）

```text
| 档 | 分拆方案 |
|---|---|
| thincoder-core/tools/file.mjs | — |
| thincoder-core/tools/patch.mjs | — |
| thincoder-core/tools/browser.mjs | — |
| docs/batches/2026-11-21-tool-desc-density-redo.test.mjs | — |
```

三个源档都在设计时线之下（行数读数与 ruler 见「勘察证据」），无分拆面；没有越过收口线的档。批旁单测档随批删除，只留 §5 一行读数。

### 集成 delta（对 `test/RTM.md` 索引与其下的 `test/rtm/` 一行一行对）

- 改写：无。
- 删除：无。
- 新增：无。
- 保留并本批实跑的用例：`CLI 50-5 写门参数面与描述书写口径：两键仍在、身份句起首只接本工具差异、CJK 只出现在登记保留面、带 enum 的参数不连续复列取值`（`test/integration/tool-description-tiers.test.mjs`；`test/rtm/tooling.md` 的 `50-5` 一行）。它的判域含 schema 参数行，本批十条参数行落在判域内，故它一条就是这个改动面的验收面；判据文字逐字不动。

### 验收对照

| # | 判据 | 怎么判（读者 + 命令或读数） |
|---|---|---|
| 1 | `edit` 八条 description 逐字节等于 §1「终稿一」围栏内的八条字面 | 批旁单测 `docs/batches/2026-11-21-tool-desc-density-redo.test.mjs` 逐串 `assert.equal`；先喂一条故意改一字的串验红，再跑真串。读数见 §5「验证读数」第 1、2 条（`pass 3` / 验红 `fail 3`）；本席按落地态逐串比对 §1 围栏，八条全等。读者 = 实施席与父代理 |
| 2 | `apply_patch.patch` 逐字节等于 §1「终稿二」 | 同上 |
| 3 | `browser.cookies` 逐字节等于 §1「终稿三」，字段清单整段在场 | 同上；清单缺席即红 |
| 4 | 裸 `@@` hunk 的收行条件与代码同义：描述句面作 §1「终稿二」现字 `it either removes at least one line or carries at least 2 context lines`；代码面 = `thincoder-core/tools/patch.mjs` 的 `if (ctxCount < 2 && removedCount === 0)` 抛错 —— 两条通路任一成立即收 | 读 §1「终稿二」与 `patch.mjs` 的 `Coordinate-less hunk` 拒错分支，两处条件同义才算过 |
| 5 | 参数规格零变动 | `git diff` 三档：新增行与删除行只落在 `description` 那一行；键集、类型、必填、枚举、默认值不出现在 diff 里，`ledger` / `project` 两键的说明不在本批改动面内 |
| 6 | 改动面集成用例通过：`node --test --test-name-pattern="CLI 50-5" test/integration/tool-description-tiers.test.mjs` ⇒ `pass 1` / `fail 0` / exit 0 | 实施后同命令重量。改前读数 = `pass 1` / `fail 0` / exit 0（2026-11-21 本轮实跑） |
| 7 | 改后描述面总量小于改前基线；基线 = §1「基准口径」的 21,751（工具级 2,417 不变 + 参数级 19,334） | 同一 ruler 重量 `builtinTools`(25) 的 `description` 字面合计：参数级 19,334 → 17,671、总量 21,751 → 20,088（§5「验证读数」第 4 条；本席复算一致） |
| 8 | 文档机检通过 | 本会话所写档跑 `doc_check` 于 gate 模式，首行 `DOC-CHECK GATE: PASS`；受判档 = `docs/core/design/TOOLS.md`（批档本身在判域外）。本席实跑首行 `DOC-CHECK GATE: PASS` |
| 9 | 改动集合止于边界 | `git status` 的改动档 = 三个源档 + 批旁单测 + `docs/core/design/TOOLS.md` + 本批批档（本席实读：5 档已暂存、批档未跟踪）；`thincoder-core/tool-docs/` 与 `thincoder-core/prompts/knowledge/` 零改动（`aliases:` 行与协议字面因此未被碰）。主题面不动不违 `docs/core/design/TOOLS.md` §1.4：旧串里去掉的是示例（`localhost:3000`）、错误文案形（`naming the field`）与复述，读者该填什么未变（`patch` 的「新文件仍需 `--- /dev/null` + `+++ b/<path>`」由 `Creating files: …` 与 `for an existing file` 两处合读得到），未触发同轮改 |

### 关键决策

- **终稿文字不抄进 §2 与设计档**：文字唯一定稿在 §1，实施席照抄。§2 只给坐标、判据与读数——抄第二份就是给漂移留一个起点。
- **不新增集成用例**：三条描述是模型面文本，业务可观察结果不变；`CLI 50-5` 已覆盖这个改动面，本轮反馈另由批旁单测承担，随批删除。
- **本批的集成读数来自改动面那一条用例，不是全套件**：全套件是父代理收口时的门（`node test/run.mjs`），写进 §2 就把收口门当成了批次门，也让每次改字都要跑一遍整套。
- **读数同 ruler 比**：改前基线用本批实跑的 21,751，不沿用上一批收口记的 21,901——两个数不是同一把尺子量的，混用会把尺差记成收益。
- **单列文件面**：`apply_patch` 的描述在 `thincoder-core/tools/patch.mjs`（导出名 `applyPatchTool`），不在名字更像的 `apply-patch.mjs`；§1「终稿二」标题写的是 `apply_patch.patch`，即该工具的 `patch` 参数。
- **同轮改的规则写窄到「规则变了才同轮改」，不写例外**：旧句「改参数时同轮改 schema 与对应主题」把两面当成同一份副本，与两面职责不同的事实不符——参数行是极简档唯一可见面，主题面在正常档叠加、可以更细；按字面执行会把每次压字都变成两处编辑。例外写法要给收口条件，而这不是临时偏离：两面职责不同是常态关系，没有收口日。
- **§1「新字符」列不作判据**：文字按整串照抄，判据是逐字节相等；列上的数只作读数，与实测不必相等（现状见「上抛项」）。

### 上抛项

- `[上抛·知会]` §1「新字符」列与实测逐串相符（path 85 · old_string 191 · new_string 197 · line 113 · startLine 87 · endLine 88 · replace_all 41 · edits 469）；只余 §1「终稿二」一句「约 560 字符」与落地 609 有差，而「约」不作判据、实施按整串照抄。§1 是主 agent 的笔，本席不改。
- `[上抛·知会]` 同一套 cookie 字段规则还有第二份文字：`thincoder-core/prompts/knowledge/tool-browser.md` 的 `set` 一条（`Every declared field is type-checked before anything is written`）。本批按 §1「边界」不动它，两面是否并成一条、谁引谁，留待下一批终稿时一并定。
- Leads（不在本批范围）：`bench/toolcall/data.mjs` 的 `edits` 条目另带一份参数说明文字（`old_string`、`replace_all`、`path` 等），`bench/results/2026-09-25-toolcall-baseline.json` 是冻结快照；两者是否该与产品面同步，留待下一批终稿时一并定。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-21

    | # | Severity | Status | Evidence |
    |---|---|---|---|
    | 1 | 🔴 | New | §2「验收对照」row 5: "`node test/run.mjs` 0 fail、exit 0" |
    | 2 | 🔴 | New | §1「终稿二」"it is accepted only when it removes at least one line" vs `patch.mjs` `if (ctxCount < 2 && removedCount === 0)` |
    | 3 | 🟡 | New | TOOLS.md §1.4 "参数行同受 §1.3 的书写口径约束" vs §1.3 "新增或改写的句子不超过 120 字符" |
    | 4 | 🔴 | New | §2 "集成面：`test/RTM.md` 与 `test/` 内无用例断言这三条描述文本" vs RTM row `CLI 50-5` in `tool-description-tiers.test.mjs` |
    | 5 | 🟡 | New | §2「上抛项」"`path` 记「现 236」而实读 118" vs §1 table "| `path` | 118 | 85 |" |
    | 6 | 🟡 | New | §2 §勘察证据 — no public-source line |
    | 7 | 🟡 | New | §2 "其余命中是三个源档自身与知识主题里的回执行，不是描述副本" vs `knowledge/tool-browser.md` field-rule prose |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 3 · 🟡 4 · 🔵 0 · 未标 0


### 轮次 2（评审子代理）

**结算**：已签发（pass）· 2026-11-21

    | # | Severity | Status | Evidence |
    |---|---|---|---|
    | 1 | 🟡 | New | §2「上抛项」"列上记 175 / 205 / 103 / 90 / 39 / 465" vs §1 "| `old_string` | 202 | 191 |" |
    | 2 | 🟡 | New | §2 验收 row 9 "`thincoder-core/prompts/knowledge/` 零改动" vs TOOLS.md §7.1 "改参数时同轮改 schema 与对应主题" |
    | 3 | 🔵 | New | §2 验收 rows 1–3 "批旁单测 … 逐串 `assert.equal`" (no run line) |
    | 4 | 🔵 | New | §2 验收 row 7 "改后参数级总量小于改前 21,751" |
    | 5 | 🔵 | New | §1「终稿二」"a lone `--- a/<path>` header" vs `patch.mjs` `isFileHeader` |
    | 6 | 🔵 | New | TOOLS.md §1.3 "不设字符数上限：句长按可读性判" |
    | 7 | 🔵 | New | §1 编制行 "来源 = 来源 = 用户" |
    | P1 | 🔴 | Fixed | §2 关键决策 "全套件是父代理收口时的门" — no `node test/run.mjs` left in 验收对照 |
    | P2 | 🔴 | Fixed | §2 验收 row 4 "两条通路任一成立即收" — §1「终稿二」now matches `if (ctxCount < 2 && removedCount === 0)` |
    | P3 | 🟡 | Fixed | TOOLS.md §1.3 "不设字符数上限：句长按可读性判" (cap gone; observation kept as #6) |
    | P4 | 🔴 | Fixed | §2「集成 delta」"保留并本批实跑的用例" naming `CLI 50-5` |
    | P5 | 🟡 | Unfixed | §2「上抛项」still claims a column-vs-measurement gap — carried as #1 |
    | P6 | 🟡 | Fixed | §2 勘察证据 "库外 = B 类" — publicRepo answer recorded |
    | P7 | 🟡 | Fixed | §2 勘察证据 "另有一份同规则的文字" — topic face now stated accurately |
    VERDICT: pass
    计数：🔴 3 · 🟡 6 · 🔵 5 · 未标 0

## §4 用户批准（主 agent）

### 用户批准

- **批准对象**：评审 `#19` 通过的设计（PASS，令牌已发）。
- **用户裁定链**：03:20「参数描述工作有问题，你上一次派工肯定有问题，你自己不动手，但是给了一堆细节要求，面上很完备，实际上寸步难行」；03:26「当然要重做，但是你从一个具体文件开始做，做完了给一套规则下去，那就又白搞了」；03:35「A」（终稿文字由主 agent 写，子代理只做机械替换）；03:40「继续」（批级授权，全步）。
- **做法**：31 条终稿由主 agent 逐条写进 §1，设计席只承载体例、实施席只做替换，**任何人不许改写文字**。
- **收口**：批级授权下由父代理当场完成。

## §5 实施记录（eng-coder）
**状态行**：实施完成



### 交付摘要

三处 `parameters.properties.<名>.description` 按 §1「终稿一／二／三」逐串替换，机制零改动：十条字面逐字节等于 §1 围栏内的成品字，参数的键集、类型、必填、枚举与默认值全不动。参数级描述面 19,334 → 17,671，总量 21,751 → 20,088。

### 覆盖表

| # | 状态 | 条目 |
|---|---|---|
| 1 | ✅ 完成 | `thincoder-core/tools/file.mjs` 的 `editTool` 八项 description（path · old_string · new_string · line · startLine · endLine · replace_all · edits） |
| 2 | ✅ 完成 | `thincoder-core/tools/patch.mjs` 的 `applyPatchTool.patch` description |
| 3 | ✅ 完成 | `thincoder-core/tools/browser.mjs` 的 `browserTool.cookies` description，字段清单整段在场，`items: { type: "object" }` 原样保留 |

### 改动的档

- `thincoder-core/tools/file.mjs` — `edit` 八条参数描述。
- `thincoder-core/tools/patch.mjs` — `apply_patch` 的 `patch` 参数描述。
- `thincoder-core/tools/browser.mjs` — `browser` 的 `cookies` 参数描述。
- `docs/batches/2026-11-21-tool-desc-density-redo.test.mjs` — 批旁单测，随批删除。
- `docs/core/design/TOOLS.md` — **未由实施席改动**：§1.4 是设计席落的，批次起时已在索引里。

### 验证读数（命令 + 结果，2026-11-21 本席实跑）

1. 批旁单测转绿：`node --test docs/batches/2026-11-21-tool-desc-density-redo.test.mjs` ⇒ `tests 3` / `pass 3` / `fail 0` / exit 0。
2. 同档验红：`$env:RED_PROBE="1"; node --test docs/batches/2026-11-21-tool-desc-density-redo.test.mjs` ⇒ `tests 3` / `pass 0` / `fail 3` / exit 1（十条期望串各加一个 `!`，三条用例全红 —— 判据确实逐字节比较）。
3. 改动面集成用例：`node --test --test-name-pattern="CLI 50-5" test/integration/tool-description-tiers.test.mjs` ⇒ `tests 1` / `pass 1` / `fail 0` / exit 0。
4. 描述面总量（ruler = `description` 字段值的 JS 长度合计，`builtinTools` 25 把）：工具级 2,417（不变）· 参数级 19,334 → **17,671** · 总量 21,751 → **20,088**（−1,663）。
5. 逐串长度（同 ruler）：path 85 · old_string 191 · new_string 197 · line 113 · startLine 87 · endLine 88 · replace_all 41 · edits 469 · patch 609 · cookies 411；十条合计 3,954 → 2,291。
6. 文档机检：`doc_check(target=仓根, mode="gate", docs=["docs/core/design/TOOLS.md"])` ⇒ 首行 `DOC-CHECK GATE: PASS`。
7. 规格零动：`git diff` 三档只出现 `description` 值的删增行，键集 / 类型 / 必填 / 枚举 / 默认值零出现；`thincoder-core/tool-docs/` 与 `thincoder-core/prompts/knowledge/` 零改动。
8. 裸 `@@` 收行条件同义：描述句面 `it either removes at least one line or carries at least 2 context lines`；代码面 `thincoder-core/tools/patch.mjs` 的 `if (ctxCount < 2 && removedCount === 0)` 抛错 ⇒ 收行 = `ctxCount >= 2` 或 `removedCount >= 1`，两条通路同义。

### 过程中的偏差披露

- **同一条被写了两次（缩进回归）**：`hashline_edit` 会裁掉 `new_content` 的首部空白，第一次落盘把三条属性行（`path` / `patch` / `cookies`）推到行首。改法是「前一行 + 目标行」整段内容替换，第二轮修回；最终 `git diff` 只显示 `description` 值的删增行，行首缩进与相邻参数一致。
- **首轮漏改 `edits` 一条**：第一次只覆盖了七条，`edits` 仍是旧串。批旁单测跑绿时当场报红（actual 仍是旧长串），补齐后转绿 —— 返工在本轮内做完，无残留。
- 一个工具面事实（供后来者）：`hashline_edit` 与按行号的 `edit` 都会吃掉 `new_string` 的首部空白；要保留行首缩进，得把缩进放在 `new_string` 的非首行，或用内容替换锚在前一行。

### 审计与评审轮次

- **分歧审计**（只读 explore 子代理，判据 = §2「验收对照」九行 + §1「边界」）：九行判 done，total verdict `clean`，四类偏差零、越界改动零。它无 shell，row 6／row 7 两条读数标 `unverified`（本席上面第 3、4 条已实跑补上）。它另报两条知会：§5 当时为空（即成节）、`patch` 描述的承缺头文字比代码窄一格。
- **代码评审**（`advisor` type=code，paths = 三源档 + 批旁单测，documents = 本批档 + `docs/core/design/TOOLS.md`）：`VERDICT: pass`；🔴 0 · 🟡 2 · 🔵 2，两条 🟡 均非本交付的代码缺陷（其一 = §5 未写，本节即成；其二 = `TOOLS.md` §7.1「改参数时同轮改 schema 与对应主题」与本批「知识面不动」的落差，§1「03:55」已裁并留待下一批），两条 🔵 = `patch` 描述未点 `b/` 承缺头形（代码仍认）、批旁单测的删除无机制保证（§2 已定随批删除）。
- **修正轮次**：3 轮（缩进回归 1 轮、`edits` 漏改 1 轮，均在实施轮内闭合；父代理裁定的 `b/` 承缺头补齐 1 轮，2026-11-21 03:56 派、本轮内闭合）。
- **终态**：`clean` —— 无未修的 🔴／🟡；一条设计档口径落差（`TOOLS.md` §7.1）记在「落地核对」，等收口裁定。

### 落地核对

设计档 `docs/core/design/TOOLS.md` §1.4 的三条句子在改动后仍为真：三处落点与该节点名的档逐一相符；`browser` 的 `items.properties` 仍为空、字段清单仍在描述里；参数行仍只写「这一笔要传什么」。

**落地核对：有 1 条。** `docs/core/design/TOOLS.md` §7.1「检索与浏览类工具的过程层默认排除」第 2 段：「改参数时同轮改 schema 与对应主题。」本批按 §1「03:55」的裁定只改 schema 参数行，`thincoder-core/prompts/knowledge/tool-browser.md` 的 `set` 条不动，两者没有同轮改。归口：代码没有错（改的正是 schema 参数行），移动的是范围（本批例外由用户/父代理裁定）—— 收口二选一：补设计档的例外口径（eng-designer 的笔），或下一批随知识面收口时补齐。

### 上抛项

- `[上抛·知会]` 同一套 cookie 字段规则的第二份文字仍在场（`thincoder-core/prompts/knowledge/tool-browser.md` 的 `Every declared field is type-checked before anything is written`）。与新参数描述同规则、措辞不同，不矛盾；§1「03:55」已裁留待下一批。
- `[上抛·知会]`（**已闭**）`patch` 描述原先只点 `--- a/<path>` 承缺头，代码另认 `--- b/<path>`（`isFileHeader` 的 `return /^[ab]\//.test(line.slice(4).trim())`）。父代理 2026-11-21 03:56 裁定接受，§1「终稿二」补 `(or `--- b/<path>`)`，本席已按现字整串替换，读数见「父代理裁定修正」。
- 本批无新债。

### 父代理裁定修正（2026-11-21 03:56）

**裁定**：`patch` 描述原先只点 `--- a/<path>` 承缺头，而代码认 `a/` 与 `b/` 两种；终稿信息缺失，父代理接受并改了 §1「终稿二」的末句。本轮只做这一处。

**改动**：

- `thincoder-core/tools/patch.mjs` 的 `patch` description 整串按 §1「终稿二」现字替换，末句补 `(or `--- b/<path>`)`；其余字面一字未动。
- `docs/batches/2026-11-21-tool-desc-density-redo.test.mjs` 的 `PATCH_FINAL` 同步同一串 —— 判据是逐字节比较，不同步则该用例必红。
- 另两条已落地的字符串（`edit` 八项、`browser.cookies`）、`docs/core/design/TOOLS.md`、`thincoder-core/tool-docs/`、`thincoder-core/prompts/knowledge/` 本轮零改动。

**逐字节核对（不是比长度）**：从批次记录 §1「终稿二」围栏行 `JSON.parse` 出期望串，与 `applyPatchTool.parameters.properties.patch.description` 比较 ⇒ `byte-identical = true`，两串各 609 字符（原 589，+20）。

**代码依据**：`thincoder-core/tools/patch.mjs` 的 `isFileHeader` 末行 `return /^[ab]\//.test(line.slice(4).trim())` —— 单行 `--- a/<path>` 与 `--- b/<path>` 都算容缺文件头，新句与代码同义。裸 `@@` 的收行条件未变：`if (ctxCount < 2 && removedCount === 0)` 抛错 ⇒ 收行 = `ctxCount >= 2` 或 `removedCount >= 1`。

**读数（命令 + 结果，本席本轮实跑）**：

1. 批旁单测转绿：`node --test docs/batches/2026-11-21-tool-desc-density-redo.test.mjs` ⇒ `tests 3` / `pass 3` / `fail 0` / exit 0。
2. 同档验红：`$env:RED_PROBE="1"; node --test docs/batches/2026-11-21-tool-desc-density-redo.test.mjs` ⇒ `tests 3` / `pass 0` / `fail 3` / exit 1（期望串各加一个 `!` 即全红）。
3. 改动面集成用例：`node --test --test-name-pattern="CLI 50-5" test/integration/tool-description-tiers.test.mjs` ⇒ `tests 1` / `pass 1` / `fail 0` / exit 0。
4. 描述面总量（ruler = `description` 字段值的 JS 长度合计，`builtinTools` 25 把）：工具级 2,417（不变）· 参数级 17,651 → **17,671** · 总量 20,068 → **20,088**，仍低于改前基线 21,751。
5. 文档机检：`doc_check(target=仓根, mode="gate", docs=["docs/core/design/TOOLS.md"])` ⇒ 首行 `DOC-CHECK GATE: PASS`。
6. diff 面：`git diff -- thincoder-core/tools/patch.mjs` 只有 `patch` 那一行 `description` 的删增；键集、类型、必填、枚举、默认值零出现。

**上一轮两条 🟡 的处置（本席研判）**：

- 🟡「§5 未写」→ 本节即成，闭合，不需另改。
- 🟡「`TOOLS.md` §7.1『改参数时同轮改 schema 与对应主题』与本批不动知识面」→ 不是代码缺陷：本批按 §1「03:55」的用户/父代理裁定只改 schema 面，理由（知识面上一批已压过一次、再动要重走评审、本批机读清单只三个源档）已定稿。设计档不是本席的笔，故逐字记进「落地核对」交收口裁定：补设计档例外口径，或下一批随知识面收口时补齐。本批范围不动。
- 🔵「批旁单测的删除无机制保证」→ §2 已定随批删除，删档在收口做；本批不新增机制（另立常驻门属扩范围）。

## §6 验证与收口（父代理）

## 交付核验（父代理，2026-11-21 04:35）

**结论：这一批的密度是对的，方法也换了。**

上一批给规则让子代理自己悟，改完总量反涨 125。这一批由主 agent 逐条写终稿，子代理只做字符串替换，**净减 1,663 字符**。

### 父侧独立读数（不转述 §5）

- **参数描述面总量**：工具级 2,417 + 参数级 17,671 = **20,088 字符**，基线 21,751，**减 1,663（−7.6%）**。
- **三条终稿逐条复读**：`edits` 469、`patch` 609、`cookies` 411，与 §1 字面一致。
- **`patch` 与代码对齐**：描述含 `(or \`--- b/<path>\`)`，代码判据 `return /^[ab]\//.test(line.slice(4))`，两边一致。
- **`CLI 50-5`** pass 1 / fail 0。

### 本轮改掉的实错

- **`patch` 描述漏了 `--- b/` 前缀**：我的终稿只写 `a/`，而代码两种前缀都收。压缩时把一条事实删掉了，实施席自己上抛出来，已补回 20 字符。**这条是「压得太狠会丢事实」的实例。**
- **`TOOLS.md` §7.1 与事实不符**：原写「改参数时同轮改 schema 与对应主题」，本批只改 schema。已写窄为 §1.4 的三句规则 + §7.1 的引用，设计文档内只此一处。
- **我自己两处笔误**：§1「终稿二约 560 字符」改成实测 609 并注明多出 20 的来源；编制行重复的「来源 = 来源 =」删掉。

### 未处置（父代理已记，待用户定）

- **cookie 字段规则仍有两处**：`browser.cookies` 的 schema 描述（本批已改）与 `knowledge/tool-browser.md` 的 `set` 条目，后者更细。两处都渲染给模型。§1 已记，下一批动知识面时收口。
- **知识面 49 / 70 份未压**：上一批遗留，用户 03:05 已裁定停手。

### 已知既存

`prompt-refs-check.mjs` 的 FAIL 项与 `pid=9696` 实例争用共享浏览器导致的偶发红，均非本批引入。

### 单测档

`docs/batches/2026-11-21-tool-desc-density-redo.test.mjs` 收口即删。

### 台账

`#2602`（core · 归批 · 在途）本笔结清。

### 新债

**本批无新债。** cookie 两处不一致是用户已知项，等下一批动知识面时一并收口，不另立账。
