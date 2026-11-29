import { test } from "node:test"
import assert from "node:assert/strict"
import { resolvePlanningConfig, PLANNING_DEFAULTS } from "../../thincoder-core/agent/planning-step.mjs"

test("tiny 模式主会话默认启用规划步，同时保留显式关闭 / planMode / 子代理 / upstreamTurn 拦截", () => {
  const tinyAgent = {
    config: { agent: { mode: "tiny", planningNextMoves: { ...PLANNING_DEFAULTS } } },
  }
  const cfg = resolvePlanningConfig(tinyAgent, { depth: 0, mode: "tiny" })
  assert.ok(cfg, "tiny 模式主会话应返回有效规划步配置")
  assert.equal(cfg.enabled, true)
  assert.equal(cfg.onStart, true)
  assert.equal(cfg.intervalTurns, PLANNING_DEFAULTS.intervalTurns)

  // 显式关闭（boolean false 或 enabled: false）依然生效
  assert.equal(
    resolvePlanningConfig({ config: { agent: { mode: "tiny", planningNextMoves: false } } }, { depth: 0, mode: "tiny" }),
    null,
  )
  assert.equal(
    resolvePlanningConfig({ config: { agent: { mode: "tiny", planningNextMoves: { enabled: false } } } }, { depth: 0, mode: "tiny" }),
    null,
  )

  // 子代理、planMode、upstreamTurn 依然跳过
  assert.equal(resolvePlanningConfig(tinyAgent, { depth: 1, mode: "tiny" }), null)
  assert.equal(resolvePlanningConfig({ ...tinyAgent, planMode: true }, { depth: 0, mode: "tiny" }), null)
  assert.equal(resolvePlanningConfig(tinyAgent, { depth: 0, mode: "tiny", autoTurn: true, upstreamTurn: true }), null)
})
