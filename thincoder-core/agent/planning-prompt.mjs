/**
 * agent/planning-prompt.mjs — 规划步的**文案面**（2026-12-03 批，台账 #135 拆出）。
 *
 * 本档只负责把规划步的触发事实渲染成尾部规划指令消息，以及把规划结论截到有界长度；
 * 状态追踪、触发判定与执行仍住 `agent/planning-step.mjs`。公开面由该档原样再导出。
 * 拆分是行为不变的搬运：判据 = 既有常驻集成用例 + 本批单测 + 逐字节文案金标（54 例参数矩阵）。
 */
import { readFileSync } from "node:fs"
import { join } from "node:path"

import { PROMPTS_DIR } from "../prompt-files.mjs"
import { graphMissingRows } from "../doc-graph/format.mjs"
import { buildPlanningTaskHint } from "./task-lifecycle.mjs"

/** B 段注入规划结论的最大字符数（以及空正文回退原始思考流时的尾部截断上限，防止数千字草稿灌爆下轮上下文）。 */
export const PLAN_INJECT_MAX_CHARS = 1200
export const PLAN_REASONING_FALLBACK_MAX_CHARS = 900

/** 单回合执行满该工具轮数后，规划步追加显式偏航核对提醒（防陷入支线技术细节忘掉主任务）；之后每隔若干轮再点一次，不每轮刷屏。 */
export const PLAN_DRIFT_WARN_TURN = 8
export const PLAN_DRIFT_WARN_STRIDE = 12

/** 将用户本回合原始诉求压成单行主任务锚点（用于长回合中后段与异步消化轮防偏航）。 */
export function summarizeGoalForAnchor(input, maxChars = 160) {
  const clean = typeof input === "string" ? input.replace(/\s+/g, " ").trim() : ""
  if (!clean) return ""
  return clean.length <= maxChars ? clean : `${clean.slice(0, maxChars - 1)}…`
}

export const TRIGGER_LABELS = Object.freeze({
  start: "开局规划",
  advisor: "评审结论核实规划",
  engDesigner: "设计席交付后复查",
  milestone: "阶段结果复盘",
  error: "连续报错换向复盘",
  probe: "连续排障探测复盘",
  compaction: "上下文压缩后重定锚",
  interval: "长循环防跑偏复盘",
  queuedInput: "用户插话后重定锚",
})

const TRIGGER_REASONS = Object.freeze({
  start: "先拆清用户的真正目标与隐含约束：先用 `repo_graph` 定位并拿齐归属需求/设计档与上下游清单；要改代码或设计时再 `read` 完整读入目标源码后动笔；涉及外部软硬件/框架/模型问题首轮即并行上网查官方文档与社区 issue。",
  timerWake: "定时唤醒：先对照用户主目标核对最新状态与是否达到决策条件；任务仍在进行且无其他独立可并行动作时，继续设非阻塞 `timer` 等待。",
  advisor: "刚收到 advisor 评审结论：动手前先把每条高优先级发现映射到具体 `file:line` / 权威文档 / 实跑命令逐条核实，区分真实缺陷、误判与越界，不照单全收也不盲从返工。",
  engDesigner: "刚收到设计席（eng-designer）交付：实现前先审视设计有无过度设计（多余抽象层、新档、门禁、开关），能削薄的先减再落地。",
  milestone: "刚收回子代理/后台任务/分叉调研结果：对照主目标与实盘核验关键结论后再定下一步。",
  error: "同一方向已连续失败：先从报错原文判断是前提、状态还是用法问题，需要时用 `repo_graph` 的 `context` 动作核对文档约束，或上网查该报错的一手文档与已知 bug，再换路径。",
  probe: "已连续多轮跑探针仍未定根因：跳出命令链，用 `repo_graph` 的 `context` 动作核对项目约定、上网查已知 issue，并设计能区分竞争假设的对照实验。",
  compaction: "上下文刚压缩：重新对齐用户原始目标、已证伪的死路与尚未核查的文档，再定下一步。",
  interval: "本回合已连续多轮工具：对照原始任务检查是否被支线带偏，只补直接推进核心交付的关键缺口。",
  queuedInput: "用户插话后重定锚：逐字读最新用户消息，判断是补充、修正还是改道——补充或修正并入主线，改道则按新诉求重排。",
})

let _cachedChecklist = null
/** 读取 `prompts/planning-next-moves.md` 检查单（允许单测传入覆写路径）。 */
export function loadPlanningChecklist(filePath = join(PROMPTS_DIR, "planning-next-moves.md")) {
  if (filePath === join(PROMPTS_DIR, "planning-next-moves.md") && _cachedChecklist !== null) return _cachedChecklist
  const text = readFileSync(filePath, "utf8").trim()
  if (filePath === join(PROMPTS_DIR, "planning-next-moves.md")) _cachedChecklist = text
  return text
}

export function describeAdvisorScope(types = []) {
  const list = Array.isArray(types) ? types.filter((t) => t === "design" || t === "code") : []
  const hasDesign = list.includes("design")
  const hasCode = list.includes("code")
  if (hasDesign && !hasCode) return { label: "文档/设计评审结论核实规划", scope: "文档/设计评审（advisor type=design）" }
  if (hasCode && !hasDesign) return { label: "代码评审结论核实规划", scope: "代码评审（advisor type=code）" }
  return { label: TRIGGER_LABELS.advisor, scope: "文档/代码评审（advisor）" }
}

/**
 * 规划轮工具分工速查（一行一工具，只给选型判据）。
 * 规划轮禁止调工具，模型不会去读 schema 里的描述全文；但选型又必须看得到分工，
 * 所以只给一句判据。全文仍在工具 schema 里，不重复。只列实际装配了的工具。
 */
const TOOL_ROUTING = [
  ["repo_graph", "结构/归属/定位/上下游/影响面——先手；可全工作区查，不必先知道在哪个子项目"],
  ["read", "整档读入"],
  ["grep", "字面词出现行"],
  ["glob", "按文件名找路径"],
  ["code_search", "语义找代码"],
  ["doc_search", "找设计意图"],
  ["manifest", "项目状态与文档根"],
  ["question", "问用户"],
  ["execute", "跑 JS/测试"],
  ["bash", "跑 CLI"],
  ["websearch", "查外网"],
  ["advisor", "独立评审"],
]

export function buildToolRouting(toolSchemas) {
  const names = new Set(
    (Array.isArray(toolSchemas) ? toolSchemas : [])
      .map((s) => (s?.function ?? s)?.name)
      .filter((n) => typeof n === "string" && n),
  )
  if (names.size === 0) return ""
  const parts = TOOL_ROUTING.filter(([n]) => names.has(n)).map(([n, d]) => `\`${n}\` ${d}`)
  return parts.length ? `工具分工：${parts.join("；")}。` : ""
}

/** 构造规划步尾部指令消息（挂在现有对话前缀之后，保前缀缓存）。 */
export function buildPlanningPromptMessage({
  trigger, searched, preferredSearch, canAskUser = false, canSyncTask = false, pendingTimerCount = 0,
  goal = "", turn = 0, tasks = [], turnsSinceTaskUpdate = 0,
  advisorReviewTypes = [], asyncDeliveredRoles = [], autoTurn = false, timerTurn = false,
  bashCodeReadCount = 0, keyholeReadCount = 0,
  hasReadDocs = false, hasReadCode = false, hasMutatedFiles = false, mutatedCodeFiles = false, usedSsh = false,
  graphMissing = null, checklist, shortCadence = false, driftWarnDue = null, toolRouting = "",
}) {
  const reason = (trigger === "interval" && shortCadence)
    ? "先对照主任务检查自己是在推进核心交付还是被支线细节吸引走；只看自上次规划之后这 1–2 轮刚返回的新结果；非阻塞旁枝只记备忘，不偏离主目标。"
    : (trigger === "start" && timerTurn)
      ? TRIGGER_REASONS.timerWake
      : (TRIGGER_REASONS[trigger] ?? TRIGGER_REASONS.interval)
  const cleanGoal = summarizeGoalForAnchor(goal)
  const showDriftWarn = driftWarnDue === null ? turn >= PLAN_DRIFT_WARN_TURN : Boolean(driftWarnDue)
  const goalHint = cleanGoal && (turn > 0 || autoTurn)
    ? (turn > 0
      ? `\n主任务锚点（本回合已执行 ${turn} 轮工具）：「${cleanGoal}」${showDriftWarn ? "——已运行较多轮，请优先核对是否仍停留在基线复核或支线技术细节里而尚未推进核心交付；非阻塞旁枝只记备忘，立刻回到主线，或用 `question` 让用户决定是否改道。" : ""}`
      : `\n主任务锚点（${timerTurn ? "定时唤醒轮" : "异步消化轮"}）：「${cleanGoal}」——请把刚到达的异步结果/唤醒信号放回该主任务下判断下一步。`)
    : ""
  const advisorHint = trigger === "advisor"
    ? `\n评审核实专项（${describeAdvisorScope(advisorReviewTypes).scope}）：动手前列出每条关键评审意见的核查动作（\`read\`/\`grep\`/\`repo_graph\` 或实跑命令核对被指代码行、文档与真实行为），逐条判清「成立 / 待核 / 误判或越界」再修改或回复评审表。`
    : ""
  const engDesignerHint = trigger === "engDesigner"
    ? "\n防过度设计专项（eng-designer 交付）：实现前先核查这份设计有无过度设计（多余抽象层、重复文档、可省的门禁或配置开关），写清哪里可以削薄后再推进。"
    : ""
  const asyncScopeHint = trigger === "milestone" && Array.isArray(asyncDeliveredRoles) && asyncDeliveredRoles.length > 0
    ? `\n异步消化来源：刚收到后台任务结果（${asyncDeliveredRoles.join(" / ")}）——先核对其中与主目标直接相关的关键发现、报错或未闭环项，再定下一步动作。`
    : ""
  const taskHint = buildPlanningTaskHint(tasks, turnsSinceTaskUpdate, { trigger, canSyncTask })
  const searchHint = !searched && preferredSearch
    ? `\n联网查一手：外部系统/框架/引擎异常或排障，或对用法/行为/配置没把握、准备断言其行为时，下一步直接调用 \`${preferredSearch}\` 并给出带组件名/版本/症状的具体查询词。`
    : ""
  const askHint = canAskUser
    ? "\n`question` 可用：缺关键业务约束或遇互斥路线取舍/高耗时支线改道时，下一步直接调 `question` 一次表单问清。"
    : ""
  const timerHint = pendingTimerCount > 0
    ? `\n当前已有 ${pendingTimerCount} 个在途 \`timer\` 定时唤醒：等待长任务结果时直接以等待态文字收尾让定时器唤醒。`
    : ""
  const codeReadHint = (bashCodeReadCount > 0 || keyholeReadCount > 0)
    ? `\n读码方式纠偏：刚在靠碎片读源码（${[bashCodeReadCount > 0 ? `\`bash\` 切片 ${bashCodeReadCount} 轮` : "", keyholeReadCount > 0 ? `\`read\` 小窗口 ${keyholeReadCount} 轮` : ""].filter(Boolean).join("、")}）——先用 \`repo_graph\` 的 \`context\` 动作拿齐该读清单，再用 \`read\` 一次读入完整文件。`
    : ""
  let readinessHint = ""
  if (turn > 0 && trigger !== "compaction") {
    if (mutatedCodeFiles && !hasReadCode) {
      readinessHint = "\n⚠️ 未完整读码即动笔预警：已开始改源码但尚未整档读过任何代码文件——先用 `read` 补读目标源码全文与上下游，再核对刚写下的改动。"
    } else if (mutatedCodeFiles && !hasReadDocs) {
      readinessHint = "\n⚠️ 未核原有文档即改源码提醒：已开始改源码但尚未读项目需求/设计档——补读拥有该主题的文档，确认改动未违背原有设计并同轮同步。"
    } else if (!hasMutatedFiles && !(usedSsh && !hasReadDocs && !hasReadCode)) {
      if (!hasReadDocs && !hasReadCode) {
        readinessHint = "\n动笔前理解闸门（尚未读原有文档或完整源码）：改代码或设计前，先用 `repo_graph` 的 `context` 动作拿齐①需求/设计档、②目标源码、③同类上下游三面清单，再逐一整档 `read`。"
      } else if (!hasReadDocs && hasReadCode) {
        readinessHint = "\n动笔前理解闸门（已读码，尚未读原有需求/设计档）：先用 `repo_graph` 的 `context` 动作定位拥有该主题的文档，再 `read` 整档。"
      } else if (hasReadDocs && !hasReadCode) {
        readinessHint = "\n动笔前理解闸门（已读文档，尚未整档读入源码）：先用 `repo_graph` 的 `context` 动作拿齐目标源码与同类上下游清单，再逐一 `read` 完整读入。"
      }
    }
  }
  let graphHint = ""
  const graphRows = graphMissingRows(graphMissing)
  if (graphRows.length > 0) graphHint = `\n图谱必读核对（以下高关联文件本回合尚未整档 read）：\n${graphRows.join("\n")}`
  const toolHint = toolRouting ? `\n\n${toolRouting}` : ""
  return `[Planning next moves — trigger: ${trigger}]\n场景提示：${reason}${goalHint}${advisorHint}${engDesignerHint}${asyncScopeHint}${codeReadHint}${readinessHint}${graphHint}${taskHint}${searchHint}${askHint}${timerHint}${toolHint}\n\n${checklist}`
}

/** 截断注入 B 段的规划文本，防止过长规划或数千字空正文回退思考灌爆下一轮上下文。 */
export function capPlanTextForInject(text, { fromReasoning = false, maxChars = PLAN_INJECT_MAX_CHARS } = {}) {
  const clean = typeof text === "string" ? text.trim() : ""
  if (!clean) return ""
  const limit = fromReasoning ? Math.min(maxChars, PLAN_REASONING_FALLBACK_MAX_CHARS) : maxChars
  if (clean.length <= limit) return clean
  return fromReasoning
    ? `…（已截断前段思考）\n${clean.slice(-limit)}`
    : `${clean.slice(0, limit)}\n…（已截断）`
}
