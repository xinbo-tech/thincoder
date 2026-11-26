# 2026-11-26 · eng-prompt-discipline-slim
> 编制：主 agent · 2026-11-26 · 来源 = 用户 2026-11-26 15:33「开工」第四批：纪律瘦身。
> 前情 = `2026-11-26-eng-prompt-persona-slim.md`。
## §1 讨论（主 agent）
**状态行**：进行中
- **自动推进**：已授权 · 2026-11-26 15:19 · 依据：「可以，照这个计划来！」
- **已定决定**：第四批按「本纪律独有 vs 已有主题」切开 D 条款；独有留下，与 common 已展开主题同义的不在纪律再写一份。 · 依据：「开工」 · 时间：2026-11-26 15:33

### 对照表（删 / 留 / 瘦）

| 纪律段落 | 处置 | 已有家 |
|---|---|---|
| D8 失效必删、不留划改/沿革 | **删** | common 已展开 `document-writing` |
| D9 先写依据 | **删** | 同上 |
| D16 例子进围栏 | **删** | 同上 `<area>/<name>.md` |
| D18 文档不标行数 | **删** | common 已展开 `evidence-discipline` |
| D19 不用行号指路 | **删** | 同上 |
| D20 依据引原文 | **删** | common「每个断言都要核」 |
| D12 / D15 通用读数半 | **瘦** | 证据主题已有；留下「手数不是读数」与三把尺 |
| D21 HOW | **瘦** | `tool-doc-check`；留下批内 `gate` / 批外 `report` |
| 面路由 `REVIEW_ROOT_KEYS` 与路径枚举 | **删** | 机器源 `write-face.mjs` |
| 并行「独立调用 / edits 数组 / monorepo」 | **删** | common 已展开 `tool-operations` |
| D1 写者表、D5 冻结窗、D7 结算清单 | **留** | 本纪律独有 |
| 四步、三式、测试寿命、批次循环六条、批进展 | **留** | 本纪律独有；批进展范围句已写明只主 agent 出表 |
| 写闸参数 | **留** | 提示词面单源（TOOLS 钉在这一节） |

不把 D 清单改成 knowledge 锚：`discipline-engineering.md` 不展开锚；重复条款的正文已经在 common 里，再锚就是第二份。

## §2 批次任务与设计
**状态行**：进行中

落点：`thincoder-core/prompts/discipline-engineering.md`；`docs/core/design/DOC-DISCIPLINE.md`「D 族两份载体」改为提示词面只列独有句。不改节标题。D21 仍在，以满足 `DOC-CHECK` 钉点。

## §3 设计评审
**状态行**：进行中

无新机制。对照表即设计。

## §4 用户批准
**状态行**：进行中

用户 15:33「开工」。

## §5 实施记录
**状态行**：进行中

- `discipline-engineering.md`：删 D8/D9/D16/D18/D19/D20（正文已在 common 展开的 document-writing / evidence-discipline）；D12 收成「手数不是读数」；面路由去掉 `REVIEW_ROOT_KEYS` 键表；并行去掉与 `tool-operations` 重复的调用形；「文档必须人能读」只留提示词面独有句。
- `DOC-DISCIPLINE.md`「D 族两份载体」改为：设计档仍覆盖 D1–D23，提示词面只列独有句。

## §6 验证与收口
**状态行**：进行中

- 装配：`engineering` / `eng-designer` / `eng-coder` 均有 D1、D7、D21、写闸、批次循环六条；均无 D8 清单句；`~~strikethrough~~` 仍在（来自 common 展开的 document-writing，一份）。
- `prompt-refs-check` 命中 17，未升。
- `test/integration/tiny-mode.test.mjs` 7/7 通过。
- `runDocCheck` 对本批改动档 `moment:close` 整份判，首行 `DOC-CHECK GATE: PASS`。
- 纪律现 549 行（本批开始 585）。四步、写者表、测试寿命、批进展、六条生命周期都还在。
