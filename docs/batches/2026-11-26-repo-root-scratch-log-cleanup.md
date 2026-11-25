# 2026-11-26 · repo-root-scratch-log-cleanup
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-26 · 来源 = 用户 2026-11-26 01:14 逐字「清掉吧，那些都是垃圾。」——承接 2026-11-26 诊断回复末尾的工作区观察：仓根 48 个一次性日志/探针文件。。
> 台账 = #21（— · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-26
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 9fecd19fe6e60239da5d0bb6afa9074f7b2e9f91
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

### 清点与范围

- 候选 = 仓根 48 个被 `.gitignore` 忽略的一次性日志与探针文件；`git status` 未列其一，即全部未追踪。
- 引用核实 = 入仓 `.mjs/.cjs/.json/.md/.yml/.yaml/.ps1/.sh` 里对这批名字的命中仅一条，来自 `tmp-a-c7-probe.mjs` 自身注释。
- 边界 = 只挪出下列 48 个仓根路径到仓外暂存目录，一个字节不删；不碰 `docs/`、`thincoder-*/`、`.github/`、`.gitattributes`、`.gitignore`、`LICENSE`、`ACCOUNTS.local.md`、`AGENTS.md`、`README.md`、`PROJECT-MANIFEST.json`。

### 清单

- `_achat_regress1.log`
- `_creds_2026-10-10-runner-admin-console-agent.test.mjs.log`
- `_creds_2026-10-10-runner-admin-console.test.mjs.log`
- `_creds_2026-10-11-admin-agent-chat.test.mjs.log`
- `_creds_final.log`
- `_creds_n81.log`
- `_creds_new.log`
- `_creds_tools.log`
- `_creds_ui_2026-10-10-runner-admin-console-ui.test.mjs.log`
- `_creds_ui_2026-10-11-admin-agent-chat-tools.test.mjs.log`
- `_creds_ui_2026-10-11-admin-agent-chat-ui.test.mjs.log`
- `_doccheck-c2.log`
- `_doccheck-cli-vsc-post.log`
- `_doccheck-cli-vsc.log`
- `_doccheck_post.log`
- `_doccheck_post2.log`
- `_doccheck_pre.log`
- `_doccheck-unlock.log`
- `_f10f11-core-after.log`
- `_f10f11-core-baseline.log`
- `_f10f11-vsc-after.log`
- `_f10f11-vsc-baseline.log`
- `_fix88-cli-wrap.log`
- `_fix88-core-wrap.log`
- `_fix88-vsc-wrap.log`
- `_m8_thincoder-cli.log`
- `_m8_thincoder-core.log`
- `_m8_thincoder-vscode.log`
- `_nat_test_out.txt`
- `_tinycap-full.log`
- `_tw.log`
- `_wave_cli.log`
- `_wave_core.log`
- `_wave_desktop.log`
- `_wave_render.log`
- `_wave_vscode.log`
- `_x726_b1.log`
- `_x726_b1b.log`
- `_x726_b1c.log`
- `_x726_persist.log`
- `_x726_qpe.log`
- `_x726_xl.log`
- `_x726.out`
- `_x726c3.out`
- `check.log`
- `core-test.log`
- `.chain-reasoning.log`
- `tmp-a-c7-probe.mjs`

### 判据

- 挪出后 `ls` 回读：仓根上列 48 个名字 0 命中；仓外暂存目录 49 条目（48 原件 + 说明）。
- `git status` 与挪移前同形：48 项皆不在追踪面，挪移不产生 diff。

### 已定决定

- **已定决定**：仓根 48 个被 `.gitignore` 忽略的一次性日志与探针以可逆挪移清出仓根，挪入仓外暂存目录 `../.tmp/scratch-cleanup-2026-11-26/`；一个字节都不删，回滚 = 逐项 move 回仓根 · 依据：用户 2026-11-26 01:14 逐字「清掉吧，那些都是垃圾。」与 01:19 逐字「做吧」 · 时间：2026-11-26T01:20+08:00

### 实施读数

- 挪移：48 次 `file_ops move` 调用，48 份回执全为 `Moved <源> → <目标>`。
- 仓根回读（`ls`）：清单 48 个名字无一出现。
- 暂存目录回读（`ls`）：49 条目 = 48 个原件 + `README.md`（挪出说明与来源批档指针）。
- 追踪面回读（`git status`）：与挪移前同形，`M` 2 项、`untracked` 1 项（另一会话的在飞活）；本批档为第 2 项 untracked，不计入判据。48 项原本即被忽略，挪移不产生 diff。

### 门读数

- 门位：`thincoder-core/agent/dispatch.mjs` 的 `dispatch` 前置判定，reason = `"engineering design gate"`。
- 放行面（源码注释原文）：「出辖（祖先链无档）⇒ 放行（门只管 manifest 树以内的内容）」。
- 本批目标 `../.tmp/scratch-cleanup-2026-11-26/` 在 manifest 树外，祖先链无 `PROJECT-MANMANIFEST.json`，故 `file_ops` 放行；`delete` 与 `write` 对树内目标仍被门拦。

### 未闭合的账

- 行 #21 仍 `在途`。`batch check` 读作 `record = open · rows = 1 · consistent = true · #21 在途`。
- `batch close` 的 §3 臂要求 §3 状态读作 `评审通过`，即一次真实设计评审。本批无设计面，无 §3 内容，**未伪造**。
- 现状：动作已完成、可回滚；档案未闭合。处置等用户裁，两条路：为收口补一次设计评审（约一份设计档 + 一次评审运行），或把行 #21 退回 `待讨论`、批档留档停在这里。

### 收口时点要建的设计档（2026-11-26T01:35+08:00）

- **落点**：`docs/core/design/REPO-WORKSPACE-HYGIENE.md`，一页。
- **正文四条**：① 对象 = 仓根这批 48 个被忽略的一次性日志与探针，逐名；② 动作 = 可逆挪出、一个字节不删、回滚 = 逐项 move 回仓根；③ 判据 = 仓根 `ls` 对 48 个名字零命中、`git status` 与挪移前同形、仓外暂存目录 49 条目；④ 门 = `engineering design gate` 的放行面只有文档面与出辖目标，树内 `delete` 与 `write` 被拦。
- **读数**：48 项，全部是检查输出、回归日志、测试输出与一次性探针。尺 = 仓根清单名逐名对照（`ls` 回读 0 命中于仓根、48 命中于暂存目录）。分类计数不机测，故不写「多少项属检查产物」。**Why**：这项读数决定「一次性产物」这个判据的对象面，写小了就漏清，写大了就误清受控文件。
- **关系**：本设计是一次收口锚，不引入新产品机制，不新增 config 面，不动 48 个原件。批档 §1 已落地的读数与判据不搬进设计档，设计档只承载目标态与判据。
- **§2 要列的受影响文件（机读清单）**：新增 `docs/core/design/REPO-WORKSPACE-HYGIENE.md`；本档自身；新增集成用例落 `test/integration/tiny-mode.test.mjs`（若本批不带代码改动，就不列它，只列本设计与本档）。
- **禁做**：不改 `docs/core/design/` 之外的任何文档；不改 `thincoder-core/` 下任何源码；不加新的知识锚；不碰 `PROJECT-MANIFEST.json`。

### 设计评审 #4 裁决（2026-11-26T01:55+08:00）

评审：design 轨，reviewId `53b5076c-c701-4960-81fe-eac661d10de0`，VERDICT: pass。设计凭证已签（槽 1 活）。

| # | Action | Detail |
|---|---|---|
| 1 | Dispatched | §2 受影响文件机读表两行（`docs/core/design/REPO-WORKSPACE-HYGIENE.md`、`docs/batches/2026-11-26-repo-root-scratch-log-cleanup.md`）的分拆格全写 `—`。补充：两行都是文档档，档位结论 = 不受 CODE-TIER 设计时线与收口线判定；复核命令 `none`，理由为本批零代码改动面。 |
| 2 | Dispatched | §2 督查三答只落了 `none found:` 一答。补 `existing:` 答（docs 两树 + 仓级 `.gitignore`，无一件可承载落点）与 `existing but unusable:` 答（`.gitignore` 的排除模式只排除、不声明落点，故不可用）。 |
| 3 | Dispatched | §2 督查证据行补 `index.publicRepos` 两面（`../.thincoder`、`../thincoder.com`）的结论：有无同一主题现行规定；未查的逐面写「未查」。 |
| 4 | Dispatched | §2 集成 delta 格补 `test/RTM.md` 索引结论与 D-1 / D-2 / D-3 三问各一句「未变」，作为 `none` 的依据（`docs/core/design/TESTING.md` §11.15）。 |
| 5 | Dispatched | 设计档 §1.2「一次性产物的落点」与提示词面工程纪律档「实施派单结构」一节的「临时产物放 `.thincoder/tmp/` 或仓外」重合在两处目标穷举上。改为：§1.2 引提示面那句为采用点（执行面留在提示词一处成文），本档只留判据与 Why；「采用点」写进 §2 勘察行。 |
| 6 | Dispatpatched | 新设计档未进地图。`docs/README.md` §4.1 core 设计索引表补 `core/design/REPO-WORKSPACE-HYGIENE.md` 一行；`docs/README.md` 列进本批受影响文件机读清单。 |
| 7 | Deferred | 判据 1「需求覆盖」三步在这一份设计上无法执行：需求层无覆盖「仓根产物落点」的档。设计档依据行已如实写着「依据 = 用户逐字，需求点待裁」。收口面（`§6`）写明依据行与需求点句的差别，别让下一轮读成「需求已覆盖」。补不补需求点、以哪块为板，是需求主人的裁，不在设计席。 |

**本轮不做**：不派 eng-coder（这两条路以上 §2 与设计档的修订为主，实施轮等 §2 修回后再开）；不动 48 个原件；不动 `docs/core/requirements/` 与 `docs/core/design/` 之外的树。

## §2 批次任务与设计（eng-designer）
**状态行**：设计完成









### 目的与代价链

**任务**：把仓根 48 个被 `.gitignore` 排除的一次性日志与一次性探针可逆挪出仓根，并把「仓根承载入仓面、一次性产物落运行期目录或仓外」写成设计档，供下一批照做。

**服务谁**：下一个在这个仓里跑检查、跑回归或做收口读数的人，含主 agent 与评审席。他打开仓根，要能一眼分出「入仓面」与「本轮输出」。

**不做会怎样**：48 个名字继续占着仓根的真面，下一次 `check.log`、`_doccheck_*` 一类输出照旧落回仓根。而删除被排除的件在 git 里没有回滚点，等于把债换了一种形状。

**为何不选更便宜的**：只删不挪省 48 次 `file_ops`，代价是丢掉 2026-09 至 2026-11 的回归输出，且无回滚手段。另一条更便宜的路是「只搬不写设计档」，那下一批无可照之规，仓根会重新长回去。

### 本批条目（覆盖）

| # | 条目 | 目的与代价链 | 覆盖设计 |
|---|---|---|---|
| T1 | 仓根 48 个被排除的一次性名字可逆挪入仓外暂存目录，一个字节不删 | 服务下一个读仓根的人；不做则仓根真面被本轮输出淹掉 | design §1.1 · §1.2 · §1.3 |
| T2 | 仓根卫生规则落设计档，含承载面、产物落点、可逆挪移与边界 | 服务下一个落输出的席；不做则产物落点每次各答一次 | design §1.1 · §1.2 · §2 |

### 设计档落点

`docs/core/design/REPO-WORKSPACE-HYGIENE.md`。新增一页，承载规则 1.1 至 1.3 与第 2 节边界；不承载本批的条目、判据与读数。

### 机制勘察（落点为空）

- `existing:` 已查 `docs/core/design/` 与 `docs/core/requirements/` 两树、`docs/core/design/WORKSPACE.md` 第 1 节机制归属表、以及 `docs/core/requirements/WORKSPACE.md` 的覆盖面逐字「本档覆盖技能、规则、同伴实例和项目工作管理面的共享机制。」——没有一件能承载「仓根产物落点」，故不复用，也不并进 `docs/core/design/WORKSPACE.md`。
- `existing but unusable:` 仓级 `.gitignore` 逐字 `*.log`、`tmp-*.mjs`、`_*.out`、`.thincoder/tmp/`、`.thincoder/tmp*` —— 五条都是排除模式，不声明落点，故不可用。
- 已查 `docs/core/design/WORKSPACE.md` 第 1 节：机制归属表列技能、规则、同伴与工作项呈现；这张表只列技能、规则、同伴与工作项，其结论并进本节 `existing:` 一条。

- 结论 = 三问同位，故新增设计档：机制现在住在仓级 `.gitignore` 的排除面，消费方是每个把检查输出落盘的席。

- **采用点**：执行面的成文在 `thincoder-core/prompts/persona-engineering.md` §「实施派单结构」一处，逐字「临时产物放 `.thincoder/tmp/` 或仓外。」本档 §1.2 只留判据与 Why，不复制那句。
- **`index.publicRepos` 两面逐面结论**：`../.thincoder` 面内只有 `memory/`、`tmp/`、`checklist.md`、`checklist-done.md`，无项目清单、无文档层，同一主题现行规定 = 无。`../thincoder.com` 的 docRoot 声明 `docs/requirements` 与 `docs/design`，对该面的 `docs/` 树检索 `临时产物|一次性产物|\.thincoder/tmp|产物落点` = 0 命中，同一主题现行规定 = 无。两面都没有给本机制点出落点，本档不引它们的坐标。

### 集成 delta 与用例

集成 delta = none，逐条：

- `test/RTM.md` 索引结论：逐字「本表只登记仓根 `test/integration/**` 的集成用例，批次单元测试不进入本表。」本批零代码改动，不经 RTM 增量。
- D-1「哪些既有行业务结果发生变化」= 未变。本批不改任何代码与集成用例。
- D-2「哪些行已经冗余」= 未变。本批不删任何 RTM 行。
- D-3「缺哪些真实业务场景」= 未变。本批不引入新业务场景。

三问的依据见 `docs/core/design/TESTING.md` §11.15。用例表 = none：本批不产出单测档，也没有业务可观测断言被动到。

### 受影响文件（机读清单）

| 档 | 分拆方案 |
|---|---|
| docs/core/design/REPO-WORKSPACE-HYGIENE.md | — |
| docs/README.md | — |
| docs/batches/2026-11-26-repo-root-scratch-log-cleanup.md | — |

档位结论：上表三行都是文档档，不受 CODE-TIER 设计时线与收口线的判定，复核命令 `none`，理由是本批零代码改动面。列在这里是让本批新增与改动的文档面对得上。

### 验收对照

| # | 判据（必须成立什么） | 读法 | 判者 |
|---|---|---|---|
| A1 | 设计档在盘，承载规则 1.1 至 1.3 与第 2 节边界 | 读 `docs/core/design/REPO-WORKSPACE-HYGIENE.md` | 设计评审（`advisor` type=design）与用户 |
| A2 | 暂存目录的 48 个原名在仓根零命中 | `Get-ChildItem <暂存目录> -File` 取名逐个 `Test-Path` 于仓根，实测 `names=48 stillInRoot=0` | 主 agent 收口 |
| A3 | 仓根面回到入仓面：15 目录与 8 仓级文件，无 `*.log`、无 `*.out`、无 `tmp-*.mjs` | `Get-ChildItem -Directory -Force` 与 `-File -Force` 各取计数，实测 `rootDirs=15 rootFiles=8` | 主 agent 收口 |
| A4 | 原件都在仓外暂存目录：49 条目 = 48 原件 + 一本挪出说明 | `Get-ChildItem <暂存目录> -File` 计数，实测 `stashEntries=49` | 主 agent 收口 |
| A5 | 挪移没有改到追踪面 | `git status --porcelain` 对 48 个名字做匹配，实测 `statusNameHits=0` | 主 agent 收口 |

### 关键决策

**D1 可逆挪移，不直接删**。代价 = 48 次 `file_ops`；理由 = 被排除的件在 git 里没有回滚点（design §1.3）。

**D2 新建设计档，不并进 `docs/core/design/WORKSPACE.md`**。理由见本节机制勘察 `existing:` 一条的逐字引文。代价 = 设计树多一份档；省下的是一份档不再答两个问题。

**D3 设计档不列 48 个名字**。逐名清单与读数随批收口失效，按 METHODOLOGY F2-4「设计不包含会随本轮结束失效的施工账」。名单与读数留在本档 §1 与 §5。

**D4 设计档不载入「门放行面」**。`engineering design gate` 的放行面属 `thincoder-core/agent/dispatch.mjs` 的实现面，写进仓根卫生设计档会把它读成一条卫生规则。§1 时点草案的这一条落在此处不上档。

### 上抛项

[上抛·待裁] 需求层缺一条覆盖「仓根产物落点」的需求点。本批按 §1 裁决建了设计档，设计档的依据行写的是用户逐字与该缺口。需求档归主 agent：补一条需求点（板 core，trigger 归批），或裁「不需要需求点，设计档依据行自立」。

### 勘察行

探查预算 6 次，本批用满 6 次：整份批档与项目清单、标准层三档、ledger 查询、仓根与暂存目录清点、两份 WORKSPACE 档对读、验收读法复跑。未超预算。

### 设计评审修正轮（reviewId `53b5076c-c701-4960-81fe-eac661d10de0`，2026-11-26）

评审七条裁决的处置与落点，逐条按编号：

| # | 处置 | 落点与改动 | 复核 |
|---|---|---|---|
| 1 | 已落 | §2 受影响文件机读表的分拆格保持 `—`，并补档位结论行：三行都是文档档，不受 CODE-TIER 设计时线与收口线判定，复核命令 `none`。 | 读本节受影响文件一节 |
| 2 | 已落 | §2 机制勘察补齐三答：`existing:`（docs 两树与 WORKSPACE 机制归属表，无一件承载落点）、`existing but unusable:`（仓级 `.gitignore` 五条只排除、不声明落点）、`none found:`。 | 读本节机制勘察 |
| 3 | 已落 | §2 机制勘察补 `index.publicRepos` 两面结论：`../.thincoder` 无项目清单与文档层，同一主题现行规定 = 无；`../thincoder.com` 的 `docs/` 树检索 0 命中，同一主题现行规定 = 无。 | 读本节机制勘察 |
| 4 | 已落 | §2 集成 delta 补 `test/RTM.md` 索引逐字结论与 D-1 / D-2 / D-3 各一句「未变」，作为 `none` 的依据。 | `docs/core/design/TESTING.md` §11.15 |
| 5 | 已落 | 设计档 §1.2 改为判据加 Why，并引 `thincoder-core/prompts/persona-engineering.md` §「实施派单结构」为采用点；执行面成文留在提示面一处，本档不复制。 | 读设计档 §1.2 |
| 6 | 已落 | `docs/README.md` §4.1 总表补「仓根工作区卫生 · — · `core/design/REPO-WORKSPACE-HYGIENE.md`」一行；`docs/README.md` 列进本节机读清单。 | 读 `docs/README.md` §4.1 |
| 7 | 未落（Deferred） | 判据「需求覆盖」在需求层无覆盖档，补不补需求点、以哪一块为板归需求主人。§6 已记依据行与需求点句的差别。 | `§6` 设计面一节 |

**勘察行（修正轮补）**：本轮的探查预算在上一轮已用满 6 次，修正轮只做点修，没有新开勘察面。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：已签发（pass）· 2026-11-26

    本轮无结论表
    VERDICT: pass
    计数：不可得出

## §4 用户批准（主 agent）

## 批准

批准人 = 用户。四条逐字：

- 2026-11-26 01:14「清掉吧，那些都是垃圾。」—— 授权清仓根这 48 个一次性日志与探针。
- 2026-11-26 01:19「做吧」—— 授权走门开着的出辖路径（`file_ops` 对 manifest 树外目标放行），把 48 项可逆挪到仓外暂存目录。
- 2026-11-26 01:35「开工」—— 设计席开工词，本批进入收口派单。
- 2026-11-26 01:47「收口吧」—— 授权收口本批。

**收口形态**：本批的活已在 01:20 完成（48 次 `file_ops move` 全部返回 `Moved`，仓根 `ls` 0 命中，`git status` 与挪移前同形，仓外暂存目录 49 条目）。收口做两件：其一，让设计档 `docs/core/design/REPO-WORKSPACE-HYGIENE.md` 过设计评审；其二，评审过后结算 #21 并冻结本档。**本批不改代码，不新增门禁、扫描、提示词或集成用例。**

## §5 实施记录（eng-coder）
## §6 验证与收口（父代理）

### 验证与收口（2026-11-26）

#### 验证读数

- 48 次 `file_ops move`，48 个 `Moved` 回执，0 个 `Error`（尺 = 逐次调用回执）。
- 仓根 `ls`：清单 48 个名字 0 命中（尺 = 逐名对照）。
- 仓外暂存目录 `ls`：49 条目 = 48 原件 + 说明（尺 = `ls` 条目数）。
- `git status`：与挪移前同形，本批新增的两份批档为自称产物；另两项 `M docs/core/design/PROMPT-SYSTEM.md`、`A docs/core/standards/TERMINOLOGY.md` 是另一实例的在飞活，本批零字节触碰。

#### 设计面

- 设计档 `docs/core/design/REPO-WORKSPACE-HYGIENE.md` 过 design 评审，reviewId `53b5076c-c701-4960-81fe-eac661d10de0`，verdict pass。七条裁决落本档 §1。
- 第 7 条（需求覆盖）落 `Deferred`，理由与出口：判据在这一份设计上无法执行，因为需求层无覆盖“仓根产物落点”的档。设计档依据行如实写“需求层尚无覆盖本机制的需求档，这是缺口，已上抛主 agent”。**依据行与需求点句是两件事**：依据行引的是用户逐字原话，需求点句说的是“没有需求档”，别把两件事读成一件事。补不补需求点、以哪块为板，是需求主人的裁。

#### 落地核对

**落地核对：无**。本批不改设计句；48 个原件是仓/worktree 的产物，不属任何设计文档的对象。

#### 文档检查闸

收口调用 `batch close` 时跑。读数抄在 close 自己的回执里，本节不转写。

#### 本批新债

**本批无新债**（`0 条`）。

#### 本批范围外、报给用户不登账的两件

1. `docs/core/design/DOC-SYSTEM.md` 第 135 行把 render-core 的需求入口写成 `docs/desktop/requirements/REQ-DESKTOP-PROJECT.md`，而盘上 `docs/render-core/requirements/REQ-RENDER-CORE.md` 在，且 DB-RENDER-CORE 第 3 行自己是需求指针。属另一机制面（文档体系的地图），不属本批对象。
2. `docs/core/design/modules` 声明为零档，`docs/README.md` 的层表无 modules 行。同上，不属本批。
