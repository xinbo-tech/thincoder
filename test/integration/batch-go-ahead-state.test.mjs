/*
 * batch-go-ahead-state.test.mjs — 集成用例 CLI 63（RTM 故事「新批从『未授权』起读，收口收掉授权的那一笔
 * 回执给出结束语」；册 = batch-ledger、端 = CLI。`test/RTM.md` 行 CLI 63 ∥ `test/rtm/batch-ledger.md`）。
 *
 * 业务入口 = 真 `batch` 工具（`agent-tools/batch.mjs`）的 create ∥ append ∥ close 三条轨——判据不直调
 * 内部函数：本档要的是**批档盘上那一行**与**回执里那一句话**，两者都要从一个业务动作之后读得出来。
 * 机制 + 判据单源 = `docs/core/design/BATCH-RECORD.md` §4.24「§1 的授权行」；语义与失效三条件 =
 * `docs/core/design/ENGINEERING-MODE-V2.md` §2.3 `E8`「整批放行在提示词里的单源落面」。
 *
 * 三笔读面（本用例的主线）：
 *  ① 建批 ⇒ 盘上 `未授权 · 本批尚无批级授权`，回执 `授权行：未授权（本批尚无批级授权）`；
 *  ② §1 追加一条 `已授权` ⇒ 回执 `授权行：已授权（范围 = …）`；再追加一条 `未授权 · 结束原因 = 用户叫停`
 *     ⇒ 回执带 `自动推进授权结束 · 结束原因 = 用户叫停`，且**不夹带**「任务已完成」（那两种终止下任务没做完）；
 *  ③ 收口 ⇒ 工具自己落一条 `未授权 · 结束原因 = 该批收口`，回执带用户原话整句「授权任务已全部完成，
 *     自动推进授权结束」；同一份已落盘的 `未授权` 文本再喂一次结束语判据 ⇒ 空串（只出声一次）。
 *
 * 夹具 = 系统临时域（项目根 + 六段批档 + 独立 sessions ∥ 台账库目录——零落真实用户目录）。
 * 复跑（cwd = 仓根）：`node --test test/integration/batch-go-ahead-state.test.mjs`
 */
import { after, test } from "node:test"
import assert from "node:assert/strict"
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
// 收尾尽力面单源（`docs/core/design/TESTING.md` §4.6）：清理失败不判红整档，但要可见。
import { removeTempDirBestEffort } from "../teardown.mjs"

import { batchTool } from "../../thincoder-core/agent-tools/batch.mjs"
import { goAheadEndLine, readGoAheadState } from "../../thincoder-core/agent-tools/batch-skeleton.mjs"
// 台账 ∥ 槽目录可换根（测试隔离面）：静态链入 `node:sqlite`，消费侧一律动态取。
const { _resetLedgerDirForTest, _setLedgerDirForTest } = await import("../../thincoder-core/ledger.mjs")
const { _resetSessionsDirForTest, _setSessionsDirForTest } = await import("../../thincoder-core/session-slots.mjs")

/** 下辖项目的项目档（批次基底走默认声明值 `docs/batches`）。 */
const MANIFEST = JSON.stringify({
  version: "0.0.0-test",
  phase: "test",
  docRoot: {
    requirements: "docs/core/requirements",
    specs: "docs/core/specs",
    design: "docs/core/design",
    modules: "docs/core/modules",
    batches: "docs/batches",
  },
  codePaths: ["src"],
  index: { publicRepos: [] },
}, null, 2)

/** §1 授权行的形（`BATCH-RECORD.md` §4.24）：`- **自动推进**：<已授权|未授权> · <余文>`。 */
const goAheadLine = (word, tail) => `- **自动推进**：${word} · ${tail}`

const projects = []
const sessionsDir = mkdtempSync(join(tmpdir(), "clig63-sessions-"))
const ledgerDir = mkdtempSync(join(tmpdir(), "clig63-ledger-"))
_setSessionsDirForTest(sessionsDir)
_setLedgerDirForTest(ledgerDir)
after(() => {
  _resetSessionsDirForTest()
  _resetLedgerDirForTest()
  for (const p of projects) removeTempDirBestEffort(p)
  removeTempDirBestEffort(sessionsDir)
  removeTempDirBestEffort(ledgerDir)
})

/** 项目根夹具：项目档 + depth-0 主 agent（工程模式——append ∥ close 的写门按生产形走）。 */
function project(tag) {
  const root = mkdtempSync(join(tmpdir(), `clig63-${tag}-`))
  projects.push(root)
  writeFileSync(join(root, "PROJECT-MANIFEST.json"), MANIFEST)
  const agent = { cwd: root, _touchedFiles: [], config: { agent: { engineering: true } } }
  return { root, agent, ctx: { agent, depth: 0 } }
}

/** 六段批档（§2/§4/§6 有内容 = close 链门前置；§3 状态词 = 评审通过；§1 已有一条 `已授权`）。
 *  手写成档而不是走 create：本例要的是「已授权 → 收口」这条转变，前置态必须现成。 */
const closeableRecord = () => [
  "# 夹具批 · 授权行",
  "",
  "> 编制：夹具 · 2026-11-20 · 来源 = 集成夹具。",
  "",
  "## §1 讨论（主 agent）",
  "**状态行**：进行中",
  "",
  "夹具讨论。",
  goAheadLine("已授权", "范围 = 夹具批全部步骤 · 用户原话「都做完」"),
  "",
  "## §2 批次任务与设计（eng-designer）",
  "**状态行**：设计完成",
  "",
  "夹具任务。",
  "",
  "## §3 设计评审（评审子代理）",
  "**状态行**：进行中（第 3 轮打回）",
  "",
  "夹具评审。",
  "",
  // ② 末轮块裁定臂读的就是下面这一块（`lastRoundBlock` + `verdictGapOf`）：块携 pass 行 ⇒ close 放行。
  "### 轮次 1（评审子代理）",
  "",
  "**结算**：已签发（pass）· 2026-11-24",
  "",
  "本轮无结论表",
  "",
  "VERDICT: pass",
  "",
  "计数：🔴 0 · 🟡 0 · 🔵 0 · 未标 0",
  "",
  "## §4 用户批准（主 agent）",
  "夹具批准。",
  "",
  "## §5 实施记录（eng-coder）",
  "夹具实施。",
  "",
  "## §6 验证与收口（父代理）",
  "夹具收口。",
  "",
].join("\n")

test("CLI 63 新批从「未授权」起读，收口收掉授权的那一笔回执给出结束语", { timeout: 120_000 }, async (t) => {
  const tool = batchTool(null)

  // ─── ① 建批：默认态正向出场，读者不必从缺行去猜 ───
  {
    const { root, ctx } = project("create")
    const receipt = String(await tool.execute(
      { action: "create", path: "docs/batches/cli63.md", topic: "授权行夹具", source: "integration CLI 63" },
      ctx,
    ))
    assert.ok(
      receipt.includes("授权行：未授权（本批尚无批级授权）"),
      `建批回执应带当前授权行（默认态「未授权」），实际：${receipt}`,
    )
    const created = readFileSync(join(root, "docs", "batches", "cli63.md"), "utf8")
    assert.equal(readGoAheadState(created), "none", "新批盘上读成「未授权」（不是读不到）")
    assert.match(
      created,
      /^- \*\*自动推进\*\*：未授权 · 本批尚无批级授权$/m,
      "建批即写一条 `未授权` 行（§4.10 骨架 ∥ §4.24 默认态）",
    )

    // ─── ② §1 追加 `已授权` ⇒ 回执点名该行 ───
    const granted = String(await tool.execute(
      { action: "append", segment: "§1", text: goAheadLine("已授权", "范围 = 状态面全链 · 用户原话「都做完」") },
      ctx,
    ))
    assert.ok(
      granted.includes("授权行：已授权（范围 = 状态面全链）"),
      `§1 写入的回执应带当前授权行（已授权），实际：${granted}`,
    )
    assert.equal(readGoAheadState(readFileSync(join(root, "docs", "batches", "cli63.md"), "utf8")), "granted",
      "取段内最后一条 ⇒ 已授权")

    // —— §1 `edit` 那一笔同样带授权行（§4.24 回执面 = 每次 §1 写入） ——
    const edited = String(await tool.execute(
      { action: "edit", segment: "§1", oldText: "范围 = 状态面全链", newText: "范围 = 状态面全链（改）" },
      ctx,
    ))
    assert.ok(
      edited.includes("授权行：已授权（范围 = 状态面全链（改））"),
      `§1 edit 的回执应带当前授权行（改后余文首段），实际：${edited}`,
    )

    // ─── ②' 用户叫停：追加 `未授权 · 结束原因 = 用户叫停` ⇒ 结束语出声，但不替用户宣布「任务已完成」 ───
    const stopped = String(await tool.execute(
      { action: "append", segment: "§1", text: goAheadLine("未授权", "结束原因 = 用户叫停 · 时间 = 2026-11-20 16:00") },
      ctx,
    ))
    assert.ok(
      stopped.includes("授权行：未授权（结束原因 = 用户叫停）"),
      `落行那一笔的回执应带当前授权行与结束原因，实际：${stopped}`,
    )
    assert.ok(
      stopped.includes("自动推进授权结束 · 结束原因 = 用户叫停"),
      `用户叫停的结束语只报原因，实际：${stopped}`,
    )
    assert.ok(
      !stopped.includes("授权任务已全部完成"),
      `用户叫停时任务并没有做完——不得夹带「任务已完成」（K8），实际：${stopped}`,
    )
    const stoppedSrc = readFileSync(join(root, "docs", "batches", "cli63.md"), "utf8")
    assert.equal(readGoAheadState(stoppedSrc), "none", "末条 = 未授权 ⇒ 读成「未授权」")
    assert.equal(goAheadEndLine(stoppedSrc, stoppedSrc), "", "已落盘的 `未授权` 文本不再出声（结束语只出现一次）")
  }

  // ─── ③ 收口：工具自己落 `未授权 · 结束原因 = 该批收口`，结束语 = 用户原话整句 ───
  {
    const { root, ctx } = project("close")
    mkdirSync(join(root, "docs", "batches"), { recursive: true })
    writeFileSync(join(root, "docs", "batches", "fixture.md"), closeableRecord())
    const receipt = String(await tool.execute(
      { action: "close", path: "docs/batches/fixture.md", completed: [], closeEvidence: "CLI 63 夹具收口证据" },
      ctx,
    ))
    const closed = readFileSync(join(root, "docs", "batches", "fixture.md"), "utf8")
    assert.equal(readGoAheadState(closed), "none", "收口之后盘上读成「未授权」——不是还写着 `已授权`")
    assert.match(
      closed,
      /^- \*\*自动推进\*\*：未授权 · 结束原因 = 该批收口 · 时间 = \d{4}-\d{2}-\d{2}$/m,
      "收口这一笔在 §1 段尾落一条带结束原因与时间的 `未授权` 行（`close` ∥ `status` 两通路同源）",
    )
    assert.ok(
      receipt.includes("授权行：未授权（结束原因 = 该批收口）"),
      `收口回执应带当前授权行（未授权 + 结束原因），实际：${receipt}`,
    )
    assert.ok(
      receipt.includes("授权任务已全部完成，自动推进授权结束"),
      `收口的结束语为用户原话整句，实际：${receipt}`,
    )
    assert.equal(
      goAheadEndLine(closed, closed), "",
      "同一份已落盘的 `未授权` 文本再喂一次 ⇒ 空串（结束语只在落行那一笔出现一次）",
    )
    // 幂等面：末条已是 `未授权` ⇒ 收口落行不重复追加。
    assert.equal(
      closed.split("\n").filter((l) => /^- \*\*自动推进\*\*：/.test(l)).length, 2,
      "§1 原有 1 条 `已授权` + 收口落的 1 条 `未授权` = 2 条（未重复追加）",
    )
  }
})