/**
 * context-window-derivation.test.mjs — 集成用例 16-2 与 68（`test/RTM.md` CLI 端故事 16「状态行百分比与压缩判据同尺」行 16-2、
 * 故事 68「压缩线随窗口不降、输出预留按窗口等比缩小并封在半窗、三档各按上限封顶」）。
 * 机制正文 = `docs/core/design/CONTEXT-COMPACTION.md` §2.2（派生链）∥ §2.5（显示与判定同基准）。
 *
 * 业务入口 = 用户在 TUI 把 `modelContext` 从 1024 改成 320（K 单位 ⇒ 窗口 327,680），再发一条消息。
 * 业务可观察结果：不出现 `context overflow`；状态行百分比的分母是 163,840（可填量）而不是 327,680（窗口），
 * 越过 131,072（= floor(0.9 × 327,680) − 163,840）时告警亮起，而请求仍发得出去（硬上限与压线之间还剩 32,768）。
 *
 * 交互组件（全走真件）：`policyBudget`（派生链）→ CLI 渲染缓存 `ctxCacheOf` → 状态行渲染（`renderStatus`）；
 * 发送面 = 本机假 OpenAI SSE 端点（零外网、零付费、零 `globalThis.fetch` 桩）。
 */
import { test } from "node:test"
import assert from "node:assert/strict"
import { createServer } from "node:http"
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
// 收尾尽力面单源（`docs/core/design/TESTING.md` §4.6）：清理失败不判红整档，但要可见。
import { removeTempDirBestEffort } from "../teardown.mjs"

import { createAgent, runAgent } from "../../thincoder-core/agent.mjs"
import { loadConfig, policyBudget, providerSpec } from "../../thincoder-core/config.mjs"
import { _resetConfigPathForTest, _setConfigPathForTest } from "../../thincoder-core/config-io.mjs"
import { contextReading, tokenRatioOf } from "../../thincoder-core/token-window.mjs"
import { ctxCacheOf } from "../../thincoder-cli/src/tui/render-loop.mjs"
import { renderStatus } from "../../thincoder-cli/src/tui/status-line.mjs"
import { C } from "../../thincoder-cli/src/tui/ansi.mjs"

/** 状态行最小状态夹具（渲染只读这些位——与 `context-percent-calibrated.test.mjs` 同形，本档自持）。 */
const statusState = (ctxCache) => ({
  input: [],
  scroll: 0,
  processing: false,
  status: "Ready",
  permission: null,
  question: null,
  picker: null,
  wizard: null,
  teamAsk: null,
  secretPrompt: null,
  tasks: [],
  currentTool: null,
  pendingInput: [],
  attentionAwaiting: false,
  tokens: { prompt: 0, completion: 0, cacheHit: 0, cacheMiss: 0, reasoningTokens: 0 },
  ctxCache,
})

/** 一笔 ≈ `tokens` 的 ASCII 载荷（估算式 = 3 ASCII 字符 / token）。 */
const ascii = (tokens) => "x".repeat(tokens * 3)

/** 本机假 OpenAI SSE 端点：压缩请求回摘要，回合请求回正文。 */
async function stubServer() {
  const requests = []
  const SUMMARIZE_SIG = "The conversation above is our work log so far"
  const server = createServer((req, res) => {
    let raw = ""
    req.on("data", (c) => (raw += c))
    req.on("end", () => {
      let body = null
      try { body = JSON.parse(raw) } catch { body = null }
      const compress = String(body?.messages?.at(-1)?.content ?? "").startsWith(SUMMARIZE_SIG)
      requests.push({ compress, status: 200 })
      res.writeHead(200, { "content-type": "text/event-stream" })
      const content = compress ? "SUMMARY: earlier work compressed." : "handled"
      res.write(`data: ${JSON.stringify({ choices: [{ delta: { content }, finish_reason: null }] })}\n\n`)
      res.write(`data: ${JSON.stringify({ choices: [{ delta: {}, finish_reason: "stop" }] })}\n\n`)
      res.end("data: [DONE]\n\n")
    })
  })
  await new Promise((done) => server.listen(0, "127.0.0.1", done))
  return { port: server.address().port, requests, close: () => new Promise((d) => server.close(d)) }
}

test("CLI 16-2 把小窗口设小后，压缩线按窗口与输出预留派生、状态行百分比以可填量为分母", { timeout: 120_000 }, async (t) => {
  const cwd = mkdtempSync(join(tmpdir(), "ctx-window-derivation-"))
  t.after(() => removeTempDirBestEffort(cwd))
  const stub = await stubServer()
  t.after(() => stub.close())

  // ① 用户的原配置：1024K 窗的模型。档位自 2026-11-28 起参与窗口（设计 §2.1）：没写 agent.mode ⇒ normal 档 ⇒ 封 1024K；模型窗口恰好也是 1024K ⇒ 有效窗口 = 模型窗口。
  // 输出预留只按模型取（渠道级 `maxTokens` 已于 2026-12-03 退役）：静态表命中 ⇒ 取 `maxOutput`，320K 窗上撞半窗封顶——见 ②。
  const provider = { model: "deepseek-flash", baseURL: `http://127.0.0.1:${stub.port}`, apiKey: "sk-test" }
  const agent = createAgent({ provider, tools: [], config: { agent: { planningNextMoves: false }, modelContext: { "deepseek-flash": 1024 }, traces: { enabled: false } }, cwd, history: [] })
  const wide = policyBudget(agent.provider, undefined, undefined, agent.config)
  assert.equal(wide.window, 1_048_576, "改前窗口 = min(1024K, normal 档 1024K)")

  // ② 用户在 TUI 把 `modelContext` 改成 320（K 单位 ⇒ 327,680），下一次装配即生效
  agent.config.modelContext = { "deepseek-flash": 320 }
  const budget = policyBudget(agent.provider, undefined, undefined, agent.config)
  assert.equal(budget.window, 327_680, "320K 窗口按 K 单位展开")
  assert.equal(budget.limit, 163_840, "硬上限 = 窗口 − 输出预留 163,840（静态表 maxOutput 384,000 撞半窗封顶）")
  assert.equal(budget.threshold, 131_072, "压缩线 = floor(0.9 × 窗口 327,680) − 预留 163,840 = 131,072")
  assert.equal(budget.limit - budget.threshold, 32_768, "硬上限在压缩线之后 32,768（= 窗口 − floor(0.9 × 窗口)）")

  // ③ 用户手上有一段越过压缩线、仍在硬上限之内的历史（145,000 token）：状态行此刻应当告警
  // 机读线按轮嵌套（外层每元素一轮）；本条夹具没有跑过 run ⇒ _ctxBasis 缺位、extras 空。
  // 大段落在**保留窗之外**的轮次（保留窗 = 最后两轮）——窗内的消息按 §1.1 一条不改。
  agent.history = [
    { messages: [{ role: "user", content: ascii(145_000) }] },
    { messages: [{ role: "user", content: "u2" }, { role: "assistant", content: "a2" }] },
    { messages: [{ role: "user", content: "u3" }, { role: "assistant", content: "a3" }] },
  ]
  const cache = ctxCacheOf(agent, null)
  const reading = contextReading(agent, {})
  assert.equal(cache.threshold, 131_072, "状态行拿得到同一条压缩线（同一次读数带出）")
  assert.ok(reading.tokens >= 131_072, `夹具前提：越过压缩线（${reading.tokens} ≥ 131072）`)
  assert.ok(reading.tokens <= 163_840, `夹具前提：仍在硬上限之内（${reading.tokens} ≤ 163840）`)
  // 分母 = 可填量：与「窗口作分母」是两个不同的数，这一条正是本批改的那一格
  assert.equal(reading.pct, Math.round((reading.tokens / 163_840) * 100), "百分比分母是 limit")
  assert.notEqual(reading.pct, Math.round((reading.tokens / 327_680) * 100), "改前用窗口作分母 ⇒ 本条红")
  assert.equal(cache.pct, reading.pct, "缓存读数与核读数同值（端侧零自算式）")

  // 告警判据 = 越过压缩线（不是魔数 80%）：本夹具按 limit 计约 89%（在压缩线之上）亮，70% 不亮——两个读数都在，判据只认 tokens
  const warned = renderStatus(statusState(cache), agent, 120, [])
  assert.ok(warned.includes(`context ${cache.pct}%`), `状态行显示出百分比：${cache.pct}%`)
  assert.ok(warned.includes(`${C.warn}context ${cache.pct}%`), "越过压缩线 ⇒ 该段带告警色")

  // ④ 用户照常发一条消息：不出现 context overflow，请求发得出去
  const answer = await runAgent(agent, "continue", {}, {})
  assert.equal(answer, "handled", "用户拿到答复（不是越窗错误）")
  assert.ok(stub.requests.every((r) => r.status === 200), "零 400")
  assert.ok(stub.requests.some((r) => !r.compress), "回合请求确实发出")
  assert.ok(stub.requests.some((r) => r.compress), "越过压缩线 ⇒ 安全点先压一次再发")
  const sent = cacheFetchGuard(agent)
  assert.ok(sent <= budget.limit, `压后的请求落在硬上限内（${sent} ≤ ${budget.limit}）`)
})

test("CLI 68 压缩线随窗口不降、输出预留按窗口等比缩小并封在半窗、三档各按上限封顶", { timeout: 120_000 }, async (t) => {
  /** 同一窗宽（K 单位）、可选换模型：输出预留只按模型取（渠道级 `maxTokens` 已于 2026-12-03 退役）。 */
  const at = (k, model = "deepseek-flash") => {
    return policyBudget({ model }, undefined, undefined, { modelContext: { [model]: k } })
  }

  // ① 单调：窗口逐档放大，limit 与压缩线都不下降；压缩线始终不高于 limit（`0.9 ≤ 1` 直接保证，半窗封顶让等号永远取不到）
  let prev = null
  for (const k of [128, 160, 200, 256, 272, 320, 512, 1024]) {
    const b = at(k)
    assert.ok(b.threshold <= b.limit, `K ${k}：压缩线 ${b.threshold} 不得高于 limit ${b.limit}`)
    if (prev) {
      assert.ok(b.limit >= prev.limit, `K ${k}：limit 不得下降（${b.limit} vs ${prev.limit}）`)
      assert.ok(b.threshold >= prev.threshold, `K ${k}：压缩线不得下降（${b.threshold} vs ${prev.threshold}）`)
    }
    prev = b
  }

  // ② 压缩线 = floor(0.9 × window) − 输出预留。128K 窗上输出撞半窗封顶（65,536）
  //    ⇒ 压缩线 = 117,964 − 65,536 = 52,428，limit = 65,536；两者之差 = 窗口 − floor(0.9 × 窗口)。
  const small = at(128)
  assert.equal(small.window, 131_072, `夹具前提：小窗口 = ${small.window}`)
  assert.equal(small.reserve, 65_536, "128K 窗：输出预留撞半窗封顶")
  assert.equal(small.threshold, 52_428, "小窗口：压缩线 = floor(0.9 × 131,072) − 65,536")
  assert.equal(small.limit, 65_536, "小窗口：limit = window − reserve")
  assert.equal(small.limit - small.threshold, 13_108, "压缩线上方的空间 = 窗口 − floor(0.9 × 窗口)")

  // ③ 长窗口上输出预留同样撞半窗封顶（floor(278,528 ÷ 2) = 139,264）：limit = window − 139,264，
  //    压缩线 = floor(0.9 × window) − 139,264
  const capped = at(272)
  assert.equal(capped.limit, 139_264, `夹具前提：limit = ${capped.limit}`)
  assert.equal(capped.threshold, 111_411, "压缩线 = floor(0.9 × 278,528) − 139,264")

  // ④ 压缩线按输出预留移动：同一个窗口、**两个不同的模型**（预留现在只按模型的规格取，不再有渠道级统一值），
  //    threshold 反向移动，而 limit − threshold 不变
  const byRatio = at(320) // deepseek-flash：静态表 384,000 × 比例 1 ⇒ 撞半窗封顶 = 163,840
  const byHeadroom = at(320, "qwen3.5-27b") // 规格 maxOutput 65,536（低于半窗）⇒ 预留 65,536
  assert.equal(byRatio.window, byHeadroom.window, "两例同一个窗口（327,680）")
  assert.equal(byRatio.reserve, 163_840, "大输出能力的模型：预留撞半窗封顶")
  assert.equal(byRatio.threshold, 131_072, "压缩线 = floor(0.9 × 327,680) − 163,840")
  assert.equal(byHeadroom.reserve, 65_536, "小输出能力的模型：预留取规格 maxOutput")
  assert.equal(byHeadroom.threshold, 229_376, "同一个窗口上换模型：压缩线随之上移（294,912 − 65,536）")
  assert.equal(byHeadroom.limit, 262_144, "limit = window − reserve")
  assert.equal(byRatio.limit - byRatio.threshold, byHeadroom.limit - byHeadroom.threshold, "余量与预留无关")

  // ⑤ 三档封顶（2026-11-28 用户裁决，设计 §2.1）：模型窗口 1024K 大于三档上限，于是三档各按自己的上限读。
  // tiny 512K、normal 与 engineering 1024K；压缩线与 limit 由封顶后的窗口派生，端侧零自算式。
  const cwd = mkdtempSync(join(tmpdir(), "ctx-line-monotonic-"))
  t.after(() => removeTempDirBestEffort(cwd))
  const provider = { model: "deepseek-flash" }
  const caps = { tiny: 512, normal: 1024, engineering: 1024 }
  for (const mode of ["tiny", "normal", "engineering"]) {
    const agent = createAgent({ provider, tools: [], config: { agent: { mode, planningNextMoves: false }, modelContext: { "deepseek-flash": 1024 }, traces: { enabled: false } }, cwd, history: [] })
    const cache = ctxCacheOf(agent, null)
    const window = caps[mode] * 1024
    const ratio = window / 1_048_576 // 夹具用 modelContext 1024 声明模型窗口
    const reserve = Math.min(Math.max(Math.floor(384_000 * ratio), 32_768), Math.floor(window / 2))
    const threshold = Math.max(1, Math.floor(0.9 * window) - reserve)
    assert.equal(cache.window, window, `${mode} 档：窗口封顶 ${window}（模型窗口 1,048,576 更大，取上限）`)
    assert.equal(cache.threshold, threshold, `${mode} 档：压缩线 = floor(0.9 × 窗口) − 等比后的输出预留`)
    assert.equal(cache.limit, window - reserve, `${mode} 档：分母 = 窗口 − 输出预留`)
  }
})

test("CLI 68B 档位上下文上限三键：缺键取 512/1024/1024，显式 128 三档都封在 128K，大于模型窗口时用模型窗口", { timeout: 120_000 }, async (t) => {
  const cwd = mkdtempSync(join(tmpdir(), "ctx-caps-keys-"))
  t.after(() => removeTempDirBestEffort(cwd))

  // ① 缺键（provider 上没带派生上限表）⇒ 缺省表：tiny 512K / normal 1024K / engineering 1024K。模型窗口 1024K 都不大于它们。
  for (const [mode, k] of [["tiny", 512], ["normal", 1024], ["engineering", 1024]]) {
    const provider = { model: "deepseek-flash", mode }
    assert.equal(policyBudget(provider, undefined, undefined, { modelContext: { "deepseek-flash": 1024 } }).window, k * 1024, `${mode} 档缺键 ⇒ 缺省 ${k}K`)
  }

  // ② 显式 128（三档同一张表）：窗口 = 128K，模型窗口 1024K 更大 —— 上限赢。
  for (const mode of ["tiny", "normal", "engineering"]) {
    const agent = createAgent({
      provider: { model: "deepseek-flash" },
      tools: [], cwd, history: [],
      config: { agent: { mode, contextCaps: { tiny: 128, normal: 128, engineering: 128 } }, modelContext: { "deepseek-flash": 1024 }, traces: { enabled: false } },
    })
    assert.equal(policyBudget(agent.provider, undefined, undefined, agent.config).window, 128 * 1024, `${mode} 档显式 128K ⇒ 窗口 131,072`)
  }

  // ③ 上限大于模型窗口（2048K > 1024K）⇒ 用模型窗口：min 的另一个方向也在。
  const wideAgent = createAgent({
    provider: { model: "deepseek-flash" },
    tools: [], cwd, history: [],
    config: { agent: { mode: "normal", contextCaps: { tiny: 256, normal: 2048, engineering: 2048 } }, modelContext: { "deepseek-flash": 1024 }, traces: { enabled: false } },
  })
  assert.equal(policyBudget(wideAgent.provider, undefined, undefined, wideAgent.config).window, 1_048_576, "2048K 上限大于模型窗口 ⇒ 用模型窗口 1,024K")

  // ④ 装载期归一（手写 config.json）：0 与 "abc" 回落到该档缺省，2048（正整数）照收；磁盘原文不改。
  const proj = mkdtempSync(join(tmpdir(), "ctx-caps-load-"))
  const cfgPath = join(proj, "config.json")
  writeFileSync(cfgPath, JSON.stringify({
    defaultModel: "local:deepseek-flash",
    modelContext: { "deepseek-flash": 1024 },
    providers: [{ name: "local", baseURL: "http://127.0.0.1:9", apiKey: "sk-test" }],
    agent: { planningNextMoves: false, mode: "tiny", contextCaps: { tiny: 0, normal: "abc", engineering: 2048 } },
  }, null, 2) + "\n", "utf8")
  _setConfigPathForTest(cfgPath)
  t.after(() => { _resetConfigPathForTest(); removeTempDirBestEffort(proj) })
  const loaded = loadConfig()
  assert.deepEqual(loaded.agent.contextCaps, { tiny: 512, normal: 1024, engineering: 2048 }, "0 与 \"abc\" 回落缺省键，2048 照收")
  assert.equal(policyBudget(loaded.provider, undefined, undefined, loaded).window, 524_288, "tiny 档 + contextCaps.tiny 非法 ⇒ 缺省 512K")
  assert.equal(readFileSync(cfgPath, "utf8").includes("\"tiny\": 0"), true, "磁盘原文逐字仍写着用户手写的 0（装载只动内存镜像）")

  // ⑤ 数字串（手改 config.json 的容错）：`"128"` 收成 128（与装载期告警循环同一份谓词），不是回落 256。
  const projStr = mkdtempSync(join(tmpdir(), "ctx-caps-string-"))
  const cfgStr = join(projStr, "config.json")
  writeFileSync(cfgStr, JSON.stringify({
    defaultModel: "local:deepseek-flash",
    modelContext: { "deepseek-flash": 1024 },
    providers: [{ name: "local", baseURL: "http://127.0.0.1:9", apiKey: "sk-test" }],
    agent: { planningNextMoves: false, mode: "tiny", contextCaps: { tiny: "128" } },
  }, null, 2) + "\n", "utf8")
  _setConfigPathForTest(cfgStr)
  t.after(() => { _resetConfigPathForTest(); removeTempDirBestEffort(projStr) })
  const stringly = loadConfig()
  assert.equal(policyBudget(stringly.provider, undefined, undefined, stringly).window, 131_072, "手写 \"128\" ⇒ 128K 上限 ⇒ 窗口 131,072（数字串归一，不回缺省 256K）")

  // ⑥ 输出预留的兜底档 = 模型窗口 ÷ 4（2026-11-29 裁定）；旧键 providers[].context 不再参与解析。
  // 两条都是本档已经量着的读数（窗口来源 ∥ reserve），不是新业务场景。
  const unknownProvider = { model: "no-such-model-in-specs" }
  const unknownBudget = policyBudget(unknownProvider)
  const unknownWindow = providerSpec(unknownProvider).context
  assert.equal(unknownBudget.windowSource, "default", "未登记模型落 DEFAULT_SPEC")
  assert.equal(
    unknownBudget.reserve,
    Math.min(Math.floor(unknownWindow / 4), Math.floor(unknownBudget.window / 2)),
    "未登记模型的输出兜底 = 模型窗口 ÷ 4（撞半窗封顶则取封顶）",
  )
  const legacyProvider = { model: "no-such-model-in-specs", context: 999 }
  assert.equal(policyBudget(legacyProvider).window, unknownBudget.window, "旧键 providers[].context 不再参与解析")
})

/** 压后那一段历史按核口径的规模（实测优先；`contextReading` 的单源读数即发送面的量）。 */
function cacheFetchGuard(agent) {
  return contextReading(agent, agent?._ctxBasis?.overhead ?? {}).tokens
}
