/**
 * Batch unit test — 2026-11-20-subagent-discipline-slot (deleted at closeout).
 * Judges §2 §6 (AC-1 … AC-7) plus the advisor reader-face criterion on the rendered prompt of the faces the batch names:
 * explore / plan / tester / coder (engineering) and normal (normal). The rendered prompt is the
 * delivered surface; a source file is read only where an acceptance criterion names a
 * description face or an owning sentence (AC-4's review owner, AC-5's two description
 * faces, AC-6's single-occurrence count inside one file).
 */
import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

import { assemblePrompt } from "../../thincoder-core/prompt-overlays.mjs"

const HERE = dirname(fileURLToPath(import.meta.url))
const CORE = join(HERE, "..", "..", "thincoder-core")
const promptFile = (rel) => readFileSync(join(CORE, "prompts", rel), "utf8")

const CODING = promptFile("knowledge/normal-coding-workflow.md")
const DELIVERY = promptFile("knowledge/normal-delivery-collaboration.md")
const MANAGEMENT = promptFile("knowledge/normal-work-management.md")
const DISCIPLINE = promptFile("discipline-normal.md")
const TOOL_DOC_VERIFY = readFileSync(join(CORE, "tool-docs", "verify.md"), "utf8")
const TOOL_TOPIC_VERIFY = promptFile("knowledge/tool-verify.md")

const FACES = new Map([
  ["explore/engineering", assemblePrompt("explore", "engineering").prompt],
  ["tester/engineering", assemblePrompt("tester", "engineering").prompt],
  ["coder/engineering", assemblePrompt("coder", "engineering").prompt],
  ["plan/engineering", assemblePrompt("plan", "engineering").prompt],
  ["normal/normal", assemblePrompt("normal", "normal").prompt],
])

const countOf = (text, needle) => text.split(needle).length - 1
// One call may be written with the tool name in backticks and the other bare; the
// criterion counts the action, so the two spellings are one ruler.
const countLoose = (text, needle) => {
  const hay = text.replace(/`/g, "").toLowerCase()
  return hay.split(needle.replace(/`/g, "").toLowerCase()).length - 1
}
const sectionOf = (text, heading, nextHeading) => {
  const start = text.indexOf(heading)
  assert.notEqual(start, -1, `heading not rendered: ${heading}`)
  const end = nextHeading ? text.indexOf(nextHeading, start + heading.length) : -1
  return text.slice(start, end === -1 ? text.length : end)
}

// ── AC-1 / AC-2 / AC-3 → E1 ────────────────────────────────────────────────

test("AC-1: engineering explore/tester carry no unconditional `task` instruction", () => {
  for (const face of ["explore/engineering", "plan/engineering", "tester/engineering"]) {
    const prompt = FACES.get(face)
    assert.ok(!prompt.includes("Use `task` to track work"), `${face}: old task sentence still rendered`)
    assert.ok(!prompt.includes("Track the debug steps in `task`"), `${face}: old debug sentence still rendered`)
    for (const line of prompt.split("\n").filter((row) => row.includes("`task`"))) {
      assert.ok(
        line.includes("when your tool table carries it"),
        `${face}: \`task\` named without a reader-checkable precondition: ${line}`,
      )
    }
  }
})

test("AC-2: the tracking duty survives for readers whose table carries `task`", () => {
  assert.ok(
    FACES.get("normal/normal").includes("- Track work in the `task` list when your tool table carries it."),
    "the preconditioned tracking sentence is missing from normal/normal",
  )
  assert.ok(CODING.includes("when your tool table carries it"), "source: precondition missing")
})

test("AC-3: the four debug steps survive name removal", () => {
  assert.ok(
    FACES.get("normal/normal").includes("reproduce → locate root cause → fix → verify"),
    "the four-step chain is missing from normal/normal",
  )
  assert.ok(
    FACES.get("explore/engineering").includes("reproduce → locate root cause → fix → verify"),
    "the four-step chain is missing from explore/engineering",
  )
})

// ── AC-4 → E2 ──────────────────────────────────────────────────────────────

test("AC-4: the review line names no tool, and the review owner is stated where it belongs", () => {
  for (const [face, prompt] of FACES) {
    assert.ok(!prompt.includes('(`advisor` `type:"design"`)'), `${face}: tool parenthetical still rendered`)
  }
  assert.ok(
    MANAGEMENT.includes("**Independent review**: `advisor`"),
    "normal-work-management.md no longer states who launches the closeout review",
  )
})

// ── AC-5 → E3 ──────────────────────────────────────────────────────────────

test("AC-5: the verification imperative is either name-free or reader-gated", () => {
  for (const [face, prompt] of FACES) {
    assert.ok(!prompt.includes("run `verify`"), `${face}: bare run \`verify\` still rendered`)
    assert.ok(!prompt.includes("Run verify after your last edit"), `${face}: bare timing imperative still rendered`)
    assert.ok(!prompt.includes("If you write code"), `${face}: the retired task condition is still rendered`)
    assert.ok(!prompt.includes("In the top-level session"), `${face}: the retired session-level reader face is still rendered`)
  }
  assert.ok(
    DISCIPLINE.includes(
      "- In sessions whose tool table carries `verify`, before declaring completion: run the project's own verification per its AGENTS.md method and declare the outcome to `verify` via verification.status",
    ),
    "Testing & delivery first item lost its reader precondition",
  )
  assert.ok(
    DISCIPLINE.includes(
      "Then, in sessions whose tool table carries `verify`, run the project's verification per its AGENTS.md method and call verify declaring the outcome via verification.status",
    ),
    "How-you-finish sentence lost its reader precondition",
  )
  assert.ok(
    DISCIPLINE.includes("Run the project's verification gate after your last edit, not before."),
    "the timing imperative was not rewritten name-free",
  )
  assert.ok(
    FACES.get("explore/engineering").includes(
      "In sessions whose tool table carries `verify`, before declaring completion: run the project's own verification",
    ),
    "explore/engineering does not receive the reader-gated Testing & delivery sentence",
  )
  assert.ok(
    FACES.get("explore/engineering").includes("Then, in sessions whose tool table carries `verify`, run the project's verification"),
    "explore/engineering does not receive the reader-gated How-you-finish sentence",
  )
  assert.ok(
    TOOL_DOC_VERIFY.includes("Generic pre-completion verification gate — language, framework and project agnostic."),
    "tool-docs/verify.md lost its purpose line",
  )
  assert.ok(
    TOOL_TOPIC_VERIFY.includes("Call this BEFORE declaring a coding task complete"),
    "knowledge/tool-verify.md lost its call-time guidance",
  )
})

// ── AC-6 → E4 ──────────────────────────────────────────────────────────────

const DELEGATION_HEAD = "### Delegation — top-level session only"
const CONSULTATION_HEAD = "### Consultation (会诊) — top-level session only"
const ESCALATION_HEAD = "### Escalation (飞刀) — top-level session only"
const ESCALATE_EARLY_DELEGATION =
  "- **Escalate EARLY**, on up-front ability judgment — if the task is beyond your comfortable ability, hand it to a stronger model (`subagent` `action:'escalate'`) before burning attempts, not after."
const ESCALATE_EARLY_ESCALATION =
  "- Escalate EARLY, on up-front judgment — not after burning failed attempts."

test("AC-6: three section heads carry the reader face; the tool-table claims are gone", () => {
  for (const head of [DELEGATION_HEAD, CONSULTATION_HEAD, ESCALATION_HEAD]) {
    assert.ok(DELIVERY.includes(head), `missing reader-face heading: ${head}`)
    for (const [face, prompt] of FACES) {
      assert.ok(prompt.includes(head), `${face}: reader-face heading never reaches the rendered prompt: ${head}`)
    }
  }
  for (const [face, prompt] of FACES) {
    for (const claim of [
      "it is in YOUR tool table",
      "the tool is already in your tool table",
      "The tool is already in the tool table",
    ]) {
      assert.ok(!prompt.includes(claim), `${face}: tool-table claim still rendered: ${claim}`)
    }
  }
})

const SUBAGENT_CHANNEL =
  "**A subagent neither escalates nor consults: its upstream path is `notify_parent`, and it decides nothing about delegation, escalation or consultation.**"
const ENTRY_POINT_RULE = "A script that imports the module writes a second entry point into the repo."

test("AC-6: the subagent channel is stated once, inside the Delegation section", () => {
  assert.equal(
    countOf(DELIVERY, "A subagent neither escalates nor consults"),
    1,
    "the subagent sentence is not stated exactly once",
  )
  assert.equal(countOf(DELIVERY, "A subagent has neither"), 0, "the retired subagent sentence is still on disk")
  assert.ok(DELIVERY.includes(SUBAGENT_CHANNEL), "the subagent sentence drifted from the approved wording")
  assert.equal(countOf(DELIVERY, "notify_parent"), 1, "normal-delivery-collaboration.md names notify_parent more than once")
  const delegation = sectionOf(DELIVERY, DELEGATION_HEAD, CONSULTATION_HEAD)
  assert.ok(delegation.includes("A subagent neither escalates nor consults"), "the subagent sentence is not under the Delegation section")
  assert.ok(delegation.includes("notify_parent"), "the subagent channel is not under the Delegation section")
  // The read-only audit channel belongs to the tool description of eng-coder / eng-designer,
  // not to this file: none of this file's readers holds it.
  assert.equal(countOf(DELIVERY, "read-only audit spawn"), 0, "the audit channel half is back in normal-delivery-collaboration.md")
  for (const [face, prompt] of FACES) {
    assert.equal(countOf(prompt, "read-only audit spawn"), 0, `${face}: the audit channel half reaches a reader that does not hold it`)
  }
})

test("AC-6: the entry-point rule is stated once, and Consultation points at it instead of copying it", () => {
  for (const [face, prompt] of FACES) {
    assert.equal(countOf(prompt, ENTRY_POINT_RULE), 1, `${face}: the entry-point rule is not stated exactly once`)
  }
  assert.equal(countOf(DELIVERY, ENTRY_POINT_RULE), 1, "the entry-point rule is duplicated in normal-delivery-collaboration.md")
  const consultation = sectionOf(DELIVERY, CONSULTATION_HEAD, ESCALATION_HEAD)
  assert.ok(
    consultation.includes("the entry-point rule under `### Escalation` covers this tool unchanged"),
    "Consultation does not point at the Escalation entry-point rule",
  )
  assert.ok(!consultation.includes(ENTRY_POINT_RULE), "Consultation still carries its own copy of the entry-point rule")
  assert.equal(
    countLoose(consultation, "consult_start directly"),
    1,
    "Consultation states the direct consult_start call more than once",
  )
  assert.ok(sectionOf(DELIVERY, ESCALATION_HEAD).includes(ENTRY_POINT_RULE), "Escalation lost the entry-point rule")
})

test("AC-6: both Escalate EARLY lines are verbatim and sit inside a reader-faced section", () => {
  const delegation = sectionOf(DELIVERY, DELEGATION_HEAD, CONSULTATION_HEAD)
  const escalation = sectionOf(DELIVERY, ESCALATION_HEAD)
  assert.ok(delegation.includes(ESCALATE_EARLY_DELEGATION), "Delegation's Escalate EARLY line drifted")
  assert.ok(escalation.includes(ESCALATE_EARLY_ESCALATION), "Escalation's Escalate EARLY line drifted")
  assert.equal(countOf(DELIVERY, "Escalate EARLY"), 2, "Escalate EARLY is no longer stated exactly twice")
})

// ── advisor reader face (ruling A, 2026-11-20 05:0x; §2 entry to be numbered by the designer) ──

const ADVISOR_GATED = [
  "- **Advisor**: in sessions whose tool table carries `advisor`, call after changing code.",
  "- **In sessions whose tool table carries `advisor`, after each advisor review, reply with a response table**",
]
const ADVISOR_UNCONDITIONAL = [
  "- **Advisor**: call after changing code.",
  "- **After each advisor review, reply with a response table**",
]

test("advisor guidance: both sentences carry a tool-table reader face", () => {
  for (const line of ADVISOR_GATED) {
    assert.ok(DELIVERY.includes(line), `reader face missing on disk: ${line}`)
    for (const [face, prompt] of FACES) {
      assert.ok(prompt.includes(line), `${face}: reader-faced advisor guidance never reaches the prompt: ${line}`)
    }
  }
  for (const line of ADVISOR_UNCONDITIONAL) {
    assert.equal(countOf(DELIVERY, line), 0, `the retired unconditional form is still on disk: ${line}`)
    for (const [face, prompt] of FACES) {
      assert.equal(countOf(prompt, line), 0, `${face}: the retired unconditional form still renders: ${line}`)
    }
  }
})

// ── AC-7 → E5 ───────────────────────────────────────────────────────────────

const CLOSEOUT_STEPS = [
  "1. **Documentation normalization** (yours — the same standard as the engineering-mode designer): formalize each landed change into `§2` (kind ∥ origin ∥ landing coordinates ∥ doc-reconciliation destination); reconcile docs and implementation to agreement.",
  '2. **Independent review**: `advisor` (`type:"design"`, with the landing-document set + this record\'s `batchDoc`) — the reconciliation = landed code ∥ records ∥ docs;',
  "3. **Fixes (if any)**: dispose of each finding — you fix it ∥ bounce it back.",
  "4. **Approval**: the user's confirmation record lands in `§4`.",
  "5. **Closeout settlement**: `§6` records the closeout (plus the necessary tests and the closeout test line); the ledger row steps twice to 已核销; `batch`'s close freezes the record.",
]

test("AC-7: the closeout section opens with its reader face and keeps its five steps verbatim", () => {
  const source = sectionOf(MANAGEMENT, "### Closeout discipline")
  const afterHeading = source.slice("### Closeout discipline".length).trimStart()
  assert.ok(afterHeading.startsWith("**Whose chain this is**"), "the reader-face line does not open the section")
  assert.ok(afterHeading.split("\n\n")[0].includes("notify_parent"), "the reader-face line names no subagent channel")

  for (const [face, prompt] of FACES) {
    const rendered = sectionOf(prompt, "### Closeout discipline")
    assert.ok(rendered.includes("**Whose chain this is**"), `${face}: reader-face line missing from the rendered prompt`)
    assert.ok(rendered.includes("notify_parent"), `${face}: subagent channel missing from the rendered closeout section`)
    for (const step of CLOSEOUT_STEPS) {
      assert.ok(rendered.includes(step), `${face}: closeout step drifted: ${step.slice(0, 40)}…`)
    }
  }
})