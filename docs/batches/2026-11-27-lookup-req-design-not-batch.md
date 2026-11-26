# 2026-11-27 · lookup-req-design-not-batch
> 编制：主 agent · 2026-11-27 · 来源 = 用户 2026-11-27 01:59「就算我让它读文档，他经常会去读批档，我想让他读的是需求和设计，读之前应该先用manifest获取项目的基础信息。」
## §1 讨论（主 agent）
**状态行**：完成
- **已定决定**：查文档先问 `manifest` 取需求层和设计层。读这两层。读了批档、没读需求档和设计档，不算查过。 · 依据：用户 01:59 原话 · 时间：2026-11-27 01:59

## §2 批次任务与设计
**状态行**：完成

无新机制。把「读哪一层」和「先问 manifest」写进已有义务 `## 先查文档再动手`。

## §3 设计评审
**状态行**：完成

无新机制。用户原话覆盖本批。

## §4 用户批准
**状态行**：完成

用户 01:59 覆盖本批。

## §5 实施记录
**状态行**：完成

- `common.md`：`## 先查文档再动手` 先问 `manifest`，读需求档和设计档，不读批档当依据。术语表状态档格同步。`## 项目状态用 manifest 工具` 指向该节。
- `persona-engineering.md`、`discipline-engineering.md`、`knowledge/doc-lookup.md`、`knowledge/tool-manifest.md` 各留一句。
- 需求：`ENGINEERING-MODE-V2.md` FR47 / FR48、`DOC-SYSTEM.md` FR13、`PROMPT-SYSTEM.md` 行动前条、`PHILOSOPHY.md` 2.5、`METHODOLOGY.md` F5-2、`ENGINEERING-MODE-V2-SPEC-MANIFEST.md` 11、`docs/README.md` 查找顺序。
- 设计：`PROMPT-COMMON.md`、`PROMPT-SYSTEM.md` §8.4、`DOC-SYSTEM.md` §3.2、`MANIFEST.md`、`EVIDENCE-DISCIPLINE.md` §3.2、`ENGINEERING-MODE-V2.md` E2。

## §6 验证与收口
**状态行**：完成

- `runDocCheck` 首行 = `DOC-CHECK GATE: PASS`。`prompt-refs-check` 命中 17，未升。无相关单测。
