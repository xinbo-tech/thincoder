# 批次记录：普通模式与工程模式盘中提问提示词口径统一

- 日期：2026-11-28
- 性质：提示词一致性收口（紧接提交 `63660b95` 后的全仓提示词面梳理）

## 1. 问题

提交 `63660b95` 已为 `question` 工具、四端 UI 与 `planning-next-moves.md` 落地多题表单（2–4 题、每题带自由输入）与盘中澄清，但全仓提示词巡检发现四处旧口径仍在限制「一次一问」或未区分有默认/无默认分叉：
- `thincoder-core/prompts/persona-engineering.md`：仍写 `新范围或无可行默认用 question（一次一问）`；
- `thincoder-core/prompts/persona-normal.md`：仍写 `一次一个问题（question 工具的一条问题规矩）`；
- `thincoder-core/prompts/knowledge/tool-operations.md`：工具路由表 `question` 行仍未体现 `questions` 多题表单与自由输入、未排除可自查事实；
- `thincoder-core/prompts/knowledge/doc-lookup.md`：仅提开跑后走「在飞提问」，未补充无安全默认时的 `question` 表单盘中澄清分支。

## 2. 改动

- 同步更新上述 4 份提示词，使**工程模式主会话、普通模式主会话、规划步与工具路由**对 `question` 的使用口径完全一致：
  - 常规确认闸 → 普通文本回复（不弹窗）；
  - 已确认范围内有可行默认 → 不阻塞在飞提问；
  - 新范围、互斥路线取舍或无安全默认值的业务分叉（含子代理上抛待裁项）→ 趁早盘中用 `question`（单题或 `questions` 合并 2–4 个独立短问题一次表单问清，每题自带自由输入）。
- 同步更新 `docs/core/design/TOOLS.md` §7.3，补充跨模式提示词统一口径条款。
- 在 `test/unit/question-form.test.mjs` 补充提示词一致性回归断言，防止回退到「一次一问 / 一次一个问题」。

## 3. 验证

- `node --test test/unit/question-form.test.mjs test/unit/planning-next-move.test.mjs thincoder-desktop/test/dist-resource-face.test.mjs`
- `node scripts/prompt-refs-check.mjs`（基线 17 条不涨）
- `doc_check(mode: "gate")` 对 `docs/core/design/TOOLS.md` 与本批档通过
