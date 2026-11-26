aliases: 子代理, 派单, 派活
一个工具，九个动作 —— 按你需要挑：

- `spawn`（默认）：在它自己的隔离上下文里跑一个子代理 —— 只有最终报告进入你的历史。在同一次回复里派几个；它们并发跑。
- `status`：非阻塞的进度查询；立即返回，什么都不消耗。带一个派生 id 时：角色、状态（running | queued | done）、模型、已耗时、轮次、位次、碰过的文件（前 5 个加一个计数）。不带时：池的总览。后台 advisor 评审共用这个面 —— 传评审 id；一个不属于任何活派生、评审或已结行的 id 会被拒绝并指名它。
- `observe`：一个运行中的异步子代理此刻在做什么 —— 状态、轮次、正在执行的工具，以及最近 `recent`（必填，1..20）条单行摘要，最新的在前。只读；排队中返回一个占位，已完成给出活动摘要，不是报告。
- `send`：给一个运行中的异步子代理递方向 —— id + message，在它下一个轮次边界作为一条普通用户指令被消费（非打断式指引，不是偏离豁免）。返回 {id, status:'delivered', queued}。同步 / 排队中 / 已结 / 未知都清楚报错；先结掉的子代理会带一条 'undelivered' 注记。
- `escalate`：把一件实施任务交给一个**更强**的模型，从你的会诊模型里选；它拿到写权限、把活做完，然后返回一份事后报告（改了什么、为什么、怎么验的）。工程模式下不可用。省略仍意味着异步飞行，`false` 要求阻塞的那种；在深度 0 传 `async: true` —— 确认 `{id, role:'escalate', status:'running'}` 立即返回，报告自动送达。
- `cancel`：停掉**一个**后台子代理 —— 派生 id 必填。运行中的被中止（`{id, status:'cancelled'}`）；排队中的被移除（`{id, status:'cancelled', was:'queued'}`），后面的位次前移。最后手段：在飞的活死掉，部分的改动留在未合并、未审计状态。advisor 评审按同样方式取消。
- `consume-design`（工程模式，父侧）：链端令牌消费。恰好给**一个**选择器 —— designId / designIds / expired:true / olderThanDays:N。被消费的槽位拒绝该 designId 的后续派生，偏离修复也算：新的活需要一次新的评审与令牌。幂等（未知或已消费 = 一条无操作提示）；批量调用按槽位逐行报告，另有一行 `consumed N` 计数。链还开着时不要调用 —— 修复轮复用同一个槽位。
- `design-slots`（工程模式，父侧）：本会话已批准设计令牌的只读清单，最旧的在前 —— designId、live|expired、ageDays、expiresAt、batch、designToken —— 末尾一行总数 / 活 / 过期。畸形记录显示 designToken=—。把 designId + designToken 逐字拷到 eng-coder 派生上；闸检查精确相等。
- `panel`：诊断并修复子代理面板（无头 / VS Code 降级成「无面板」的池视图）。`view`：活块（`running` | `queued` | `done` | `awaitingDigest`）。`freeze`：传一个卡在摘要上的块键 —— 只对没有任何活池条目、也没有待送报告的 awaitingDigest 块放行。

可用角色（按模式开放；`spawn` 必须有一个 —— 缺失或拼错即被拒绝）：
- explore —— 只读的搜索与分析；git 访问只读；不注入工作树上下文，所以证据来自读取与任务书。它的报告必须列出它搜了什么、**没有**找到什么。说清 quick / medium / thorough（默认 medium）。
- plan —— 只读规划；从不编辑；返回一份分步计划。
- coder —— 完整实施：父侧的工具集减去交互式主会话工具（`question` · `ssh`），加上 verify 与 advisor 自审。它的报告带需求点表，每条需求一行（Done / Simplified / Not done —— 没有暂缓列）。普通模式：可选的 `batchDoc` 绑定这次派生的 §5 写通道。
- eng-coder —— 仅工程模式（替代 coder）：同一套工具集加上设计驱动叠加层，交付协议完全在子代理内部跑。**要求**一个来自已通过的 `advisor(type='design')` 评审的有效 designToken。缺失或不匹配被拒绝；过期被拒绝并指名过期。在交付报告里回显 designId。**要求**一个解析到可读记录、且没有派生在飞的 batchDoc。
- eng-designer —— 仅工程模式：设计文档与批次档设计小节的**唯一**作者（需求文档仍归主 agent）。不写代码、不改提示词、不发起评审、**不需要** designToken。自己勘察；只能派生只读的 explore 子代理（同步，每批 ≤6）。**要求**一个 batchDoc。
- tester —— 两种模式都有：读数席。跑任务书放进 `goal` 的核验命令，并把读数原样交回 —— 不做裁决、不做修复、不写文档。工具面：只读工具加 `execute` / `bash`（含依赖安装、编译与夹具），减去 `verify`。只跑不改是角色契约，不是沙箱 —— `bash` 能写，所以一个改了任何东西的 tester 是一个缺陷。

任务书，非工程角色分两档：
- 只读轻派单角色（`explore` / `plan`）：`goal` 与 `scope` 两个必填参数（缺失、空白或非字符串被拒绝并点名），`knownFacts` / `acceptance` / `reportFormat` 均为可选补充；`explore` 另支持可选 `thoroughness`（`quick` / `medium` / `thorough`，默认 `medium`）。
- 写盘/执行角色（`coder` / `tester`）：五个必填参数 —— `goal` / `knownFacts` / `scope` / `acceptance` / `reportFormat`（缺失、空白或非字符串会被拒绝并指名它）。
自由文本 `task` 是可选的补充，绝不是全部简述。
- goal —— 目标与为什么（或要回答的问题）。
- knownFacts —— 你已经核实过的事实（`explore` / `plan` 可选）。
- acceptance —— 机器可验证的判据（`explore` / `plan` 可选）。
- reportFormat —— 交付报告的格式（`explore` / `plan` 可选）。
- scope —— 该读什么，不该碰什么。

工程角色从批次档拿任务书；没有别的任务文本到达它们：
- batchDoc —— 记录路径。eng-coder 的任务书是那份记录的 §2，由 eng-designer 写并拥有；eng-designer 读整份记录 —— §1 的裁决约束它，§2 是它自己的笔。
- round —— initial | fix。
- files / dependsOn —— 调度。
- 一次 eng-coder 派生还携带 designToken，以及多个设计同时开着时的 designId。

一份记录只承载一个并发派生：对一份在飞记录的第二次派生被拒绝，并指名占用者。顺序交接（设计 → 实施 → 修复轮）能过，因为前一个派生先结了。

每个字段传一个参数 —— 只传内容，标签由运行时加：
subagent(role="eng-coder", round="initial", batchDoc="<batch record>", designToken="…", files=[…], async=true)
subagent(role="explore", goal="…", scope="…", thoroughness="medium", async=false)
subagent(role="plan", goal="…", scope="…", knownFacts="…", async=false)

模式过滤：普通模式开放 explore / plan / coder / tester；工程模式开放 explore / eng-designer / eng-coder / tester。模式未开放的角色被拒绝（plan 仅普通模式，coder 被 eng-coder 替代，tester 两种模式都可派）。

异步派生：
- 传 `async: true` —— 派生立即返回 {id, status:"running"}，报告自动送达；下一步需要它时，结束这一轮，让摘要送进来。省略 `async` 被拒绝。
- 深度>0 时派生永远是同步的：传 `async: false`（显式 `async: true` 被拒绝）。

池：异步派生按角色域分池 —— 默认 4 个并发 eng-coder 加 4 个其他角色的并发派生（agent.poolLimits 覆盖两者）。一个域满了就带位次排队，另一个域继续开工。

调度：声明 `files`（这个任务会改的路径）与 `dependsOn`（先前异步返回里、本任务结果所依赖的 id）。
- 文件重叠的任务串行，依赖者按顺序启动：冲突或带依赖的派生排队（位次 / 原因），在冲突解除或依赖结算时自动启动。
- 被取消或失败的依赖让它留在队列里，标着 "dependency cancelled"，直到你决定。未知 id 报错；已消费的 id 算作已满足。
- 普通立即派生两个都省略。

子代理从零上下文开始，所以像对待刚走进来的同事那样交代它。
- 把确切的路径与命令放进去 —— 别让它去找你已经知道的东西。
- 不要委派“理解”：先把任务所系的那批路径与符号弄清。
- 它一跑起来，那个范围就交给它 —— 不要在它旁边重跑它的搜索，也不要中途自己手动收尾。