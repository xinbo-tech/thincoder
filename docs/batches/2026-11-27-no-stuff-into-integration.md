# 2026-11-27 · no-stuff-into-integration
> 编制：主 agent · 2026-11-27 · 来源 = 用户 2026-11-27 00:22「普通模式主agent有个毛病：他把集成测试当单元测试用，随便做个什么就往集成测试里塞一堆。」
## §1 讨论（主 agent）
**状态行**：完成
- **已定决定**：改动内的验证写单元测试，跟批档走，用完即删。不往集成测试里加用例、断言、场景。既有集成断言现在是错的，才改那一条。F8 堵住「把集成当单元住地」；F10 评估可以是无变化。 · 依据：用户 00:22 原话 · 时间：2026-11-27 00:22

## §2 批次任务与设计
**状态行**：完成

无新机制。提示词加标题义务；F8 / F10 / NORMAL-MODE F5 堵住往集成里塞。

## §3 设计评审
**状态行**：完成

无新机制。用户原话覆盖本批。

## §4 用户批准
**状态行**：完成

用户 00:22 覆盖本批。

## §5 实施记录
**状态行**：完成

- `common.md`：`## 改动内写单元测试，不往集成里塞`；术语格同拍。
- `discipline-normal.md`、`normal-coding-workflow.md`（删「项目有测试就加」）、`normal-delivery-collaboration.md`、`discipline-engineering.md`。
- 需求：`TESTING.md` F8/F10、`NORMAL-MODE.md` F5、`ENGINEERING-MODE-V2.md` §8.4。
- 设计：`TESTING.md` 分层表 / §3.2 / §8 / §13、`PROMPT-COMMON.md` 清单。

## §6 验证与收口
**状态行**：完成

- `runDocCheck` 首行 = `DOC-CHECK GATE: PASS`。`prompt-refs-check` 命中 18（本批未新增；盘上已有 `persona-engineering.md:169 common.md`）。无相关单测。
