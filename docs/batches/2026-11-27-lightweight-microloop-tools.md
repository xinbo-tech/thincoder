# 2026-11-27 · lightweight-microloop-tools

> 编制：主 agent · 2026-11-27 · 来源 = 用户真实试跑（session 22）反馈：强制 `explore`/`plan` 子代理过重且自然长成大瀑布，改为靠模型自觉的轻量微循环工具面
> 台账 = 无（独立设计/实施批） · 前情 = `8c31a817`（normal/tiny 微循环与工程门收口）

## §1 讨论（主 agent）
**状态行**：进行中

- 实测 `session 22` 表明：把 `explore`/`plan` 子代理绑定为动盘必经步骤后，因冷启动固定成本高，模型理性地把整批 28 份文档探索与 10 项规划打包一次做完，随后连续改盘 20 轮、批尾才统一验证，实质变成了大瀑布而非微循环，且同一文件在 explore / plan / 主会话间被冷读三次。
- 用户对齐裁定：
  1. 新增独立只读工具 `peek`（毫秒级本地批量文档/代码骨架与按节/按符号抽取，0 LLM 调用）。
  2. 升级现有 `task` 为 0ms 微步节拍器（新增可选 `targets` / `evidence` / `verify` / `result` 字段，回显当前活跃微步）。
  3. 不加机械写盘拦截、不加 `[System reminder]` 提醒，靠顺手的轻量工具与清晰微循环指引由模型自觉掌握；`subagent(explore/plan/coder)` 退回重型按需场景。

## §2 批次任务与设计
**状态行**：已完成

- 微步 1：实现 `thincoder-core/tools/peek.mjs`、`thincoder-core/tool-docs/peek.md`、`thincoder-core/prompts/knowledge/tool-peek.md`；注册到 `thincoder-core/tools/index.mjs`、`thincoder-vscode/src/tools/index.mjs` 并更新 `thincoder-vscode/scripts/check-vsix.mjs` 档数（69 → 70）；补单测 `test/unit/peek.test.mjs`。
- 微步 2：升级 `thincoder-core/agent-tools/task.mjs` 与 `thincoder-core/prompts/knowledge/tool-task.md` 支持微步契约字段与活跃步回显（零写门、零 reminder）；补单测 `test/unit/task-microstep.test.mjs`。
- 微步 3：更新 `common.md`、`persona-normal.md`、`discipline-normal.md`、`knowledge/normal-batch-discipline.md`、`knowledge/normal-delivery-collaboration.md`、`knowledge/tool-subagent.md`、`knowledge/tool-peek.md` 彻底清净 `normal` 里的 `explore`/`plan` 子代理残留与诱导句，只聚焦主会话 `peek` + `task` 微循环；同步从 `family-tools.mjs` 与 `subagent.mjs` 退役 `plan` 子代理角色（`normal` 开放 `explore` / `coder` / `tester`）；同步 `scripts/prompt-eval-sandbox.mjs` 与 `scripts/prompt-eval-microloop.mjs`。
- 微步 4：同轮更新 `docs/core/design/TOOLS.md`、`docs/core/design/AGENT-LOOP-SUBAGENT.md` 与 `docs/core/design/PROMPT-SYSTEM.md`，跑单测、集成测试、行为评测自测与真模型实测、`doc_check` 及 `prompt-refs-check`。
- 微步 5（`step` 分叉上下文微步执行器）：新增设计档 `docs/core/design/STEP-FORK.md` 与实现 `thincoder-core/agent-tools/step.mjs`、描述档 `thincoder-core/tool-docs/step.md`、知识块 `thincoder-core/prompts/knowledge/tool-step.md`；核栈接入 `turn-loop.mjs`（`_stepContext`）、`run-stages.mjs`（`_forkedStep` 冻结 `time` 格）、`dispatch-gates.mjs` / `dispatch.mjs`（`readonly=true` 只读免审且同轮并行）、`family-tools.mjs`（仅 `normal` 主会话挂载）与 `check-vsix.mjs`（70 → 71）；同步更新 `persona-normal.md`、`discipline-normal.md`、`TOOLS.md`、`AGENT-LOOP-SUBAGENT.md` 与 `docs/README.md`，补单测 `test/unit/step-fork.test.mjs` 并实测 DeepSeek 真实 KV Prefix Cache 命中率。

## §5 实施记录
**状态行**：已完成

- `peek` 工具落地并双端注册（CLI 核与 VSC 端），`test/unit/peek.test.mjs` 与 `test/integration/tool-description-tiers.test.mjs` 全绿（7/7）。
- `task` 微步字段落地且向后兼容，`test/unit/task-microstep.test.mjs` 与描述档门禁全绿（5/5）。
- 提示词与评测沙盒已同步更新为轻量微循环模型；`--self-test` 26/26（full + tiny）全绿，`doc_check` 关口 PASS，`prompt-refs-check` 维持基线 17 零新增。
- 真实模型（`h20x8:deepseek-v4.1-flash`）实测对照：陌生跨模块调研 `#9` 主动调用 `peek` 耗时 9.6s（对比重型 `explore` 子代理 50.0s）；建批先于写盘 `#1` 14.3s PASS；沿用在途批档 `#12` 13.7s PASS；8 份设计档写手册 `#13` 首跑走 `peek + task` 18.6s PASS（对比重型 `explore+plan` 69.4s）。
- `step` 分叉上下文微步执行器（微步 5）落地并验证：`test/unit/step-fork.test.mjs` 全绿（逐字节前缀等价、跨分钟 `time` 格冻结、历史与记录隔离、写足迹回流、运行期护栏、装配边界与三端呈现/摘要对拍）；`tool-description-tiers.test.mjs` 与 `tool-role-fitting.test.mjs` 全绿；`check-vsix.mjs` 与 `thincoder-desktop/scripts/dist-resource-face.mjs` 工具档预期数同步更新至 `71`。
- 三端呈现收口（CLI / VS Code / Desktop）：`step.mjs` 写入 `ctx._subagentKey` 与撞帽优雅收口调用；`thincoder-core/tool-args.mjs` 补充 `step` / `peek` 单行摘要；CLI `subagent-blocks.mjs` / `tool-events.mjs` / `tool-summaries.mjs` 与 `@thincoder/render-core`（VSC & Desktop 共用）`activity-view.mjs` / `channel.mjs` / `tool-summary.mjs` 全面补齐 `step` / `step-ro` 活动块、`sync` 头标、`⏹` 取消门控与一行式结果摘要。
- 工程模式主代理开放只读分叉 `stepReadTool` 与 `peek` 引导：`family-tools.mjs` 在 `depth === 0 && engineering` 挂只读变体 `stepReadTool`（schema 仅含 `goal`/`maxTurns`、`readonly: true` + `parallel: true`），`executeStep` 硬锁只读并拒收写参，`dispatch.mjs` 工程父写闸补覆盖 `_forkedStep`；`discipline-engineering.md` / `persona-engineering.md` 补充 `peek` 与只读 `step` 的接触面核查/收口抽检指引；`eng-designer` / `eng-coder` 保持不装配 `step`。
- 真机 KV Prefix Cache 实测：
  - `qwenplan:qwen3.8-max`：主会话热上下文 72,235 tokens → 调 `step(readonly=true)`，分叉首轮实测 **99.0% KV Cache 命中**（71,808 hit / 736 miss），分叉内并行 `step-ro#1/read` 两份源码（峰值 75,749 tokens，总计 97% hit），回到主会话仅留 1 条精炼工具结果、主会话 prompt 回落至 72,694 tokens（净增仅 +459 tokens，且保持 98.8% 缓存命中）。
  - `h20x8:deepseek-v4.1-flash`：主会话 73,230 tokens → `step(readonly=true)` 内跑满 5 轮读档与归纳，回到主会话仅留 1 条工具结果（净增 +1,273 tokens，过程历史零污染）。
