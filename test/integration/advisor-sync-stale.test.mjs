/**
 * advisor-sync-stale.test.mjs — 同步设计评审的冻结窗与陈旧判定（P0-2）。
 *
 * 判据面 = 三个纯函数：`inflightDesignReviewConflict`（docAbs 分支）、
 * `freezeWindowConflict`（批次档分支）、`reviewIsStale`（发起后写 ⇒ 陈旧）。
 * 同步评审登记在 `agent._syncAdvisors`（与 `_asyncAdvisors` 同形条目），两池必须同判——
 * 否则 `async:false` 的在途评审护不住被审档，结算时 token 绑的是写后字节。
 *
 * 复跑（cwd = 仓根）：`node --test test/integration/advisor-sync-stale.test.mjs`
 */
import { test } from "node:test"
import assert from "node:assert/strict"

import { inflightDesignReviewConflict, reviewIsStale, noteMutations } from "../../thincoder-core/agent-tools/advisor-settle.mjs"
import { freezeWindowConflict } from "../../thincoder-core/agent/write-gate.mjs"

const CWD = "C:/proj"
const DOC = "C:/proj/docs/core/design/D.md"
const BATCH = "C:/proj/docs/batches/b.md"

const syncEntry = (over = {}) => ({
  id: "sync-1",
  reviewType: "design",
  status: "running",
  cancelled: false,
  done: false,
  docAbs: [DOC],
  batchDoc: BATCH,
  launchSeq: 0,
  ...over,
})

test("同步在途设计评审：docAbs 分支两池都扫", () => {
  const agent = { cwd: CWD, _syncAdvisors: new Map([["sync-1", syncEntry()]]) }
  assert.deepEqual(inflightDesignReviewConflict(agent, [DOC]), { id: "sync-1", path: DOC })
})

test("同步在途设计评审：批次档分支两池都扫", () => {
  const agent = { cwd: CWD, _syncAdvisors: new Map([["sync-1", syncEntry({ docAbs: [] })]]) }
  assert.deepEqual(freezeWindowConflict(agent, [BATCH]), { id: "sync-1", path: BATCH })
})

test("同步在途设计评审：已结算条目不再拦（status=done）", () => {
  const agent = { cwd: CWD, _syncAdvisors: new Map([["sync-1", syncEntry({ status: "done", done: true })]]) }
  assert.equal(inflightDesignReviewConflict(agent, [DOC]), null)
  assert.equal(freezeWindowConflict(agent, [BATCH]), null)
})

test("发起后写被审档 ⇒ reviewIsStale 为真", () => {
  const agent = { cwd: CWD, _mutationSeq: 0 }
  const entry = syncEntry()
  noteMutations(agent, [DOC])
  assert.equal(reviewIsStale(agent, entry), true)
})

test("发起前写被审档 ⇒ reviewIsStale 为假（launchSeq 之后无变更）", () => {
  const agent = { cwd: CWD, _mutationSeq: 0 }
  noteMutations(agent, [DOC])
  const entry = syncEntry({ launchSeq: agent._mutationSeq })
  assert.equal(reviewIsStale(agent, entry), false)
})

test("发起后写无关档 ⇒ reviewIsStale 为假", () => {
  const agent = { cwd: CWD, _mutationSeq: 0 }
  const entry = syncEntry()
  noteMutations(agent, ["C:/proj/src/other.mjs"])
  assert.equal(reviewIsStale(agent, entry), false)
})