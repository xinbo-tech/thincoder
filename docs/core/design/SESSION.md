# 会话与历史（SESSION）· 设计

> 需求 = `docs/core/requirements/SESSION.md`。
> 相邻设计档：`CONTEXT-COMPACTION.md` 的双线与 `MULTI-INSTANCE-COLLAB.md` 的三态属主。对齐 = 主存有界读、派生面零权威。
> 勘察证据：已读槽存储、认领、记录 sidecar、索引、盘面清单和账本自愈。相关 = 当前槽与记录契约。

## 1. 文件模型

sessions 根使用 cwd 的完整 sha1：

```text
{hash}.json.N                 槽主文件
{hash}.json.manifest          active、认领、摘要缓存
{hash}.json.manifest.{end}    本端 marker
{槽文件}.d/                   append-only 人读记录
```

端名经 setSessionEnd/sessionEnd 注入，marker API 接受显式 end。createdBy 只在首次物化写入，老槽不回填。

## 2. 槽 JSON 与恢复

version 2 含 history、contextHistory、轮记录 turns 与压缩检查点。saveSession 写当前粘性槽并原子替换；saveLines 等端侧写者保留未知字段。

槽里两条线各一个键，谁也不从谁算：`history` 是人读线（slim 后，见 §5），`contextHistory` 是机读线本身——保存当刻内存里那条折叠过的线，逐条原文。

| 键 | 内容 |
|---|---|
| `history` | 人读线：slim 后的记录（§5）。端侧面板、`read_history` 与旧槽播种读它 |
| `contextHistory` | 机读线本身：保存当刻 `agent.history` 的**嵌套数组**逐条原文（外层每元素一轮、内层这一轮自己的消息；注入一条都不在这条线上——见 `CONTEXT-COMPACTION.md` §1.1 的「注入的三段：按存活期分」），**唯一恢复来源** |
| `turns` | 全部轮记录，含被摘要覆盖的那些（人读回查、VSC 端恢复 `_turns`、折叠续记）。不作机读线的恢复依据 |
| `compactCheckpoint` = `{ compactionSummary, turnsCovered }` | 压缩状态：`compactionSummary` = 压缩摘要原文；`turnsCovered` = 压缩当刻算出的已覆盖条数，判据按外层轮元素（`CONTEXT-COMPACTION.md` §6），不按运行期对象身份、也不按下标账。无压缩 ⇒ 键缺（不写 `null`、不写空对象）；旧键 `note` 装回时也认一次，写只写新键 |
| `pendingInject` | 待发队（B 段一次性事件的载体）：条目 = 消息 `{ role, content }`，发送时拼在 A 段之后（请求末尾）、**回合结束时**清空。清的是投递副本：待处理账本 `_pendingAsyncResults` 一条不动，已投递的条不因副本清空而再投一次——未签收轮照计，满 `DA_MISS_LIMIT` 走升级终局披露。旧键名 `pendingReminders` 装回时也认一次，写只写新键（`CONTEXT-COMPACTION.md` §1.1 的写入面 ∥ 装配线） |

在途 ∥ 异常段不再单列键：它就是机读线的尾段，随 `contextHistory` 一起落盘、一起装回。

`turns` 每项形如 `{ userRequest, finalResponse, taskState }`，保留窗内两轮另带 `toolProcess`（该轮工具段的裁剪副本，不展开进机读线）：轮记录供人读回查、覆盖账与 VSC 端 `_turns` 恢复读它，不参与机读线的成形，也不与嵌套数组的位置互读（两者关系见 `CONTEXT-COMPACTION.md` §1.1）。

槽里这两个键——`contextHistory`（机读线本身）与 `turns`（轮记录）——都不经过 `slimForDisplay`；截断面的射程见 §5。

读回槽时 `turns` 逐项归一，白名单保留 `toolProcess`——存下去的形状读不回来，等于没存。`contextHistory` 逐元素归一，白名单 `messages`（外层只有轮这一种元素）。

applySession 的恢复权威顺序单点定义如下，三支按序判、命中即止：

1. `contextHistory` 非空且已是嵌套形态（外层每元素一轮）⇒ 机读线 = 它，**逐条原样装回**：不从 `turns` 重拼、不从 `history` 补。判据 = 与存进槽的那条线同层、同序、逐条同内容。
2. `contextHistory` 非空但是带 `turn` 的旧扁平形态 ⇒ 按 `turn` 分组重建嵌套：同 `turn` 的连续消息成一轮元素的内层、无 `turn` 的消息（旧线里的注入）落进它前面那一轮的内层、顺序与文本一字不改；整条都没有 `turn` 时全部落进一个轮元素（数不出轮界，保留窗起点取不出、等价于不收紧）。装完把 `turn` 字段删掉——装回的线因此不与旧槽逐条同形。
3. `contextHistory` 空 ⇒ 由 `history` 播种，`stripTruncatedToolArgs` 剥掉被 `slimForDisplay` 截断的 tool 参数（半截 `\uXXXX` 会毒化首个请求）。

装线前过一次 `mergeAdjacentAssistantEchoes`（`CONTEXT-COMPACTION.md` §6 的 D-CC18 ∥ D-CC19，与 VSC 端同一口径）：干净输入返回同一引用，只有盘上带着病态相邻 `assistant` 的线会被归并——那是为一道实测 400 守的门，不是对线的再加工。

打开态读数 `sessionReading` 按同一顺序选线（`contextHistory` 非空取之，否则由 `history` 播种），也同过这一道归并：同一个槽在打开时与恢复后读的是同一条线，状态行百分比不因换了消费者而换一条。分母按槽档封顶：`sessionReading` 把档位绑在经过合并的那份拷贝上（`caps` 入参 = `config.agent.contextCaps`），有效窗口 = `min(模型窗口, 档位上限)`——两个方向（打开态 ∥ 恢复后）读数因此各自等于核读数，且不同档的会话读数不同。

恢复也把压缩状态播种回 agent：`agent._compactCheckpoint` = 槽里的 `compactCheckpoint`（键缺 ⇒ 不设，与「本会话还没压过」同义）；`agent._turns` = 归一后的轮记录。

压缩摘要同时播进注入段：`agent._inject` 固定次序的第 1 格（`compaction-summary`）= 槽里的 `compactionSummary`——它不落机读线，不播就丢了下一次请求的压缩上下文。

会话头块不落槽：它是环境不是对话，下一次 run 起点由机制现读现写（`CONTEXT-COMPACTION.md` §1.1「会话头块」）。除 `compaction-summary` 外的 A 段各格也都不落槽：时间 ∥ 邻居实例 ∥ AUTO 模式 ∥ 域文本 ∥ 端采集编辑器上下文由各自的写入方在下一轮 `prepareRun` 重新拼；任务回注与工作状态块在下一次压缩重新生成（`CONTEXT-COMPACTION.md` §6.1）。B 段的待发队走槽键 `pendingInject`（上表），不在这句的射程里。

保留窗起点不靠运行期的对象账，也不靠下标账：它由外层的轮元素位置给出（窗与起点的定义单源在 `CONTEXT-COMPACTION.md` §1.1「保留窗与跨轮清理」，此处不复述算式），`retentionWindowStart` 与跨轮清理都按这个位置读。线本身随槽走，位置随之恢复——不重扫线，也不重建身份表。

重启因此不改变保留窗这条边界：压缩切点与 prune 保护尾照常收紧，更早轮次的调用与结果在轮登记那一刻照常离开线上。旧槽里那批注入消息随它所在的轮按原样装回，不筛、不丢弃；装着它们的那些轮自成一个元素之后，新轮登记便按新线自愈（`CONTEXT-COMPACTION.md` §1.1 的槽与迁移）。

播种的键缺失等同没有：不报错，也不回写槽。

旧 v1 的截断 tool 参数按当前安全规则处理。

sessionStart、activeProvider、activeModel、effort、createdBy 等随当前字段契约保存。无有效 provider 时走 PROVIDER 的统一选择/提示。

## 3. 认领与并发

sessionId 标识进程。ensureActive 先清死主，再选择可用 active、缺失文件的空号或新号。

process-probe 提供批量探测与 ownerState 三态；unknown 保守保留，不当作死主。

saveManifest 只在 ENOENT 首建或可信对象基座上读-合并-写。deletions/setActive/release 显式传递，损坏基座拒写并保全。

guardForeignSlotFile 在异会话或更新版本前轮转备份。写盘使用原子临时文件，manifest 写后结构读回。

## 4. 生命周期

newSession、switchToSlot、claimSlot、ACP close 与项目切换计算本进程其余活绑定，释放不再绑定的认领。

switchToSlot 直接读目标槽；被活外人占用时按宿主当前拒绝或 fork 语义，不能双写。

优雅退出 releaseClaimsAll，保留本端 marker。崩溃路径仍靠三态探测。

## 5. 记录 sidecar

`pushRecord` 是人读线留档的单点（机读线零触）：digest ∥ subagent 记录与真实异步通知（异步结果、consult、子 → 父、中断提示）的持久写入都走它。`pushReal` 写对话时向绑定 recordStore 追加 slim 后人读条目，那一半与 `pushRecord` 同源（核内 `appendHumanLine`）。

盘上这条人读线是 slim 后的形态：`tool` 内容截到 500 字符、`tool_calls.arguments` 截到 300 字符。截断面的射程 = 人读线：槽 JSON 的 `history` 键与记录 sidecar 都按 slim 存；槽里的 `contextHistory` 与 `turns` 两个键逐字落盘，不在截断面上。

`history` 一词在这里有两个所指，读的时候先认它是哪一个：内存里的 `agent.history` 是机读线那一条（逐字），槽 JSON 的 `history` 键是人读线那一条（slim）。同一条工具结果在两个位置上长度不同，那不是矛盾，是两条线。

取回面 `read_history` 的截断标记必须与这一事实一致：它截断的正是盘上已经没有的那部分，标记只报截了多少，不把读者指向一个取不到全文的位置——一句假承诺让模型以为自己能取回原文，它就不再重跑那个工具、也不再问。

sidecar 使用定长 JSONL 段，只有末段追加。meta 含 segSize、identity 和 degraded。

绑定时：

1. identity 不符则隔离陈旧 sidecar 并重建。
2. degraded 或 JSON 更长时以 JSON 重建。
3. sidecar 不短于 JSON 时以 sidecar 为准。
4. 人读内存恢复为当前尾窗。

append 失败即停写并标 degraded；只能追赶仍在窗口内的连续缺口，不能写洞。

槽投影可流式拼接段文件；删除和 GC 联动清理。

## 6. 列表与摘要

listSlots 枚举实际槽文件。元数据依次使用新鲜摘要、小档全读、大档早键截读和 stat 兜底；读字节有总预算。

摘要 ts 与槽 mtime 比较；updatedAt 是会话逻辑时，不能替代 ts。计数不可得为 null。

摘要自愈有打开/切换顺手补写、列表后的有界懒核实和正常保存三条路。懒核实异步、分块、单飞、失败负缓存，不拖启动。

manifest 摘要不决定清单、打开或保存。

## 7. 会话派生索引

session-index.db 是零权威派生库，包含 sessions/messages/tool_calls/FTS/meta。

- sidecar 按段号、字节、mtime、tail hash 增量。
- JSON 源按当前整档水位重建。
- identity 变化、源切换、段缩水触发重建。
- 源消失清行，索引不复活数据。
- 写面单事务，FTS 与消息同删。
- 坏库保留现场后重建。

查询路径：本会话记录存储 → 指定槽索引/JSON 回落 → all 的已索引 FTS。索引不可写时回落主存，不改变业务记录。

## 8. 标题与偏好

isRealUserMsg 统一标题源。generateTitle 统一请求，ensureSessionTitle 在回合尾保存前调用，失败下回合可重试。

setSlotPrefs 写 provider/model/effort；resolveEffortPatch 按模型枚举归一。applySession 在模型恢复后施加 effort。保存必须携带 effort，避免整对象抹除。

mode 是会话级 tiny/normal/engineering 权威值。恢复会话时从会话历史取：优先槽内合法 mode（旧字面 minimal 归一为 tiny，见 CONFIG §5.4），旧槽没有 mode 键才读槽里的 engineering 布尔迁移值。启动时没有可恢复的会话（无槽）⇒ normal；配置 agent.mode 不作为新会话起点。`/new` 从当前会话的槽取模式，不取配置默认。模式命令或宿主控件更新当前 agent 与槽；取得后同步派生 config.agent.engineering，下一轮 prepareRun 使用同一 mode。

槽写回面在写回前同样归一：`thincoder-vscode/src/extension/panel-session-write.mjs` 以核 `normalizeWorkMode` 处理读到的旧 mode，旧槽不会把 `minimal` 原样写回。

## 9. 可观测记录

logEvent 记录当前 slot 写时点，不读路径刷屏。droppedDesignTokens 只度量离开当前生效集的未过期凭证。

digest/subagent 记录经 `pushRecord` 追加（人读线留档单点，机读线零触），historyWindow 在 records:true 时读取；宿主按当前呈现契约重建。

## 10. 验证

验证面按面分组：

- 槽：迁移、双线、并发占用、未知属主、认领释放、sidecar 身份 ∥ 缺口 ∥ 崩溃、列表预算、摘要拒写与自愈、索引增量 ∥ 回退、偏好恢复。
- 线：机读线整条落槽与回读、重启装回的线与退出前逐条一致、无 `contextHistory` 的旧槽由 `history` 播种的回退、打开态读数与恢复选同一条线。
- 轮界：跨轮清理只删调用块与配对结果（其余消息原对象原序、混合消息删调用块留文本）；保留窗起点按外层轮元素位置读，重启前后同一套判据——起点、压缩切点与 prune 保护尾照常收紧，`shrinkOversized` 不碰保留窗；嵌套线整条落槽与装回同层同序（逐元素归一，外层只有轮这一种元素），带 `turn` 的旧扁平槽装回时重建一次嵌套、随后删掉字段、旧槽里的注入随它所在的轮按原样装回；线上只有三类消息 = 真实用户输入 ∥ 模型回复 ∥ 工具结果。
- 压缩检查点随槽播种。
