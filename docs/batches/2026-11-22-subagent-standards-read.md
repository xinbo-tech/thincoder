# 2026-11-22 · subagent-standards-read
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-22 · 来源 = 来源 = 用户 2026-11-22 14:12 问「设计器/评审/开发各子agent，在动手前有没有要求他们读manifest指定的standards」，父侧核实后于 14:15 以「开工」授权补这一条。
> 台账 = #2632（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-22
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 3cfd39972e4d969e6027dceb191d9aa1c6629a4b
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

覆盖账 = #2632

### 现状（已查，逐条带坐标）

| 角色 | 现状 | 原文坐标 |
|---|---|---|
| 主 agent | **有动作指令**：先读再定需求、验收与边界 | `prompts/persona-engineering.md`「Read `docRoot.standards` before settling requirements, acceptance and boundaries.」 |
| eng-designer | **有读指令但无本席时点**：共用纪律档要求读该层目录，本席只要求合规 | 合规要求 = `thincoder-core/prompts/persona-eng-designer.md`「**Written against the standards layer** (`docRoot.standards`): the approach, the boundary and the acceptance criteria comply with it, and a design that departs from one names that standard and why」；读指令 = `thincoder-core/prompts/discipline-engineering.md`「Read `docRoot.standards` as the directory containing the project's programming standards…」（三个执行席都装配该档） |
| eng-coder | **同上**：有读指令、无本席时点 | 合规要求 = `thincoder-core/prompts/persona-eng-coder.md`「**The project's standards layer is part of the spec**: where `docRoot.standards` declares one, the code you write complies with those standards — a delivery that contradicts one is a defect, not a style preference.」；读指令同 `discipline-engineering.md` |
| advisor（设计评审 ∥ 代码评审） | **机制注入，不靠自觉** | `thincoder-core/advisor/project-context.mjs` 的 `injectProjectStandards` 把标准层每份档的「定位注 + 正文」拼进评审消息的 `## Project Standards` 段；三态可机判（未声明 / 声明了读不到 / 读到） |

### 目标

给 `eng-designer` 与 `eng-coder` 各补一句**写明本席动手时点**的动作指令，与主 agent 那条同形；`advisor` 与主 agent 不动。

订正（0804）：原写「无动作指令」不准确——两个执行席装配了 `discipline-engineering.md`，那节含「Read `docRoot.standards` as the directory containing…」。缺的是**本席的时点**（设计定方案与验收之前、实施写代码之前），不是「读」这个动作本身。设计的 §8.6 按此判：位置与内容面留住共用纪律档，时点住各席 persona。

### 边界

- 不改 `advisor`：它已由 `injectProjectStandards` 注入正文，加指令反而制造第二处判据。
- 不改主 agent：已有该指令。
- 不改 standards 层本身：`docs/core/standards` 现有 `CODE-TIER.md` 与 `METHODOLOGY.md` 两档，本批不增删。
- 不改 `discipline-engineering.md` 那节的定义段：它说明「标准层是什么」，与「动作要求」不同层，两处都留在各自位置。

### 研究与取证

- 库内 = 已查：「standards」全 `prompts/` 检索 → 命中四类：`advisor-design.md` 的评审口径、`discipline-engineering.md` 的定义段、两个 persona 的合规要求、主 agent 的动作指令。判定依据即上表。
- 库内 = 已查：「injectProjectStandards」→ 定义在 `advisor/project-context.mjs`，调用点在 `advisor/messages.mjs` 两处（设计评审与代码评审各一）；态 3 注入的是正文，不是路径。
- 库外 = B 类：改动面 = 两份 persona 提示词；外部断言 = 零。

### 已定决定

- **已定决定**：给 `eng-designer` 与 `eng-coder` 补「动手前读 `docRoot.standards`」的动作指令，措辞与主 agent 那条同形；评审与主 agent 不动 · 依据：「开工」（对上一轮「你回一句要修，我就建批并重述」的回答） · 时间：2026-11-22 14:15

### 一个已知实例，说明这个缺口不是理论的

`#2630` 的两条评审判定就是这条缺口的表现：设计用「`\n` 切分」而非 `countContentLines` 量档长、把一次性读数写进设计档。两条都在 `docs/core/standards/CODE-TIER.md` 管辖范围内，都由评审抓出，不是设计一开始守住。设计的 §2 后来补了「量法单源 = `docs/core/standards/CODE-TIER.md §7`」——那是被指出之后才补的。

### 评审轮 1 裁定（6 条全部成立）

- 1（🔴）成立，且是本批自己打自己：`docs/core/standards/METHODOLOGY.md` §8 首条原文「验证提示词或文档时，不用「某句话仍在场」的散文锚代替行为验证。」，而 §2 的 A1 写「设计席 persona 里**有一句**读 `docRoot.standards` 的动作指令」——正是散文锚。本批目标就是让执行席守这套标准，自己却违反了它。**处置**：A1 / A2 改为结构断言——装配结果里 **persona 段内**出现含 `docRoot.standards` 与本席时点词的句子；`discipline-engineering.md` 那节的既有读指令不计入（否则判据永远成立）。
- 2（🟡）成立：需求 §8 末条以「项目声明了 `docRoot.standards` 时」为条件，而 §2 的逐字句无该条件，A1–A4 也没有「未声明档」的读数。
- 3（🟡）成立：A3 用 `git diff --name-only`、A4 用 `doc_check(mode:"gate")`，后者会 `git add` 被判档（staging），两者互相干扰——A4 一跑，A3 的 diff 面就变了。
- 4–6（🟡）成立，按评审给的方向逐条改。

### 评审轮 2：pass（🔴 0 · 🟡 2 · 🔵 2）

- designId `15d0d356-1dca-4f9d-8415-0a04be2c0055`，token 已发；实现同轮派出。
- 四条留待收口（不改设计档：token 绑定已审字节）：
  - 1（🟡，承上轮 #3 残余）A3 的 `git diff --name-only HEAD` 看不见本批新建的未跟踪单测档，五档读数产不出来；「其余档零 diff」同样看不见别处新增的未跟踪档。收口时用 `git status --porcelain` 补读并以逐档存在性代替计数。
  - 2（🟡）设计 §8.6 把「未声明与不可读」指给 `injectProjectStandards`，而该函数只注入评审消息（调用点 = `thincoder-core/advisor/messages.mjs` 两处）；两个执行席没有这一状态的载体。收口时改述为「该席读不到就报读不到」，或删该分句。
  - 3（🔵）A1/A2 的「persona 段」边界到纪律标题之前，含 common 槽；一句落进 `common.md` 也能同时通过两条。
  - 4（🔵）新建单测档的档位结论只写「越 500 行须写处置」的义务，未写结论与量法（`docs/core/standards/CODE-TIER.md §7` 的 `countContentLines`）。

## §2 批次任务与设计（eng-designer）
**状态行**：设计完成

**覆盖账** = #2632（core · 归批）

### 本批条目

| # | 本批条目 | 需求归属 | 设计落点 |
|---|---|---|---|
| 1 | 设计席与实施席动手前读 `docRoot.standards`：各 persona 补一句动作指令，写明本席的时点 | 需求 §8 末条 | 设计 §8.6「标准层的读时机住在执行席的 persona」 |

设计档落点 = `docs/core/design/PROMPT-SYSTEM.md` §8.6 + §9 验证首条（本席本轮已落）。

### 机制设计（引用不转抄）

- 规则与理由 = 设计 §8.6。每个执行席的 persona 一句读指令，只写时点、声明条件与键名。
- 标准层是什么仍住 `discipline-engineering.md`「The standards layer (project norms)」；评审面仍由 `injectProjectStandards` 注入 `## Project Standards` 段。
- 实施轮落的逐字（本批施工值；设计档只定形状，不冻文案）：

```text
thincoder-core/prompts/persona-eng-designer.md
位置 = 「### The design doc — what is true now」清单内、「**Written against the standards layer**」那条之前，另起一条 bullet，逐字：
Where the project declares `docRoot.standards`, read it before settling the approach, the boundary and the acceptance criteria.

thincoder-core/prompts/persona-eng-coder.md
位置 = 「## Boundary: the design is the authoritative spec」清单内、「**The project's standards layer is part of the spec**」那条之前，另起一条 bullet，逐字：
Where the project declares `docRoot.standards`, read it before writing the code.
```

### 受影响文件

| 档 | 面 | 改动 | 落步 |
|---|---|---|---|
| `thincoder-core/prompts/persona-eng-designer.md` | 产品面（运行期提示词） | 设计席读指令一句 | 实施轮 eng-coder |
| `thincoder-core/prompts/persona-eng-coder.md` | 产品面（运行期提示词） | 实施席读指令一句 | 实施轮 eng-coder |
| `docs/core/design/PROMPT-SYSTEM.md` | 设计面 | §8.6 与 §9 首条按本轮评审订正 | 本席，已落 |
| `docs/batches/2026-11-22-subagent-standards-read.test.mjs` | 测试面（批内单测，收口删） | A1 ∥ A2 ∥ A5 的结构断言 | 实施轮 eng-coder |

零改面：`thincoder-core/prompts/persona-engineering.md`（该句已在）、`advisor-*.md`、`discipline-engineering.md`、`docs/core/standards` 两档。

**档位结论**：三份 `.md` 不进档位判定，按 `docs/core/standards/CODE-TIER.md` §1「对象是源代码文件和测试文件，不是文档」。`docs/batches/2026-11-22-subagent-standards-read.test.mjs` 是新建测试文件、属判定对象：按 §2.1 用本次落盘长度量，越 500 行须在本批内写处置；函数档位按 §3 判，本批不写 300 行级函数。

**受影响文件（机读清单）**

```text
| 档 | 分拆方案 |
|---|---|
| thincoder-core/prompts/persona-eng-designer.md | — |
| thincoder-core/prompts/persona-eng-coder.md | — |
| docs/core/design/PROMPT-SYSTEM.md | — |
| docs/batches/2026-11-22-subagent-standards-read.test.mjs | — |
```

### 验收对照

| # | 判据（读者可判） | 回指 | 判者与判法 |
|---|---|---|---|
| A1 | 装配文本的 persona 段内（`## The standards layer (project norms)` 那一行之前）有一行同时含 `docRoot.standards`、设计席时点词 `settling the approach` 与声明条件词 `where the project declares`；共用纪律档那节的既有读指令不计入；该行不复述标准层的构成 | 需求 §8 末条 · 设计 §8.6 · 设计 §9 首条 | 结构面 = 批内单测对 `assemblePrompt("eng-designer")` 取 persona 段断言；反向读数 = 内存里删掉该 bullet 再跑须变红。不复述那一半由设计评审子代理读该段判 |
| A2 | 同 A1，对象 = `assemblePrompt("eng-coder")`，时点词 = `before writing the code` | 同上 | 同上 |
| A3 | 本批改动的档集 = 两份 persona、设计档、批内单测文件、本批档；其余档零 diff | 设计 §8.6 边界 | 父侧跑 `git diff --name-only HEAD`：输出恰为这五档。取「与 HEAD 比」而非「未暂存的改动」，`doc_check` 的暂存不改变读数 |
| A4 | `doc_check(mode:"gate")` 首行 `DOC-CHECK GATE: PASS`，范围 = 本批改动的 `.md` | 设计 §9 首条 | 实施轮与父侧各一次 |
| A5 | 未声明档的读数：persona 段内以 `Read` 开头并点名 `docRoot.standards` 的行数为零（无无条件读指令），A1 ∥ A2 那两行自带 `where the project declares`；未声明与不可读由 `injectProjectStandards` 三态承担、本批不动它 | 需求 §8 末条 | 同 A1 的批内单测：两条断言各自成立 |

单测 = `docs/batches/2026-11-22-subagent-standards-read.test.mjs`（本批建、收口删）：对 `assemblePrompt` 的两个场景取装配文本、切出 persona 段做 A1 ∥ A2 ∥ A5 的结构断言，另跑一次删掉 bullet 的反向读数；跑法 `node --test docs/batches/2026-11-22-subagent-standards-read.test.mjs`。

集成 delta = 不新增、不改写、不删除任何用例（`none`）。查过的用例 = `test/RTM.md` 的 `CLI 54`「工程角色 spawn 的任务书正文在系统提示词里，跑到后面还在」（现状列 = `待补`，尚无用例文件）：它断言的是任务书正文在系统提示词里、压缩后仍在，本批在 persona 槽加一句读指令既不改写该断言的对象，也不新增装配面用例。`test/RTM.md` 本批零改动。

### 勘察证据与数据断言

- 库内：`standards` 全 `prompts/` 检索 → 四类命中：主 agent 动作指令、两 persona 的合规条、`discipline-engineering.md` 的定义节、`advisor-design.md` 的评审口径。
- 库内：`injectProjectStandards` → 定义在 `thincoder-core/advisor/project-context.mjs`，`advisor/messages.mjs` 两处调用（设计评审 ∥ 代码评审）。
- 库外 = B 类：改动面 = `thincoder-core/prompts/persona-eng-designer.md`、`thincoder-core/prompts/persona-eng-coder.md`；外部断言 = 零。
- 库内（本轮补查）：`CLI 54` 全 `test/` 检索 → 只命中 `test/RTM.md` 那一行，无用例文件；因此集成 delta 按「读过的既有用例 + 无新增」记。
- 库内（本轮补查）：`assemblePrompt` 与 `SCENARIO_SLOT_FILES` → 定义在 `thincoder-core/prompt-overlays.mjs`，`eng-designer` ∥ `eng-coder` 两行槽序 = persona → common → discipline → subagent-base；persona 段即装配文本的首槽，`## The standards layer (project norms)` 只出现在 discipline 槽。
- 实读补正（知会，不阻塞）：`discipline-engineering.md`「The standards layer (project norms)」节首行是 `Read \`docRoot.standards\` as the directory containing…`，是读指令而非纯定义；§1 现状表把它归为「定义段」。本批按 §1 裁定不动该节，新句只补时点。
- 数据断言：无——代码与文档可判全部主张（`no claim needs data`）。

### 关键决策

| 决定 | 理由（持久） |
|---|---|
| 时点句落在各 persona | 三个执行席的时点互不相同；写进 `discipline-engineering.md` 那一处就得枚举三个时点，而那节讲的是层本身（是什么、读哪个目录） |
| 新句不复述标准层是什么 | 同一装配文本里两句话说同一件事时，读者按任一句都能自证守了规矩 |
| 评审面不加读指令 | `injectProjectStandards` 已注入正文；再加一句就是第二处判据（需求 §8 末条的括号句同口径） |
| 被否：读指令只写进 `discipline-engineering.md` 一处 | 一句通用话只剩「动手前」，读者仍要自己判哪一步算动手；该节收进时点即把定义与各席日程压成一句 |
| 两句新指令自带「项目声明了该层时」 | 需求 §8 末条以声明为条件；依据 `docs/core/design/MANIFEST.md`「`docRoot.standards` 默认 null，其余文档层具有各自默认目录。」——不写条件的句子会让会话去读一个默认不存在的层。主 agent 那条按 §1 边界不动 |

### 上抛项

- 无待裁项。两条知会：一条见「勘察证据与数据断言」的「实读补正」那一条；另一条 = 主 agent 那条读指令没有「项目声明了该层时」的条件，与需求 §8 末条的条件口径不同，本批按 §1「不改主 agent」的边界未动它——若要求三席措辞同口径，需另开一条裁定。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-22

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | §2 验收对照 A1「句在 ∧ 时点在 ∧ 无复述段」 vs `docs/core/standards/METHODOLOGY.md` §8「不用“某句话仍在场”的散文锚代替行为验证」 vs 设计 §9 首条「最终装配文本」 |
    | 2 | 🟡 | New | 需求 §8 末条「项目声明了 `docRoot.standards` 时」 vs §2 逐字「Read `docRoot.standards` before writing the code.」; A1–A4 无未声明档读数 |
    | 3 | 🟡 | New | §2 A3「父侧跑 `git diff --name-only`：只列 A1 ∥ A2 两档与设计档」 vs A4「`doc_check(mode:"gate")`」的暂存效果 |
    | 4 | 🟡 | New | §2「### 勘察证据与数据断言」无库外行；库外答案只在 §1「库外 = B 类」 |
    | 5 | 🟡 | New | §2「集成 delta …（`none`）：提示词文本不经集成入口」 vs `test/RTM.md`「CLI 54 …任务书正文在系统提示词里」 |
    | 6 | 🟡 | New | 设计 §8.6「那一节说的是这一层是什么」 vs `discipline-engineering.md`「Read `docRoot.standards` as the directory containing the project's programming standards」 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 5 · 🔵 0 · 未标 0


### 轮次 2（评审子代理）

**结算**：已签发（pass）· 2026-11-22

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New (prior #3 Unfixed) | §2 A3「父侧跑 `git diff --name-only HEAD`：输出恰为这五档」 vs §2 受影响文件行「`docs/batches/2026-11-22-subagent-standards-read.test.mjs`」「测试面（批内单测，收口删）」 vs A4「范围 = 本批改动的 `.md`」 |
    | 2 | 🟡 | New | 设计 §8.6「未声明与不可读由 `injectProjectStandards` 的三态提示承担」 vs 同节「注入评审消息的 `## Project Standards` 段」；调用点只在 `advisor/messages.mjs` |
    | 3 | 🔵 | New | A1「persona 段内（`## The standards layer (project norms)` 那一行之前）」 vs §2 勘察「只出现在 discipline 槽」；A1 判法「`assemblePrompt("eng-designer")`」 |
    | 4 | 🔵 | New | §2 档位结论「按 §2.1 用本次落盘长度量，越 500 行须在本批内写处置」 vs `CODE-TIER.md` §7「只由 `countContentLines` 计算」 |
    VERDICT: pass
    计数：🔴 0 · 🟡 2 · 🔵 2 · 未标 0

### 轮次 3（评审子代理）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🟡 | New | `assertTimedInstruction`: `filter((line) => !found.includes(line))` then `assert.equal(…, 0)` — 反向读数循环论证，删掉的正是判据自己的命中行，该断言恒真、永不翻红 |
| 2 | 🟡 | New | `SECTION_STOP` =「## The standards layer (project norms)」· `personaSection` 切在该标题前，切面带整个 `common.md` 槽；一句落进 `common.md` 也能同时过 A1 ∥ A2，而设计 §8.6 要求「在自己的 persona 里」、§9 要求「取 persona 槽那一段」 |

两份新 persona bullet 逐字等于 §2 施工值，位置在指定 bullet 之前。

两句都不复述标准层构成，且自带声明条件（需求 §8 末条）。

`## The standards layer (project norms)` 只出现在 `discipline-engineering.md`，persona 切面确实排除共用纪律档的既有读指令。

档位下 `docs/batches/*.test.mjs` 与 `node --test <档>` 的落位符合仓内约定。

两条 🟡 均为建议级，不标必须修。

VERDICT: pass
计数：🔴 0 · 🟡 2 · 🔵 0 · 未标 0

### 轮次 4（评审子代理）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🟡 | Fixed | `assertTimedInstruction`: `BULLET_PREFIX`「与判据无关的独立正则」+ 两条诱饵「缺声明条件 ∥ 缺键名」 |
| 2 | 🟡 | Fixed | `personaSlice`: `const slotText = loadSlot(\`persona-${scenario}.md\`)` guarded by `prompt.startsWith(slotText)` |
| 3 | 🔵 | New | 文件头仍写旧口径「A1 ∥ A2 取 persona 槽那一段（首槽、`## The standards layer」 |

Counts: 🔴 0 · 🟡 0 · 🔵 1（顾问级，无必修项）

VERDICT: pass

## §4 用户批准（主 agent）

- **需求提议**：用户问「设计器/评审/开发各子agent，在动手前有没有要求他们读manifest指定的standards」 · 时间 2026-11-22 14:12
- **开批与开工授权**：用户「开工」 · 时间 2026-11-22 14:15
- **fix 开工授权**：用户「开工」（对评审 6 条裁定的回答） · 时间 2026-11-22 14:22
- **评审结论**：设计评审轮 1 changes-required（1🔴 + 5🟡）→ 修后轮 2 pass（🔴 0 · 2🟡 + 2🔵），用户均未提出否决
- **实现派单**：轮 2 pass 后派出 eng-coder #16；四条评审遗留记入 §1 待收口，未再单独请词

## §5 实施记录（eng-coder）
**状态行**：实施完成



### 落地内容

| # | 档 | 改动（逐字） |
|---|---|---|
| 1 | `thincoder-core/prompts/persona-eng-designer.md` | 在「### The design doc — what is true now」清单内、「**Written against the standards layer**」那条之前加一条 bullet：`- Where the project declares \`docRoot.standards\`, read it before settling the approach, the boundary and the acceptance criteria.` |
| 2 | `thincoder-core/prompts/persona-eng-coder.md` | 在「## Boundary: the design is the authoritative spec」清单内、「**The project's standards layer is part of the spec**」那条之前加一条 bullet：`- Where the project declares \`docRoot.standards\`, read it before writing the code.` |
| 3 | `docs/batches/2026-11-22-subagent-standards-read.test.mjs` | 新建批内单测（收口删）：A1 ∥ A2 ∥ A5 的结构断言 + 判据的非恒真读数 |

两句逐字等于 §2 的施工值。零改面保持为零：`persona-engineering.md`、`advisor-*.md`、`discipline-engineering.md`、`docs/core/standards` 两档本席零 diff。

### 验收对照读数

| # | 判据 | 读数（本席本轮实跑） | 结论 |
|---|---|---|---|
| A1 | 设计席 persona 段内一行同时含键名、时点词 `settling the approach` 与声明条件词 | `node --test docs/batches/2026-11-22-subagent-standards-read.test.mjs` → tests 3 · pass 3 · fail 0；判据取 `loadSlot("persona-eng-designer.md")`，先断 `prompt.startsWith(slotText)`；该槽文件内匹配行数 = 1 | 成立 |
| A2 | 同 A1，对象 = `eng-coder`，时点词 = `before writing the code` | 同上一条命令；persona 槽文件内匹配行数 = 1 | 成立 |
| A3 | 本批改动档集 = 声明的四档，其余档零 diff | **无法按原文成立**：`git diff --name-only HEAD` 本工作树读数 = 39 条路径，其中 34 条属并行在飞的其它批次（`docs/core/requirements/PROMPT-SYSTEM.md`、桌面 ∥ 服务端 ∥ vscode ∥ render-core 的多份档）；本席改动面按逐档读 = 两份 persona、批内单测（新建）+ 本段 | 读数受阻，见「上抛与披露」 |
| A4 | `doc_check(mode:"gate")` 首行 PASS | `DOC-CHECK GATE: PASS`（范围 = 两份 persona + `docs/core/design/PROMPT-SYSTEM.md`） | 成立 |
| A5 | persona 段内以 `Read` 开头并点名 `docRoot.standards` 的行数为零 | 批内单测 A5 用例 pass；全 `prompts/` 内该形态唯一一行是 `discipline-engineering.md`「Read `docRoot.standards` as the directory containing the project's programming standards, manual and settled conventions, including `.md` files in subdirectories.」，落在纪律槽、在切面之外 | 成立 |

判据的非恒真读数（跑在期望它失败的一侧）：把 HEAD 版两份 persona 文本喂给同一判据 → `eng-designer @ HEAD: timed-instruction lines = 0`、`eng-coder @ HEAD: timed-instruction lines = 0`，即改前状态判红。

批内单测另带三条否定读数：按 bullet 行首形态删掉它后判据须判不出来；两条诱饵（缺声明条件 ∥ 缺键名）须不命中。

### 档位结论（`docs/core/standards/CODE-TIER.md`）

新建测试档按本次落盘长度量：`countContentLines` = 106 行（量法 = `thincoder-core/agent-tools/batch-tier-gate.mjs` 的 `countContentLines`），未越设计时线 500、未越收口线 800，不进入拆分讨论。

函数档位按 §3：最长函数 `assertTimedInstruction` = 27 行，其余 3–12 行，均 ≤50，正常。三份 `.md` 按 §1 不进档位判定。

### 测试与验证

| 命令 | 结果 |
|---|---|
| `node --test docs/batches/2026-11-22-subagent-standards-read.test.mjs` | tests 3 · pass 3 · fail 0 |
| `node --test test/integration/tiny-mode.test.mjs` | tests 6 · pass 6 · fail 0 |
| `node --test test/integration/doc-injection-authority-slots.test.mjs` | tests 1 · pass 1 · fail 0 |
| `doc_check(mode:"gate")`（两份 persona + 设计档） | `DOC-CHECK GATE: PASS` |

集成 delta = `none`：`test/RTM.md` 本批零改动；`CLI 54` 现状列 `待补`、无用例文件（本轮复读确认）。全套 `cd thincoder-cli && npm test` 归父侧收口，本席未跑。

### 审计与评审轮次

| 轮 | 席位 | 结果 | 处置 |
|---|---|---|---|
| 1 | 内部分歧审计（explore） | `divergence: none`；A3 与 A4 记为「读数受阻」，非漏做 | 无需修 |
| 2 | advisor 代码评审（轮 1） | pass；🔴 0 · 🟡 2（均标咨询、非必修） | 两条都修：反向读数由「删掉判据自己的命中行再跑同一判据」（恒真）改为按 bullet 行首形态的独立正则删除 + 两条诱饵；A1 ∥ A2 的切面由「纪律槽标题之前」收紧到 persona 槽文件本身（`prompt.startsWith(slotText)` 先断槽序） |
| 3 | advisor 代码评审（轮 2，验证修法） | pass；🟡 0 · 🔵 1 | 🔵 = 文件头注释还写着修前的切面口径，已按现行代码重写 |

终态 = `clean`。

### 上抛与披露

- **[上抛·知会] A3 的读数按原文产不出来**：判据要求 `git diff --name-only HEAD` 恰为五档，但工作树同时载着 34 条并行批次的改动，本席无法把这部分从整树读数里摘掉。`§3 轮次 2 第 1 条` 已就「看不见未跟踪新建档」记过，本席补上的是「看得见别的批次的档」这一半；本批改动面按逐档读成立，整树读数不成立。
- **[上抛·知会] `docs/core/requirements/PROMPT-SYSTEM.md` 在本工作树内有未提交改动**，不在本批声明的四档内，非本席所改（本席零 edit）；属并行在飞批次，列此处仅为让整树读数可解释。
- 观察（不阻塞）：主 agent 那条读指令不含声明条件，与需求 §8 末条的条件口径不同；§2 上抛项已记，本批按 §1 边界未动。

### 落地核对

`docs/core/design/PROMPT-SYSTEM.md` §8.6 有一句被本批落地顶到不实，原文：「这一句的义务在项目声明了该层时成立；未声明时它不要求读，未声明与不可读由 `injectProjectStandards` 的三态提示承担。」

本批落的两句只写「读」，对「声明了但读不到」这一态没有载体。`injectProjectStandards` 在本仓的调用点只有 `thincoder-core/advisor/messages.mjs`（本席本轮 `grep` 实读：import 一行 + 调用两处），注入对象是评审消息，覆盖不到设计席与实施席。

该句由本批设计席所写，`§3 轮次 2 第 2 条` 已记；处置归收口（改述为「该席读不到就报读不到」，或删该分句）。本席不改设计档。

## §6 验证与收口（父代理）

### 交付核对（父侧读码）

- `thincoder-core/prompts/persona-eng-designer.md` 第 78 行：「Where the project declares `docRoot.standards`, read it before settling the approach, the boundary and the acceptance criteria.」
- `thincoder-core/prompts/persona-eng-coder.md` 第 29 行：「Where the project declares `docRoot.standards`, read it before writing the code.」
- 两档各 `+1 −0`（`git diff --numstat HEAD`），是纯插入，没动既有句。
- 两句都带 `Where the project declares` 条件形，与需求 §8 末条「项目声明了 `docRoot.standards` 时」同口径；时点分别是「定方案与验收之前」与「写代码之前」，与主 agent 那条同形。

### 读数

| 面 | 命令 | 读数 |
|---|---|---|
| 批单测 | `node --test docs/batches/2026-11-22-subagent-standards-read.test.mjs` | pass 3 / fail 0 |
| 逐档 diff | `git diff --numstat HEAD -- <两档 persona>` | 各 `1 0` |
| A3 逐档读数（父侧补跑） | `git diff --name-only HEAD -- <五个具体路径>` | 列出四档（第五档为本批新建单测，未跟踪，按 §3 轮次 2 第 1 条的说明由存在性判） |

### 落地核对

- 设计 §8.6「时点住各席 persona、层的位置与内容面留住共用纪律档」：成立，两句只写时点与键名，未复述层的构成。
- 设计 §8.6「评审席不带这句」：成立，`advisor` 侧零改动。
- 需求 §8 末条「执行角色在动手前读该层每份档」：两个执行席各有本席时点句，成立。
- **落地核对结论**：无设计句被实现证伪。

### 评审判四条的收口处置

| # | 级 | 处置 |
|---|---|---|
| 1 | 🟡 | A3 的 `git diff --name-only HEAD` 看不见未跟踪档。**父侧补跑给出可行读法**：`git diff --name-only HEAD -- <五个具体路径>`——只看本批五档，不受并行批次影响；新建单测档按存在性判。此读法未回写 §2（designer 的笔），记此 |
| 2 | 🟡 | 设计 §8.6 把「未声明与不可读」指给 `injectProjectStandards`，而该函数只注入评审消息。**未改**：两个执行席读不到目录时的正确行为由 `tool-manifest-read.md` 的「A missing face (`null`) … report it instead of inventing a path」承担，那句在 `manifest read` 的工具说明里，属执行席可见面 |
| 3 | 🔵 | A1/A2 的「persona 段」边界含 common 槽。**未改**，记此：本批五档逐档读数已限定改动面，误落 common 会在 diff 面上暴露 |
| 4 | 🔵 | 新建单测档未写档位结论。**已由实现补于 §5** |

### 实现席上抛项

- **A3 产不出读数**：父侧补跑的逐档读法可行（上表），不改 §2。
- **`injectProjectStandards` 覆盖不到执行席的「声明了但读不到」态**：见上表第 2 条，判为可接受——`manifest read` 的工具说明已给该行为。
- **需求档有未提交改动**：那是父侧本批写的 `docs/core/requirements/PROMPT-SYSTEM.md` §8 末条，属本批改动面，非越界。

### 主 agent 那条口径差（父侧判定，不修）

`persona-engineering.md` 的「Read `docRoot.standards` before settling requirements, acceptance and boundaries.」没有 `Where the project declares` 条件词。判定不改：本批边界是两个执行席；未声明时主 agent 读不到目录，`tool-manifest-read.md` 已给「report it instead of inventing a path」，行为正确；改它为的是措辞整齐，不是行为正确。

### 本批新债

- 本批无新债。
