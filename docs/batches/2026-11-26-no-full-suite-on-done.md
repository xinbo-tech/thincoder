# 2026-11-26 · no-full-suite-on-done
> 编制：主 agent · 2026-11-26 · 来源 = 用户 2026-11-26 20:06「开发完了就会去跑全量测试…大项目跑个全量几十分钟就不用干活了」
## §1 讨论（主 agent）
**状态行**：完成
- **已定决定**：改动内只跑本改动相关单元测试。包级 `npm test`、仓根全量、全量集成不是做完的习惯，是收口或发布的闸。没跑集成按 TESTING F2 原句声明。`lint full` 同样不是做完的习惯。 · 依据：用户 20:06；`docs/core/requirements/TESTING.md` F1/F3/F12 · 时间：2026-11-26 20:06

## §2 批次任务与设计
**状态行**：完成

无新机制。提示词与 NORMAL-MODE F5 跟已有 TESTING 分层对齐。

## §3 设计评审
**状态行**：完成

无新机制。

## §4 用户批准
**状态行**：完成

用户 20:06 覆盖本批。

## §5 实施记录
**状态行**：完成

- `common.md` 新常驻节 `## 测试只跑这一处相关的`。
- `discipline-normal.md`、`tool-lint.md`、`normal-delivery-collaboration.md` 删「做完跑全量」。
- `NORMAL-MODE.md` F5、`PROMPT-COMMON.md` 同拍。

## §6 验证与收口
**状态行**：完成

- `runDocCheck` 首行 = `DOC-CHECK GATE: PASS`。
