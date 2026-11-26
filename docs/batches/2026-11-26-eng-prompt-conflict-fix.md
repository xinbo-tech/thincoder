# 2026-11-26 · eng-prompt-conflict-fix
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 编制：主 agent · 2026-11-26 · 来源 = 用户 2026-11-26 15:19「可以，照这个计划来！」—— 工程模式提示词四批改进的第一批：只修冲突，不搬家、不改锚。
> 台账 = 本批自管。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：进行中
- **自动推进**：已授权 · 2026-11-26 15:19 · 依据：「可以，照这个计划来！」
批起 sha = 7404076c65b307be372282978a7869083249a88b
- **已定决定**：第一批只修三处真冲突：授权合成一棵树；D7 改为派设计席改 §2；需求档统一为尺子。不搬家、不改锚。 · 依据：「可以，照这个计划来！」 · 时间：2026-11-26 15:19

### 范围

1. **授权决策树**：`persona-engineering.md` 的 `## 发起权边界` 写成两态树；确认闸与设计席开工闸只写本闸在无覆盖时的后果；调用链绝对句改成两态都读得对。
2. **D7 写权**：`discipline-engineering.md` D7 与 `DOC-DISCIPLINE.md` D7 改为派设计席改正 §2；主 agent 不自己 edit §2。
3. **需求档是尺子**：人格、`tool-advisor.md`、`advisor-design.md` 判据 4、`notice.mjs` 拒文同句。需求档仍列入 `documents` 供对照，不进被审集合。

### 验收

- 「行」在设计席开工不够，在评审后派 coder 算批准；有批级授权时确认闸不再逐步挡。
- 工程主 agent 按 D7 不会被指示去 `edit §2`。
- `type="design"` 的工具描述与拒文不再写「评审需求文档」。

## §2 批次任务与设计
**状态行**：进行中

本批是口径对齐，不新增机制。落点：

| 档 | 改什么 |
|---|---|
| `thincoder-core/prompts/persona-engineering.md` | 授权树 · 确认闸两态 · 设计席闸只在无授权时生效 · 调用链两态 · 需求档是尺子 |
| `thincoder-core/prompts/discipline-engineering.md` | D7 派设计席，主 agent 不 edit §2 |
| `thincoder-core/prompts/advisor-design.md` | 判据 4 被审只限设计文档 |
| `thincoder-core/prompts/knowledge/tool-advisor.md` | `type="design"` 评审设计文档；需求档是尺子 |
| `thincoder-core/advisor/notice.mjs` | 拒文同步 |
| `docs/core/design/DOC-DISCIPLINE.md` | D7 §2 对账谁写 |
| `docs/core/design/ENGINEERING-MODE-V2.md` | E8 表补确认闸一行 |

禁做：不改锚展开、不搬人格大段、不改写闸、不改 schema。

## §3 设计评审
**状态行**：进行中

本批为口径冲突修复，无独立设计档新增。评审面随提示词与设计档同轮改，不另开 advisor。

## §4 用户批准
**状态行**：进行中

用户 2026-11-26 15:19 批准按该计划执行第一批。

## §5 实施记录
**状态行**：进行中

见 git diff：上述七档。

## §6 验证与收口
**状态行**：进行中

- `node --test test/integration/advisor-record-gate.test.mjs`：4/4 pass
- `node scripts/prompt-refs-check.mjs`：命中 17，本批未新增（基线已红）
