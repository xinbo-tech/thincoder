# 2026-11-26 · prompt-common-restructure
> 编制：主 agent · 2026-11-26 · 来源 = 用户 2026-11-26 16:32「这一版我觉得好多了。」
> 前情 = `2026-11-26-prompt-common-design.md`。
## §1 讨论（主 agent）
**状态行**：进行中
- **已定决定**：`common.md` 按四组重排：概念与术语 / 行为准则 / 工作流程 / 工具与系统边界。不并义务节。无家可归的锚补 `##`。现有节正文与 lazy 三锚不动。 · 依据：「这一版我觉得好多了。」 · 时间：2026-11-26 16:32
- **已定决定**：改 common 提示词时，点名其结构的设计档与需求档同轮改，不留下旧目录句。 · 依据：「我希望你改的时候文档和提示词一起改，别乱了。」 · 时间：2026-11-26 16:34

钉住：13 个原 `##` 标题字面；14 条锚的 id 与 expand 键；知识库文法节仍在第一条真锚之前。

## §2 批次任务与设计
**状态行**：进行中

落点：`thincoder-core/prompts/common.md`；`docs/core/design/PROMPT-COMMON.md` 清单改序；`docs/core/design/PROMPT-SYSTEM.md` §2 第一条真锚不再钉 `doc-lookup` 紧接知识库节；`docs/core/design/EVIDENCE-DISCIPLINE.md` §3.1 落点随分组改。无新机制。

## §3 设计评审
**状态行**：进行中

无新机制。用户裁定的目录即设计。

## §4 用户批准
**状态行**：进行中

用户 16:32「这一版我觉得好多了。」（四组目录；语言放行为准则；文档体系评估放工作流程。）；16:34「我希望你改的时候文档和提示词一起改，别乱了。」

## §5 实施记录
**状态行**：进行中

- `common.md` 加四组标题；原 13 个 `##` 标题字面保留；6 个新 `##` 收无家可归的锚。`doc-lookup` 改挂在「回答之前先查」后。lazy 三锚未改键。
- `PROMPT-COMMON.md` 清单改成四组现况。`PROMPT-SYSTEM.md` §2 / §9 不再要求第一条锚紧接知识库节。`EVIDENCE-DISCIPLINE.md` §3.1 / §3.2 落点改到行为准则组。`PHILOSOPHY.md` §5 公共层改写四组目录。

## §6 验证与收口
**状态行**：进行中

- 盘面：4 组、19 个 `##`、14 锚；知识库节在第一条真锚之前；原 13 个 `##` 标题仍在。
- `node --test test/integration/tiny-mode.test.mjs` 7/7。`assemblePrompt` 三档 warnings 0。
- `runDocCheck` 首行 `DOC-CHECK GATE: PASS`（PROMPT-COMMON、PROMPT-SYSTEM、EVIDENCE-DISCIPLINE、本批档）。
- **落地核对：无**（提示词重排，无代码面验收表）。
