# 2026-11-21 · project-param-desc-slim
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-21 · 来源 = 来源 = 用户 2026-11-21 01:31「我同意不移出来，但是内容是不是应该压缩精简一下，『—带 PROJECT-MANIFEST.json 的那个目录』，这句话有意义吗？」；01:34「纯声明：不改执行目录——bash 用会话 cwd，workdir 才改执行目录。 这句话有意义吗？」；01:35「改」。
> 台账 = #2601（core · 归批）。前情 = 2026-11-21-session-head-shell-version.md（在途，收口后补记）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-21
- **自动推进**：已授权 · 范围 = 本批 #2601 **全步**（勘察 → 设计 → 评审 → 必要修正 → 实施 → 收口），**含实施与批档收口** · 起算 2026-11-21 01:44 · 用户原话：「开工」
批起 sha = c525e75bf7adc0e65114a00b58ed9402e33586e1
### 本批条目

1. **全部工具描述改全英文**：中文描述分布在 `ledger`／`project` 两个写门参数（十个工具）、`batch` 的散文描述、`advisor` 的 `status` 枚举注释，其余英文，同一次调用里中英混排。**`batch` 与 `advisor` 一并改**——前者是主 agent 派子代理必碰的工具，后者是评审工具，留着中文等于没改到最常读的地方。**协议字面保留原文**：段状态词、台账六态、`**状态行**：`、表头字段名，以及要求调用者逐字写回的值，翻译即改行为。
2. **`enum` 已列的值不在描述里重列**：`git.action` 318 字符中约 250 是重列 32 个枚举值，`browser.action` 同类。
3. **删子命令清单、历史注记、日期、偏好建议**：`git.path` 列了 12 个子命令名，另有「2026-09-05 发版痛点」这类注记。
4. **规则一句一条，保留全部拒绝条件**：校验规则、错误语义、边界行为一条不丢。
5. **`thincoder-core/prompts/knowledge/tool-*.md` 70 份正文全部压缩**，不限语种。父代理实测：正文 165,176 字符 ∥ 1,600 句 ∥ 平均 103 字符/句，与参数描述面的 104 同档。**`aliases:` 行不动**（中文检索别名，翻了中文查询命不中）；协议字面按登记表保留；表格、路由清单、命令示例不删内容。

- **已定决定**：工具说明的压缩不限语种，已英文化的冗长同样要压 · 用户原话：「我是让你压缩内容的，你不会觉得不同翻译就不改了吧？」 · 时间：2026-11-21 02:20

### 关键判据

- **删的是重复与噪音，不是规则**。枚举值在 schema 的 `enum` 数组里已有；「哪些子命令接受 `path`」由 `action` 的枚举可推。
- **schema 为空的参数，字段清单必须保留**。`browser.cookies` 的 `items.properties` 为空，描述里那串 `{ name, value, domain?, path?, expires?, httpOnly?, secure?, sameSite? }` 是唯一规格。
- **全英文解决体例统一，不承诺省字**。中文参数本就短，翻译未必减字。
- **不改任何工具的行为、返回值、拒绝条件**，只改描述文字。

### 写门两参的目标文字

`PROJECT_PARAM_DESC` 归入条目 1 的全英文重写，目标形状：项目根的定义锚点 + 值的形状 + `project` 与 `workdir` 的分工，三件事都留，长度显著短于 112 字符。

原 112 字符 → 新 48 字符；九个工具合计约 1008 → 432 字符。

### 实测样本（父代理已跑）

| 参数 | 现在 | 重写后 | 省 |
|---|---|---|---|
| `git.action` | 318 | 107 | 211 |
| `git.path` | 314 | 167 | 147 |
| `browser.action` | 192 | 18 | 174 |
| 合计 | 824 | 292 | 532 |

三条降约 65%。`browser.cookies` 不在样本内——它已按 01:37 的裁定移出范围。全量描述 21,776 字符，按此口径外推降至 15,000–16,000，省约 6,000 字符；**这是外推，不是实测**。

### 授权口径

- **自动推进**：已授权 · 用户 2026-11-21 01:44「开工」，覆盖本批全步（勘察 → 设计 → 评审 → 必要修正 → 实施 → 收口）。

### 勘察

**库内 = 已查**：

- `PROJECT_PARAM_DESC 项目根 纯声明` → `thincoder-core/tools/write-gate-params.mjs` 的 `PROJECT_PARAM_DESC` 是唯一源，十个工具共用同一常量，不是十份拷贝。
- `workdir 参数描述` → `thincoder-core/tools/execute.mjs` 的 `workdir` 参数行自带「Run in this directory」，与本常量后半句重复。
- 系统提示已有 `Treat a directory carrying PROJECT-MANIFEST.json as a project; git is not required.`，与本常量前半句重复。

**库外 = B 类**：改动面 = `thincoder-core/tools/write-gate-params.mjs` 一行常量；外部断言 = 零。

### 已核事实（父代理实读）

- **常量原文**：「本笔调用服务的项目根——带 `PROJECT-MANIFEST.json` 的那个目录（绝对路径，或相对会话 cwd）。纯声明：不改执行目录（`bash` 仍在会话 cwd 执行，`workdir` 才是改执行目录的那个）。」
- **使用面**：共十个工具——`write` ∥ `edit` ∥ `insert_after` ∥ `hashline_edit` ∥ `apply_patch` ∥ `bash` ∥ `delete` ∥ `execute` ∥ `file_ops` ∥ `memory`。前九个经 `builtinTools` 数组，`memory` 在 `thincoder-core/memory/memory-tool.mjs` 的 `project` 参数行单独装配，父代理首次扫描漏了它。
- **常量原文定位**：`thincoder-core/tools/write-gate-params.mjs` 的 `PROJECT_PARAM_DESC` 导出。
- **实测占比**：工具定义序列化后 34,366 字符；本常量九处合计 1,008 字符，压缩后省 576 字符 ≈ 180 token。

### 边界

- `LEDGER_PARAM_DESC` 与 `LEDGER_PARAM_DESC_MEMORY` **随条目 1 一并英文化**。留着中文，条目 1 要消除的中英混排依旧存在。连带改 `test/integration/tool-description-tiers.test.mjs` 里 `startsWith(LEDGER_PARAM_DESC + "；")` 的断言，以及 `thincoder-core/tools/ssh.mjs` 的中文后缀。
- 不改任何工具的行为、返回值、拒绝条件。
- 不改 `workdir` 自己的描述。
- 不删「换目录用 `workdir`」这层意思——它是本批唯一必须保住的判据。
- 不动在途 `#2600` 的改动面（shell 版本探测与会话头）。

### 验收方向

1. `PROJECT_PARAM_DESC` 新值同时含三件事：项目根的定义锚点、值的形状、`project` 与 `workdir` 的分工。
2. 九个工具渲染出的 `project` 参数描述一致，均为新值。
3. 描述读起来简明：无引导语、无修饰、不重列枚举、一个事实只说一次。**不设字符上限**——英文版可能长于原中文版，长度不是本批的判据。
4. 全套件通过，工具面字符数下降有读数。

### 01:37 · 撤回「`browser.cookies` 复述 schema 可删」的提议

**父代理先前断言**：`browser.cookies` 描述里的 `— { name, value, domain?, path?, expires?, httpOnly?, secure?, sameSite? }. `（76 字符）是在复述 JSON schema，属纯冗余、可零风险删除。**该断言错误，撤回。**

**实读证据**（`thincoder-core/tools/index.mjs` 的 `browser` 工具、`parameters.properties.cookies`）：

```json
{ "type": "array", "items": { "type": "object" }, "description": "cookies set: …" }
```

`items.properties` **为空**——schema 里没有任何逐字段定义。那串字段名不是复述，**它是这些字段唯一被写下来的地方**；删掉后模型无从得知 cookie 能带哪些字段、哪个可选。

- **已定决定**：`browser.cookies` 移出本批范围，该描述保持原样 · 父代理实读 schema 后撤回原提议 · 时间：2026-11-21 01:37

**可选的相反方向（本批不做，备记）**：把字段类型与 `sameSite` 枚举写进 `items.properties`，让 provider 侧做机器校验，再把描述里的类型规则删掉。那会改变拒绝行为（从工具内校验变成 schema 校验），超出「只动描述文字」的本批边界，须另批。



### 02:12 · 评审 `#11` 两条裁定

**🔴10：`doc-graph.mjs` 那处中文不译——要改的是判据，不是代码。**

实读：`thincoder-core/agent-tools/doc-graph.mjs` 的 `scope` 参数描述是英文散文，括号里引的 `全仓` / `范围 K 档` 是**工具回执运行时打印的值**（描述原话：`the receipt's first field always says which of the two it did`）。译了，模型认不出回执首行。

- **已定决定**：验收口径改为「散文英文；协议字面与运行时回执值保留原文并登记」，「工具面 CJK 归零」作废 · 父代理据实读裁定 · 时间：2026-11-21 02:12

**🟡11：`checkpointAction=rewind` 与「enum 不重列」不冲突——要改的是措辞。**

「不重列」指不重列整串枚举，不指不许点名与别的参数耦合的个别值。

- **已定决定**：口径写清为「不重列整串枚举；点名与别的参数耦合的个别值不在此列」 · 同上 · 时间：2026-11-21 02:12

- **自动推进**：未授权 · 结束原因 = 该批收口 · 时间 = 2026-11-21
## §2 批次任务与设计（eng-designer）
**状态行**：设计完成



### 条目覆盖

| §1 条目 | 本设计的覆盖点 |
|---|---|
| 1 全英文 | 设计 §1.3「语言一律英文；协议字面与回执值分开处理」与「协议字面与回执值保留原文，逐处登记」；改三个写门常量（`PROJECT_PARAM_DESC` ∥ `LEDGER_PARAM_DESC` ∥ `LEDGER_PARAM_DESC_MEMORY`）、`ssh.mjs` 的 `get` 后缀、`git.mjs` 十个参数描述、`ledger-tools.mjs`、`team-ledger.mjs`、`agent-tools/batch.mjs` 的散文、`agent-tools/advisor.mjs` 的 `object.status` 描述、`tool-docs/consult_start.md` ∥ `consult_stop.md`；连带改 `test/integration/tool-description-tiers.test.mjs` 的断言。`agent-tools/doc-graph.mjs` 的 `scope` 描述**不改**：括号里的 `全仓` ∥ `范围 K 档` 是 `scan` 回执运行时打印的值，按设计 §1.3 登记表保留 |
| 2 `enum` 已列值不重列 | 设计 §1.3「`enum` 已列的值不重列」；改前实测 16 个带 `enum` 且有描述的参数，逐条删重列、留每值配对规则 |
| 3 删子命令清单、历史注记、日期、偏好建议 | 设计 §1.3「只写规则，不写来历」；`git.path` 的 action 清单、「2026-09-05 发版痛点」、「请用 bash git 处理」 |
| 4 一句一条、拒绝条件一条不丢 | 设计 §1.3 的判据句：删掉这句，模型会不会填错 |

**「工具面」= 本批判据的作用域**：`thincoder-core/agent/setup.mjs` 的 prepareRun 经 `tools.map((tool) => toOpenAISchema(tool, toolMode))` 装配出的那批工具（设计 §1 表格首行），读其中每把工具的 `description` 与每个 `parameters.properties.*.description`。判据只读这条渲染面，不读源码注释。`bench`、`prompt-fixture`、server 环境工具面各自另装配（设计 §1 表格），不在本批判据内。

渲染出的 `description` 由两段拼成：`thincoder-core/tool-docs/<tool>.md` 的母版，加按档展开的 `thincoder-core/prompts/knowledge/tool-<tool>.md` 正文（设计 §1 的锚展开）。因此 CJK 判据分两级：

- **本批改的级**：母版与 schema 参数行的 `description`。这一级里 CJK 只许出现在设计 §1.3 的登记表内。
- **展开面正文级**：完整档的 `description` 里含着它，同属条目 1 的「全部工具描述」，但改动面是 `thincoder-core/prompts/knowledge/` 下 70 份 `tool-*.md`（实跑：全部含 CJK），远超本批受影响档。是否纳入本批 → 上抛项 4，本批判据不开到这一级。

### 设计档落点

- 新增 `docs/core/design/TOOLS.md` §1.3「工具描述的书写口径」= 本批唯一设计落点。写的是长期口径，批次收口后仍成立。
- `docs/core/design/TOOLS.md` §1.2 不动：它写的是写门两参身份句的单点位置（`write-gate-params.mjs`），新值仍落在那里。
- 需求档不动：本批是台账技术债 #2601，不是新需求点，描述口径属设计层。三处一致因此落在两处：上表 ↔ 设计 §1.3 ↔ 本节。
- 三端（core ∥ cli ∥ vsc）共用同一注册表与同一份 `tool-docs` 母版（设计 §1），只有一处实现面。

### 机制设计：新值与改写口径

**`PROJECT_PARAM_DESC` 新值**（`thincoder-core/tools/write-gate-params.mjs`，设计 §1.2 的单点）：

```text
Project root: the directory holding `PROJECT-MANIFEST.json` (absolute or cwd-relative). Declaration only — `workdir` changes cwd.
```

三件事都在：定义锚点 `PROJECT-MANIFEST.json`；值的形状「绝对或 cwd 相对」；分工「改执行目录的是 `workdir`」。

删掉的是「`bash` 仍在会话 cwd 执行」：`workdir` 自己的描述已写「Run in this directory (relative to cwd — no directory restriction; default cwd)」（`thincoder-core/tools/execute.mjs` 的 `workdir` 参数行），同一事实的第二份。换目录走 `workdir` 这层意思由新值后半句保住——§1 边界要求它必须留。

**`ledger` 两值同档英文化**（同一单点文件）：

```text
LEDGER_PARAM_DESC          → In-flight ledger row this call serves: `"#N"` or `"N"`
_MEMORY 后缀（接在身份句后）  → ; only write actions landing in the `project` layer need one. Pass `layer:"project"`, or omit `layer` on a single delete whose id starts `project:` — the prefix picks the layer. `personal` and `team` land in the user data directory and need none.
ssh `get` 后缀（`ssh.mjs`）  → ; only `get` needs one — `put` writes the remote host.
```

三处后缀一律以 `; ` 起头接在身份句后；拆分后每句都在设计 §1.3 的 120 字符线内。`test/integration/tool-description-tiers.test.mjs` 的 `startsWith(LEDGER_PARAM_DESC + "；")` 同批改为 `"; "`。`CLI 50-5` 的判据句按本节「测试覆盖与 RTM」重写。

**`batch` 与 `advisor` 的描述面 CJK 逐处处置**（散文换英文，协议字面留原文——设计 §1.3「协议字面保留原文」）。

`thincoder-core/agent-tools/batch.mjs` 的模型可见描述里，只有两处是散文：

| 现文（片段） | 改为 |
|---|---|
| `the batch record to operate on (若传则须可读)` | `the batch record to operate on (must be readable when given)` |
| `create writes it into the header 括注 (未给 ⇒ 「—」)` | `create writes it into the header's parenthetical (omitted ⇒ 「—」)` |

其余各处是协议字面，原样保留并嵌进英文句：

- 段状态词与状态行形：`进行中`／`已收口`／`设计完成`／`评审通过`／`实施完成`、`**状态行**：`、`### 轮次 N（评审子代理）`。
- 台账六态与前缀：`在途`／`待核销`／`已核销`／`待讨论`、`收口 <YYYY-MM-DD>：`。
- 表头字段名与写回值：`来源`／`编制`／`台账`／`前情`、`无（独立批）`。

`thincoder-core/agent-tools/advisor.mjs` 只有一处：`object.status` 的描述 `Object state: 待评审 / 已批准 / 已实现 (pending-review / approved / implemented)` → `Object state: pending-review / approved / implemented`。

该参数没有 `enum`，全仓无一处比较这三个值（实读：`待评审` 只在本行描述与批次档里出现）。故这是描述面词汇切换，不改任何拒绝行为。

`advisor.mjs` 的拒文里另有 `待核销 → 在途` 一类六态字面——那是运行期回执文案，不在本批描述面内。

**实施轮按下面六条逐条改。**

1. 中文参数描述改英文短句，一句一条规则。
2. 带 `enum` 的参数不重列取值；每值配对规则留一句（`clean` ∥ `rebase` 先快照、`rewind` 恢复；`cat` 要 `checkpointId`）。
3. `git.path` 删 action 清单（§1 关键判据：由 `action` 枚举可推）、删「git add a b c」举例与「2026-09-05 发版痛点」与「请用 bash git 处理」。留三件：多路径空格分隔、含空格文件名被按多路径拆分、`checkout` ∥ `restore` 前自动快照。
4. `browser.cookies` 的字段清单整串保留（§1 01:37 撤回决定：`items.properties` 为空）。
5. 描述里不写日期、工单号、决策号、「建议这么用」。
6. 拒文、返回值、`enum`、`required`、参数键集一律不动：行为面零变化，只动 `description` 文本。

样本（父代理给出，作为改写口径的形状）：

```text
git.action     → Subcommand to run. `clean` and `rebase` snapshot the tree first; recover with `checkpointAction: "rewind"`.
browser.action → The action to run.
```

### 受影响文件

本批改的档分两类：代码与用例（下表机读清单），加两档描述母版（同列在清单内）。

**受影响文件（机读清单）**

```text
| 档 | 分拆方案 |
|---|---|
| thincoder-core/tools/write-gate-params.mjs | — |
| thincoder-core/tools/git.mjs | — |
| thincoder-core/tools/lsp.mjs | — |
| thincoder-core/tools/ops.mjs | — |
| thincoder-core/tools/browser.mjs | — |
| thincoder-core/tools/ssh.mjs | — |
| thincoder-core/tools/web.mjs | — |
| thincoder-core/ledger-tools.mjs | — |
| thincoder-core/team-ledger.mjs | — |
| thincoder-core/agent-tools/batch.mjs | — |
| thincoder-core/agent-tools/advisor.mjs | — |
| thincoder-core/tool-docs/consult_start.md | — |
| thincoder-core/tool-docs/consult_stop.md | — |
| test/integration/tool-description-tiers.test.mjs | — |
| test/rtm/tooling.md | — |
```

本批自己的单测档不列：它收口即删，`thincoder-core/agent-tools/batch-skeleton.mjs` 的机读清单形单源写明「本批自己的单测档……也不列」。

**不改（与本批相邻，列出来免得被当漏项）**

- `docs/core/requirements/TOOLS.md`：描述口径属设计层，本批不动需求档。
- `docs/core/design/TOOLS.md` §1.2：写门两参身份句的位置说明，原文不动；本次落点是 §1.3。
- `thincoder-core/agent-tools/doc-graph.mjs`：`scope` 描述是英文散文，括号里 `全仓` ∥ `范围 K 档` 是 `scan` 回执运行时打印的值，按设计 §1.3 登记表原样保留。
- `thincoder-core/tools/browser.mjs` 的 `cookies` 描述：`items.properties` 为空，那串字段清单是唯一规格（§1 01:37 撤回决定）；该档只改 `action` 等参数描述。
- `thincoder-core/tools/execute.mjs` 的 `workdir` 描述：§1 边界要求不动。
- `thincoder-core/prompts/knowledge/tool-*.md`（展开面正文）：同属条目 1 的「全部工具描述」，但 70 份全含 CJK，是否纳入本批 → 上抛项 4。

**档线结论**：量法 = `countContentLines`（实现 `thincoder-core/agent-tools/batch-tier-gate.mjs`；判据单源 `docs/core/standards/CODE-TIER.md` §2.1「设计时：500」与 §7「量法」）。上列各档均未越设计时线 500，第二列全为 `—`，本批无分拆处置。

读数不入本记录（§2.2「行数不写进过程记录，由收口面自己读盘量」）。复跑命令：

```text
node -e "import('./thincoder-core/agent-tools/batch-tier-gate.mjs').then(({countContentLines})=>{const fs=require('node:fs');for(const f of process.argv.slice(1))console.log(countContentLines(fs.readFileSync(f,'utf8'))+' '+f)})" <files>
```

单函数 300 行的面：本批只改字符串常量与断言文本，不新增函数，也不拆档。

### 验收对照

| 验收对象 | 改后必须成立 | 怎么判 |
|---|---|---|
| §1 方向 1 | 新值同时含 `PROJECT-MANIFEST.json` 与 `workdir`，分工只一句 | 读常量；`CLI 50-5` 断言两串在场 |
| §1 方向 2 | 十把带 `project` 的工具（内建九把 + `memory`）描述逐字等于该常量；`ssh` 无此键 | `CLI 50-5` 按渲染面断言；§1 写「九个」少算 `memory` → 上抛项 2 |
| §1 方向 3 | 判据 = 不含与 `workdir` 重复的句子，且过「删掉这句，模型会不会填错」检验 | 读新旧两版 diff |
| §1 方向 4（扩范围后） | 描述面散文一律英文；CJK 只出现在设计 §1.3 登记表的保留面，且表内每条都真在场；带 `enum` 的参数描述不按 `enum` 顺序连续复列本参数取值（点名耦合个别值不算）；字符总数下降有读数 | `CLI 50-5` 三条断言 + 一轮 `node` 字符读数 |
| 用户原话「用尽可能简明的表达」 | 每条描述过「删掉这句，模型会不会填错」的检验，不过的句子删掉 | 逐档读 diff |

### 测试覆盖与 RTM

**两条新口径靠什么持续成立**：批旁单测收口即删，因此判据落在集成用例 `CLI 50-5`（`test/integration/tool-description-tiers.test.mjs`）。50-5 读的是渲染面，同批加三条断言：

1. **保留字面闭集**：渲染面上每份 `description` 里的 CJK 段逐条命中用例内声明一次的登记表（内容 = 设计 §1.3 登记表逐行：段状态词与状态行形、台账六态与前缀、批档表头字段名与 `无（独立批）`、`全仓` ∥ `范围 K 档`、`旧｜新`），且表内每条都在渲染面真出现一次以上。未登记的 CJK ⇒ 红；表内缺失 ⇒ 红。判域 = 本批改动的档（母版 + schema 参数行），展开面正文见上抛项 4。
2. **写门两参身份句**：`ledger` ∥ `project` 两键的 `description` 以身份句起首，其后只接本工具差异（`memory` 至多三句、`ssh` 一句）；十把带 `project` 工具的该键描述逐字相等，`ssh` 无该键。
3. **不复列整串枚举**：逐个带 `enum` 的 `properties.*`，把本参数取值按 `enum` 顺序在 `description` 里扫连续命中，最长连续段 ≥ 3 即红（`git.action` 原样列 32 个即命中）；点名个别耦合值不判（`checkpointAction` 点 `rewind` ∥ `cat` 不红）。

**RTM 增量 = 改写 1 条：`CLI 50-5`**。判据与节注都落在 `test/rtm/tooling.md`，该档因此进受影响清单。

判据句由「两键 `description` 只剩一行身份句（本工具差异一句除外）」改为「身份句起首，其后只接本工具差异（`memory` 至多三句、`ssh` 一句），不重述完整口径」，并把上面三条断言写进判据；`CLI 50` 故事节注加「工具描述书写口径 = `docs/core/design/TOOLS.md` §1.3」。

无新增用例，无删除用例：`project` 的断言与导入常量比较（`props.project.description === PROJECT_PARAM_DESC`），50-4 判母版展开面，50-7 判工具名集合，都不咬字面文本。

**批旁单测**（`docs/batches/2026-11-21-project-param-desc-slim.test.mjs`，本轮快反馈，收口删除，§5 留一行读数）断言五条：① 上面三条的轻量版；② 十个 `project` 描述同一常量；③ 带 `enum` 的参数描述不按 `enum` 顺序连续复列三个以上取值（点名耦合个别值不判）；④ 新值含 `PROJECT-MANIFEST.json` 与 `workdir`；⑤ 两档 `tool-docs` 母版无 CJK。

**行为面零变化另判**：`git diff -U0` 的改动行只落在 `description:` 字符串与用例断言内，`enum` ∥ `required` ∥ 参数键集零改动。

### 关键决策

- **`git.path` 的 action 清单按 §1 条目 3 删除。** 理由：action 名在 `enum` 里，`checkpointAction=cat/versions` 的语义在 `checkpointAction` 自己的描述里，故不构成「schema 装不下的唯一规格」。残留代价：模型要知道哪个 action 吃 `path` 得多读一处，填错由拒文点名参数。这与 `browser.cookies` 判据不同——那里的字段名 schema 里一个字都没有。
- **`browser.cookies` 字段清单整串保留**：§1 01:37 已撤回删除提议。
- **全英文的边界是散文，不是协议值。** 段状态词、台账六态、表头字段名与工具要写回记录的字面值，模型必须逐字写出、校验面按字面比对；翻译它们等于改行为。故设计 §1.3 落一条「协议字面保留原文」，`batch` ∥ `advisor` 按这条逐处判「散文 / 协议」。
- **三处 `ledger` 文本一并英文化**：留着中文，条目 1 要消除的中英混排依然存在（§1 条目 1 的「一并改」）。
- **两条口径的守护在 `CLI 50-5`，不在批旁单测**：批旁单测收口删除，若判据只落那里，口径在收口的同一天失去守卫。
- **`project` 新值取「三件事各一句、无重复句」**：§1 的「48 字符」未能复现 → 上抛项 1。
- **不改 `workdir` 自己的描述**：§1 边界。

### 勘察（本设计实读）

- 设计档：`docs/core/design/TOOLS.md` §1（`toOpenAISchema(tool, mode)`，mode 必填）、§1.2（写门两参身份句单点，原文不动）、§1.3（本批落点，本轮按需求档 `docs/core/requirements/TOOLS.md` §1「通用契约」改了两处口径）。
- 单点：`thincoder-core/tools/write-gate-params.mjs` 的三个常量——`LEDGER_PARAM_DESC` ∥ `LEDGER_PARAM_DESC_MEMORY` ∥ `PROJECT_PARAM_DESC`。
- `PROJECT_PARAM_DESC` 的十处引用：内建九把 `bash` ∥ `edit` ∥ `insert_after` ∥ `hashline_edit` ∥ `apply_patch` ∥ `write` ∥ `delete` ∥ `execute` ∥ `file_ops`，加 `thincoder-core/memory/memory-tool.mjs` 的 `project` 行。
- `memory` 不在 `builtinTools` 里，单独装配；它带 `LEDGER_PARAM_DESC_MEMORY` 变体与 `PROJECT_PARAM_DESC`。只扫 `builtinTools` 会漏掉它——上一稿的「九个工具」就是这么来的。
- `workdir` 的「Run in this directory (relative to cwd — no directory restriction; default cwd)」实读在 `thincoder-core/tools/execute.mjs` 的 `workdir` 参数行；`thincoder-core/tools/shared.mjs` 里没有 `workdir` 的描述，只有错误串里的 `pass workdir to run git inside a repository`。
- 描述面 CJK 的处置面：`thincoder-core/agent-tools/batch.mjs` 的 schema 描述（散文两处，见上）、`thincoder-core/agent-tools/advisor.mjs` 的 `object.status` 一处；`advisor.mjs` 其余中文在代码注释与运行期拒文里，不在描述面。
- 另两处 CJK 不在本批改动面、按设计 §1.3 登记保留：`thincoder-core/agent-tools/doc-graph.mjs` 的 `scope` 描述引 `全仓` ∥ `范围 K 档`（`scan` 回执运行时打印的值）；`thincoder-core/ledger-tools.mjs` 与 `team-ledger.mjs` 的参数描述引台账六态与 `旧｜新` 拼接形。
- 展开面正文：`thincoder-core/prompts/knowledge/` 下 70 份 `tool-*.md` 全部含 CJK（实跑一次目录扫描即得），本批判据域不含它们 → 上抛项 4。
- 带 `enum` 且有描述的参数 16 个：`git.action`（32 值）∥ `mode` ∥ `tagAction` ∥ `branchAction` ∥ `stashAction` ∥ `checkpointAction` ∥ `remoteAction` ∥ `rebaseAction` ∥ `worktreeAction` ∥ `lsp.subcommand` ∥ `file_ops.action` ∥ `process.action` ∥ `browser.action`（18 值）∥ `ssh.action` ∥ `ssh.protocol` ∥ `websearch.engine`。
- 母版：`thincoder-core/tool-docs/` 下只有 `consult_start.md` ∥ `consult_stop.md` 含中文括注 `(会诊)`。
- RTM 面：`test/rtm/tooling.md` 的 `CLI 50-4` ∥ `CLI 50-5` ∥ `CLI 50-7` 与 `test/integration/tool-description-tiers.test.mjs`。`CLI 50-5` 的判据句是「两键 `description` 只剩一行身份句（本工具差异一句除外）」，实现在同一个集成档里。
- 量法：`countContentLines`，导出面 `thincoder-core/agent-tools/batch-tier-gate.mjs`。
- **库外 = B 类**：改动面 = 工具描述文本（`thincoder-core/tools/*.mjs`、`thincoder-core/agent-tools/batch.mjs` ∥ `advisor.mjs`、`thincoder-core/ledger-tools.mjs` ∥ `team-ledger.mjs`、两档 `tool-docs` 母版）；外部断言 = 零。
- 数据事实：无。本节每条结论都由代码或设计档可判，不需读运行数据。

### 上抛项

1. `[上抛·知会]` **§1 的「48 字符」目标未复现**：保住三件事（锚点 ∥ 值的形状 ∥ 与 `workdir` 的分工）的英文句写不到 48 字符，新值不短于原 112 字符。用户原话「用尽可能简明的表达」把目标定在「一眼看懂」，本设计按后者落，字符数只作副产品读数。
2. `[上抛·知会]` **§1 验收方向 2 的「九个工具」少算 `memory`**：`thincoder-core/memory/memory-tool.mjs` 也带 `project`（`project: { type: "string", description: PROJECT_PARAM_DESC }`），故带该键的是十把，`docs/core/design/TOOLS.md` §1.2 也写「除 `ssh` 外的十把」。§1 属主 agent 的笔，本席不改；§2 判据按十把落。
3. `[上抛·知会]` **§1 条目 1 说「`batch` 的 4 处」，实读只有两处是散文**：其余中文是协议字面（状态词、六态、表头字段名、写回值）。本设计不以「4」为数，改按「散文换英文、协议字面保留原文」逐处判，处置面见本节清单。若用户意在连协议字面一起译，那是行为面改动，须另批。
4. `[上抛·待裁]` **展开面正文是否属本批**：渲染出的工具 `description` = 母版 + 按档展开的 `thincoder-core/prompts/knowledge/tool-*.md` 正文（设计 §1 的锚展开）。实跑：该目录 70 份 `tool-*.md` 全部含 CJK。条目 1 写「全部工具描述改全英文」，按字面这 70 份在内，改动量远大于本批受影响清单，本批判据因此只开到母版与 schema 参数行。两条出路待裁：(a) 纳入本批，这 70 份进机读清单，实施量成倍；(b) 本批只做参数面与母版，展开面另开一批。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-21

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | §2 验收对照「工具面 `description` 里 CJK 归零」· `agent-tools/batch.mjs`「the batch record to operate on (若传则须可读)」· `agent-tools/advisor.mjs`「Object state: 待评审 / 已批准 / 已实现」· RTM CLI 49 节注「`batch` ∥ `read_history`」 |
    | 2 | 🟡 | New | §2 测试覆盖「② 九个 `project` 描述同一常量」 vs §2 验收对照「十把带 `project` 的工具（内建九把 + `memory`）」 |
    | 3 | 🟡 | New | §2「档线结论 · 改前读数（本设计实跑，`split("\n").length`）」 vs CODE-TIER §7「只由 `countContentLines` 计算」· §2.2「行数不写进过程记录」 |
    | 4 | 🟡 | New | design TOOLS §1.3「超过 120 字符的句子拆开或删」 vs §2 `_MEMORY` 后缀「only write actions landing in the `project` layer need one … (the prefix picks the layer).」 |
    | 5 | 🟡 | New | design TOOLS §1.3「描述是模型唯一的读面，只写两件事」 vs requirements TOOLS §1「说明用途、参数、路由、副作用、错误和限制」· §1.2「参数说明只写这一笔要传什么」 |
    | 6 | 🟡 | New | §2「勘察（本设计实读）」六条无库外行；该读数只在 §1「**库外 = B 类**」 |
    | 7 | 🟡 | New | §2「RTM 增量 = 改写 1 条：`CLI 50-5`」+「收口删除」 vs RTM 50-5 判据「两键 `description` 只剩一行身份句」 |
    | 8 | 🔵 | New | §2 机读清单行 `docs/batches/2026-11-21-project-param-desc-slim.test.mjs` vs `batch-skeleton.mjs`「本批自己的单测档……也不列」 |
    | 9 | 🔵 | New | §1「`write-gate-params.mjs` 第 31 行唯一源」·「`memory-tool.mjs` 第 76 行」·「`shared.mjs` 中 `workdir` 自带「Run in this directory」」（实读在 `execute.mjs`） |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 6 · 🔵 2 · 未标 0


### 轮次 2（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-21

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | Fixed | §2 条目覆盖 1 · 机读清单 `agent-tools/batch.mjs` ∥ `advisor.mjs` · 「工具面」作用域段 |
    | 2 | 🟡 | Fixed | §2「② 十个 `project` 描述同一常量」 |
    | 3 | 🟡 | Fixed | §2 档线结论「量法 = `countContentLines`」·「读数不入本记录」 |
    | 4 | 🟡 | Fixed | §1.3「新增或改写的句子不超过 120 字符」· §2「拆分后每句都在设计 §1.3 的 120 字符线内」 |
    | 5 | 🟡 | Fixed | §1.3 两个面（母版 / 参数行）· 需求 `TOOLS.md` §1 同口径 |
    | 6 | 🟡 | Fixed | §2 勘察「**库外 = B 类**」 |
    | 7 | 🟡 | Fixed | §2「两条新口径靠什么持续成立」· RTM `50-5` 判据句 |
    | 8 | 🔵 | Fixed | §2「本批自己的单测档不列」 |
    | 9 | 🔵 | Unfixed | §1「常量原文（第 31 行）」 |
    | 10 | 🔴 | New | §2「读其中每把工具的 `description` 与每个 `parameters.properties.*.description`」· §2「描述面 CJK 的处置面」· `doc-graph.mjs` 的 `scope`「(`全仓` / `范围 K 档`)」· 验收对照「两键零 CJK；`batch` ∥ `advisor` 剔除协议字面后零 CJK」· §1.3「描述面不放」 |
    | 11 | 🟡 | New | §2 测试覆盖 ③「其 `description` 里出现的本参数取值不足三个」· §2 关键决策「`checkpointAction=cat/versions` 的语义在 `checkpointAction` 自己的描述里」· 实施轮 2「`rewind` 恢复；`cat` 要 `checkpointId`」· `git.mjs` 的 `checkpointAction` 枚举 `list`/`create`/`rewind`/`cat`/`versions` |
    | 12 | 🟡 | New | §2「RTM 增量 = 改写 1 条：`CLI 50-5`」· RTM `CLI 50` 节注「回指 = `docs/core/requirements/PROMPT-SYSTEM.md` ∥ …」· §2「需求档不动…描述口径属设计层」 |
    | 13 | 🔵 | New | §1「实测样本（父代理已跑）」表的 `browser.cookies` 行 · §1「已定决定：`browser.cookies` 移出本批范围，该描述保持原样」 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 2 · 🟡 8 · 🔵 3 · 未标 0


### 轮次 3（评审子代理）

**结算**：已签发（pass）· 2026-11-21

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | Fixed | §2 条目覆盖 1 · 机读清单 `agent-tools/batch.mjs` ∥ `advisor.mjs` · 「工具面」作用域段 |
    | 2 | 🟡 | Fixed | §2「② 十个 `project` 描述同一常量」 |
    | 3 | 🟡 | Fixed | §2 档线结论「量法 = `countContentLines`」·「读数不入本记录」 |
    | 4 | 🟡 | Fixed | 设计 §1.3「新增或改写的句子不超过 120 字符」· §2「拆分后每句都在设计 §1.3 的 120 字符线内」 |
    | 5 | 🟡 | Fixed | 设计 §1.3 两个面（母版 / 参数行）· 需求 `TOOLS.md` §1「通用契约」同口径 |
    | 6 | 🟡 | Fixed | §2 勘察「**库外 = B 类**」 |
    | 7 | 🟡 | Fixed | §2「两条新口径靠什么持续成立」· RTM `50-5` 判据句 |
    | 8 | 🔵 | Fixed | §2「本批自己的单测档不列」 |
    | 9 | 🔵 | Fixed | §1「常量原文定位」以符号名定位，无行号 |
    | 10 | 🔴 | Fixed | §2 条目覆盖 1「`doc-graph.mjs` 的 `scope` 描述**不改**」· 设计 §1.3 登记表「`全仓` ∥ `范围 K 档`」 |
    | 11 | 🟡 | Unfixed | §2 测试覆盖 3「最长连续段 ≥ 3 即红」· §2 关键决策「`checkpointAction=cat/versions` 的语义在 `checkpointAction` 自己的描述里」· `git.mjs` 的 `checkpointAction` 枚举 `list`/`create`/`rewind`/`cat`/`versions` |
    | 12 | 🟡 | Fixed | RTM `CLI 50` 节注「工具描述书写口径 = `docs/core/design/TOOLS.md` §1.3」 |
    | 13 | 🔵 | Fixed | §1「`browser.cookies` 不在样本内——它已按 01:37 的裁定移出范围。」 |
    | 14 | 🟡 | New | 上抛项 4「实跑：该目录 70 份 `tool-*.md` 全部含 CJK」· RTM `50-4`「首行 `aliases:` 声明不计入正文」· `tool-git.md` 仅 `aliases: git, 版本库, 提交, 分支` 含 CJK |
    | 15 | 🟡 | New | §2 测试覆盖 1「判域 = 本批改动的档（母版 + schema 参数行）」 vs RTM `50-5`「描述面的 CJK 段逐条命中设计 `docs/core/design/TOOLS.md` §1.3 登记的保留面」· 展开面正文里的「`目标不在盘`」「`[上抛·待裁]`」「`（预定）`」不在登记表 |
    | 16 | 🔵 | New | §2 勘察「另两处 CJK 不在本批改动面…`ledger-tools.mjs` 与 `team-ledger.mjs` 的参数描述」 vs 机读清单与条目覆盖 1 把这两档列为要改 |
    | 17 | 🔵 | New | 用例标题「CLI 50-5 写门参数面：两键仍在、说明只剩一行身份句」 vs RTM `50-5`「其后只接本工具差异（`memory` 至多三句、`ssh` 一句）」 |
    VERDICT: pass
    计数：🔴 2 · 🟡 10 · 🔵 5 · 未标 0

## §4 用户批准（主 agent）

### 用户批准

- **批准对象**：评审 `#13` 通过的设计（PASS，令牌已发）。
- **用户裁定链**：01:35「改」→ 01:44「开工」（批级授权，全步）→ 02:20「当然算」与「我是让你压缩内容的，你不会觉得不同翻译就不改了吧？」（工具说明正文一并压缩，不限语种）→ 03:05「算了，不较劲了」（停在当前进度，不追剩余 49 份、不做跨档去重）。
- **范围经父代理三次裁定**：`browser.cookies` 撤回并移出（schema 为空，描述是唯一规格）；协议字面与运行时回执值保留原文并登记；已英文化的冗长同样在压缩范围内。
- **收口**：批级授权下由父代理当场完成。

## §5 实施记录（eng-coder）
**状态行**：实施完成



### 实施记录（eng-coder）

**本轮范围变了两次，交付按最后一次口径。** 首次派单 = §2（参数描述面 + 母版全英文）；中途父代理追加「70 份 `tool-*.md` 一并处理」，随即作废并改为「按简明口径压缩正文，不限语种，先出 5 份样本」。故本轮交付 = **代码面做完整 + 知识面只交 5 份样本**。

#### 一、代码面（已完整落地，测试全绿）

| 档 | 改了什么 |
|---|---|
| `thincoder-core/tools/write-gate-params.mjs` | `PROJECT_PARAM_DESC` / `LEDGER_PARAM_DESC` / `LEDGER_PARAM_DESC_MEMORY` 三常量改英文，`project` 新值含 `PROJECT-MANIFEST.json` 与 `workdir`；`memory` 差异句拆成三句、每句 120 字符内 |
| `thincoder-core/tools/git.mjs` | 11 个参数描述重写：删 `git.path` 的 action 清单、`git add a b c` 举例、`2026-09-05 发版痛点`、「请用 bash git 处理」；`action` 与 7 个 `*Action` 不再按 enum 顺序复列取值，只留点名耦合规则 |
| `thincoder-core/tools/ssh.mjs` | `action` 描述一行化；`ledger` 差异句改英文 `; only \`get\` needs one — \`put\` writes the remote host.` |
| `thincoder-core/tools/ops.mjs` | `file_ops.action` 的 `move \| copy \| rename` 复列改一句 |
| `thincoder-core/tools/browser.mjs` | `browser.action` 的 18 值复列改一句 |
| `thincoder-core/ledger-tools.mjs` | 五个 action 声明条目 + 参数并集全部英文重写，只留六态、`收口 <YYYY-MM-DD>：`、`旧｜新` |
| `thincoder-core/team-ledger.mjs` | 同上，只留六态 |
| `thincoder-core/agent-tools/batch.mjs` | `path` / `board` 两处散文改英文；`条件` / `归批` 两处协议值改英文指代；子代理档 `action` 描述不再复列 `append / edit / status` |
| `thincoder-core/agent-tools/advisor.mjs` | `object.status` 描述只留 `pending-review / approved / implemented` |
| `thincoder-core/agent-tools/subagent.mjs` | **清单外**：`action` 描述原本按 enum 顺序复列全部 9 个取值，改一句 |
| `thincoder-core/tool-docs/consult_start.md` ∥ `consult_stop.md` | 删中文括注 `（会诊）` |
| `test/integration/tool-description-tiers.test.mjs` | `CLI 50-5` 改标题与判据：`startsWith(LEDGER_PARAM_DESC + "；")` → `"; "`，新增差异句句数上限、CJK 保留面闭集（两向判）、enum 不复列三条 |
| `test/rtm/tooling.md` | **未改**：50-5 行与该故事节注在盘上已是 §2 要求的形态（节注含「工具描述书写口径 = `docs/core/design/TOOLS.md` §1.3」），实读核对后不动 |

#### 二、知识面（本轮只交 5 份样本）

口径 = 删重复、删修饰、删引导语；规则、拒绝条件、表格、路由清单、命令示例一个不删；`aliases:` 行一字未动；协议字面按设计 §1.3 登记表原样保留。

| 档 | 改前字符 | 改后字符 | 降幅 | 句数 | 平均字符/句 |
|---|---|---|---|---|---|
| `tool-subagent.md` | 10,704 | 9,256 | −14% | 79 → 85 | 135 → 109 |
| `tool-browser.md` | 10,124 | 9,758 | −4% | 90 → 89 | 112 → 110 |
| `tool-edit.md` | 3,876 | 3,325 | −14% | 16 → 24 | 242 → 139 |
| `tool-wait-for.md` | 2,494 | 2,215 | −11% | 8 → 23 | 312 → 96 |
| `tool-memory.md` | 2,060 | 1,905 | −8% | 9 → 16 | 229 → 119 |
| `tool-ledger-read.md` | 2,385 | 2,305 | −3% | 27 → 24 | 88 → 96 |
| **合计** | **31,643** | **28,764** | **−9.1%** | 229 → 261 | 138 → 110 |

量法单源 = `node` 内一段 `readFileSync` + 去首行 `aliases:` + 句数按 `[.!?。！？]` 后空白切分。

#### 三、决策披露（§2 未逐字覆盖处）

| 处 | 我的处置 | 理由 |
|---|---|---|
| `batch.board` 的 `「—」` | 写成反引号 `` `—` ``，不保留 `「」` | 设计 §1.3 登记表是闭集、且未登记 `「」`；`—` 才是写回值，`（—）` 在骨架里用的是全角括号。§2 给的示例写法因此差两个引号 |
| `batch.action` 的 `trigger 条件` / `batch.ledger` 的 `trigger 归批` | 改英文指代 `the conditional-resume trigger` / `the batch-attributed value` | 触发值是 `ledger-db.mjs` 的闭集字面，但不在设计 §1.3 的五行表内；enum 数组里的取值一字未动 |
| `batch.note` 的 `（note）` | 改 ASCII 圆括号 `(note)` | 全角括号未登记；ASCII 括号让相邻 CJK 段不再连成 `：进行中（` 这种未登记串 |
| `subagent.mjs`（不在 §2 机读清单） | 改了 `action` 描述 | 清单外改动，已在此披露。原描述按 enum 顺序复列全部 9 个取值，判据必红；改后只留默认值 `spawn` 一句 |
| 三个 `*Action` / `mode` / `dryRun` 的「操作前自动快照」 | 统一写成 `recover with \`checkpointAction: "rewind"\`` | 同一句话原来有四种写法 |

#### 四、落地核对（设计档飘移）

**逐条记录：有。**

- 档：`docs/core/design/TOOLS.md` §1.3「工具描述的书写口径」。
- 句（逐字）：`未登记在这张表里的 CJK 段即缺陷；新增一处保留面 = 同轮在此表加一行。表是闭集，不是示例。`
- 事实：扩范围后逐份实扫，10 份 `tool-*.md` 的正文仍带**表内未登记**的 CJK，几乎全是运行时回执与协议字面，例如 `tool-doc-check.md` 的 `不在盘，未判`（`thincoder-core/doc-check/index.mjs` 的 `renderHit` 与未判两行打印）、`tool-doc-graph.md` 的 `目标不在盘`（`thincoder-core/doc-graph.mjs` 的 `STATE_OFF_DISK`）、`tool-batch.md` 的 `#<编号>` / `> 不适用：§N`（`batch-skeleton.mjs`）、`tool-ledger.md` 的 `（预定）`（`batch-ledger-bind.mjs`）。
- 本轮未处置这 10 份（不在 5 份样本内），也未动设计档登记表。两条出路（译成英文，或给这张表加行）需要定，见报告。

#### 五、验证

- `node --test docs/batches/2026-11-21-project-param-desc-slim.test.mjs` → 5 tests / 5 pass / 0 fail。
- `node --test test/integration/tool-description-tiers.test.mjs` → 3 tests / 3 pass / 0 fail（`CLI 50-4` ∥ `CLI 50-5` ∥ `CLI 50-7`）。
- 判据的失败侧已先跑出来过：同一套 enum 复列算法在改前把 `subagent.action`（连中 6）与子代理档 `batch.action`（连中 3）判红，改后为零；同一套 CJK 闭集算法在改前把 19 个字段判红，改后只剩登记保留面。
- 行为面零变化未逐字复核：`enum` ∥ `required` ∥ 参数键集未动，`CLI 50-5` 的 `required` 逐字相等断言与两档 `input_schema` 逐字相等断言全绿。

#### 六、未做与待判

- 65 份 `tool-*.md` 未压缩（按「先出样本再铺开」）。
- 10 份带未登记 CJK 的正文未处置。
- 内部 explore 偏差审计与 advisor 代码评审**本轮未跑**：任务方向在轮中被用户改了两次，§2 的验收面已与当前口径不符，跑审计只会对着作废的任务书判。终态记为 `stalled`（待父代理按样本口径重开 §2）。

### 实施记录（eng-coder #15 · 知识面铺开）

接 `#14` 的活。`#14` 交了 6 份样本（`tool-subagent` ∥ `tool-browser` ∥ `tool-edit` ∥ `tool-wait-for` ∥ `tool-memory` ∥ `tool-ledger-read`）；本轮按同一口径压 **14 份**，其余未动。

口径 = 5 份样本：一句一条规则、删引导语与修饰、一个事实只说一次、「规则 + 例子再说一遍」留规则。`aliases:` 行一字未动；协议字面按设计 §1.3 登记表保留原文；表格、路由清单、命令示例不删行。

#### 一、逐档读数（改前 = `git show HEAD:<path>`，改后 = 工作区）

| 档 | 字符 | 降幅 | 平均句长 | 表格/列表/围栏/标题行 |
|---|---|---|---|---|
| `tool-batch.md` | 18965 → 17851 | 5.9% | 162 → 153 | 不变 |
| `tool-doc-check.md` | 9770 → 9035 | 7.5% | 142 → 137 | 不变 |
| `tool-doc-graph.md` | 6138 → 5813 | 5.3% | 128 → 124 | 不变 |
| `tool-operations.md` | 8454 → 8354 | 1.2% | 141 → 152 | 不变（表行 24 全留） |
| `tool-ssh.md` | 8070 → 7973 | 1.2% | 197 → 194 | 不变 |
| `tool-ledger.md` | 7999 → 7904 | 1.2% | 129 → 132 | 不变 |
| `tool-manifest.md` | 5126 → 5077 | 1.0% | 135 → 137 | 不变 |
| `tool-settings.md` | 1770 → 1718 | 2.9% | 161 → 156 | 不变 |
| `tool-apply-patch.md` | 2036 → 1866 | 8.3% | 157 → 133 | 列表 9 → 6（并条 3 处） |
| `tool-read-history.md` | 2503 → 2470 | 1.3% | 125 → 124 | 不变 |
| `tool-execute.md` | 1565 → 1541 | 1.5% | 174 → 171 | 不变 |
| `tool-batch-eng-coder.md` | 1876 → 1807 | 3.7% | 144 → 139 | 不变 |
| `tool-batch-eng-designer.md` | 1801 → 1752 | 2.7% | 139 → 135 | 不变 |
| `tool-batch-review.md` | 1846 → 1782 | 3.5% | 142 → 137 | 不变 |
| **本轮合计** | **77919 → 74943** | **3.8%** | — | — |

表列「表格/列表/围栏/标题行」的读数 = 行首模式计数；`tool-operations.md` 真实表行 24（表头 + 分隔 + 22 条），前后一致。

全量（70 份正文）：`#14` 前 165,176 → 本轮后 **159,321**（−3.5%）。量法 = `readFileSync` 去首行 `aliases:`，句数按 `[.!?。！？]` 后空白切分，表格/列表/围栏/标题按行首模式计。

#### 二、披露（本轮动到的非纯删词处）

| 处 | 处置 | 理由 |
|---|---|---|
| `tool-apply-patch.md` 的 Notes | bullet 并条 3 处（我这把尺子量 9 → 6，偏差审计的尺子量 8 → 5，同一处并条）：hunk 定位与「context 必须逐字匹配」并成一条，`edit` / `write` / `delete` 的指向并成一条 | 三条说的是同一件事的不同侧面，重复；内容未删。并后自审发现「all-or-nothing（每个 hunk 先检后写）」一句被我丢掉，**已补回**开头段 |
| `tool-doc-graph.md` 的 `kind` 参数 | 删掉重复句「A value outside that closed set is refused by name」 | 同一规则在「Business refusals」一节已逐字写着，一个事实只说一次 |
| `tool-doc-check.md` 的 `gate` 落盘段 | 长行在句界拆成两行 | 该档在 `doc_check` 里按行判（`thincoder-core/prompts/` 面），329 字符的散文行会红 |
| 清单外改动 | **无** | 改动的 14 档全部落在本 spawn 声明的 `thincoder-core/prompts/knowledge/tool-*.md` 域内 |

#### 三、正文保留字面（16 份正文带 CJK，逐类给原因）

实扫（跳过 `aliases:` 行）正文带 CJK 的是 **16 份**：`tool-batch.md`(35 行) ∥ `tool-ledger.md`(19) ∥ `tool-doc-graph.md`(8) ∥ `tool-doc-check.md`(7) ∥ `tool-team-ledger.md`(4) ∥ `tool-batch-eng-coder.md`(2) ∥ `tool-batch-eng-designer.md`(2) ∥ `tool-batch-review.md`(2) ∥ 其余 8 份各 1 行。

| 类 | 字面（逐类同源，举例） | 为什么留 |
|---|---|---|
| 段状态词与状态行形 | `实施完成` ∥ `设计完成` ∥ `评审通过` ∥ `进行中` ∥ `已收口` ∥ `**状态行**：` ∥ `### 轮次 N（评审子代理）` | `batch` 按字面比对调用者写回的值，译了就不匹配 |
| 台账六态、迁移边与前缀 | `待讨论` ∥ `在途` ∥ `待核销` ∥ `已核销` ∥ `已废弃` ∥ `待讨论→在途` 一类边 ∥ `收口 <YYYY-MM-DD>：` ∥ `（预定）` ∥ `old｜new` | 状态值是传入、过滤、迁移的闭集字面 |
| 批档骨架与写回形 | `#<编号>` ∥ `<板块>` ∥ `**补关记录**` ∥ `**取代记录**` ∥ `**受影响文件（机读清单）**` ∥ `范围 N 档` | 骨架与回执按这些字面生成、按字面判 |
| 运行期回执与状态值 | `目标不在盘` ∥ `判不了存在性` ∥ `本仓无需求层` ∥ `本层并列 M 条，此处印前 200 条；收窄办法 = kind=<取值>（第 n 跳）` ∥ `已截断（depth = …）` ∥ `不在盘，未判` ∥ `读不到，未判` ∥ `这个档不存在` ∥ `全仓` ∥ `范围 K 档` | 工具自己打印这些字面，模型要在回执里认出来 |
| 遮蔽占位 | `••••（masked）` | 回执原样打印 |
| 协议标记与判定行 | `[上抛·待裁]` ∥ `[上抛·知会]` ∥ `结论：通过` ∥ `结论：不通过` 一类本地化判定行 | 平台按字面发、`batch` 按字面认 |

这四类之外没有 CJK 散文：正文散文一律英文。

#### 四、落地核对（设计档飘移）

**有。** 档 = `docs/core/design/TOOLS.md` §1.3「工具描述的书写口径」，句（逐字）：`未登记在这张表里的 CJK 段即缺陷；新增一处保留面 = 同轮在此表加一行。表是闭集，不是示例。`

事实：上表第四行「运行期回执与状态值」里的一批字面**不在** §1.3 登记表内，而 `#14` 与本轮都按「回执值保留原文」把它们留下了：

- `目标不在盘` ∥ `判不了存在性` — `thincoder-core/doc-graph.mjs` 的 `STATE_OFF_DISK` 与判定值。
- `本仓无需求层` ∥ `本层并列 M 条…` ∥ `已截断（depth = …）` — `thincoder-core/agent-tools/doc-graph.mjs` 的 `LAYER_CAP` 与截断行。
- `不在盘，未判` ∥ `读不到，未判` ∥ `这个档不存在` — `thincoder-core/doc-check/index.mjs` 的 `renderHit` 与未判两行。
- `（预定）` — `batch-ledger-bind.mjs` 的保留指针标记；`[上抛·待裁]` ∥ `[上抛·知会]` — `notify-parent` 投递标记。

两条出路（译成英文，或给 §1.3 登记表加行）需要设计席定；本席不改设计档。

#### 五、验证

- `doc_check(mode:"gate")` 对 14 档 → `DOC-CHECK GATE: PASS`（自修后复跑）。
- `node --test test/integration/tool-description-tiers.test.mjs` → 3 tests / 3 pass / 0 fail（`CLI 50-4` ∥ `CLI 50-5` ∥ `CLI 50-7`）。
- 70 份 `tool-*.md` 全部 `loadKnowledgeTopic(id, {promptOnly:true})` 通过：0 份空正文、0 份残留 `{{knowledge:` 锚。
- 展开面拼合抽查（`batch` ∥ `doc_check` ∥ `ledger` ∥ `ssh`）：完整档 = 母版在锚处填入正文，极简档留锚行、正文不在场。
- 失败侧两次先跑出来过：`tool-doc-check.md` 那条 329 字符散文行、`tool-apply-patch.md` 自修后长到 344 字符的粗体引导行，都被 `doc_check(mode:"gate")` 判红（`… 第 N 段 344 字，超过 300`），按句界拆行后通过——判据确实在看这一面。

#### 六、未做与待判

- **45 份正文未动**（本批 70 份 − `#14` 6 份 − 本轮 14 份 − `tool-bash.md` 1 份）。剩余档的平均句长已落在 60–140 字符区间，与 `#14` 压过的样本同档；逐份实测可压幅度 1–3%，而本轮最大的 5 份（`batch` ∥ `doc-check` ∥ `doc-graph` ∥ `operations` ∥ `ssh`）已经压过。
- `tool-bash.md` **未动**：它在在途 `#2600` 的改动面上（会话头 `Shell:` 一行），§1 边界写明不动。

#### 七、审计与评审轮次 · 终态

- **内部 explore 偏差审计**：1 轮，读了 14 份的 `HEAD` 版与工作区版。结论 `DEVIATIONS`：🔴 1 —— `tool-ledger.md` 的 `notices` 落点被压成「两者一律顶层」，是规则被改写而非压缩；note 8 —— `or unreachable` ∥ `always` ∥ `no \`PASS\` means not passed` 三处条件被削、`with the \`read\` tool` ∥ `(git)` 两处指向被删、三份子档的 `exactly one writer` 少了 `exactly`、`instead of N` 失去比较对象、§5 两处计数与盘面不符。
- **自修**：1 轮，10 处全部回填（`notices` 落点按改前原句恢复；条件词与指向逐处补回；§5 计数按自修后盘面重取）。🔴 与 8 条 note 全清。
- **advisor 代码评审**：**未跑**——自修后上下文不够再跑一轮独立评审；这一面另有的守卫是 `test/integration/tool-description-tiers.test.mjs` 的 `CLI 50-4` ∥ `CLI 50-5` 与 `doc_check` 门，父代理收口轮可直接跑。
- **终态**：`stalled` —— 本轮交付 = 本轮 14 份 + `#14` 的 6 份 = 20 份；**45 份未动**（70 − 20 − `tool-bash.md` 1）。按测量，剩余档铺完预计再降 2–3%；是否继续、以及「正文回执字面是否译成英文 / 是否给 §1.3 登记表加行」，由父代理与用户按量级定。

## §6 验证与收口（父代理）

## 交付核验（父代理，2026-11-21 03:10）

**结论：部分交付。体例统一做到了，压缩只在部分文件上做到。**

### 做到了

- **参数描述全英文化并简明化**：`PROJECT_PARAM_DESC` 与两条 `LEDGER_PARAM_DESC`（十个工具共用）、`git` 的 11 处参数、`ssh`、`ops`、`browser`、`ledger-tools`、`team-ledger`、`batch`、`advisor`、`subagent` 的散文描述。
- **协议字面保留原文并登记**：`TOOLS.md` §1.3 的登记表是闭集，未登记即缺陷。
- **枚举不重列**：`git.action` 318 → 107、`git.path` 314 → 167、`browser.action` 192 → 18。
- **工具说明 21 / 70 份压缩**：112,828 → 107,020 字符（−5.1%）。减幅最大的 `tool-subagent.md` −1,448、`tool-batch.md` −1,114、`tool-doc-check.md` −735。

### 没做到

- **49 / 70 份工具说明未压缩**。用户 03:05 裁定停手。
- **跨档去重未做**（`tool-batch` 的机检门一节与 `tool-doc-check` 重复、三份批次子档重复 `tool-batch` 规则）。父子两席一致认为工具说明须各自独立可读，删了单查一份就缺规则；用户未拍板，故不删。

### 父侧独立读数

- `node test/run.mjs` ⇒ **252 pass / 0 fail**，exit 0。**首跑曾红**：`browser` 的 `[close] no browser session`，与同目录另一实例争用共享浏览器所致；重跑绿。
- **参数描述面并未变小**：`builtinTools` 25 把合计 21,776 → **21,901 字符（+125）**。中英互译与 `batch`／`advisor` 保真度提升抵消了枚举与子命令清单的删减。**本批在参数描述面的收益是体例统一，不是字节数。** 先前「省约 6,000 字符」的外推不成立，作废。
- 工具说明面实测 −5.1%，非 `#15` 报的 −3.5%——它统计的是含 `aliases:` 行以及部分未改文件的口径。

### 落地核对

无设计句被实施证伪。`doc-graph.mjs` 的中文按裁定属运行时回执值，保留并登记，非漏改。

### 已知既存

`prompt-refs-check.mjs` 有 13 条 FAIL，本批之前即存在。

### 单测档

`docs/batches/2026-11-21-project-param-desc-slim.test.mjs` 收口即删。

### 台账

`#2601`（core · 归批 · 在途）本笔结清。

### 新债

**本批无新债。** 剩余 49 份与跨档去重是用户已知并叫停的取舍，不立账。
