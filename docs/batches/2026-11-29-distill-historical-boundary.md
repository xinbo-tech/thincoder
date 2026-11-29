---
id: 2026-11-29-distill-historical-boundary
date: 2026-11-29
status: done
owns:
  - docs/core/requirements/CONTEXT-COMPACTION.md
  - docs/core/design/CONTEXT-COMPACTION.md
  - thincoder-core/explore-distill.mjs
---

# 探索蒸馏只保留历史证据

## 根因

`qwen3.8-27b` 在 `xinbo-network` 会话收口后，蒸馏摘要仍写「§1 进行中、§6 为空、台账在途」。蒸馏请求切在最后一个纯探索块，`edit` 与 `batch close` 不在请求内；模型把此前 `read` 到的旧批档状态写成了当前状态。

## 改动

- 蒸馏指令明确：只总结请求内已有的只读结果，不宣告批次、台账或任务是否完成。
- 落回机读线的摘要带历史证据边界，并附上切点之后实际发生的工具名。
- 切点之后的消息保持原位，继续覆盖摘要。

## 验证

- `node --test docs/batches/2026-11-29-distill-historical-boundary.test.mjs docs/batches/2026-11-28-live-run-fixes.test.mjs docs/batches/2026-11-29-distill-turnblock-cache.test.mjs`：**9/9 PASS**。
