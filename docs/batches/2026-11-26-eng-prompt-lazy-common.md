# 2026-11-26 · eng-prompt-lazy-common
> 编制：主 agent · 2026-11-26 · 来源 = 用户 2026-11-26 15:19「可以，照这个计划来！」第二批：减常驻，不改语义。
> 前情 = `2026-11-26-eng-prompt-conflict-fix.md`。
## §1 讨论（主 agent）
**状态行**：进行中
- **自动推进**：已授权 · 2026-11-26 15:19 · 依据：「可以，照这个计划来！」
- **已定决定**：`common.md` 里 `tool-batch` / `tool-ledger` / `tool-manifest` 改 `expand=lazy`；删 common 里的 manifest 键表；`subagent-base` 与已内联的上行通道去重。纪律并行节有独有禁令，本批不删。 · 依据：「可以，照这个计划来！」 · 时间：2026-11-26 15:19

## §2 批次任务与设计
**状态行**：进行中

| 档 | 改什么 |
|---|---|
| `thincoder-core/prompts/common.md` | manifest 义务留下、键表下沉；三份工具主题 lazy |
| `thincoder-core/prompts/subagent-base.md` | 只留身份差：父侧不是确认闸 |
| `test/integration/tiny-mode.test.mjs` | CLI 50-11 |
| `test/rtm/tooling.md` | 十态 + 50-11 行 |

禁做：不搬 persona 大段、不改 discipline 并行独有禁令、不改 schema。

## §3 设计评审
**状态行**：进行中

本批用已落地的 `expand=lazy` 文法，不新增设计档机制。

## §4 用户批准
**状态行**：进行中

同一条用户指令覆盖本批。

## §5 实施记录
**状态行**：进行中

见 git diff。

## §6 验证与收口
**状态行**：进行中

- `node --test test/integration/tiny-mode.test.mjs`：7/7 pass，含 CLI 50-1、50-10、50-11
