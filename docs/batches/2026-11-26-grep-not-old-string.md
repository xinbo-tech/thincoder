# 2026-11-26 · grep-not-old-string
> 编制：主 agent · 2026-11-26 · 来源 = 用户 2026-11-26 23:36「grep会把特殊字符显示成??之类的，这也是模型再拿这个作为旧字符串去编辑的时候就会找不到。」
## §1 讨论（主 agent）
**状态行**：完成
- **已定决定**：grep 只定位路径和行号。抄 `old_string` 只从 `read` 取。grep 显示会把特殊字符变成 `??`，拿去当原文必然对不上。edit 找不到时的回执不再叫人「use grep to locate the actual content」。 · 依据：用户 23:36 原话 · 时间：2026-11-26 23:36

## §2 批次任务与设计
**状态行**：完成

无新机制。提示词、edit 失败回执与拥有档把 grep 从原文来源里拿掉。

## §3 设计评审
**状态行**：完成

无新机制。

## §4 用户批准
**状态行**：完成

用户 23:36 覆盖本批。

## §5 实施记录
**状态行**：完成

- `common.md`：抄原文只从 `read`；grep 只定位。
- `tool-grep.md` / `tool-edit.md` / `tool-read.md` 同拍。
- `edit-diff.mjs` 失败回执改为 read 抄字节。
- 拥有档：`EDIT.md`、`TOOLS.md` 需求 F17 与设计检索段、`PROMPT-COMMON`、`METHODOLOGY` F4-4。

## §6 验证与收口
**状态行**：完成

- `runDocCheck` 首行 = `DOC-CHECK GATE: PASS`。相关单测 4/4。`prompt-refs-check` 命中 17，未升。
