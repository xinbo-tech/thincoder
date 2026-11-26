# 2026-11-27 · fix-on-spot-not-new-debt
> 编制：主 agent · 2026-11-27 · 来源 = 用户 2026-11-27 01:40「工程模式主agent还有个毛病，做的过程中发现问题总是不当场改，而是列做新债，非常烦人。」
## §1 讨论（主 agent）
**状态行**：完成
- **已定决定**：这次改动碰到的、做的过程中已经看见的缺陷，同一轮修掉或派出去。债只收这轮做不了的。不另开扫描。 · 依据：用户 01:40 原话 · 时间：2026-11-27 01:40

## §2 批次任务与设计
**状态行**：完成

无新机制。义务从「范围内发现报用户记账」收成「当场能改的当场改」。

## §3 设计评审
**状态行**：完成

无新机制。用户原话覆盖本批。

## §4 用户批准
**状态行**：完成

用户 01:40 覆盖本批。

## §5 实施记录
**状态行**：完成

- `persona-engineering.md`：开篇标题节 `## 发现问题当场改，不列新债`。新债第 4 条只收这轮做不了的。面不由你写的同一轮派，不记债。收口已修的不报成新债。
- `discipline-engineering.md`：漂移同一轮修、不列新债。规则与例外 4 只报这轮做不了的。
- `knowledge/normal-work-management.md`：报一笔债只收这轮做不了的。
- 需求：`ENGINEERING-MODE-V2.md` FR30、`ENGINEERING-MODE-V2-SPEC-LEDGER.md` 20 与 AC-M2-42、`PROMPT-SYSTEM.md` 工程主会话条、`PHILOSOPHY.md` 4.3 与 4.4、`METHODOLOGY.md` F-R24c。
- 设计：`LEDGER.md` 1.1、`BATCH-LEDGER-REVIEW-UNIFY.md` 2.16、`PROMPT-SYSTEM.md` 台账出口条、`ENGINEERING-MODE-V2.md` E9。

## §6 验证与收口
**状态行**：完成

- `runDocCheck` 首行 = `DOC-CHECK GATE: PASS`。`prompt-refs-check` 命中 17，未升。无相关单测。
