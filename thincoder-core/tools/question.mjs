import { DESC } from "./shared.mjs";

export const MAX_QUESTION_CHARS = 100;
export const MAX_OPTIONS_PER_QUESTION = 4;
export const MAX_QUESTIONS_PER_BATCH = 4;

function optionText(opt) {
  if (typeof opt === "string") return opt.trim();
  if (opt && typeof opt === "object") {
    const raw = opt.label ?? opt.text ?? opt.title ?? "";
    return typeof raw === "string" ? raw.trim() : String(raw).trim();
  }
  return opt == null ? "" : String(opt).trim();
}

/** 格式化多题表单作答结果为模型与人类均易读的 Q&A 文本。 */
export function formatMultiQuestionAnswers(items, answers) {
  return items.map((it, i) => {
    const raw = answers?.[i];
    const ans = typeof raw === "string" && raw.trim() ? raw.trim() : "(skipped)";
    return `${i + 1}. ${it.question}\n   → ${ans}`;
  }).join("\n");
}

export const questionTool = {
  name: "question",
  description: DESC("question"),
  parameters: {
    type: "object",
    properties: {
      question: {
        type: "string",
        description: "Single short question to ask the user (<=100 chars). Omit when using `questions`.",
      },
      options: {
        type: "array",
        items: { type: "string" },
        description: "Single-choice options for `question` (optional, max 4 plain strings; user can always type a custom answer)",
      },
      questions: {
        type: "array",
        description: "Optional batch of 1-4 independent short questions rendered together in one form card. Each item supports optional preset options and always allows a custom free-text answer.",
        items: {
          type: "object",
          properties: {
            question: { type: "string", description: "Short question text (<=100 chars)" },
            options: {
              type: "array",
              items: { type: "string" },
              description: "Optional preset single-choice options (max 4 plain strings; user can always type a custom answer)",
            },
          },
          required: ["question"],
        },
      },
    },
  },
  readonly: true,
  async execute(args = {}, ctx = {}) {
    if (!ctx.onQuestion) throw new Error("question tool not supported in this context (no UI to ask)");
    if (Array.isArray(args.questions)) {
      if (args.questions.length === 0) {
        return "(error: questions array must not be empty)";
      }
      if (args.questions.length > MAX_QUESTIONS_PER_BATCH) {
        return `(error: too many questions (>${MAX_QUESTIONS_PER_BATCH}) — ask at most ${MAX_QUESTIONS_PER_BATCH} short questions in one card)`;
      }
      const items = [];
      for (let i = 0; i < args.questions.length; i++) {
        const entry = args.questions[i];
        const qText = typeof entry?.question === "string" ? entry.question.trim() : "";
        if (!qText) {
          return `(error: question #${i + 1} is missing a non-empty question string)`;
        }
        if (qText.length > MAX_QUESTION_CHARS) {
          return `(error: question #${i + 1} too long (>${MAX_QUESTION_CHARS} chars) — keep each question short; background belongs in your normal reply text)`;
        }
        if (Array.isArray(entry.options) && entry.options.length > MAX_OPTIONS_PER_QUESTION) {
          return `(error: question #${i + 1} has too many options (>${MAX_OPTIONS_PER_QUESTION}) — offer at most ${MAX_OPTIONS_PER_QUESTION} plain-string options)`;
        }
        const opts = Array.isArray(entry.options) ? entry.options.map(optionText).filter(Boolean) : [];
        items.push({ question: qText, options: opts });
      }
      if (items.length === 1) {
        return ctx.onQuestion(items[0].question, items[0].options);
      }
      const summary = items.map((it, i) => `${i + 1}. ${it.question}`).join("\n");
      return ctx.onQuestion(summary, [], { questions: items });
    }

    const qText = typeof args.question === "string" ? args.question : "";
    if (!qText.trim()) {
      return "(error: provide either a non-empty question string or a questions array)";
    }
    // §22 D-Q3 机械限制（2026-09-06 用户裁定：100 字符 / 4 条——超限拒绝回模型，不弹卡、不调 onQuestion）
    if (qText.length > MAX_QUESTION_CHARS) {
      return "(error: question too long (>100 chars) — ask ONE short question; background belongs in your normal reply text)";
    }
    if (Array.isArray(args.options) && args.options.length > MAX_OPTIONS_PER_QUESTION) {
      return "(error: too many options (>4) — offer at most 4 plain-string options)";
    }
    return ctx.onQuestion(qText, Array.isArray(args.options) ? args.options : []);
  },
};
