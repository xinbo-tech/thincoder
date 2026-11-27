# 批次记录：规划步设 `timer` 让出等待态与严格增量反复读

- 日期：2026-11-28
- 性质：规划步节拍缺陷修复与提示词去复读（实测来源：`D:\xinbo-network` 轨迹 `2026-11-28/6c286d231ad0-5`～`94`）

## 1. 实测发现的两个问题

1. **设 `timer` 后被紧随的规划步推回阻塞等待（`#91 → #92 → #94`）**：`#91` 已把 10 分钟热压测试放后台并成功调用非阻塞 `timer(seconds: 700)` 准备等唤醒，但因正好撞上 `intervalTurns: 2` 触发了 `#92` 规划步，诱导模型继续发 `ssh` 甚至在 `#94` 执行 `sleep 640`（`timeoutMs: 900000`），把原本的非阻塞 `timer` 彻底堵死。
2. **中后段规划步持续复读旧发现与旧文档清单（`#32`～`#80`）**：连续 15 次规划步第 1 项反复复述十几轮前的旧发现，第 2 项反复重列已读过的 4 份文档名，稀释了每 2 轮真正新增的增量信号。

## 2. 改动方案

- **`thincoder-core/agent/planning-step.mjs`**：
  - 新增并导出 `isTimerSetCall(result)`：识别成功的 `timer` 设置调用（排除 `list: true` 与 `cancel`）。
  - `createPlanningState` 新增 `justSetTimer: false`；`recordPlanningTurnOutcome` 在本轮刚设置 `timer` 时置 `justSetTimer = true` 并复位 `turnsSincePlan = 0`；`pickPlanningTrigger` 见 `justSetTimer === true` 直接返回 `null`，让模型当轮顺利以等待态收尾。
  - `runPlanningStep` 读取 `agent._pendingTimers.length` 传入 `buildPlanningPromptMessage`：只要存在在途定时器，即注入护栏提醒等待长任务结果时直接等待态收尾，严禁 `sleep` 或超长 `ssh`/`bash` 阻塞干等。
  - 收紧 `shortCadence` 场景提示，明确仅看自上次规划之后 1–2 轮的新结果，禁止复述旧发现或重列已核文档清单。
- **`thincoder-core/prompts/planning-next-moves.md`**：
  - 第 1 项改为「本轮新增信号」，硬性规定仅写自上次规划之后 1–2 轮刚返回的新异常/新证据，无新增直写「无新增」；
  - 第 2 项明确已核旧档简写「已核」，不重列文件名清单；
  - 第 4 项补充已设 `timer` 等长任务时直接以等待态文字收尾、严禁 `sleep` 阻塞轮询。
- **`docs/core/design/AGENT-LOOP.md`**（§7.3）：同步登记 `isTimerSetCall` 跳过紧随规划步、`_pendingTimers` 防 `sleep` 护栏及严格增量口径。
- **`test/unit/planning-next-move.test.mjs`**：补单测覆盖 `isTimerSetCall`、`justSetTimer` 跳过、`pendingTimerCount` 提示护栏及严格增量措辞。

## 3. 验证

- `node --test test/unit/planning-next-move.test.mjs test/unit/question-form.test.mjs`
- `node scripts/prompt-refs-check.mjs`（基线 17 条不涨）
- `doc_check(mode: "gate")` 对 `docs/core/design/AGENT-LOOP.md` 与本批档通过
