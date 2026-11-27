# 批档：`batch` 工具新增 `action: "update"` 批量多段原子更新

- 日期：2026-11-27
- 范围：`thincoder-core/agent-tools/batch-record-write.mjs`、`batch.mjs`、`batch-gate.mjs`、`tool-args.mjs`、`prompts/knowledge/tool-batch*.md`、`docs/core/design/BATCH-RECORD.md`、`test/unit/batch-multi-update.test.mjs`。

## 1. 动机

此前 `batch` 的 `append` / `edit` 每次调用只能写一个 `segment`，需要同时写多节（如普通模式一次落 §1/§2/§4/§5/§6、工程模式同时落 §4/§6 或同时改 §1 并追加 §4/§6，或设计/实施席同段改多处）时必须连续往返多次工具调用。

## 2. 设计与改动

1. **提取共用内存变换**：将 `batch-record-write.mjs` 中 `append` / `edit` 的校验、目标解析与内存变换收拢为 `assertWritableSegment`、`resolveWriteTarget`、`applyAppendInMemory`、`applyEditInMemory`，保持单笔 `append` / `edit` 既有文案与语义零变，并使文件保持在 500 行内。
2. **新增 `action: "update"`**：接受有序 `entries` 数组（1–20 条，每条 `{ op?: "append"|"edit", segment, text | oldText+newText }`，缺省 `op` 在无歧义时自动推断）；全量面与 profile 面均开放。全部条目按序在内存中合成最终文档，统一过一次工程文档机检门后再单次 `writeFileSync` 落盘；任一条失败（越权段、锚不匹配、碰状态行、缺 §3 裁定、过不了机检门等）即整体中止、零字节落盘。
3. **回执与工具卡摘要**：回执逐条列明每个已应用操作、自动置位的状态行与 §1 授权行状态；`tool-args.mjs` 新增 `batch` 摘要分支，展示 `update (§1, §4, §6)`。
4. **文档与提示词同轮同步**：更新四份 `tool-batch*.md` 知识档与 `docs/core/design/BATCH-RECORD.md` §4.1 / §4.26。

## 3. 验收

- 新增单测：`test/unit/batch-multi-update.test.mjs`
- 回归集成测试：`test/integration/batch-edit-spec-section.test.mjs`、`test/integration/batch-status-auto-set.test.mjs`、`test/integration/batch-gates-reanchor.test.mjs`
- 门禁：`doc_check(mode="gate")` + `node scripts/prompt-refs-check.mjs`（基线 17 不上升）。
