# 2026-11-29 · distill-turnblock-cache

## 来源与实盘依据

复盘 `2026-11-29` `00:06–00:15` 新一轮 90 次调用实跑（`38478126a2c4-5..94.jsonl` + 两轮 `advisor` 评审）：综合缓存命中率达 `96.3%`、规划步误吐率降为 `1/16 (6.3%)`，但两次收尾蒸馏（`18.jsonl` `hit=61%`、`94.jsonl` `hit=64%`）均在本轮最后一条 `user` 消息（`messages[70]` / `messages[77]`）处与紧前主回合分叉，白丢约 8 万 tokens 缓存；同时在并行会话 `6c286d231ad0-99.jsonl` 中观察到模型误将 `question` 工具调成复数 `questions`。

## 改动范围

1. **补齐压缩/蒸馏前缀中的 A 段 `turnBlock`（拉满 `distill` 缓存命中率）**：
   - `thincoder-core/context-push.mjs`：抽取并导出单源 `turnBlockOf(agent)`，`assembleRequestMessages` 改调该函数。
   - `thincoder-core/compress-form.mjs`：`buildCompressMessages` 第 10 参 `prefixExtras` 增 `turnBlock`；仅当完整 `history` 的最后一条 `user` 消息本身落于 `0..tailStart-1` 内（收尾蒸馏 / 单轮超长压缩）时，在 `middle` 对应副本末尾贴上 `turnBlock`（与 `sessionHead` 重合时严格先 `sessionHead` 后 `turnBlock`）；常规多轮压缩里末条 `user` 位于 `tail` 中，绝不误贴到中段旧 `user` 上。
   - `thincoder-core/context.mjs`、`thincoder-core/explore-distill.mjs`：两处调用 `buildCompressMessages` 同步透传 `turnBlock: turnBlockOf(agent)`。
2. **消除规划步提示词 `question` 工具名与 `questions` 参数歧义**：
   - `thincoder-core/prompts/planning-next-moves.md`：将「用 `question`（2–3 个正交分叉用 `questions` 一次表单问清…）」改为「调用 `question` 工具（2–3 个正交分叉传其 `questions` 数组参数一次表单问清…）」。
3. **同轮文档与测试**：
   - 同步更新 `docs/core/design/CONTEXT-COMPACTION.md`。
   - 新增批单测 `docs/batches/2026-11-29-distill-turnblock-cache.test.mjs`。

## 验证记录

- `node --test docs/batches/2026-11-29-distill-turnblock-cache.test.mjs docs/batches/2026-11-28-live-run-fixes-2.test.mjs docs/batches/2026-11-28-live-run-fixes.test.mjs test/integration/compaction-work-state-block.test.mjs test/integration/deepseek-echo-full-history.test.mjs test/integration/context-overflow-guard.test.mjs`：**29/29 PASS**（含蒸馏末条 `user` 贴 `turnBlock` 逐字节对齐、多轮压缩末条 `user` 在 `tail` 时旧 `user` 不误贴、单轮 `headAt === turnAt` 先 `sessionHead` 后 `turnBlock`、以及 `question`/`questions` 提示词消歧验证）。
- `node scripts/prompt-refs-check.mjs`：维持基线 **17**，零新增命中。
