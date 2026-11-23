/**
 * agent-tools/judge-domain.mjs — 判域机检（命令行面）。
 * 判据句单源 = `docs/core/design/PROMPT-SYSTEM.md` §10.8「机检入口」与「读法」。
 *
 * 用法：`node thincoder-core/agent-tools/judge-domain.mjs --doc <设计档> --record <批档>`
 * 两个参数都必填，缺一个在边界拒绝并点名该参数，没有默认值。
 * 调用面 = 验收对照表里跑本件的那些行（带 `--doc` 与 `--record`）与收口 `doc_check` gate。
 *
 * 首行 `JUDGE-DOMAIN: PASS`（其后零条问题行）或 `JUDGE-DOMAIN: REFUSED`（其后逐条问题行）。
 * `## 验收对照` 节在、但一条含 `判法「` 的验收行都没有时，两行都不写——边界拒绝，点名 `--record` 的路径与「zero 验收行」：零行时 PASS 会把「一行都没判」读成「全过」。
 * 它报三类问题，各一行，点名判据或验收行：
 * 1. `判域行不成形 <判法名>` —— 缺 对象／排除／止于 之一，某字段重复或为空，某字段值含占位词（「视情况」「按需」，或以「等」收尾一份列举），
 *    判域行条数与判法行条数不等，行首判法名对不上判法行。
 * 2. `验收行指不到判据 <首句>` —— 验收行点名的判据首句，在 §10.4 的判据条目里找不到。
 *    验收行整格没点名判据首句时，同一个类报成 `验收行指不到判据（未点名判据首句） —— 验收行 <# 格>`：没有首句可点，仍属这一类，不是第四类。
 * 3. `验收尺带判据没有的数 <数字>` —— 判法名文本里的每个数（连写的数字算一个数），在判据正文（判法在内）里以同一个数出现至少一次。两侧都按整串数读：判据正文里的数也连写读，尺上的 4 不因正文有 45 就算出现过。
 * 三类之外不多报一行：验收行带了一个判据没有的判法名，由收口逐条读（§10.8「两处不一致即缺陷」），不是机检的第四类。
 *
 * 读法（照 §10.8「读法」原文解析，不另立一套）：
 * - 判据 = §10.4 里以 `- ` 起头、条目正文含 `**判域**：` 行的条目；条目正文 = 该行之后以空白起首的续行。
 * - 判据首句 = 该条目第一个 `：` 之前的文字。
 * - 判法行 = 条目正文里以 `判法「<判法名>」：` 起头的行（去首尾空白后）。
 * - 判域行 = 条目正文里以 `**判域**：<判法名> —— ` 起头的行，字段形 `对象 = …；排除 = …；止于 = …。`
 * - 判据正文 = 判据句加条目正文；判法行与判域行都在里面（设计原话：该判据自己的正文，判法在内）。
 * - 验收行 = 批档「验收对照」表里含 `判法「` 的行；数字比对面只取它那一格里 `判法「…」` 的判法名文本。
 * - 判据首句是配对键：§10.4 两条判据同首句时无法配对，边界拒绝并点名该首句。
 *
 * 比对面：数字只取验收行内 `判法「…」` 的判法名文本；`#` 列标签、期望列与引用坐标 `design §10.4` 的段号都不参与。
 * 边界：本件只判形、配对与数字来源，不判判据在语义上是否完备。
 * 退出码：0 = PASS，1 = REFUSED，2 = 边界拒绝（缺参数、档读不到、两份档缺本条读法要的章节、零条验收行、§10.4 两条判据同首句）。
 */
import { readFileSync } from "node:fs"

/** 判域行三字段的闭集与顺序。 */
const FIELD_LABELS = Object.freeze(["对象", "排除", "止于"])

/** 占位词：字段值是正文，不写「视情况」「按需」「等」。前两个按出现在值里算。 */
const PLACEHOLDER_MARKERS = Object.freeze(["视情况", "按需"])

/** 「等」只在它收尾一份列举时算占位词：整值就是它，或以它收尾而前一字不是构成「相等」「同等」的相／同。 */
const PLACEHOLDER_ETC_RE = /(?:^|[^相同])等\s*$/

/** 判法行：去首尾空白后以 `判法「<判法名>」：` 起头。 */
const JUDGE_LAW_RE = /^判法「([^」]+)」：/

/** 判域行：去首尾空白后以 `**判域**：<判法名> —— ` 起头，余下是字段正文。 */
const JUDGE_DOMAIN_RE = /^\*\*判域\*\*：([^—\s]+)\s*——\s*(.+)$/

const USAGE = "node thincoder-core/agent-tools/judge-domain.mjs --doc <设计档> --record <批档>"

/**
 * 边界拒绝：点名该输入与用法，退出码 2，零判决行。
 * @param {string} message 拒绝原因（须点出缺哪个参数或哪份档）。
 * @returns {never}
 */
function boundary(message) {
  process.stderr.write(`judge-domain: ${message}\n用法：${USAGE}\n`)
  process.exit(2)
}

/**
 * 取 `--doc` 与 `--record` 两个路径。两形都收：`--doc <path>` 与 `--doc=<path>`。
 * 缺一个即边界拒绝并点名该参数；没有默认值。
 * @param {string[]} argv `process.argv.slice(2)`
 * @returns {{ doc: string, record: string }}
 */
function parseArgs(argv) {
  const picked = { doc: null, record: null }
  for (let i = 0; i < argv.length; i += 1) {
    const raw = argv[i]
    if (!raw.startsWith("--")) boundary(`unexpected argument "${raw}" — only --doc and --record are taken`)
    const eq = raw.indexOf("=")
    const flag = eq > 0 ? raw.slice(0, eq) : raw
    const key = flag === "--doc" ? "doc" : flag === "--record" ? "record" : null
    if (key === null) boundary(`unknown argument "${flag}" — only --doc and --record are taken`)
    if (picked[key] !== null) boundary(`duplicate ${flag} — pass each of --doc and --record exactly once`)
    let value = eq > 0 ? raw.slice(eq + 1) : null
    if (value === null) {
      const next = argv[i + 1]
      if (next === undefined || next.startsWith("--")) {
        boundary(`missing value for ${flag} — both --doc and --record are required and carry no default`)
      }
      value = next
      i += 1
    }
    if (value.trim() === "") boundary(`empty value for ${flag} — pass the path to the document it names`)
    picked[key] = value
  }
  if (picked.doc === null) boundary("missing --doc <设计档> — the design document carrying §10.4 and §10.8 is required; there is no default")
  if (picked.record === null) boundary("missing --record <批档> — the batch record carrying the 验收对照 table is required; there is no default")
  return picked
}

/**
 * 读一份 UTF-8 档；读不到就在边界拒绝并点名该参数与路径。
 * @param {string} flag 参数名（`--doc` ∥ `--record`）
 * @param {string} path 盘上路径
 * @returns {string}
 */
function readUtf8(flag, path) {
  try {
    return readFileSync(path, "utf8")
  } catch (e) {
    boundary(`${flag} ${path} is unreadable (${e?.code ?? e?.message ?? "unknown"}) — pass an absolute path or a path relative to the current directory`)
  }
}

/**
 * 取一份档里以某行起头的一节正文：从该行之后到下一个同级或更高级标题之前。
 * @param {string} text 档全文
 * @param {RegExp} headingRe 起头标题的匹配式（如 `/^### 10\.4\s/`）
 * @returns {{ heading: string, lines: { text: string }[] } | null}
 */
function sectionOf(text, headingRe) {
  const lines = String(text).split(/\r?\n/)
  const start = lines.findIndex((line) => headingRe.test(line))
  if (start < 0) return null
  const level = (lines[start].match(/^#+/) ?? [""])[0].length
  const body = []
  for (let i = start + 1; i < lines.length; i += 1) {
    const nested = lines[i].match(/^(#+)\s/)
    if (nested && nested[1].length <= level) break
    body.push({ text: lines[i] })
  }
  return { heading: lines[start], lines: body }
}

/**
 * 把一节正文读成 §10.4 的条目。条目 = 以 `- ` 起头的行 + 其后以空白起首的续行。
 * 续行之间可以隔空行；未缩进的非空行结束该条目。围栏块整块不入条目正文（示例不是判据句子）。
 * @param {{ text: string }[]} lines 一节的正文行
 * @returns {{ firstLine: string, body: string[] }[]}
 */
function entriesOf(lines) {
  const entries = []
  let current = null
  let fenced = false
  const close = () => {
    if (current) entries.push(current)
    current = null
  }
  for (const { text } of lines) {
    if (/^\s*```/.test(text)) {
      fenced = !fenced
      continue
    }
    if (fenced) continue
    if (/^-\s+/.test(text)) {
      close()
      current = { firstLine: text.replace(/^-\s+/, "").trim(), body: [] }
      continue
    }
    if (current === null) continue
    if (text.trim() === "") continue
    if (/^[ \t]+\S/.test(text)) current.body.push(text.trim())
    else close()
  }
  close()
  return entries
}

/**
 * 判据首句：该条目第一个 `：` 之前的文字；整条没有 `：` 时取该行全文。
 * @param {string} firstLine 条目的 `- ` 行正文
 * @returns {string}
 */
function firstSentenceOf(firstLine) {
  const cut = firstLine.indexOf("：")
  return (cut < 0 ? firstLine : firstLine.slice(0, cut)).trim()
}

/**
 * 读一条判域行的三字段。
 * @param {string} rest `**判域**：<判法名> —— ` 之后的字段正文
 * @returns {{ ok: true, fields: Map<string, string> } | { ok: false, reason: string }}
 */
function domainFields(rest) {
  const body = rest.trim().replace(/[。.]$/, "")
  const fields = new Map()
  for (const segment of body.split("；").map((s) => s.trim()).filter(Boolean)) {
    const hit = segment.match(/^(对象|排除|止于)\s*=\s*([\s\S]*)$/)
    if (!hit) return { ok: false, reason: `unlabeled segment "${segment}"` }
    const label = hit[1]
    const value = hit[2].trim()
    if (fields.has(label)) return { ok: false, reason: `duplicate field ${label}` }
    if (value === "") return { ok: false, reason: `empty field ${label}` }
    if (PLACEHOLDER_MARKERS.some((marker) => value.includes(marker)) || PLACEHOLDER_ETC_RE.test(value)) {
      return { ok: false, reason: `placeholder value in ${label}` }
    }
    fields.set(label, value)
  }
  for (const label of FIELD_LABELS) {
    if (!fields.has(label)) return { ok: false, reason: `missing field ${label}` }
  }
  return { ok: true, fields }
}

/**
 * 读 §10.4 的判据条目：每条带首句、判法行、判域行与判据正文（判法在内）。
 * @param {string} docText 设计档全文
 * @returns {{ firstSentence: string, laws: { name: string }[], domains: { name: string, rest: string }[], text: string }[] | null}
 */
function criteriaOf(docText) {
  const section = sectionOf(docText, /^#{2,4}\s*10\.4\s/)
  if (section === null) return null
  return entriesOf(section.lines).map((entry) => {
    const laws = []
    const domains = []
    for (const line of entry.body) {
      const law = line.match(JUDGE_LAW_RE)
      if (law) {
        laws.push({ name: law[1] })
        continue
      }
      const domain = line.match(JUDGE_DOMAIN_RE)
      if (domain) domains.push({ name: domain[1], rest: domain[2] })
    }
    // 判据正文 = 判据句 + 条目正文：判法行与判域行都在里面（§10.8「该判据自己的正文（判法在内）」）。
    return { firstSentence: firstSentenceOf(entry.firstLine), laws, domains, text: [entry.firstLine, ...entry.body].join("\n") }
  })
}

/**
 * 读批档「验收对照」表里含 `判法「` 的数据行。判法名文本 = 验收行那一格里每个「…」，去掉点名前的那一个判据首句（`§10.4「…」`）；`#` 列标签与期望列不参与。
 * @param {string} recordText 批档全文
 * @returns {{ label: string, firstSentence: string | null, lawNames: string[] }[] | null}
 */
function acceptanceRowsOf(recordText) {
  const section = sectionOf(recordText, /^#{2,4}\s*验收对照\s*$/)
  if (section === null) return null
  const rows = []
  for (const line of section.lines) {
    const text = line.text
    if (!text.startsWith("|")) continue
    if (/^\|[\s|:-]+\|?\s*$/.test(text)) continue
    if (!text.includes("判法「")) continue
    const cells = text.split("|").map((cell) => cell.trim())
    const label = (cells[1] ?? "").replace(/`/g, "")
    // 数字比对面 = 验收行那一格；`#` 列标签与期望列里的引文不进比对面。
    const row = cells.find((each) => each.includes("判法「")) ?? ""
    const first = row.match(/§10\.4「([^」]*)」/)
    // 判法名文本 = 该格里每个「…」，去掉点名前那个判据首句：A6 形「判法「按行判」与「按义务判」」两个判法名都收。
    const rest = first ? row.replace(first[0], "") : row
    const lawNames = [...rest.matchAll(/「([^」]+)」/g)].map((m) => m[1])
    rows.push({ label, firstSentence: first ? first[1] : null, lawNames })
  }
  return rows
}

/**
 * 判据侧：判域行与判法行配不上对即报。条数不等、行首判法名不认判法行、三字段不成形都算。§10.8「判域行不成形」。
 * @param {{ laws: { name: string }[], domains: { name: string, rest: string }[] }[]} criteria §10.4 的判据条目
 * @param {(line: string) => void} report 收一条问题行（同一问题行只收一次）
 */
function reportDomainPairing(criteria, report) {
  for (const entry of criteria) {
    if (entry.laws.length === 0 && entry.domains.length === 0) continue
    const lawNames = entry.laws.map((law) => law.name)
    for (const name of new Set(lawNames)) {
      const lawCount = lawNames.filter((each) => each === name).length
      const domainCount = entry.domains.filter((each) => each.name === name).length
      if (lawCount !== domainCount) report(`判域行不成形 ${name}`)
    }
    for (const domain of entry.domains) {
      if (!lawNames.includes(domain.name)) {
        report(`判域行不成形 ${domain.name}`)
        continue
      }
      if (!domainFields(domain.rest).ok) report(`判域行不成形 ${domain.name}`)
    }
  }
}

/**
 * 验收侧：点不到判据首句、带判据正文没有的数，各报一行。§10.8 机检入口三类，第四类不报。
 * @param {{ label: string, firstSentence: string | null, lawNames: string[] }[]} rows 批档验收行
 * @param {Map<string, { text: string }>} byFirstSentence 判据首句 → 判据
 * @param {(line: string) => void} report 收一条问题行
 */
function reportAcceptanceRows(rows, byFirstSentence, report) {
  for (const row of rows) {
    if (row.firstSentence === null) {
      report(`验收行指不到判据（未点名判据首句） —— 验收行 ${row.label}`)
      continue
    }
    const criterion = byFirstSentence.get(row.firstSentence)
    if (criterion === undefined) {
      report(`验收行指不到判据 ${row.firstSentence} —— 验收行 ${row.label}`)
      continue
    }
    // 两侧都按一个数比：判据正文也取连写的数字串，尺上的 4 不会因正文里有 45 就算「出现过」。
    const criterionNumbers = new Set(criterion.text.match(/\d+/g) ?? [])
    for (const name of row.lawNames) {
      for (const run of name.match(/\d+/g) ?? []) {
        if (!criterionNumbers.has(run)) report(`验收尺带判据没有的数 ${run} —— 验收行 ${row.label}`)
      }
    }
  }
}

/**
 * 判定入口：两份档缺本条读法要的章节、以及一条验收行都没有，都在边界拒绝；其余交给判据侧与验收侧分别收行。
 * @param {{ docText: string, recordText: string, recordPath: string }} input 两份档的全文与批档路径（拒绝句要点名它）
 * @returns {string[]} 问题行（零条 ⇒ PASS）
 */
function judgeDomains({ docText, recordText, recordPath }) {
  const criteria = criteriaOf(docText)
  if (criteria === null) boundary("--doc carries no `### 10.4` section — §10.4 is the only place 判据 and their 判法 live")
  const rows = acceptanceRowsOf(recordText)
  if (rows === null) boundary("--record carries no `### 验收对照` section — that table is the only place 验收行 live")
  // 零条验收行 = 这一趟什么都判不到：写 PASS 会把「一行都没判」报成「全过」，写 REFUSED 又指不出一条不成立的行。
  // 两个判决词都不成立时走边界拒绝（与缺参数、缺章节同一出口），点名这一份档。
  if (rows.length === 0) {
    boundary(`--record ${recordPath} carries zero 验收行 — the \`## 验收对照\` table has 0 rows carrying 判法「, so nothing is judged and no verdict line is written`)
  }

  const problems = []
  const seen = new Set()
  const report = (line) => {
    if (seen.has(line)) return
    seen.add(line)
    problems.push(line)
  }

  // 首句查表按 §10.4 读法：判据 = 条目正文含判域行的条目。首句是配对键，两条判据同句即无法配对，边界拒绝并点名。
  const byFirstSentence = new Map()
  for (const entry of criteria) {
    if (entry.domains.length === 0) continue
    if (byFirstSentence.has(entry.firstSentence)) {
      boundary(`--doc has two §10.4 criteria with the same 首句「${entry.firstSentence}」 — the first sentence is the pairing key and has to be unique`)
    }
    byFirstSentence.set(entry.firstSentence, entry)
  }

  reportDomainPairing(criteria, report)
  reportAcceptanceRows(rows, byFirstSentence, report)
  return problems
}

const args = parseArgs(process.argv.slice(2))
const docText = readUtf8("--doc", args.doc)
const recordText = readUtf8("--record", args.record)

const found = judgeDomains({ docText, recordText, recordPath: args.record })
const verdict = found.length === 0 ? "JUDGE-DOMAIN: PASS" : "JUDGE-DOMAIN: REFUSED"
process.stdout.write([verdict, ...found].join("\n") + "\n")
process.exitCode = found.length === 0 ? 0 : 1
