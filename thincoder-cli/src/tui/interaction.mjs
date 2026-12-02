import { ansi, C } from "./ansi.mjs"
import { detectDanger } from "@thincoder/core/tools/shared.mjs"
import { askPermission as coreAskPermission } from "@thincoder/core/permission.mjs"
// SSH 凭据窗（SSH-SESSION 批 · TOOLS.md §6.22 ⑧）：面体单源 = secret-prompt.mjs（本档只做 Promise 转口）
import { runSecretPrompt } from "./secret-prompt.mjs"

/** Interaction primitives: permission approval + question input.
 *  Extracted from index.mjs, receives closure dependencies via createInteraction(ctx).
 *  ctx: { agent, state, pushLine, pushLabel, render, summarize } */

/** Sentinel appended to question option lists — selecting it switches to free-text
 *  answer mode (the user supplements/corrects the AI's preset choices). */
export const QUESTION_CUSTOM = "\u0001custom-answer"

/** 切换多题表单到第 `idx` 题，复用单题的 options/selected/answer/cursor 字段以保 layout/render/paste 零分支。 */
export function applyQuestionStep(q, idx) {
  q.index = idx
  const item = q.items[idx]
  q.text = item.question
  delete q._backOptions
  const prev = q.answers[idx]
  if (item.rawOptions.length > 0) {
    const opts = [...item.rawOptions, QUESTION_CUSTOM]
    const prevIdx = typeof prev === "string" ? item.rawOptions.indexOf(prev) : -1
    q.options = opts
    q.selected = prevIdx >= 0 ? prevIdx : (typeof prev === "string" && prev && prev !== "(skipped)" ? opts.length - 1 : 0)
    delete q.answer
    delete q.cursor
  } else {
    q.options = []
    q.selected = undefined
    q.answer = typeof prev === "string" && prev !== "(skipped)" ? [...prev] : []
    q.cursor = q.answer.length
  }
}

/** y/n-only modal family（判据单源——key-modes / render-frame / status-line 同引）：本族两员——
 *  `continue`（回合帽）与 `retry-noswitch`（错误恢复的**无选择面**兜底——`ctx.openModelPicker`
 *  缺席时用，键面只给 y/n）⇒ 仅 `y` / `n`。`a` 不属该族键面（会翻会话级 AUTO）。
 *  `retry`（provider 失败面）自 2026-11-30 起是**三键族**——见下方 `isRetryModal`。 */
const YES_NO_MODALS = new Set(["continue", "retry-noswitch"])
export function isYesNoModal(name) { return YES_NO_MODALS.has(name) }

/** 无选择面的 retry 模态名（`ctx.openModelPicker` 缺席时的兜底——键面只给 y/n，`m` 被吞）：
 *  与 `retry` 分开命名，正是为了不让框题 ∥ 状态行广告一个本框做不到的键。 */
export const RETRY_NO_SWITCH_MODAL = "retry-noswitch"

/** provider 失败面的 retry 模态（用户 2026-11-30 要求）：`y` 重试 ∥ `m` 换模型 ∥ `n` 停。
 *  换模型不新造写面——复用 `/model` 的 picker（`openModelPicker`）：选定只写会话槽，**不写回**
 *  `config.defaultModel`（2026-11-30 用户裁定：换模型只改当前会话的模型）。
 *  `RETRY_SWITCH_MODEL` = `m` 的 resolve 值（不是布尔——`handlePermissionMode` 对 retry 返三态）。 */
export const RETRY_MODAL = "retry"
export const RETRY_SWITCH_MODEL = "model"
export function isRetryModal(name) { return name === RETRY_MODAL }

export function createInteraction(ctx) {
  const { agent, state, pushLine, pushLabel, render, summarize } = ctx

  /** Key info for permission request (customized by tool), returns array of lines. name may have subagent prefix ("coder/bash"), use base name to match */
  function formatPermission(name, args) {
    const cap = (s, n = 3000) => (s.length > n ? `${s.slice(0, n)}…(${s.length} chars total)` : s)
    const base = name.includes("/") ? name.split("/").pop() : name
    if (base === "bash") {
      // 危险命令标注(只提示不拦截):给人看的红色警告,帮审批决策
      const danger = detectDanger(args.command ?? "")
      const lines = []
      if (danger) lines.push(`${C.error}⚠️ Dangerous: ${danger}${ansi.reset}`)
      return [...lines, ...cap(args.command ?? "").split("\n")]
    }
    if (base === "write") {
      // approving file writes must show what's being written: path + content preview
      return [`${args.path} (write ${(args.content ?? "").length} chars)`, ...cap(args.content ?? "", 3000).split("\n")]
    }
    if (base === "edit") {
      // simple diff: - old content / + new content
      return [
        `${args.path}`,
        ...cap(args.old_string ?? "", 500).split("\n").map((l) => `- ${l}`),
        "  ↓",
        ...cap(args.new_string ?? "", 500).split("\n").map((l) => `+ ${l}`),
      ]
    }
    if (base === "apply_patch") {
      // patches are readable diffs themselves, preview directly
      return cap(args.patch ?? "", 1500).split("\n")
    }
    if (base === "delete") return [`${args.path}${args.force ? " (force: also delete tracked files)" : ""}`]
    if (base === "subagent") return cap(args.task ?? "", 500).split("\n")
    if (base === "memory") {
      // §6 action-routed preview (D-M5): put shows content, batch delete/clear show gate args
      const action = String(args.action ?? "")
      if (action === "put") return [`[${args.type ?? ""}] ${args.title ?? ""}`, ...cap(args.content ?? "", 500).split("\n")]
      if (action === "delete") return args.id
        ? [`delete single: ${args.id}${args.layer ? ` (layer ${args.layer})` : ""}`]
        : [`batch delete layer=${args.layer ?? ""} type=${args.type ?? ""} keyword=${args.keyword ?? ""}`, `confirm=${args.confirm}`]
      if (action === "clear") return [`clear personal memory`, `layer=${args.layer ?? ""} confirm=${args.confirm}`]
      return [cap(summarize(args), 300)]
    }
    return [cap(summarize(args), 300)]
  }

  function askPermission(name, args) {
    // auto mode: fully authorized, no more prompts
    // TURN-CAP-CONTINUE.md §6 D-TC20：`continue` 不在 AUTO 自动放行面——已弹出的续期卡不得自动答
    // （询问面的规矩：续期由人答；AUTO 档撞帽改由批准档直接续跑，不再问出这张卡）。
    if (agent.autoApprove && name !== "continue") {
      const argSummary = summarize(args)
      pushLine(`  [auto] ${name}${argSummary ? ` ${argSummary}` : ""}`, C.warn)
      return Promise.resolve(true)
    }
    // 闸语义 / 请示流程 = 核单源（P2 批 docs/batches/2026-09-20-mechanism-parity-batch.md §2.20）；本端只供展示面——卡片预览经 `io.ask` 缝
    // 注入（permissionPreview 渲染在输入框上方，与 "Allow?" 提示同帧）。
    return coreAskPermission(name, args, {
      ask: ({ name: n, toolArgs }) => new Promise((resolve) => {
        state.permissionPreview = formatPermission(n, toolArgs)
        state.permission = { name: n, args: toolArgs, resolve }
        state.status = `Waiting: ${n}`
        render()
      }),
    })
  }

  /** Batch permission ask (D-B1): one merged prompt covering N
   *  non-readonly tools from the same toolCalls array — approve all / one by one /
   *  deny. Verdicts resolve as "approveAll" | "oneByOne" | "deny". */
  const BATCH_PREVIEW_LINES_PER_TOOL = 8
  function askBatchPermission({ tools, count }) {
    if (agent.autoApprove) {
      pushLine(`  [auto] ${count} tools: ${tools.map((t) => t.name).join(", ")}`, C.warn)
      return Promise.resolve("approveAll")
    }
    const names = [...new Set(tools.map((t) => t.name))]
    const label = `${count} tools need permission: ${names.join(", ")}`
    // Preview: one compact block per tool (name header + first N formatted lines)
    state.permissionPreview = [
      label,
      ...tools.flatMap((t) => {
        const lines = formatPermission(t.name, t.args)
        const shown = lines.slice(0, BATCH_PREVIEW_LINES_PER_TOOL)
        return [` ${t.name}:`, ...shown.map((l) => `  ${l}`), ...(lines.length > shown.length ? [`  … (${lines.length - shown.length} more lines)`] : [])]
      }),
    ]
    return new Promise((resolve) => {
      state.permission = { name: label, args: {}, resolve, batch: { tools, count } }
      state.status = `Waiting: ${label}`
      render()
    })
  }

  function askQuestion(text, options = [], meta = null) {
    // only one question at a time: question is a read-only tool on a parallel channel,
    // a second concurrent one is rejected directly; otherwise the later one overwrites
    // state.question and the first Promise hangs forever (agent deadlock)
    if (state.question) {
      return Promise.resolve("(error: another question is pending; ask one at a time and wait for the answer)")
    }
    if (Array.isArray(meta?.questions) && meta.questions.length >= 2) {
      const items = meta.questions.map((it) => ({
        question: typeof it?.question === "string" ? it.question : String(it?.question ?? ""),
        rawOptions: Array.isArray(it?.options) ? it.options : [],
      }))
      pushLabel(`❯ Question 1/${items.length}`, ansi.bold + C.tool)
      for (const line of items[0].question.split("\n")) pushLine(`  ${line}`, C.text)
      return new Promise((resolve) => {
        const q = { items, index: 0, answers: new Array(items.length).fill(null), resolve }
        applyQuestionStep(q, 0)
        state.question = q
        state.status = q.options.length > 0 ? "Waiting for choice..." : "Waiting for answer..."
        render()
      })
    }
    if (!options.length) {
      // free text: open input mode for user typing, Enter to submit
      // q.cursor 装配（TUI-INPUT-BOX.md §1 状态，round2 #10b）：answer 存 codepoint 数组（同
      // state.input 语义——emoji 不劈半），进入自由文本态即 cursor = answer.length（= 0）。
      pushLabel(`❯ Question`, ansi.bold + C.tool)
      for (const line of text.split("\n")) pushLine(`  ${line}`, C.text)
      return new Promise((resolve) => {
        state.question = { text, options: [], answer: [], cursor: 0, resolve }
        state.status = "Waiting for answer..."
        render()
      })
    }
    // options mode: show list in input box, arrow keys to select, Enter to confirm.
    // A "custom answer" sentinel is appended so the user can always type their own
    // answer instead of picking a preset — the AI's options are never exhaustive.
    pushLabel(`❯ Question`, ansi.bold + C.tool)
    for (const line of text.split("\n")) pushLine(`  ${line}`, C.text)
    return new Promise((resolve) => {
      state.question = { text, options: [...options, QUESTION_CUSTOM], selected: 0, resolve }
      state.status = "Waiting for choice..."
      render()
    })
  }

  /** SSH 凭据窗（SSH-SESSION 批 · `docs/core/design/TOOLS.md` §6.22 ⑧——`ctx.onSecretInput` 的 CLI
   *  面实现）：一次一面（重入守卫同 `askQuestion` 语义——后到者显式拒，不得覆盖先到者：先到者的
   *  Promise 会永挂）；返回 `{<name>:<值>} | null`（取消）。值零入会话状态 / 对话行 / 日志（NS4）。 */
  function askSecretInput(payload) {
    if (state.secretPrompt) {
      return Promise.reject(new Error("another credential prompt is already pending - answer or cancel it first"))
    }
    return runSecretPrompt({ state, render }, payload)
  }

  return { askPermission, askQuestion, formatPermission, askBatchPermission, askSecretInput }
}
