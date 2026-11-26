# 2026-11-26 · prompt-common-upstream-adjudicate
> 编制：主 agent · 2026-11-26 · 来源 = 用户 2026-11-26 17:43「父侧的任务就是裁决，而且一定会裁决。所以，这句话我觉得留着没意义。」；17:43「而且是误导。」
> 前情 = `2026-11-26-prompt-common-work-terms.md`。
## §1 讨论（主 agent）
**状态行**：进行中
- **已定决定**：删「父侧不能批准行动」。父侧的任务就是裁决，而且会裁；那句话把裁决权说没了，是误导。求安心仍不可问，那是通道射程，不是父侧没有裁决权。 · 依据：用户 17:43 两句 · 时间：2026-11-26 17:43

## §2 批次任务与设计
**状态行**：进行中

无新机制。提示词面改写；需求补一句「父侧对 ask 作出裁决」。

## §3 设计评审
**状态行**：进行中

无新机制。

## §4 用户批准
**状态行**：进行中

用户 17:43 两句覆盖本批。

## §5 实施记录
**状态行**：进行中

- `common.md` `## 上行通道`：决定级问题用 `notify_parent`；父侧的任务就是裁决。
- `upstream-protocol.md` 同步。`tool-notify-parent.md` 去掉「批不了任何东西 / 点头买不到什么」。`subagent-base.md` 去掉「它不是确认闸」。
- `PROMPT-COMMON.md` 第 35 行、`AGENT-LOOP-UPSTREAM.md` §4、`AGENT-LOOP.md` §5 同拍。

## §6 验证与收口
**状态行**：进行中

- `runDocCheck` 首行 `DOC-CHECK GATE: PASS`（PROMPT-COMMON、AGENT-LOOP-UPSTREAM、AGENT-LOOP 需求、common.md、upstream-protocol、tool-notify-parent、subagent-base）。
