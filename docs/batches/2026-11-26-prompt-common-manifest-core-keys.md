# 2026-11-26 · prompt-common-manifest-core-keys
> 编制：主 agent · 2026-11-26 · 来源 = 用户 2026-11-26 18:25「manifest的几个核心键值应该驻常驻面，倒是无觉的目前常驻的不少内容应该改按需加载。」
> 前情 = `2026-11-26-prompt-common-no-write-rights.md`。
## §1 讨论（主 agent）
**状态行**：进行中
- **已定决定**：常驻只留只问工具、五个顶层键、日常 `docRoot` 子键（requirements / design / batches / standards）与路径从 `read` 取。init、git init、没有项目、清单不装需求、与台账批档区分、standards 冲突，下沉 `tool-manifest`（仍 lazy）。不写写权差。 · 依据：用户 18:25 · 时间：2026-11-26 18:25

## §2 批次任务与设计
**状态行**：进行中

无新机制。核心键是义务；动作细则与其余键 lazy。

## §3 设计评审
**状态行**：进行中

无新机制。

## §4 用户批准
**状态行**：进行中

用户 18:25 覆盖本批。

## §5 实施记录
**状态行**：进行中

- `common.md` `## 项目状态用 manifest 工具`：五键表 + 日常 docRoot；原常驻操作句迁 `tool-manifest.md`。
- `PROMPT-COMMON.md` 第 23 行、`PROMPT-SYSTEM.md` §8.4、`MANIFEST.md` §2.10 同拍。

## §6 验证与收口
**状态行**：进行中

- `runDocCheck` 首行 `DOC-CHECK GATE: PASS`（PROMPT-COMMON、PROMPT-SYSTEM、MANIFEST、common.md、tool-manifest.md）。
- `node --test test/integration/tiny-mode.test.mjs`：7/7 pass，含 CLI 50-11。
