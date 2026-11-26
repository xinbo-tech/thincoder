# 2026-11-26 · prompt-common-no-write-rights
> 编制：主 agent · 2026-11-26 · 来源 = 用户 2026-11-26 18:22「写权只在主 agent；子代理能读，写不了 这种话不应该出现在提示词里吧？」
> 前情 = `2026-11-26-prompt-common-workflow-four-steps.md`。
## §1 讨论（主 agent）
**状态行**：进行中
- **已定决定**：提示词不写「主 agent 能写、子代理不能」这类装配差。写权由工具表收窄。删 `common.md` 那一句，并清掉 manifest / ledger 主题里的同类句。 · 依据：用户 18:22 · 时间：2026-11-26 18:22

## §2 批次任务与设计
**状态行**：进行中

无新机制。写权差仍由只读变体与执行入口拒绝，设计档保留。

## §3 设计评审
**状态行**：进行中

无新机制。

## §4 用户批准
**状态行**：进行中

用户 18:22 覆盖本批。

## §5 实施记录
**状态行**：进行中

- `common.md` 删「写权只在主 agent；子代理能读，写不了」。
- `tool-manifest.md` / `tool-manifest-read.md` / `project-records.md` / `tool-ledger.md` / `tool-ledger-read.md` / `tool-settings-read.md` / `tool-team-ledger-read.md` 去掉同类装配差。
- `PROMPT-SYSTEM.md` §8.3、`PROMPT-COMMON.md` 第 23 行、`MANIFEST.md` §2.10 同拍。
- CLI 50-11 针改成 `init 从不覆盖`。

## §6 验证与收口
**状态行**：进行中

- `runDocCheck` 首行 `DOC-CHECK GATE: PASS`（PROMPT-COMMON、PROMPT-SYSTEM、MANIFEST、common.md 与相关 knowledge 主题）。
- `node --test test/integration/tiny-mode.test.mjs`：7/7 pass，含 CLI 50-11。
