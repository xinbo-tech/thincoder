# 2026-11-28 · live-run-fixes-2

## 来源与实盘依据

复盘 `D:\teamcode` 槽 97 第二轮 47 回合实跑（`38478126a2c4-70..154.jsonl` + 两轮 `advisor` 评审 `02a338af07b1-101..114` / `143..149`），在验证前批 4 项修复全部生效（`distill` 命中率 `100%`、PowerShell 中文零乱码、两次自动压缩零死锁）的基础上，定位并修复 3 项残留问题：

1. **二次压缩与蒸馏请求在首条真实用户消息处漏拼 `_sessionHead`，击穿 KV Prefix Cache（96% → 36%）**：
   - 现场：`38478126a2c4-119.jsonl`（第 2 次压缩，`pt=204,142`，`hit=36%`）与紧前主回合 `118.jsonl` 在 `messages[2]` 分叉——回合请求经 `context-push.mjs#assembleRequestMessages` 在首条真实 `user` 副本末尾贴了 `agent._sessionHead`，而 `compress-form.mjs#buildCompressMessages` 直接拼接裸 `history.slice(0, tailStart)`，漏了 `_sessionHead`（及已装技能段 `_retained`），导致约 13 万 tokens Cache Miss。
   - **修复**：`context-push.mjs` 导出单源 `isSessionHeadAnchor` / `appendBlock`；`compress-form.mjs#buildCompressMessages` 增可选第 10 参 `prefixExtras = { sessionHead?, retained? }`，按 `system → C(_retained) → compaction-summary → middle(首条真实 user 副本贴 sessionHead)` 与回合请求逐字节对齐；`context.mjs` 与 `explore-distill.mjs` 两处调用点同步透传 `{ sessionHead: agent._sessionHead, retained: agent._retained }`。
2. **多项目父工作区（`D:\teamcode`）下压缩跳过 `work-state` 回注（`compaction:work-state-skip: no-project-root`）**：
   - 现场：两次自动压缩均因 `D:\teamcode` 根无 `PROJECT-MANIFEST.json` 跳过工作状态回注，实际干活的子仓是 `D:\teamcode\thincoder`。
   - **修复**：`compaction-work-state.mjs` 新增 `collectWorkStateHintPaths(agent, flat)`，并在 `workStateBlock({ cwd, boundary, hintPaths })` 处于多项目父工作区容器（`discoverProjects(cwd).kind === "workspace"` 且 `matched === "manifest"`）时，在 `boundary` 内部按 `hintPaths` 定位活跃子仓根（或容器唯一带 manifest 子仓）读取批档与台账，路径附子仓相对前缀；单仓与项目内层子目录行为零变（绝不向上越出 `boundary`）。
3. **规划步（`planning`）4/14 次顺手吐出被丢弃的 `toolCalls`（浪费 ~4,749 output tokens）**：
   - 现场：`79` / `83` / `120` / `135` 规划步因保留完整 `tools` schema 保缓存、且「禁止调用任何工具」仅在指令前段，末尾动作建议触发模型连贯调工具惯性。
   - **修复**：在 `thincoder-core/prompts/planning-next-moves.md` 绝对末行追加显式纯文本输出铁律（紧贴生成起点强化 recency 约束，并与 `<task_sync>` 纯文本标签兼容）。

## 受影响文件

- `thincoder-core/context-push.mjs`、`thincoder-core/compress-form.mjs`、`thincoder-core/context.mjs`、`thincoder-core/explore-distill.mjs`
- `thincoder-core/compaction-work-state.mjs`
- `thincoder-core/prompts/planning-next-moves.md`
- `docs/core/design/CONTEXT-COMPACTION.md`、`docs/core/design/AGENT-LOOP.md`
- `docs/batches/2026-11-28-live-run-fixes-2.test.mjs`

## 验证记录

- `node --test docs/batches/2026-11-28-live-run-fixes-2.test.mjs docs/batches/2026-11-28-live-run-fixes.test.mjs docs/batches/2026-11-28-planning-step-task-sync.test.mjs docs/batches/2026-11-28-compaction-retention-deadlock.test.mjs docs/batches/2026-11-23-echo-missing-retire.test.mjs test/integration/compaction-work-state-block.test.mjs test/integration/deepseek-echo-full-history.test.mjs test/integration/provider-origin-guard.test.mjs test/integration/context-overflow-guard.test.mjs`：**38/38 PASS**（含 `buildCompressMessages` 与 `assembleRequestMessages` 含 `_retained`/`compaction-summary`/`_sessionHead` 逐字节对齐、多模态分片数组无损拼接、多项目父工作区 `workStateBlock` 按 `hintPaths` 命中活跃子仓且不越出 `boundary`、`collectWorkStateHintPaths` 路径提取、规划步末行硬禁令及既有压缩/回声/蒸馏回归）。
- `node scripts/prompt-refs-check.mjs`：命中数维持基线 **17**，零新增命中。
