# 台账机制（LEDGER）· 设计

> 需求 = `docs/core/requirements/ENGINEERING-MODE-V2-SPEC-LEDGER.md`。
> 相邻设计档：`docs/core/design/MANIFEST.md` 的项目归属和 `BATCH-RECORD.md` 的批次生命周期。对齐 = 同一项目根、同一批次指针；偏离 = 本档负责 SQLite 状态与工作项证据。
>
> 勘察证据：六态、指针、证据、批级结算与查询读数在 `ledger-db.mjs`（DDL、迁移表与库键）、`ledger-write-ops.mjs`（逐行写核与两个批级写点）、`ledger-tools.mjs`（声明与参数守卫）、`ledger-close.mjs`（收口重锚）与 `ledger-close-proof.mjs`（锚批结算门）各有落明的实现；需求侧口径见 `docs/core/requirements/ENGINEERING-MODE-V2-SPEC-LEDGER.md`。

## 1. 机制目标与范围

本地台账回答“这个项目还有哪些事、谁在做、做到了哪一步”。它不保存长正文，正文归需求、设计或过程文档。

范围包括 schema、状态机、参数守卫、项目根与库键、执行者、指针、证据、查询、分页、显示、批级操作和批次结算。

### 1.1 发现入账范围

入账的是这轮做不了的事，且由用户决定是否新增行。做的过程中发现、这轮能改或能派的，当场改，不入账。
发现必须带可复现路径或实际读数。主代理不自行开行。
开批同笔带出的行不属于自决——开批本身是用户发的要求，那一行是这次授权的必然结果。

**为什么**：当场能改的却记成债，用户还得再开一批。自行开行等于把「这件事现在不做」写成既成事实，而做不做、什么时候做由用户定。

## 2. 存储与 schema

主要实现：

| 文件 | 职责 |
|---|---|
| `ledger-db.mjs` | DDL、项目根、库键、开库与迁移 |
| `ledger-write-ops.mjs` | 逐行更新、关闭和写门 |
| `ledger-cmd.mjs` | 查询、批级操作和结算 |
| `ledger-close.mjs` | 批次收口重锚与收口预检（`ledgerReanchorBatch`、`assertLedgerCloseDisposition`） |
| `ledger-migrate.mjs` | 变体迁移、只读审计与 `DATA_COLUMNS` 列集单源 |
| `ledger-tools.mjs` | 工具 schema、参数守卫和动作分派 |
| `ledger.mjs` | 共享导出、扫描与展示 helper |
| `ledger-surface.mjs` | 共享展示机制 |

items 保存以下持久字段：id、uid、kind、status、title、board、req_doc、task_book、evidence、trigger、executor、resume_when、created_at、updated_at、closed_at。

**行身份**：

- `uid` 是跨机唯一的行身份（UUIDv7——RFC 9562：48 位毫秒时间戳 + 4 位版本 7 + 12 位 rand_a + 2 位变体 + 62 位 rand_b），整数 `id` 原样保留。
- 两者职责不同：`id` 给人读（批档头部、对话引用），`uid` 给机器认（将来本地账与团队账的关联字段）。选 v7 不选 v4 的理由是时间前缀让字典序等于创建序。
- 老库在写面开库时对 `uid IS NULL` 的行逐行回填；读面零 DDL 零回填。
- `uid` 进 `DATA_COLUMNS` 与 `TOLERATED_MISSING`，迁移时逐行保形——不保形就等于每次迁移换一批身份。

同库保留历史 `doc_edges` 表结构以兼容旧库；现役项目知识图谱（`repo_graph`）采用独立轻量 SQLite 缓存库，存储与同步设计归 `docs/core/design/REPO-GRAPH.md`，本档不重述。

数据库约束覆盖 kind、status、trigger 和活跃行 task_book 非空。工具层另负责指针在本笔写入时的解析与存在性。

老库通过幂等 ALTER 添加后加列。迁移与审计使用显式命令，不随普通打开改写业务行。

### 2.1 库键与项目根

库键由 `ledgerKey(root)` 统一生成：

```text
sha1(normalizeCwd(root)).slice(0, 16)
```

项目根由 `resolveLedgerRoot` 使用 `owningProject` 推导：从动作目标沿祖先链取最近带 manifest 的目录，不向下选择子项目。库文件存在不构成项目标记。

工具面以上下文规定的会话锚为边界；其他读导出可使用自己的目标边界。多项目工作区无根时报告候选，不猜。


### 2.2 变体迁移与审计

`thincoder ledger migrate --dry-run` 只读报告。`--confirm` 先备份，再在事务中迁移、读回核验，并将源库移入回收目录。

`thincoder ledger audit` 只读分类，不删除残档。数据列以 `DATA_COLUMNS`（单源 = `ledger-migrate.mjs`）为准；id 可重发，映射写入报告。

四类情形一律拒绝迁移，不降级为成功：缺数据列且缺的列落在容忍集外、源库带 `-wal` / `-shm` 伴生档、源库或目标库不可读、目标库被另一实例持写锁。

容忍集是三列 `TOLERATED_MISSING = executor ∥ resume_when ∥ uid`（单源 = `thincoder-core/ledger-migrate.mjs`）：缺的列全落在集内 ⇒ 照迁（`executor` / `resume_when` 按 NULL 映射；`uid` **当场生成**——留 NULL 会让迁入行在下次写面开库前无身份）；任一缺列在集外 ⇒ 拒，报文点名缺的列。三列各对应一代旧 DDL：`executor` 早于 F-LX1，`resume_when` 早于 P5 落地，`uid` 早于行身份落地。

## 3. 状态机

| 当前状态 | 允许目标 |
|---|---|
| 待讨论 | 待设计、在途、已废弃 |
| 待设计 | 在途、已废弃 |
| 在途 | 待核销、待讨论、已废弃 |
| 待核销 | 已核销、在途、待讨论、已废弃 |
| 已核销 | 终态 |
| 已废弃 | 终态 |

待讨论/待设计不能直接进入待核销或已核销。核销唯一来源是待核销。退回待讨论需本次 evidence 理由，并清 task_book、trigger、executor。

### 3.1 executor

进入待设计或在途时，executor 取本笔显式值，缺则本会话 sessionId，再缺则行现值，最后为 NULL。待核销→在途恒写本会话，显式值不覆盖这条机器语义。

离开在途、退回待讨论和撤回时清 executor。核销不因此改写。executor 是可见归属，不是锁；判活失败不得误报死亡。

### 3.2 参数守卫

add/update/close/query/count 使用各自 schema 声明进行校验。校验先于数据库动作。

守卫覆盖：对象形态、未知键、必填、类型、枚举、空标题、id/batch 恰一、close 的动作形态和 cursor 形态。可空字段显式传 null 与略去同判——该字段不改；必填字段传 null 按缺失拒；入参整体 null 或缺省视作空对象，再逐条判必填。

### 3.3 批级操作

update/close 可携带 batch。通过 task_book 文件部分解析同一批次的行。

- update 逐行重判迁移表，拒绝项进入 skipped。
- close --batch 只结算待核销行，其他状态跳过并说明。
- 单行与批量共用逐行写核。
- 事务级失败回滚，不能把部分成功伪装为全部成功。

### 3.4 resume_when

resume_when 是可空自由文本。空串或全空白拒绝。

日期锚可参与 resume_due；事件锚不由机器判断发生。退回与重锚保留既有非空条件句：条件句已非空则原样留着，空的才落续启句，续启句按「旧｜新」（「｜」两侧零空格）追加进 evidence，旧 evidence 为空则直写。收口结清时证据前置 `收口 <YYYY-MM-DD>：`。

## 4. 核心接口

| 接口 | 用途 |
|---|---|
| `ledgerAdd` | 新建待讨论行 |
| `ledgerUpdate` | 单行迁移或字段补丁 |
| `ledgerClose` | 单行核销或撤回 |
| `ledgerUpdateBatch` / `ledgerCloseBatch` | 批级处理 |
| `ledgerQuery` / `ledgerCount` | 读与计数 |
| `ledgerBatchRows` | 选同批行 |
| `ledgerReanchorBatch` | 批次收口重锚与结算 |
| `assertLedgerCloseDisposition` | 收口完成清单只读预检 |

所有写入口共用迁移、证据、指针、锚批和 executor 规则。

## 5. 查询读数

| 读数 | 含义 |
|---|---|
| `aged` | 未决四态且行龄超过 `AGING_DAYS` 天；行龄源 = `updated_at`（缺则 `created_at`），时间戳缺失或不可解析时不算老化 |
| `overdue` | resume_due、dangling、unlabeled、aged 的首中结果 |
| `evidenceTooLong` | evidence 超过可读性读数阈值 |
| `taskBookOnDisk` | 当前 task_book 文件部分可解析且在盘 |

这些是计算字段，不写入 items，也不进入 DATA_COLUMNS。它们不自动阻止更新或关闭。

## 6. 指针与批次门

### 6.1 task_book 写门

结果行处于在途、待核销或 trigger=归批时，task_book 必填。

本笔新写 task_book 或新写 trigger=归批时，指针必须非空、文件部分可解析且目标在盘。只改其他字段时，旧指针目标已清理不形成额外阻塞；重新指到不存在目标仍拒绝。

### 6.2 批次收口

batch close 与 status→已收口共用：

- `completed`：本批完成的在途行 id 数组。
- `closeEvidence`：本批实际工作证据。

未点名的在途行阻止收口。已完成行在同一事务中从在途经待核销到已核销；既有待核销行一并结算。closeEvidence 追加到各行 evidence。

非活跃行（待讨论 / 待设计）按 trigger 分流：`认账不排期` 零触；已是 `条件` 的记录不改（alreadyAnchored）；其余改挂 `trigger=条件`，resume_when 为空则落续启句「原批 <批档名> 已收口，须另起批次接手」，非空则保留现值并把该句追加进 evidence。任一行拒即 ROLLBACK，台账零改，回执点名 failed，不写成成功。

### 6.3 开批同面

同 board 有未决行时，batch create 需：

- 用 ledger 接手一条；或
- 用 newDebt 说明这是不同工作。

预定指针的合法认领路径优先于同面新债判定。ledger 与 newDebt 不同时使用。

### 6.4 预定指针

预定值以标记 `（预定）`（`RESERVED_POINTER_MARKER`）结尾。文件部分以调用方传入的 `cwd` 所属项目根为解析基准，解析结果须落在本项目的批档根之内：判据 = `docRootPaths(docRoot.batches, root)` 的前缀包含（恰等，或后随 `/` —— 与 `isBatchFace` 同一谓词），依赖的 manifest 字段只有 `docRoot.batches` 一个。该字段显式为 `null` ⇒ 本项目没有批档面，预定指针写入即拒。

落在批档根之外的指针不是预定：那不是「档还没建」的合法态，而是一条永远认领不到的死指针，写入时即拒并点名该指针与合法形。

批次尚不存在时 taskBookOnDisk=false，但不当作 stale。

认领只面向未开工行：待讨论与待设计是可认领对象，在途行的归属由 `ledger:"#N"` 接手径处理——两条径各管一类行，合成一条会让本批已开工的行被另一本批夺走。batch create 遇到同一路径唯一预定行时认领它，并将指针改为普通形式。多个预定行指向同一路径时拒绝。

认领与接手的同址比较只看指针的解析结果，不要求在盘：建档先写指针、后落档，接手判据若要求此时在盘，会把一条合法接手判成「另一批持有」。

在途行被接手时，若其指针仍带预定标记，同笔改写成普通形式。接手意味着该档已由本批建立，标记的「档未建」语义当场失效；带标记的行还会被一致性检查当作预定行整条豁免，留着的指针从此不再受检。

## 7. 查询与展示

### 7.1 查询字段与过滤

query 按 status、kind、board、trigger、task_book 等值过滤；count 只按 task_book 过滤，其余不接。query 返回 items 持久字段加 §5 的计算读数。

**状态过滤**：`status` 接受单值，也接受状态集合（集合按 `IN` 取）。工具层在 `status` 缺席时注入未决四态（`LIVE_STATUSES`）；不给 `status` 时，query 只回未决四态（待讨论 · 待设计 · 在途 · 待核销）。归档两态（已核销 · 已废弃）要 `includeArchived: true` 才回。显式 `status` 恒胜——`includeArchived` 在 `status` 在场时无效。

这个默认与 count 同口径：count 只在未决态行上计数，返回 `count`、`overdue` 与 `evidenceTooLong` 三项。归档行不进入未决计数。

### 7.2 分页

query 使用固定页大小和 `<updated_at>|<id>` keyset 游标。游标非法时拒绝，不回首页。

尾行给出总数、本页位次和下一页调用。下一页命令必须保留本页过滤条件。分页不承诺跨写操作快照一致。

### 7.3 可见面

状态标记按当前项目或工作区范围汇总需求与技术待办。显示老化、待处置和执行者信息时复用同一读数。

没有可动作项时不增加噪音。项目或数据库不可读时明确降级，不把未知显示成零。

## 8. 验收

验收覆盖：

- schema 与六态迁移。
- 参数失败零数据库副作用。
- 指针新写、旧指针和预定指针（批次根约束、认领与接手）。
- evidence 默认追加，与 `evidenceReplace: true` 同传才整段覆盖，旗独传被拒；退回理由与核销证据按各自入口追加。
- 单行、批级、批次结算和锚批门。
- executor 与判活三态。
- 查询过滤、分页、读数和工作区展示。
- 迁移备份、事务核验、回收和只读审计。
- 入账决定权：新增行的动作由用户决定，装配档与工具描述里没有自行开行的出口；开批同笔带出的行属于那次授权。

## 9. 边界

子代理不写本地台账：depth>0 的装配只给 `query` / `count` 两个只读动作，写动作只在 depth-0 出现。

不做团队服务端台账、项目内镜像、标题相似度匹配、自动接手、心跳写库或读数自动升级写门。

不为历史批档执行全库自动修复。清理由明确维护动作执行。

## 10. 状态诚实化

状态只表达工作事实：

- 未完成活跃行可退回待讨论。
- 已核销与已废弃是终态。
- 核销需要工作证据。
- 批次不替行主人猜完成。
- 锚批未收口时，不允许活跃行绕过 batch close 单独归档。
- 档不在盘、无指针和 retro-close 通过 notices 说明，不制造永久死锁。

## 11. 批档与台账双向收口

### 11.1 同向原则

活跃行与未冻结批档不能长期互相矛盾。正常路径由 batch close 同笔结算并冻结。

### 11.2 锚批门

核销与放弃都检查锚批状态。档 open 或状态不可判时，活跃行不能单独归档。

四种情形不阻塞，以 notice 随返回形回传：无 task_book（no-task-book）、指针解析后在盘不到（record-not-on-disk）、目标不是批档（pointer-not-a-record）、起点是待讨论或待设计（retro-close）。notice 不是工作证据。锚批已 closed 直接放行；open ⇒ 拒并点名指针；状态不可判 ⇒ 拒。

### 11.3 补关

当批次行集已全部归档，且唯一一致性读数为 open-but-settled 时，可以补关批次。补关只冻结并记录原因，不补造评审、批准或验证段。

伴随其他不一致、仍有在途行或状态 unknown 时不能补关。

### 11.4 取代与重开

被取代批次的收口以 `requireAllInFlight = false` 结算：完成清单点名的在途行照常两跳核销，未点名的在途行退回待讨论并改挂条件。重开只回收允许回收的行，归档终态不因此复活。
