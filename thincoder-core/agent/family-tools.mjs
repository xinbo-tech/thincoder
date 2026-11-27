/**
 * agent/family-tools.mjs — 家族矩阵单源（`assembleFamilyTools`）。
 *
 * 批次 `docs/batches/2026-09-15-vsc-tool-table-dup.md` §2.3A：家族矩阵（哪个运行面得哪些
 * 家族工具）自 CLI 侧 `agent/setup.mjs` 的 `assembleFamilyTools` 整体迁出——CLI 与 VSC 同调同一份实现
 * （消灭「同一角色矩阵两份实现」= 本批缺陷的类根因）；端差（VSC 装饰链 / settings 追加 /
 * consult 池来源）经 `decorate` 注入——**不传 = 核默认形态**（CLI = 迁出前逐字）。
 *
 * 返回 = 家族段数组（**非**工程模式：`[task, plan, timer, knowledge, ...depth 家族 / 角色段]`；
 * 工程模式：`[timer, knowledge, ...depth 家族 / 角色段]`——plan 与 task 都不入表，两个深度同结论
 * （plan：FR31 ① / KD8；task 的理由见 `docs/core/design/TOOLS.md` §1「装配」））——**不含** `agent.tools`
 * 展开与 `extraTools`（调用点各自展开：核 `agent/setup.mjs` 两段式）。
 *
 * 登记册**动态**载入：`agent-tools.mjs` 静态图经 consult/subagent 族可达核 agent 栈
 * （`../agent/setup.mjs` → `../memory.mjs` → `node:sqlite`）——静态引入会破端壳 W8 契约②
 * （W8 契约②判据（现载体 = 单元测试档 `docs/batches/2026-09-29-residuals-round2.test.mjs`；单元测试树重建时回迁端侧单元测试档）：端壳静态链不得到达 `node:sqlite`）。
 * 核内先例 = 登记册头注「Loaded from agent.mjs via dynamic import to avoid ESM circular
 * dependencies」（本档先于 `agent/setup.mjs` 的调用点载入，同一语义）。
 */
import { knowledgeTool } from "../tools/knowledge.mjs"

export async function assembleFamilyTools({
  depth,                 // number   0 = 主 agent；>0 = 子代理
  role = null,           // string   子代理角色（eng-coder / eng-designer / coder / consult / explore / …）
  engineering = false,   // boolean  depth-0 role enum 注入用（工程模式）
  consultModels = [],    // array    consult 池（[] ⇒ consult 工具不注册）
  batchDoc = null,       // string   批次档绑定路径（eng 角色恒挂 ∥ 普通面 coder 携绑定挂——batchTool 绑定）
  sync = false,          // boolean  同步阻塞子代理（async:false / 嵌套）不挂 notify_parent（父阻塞不可答）
  decorate = null,       // object   端差面：{ subagent?, consultStart?, consultStop?, settings? }
} = {}) {
  // CORE-UNIFICATION TOOLS #83：consult 家族随统一登记册自 `../agent-tools.mjs` 取用（单一来源）
  const { planTool, planNextTool, subagentTool, stepTool, stepReadTool, taskTool, skillTool, goalTool, verifyTool, recentChangesTool, timerTool, advisorTool, engTool, readHistoryTool, contextTool, batchTool, manifestTool, manifestReadTool, consultStartTool, consultStopTool, parentChannelTool, docCheckTool, docGraphTool, docGraphReadTool } = await import("../agent-tools.mjs")
  // 台账统一入口（2026-10-05 统一入口批——台账 #923）：全量变体 = depth-0 段 ∥ 只读变体 = 全部
  // depth>0 段。动态 import——ledger 链静态达 node:sqlite（W8 契约②）；两变体同名单对象、schema 窄化。
  const { ledgerTool, ledgerReadTool } = await import("../ledger.mjs")
  // 团队台账核工具（2026-10-13 team-ledger 批——TEAM-LEDGER.md §2.5）：全量五 action = depth-0 段 ∥ 只读
  // 变体（query/count）= 全部 depth>0 段（写三 schema 级不可达——D-TL5）。动态 import 同律（沿上条）。
  const { teamLedgerTool, teamLedgerReadTool } = await import("../team-ledger.mjs")

  // withPool: decorate the consult_start description with the CURRENT candidate pool
  // so the model knows which models it can pick (CLI parity with the plugin). The
  // retired escalate tool surface is now the subagent action:"escalate" — its pool
  // list is decorated onto the action property description below (same intent).
  const withPool = (tool) => {
    const models = consultModels
    const list = models.map((m) => `${m.provider}:${m.model}${m.effort ? ` (${m.effort})` : ""}`).join(", ")
    if (!list) return tool
    return { ...tool, description: tool.description + `\nCurrently configured consultants (this tool's pool): ${list}` }
  }

  // Role enum is mutually exclusive: normal mode has "coder", engineering mode has "eng-coder"/"eng-designer";
  // "tester" (AGENT-LOOP-SUBAGENT.md §6.59) is dispatchable in both modes — it runs verification and returns
  // readings; its tool table (read-only set ∪ execute/bash − {verify, advisor}) holds no write tool. Run-only is the
  // role contract, not a sandbox (§6.59.7 边界 1 — `bash` can still write, and that is by design).
  const testerSuffix = " role='tester' runs verification and reports the readings back — it never edits code or documents."
  const subagentRoles = (depth === 0 && engineering)
    ? {
        enum: ["explore", "eng-designer", "eng-coder", "tester"],
        description: "The sub-agent role — see the tool description for the role capability matrix. Exact spelling required.",
        suffix: " In engineering mode, use role='eng-coder' for implementation (coder is disabled) and role='eng-designer' for writing the requirements/design documents." + testerSuffix,
      }
    : {
        enum: ["explore", "coder", "tester"],
        description: "The sub-agent role — see the tool description for the role capability matrix. Exact spelling required.",
        suffix: testerSuffix,
      }

  const filteredSubagent = depth === 0 ? {
    ...subagentTool,
    description: subagentTool.description + subagentRoles.suffix,
    parameters: {
      ...subagentTool.parameters,
      properties: {
        ...subagentTool.parameters.properties,
        role: { ...subagentTool.parameters.properties.role, ...subagentRoles },
        // AGENT-LOOP-SUBAGENT.md §6.7: escalate 动作的候选池 = consultModels（缺省池首 / 指定 provider:model）。
        // 池装饰挂在 action 属性描述（原 escalate 工具注册时 withPool 同款意图——模型
        // 需要知道可选候选人）。escalate 在工程模式禁用——装饰只对正常模式有意义。
        action: (consultModels.length && !engineering)
          ? {
              ...subagentTool.parameters.properties.action,
              description: subagentTool.parameters.properties.action.description +
                `\nCurrently configured escalate candidates (agent.consultModels pool): ${consultModels.map((m) => `${m.provider}:${m.model}${m.effort ? ` (${m.effort})` : ""}`).join(", ")}`,
            }
          : subagentTool.parameters.properties.action,
      },
    },
  } : subagentTool

  // AGENT-LOOP-SUBAGENT.md §6.7.6 D-E3 + ENGINEERING-MODE.md §2.15 D（第 2 批——参数化复用，不并列第二个 IIFE）：
  // 工程子代理（depth>0；eng-coder = 偏差审计 / eng-designer = 自己勘察）get a restricted
  // spawn channel — role enum limited to explore, NO async parameter (sync only) and action
  // pinned to spawn（AGENT-LOOP-SUBAGENT.md §6.7 D-M3 restricted-variant action gate——escalate/check/status are
  // refused here at the schema level too；the mechanical re-check lives in subagent.mjs
  // execute → the AGENT-LOOP-SUBAGENT.md §6.7 action gate + gateEngCoderSpawn (spawn-child.mjs) — schema enums are
  // advisory, providers don't enforce them）。描述文案按父角色分流（审计 vs 勘察）。
  const engChildRole = depth > 0 && (role === "eng-coder" || role === "eng-designer") ? role : null
  const engChildSubagent = engChildRole
    ? (() => {
        const props = { ...subagentTool.parameters.properties }
        // AGENT-LOOP-SUBAGENT.md §6.7 review hygiene: the child channel is spawn-only sync explore — drop
        // async, the check/status params (id/n), the eng-coder token params
        // (designToken/designId are meaningless for a read-only spawn; the parent
        // spawn already carried the token) and batchDoc (an audit child derives no
        // batch parameter — its task book rides the parent's batch record §2 instead
        // (the audit block carries the batchDoc path)). Schema noise would invite the
        // model to pass irrelevant args.
        delete props.async // sync only — the parent blocks on the child's report
        delete props.id
        delete props.n
        delete props.designToken
        delete props.designId
        delete props.batchDoc
        // M5 F2（ENGINEERING-MODE-V2-MODULE-DELEGATION §1.2）：round 同理删除——勘察/审计
        // 通道 role=explore 唯一，F2 门豁免 → 该字段对子通道无意义（schema 噪音会诱模型
        // 传无关参数——同 batchDoc 删除理由）。
        delete props.round
        const designer = engChildRole === "eng-designer"
        props.role = {
          type: "string",
          enum: ["explore"],
          description: designer
            ? "explore only — the eng-designer's internal spawn channel is reserved for read-only surveys of the current state (≤6 spawns per batch)."
            : "explore only — the eng-coder's internal spawn channel is reserved for read-only divergence audits.",
        }
        props.action = {
          type: "string",
          enum: ["spawn"],
          description: `spawn only — the ${engChildRole}'s internal spawn channel is read-only (escalate/status/cancel/panel/consume-design/observe/send are refused: escalate spawns a coder+WRITE child, and the pool/panel actions have no async pool or panel mirror in a child context).`,
        }
        return {
          ...subagentTool,
          name: "subagent",
          description: designer
            ? "Spawn a read-only `explore` sub-agent to SURVEY the current state for the design: it reads code / docs / existing designs and reports evidence with file:line. BLOCKING ONLY (no async) and action:'spawn' ONLY — the survey channel is read-only; escalate/status/cancel/panel/consume-design/observe/send are not available. Survey budget: ≤6 explore spawns per batch — the main agent's survey result is reference only; do your own. Requires `goal` and `scope` (`knownFacts` / `acceptance` / `reportFormat` / `thoroughness` optional); a task-only spawn is refused."
            : "Spawn a read-only `explore` sub-agent to AUDIT your delivery against the design: it compares the delivered code with the design for divergence — partially implemented acceptance criteria, silent simplifications, doc drift, changes outside the approved file list. BLOCKING ONLY (no async — the audit report decides your next protocol step). action:'spawn' ONLY — the audit channel is a read-only spawn; escalate/status/cancel/panel/consume-design/observe/send are not available. The audit context is appended MECHANICALLY — the batch record path (its §2 is the delivery's task book, read it before judging) plus the files you actually touched; never hand the audit a self-written file list (a self-report could omit exactly the out-of-scope file it must catch). Requires `goal` and `scope` (`knownFacts` / `acceptance` / `reportFormat` / `thoroughness` optional); a task-only spawn is refused.",
          parameters: { ...subagentTool.parameters, properties: props },
          // `async` 不在本变体 schema 里（`delete props.async`）= 这条通道**没有异步选项**。`async` 必填化后
          // 由变体自己声明固定值（同步），而不是给模型留一个缺省——缺省就是替调用方拿主意，同步才是本通道的契约。
          execute: (args, ctx) => subagentTool.execute({ ...args, async: false }, ctx),
        }
      })()
    : null

  // consult 工具仅在配置时注册（consultModels 空池时注册会让模型调用后吃一个错误回合）——
  // AGENT-LOOP-SUBAGENT.md §6.7: escalate 已并入常驻 subagent 的 action:"escalate"（无空池注册问题——动作在
  // 池空时返回既有错误语义，工程模式 fail-closed 在 execute 内拒绝）。
  // CONSULTATION.md §6.2 D-R17a: consult_check 已退役（digest 自动注入是唯一消费通道）——consult 家族
  // 只剩 2 工具（consult_start/consult_stop——setup 注册点与描述面同步清零）。
  const consultTools = consultModels.length
    ? [decorate?.consultStart ?? withPool(consultStartTool), decorate?.consultStop ?? consultStopTool]
    : []

  // 文档工具面（`AGENT-LOOP-SUBAGENT.md` §6.60.1 · 需求 `docs/core/requirements/DOC-GRAPH.md` §4 AC-10）：
  // **一处写、五处展开**——`doc_check` 本就只读（无写 action 可收窄）⇒ 本体直挂；`doc_graph` 挂只读变体
  // （三动作、无 `scan`：子代理段的台账是只读变体，扫由父侧做——D-DT1）。五段各写一遍字面就是五份会各自漂的
  // 单子（D-DT4）；并成一段又会抹掉各段真实差异。depth-0 段不展开本组：那边挂的是全量 `docGraphTool` + `docCheckTool`。
  const docTools = [docCheckTool, docGraphReadTool]
  // 同步阻塞子代理（sync=true）期间父代理被 await 阻塞无法响应 send，不挂载 notify_parent
  // （避免子代理白耗一轮发 ask 并污染 _childUpstream 触发幽灵唤醒）；待裁项随最终报告同步返回。
  const upstreamTools = sync ? [] : [parentChannelTool]

  const depthOnly = depth === 0
    ? [decorate?.subagent ?? filteredSubagent, engineering ? stepReadTool : stepTool, planNextTool, skillTool, goalTool, engTool, verifyTool, recentChangesTool, readHistoryTool, contextTool, advisorTool, batchTool(null),
      ...consultTools,
      // 台账全量变体（五 action——仅主 agent 装配；fail-closed：子代理段只挂读变体 = 写面机械不可达）
      ledgerTool,
      // 团队台账全量变体（五 action——同律：子代理段只挂读变体；登录态门在工具内）
      teamLedgerTool,
      // manifest 工具（`MANIFEST.md` §2.10 · 2026-10-08 · 台账 #1098）：主 agent 读写出口——
      // **两模式同挂**（需求未设模式门）；全量变体仅 depth-0——子代理各角色段挂只读变体（见下 depth>0 各段）。
      manifestTool,
      // 文档纪律机检（`DOC-DISCIPLINE.md` §3.20 条目 S）：只读报告态——depth-0 主 agent 段挂本体；
      // 全部 depth>0 角色段由下方 `docTools` 展开供给（`AGENT-LOOP-SUBAGENT.md` §6.60）。
      docCheckTool,
      // 文档锚点图（`DOC-GRAPH.md` §2.5 · 需求 F1–F6）：**两变体互斥装配**——本段（depth-0）挂全量四动作；
      // 全部 depth>0 角色段挂只读变体（三动作、无 `scan`，契约 = `DOC-GRAPH.md` §2.5.5，装配矩阵单源 =
      // `AGENT-LOOP-SUBAGENT.md` §6.60.2）。位置与 `docCheckTool` 同段（同一族：文档纪律面）。
      docGraphTool,
      // 端差（decorate.settings——VSC depth-0 主 agent 面；缺省不追加）：核默认形态里
      // settings 住**基础集**（`tools/index.mjs` `assembleBuiltinTools`），端侧自持清单
      // 无该面 ⇒ 端以 decorate 补位（收敛通道 = 将来去 decorate 项即归核位）。
      ...(decorate?.settings ? [decorate.settings] : [])]
    // SESSION.md §6.9: read_history is depth-0 ONLY — a subagent querying "the session"
    // would mix its throwaway context with the parent's record (semantic confusion).
    // It is readonly:true, so planMode pass and no permission ask come automatically (T-S9).
    // Write-permission coder sub-agents (subagent role="coder" + escalate action):
    // the system prompt names verify (system.md) and advisor (discipline.md) — without them an
    // escalate hit "unknown tool" and fell back to bash node --check / npm test to
    // self-verify (2026-08-16 deepseek escalate diagnosis; plugin parity).
    // eng-coder: advisor + verify + the AGENT-LOOP-SUBAGENT.md §6.7.6 audit-only subagent channel (D-E3).
    // eng-designer (§2.15 D): the survey-only subagent channel alone — no advisor
    // (it does not fire reviews) and no verify (its deliverable is documents, not code).
    // BATCH-RECORD §4.3 挂载表（批次档生命周期工具化批）：eng 两分支各挂主名 `batch`
    // （绑定段 append/status；目标 = spawn 绑定 `child._batchDoc`）——BATCH-RECORD.md §4.2 的 batch_segment
    // 挂载形态已随单名化收口退役；depth-0 主 agent 同表挂载
    // `batch`（D-BR18 扩权——create/close + append/status 域随模式（工程面 = append §1/§4/§6 ∥ status §1；普通面 =
    // append §1/§2/§4/§5/§6 ∥ status §1/§2/§5）（轮 2 裁定②：§4/§6 状态面走普通文档写），目标走可选 path / 在飞扫描）。
    // §4.16（2026-10-09）：coder 分支**携绑定追加** `batchTool(batchDoc)`——未绑定不挂载
    // （工具不在表 = 语法面不可达——同评审面先例）；绑定值 = spawn 可选绑定 `child._batchDoc`。
    // SUBAGENT-UPSTREAM-CHANNEL（AGENT-LOOP-UPSTREAM.md §6.27.4 装配接线）：子代理上行通道
    // （`notify_parent`）随 depth>0 段**前置**——4 处携带 = eng-coder / eng-designer / coder / 兜底段
    // （未列名 depth>0 role 落同一兜底段 ⇒ 亦装配；语义 =「depth>0 且非 consult 皆装配」）；
    // 计数口径：`consult` 分支不入 ⇒ 「5 个插入点」读法已作废（实读本档 eng 两分支的 `batch` 挂载段）。
    // consult 段不入（其角色语义 = 父发起的一次性会诊，父在其 settle 前不期望中途对话）。
    // 台账只读变体（query / count）——全部 depth>0 角色段（含 consult ∕ 兜底；写三 schema 级不可达）；
    // 团队台账只读变体（team-ledger 批）同律。
    // manifest 只读变体（MANIFEST.md §2.10.1 · 2026-10-22 · 台账 #1738）：同名 `manifest`、action 枚举只剩 `read`；
    // 与上两条只读先例同律挂在全部 depth>0 角色段（全量变体仅 depth-0——两变体互斥装配，同名不塌缩）。
    : engChildRole === "eng-coder" ? [...upstreamTools, ledgerReadTool, teamLedgerReadTool, manifestReadTool, advisorTool, verifyTool, batchTool(batchDoc, { role: "eng-coder" }), ...docTools,
      ...(engChildSubagent ? [engChildSubagent] : [])]
    : engChildRole === "eng-designer" ? [...upstreamTools, ledgerReadTool, teamLedgerReadTool, manifestReadTool, batchTool(batchDoc, { role: "eng-designer" }), ...docTools,
      ...(engChildSubagent ? [engChildSubagent] : [])]
    : role === "coder" ? [...upstreamTools, ledgerReadTool, teamLedgerReadTool, manifestReadTool, verifyTool, advisorTool, ...docTools, ...(batchDoc ? [batchTool(batchDoc, { role: "coder" })] : [])]
    : role === "consult" ? [recentChangesTool, ledgerReadTool, teamLedgerReadTool, manifestReadTool, ...docTools]
    : [...upstreamTools, ledgerReadTool, teamLedgerReadTool, manifestReadTool, ...docTools]

  // 固定段（装配序 = agent.tools → 固定段 → 家族段 → extraTools）：timer ∥ knowledge 全模式全深度；
  // plan 只进普通模式——ENG-PLAN-EXCLUSION（FR31 ① · KD8 卸载而非「注册 + 报错」· KD11 全深度两端）；
  // task 只进普通模式，工程模式不装配——理由见 `docs/core/design/TOOLS.md` §1「装配」。
  // 普通模式固定段逐字不变（FR31 边界）。
  // task 的门只在装配面这一处（`agent-tools/task.mjs` 的 `execute` 不再另判模式）。
  if (engineering) {
    return [timerTool, knowledgeTool, ...depthOnly]
  }
  return [taskTool, planTool, timerTool, knowledgeTool, ...depthOnly]
}
