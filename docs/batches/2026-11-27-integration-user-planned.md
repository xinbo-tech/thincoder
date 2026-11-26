# 2026-11-27 · integration-user-planned
> 编制：主 agent · 2026-11-27 · 来源 = 用户 2026-11-27 00:30「集成测试测什么是要根据业务规划，由用户提出来设置的，不应该模型在开发过程中根据需要自己加的，他加的哪些都是单元测试。」
## §1 讨论（主 agent）
**状态行**：完成
- **已定决定**：集成测什么由用户按业务规划提出来设。开发过程中模型不加集成用例；它加的都是单元测试。F10 不再授权「评估完就实现」；F11 收编由用户提出；F34 从「必做」改为「用户提出才设」。 · 依据：用户 00:30 原话 · 时间：2026-11-27 00:30

## §2 批次任务与设计
**状态行**：完成

无新机制。收掉「业务/生产两个入口由模型判断」的加料口。既有集成断言因本次改动而错了，只改那一条。

## §3 设计评审
**状态行**：完成

无新机制。用户原话覆盖本批。

## §4 用户批准
**状态行**：完成

用户 00:30 覆盖本批。

## §5 实施记录
**状态行**：完成

- `common.md`：`## 改动内写单元测试，不往集成里塞` 与术语格改成「开发里加的都是单元测试 / 集成由用户提出」。
- `discipline-normal.md`、`discipline-engineering.md`、`normal-coding-workflow.md`、`normal-delivery-collaboration.md`、`persona-eng-designer.md`。
- 需求：`TESTING.md` F6/F8/F10/F11/F34、维护模型、N7/N8、`NORMAL-MODE.md` F5、`ENGINEERING-MODE-V2.md` §8.4、`METHODOLOGY.md` F2-5。
- 设计：`TESTING.md` 分层/寿命/演进/基线/D-3/§13、`PROMPT-COMMON.md`、`ADVISOR-CONVERGENCE.md` 验证段。

## §6 验证与收口
**状态行**：完成

- `runDocCheck` 首行 = `DOC-CHECK GATE: PASS`。`prompt-refs-check` 命中 18，未升。无相关单测。
