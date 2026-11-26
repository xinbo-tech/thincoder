# 2026-11-27 · lookup-before-work
> 编制：主 agent · 2026-11-27 · 来源 = 用户 2026-11-27 01:53「干活之前连文档都不查，尽管我们已经再提示词里一再强调了，但是总是不生效。」
## §1 讨论（主 agent）
**状态行**：完成
- **已定决定**：干活前打开拥有这件活的需求档和设计档。只搜不读不算。不拿训练记忆当已读过。义务标题是 `## 先查文档再动手`，紧挨开工。`## 回答之前先查` 只管开口前。 · 依据：用户 01:53 原话 · 时间：2026-11-27 01:53

## §2 批次任务与设计
**状态行**：完成

无新机制。标题从「回答之前」「决策之前」收到「先查文档再动手」。FR47 去掉「查不到时继续工作」。

## §3 设计评审
**状态行**：完成

无新机制。用户原话覆盖本批。

## §4 用户批准
**状态行**：完成

用户 01:53 覆盖本批。

## §5 实施记录
**状态行**：完成

- `common.md`：新节 `## 先查文档再动手`，紧接 `## 动盘之前先开帐起批`。
- `persona-engineering.md` 开篇指向该节；`## 决策之前先查` 只管判断别靠直觉。
- `discipline-engineering.md`：库内调研要 `read`，只搜不读不算。
- `knowledge/doc-lookup.md`：方法节改名 `## 动手查哪些面`。
- 需求：`ENGINEERING-MODE-V2.md` FR47 / FR48、`PROMPT-SYSTEM.md` 行动前条、`PHILOSOPHY.md` 2.5、`METHODOLOGY.md` F5-2。
- 设计：`PROMPT-COMMON.md`、`PROMPT-SYSTEM.md` §8.4、`EVIDENCE-DISCIPLINE.md` §3.2、`ENGINEERING-MODE-V2.md` E2。

## §6 验证与收口
**状态行**：完成

- `runDocCheck` 首行 = `DOC-CHECK GATE: PASS`。`prompt-refs-check` 命中 17，未升。无相关单测。
