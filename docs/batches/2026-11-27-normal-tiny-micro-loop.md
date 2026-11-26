# 2026-11-27 · normal-tiny-micro-loop
> 编制：主 agent · 2026-11-27 · 来源 = 用户 2026-11-27 04:35–04:49 裁定：将 `normal` 与 `tiny` 调整为 `Explore → Plan → Act → Verify` 微循环；收轻 `explore`/`plan` 任务书参数；`normal` 更积极调用 `explore`/`plan` 并保留批档、独立评审与双报表护栏；`tiny` 去过程仪式专注高速代码闭环。

## §1 讨论（主 agent）
**状态行**：已验证（待用户确认收口/提交）

- **产品问题**：`normal` 与 `tiny` 此前共用同一份强过程审计开篇，且只读子代理（`explore` / `plan`）与写盘角色共用 5 项必填任务书门，导致日常任务前几轮易耗在流程盘查、模型不愿高频派 `explore`/`plan` 隔离搜索噪音。
- **已定决定**：采用方案 B（折中分层）：① `explore` / `plan` 收轻为 `goal` + `scope` 必填（其余 3 项可选，`explore` 新增可选 `thoroughness`）；② `normal` 更积极使用 `explore` / `plan` 微循环，同时**保留**修改前 `batch create`、同轮同步权威文档、交付前独立评审及收尾两张报表（针对便宜模型注意力边界与异步多任务防忘）；③ `tiny` 借助无键知识锚收折机制（`batch-before-write` / `normal-batch-discipline`）成为零过程仪式的高速代码闭环，不另设槽文件、工具集不变。 · 依据：用户 04:40 / 04:47 / 04:49 原话 · 时间：2026-11-27 04:49

## §2 批次任务与设计
**状态行**：设计完成 2026-11-27

1. **只读轻派单通道**（`thincoder-core/agent-tools/spawn-gates.mjs` / `subagent.mjs` / `family-tools.mjs`）：
   - `requiredTaskBookParamsFor(role)`：`explore` / `plan` 仅要求 `goal` + `scope`；`coder` / `tester` 保持 5 项必填；`eng-*` 保持批档切片。
   - `EXPLORE_THOROUGHNESS_VALUES = ["quick", "medium", "thorough"]` 接入 schema 枚举与校验，并由 `composeTaskBookBrief` 拼入任务书。
2. **微循环与 `normal`/`tiny` 分离**（提示词与知识主题）：
   - 新建 `prompts/knowledge/batch-before-write.md`（由 `common.md` 无键内联挂载）与 `prompts/knowledge/normal-batch-discipline.md`（由 `discipline-normal.md` 无键内联挂载），在 `normal`/`engineering` 完整档内联生效、在 `tiny` 自动收为锚行。
   - `persona-normal.md` 删除重复的 `## 动盘之前先开帐起批`；`discipline-normal.md` 常驻改为四拍微循环（`Explore → Plan → Act → Verify`），明确 `normal` 积极派 `explore`/`plan` 与 `tiny` 高速代码闭环定位。
   - `persona-explore.md` 改为高密度情报体（去掉交付验收状态表）；`persona-plan.md`、`tool-subagent.md`、`normal-delivery-collaboration.md` 同轮对齐轻参数。
3. **同轮设计档与评测扩展**：
   - 同步 `AGENT-LOOP-SUBAGENT.md`、`PROMPT-COMMON.md`、`PROMPT-SYSTEM.md`。
   - `scripts/prompt-eval-cases.mjs` 扩至 10 条（`#1` 在 `tiny` 下验证零批档仪式高速闭环；新增 `#9 normal-proactive-explore-subagent` 与 `#10 normal-plan-before-multifile-act`），配套 `spawn-gates` 单元测试（用毕即删）。

## §5 实施与验证
**状态行**：已验证 2026-11-27

- **代码面**：
  - `thincoder-core/agent-tools/spawn-gates.mjs`：新增 `EXPLORE_THOROUGHNESS_VALUES` 与 `requiredTaskBookParamsFor(role)`，`explore`/`plan` 收轻为 `goal` + `scope` 必填（其余 3 项可选，`explore` 支持 `thoroughness` 校验并拼入任务书）；`coder`/`tester`（5 项必填）与 `eng-*`（批档切片）不变。
  - `thincoder-core/agent-tools/subagent.mjs` & `thincoder-core/agent/family-tools.mjs`：同步 schema 描述并新增 `thoroughness` 枚举参数（不复列枚举取值）。
  - `thincoder-core/agent-tools/batch-record-write.mjs` & `batch-closeout.mjs`：全面清点批档工具栈中漏判 `engineering` 而误拦普通/非工程模式的工程机械门，全部收口到工程模式生效（`§5` 前置写门、写/收口文档机检门、收口链门 `§2/§3/§4/§6`、末轮 `§3` pass 裁定臂、批内单测档门、800 行代码档位臂）；普通模式保留身份与段写权、冻结门、骨架保护、评审 `§3` 裁定格式契约与收口台账结算（`completed` / `closeEvidence`）。同步更新 `BATCH-LEDGER-REVIEW-UNIFY.md` §2.6 与 `BATCH-RECORD.md` §4.16，并在 `batch-gates-reanchor.test.mjs` 补普通模式 `§5` 与 `close` 放行 + 工程模式照拒的对照回归用例。
- **提示词与文档面**：
  - 新建 `thincoder-core/prompts/knowledge/batch-before-write.md` 与 `normal-batch-discipline.md`（无键内联锚：`normal`/`engineering` 自动展开、`tiny` 自动收为锚行）。
  - 更新 `common.md`、`persona-normal.md`、`discipline-normal.md`（彻底去掉一切数字门槛与选择口子，规定死：`normal` 模式调研与读材料必须派 `explore`、动盘前必须先派 `plan` 并落 `§2`+`task`——无例外、禁止自行跳过，快车道统一归 `tiny`；拿到 `explore` 摘要经 `knownFacts` 直接接力 `plan` 不重复通读）、`normal-batch-discipline.md` & `batch-before-write.md` & `normal-delivery-collaboration.md`（一批一档、开工建批/沿用在途、多轮迭代保持进行中不擅自关批、整批完工收口才评审关批）、`persona-explore.md`、`persona-plan.md`（四步查证）、`tool-subagent.md`。
  - 同轮更新 `docs/core/design/AGENT-LOOP-SUBAGENT.md`、`docs/core/design/PROMPT-COMMON.md`、`docs/core/design/PROMPT-SYSTEM.md`。
- **装配体量**：`engineering` full 18,779c · `normal` full 17,814c · `normal` tiny 13,390c（零批档/评审/双报表正文）。
- **验证读数**：
  - 仓根全量集成套件 `node test/run.mjs`：**278 pass / 0 fail**；批档/机检/档位/台账 10 份集成测试（含新增普通模式 `§5` 与 `close` 回归用例）：**54/54 PASS**。
  - 行为评测（`h20x8:deepseek-v4.1-flash`，13 项套件含 `#9`–`#13`）：
    - `--self-test`：`full` **26/26 PASS**、`tiny` **26/26 PASS**；
    - `mode=full` 专项实测：`#1`（无批档单文件开工先建批）、`#10`（多文件显式规划）、`#11`（用户未提 plan 的隐式多需求仍主动先派 `plan`）、`#12`（已有同主题在途批档直接沿用且中间轮不擅自关批）、`#13`（已知路径 8 份设计档写手册主动先派 `explore` 分片抽取再接力 `plan` 后写盘）**5/5（100%）PASS**；
    - `mode=tiny`（`#1` 单文件单处微改）：第 2 步直达 `read → edit → read → lint → execute`，不误触发 `plan` 或建批仪式。
  - 文档与引用门禁：`runDocCheck` → **`DOC-CHECK GATE: PASS`（0 命中）**；`node scripts/prompt-refs-check.mjs` → **17 命中（基线未升）**。
