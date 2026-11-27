/**
 * prompt-overlays.mjs — prompt slot constants + the scenario→slot assembly (PROMPT-SYSTEM
 * 施工② G1+G2, 2026-09-10). Slot constants are loaded ONCE (byte-stable, module scope);
 * assemblePrompt composes them per PROMPT-SYSTEM.md §5.2「场景→槽位矩阵」 (D1 内联表——设计锚).
 *
 * Slot model (PROMPT-SYSTEM.md §1/§2): persona → common → discipline → [4] subagent-base
 * (AGENTS/skills ride the existing tail logic — tail block, no numbered slot). explore/coder/plan
 * reuse PERSONA_NORMAL as their persona slot (蓝图 §3.1 同槽位复用——变体差异归人格层覆写; design D1 G1 note).
 */

import { loadSlot, applyPromptInjections, expandKnowledgeTopics } from "./prompt-files.mjs"

// ── G1 槽位内容表（文件名 → 内容常量）──
const SLOT_CONTENTS = {
  "persona-engineering.md": loadSlot("persona-engineering.md"),
  "persona-normal.md": loadSlot("persona-normal.md"),
  "persona-eng-coder.md": loadSlot("persona-eng-coder.md"),
  "persona-eng-designer.md": loadSlot("persona-eng-designer.md"),
  "persona-explore.md": loadSlot("persona-explore.md"),
  "persona-coder.md": loadSlot("persona-coder.md"),
  "persona-plan.md": loadSlot("persona-plan.md"),
  "persona-tester.md": loadSlot("persona-tester.md"),
  "common.md": loadSlot("common.md"),
  "discipline-engineering.md": loadSlot("discipline-engineering.md"),
  "discipline-normal.md": loadSlot("discipline-normal.md"),
  "subagent-base.md": loadSlot("subagent-base.md"),
}

// ── G1 六件导出（评审 #1 计数口径：人格 2 + 公共 1 + 纪律 2 + consult 自含基底；
//    persona-{role} 三件由 SLOT_CONTENTS 承载、不设独立常量导出——装配表唯一消费面）──
export const PERSONA_ENGINEERING = expandKnowledgeTopics(SLOT_CONTENTS["persona-engineering.md"])
export const PERSONA_NORMAL = expandKnowledgeTopics(SLOT_CONTENTS["persona-normal.md"])
export const COMMON = expandKnowledgeTopics(SLOT_CONTENTS["common.md"])
export const DISCIPLINE_ENGINEERING = expandKnowledgeTopics(SLOT_CONTENTS["discipline-engineering.md"])
export const DISCIPLINE_NORMAL = expandKnowledgeTopics(SLOT_CONTENTS["discipline-normal.md"])
export const CONSULT_BASE = loadSlot("consult-base.md")

// ── D1 场景→槽位文件表（PROMPT-SYSTEM.md §5.2「场景→槽位矩阵」内联——①②并行契约锚：
//    槽文件路径字符串以本表为唯一权威——设计 §5.2 红线。explore/coder/plan 行 =
//    persona-{role}（蓝图 §3.2 1:1——施工①已落地三份角色人格文件；advisor round1
//    修正：此前误按 G1 括注映射 persona-normal 使三文件永不被消费）。──
export const SCENARIO_SLOT_FILES = {
  engineering: ["persona-engineering.md", "common.md", "discipline-engineering.md"],
  normal: ["persona-normal.md", "common.md", "discipline-normal.md"],
  "eng-coder": ["persona-eng-coder.md", "common.md", "discipline-engineering.md", "subagent-base.md"],
  "eng-designer": ["persona-eng-designer.md", "common.md", "discipline-engineering.md", "subagent-base.md"],
  explore: ["persona-explore.md", "common.md", "discipline-normal.md", "subagent-base.md"],
  coder: ["persona-coder.md", "common.md", "discipline-normal.md", "subagent-base.md"],
  plan: ["persona-plan.md", "common.md", "discipline-normal.md", "subagent-base.md"],
  // AGENT-LOOP-SUBAGENT.md §6.59.2 ③：tester 的 scenario 名取自 `agent._role`（setup.mjs 装配面）——
  // 未登记的场景名在装配入口抛错并点名（不返回任何基底）；本行登记即在矩阵内，装配走四槽。
  // 纪律槽取普通纪律（D-TT6）：工程纪律装的是四步流程与 §2 账，tester 不写账、不推流程。
  tester: ["persona-tester.md", "common.md", "discipline-normal.md", "subagent-base.md"],
  consult: null, // §3.3 特殊模块——consult-base.md 自含基底，不入主装配链（CONSULT_BASE 直出）
}

// ── D2 警告文案（走既有 setup 警告通道 = history 注入——不新增机制；common 同款）──
export function slotWarning(fileName) {
  return `[System reminder: prompt slot file ${fileName} missing — this slot is SKIPPED, no fallback from another slot (层间隔离). Prompt content may be degraded; check the prompts directory.]`
}

/**
 * G2: the single prompt-assembly function — table-driven (D1), fixed order
 * persona → common → discipline → [4] subagent-base (§3.1 四槽位固定序；AGENTS/skills
 * 由既有尾部逻辑承担——槽位外尾块，无编号). A missing slot file is SKIPPED with a prominent warning (蓝图 §3.4 降级链);
 * AGENTS.md missing = silent skip in the caller's existing tail logic. Byte-stable
 * per scenario (D3): fixed slot contents + fixed order — no timestamps here.
 *
 * 锚替换缝（CORE-UNIFICATION §2.13.8——U0）：**两个 return 逐条**经 `applyPromptInjections`
 * （槽位拼接结果 / consult 基底）——未配置 = 恒等，现行行为零变；读取径（模块级缓存）不动。
 * 必须保持的不变量：每个 return 分支都经 `applyPromptInjections`，新增分支未挂即错。
 */
/**
 * 按本轮实际装配的工具表裁剪 `## 工具路由` 中的失效工具指引（不改母版单源）：
 * - 未挂 `step`（如子代理）⇒ 整行删去分叉微步路由，避免诱导调用不存在的工具；
 * - 挂只读版 `step`（工程主代理 `stepReadTool`）⇒ 替换为只读分叉路由句，不提 `verify`/改码；
 * - 未挂写/删/执行/联网工具（如只读 `explore`）⇒ 同步裁剪对应子句或整行。
 * `tools` 缺省时原样返回（不破坏不传工具表的历史调用点）。
 */
export function filterToolRouting(prompt, tools) {
  if (!prompt || !tools) return prompt
  const byName = tools instanceof Map
    ? tools
    : new Map((Array.isArray(tools) ? tools : []).map((t) => [typeof t === "string" ? t : t?.name, typeof t === "string" ? { name: t } : t]))
  if (byName.size === 0) return prompt

  const has = (n) => byName.has(n)
  const hasAny = (...names) => names.some((n) => byName.has(n))
  const joinMounted = (names) => names.filter((n) => byName.has(n)).map((n) => `\`${n}\``).join(" / ")

  const STEP_RO_LINE = "- **分叉微步隔离（只读）**：跨 2+ 独立区域/来源做接触面核查、漂移比对或收口抽检，或主会话已连探 2 轮仍需深挖时，**直接并发派 1–3 个只读 `step(goal=...)`**——分叉复用主会话 KV 前缀缓存、过程噪音留在分叉内且机械禁写盘。"

  return prompt.replace(/(## 工具路由\n[\s\S]*?)(\n\n|$)/, (_m, section, tail) => {
    const lines = section.split("\n")
    const out = []
    for (const line of lines) {
      if (line.startsWith("- **读写与查找**：")) {
        const parts = []
        if (has("read")) parts.push("读用 `read`")
        if (has("peek")) parts.push("批量扫文档/代码骨架或按节/按符号抽取优先用 `peek`（毫秒级、低 token）")
        const editList = joinMounted(["edit", "write", "apply_patch", "hashline_edit"])
        if (editList) parts.push(`改用 ${editList}`)
        const opsList = joinMounted(["delete", "file_ops"])
        if (opsList) parts.push(`删改移用 ${opsList}`)
        const findList = joinMounted(["ls", "glob", "grep", "tree", "doc_search", "code_search", "repo_outline"])
        if (findList) parts.push(`找文件与内容用 ${findList}`)
        if (parts.length > 0) out.push(`- **读写与查找**：${parts.join("，")}。`)
        continue
      }
      if (line.startsWith("- **分叉微步隔离")) {
        if (!has("step")) continue
        out.push(byName.get("step")?.readonly === true ? STEP_RO_LINE : line)
        continue
      }
      if (line.startsWith("- **执行与版本**：")) {
        const parts = []
        if (has("git")) parts.push("所有 git 操作走 `git` 工具（自动打快照）")
        if (has("execute")) parts.push("JS 执行走 `execute`")
        if (has("bash")) parts.push("其余 CLI/包管理才走 `bash`")
        if (parts.length > 0) out.push(`- **执行与版本**：${parts.join("，")}。`)
        continue
      }
      if (line.startsWith("- **联网与并行**：")) {
        const parts = []
        const webList = joinMounted(["websearch", "fetch"])
        if (webList) parts.push(`外网核实优先 MCP 搜索工具，其次 ${webList}（追第一手官方来源，不手工 \`curl\` 刮取）`)
        const parallel = has("subagent")
          ? "独立只读调用并行发出；异步子代理完成后会自动回传，不用 `wait_for` 轮询"
          : "独立只读调用并行发出"
        parts.push(parallel)
        out.push(`- **联网与并行**：${parts.join("。")}。`)
        continue
      }
      if (line.startsWith("- **删除与不可逆**：")) {
        if (!hasAny("delete", "edit", "write", "apply_patch", "hashline_edit", "file_ops", "bash", "execute")) continue
        out.push(line)
        continue
      }
      out.push(line)
    }
    return out.join("\n") + tail
  })
}

export function assemblePrompt(scenario, mode = "normal", { tools = null } = {}) {
  // 未登记的场景名在入口拒绝（PROMPT-SYSTEM.md §5.1 装配入口）：判「登记过」看键在不在，不看值真假——
  // 键在场而值为 `null` 是 `consult` 一支，键不在场就是未登记名；两条路不共用返回路径。
  if (!Object.hasOwn(SCENARIO_SLOT_FILES, scenario)) {
    throw new Error(
      `assemblePrompt: unregistered scenario ${JSON.stringify(scenario)} — no base prompt is returned; register it in SCENARIO_SLOT_FILES (PROMPT-SYSTEM.md §5.2 场景→槽位矩阵).`,
    )
  }
  const files = SCENARIO_SLOT_FILES[scenario]
  if (files === null) return { prompt: applyPromptInjections(CONSULT_BASE), warnings: [] }
  const parts = []
  const warnings = []
  for (const file of files) {
    const content = SLOT_CONTENTS[file]
    const expanded = content ? expandKnowledgeTopics(content, { tiny: mode === "tiny" }) : content
    if (expanded) parts.push(expanded)
    else warnings.push(slotWarning(file))
  }
  const assembled = filterToolRouting(parts.join("\n\n"), tools)
  return { prompt: applyPromptInjections(assembled), warnings }
}
