# 2026-11-26 · design-spec-not-code
> 编制：主 agent · 2026-11-26 · 来源 = 用户 2026-11-26 23:21「eng-designer现在毛病很重！它再把设计当代码写！」
## §1 讨论（主 agent）
**状态行**：完成
- **已定决定**：设计写规格（结构、契约、归属、判据、为什么），不写函数体、逐步算法、补丁。读代码为归属，不是誊实现。评审找规格落点，不找实现方法。 · 依据：用户 23:21 逐字「它再把设计当代码写」 · 时间：2026-11-26 23:21

## §2 批次任务与设计
**状态行**：完成

无新机制。提示词与拥有档把「如何实现」收成规格，不再把函数体当成设计。

## §3 设计评审
**状态行**：完成

无新机制。

## §4 用户批准
**状态行**：完成

用户 23:21 覆盖本批。

## §5 实施记录
**状态行**：完成

- `persona-eng-designer.md` 新常驻节 `## 设计写规格，不写代码`；探查与自检 4 读代码为归属。
- `advisor-design.md` 判据 1 找规格落点；新判据 7 设计当代码写 🟡。
- `common.md` 设计格、四步总览、`docRoot.design` 不再写「当前如何实现」当誊代码。
- `discipline-engineering.md` 设计步与 D17 可执行句同拍。
- 拥有档：`DOC-DISCIPLINE` D17、`DOC-SYSTEM` FR8 与层表、`ENGINEERING-MODE-V2`、`METHODOLOGY` F2-4/F7-1、`ADVISOR-CONVERGENCE`、`PROMPT-COMMON`、`TESTING`、地图。

## §6 验证与收口
**状态行**：完成

- `runDocCheck` 首行 = `DOC-CHECK GATE: PASS`。`prompt-refs-check` 命中 17，未升。
