# 2026-11-26 · eng-prompt-persona-slim
> 编制：主 agent · 2026-11-26 · 来源 = 用户 2026-11-26 15:26「开始吧。」第三批：人格减负。
> 前情 = `2026-11-26-eng-prompt-lazy-common.md`。
## §1 讨论（主 agent）
**状态行**：进行中
- **自动推进**：已授权 · 2026-11-26 15:19 · 依据：「可以，照这个计划来！」
- **已定决定**：第三批只删人格里已有家的工具/纪律配方；独有义务与被设计档钉住的节不搬。 · 依据：「开始吧。」 · 时间：2026-11-26 15:26
- **已定决定**：钉在人格里的落点可以改设计档迁走。六条生命周期从人格迁到工程纪律槽。 · 依据：「不要受设计档限制，设计档也是可以改的。」 · 时间：2026-11-26 15:28

### 对照表（删 / 留 / 迁）

| 人格段落 | 处置 | 已有家 |
|---|---|---|
| 写闸解析、拒绝字符串 | **删** | 纪律 `## Write-gate parameters` |
| `doc_check` 五种不报 / 解析细则 | **删** | `tool-doc-check` |
| `design-slots` 列出字段 | **删** | `tool-subagent` 的 `design-slots` |
| `subagent(...)` 形参与 `docRoot.batches` 解析 | **删** | `tool-subagent` |
| `agent.poolLimits = {…}` 配置形 | **删** | `tool-subagent` 池段 |
| 系统接口末两句（reminder / MCP） | **删** | `common.md` `## 系统接口` |
| `files` 目录拒因、并行节里重复的过程文件句 | **删** | `tool-subagent` 调度段；同档实施派单节已有 |
| 人格自己 `edit §2` 的调用形 | **删** | D7：派设计席改正 |
| 批次循环六条、节内首行引出登记题 | **迁** | `discipline-engineering.md` 同标题节。三席都装这一槽 |
| 评审收敛、交付链闭合、已定决定五步 | **留** | 只主 agent 编排 |
| 点火 / 覆盖账 / 落地核对 / digest-ack / 看门狗 | **留** | 人格独有协议字面 |
| 收口 `doc_check(mode:"gate")` 触发与拒后果 | **留** | `DOC-CHECK` 钉这段 |

六条迁纪律槽，不进 knowledge：explore / plan / tester 不是这六条的读者。`discipline-engineering.md` 不展开锚，所以必须是纪律档正文。

## §2 批次任务与设计
**状态行**：进行中

落点：`thincoder-core/prompts/persona-engineering.md`（删配方、迁走六条）；`thincoder-core/prompts/discipline-engineering.md`（承接六条，逐字）；`thincoder-core/prompts/knowledge/batch-cycle-register.md`（正文家改写）；`docs/core/design/BATCH-RECORD.md`（单源落面改钉纪律槽）；`docs/core/design/PROMPT-SYSTEM.md` §10.2（跨槽迁移列为第四件须用户裁定的操作）。

协议字面（`覆盖账`、`已定决定`、`[digest-ack #N]`、`[zero-write watchdog]`、`落地核对`、`已查无`、`未派出`）仍在人格。`暂缓 · 复核条件` 随六条进纪律槽。

## §3 设计评审
**状态行**：进行中

改的是落点，不是六条正文。对照：除标题行外，六条规则句从人格迁到纪律档逐字未增删。

## §4 用户批准
**状态行**：进行中

用户 15:26「开始吧。」；15:28「不要受设计档限制，设计档也是可以改的。」

## §5 实施记录
**状态行**：进行中

- 六条生命周期从 `persona-engineering.md` 逐字迁到 `discipline-engineering.md` 同标题节。
- `BATCH-RECORD.md` 单源落面改钉纪律槽；`eng-designer` / `eng-coder` 行改为主节可读。
- `PROMPT-SYSTEM.md` §10.2 跨槽迁移列为第四件须用户裁定的操作。
- 人格继续删已有家的配方：spawn 形参、`edit §2` 调用形、`files` 目录拒因、并行节重复的过程文件句、先查节里的代价解释。

## §6 验证与收口
**状态行**：进行中

- 装配：`assemblePrompt` 下 `engineering` / `eng-designer` / `eng-coder` 各 1 次命中六条主节标题与「限定一轮实施的边界」；`normal` / `explore` 为 0。
- 协议字面仍在人格：`覆盖账`、`已定决定`、`[digest-ack #N]`、`[zero-write watchdog]`、`落地核对`、`已查无`、`未派出`、`doc_check(mode:"gate")`。
- `prompt-refs-check` 命中 17，未升。
- `test/integration/tiny-mode.test.mjs` 7/7 通过，含 CLI 50-11。
- `runDocCheck` 对本批改动档（人格、纪律、登记题、`BATCH-RECORD`、`PROMPT-SYSTEM`、本批档）`moment:close` 整份判，首行 `DOC-CHECK GATE: PASS`。
- 人格现 491 行。150–200 行目标还要第四批把纪律 D 条款下沉之后，再看人格里台账 HOW / 实施派单 HOW 能否继续抽。评审收敛留人格：只主 agent 编排，进纪律槽会让两个工程席背父侧裁决协议。
