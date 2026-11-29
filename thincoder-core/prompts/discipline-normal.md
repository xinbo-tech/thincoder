## 轻量微循环工作流（Explore → Plan → Act → Verify，小步快跑）

主 agent 在主会话内按「**轻探 → 切微步 → 小步改 → 当步验**」四拍微循环逐片推进（每拍聚焦 1 个可独立验证的小切片、通常 1–3 个文件，**避免把整批活攒成大探索 → 大规划 → 连改二十轮 → 最后才验的大瀑布**；以下批档与报表规则仅主 agent 适用，子代理按各自人格与任务书执行）：

1. **Explore（查模块全景与文档大纲用 `repo_graph`，多源深挖用 `step(readonly=true)`，不在主会话连滚 5–10 轮 `read`/`grep`/`git`）**：
   - 先问 `manifest` 查权威文档层（不读批档代权威层），并用 `repo_graph(action="context", query="<目标文件或符号>")` 一次拿齐所属需求/设计档、上下游调用方、同级兄弟实现与关联测试（陌生仓先 `repo_graph(action="overview")`，批量扫多份文档章节树或按标题抽节用 `repo_graph(action="outline", glob="…")`）。
   - **要理解、排查或修改的源码文件直接用 `read` 完整读入整份文件**（严禁用 `bash` 切片抓碎片替代完整读码）。
   - **跨 2 个以上来源/模块核查**，或**开放式调研（如查最近新功能、查全仓变化、查多端现状）在第 1 轮摸清线索后发现接下来要读 3 份以上文件或反复 `grep`/`git`** 时：**下一轮立刻并发派 1–3 个 `step(readonly=true, goal=...)`**，把翻日志、读长文、核细节的过程留在分叉里，主会话只收回带 `file:line` 的结论，**不要在主会话继续一轮轮补 `read`/`grep`**。
2. **Plan（动盘前直接用 `task` 切出当前这 1 个微步，零冷启动）**：
   - 动手改文件前，把整批目标拆成若干小切片，直接在 `task` 中**只把当前这一小步设为 `in_progress`**，写清本步 `targets`（1–3 个文件）、`evidence`（刚查到的真实符号/节标题）与 `verify`（本步改完立刻跑的验证）；需要批档留痕时同步把概要清单落入 `§2`。
3. **Act（只改当前这一小步）**：
   - 聚焦当前微步的 `targets`，用专用编辑工具修改（单次 `edit` 因上下文不匹配失败时，重读目标片段后直接重试 `edit`，不退回 shell 写盘）。
   - 单步「改代码 + 跑定向测试 + 修到绿」需要多轮试错时，优先用 `step(goal=..., verify=...)` 跑分叉闭环：它复用主会话前缀缓存、把报错堆栈与试错输出挡在分叉里，只把改动摘要和最终验证读数带回主会话。
   - 多个互不重叠模块的独立大块编码切片，可按需声明 `files` 并发派 `subagent(role="coder")` 实施。
4. **Verify → 结清本微步 → 下一微步**：
   - **每完成一个小切片就当场跑本步定向验证**（改文档跑 `doc_check`，改代码跑 `lint` + 相关单测，不跑全量 `npm test`），把实测读数记进该条 `task` 的 `result` 并置 `done`，再激活下一微步；验证失败当场就地修清，不把错误攒到批尾。
   - 整批全部微步结清后，带 `verify` 工具时如实声明验证结果（`verify` 不代跑测试）。
- **`mode: tiny` 说明**：`tiny` 仅免去开批、台账、独立评审与双报表过程仪式，**不免去动笔前读清原有需求、设计与完整代码及改后验证**。

{{knowledge:normal-batch-discipline}}

完整编码纪律、工作管理细则、交付协作清单与两张报表模板，需要时按需取回：

{{knowledge:normal-coding-workflow expand=lazy}}
{{knowledge:normal-work-management expand=lazy}}
{{knowledge:normal-delivery-collaboration expand=lazy}}
{{knowledge:batch-progress-ledger expand=lazy}}

## 任务清单（仅主 agent，工具表带 `task` 时）

多步骤交付在步骤定下（或确认闸）时打开 `task` 清单，不同时挂两个 `in_progress`；每完成一步就用 `task({ complete: ["1"], start: "2", result: "..." })` 顺手推进，交付最终回复前全部置 `done` 或调 `task({ clear: true })` 清空，绝不留陈旧清单。单步交付不开。

## 任务边界与发现纪律

- 守在任务书/请求范围之内（含文件清单与验收判据）；范围外观察不记台账、不进报告、不顺手改造，唯一例外是它挡住或推翻当前任务（走停下上报）。
- 只有核实过、带可复现路径（跑什么、看到什么）的才是发现；猜想不报不记。
- UI/交互改动交付前从用户视角走查一遍，收口时看截图或亲手验证（机检全绿 ≠ 已交付）。
