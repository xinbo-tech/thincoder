/**
 * question.mjs — 提问卡构件面（核化 `webview/question.js` 的构树——判定表 §3 行 29「拆」；
 * §4 行 19 机制「提问卡」）。出站（`questionResponse`）经 `deps.emit(type, payload)` 注入；
 * 「作答后回焦输入框」（端 `ctx.inputEl.focus()`）经 `deps.onAnswered()` 注入。
 * 留端：append 到 `#messages` / `scrollIntoView` / 输入框初始聚焦。
 */
import { esc as escHtml } from "../md.mjs"
import { t as coreT } from "../i18n.mjs"

/** 提取选项展示文案（防御 LLM 误传对象）。 */
function optionLabel(opt) {
  return typeof opt === "string" ? opt : (opt?.label ?? opt?.text ?? opt?.title ?? String(opt))
}

/** 格式化多题表单作答结果（与 core `formatMultiQuestionAnswers` 同形）。 */
function formatBatchAnswers(items, values) {
  return items.map((it, i) => `${i + 1}. ${it.question}\n   → ${values[i] || "(skipped)"}`).join("\n")
}

/** 提问卡（承 `question.js` 构树）。`model` = `{ question, options?, questions?, promptId? }`；
 *  返回卡元素。单题（`question` + 可选 `options`）与多题表单（`questions[]`，每题均带自由文本输入）
 *  均通过 `emit("questionResponse", { answer, promptId? })` 回传字符串答案或取消 `answer: null`，
 *  并触发 `deps.onAnswered(value)`；**卡去留 = 端侧**——核零摘除。 */
export function renderQuestionCard(model = {}, deps = {}) {
  const t = deps.t ?? coreT
  const el = document.createElement("div")
  el.className = "question-card"
  el.setAttribute("role", "alert")
  el.setAttribute("aria-label", t("question.label"))
  // C1（SESSION-FLOW-C F-C1d——修 H-D）：卡片记住 promptId——answer 回传原样带 id（host 按
  // id 查队列条目——非无条件 shift——迟到/错序响应不 resolve 错队头）；questionCancelled
  // case（chat.js）按同 id 移除卡片。
  if (model.promptId != null) el.dataset.promptId = String(model.promptId)

  const answer = (value) => {
    const payload = { answer: value ?? null }
    if (model.promptId != null) payload.promptId = model.promptId
    deps.emit?.("questionResponse", payload)
    deps.onAnswered?.(value)
  }

  // 多题表单模式：同一张卡内渲染 2–4 个独立问题，每题保留预设选项按钮 + 自由文本输入口；
  // 保持按钮 textContent 恒定（仅切换 .selected / disabled），确保 Desktop mountCards 签名稳定不丢草稿。
  if (Array.isArray(model.questions) && model.questions.length > 0) {
    el.classList.add("question-card-multi")
    const items = model.questions.map((q) => ({
      question: typeof q?.question === "string" ? q.question : String(q?.question ?? ""),
      options: Array.isArray(q?.options) ? q.options.map(optionLabel).filter(Boolean) : [],
    }))
    const values = items.map(() => "")
    const inputs = []
    const form = document.createElement("div")
    form.className = "question-form"

    const submit = document.createElement("button")
    submit.type = "button"
    submit.className = "perm-btn approve question-submit"
    submit.textContent = t("question.submit")
    submit.disabled = true

    const syncSubmit = () => {
      submit.disabled = !values.some(Boolean)
    }
    const submitForm = () => {
      if (!values.some(Boolean)) return
      answer(formatBatchAnswers(items, values))
    }

    items.forEach((item, idx) => {
      const itemEl = document.createElement("div")
      itemEl.className = "question-item"
      itemEl.dataset.questionIndex = String(idx)

      const titleEl = document.createElement("div")
      titleEl.className = "question-item-title"
      titleEl.innerHTML = `<span class="question-mark">${idx + 1}.</span> ${escHtml(item.question)}`
      itemEl.appendChild(titleEl)

      const optionBtns = []
      const input = document.createElement("input")
      input.className = "question-input"
      input.type = "text"
      input.placeholder = item.options.length > 0 ? t("question.customPlaceholder") : t("question.placeholder")
      inputs.push(input)

      if (item.options.length > 0) {
        const optionsEl = document.createElement("div")
        optionsEl.className = "question-options"
        for (const label of item.options) {
          const b = document.createElement("button")
          b.type = "button"
          b.className = "perm-btn approve question-option"
          b.setAttribute("aria-pressed", "false")
          b.textContent = label
          b.addEventListener("click", () => {
            for (const other of optionBtns) {
              other.classList.remove("selected")
              other.setAttribute("aria-pressed", "false")
            }
            b.classList.add("selected")
            b.setAttribute("aria-pressed", "true")
            input.value = ""
            input.classList.remove("selected")
            values[idx] = label
            syncSubmit()
          })
          optionBtns.push(b)
          optionsEl.appendChild(b)
        }
        itemEl.appendChild(optionsEl)
      }

      input.addEventListener("input", () => {
        const typed = input.value.trim()
        if (typed) {
          for (const b of optionBtns) {
            b.classList.remove("selected")
            b.setAttribute("aria-pressed", "false")
          }
          input.classList.add("selected")
          values[idx] = typed
        } else {
          input.classList.remove("selected")
          const picked = optionBtns.find((b) => b.classList.contains("selected"))
          values[idx] = picked ? picked.textContent : ""
        }
        syncSubmit()
      })
      input.addEventListener("keydown", (e) => {
        if (e.isComposing || e.keyCode === 229) return
        if (e.key === "Enter") {
          e.preventDefault?.()
          if (idx + 1 < inputs.length && values.some((v) => !v)) {
            inputs[idx + 1].focus?.()
          } else {
            submitForm()
          }
        }
      })
      itemEl.appendChild(input)
      form.appendChild(itemEl)
    })

    el.appendChild(form)
    const actions = document.createElement("div")
    actions.className = "question-actions"
    submit.addEventListener("click", submitForm)
    actions.appendChild(submit)
    const cancel = document.createElement("button")
    cancel.type = "button"
    cancel.className = "perm-btn deny"
    cancel.textContent = t("question.cancel")
    cancel.addEventListener("click", () => answer(null))
    actions.appendChild(cancel)
    el.appendChild(actions)
    return el
  }

  const textEl = document.createElement("div")
  textEl.className = "question-text"
  textEl.innerHTML = `<span class="question-mark">${escHtml(t("question.mark"))}</span> ${escHtml(model.question)}`
  el.appendChild(textEl)

  // Free-text channel — ALWAYS present (options or not). Users must be able to
  // supplement or correct the AI's preset choices with their own answer.
  const actions = document.createElement("div")
  actions.className = "question-actions"
  const addFreeInput = (placeholder) => {
    const input = document.createElement("input")
    input.className = "question-input"
    input.type = "text"
    input.placeholder = placeholder
    input.addEventListener("keydown", (e) => {
      // IME 组字门（R1 小修——父侧裁 2026-09-28）：组合期回车 = 选字确认（归输入法）⇒ 零提交零防默认
      // （判据同族 = composer/panel.mjs 两分支：`isComposing` ∕ `keyCode 229` 兜底）。
      if (e.isComposing || e.keyCode === 229) return
      if (e.key === "Enter" && input.value.trim()) answer(input.value.trim())
    })
    actions.appendChild(input)
    const submit = document.createElement("button")
    submit.className = "perm-btn approve"
    submit.textContent = t("question.submit")
    submit.addEventListener("click", () => { if (input.value.trim()) answer(input.value.trim()) })
    actions.appendChild(submit)
  }

  // Preset option buttons stack as their own column — .question-options sits
  // between the text and the .question-actions row (which keeps only
  // input + submit + cancel). 修复注: option widths used to wrap unevenly inside
  // .question-actions' flex-wrap — separating the layers makes each option a
  // full-width left-aligned row (CLI picker 形态趋同). Pure free-text questions
  // (no options) create NO container.
  if (Array.isArray(model.options) && model.options.length > 0) {
    const optionsEl = document.createElement("div")
    optionsEl.className = "question-options"
    for (const opt of model.options) {
      const b = document.createElement("button")
      b.className = "perm-btn approve question-option"
      // 防御：schema 声明 options 是 string[]，但 LLM 可能误传 {label,description} 对象。
      // 取 label/text/title 字段兜底，绝不显示 "[object Object]"。
      const label = optionLabel(opt)
      b.textContent = label
      b.addEventListener("click", () => answer(label))
      optionsEl.appendChild(b)
    }
    el.appendChild(optionsEl)
    addFreeInput(t("question.customPlaceholder"))
  } else {
    addFreeInput(t("question.placeholder"))
  }
  el.appendChild(actions)

  const cancel = document.createElement("button")
  cancel.className = "perm-btn deny"
  cancel.textContent = t("question.cancel")
  cancel.addEventListener("click", () => answer(null))
  actions.appendChild(cancel)

  return el
}
