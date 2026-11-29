# 2026-11-28 · live-run-fixes

## 来源与实盘依据

复盘 `D:\teamcode` 槽 97（`38478126a2c4-2..69.jsonl` + `02a338af07b1-36..48.jsonl`）全量 68 条实盘 trace，定位并修复 4 项真实缺陷：

1. **规划步放开 `task` 工具调用口子后诱导模型发射非 `task` 工具调用**：T21（`read`+`advisor`）、T23（`apply_patch`+`bash`，`out=1979`）、T27（`read`）三次规划步虽被白名单拦截未执行，仍白烧 ~2,800 output tokens。
   - **修复**：`prompts/planning-next-moves.md` 锁回铁律「禁止调用任何工具」，代码层忽略一切 `response.toolCalls`；改为仅当清单非空时由模型在规划正文末尾另起一行输出 `<task_sync>{...}</task_sync>` 标签，经 `createTaskSyncStreamFilter` 与 `extractAndApplyPlanningTaskSync` 在流式呈现与 B 段注入中彻底剥离并静默同步 `agent.tasks`（保留跨多轮按需保留/推进、不机械清空语义）。
2. **收尾蒸馏 `explore-distill` 在已压缩会话里击穿 KV Prefix Cache（100% → 24%）**：`38478126a2c4-68`（`pt=280,792, hit=100%`）紧接的 `69`（distill，`pt=275,757, hit=24%`）在第 1 条消息处缺失 `compaction-summary` 格。
   - **修复**：`thincoder-core/explore-distill.mjs` 从 `agent._inject[compaction-summary]`（回退 `_compactCheckpoint.compactionSummary`）透传当前生效压缩摘要给 `buildCompressMessages` 第 5 参（未压缩会话仍传 `null`），使蒸馏与回合请求逐字节共享 `system → compaction-summary → history[0..cut)` 前缀。
3. **Windows PowerShell 管道下 `bash` 输出 UTF-8 中文乱码**：`38478126a2c4-25/62` 跑 `node --test ... 2>&1 | Select-Object` 时输出变成 `鉁?鈶?onUsage 绱姞...`（PowerShell 5.1 管道默认按 OEM GBK 代码页转码原生进程 stdout）。
   - **修复**：`thincoder-core/tools/bash.mjs` 导出单源 `wrapShellCommandForUtf8(command, shell)`（`agent-tools/bash-async.mjs` 同步复用），按 `resolveShellIdentity` 对 `cmd` 族加 `chcp 65001 >nul &&`，对 `powershell` 族加 `[Console]::InputEncoding = [Console]::OutputEncoding = $OutputEncoding = [System.Text.UTF8Encoding]::new($false);`。
4. **`task` 工具参数容错**：`38478126a2c4-64` 中模型将 `complete` 序列化成 JSON 字符串 `"[\"1\"]"` 被 `Array.isArray` 跳过。
   - **修复**：`thincoder-core/agent-tools/task.mjs` 新增 `normalizeCompleteRefs` / `normalizeItemsArg`，自动兼容 JSON 数组字符串与单字符串引用。

## 受影响文件

- `thincoder-core/agent/task-lifecycle.mjs`、`thincoder-core/agent/planning-step.mjs`、`thincoder-core/prompts/planning-next-moves.md`、`thincoder-core/prompts/knowledge/tool-task.md`
- `thincoder-core/explore-distill.mjs`
- `thincoder-core/tools/bash.mjs`、`thincoder-core/agent-tools/bash-async.mjs`
- `thincoder-core/agent-tools/task.mjs`
- `docs/core/requirements/AGENT-LOOP.md`、`docs/core/design/AGENT-LOOP.md`、`docs/core/design/TOOLS.md`、`docs/core/design/CONTEXT-COMPACTION.md`
- `docs/batches/2026-11-28-planning-step-task-sync.test.mjs`、`docs/batches/2026-11-28-live-run-fixes.test.mjs`

## 验证记录

- `node --test docs/batches/2026-11-28-live-run-fixes.test.mjs docs/batches/2026-11-28-planning-step-task-sync.test.mjs test/integration/pending-task-no-pushback.test.mjs test/integration/compaction-work-state-block.test.mjs test/integration/deepseek-echo-full-history.test.mjs docs/batches/2026-11-28-planning-full-read-and-arch-align.test.mjs docs/batches/2026-11-28-planning-async-digest-and-eng-designer.test.mjs docs/batches/2026-11-28-compaction-retention-deadlock.test.mjs`：**40/40 PASS**（含真 Windows PowerShell 管道中文输出实测、已压缩会话蒸馏前缀逐字节对齐验证、`<task_sync>` 逐字符流式剥离与静默执行、忽略一切 `toolCalls`、`task` 参数字符串化数组容错及既有压缩/回声/规划步集成回归）。
- `node scripts/prompt-refs-check.mjs`：命中数维持基线 **17**，零新增命中。
