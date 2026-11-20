/**
 * write-gate-params.mjs — 写门两参的说明文本单点（设计 TOOLS §1.2）。
 *
 * 为什么单独一档：`tools/shared.mjs` 越过了 500 行设计时线（`docs/core/standards/CODE-TIER.md` §7 的量法），
 * 而这三条常量是它里面唯一能整块搬走、且搬走不动任何调用语义的部分。`tools/shared.mjs` 仍转出同一常量，
 * 八处导入档的导入面一个字不改——文本单点与导入面分开，改口径只改一处，消费面不跟着改名。
 *
 * 两条身份句只答「这一笔该传什么」；完整口径（哪一档生效 ∥ 哪些工具必带 ∥ 缺什么怎么被拒）只讲一次，
 * 在 `prompts/discipline-engineering.md` 的写门参数一节。参数行不重述它：每个入口工具各带一份近乎逐字的
 * 副本，改一处口径要改每一处，漏一处就是两套规则在跑。
 */

// ─── 写门 `ledger` 参数（2026-11-03 笔-账绑定批 · 设计档 §2.3「工具 schema 面」）───────────────
// 描述单源：入口集十一把工具的 `parameters.properties.ledger` 共用下面这一条。
// 为什么放一处：同一个参数在十一处各写一遍 = 同一机制十一份描述，措辞一旦漂移，模型读到的规则就有十一版；
// 而 `memory` 的差异只是各接一句「本工具的哪一径要号」——差异走后缀，不复制全文。
// 为什么不进 `required`（决策 35）：`required` 是静态字面，而这十一把工具在两模式、子代理、出辖目标下共用；
// 静态必填会让普通模式读到一条不成立的强制（写锁仅工程模式），也让子代理读到一条没人核的要求。
// 机械强制在门（缺号即拒），schema 只负责让模型知道有这个参数；拒文因此是唯一教学面（决策 38）。
export const LEDGER_PARAM_DESC = 'In-flight ledger row this call serves: `"#N"` or `"N"`'
/** `memory`：只有 `layer:"project"` 写项目内 `.thincoder/memory/**`（决策 39；`put` 缺省 `personal`）。 */
export const LEDGER_PARAM_DESC_MEMORY = LEDGER_PARAM_DESC
  + '; only write actions landing in the `project` layer need one. Pass `layer:"project"`, or omit `layer` on a single delete whose id starts `project:` — the prefix picks the layer. `personal` and `team` land in the user data directory and need none.'
/** 写门 `project` 参数（2026-11-03 项目声明面批 · 设计档 §2.3「工具 schema 面」/ 决策 40）：项目根路径（带
 *  `PROJECT-MANIFEST.json` 的那个目录）—— 台账按项目根算键，所以「传项目」就是把这个根传进来，零映射表。
 *  定位参数在场时以它为准，`project` 只补位；纯声明，不改执行目录（第二句因此是语义，不是「何时必带」）。
 *  为什么写盘七件也各带一格（2026-11-08 工作区根窄口批 · 设计档 §2.3.1）：它们的定位参数是一支支目标路径，
 *  而「目标取不到项目根」真会发生（工作区根的文件）——那时 `project` 是唯一可用的判据点，schema 不给
 *  这一格，门里的口子就永远触发不了（模型不知道有这个参数，第一次撞的还是拒文）。何时必带那条口径
 *  在工程纪律段的写门参数一节，参数行只留身份。 */
export const PROJECT_PARAM_DESC = 'Project root: the directory holding `PROJECT-MANIFEST.json` (absolute or cwd-relative). Declaration only — `workdir` changes cwd.'
