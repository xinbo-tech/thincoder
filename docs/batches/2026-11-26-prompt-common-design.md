# 2026-11-26 · prompt-common-design
> 编制：主 agent · 2026-11-26 · 来源 = 用户 2026-11-26 16:19「我希望common的设计单独拉出来」；随后「你写的时候也跟现码对照一下，反映一下现码的情况。」
> 前情 = `2026-11-26-project-work-modes.md`。
## §1 讨论（主 agent）
**状态行**：进行中
- **已定决定**：把 common 槽设计从 `PROMPT-SYSTEM` 抽成独立档，清单写清常驻与展开。 · 依据：「我希望common的设计单独拉出来，这样我比较容易看清里面包含了哪些内容，哪些在常驻，哪些要展开。」 · 时间：2026-11-26 16:19
- **已定决定**：清单按盘上 `common.md` 与装配现码写，不按旧设计例句回填。 · 依据：「你写的时候也跟现码对照一下，反映一下现码的情况。」 · 时间：2026-11-26 16:19

不改 `thincoder-core/prompts/common.md` 字节。不改旧批次档。装配机制仍住 `PROMPT-SYSTEM`；本档只给 common 槽现况。

## §2 批次任务与设计
**状态行**：进行中

落点：新建 `docs/core/design/PROMPT-COMMON.md`；`docs/core/design/PROMPT-SYSTEM.md` 头注与清单指针；`docs/core/requirements/PROMPT-SYSTEM.md` §11 指针；`docs/README.md` 4.3 表行。无新机制。

## §3 设计评审
**状态行**：进行中

无新机制。现况清单，对照盘上 13 节、14 锚、`assemblePrompt` 展开面。

## §4 用户批准
**状态行**：进行中

用户 16:19 抽独立档；同轮「跟现码对照」。

## §5 实施记录
**状态行**：进行中

- 新建 `docs/core/design/PROMPT-COMMON.md`：按盘上 `common.md` 13 节、14 锚逐行列；11 条无键内联、3 条 lazy（`tool-manifest` / `tool-batch` / `tool-ledger`）；产品主链走 `assemblePrompt`，`COMMON` 常量不是会话装配入口。记下 §8.4 例句与盘上 `doc-lookup` 位置不一致，未改提示词。
- `PROMPT-SYSTEM` 设计/需求、`docs/README.md` 4.3、`PHILOSOPHY.md` §5 加指针。

## §6 验证与收口
**状态行**：进行中

- 盘面核对：13 个 `##`、14 条独占锚，与清单同序同名。
- `runDocCheck` 首行 `DOC-CHECK GATE: PASS`（PROMPT-COMMON、PROMPT-SYSTEM 需求与设计、PHILOSOPHY、README、本批档）。
- **落地核对：无**（未改提示词或装配代码）。
