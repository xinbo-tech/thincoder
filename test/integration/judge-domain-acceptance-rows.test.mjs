/**
 * judge-domain-acceptance-rows.test.mjs — 集成用例 CLI 69-1 ∥ CLI 69-2 ∥ CLI 69-3
 * （RTM 分册 `test/rtm/guard.md` 故事「CLI 69 验收行跑判据自己的判法」；判据原文 = 同册 CLI 69 节）。
 * 机制 = `docs/core/design/PROMPT-SYSTEM.md` §10.8「机检入口」与「读法」。
 *
 * 业务入口 = 命令行件的真调用（`node thincoder-core/agent-tools/judge-domain.mjs --doc … --record …`），不直调判定函数：
 * 本用例要的是「判据与验收行配得上对没有」这件业务可观察结果，不是某个函数的返回值。
 * 断言面 = 该件 stdout 的判决行与问题行（设计档写定的对外契约）与退出码。
 *
 * 夹具面：设计档取仓根现文（真件）；验收对照取本档内置的最小档（一行验收行，判据首句与判法名都在 §10.4 里）。
 * 不引用批档：RTM 与仓根集成用例进 git 长期在场，批档是可整份丢弃的过程记录（`docs/core/design/TESTING.md` §11.6）。
 * 69-1：正常半与三个错误半各跑一次真子进程，改写只落在临时副本上；69-2：两个缺参数半（缺 `--record` ∥ 缺 `--doc`）各跑一次；
 * 69-3：验收对照表在、表里没有一条带判法标记的行，跑一次（零验收行 = 边界拒绝，不是判决）。
 * 复跑（cwd = 仓根）：`node --test test/integration/judge-domain-acceptance-rows.test.mjs`
 */
import { after, test } from "node:test"
import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

import { removeTempDirBestEffort } from "../teardown.mjs"

const REPO = dirname(dirname(dirname(fileURLToPath(import.meta.url))))
const CLI = join(REPO, "thincoder-core", "agent-tools", "judge-domain.mjs")
const DESIGN_REL = "docs/core/design/PROMPT-SYSTEM.md"

/** 本条用例搭的临时目录：收尾逐个尽力删，删不掉留一行可见读数。 */
const tempDirs = []
after(() => {
  for (const dir of tempDirs) removeTempDirBestEffort(dir)
})

/** 验收对照的最小档：默认一行验收行（点名 §10.4 的判据首句与它的判法）；`rows` 由调用方换掉数据行。 */
const recordFixture = (rows = ["| A5 | `按 design §10.4「一句只承担一个义务」判法「按句判」跑一遍` | 零超载句 |"]) =>
  [
    "## §2 批次任务与设计（eng-designer）",
    "",
    "### 验收对照",
    "",
    "| # | 验收行 | 期望 |",
    "|---|---|---|",
    ...rows,
    "",
  ].join("\n")

/**
 * 在隔离目录里落两份档并跑一次真子进程（实施轮 A1 的同一行命令）。
 * @param {string} docTxt 设计档全文
 * @param {string} recordTxt 验收对照档全文
 * @returns {{ status: number | null, stdout: string, stderr: string, lines: string[] }}
 */
function judgeRun(docTxt, recordTxt) {
  const dir = mkdtempSync(join(tmpdir(), "judge-domain-integration-"))
  tempDirs.push(dir)
  const docPath = join(dir, "design.md")
  const recordPath = join(dir, "record.md")
  writeFileSync(docPath, docTxt, "utf8")
  writeFileSync(recordPath, recordTxt, "utf8")
  const run = spawnSync(process.execPath, [CLI, "--doc", docPath, "--record", recordPath], { cwd: REPO, encoding: "utf8" })
  const stdout = run.stdout ?? ""
  return { status: run.status, stdout, stderr: run.stderr ?? "", lines: stdout.split("\n").filter((line) => line !== "") }
}

const designText = () => readFileSync(join(REPO, DESIGN_REL), "utf8")

test("CLI 69-1 正常 ∥ 错误 · 验收行跑判据自己的判法：盘上设计档与验收对照档配得上对报 PASS；指不到判据、验尺带判据没有的数各报一行并点名", () => {
  // 正常半：仓根现文的设计档 + 验收对照档，§10.4 每条例据的判域行成形、验收行点得到判据 ⇒ 首行 PASS，其后零问题行。
  const green = judgeRun(designText(), recordFixture())
  assert.equal(green.status, 0, `PASS 的退出码 = 0（stderr=${green.stderr}）`)
  assert.equal(green.lines[0], "JUDGE-DOMAIN: PASS", `首行是判决行：${JSON.stringify(green.lines)}`)
  assert.equal(green.lines.length, 1, `PASS 带零问题行：${JSON.stringify(green.lines)}`)

  // 错误半之一：验收行点名的判据首句在 §10.4 里没有（手改验收对照表）⇒ REFUSED，点名那个首句与那一行。
  const intact = recordFixture()
  const handEdited = intact.replace("§10.4「一句只承担一个义务」", "§10.4「一句只承担一个义务或一个条件」")
  assert.notEqual(handEdited, intact, "红侧改写真的落在文本里（否则测的是正常半，不是错误半）")
  const class2 = judgeRun(designText(), handEdited)
  assert.equal(class2.status, 1, `REFUSED 的退出码 = 1（stderr=${class2.stderr}）`)
  assert.equal(class2.lines[0], "JUDGE-DOMAIN: REFUSED", `首行是判决行：${JSON.stringify(class2.lines)}`)
  assert.ok(
    class2.lines.slice(1).some((line) => line.startsWith("验收行指不到判据 一句只承担一个义务或一个条件")),
    `问题行点名那个首句：${JSON.stringify(class2.lines)}`,
  )
  assert.ok(class2.lines.some((line) => line.includes("验收行 A5")), `问题行点名 A5 那一行：${JSON.stringify(class2.lines)}`)

  // 错误半之二：验收行的判法名自带判据正文没有的数（#2634 A3 那把「> 60 字符」的尺）⇒ 点名那个数与那一行。
  const rulerEdited = intact.replace("判法「按句判」", "判法「非空行，长度 > 60 字符」")
  assert.notEqual(rulerEdited, intact, "红侧改写真的落在文本里")
  const class3 = judgeRun(designText(), rulerEdited)
  assert.equal(class3.status, 1, `REFUSED 的退出码 = 1（stderr=${class3.stderr}）`)
  assert.equal(class3.lines[0], "JUDGE-DOMAIN: REFUSED", `首行是判决行：${JSON.stringify(class3.lines)}`)
  assert.ok(
    class3.lines.some((line) => line.startsWith("验收尺带判据没有的数 60")),
    `问题行带那个数：${JSON.stringify(class3.lines)}`,
  )
  assert.ok(class3.lines.some((line) => line.includes("验收行 A5")), `问题行点名 A5 那一行：${JSON.stringify(class3.lines)}`)

  // 错误半之三：尺换到另一条判据上，数字逐位都见过、整串没见过（「按行判」判据正文里有 45）⇒ 仍点名那个整串。
  const splitRuler = intact.replace("§10.4「一句只承担一个义务」判法「按句判」", "§10.4「同一内容在一份档内只写一次」判法「非空行，长度 > 54 字符」")
  assert.notEqual(splitRuler, intact, "红侧改写真的落在文本里")
  const class3b = judgeRun(designText(), splitRuler)
  assert.equal(class3b.status, 1, `REFUSED 的退出码 = 1（stderr=${class3b.stderr}）`)
  assert.equal(class3b.lines[0], "JUDGE-DOMAIN: REFUSED", `首行是判决行：${JSON.stringify(class3b.lines)}`)
  assert.ok(
    class3b.lines.some((line) => line.startsWith("验收尺带判据没有的数 54")),
    `连写的数按整串比：${JSON.stringify(class3b.lines)}`,
  )
})

/**
 * 按给定参数跑一次真子进程，不落夹具档：缺参数的边界拒绝发生在读任何一份档之前。
 * @param {string[]} args 命令行参数
 * @returns {{ status: number | null, stdout: string, stderr: string, lines: string[] }}
 */
function judgeRunRaw(args) {
  const run = spawnSync(process.execPath, [CLI, ...args], { cwd: REPO, encoding: "utf8" })
  const stdout = run.stdout ?? ""
  return { status: run.status, stdout, stderr: run.stderr ?? "", lines: stdout.split("\n").filter((line) => line !== "") }
}

test("CLI 69-2 边界 · 判据配对机缺参数：缺 --record ∥ 缺 --doc 各自点名该参数、stdout 零判决行、退出 2", () => {
  // 缺 --record（实施轮 A7 那一面）：只给 --doc ⇒ 参数边界拒绝，不是判决。
  const noRecord = judgeRunRaw(["--doc", join(REPO, DESIGN_REL)])
  assert.equal(noRecord.status, 2, `缺 --record 退出 2（stderr=${noRecord.stderr}）`)
  assert.equal(noRecord.stdout, "", "边界拒绝不写判决行")
  assert.match(noRecord.stderr, /--record/, `拒绝句点名 --record：${noRecord.stderr}`)

  // 缺 --doc：只给 --record ⇒ 同一个边界拒绝面，点名另一个参数。
  const noDoc = judgeRunRaw(["--record", join(REPO, DESIGN_REL)])
  assert.equal(noDoc.status, 2, `缺 --doc 退出 2（stderr=${noDoc.stderr}）`)
  assert.equal(noDoc.stdout, "", "边界拒绝不写判决行")
  assert.match(noDoc.stderr, /--doc/, `拒绝句点名 --doc：${noDoc.stderr}`)
})

test("CLI 69-3 边界 · 零条验收行：表在、一条带判法标记的行都没有 ⇒ 退出 2、stdout 零判决行、stderr 点名 --record 与 zero 验收行", () => {
  // 表在、行也在，只是没有一条带 `判法「` 标记 ⇒ 判域为空：PASS 会把「一行都没判」报成「全过」，
  // REFUSED 又指不出一条不成立的行，两个判决词都不成立 ⇒ 边界拒绝（设计档 §10.8「什么都没判到时也是边界拒绝」）。
  const zeroRows = judgeRun(designText(), recordFixture(["| A5 | 读一遍设计档 | 零问题 |"]))
  assert.equal(zeroRows.status, 2, `零验收行是边界拒绝，退出码 2（stderr=${zeroRows.stderr}）`)
  assert.equal(zeroRows.stdout, "", `边界拒绝不写判决行：${JSON.stringify(zeroRows.stdout)}`)
  assert.match(zeroRows.stderr, /--record/, `拒绝句点名 --record：${zeroRows.stderr}`)
  assert.match(zeroRows.stderr, /zero 验收行/, `拒绝句点名「zero 验收行」：${zeroRows.stderr}`)
})
