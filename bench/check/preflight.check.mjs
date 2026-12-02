/**
 * check/preflight.check.mjs — §5.13 `preflight.1`（枚举面 · fail-closed · 六项对齐用例）+ `run.mjs` 启动门拒跑用例
 * + `lib/params.mjs` 单源构造面（KD-32 / KD-34 · 台账 #264 / #266）。
 *
 * 判定单源 = `bench/lib/params.mjs`（**stub config + 真 spec 表** · 零网络）；实弹面（`--live`）不在测试射程
 * （需密钥 / 花钱——跑批前点名执行）。夹具与 CLI 驱动在 `check/helpers.mjs`（沙箱结果目录）。
 * 手动跑：`node bench/check/run.mjs`（不进 CI）。
 */

import assert from "node:assert/strict"
import { mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { after, check, run } from "./harness.mjs"
import { buildProviderEntry, clampedTemperature, effortFace, enumerationPreflight } from "../lib/params.mjs"
import { benchCallParams } from "../lib/client.mjs"
import { _setJudgeConfigPathForCheck, _resetJudgeConfigPathForCheck } from "../lib/judge.mjs"
import { runCli } from "./helpers.mjs"

const tmpDirs = []
const tmpDir = () => {
  const d = mkdtempSync(join(tmpdir(), "bench-preflight-"))
  tmpDirs.push(d)
  return d
}
after(() => { for (const d of tmpDirs) rmSync(d, { recursive: true, force: true }) })

/** stub config（判定面只用 `name` / `format`——其余字段与兼容判定无关）。 */
const stubProviders = (...names) => names.map((name) => ({ name, baseURL: `https://${name}.example.com`, apiKey: "stub" }))
const entryOf = (over = {}) => ({ label: "fx", provider: "p", model: "deepseek-flash", dims: null, skipDims: null, note: "", ...over })

check("preflight.1：枚举面六项对齐腿（① 全合法 / ② provider 缺 / ③ spec 未命中 / ④ effort 越枚举 + 豁免变体 / ⑤ 温度对账报警 / ⑥ 无腿明示）+ 判官三槽同受检", () => {
  const providers = stubProviders("p")
  const slots = [
    { id: "A", provider: "p", model: "deepseek-flash" },
    { id: "B", provider: "p", model: "glm-5.3" },
    { id: "C", provider: "p", model: "deepseek-v4-pro" },
  ]
  // ① 对照用例：provider 在 config · spec 命中（真 spec 表）· effort ∈ 枚举（若有） ⇒ 零阻断
  const ok = enumerationPreflight({ entries: [entryOf({ label: "ds", model: "deepseek-flash", reasoningEffort: "high" })], slots, providers })
  assert.deepEqual(ok.blockers, [], `① 全合法 ⇒ 零阻断（实得：${ok.blockers.join("；")}）`)
  // ⑥ thinking 面（项⑥）= **不设判定**（明示无用例）：逐行打印 thinkApi 供目检，不进任何判定集
  assert.ok(ok.lines.some((l) => l.startsWith("信息") && l.includes("thinkApi") && l.includes("不设判定")), "⑥ thinking 面明示不设判定（打印 thinkApi）")
  assert.equal(ok.warnings.length, 0, "⑥ thinking 面零报警")
  // ② provider 缺（项①）⇒ 阻断 + 逐条点名
  const r1 = enumerationPreflight({ entries: [entryOf({ label: "no-provider", provider: "nope" })], providers })
  assert.equal(r1.blockers.length, 1)
  assert.match(r1.blockers[0], /模型 no-provider：provider「nope」不在用户 config/)
  // ③ spec 未命中（项②）⇒ 阻断（真 spec 表：未在册名 ⇒ 兜底 256K / 32K——尺寸静默低估面）
  const r2 = enumerationPreflight({ entries: [entryOf({ label: "unknown", model: "no-such-model-x" })], providers })
  assert.equal(r2.blockers.length, 1)
  assert.match(r2.blockers[0], /模型 unknown：spec 未命中「no-such-model-x」/)
  // ④ effort ∉ 枚举（项③）⇒ 阻断（deepseek-flash 枚举 = [low, high, max]；#264 类结构性防复发）
  const r3 = enumerationPreflight({ entries: [entryOf({ label: "bad-effort", model: "deepseek-flash", reasoningEffort: "medium" })], providers })
  assert.equal(r3.blockers.length, 1)
  assert.match(r3.blockers[0], /reasoningEffort「medium」∉ 该档枚举 \[low, high, max\]/)
  // ⑤ 豁免变体（项⑤ · 新用例）：路由形态名（`model` 含 `/`）⇒ ③ 判定跳过 · 零阻断 + 豁免行在位
  const r4 = enumerationPreflight({ entries: [entryOf({ label: "router", model: "kimi/kimi-k3", reasoningEffort: "medium" })], providers })
  assert.deepEqual(r4.blockers, [], "⑤ 路由形态名 ⇒ effort 不启送 ⇒ 判定跳过")
  assert.ok(r4.lines.some((l) => l.startsWith("豁免") && l.includes("model 含 /")), "⑤ 豁免行在位（记录面按未发送处置）")
  // ⑤ format 豁免（`format ∈ {anthropic, google}` ⇒ 不启送）：glm-5.3 枚举 [low, high, max] 下的「medium」本应阻断
  const googleCfg = [{ name: "p", baseURL: "https://p.example.com", apiKey: "stub", format: "google" }]
  const r5 = enumerationPreflight({ entries: [entryOf({ label: "override", model: "glm-5.3", reasoningEffort: "medium" })], providers: googleCfg })
  assert.deepEqual(r5.blockers, [], "⑤ format = google ⇒ 判定跳过（零阻断）")
  assert.ok(r5.lines.some((l) => l.startsWith("豁免") && l.includes("format = google")), "⑤ format 豁免行在位")
  const r5b = enumerationPreflight({ entries: [entryOf({ label: "override", model: "glm-5.3", reasoningEffort: "medium" })], providers })
  assert.equal(r5b.blockers.length, 1, "⑤ 反例控制：无豁免面 ⇒ 同一条目 ④ 照常阻断")
  // ⑤ 温度裁剪对账（项④）⇒ **报警**（不入阻断集）——glm-5.3 tempRange [0, 1]：档位 1.5 裁剪为 1
  const r6 = enumerationPreflight({ entries: [entryOf({ label: "hot", model: "glm-5.3", temperature: 1.5 })], providers })
  assert.deepEqual(r6.blockers, [], "⑤ 报警不入阻断集（对阻断集反例控制）")
  assert.equal(r6.warnings.length, 1)
  assert.match(r6.warnings[0], /temperature 1\.5 经 tempRange \[0,1\] 裁剪 ⇒ 实发 1/)
  // 判官三槽同受检（防换槽自身参数错——§2.10.3）：槽位 effort 面沿**设置层**（`config.modelParams.reasoningEffort`）+ 槽位 provider 缺
  //（effort 不得写在渠道条目上——2026-12-03 裁定）
  const judgeProviders = [{ name: "jp", baseURL: "https://jp.example.com", apiKey: "stub" }]
  const judgeSettings = { modelParams: { reasoningEffort: "medium" } }
  const r7 = enumerationPreflight({ slots: [{ id: "B", provider: "jp", model: "glm-5.3" }], providers: judgeProviders, settings: judgeSettings })
  assert.equal(r7.blockers.length, 1)
  assert.match(r7.blockers[0], /判官 B 位：reasoningEffort「medium」∉ 该档枚举/)
  const r8 = enumerationPreflight({ slots: [{ id: "A", provider: "missing", model: "glm-5.3" }], providers: judgeProviders, settings: judgeSettings })
  assert.match(r8.blockers[0], /判官 A 位：provider「missing」不在用户 config/)
  // 替代池逐项同受检（§2.13 射程扩池 · 池内项用例）：provider 缺 / spec 未命中 / effort 越枚举 ⇒ 阻断；豁免档 ⇒ 判定跳过
  const r9 = enumerationPreflight({ pool: [{ id: "替代级 1", provider: "missing", model: "glm-5.3" }], providers: judgeProviders, settings: judgeSettings })
  assert.match(r9.blockers[0], /判官替代级 1：provider「missing」不在用户 config/, "池项 provider 缺 ⇒ 阻断")
  const r10 = enumerationPreflight({ pool: [{ id: "替代级 2", provider: "jp", model: "no-such-model-x" }], providers: judgeProviders, settings: judgeSettings })
  assert.match(r10.blockers[0], /判官替代级 2：spec 未命中「no-such-model-x」/, "池项 spec 未命中 ⇒ 阻断")
  const r11 = enumerationPreflight({ pool: [{ id: "替代级 3", provider: "jp", model: "glm-5.3" }], providers: judgeProviders, settings: judgeSettings })
  assert.match(r11.blockers[0], /判官替代级 3：reasoningEffort「medium」∉ 该档枚举/, "池项 effort 越枚举 ⇒ 阻断")
  const r12 = enumerationPreflight({ pool: [{ id: "替代级 4", provider: "jp", model: "kimi/kimi-k3" }], providers: judgeProviders, settings: judgeSettings })
  assert.deepEqual(r12.blockers, [], "池项豁免档（model 含 /）⇒ 判定跳过 · 零阻断")
})

check("lib/params.mjs 单源构造面：模型参数只落 `_benchModelParams`（条目上零模型侧键）+ 透传 / 缺省键不落 + effortFace 两态与未发送语义 + 温度裁剪单源", () => {
  const base = { name: "p", baseURL: "https://p.example.com", apiKey: "stub", reasoningEffort: "high" }
  const e1 = buildProviderEntry(base, { model: "m", maxTokens: 4096, temperature: 0, reasoningEffort: "medium" })
  assert.equal(`${e1.model}|${e1._benchReserveTokens}|${e1._benchModelParams.temperature}|${e1._benchModelParams.reasoningEffort}`, "m|4096|0|medium", "覆写落 bench 自己的键（`_benchReserveTokens` / `_benchModelParams`，由 transport 抬成每调用参数）")
  assert.equal(e1.temperature, undefined, "条目上不落 `temperature`（provider 上不得有模型侧字段——2026-12-03 裁定）")
  assert.equal(buildProviderEntry({ name: "p" }, { model: "m", maxTokens: 4096, temperature: 0 }).reasoningEffort, undefined, "条目上不落 `reasoningEffort`（只透传 base——构造函数不写它）")
  assert.equal(e1.baseURL, base.baseURL, "其余字段保持用户原值")
  assert.equal(buildProviderEntry(base, { model: "m", maxTokens: 4096, temperature: 0 })._benchModelParams.reasoningEffort, undefined, "档位缺省 ⇒ 不落 reasoningEffort（沿设置层原值）")
  assert.equal("_benchModelParams" in buildProviderEntry({ name: "p" }, { model: "m", maxTokens: 4096 }), false, "两处皆无 ⇒ 键不落（核不发该字段）")
  // 第一参 = **参测清单条目**（`roster.mjs` 形状）——两个生产调用点（`pipeline.mjs:185` ∥ `probe/driver.mjs:90`）
  // 传的都是它。手搓 `_benchModelParams` 是**已构造的 provider 条目**那个形状，本函数的入参从不是它。
  const rosterEntry = (extra = {}) => ({ label: "ds", provider: "p", model: "deepseek-flash", ...extra })
  assert.deepEqual(effortFace(rosterEntry({ reasoningEffort: "high" }), null), { value: "high", from: "models.json" }, "档位覆写 ⇒ from = models.json")
  assert.deepEqual(effortFace(rosterEntry(), null, { modelParams: { reasoningEffort: "high" } }), { value: "high", from: "config" }, "沿设置层原值 ⇒ from = config")
  assert.deepEqual(effortFace(rosterEntry({ reasoningEffort: "high" }), null, { modelParams: { reasoningEffort: "medium" } }), { value: "high", from: "models.json" }, "条目覆写优先于设置层 ⇒ 后者不覆盖前者")
  assert.equal(effortFace(rosterEntry(), null), null, "两处皆无 ⇒ 未发送（两键不写——§2.2-13）")
  assert.equal(effortFace(rosterEntry({ model: "kimi/kimi-k3", reasoningEffort: "high" }), null), null, "路由豁免 ⇒ 未发送")
  assert.equal(effortFace(rosterEntry({ reasoningEffort: "high" }), { format: "anthropic" }), null, "format 豁免 ⇒ 未发送")
  assert.equal(clampedTemperature({ tempRange: [0, 1] }, 1.5), 1, "裁剪对账（与核同式——`provider/core.mjs:187-190`）")
  assert.equal(clampedTemperature({}, 1.5), 1.5, "无 tempRange ⇒ 原值（不裁剪）")
})

check("lib/client.mjs 抬升单源：bench 自己的键 → `chat()` 每调用参数；条目上零模型侧键时不抬任何东西", () => {
  assert.deepEqual(
    benchCallParams({ _benchReserveTokens: 4096, _benchModelParams: { temperature: 0, reasoningEffort: "high" } }),
    { reserveTokens: 4096, modelParams: { temperature: 0, reasoningEffort: "high" } },
    "两个键都抬成每调用参数（缺抬升 ⇒ 档位覆写静默失效）",
  )
  assert.deepEqual(benchCallParams({ model: "m" }), {}, "条目上没有这两个键 ⇒ 一个参数都不抬（核按设置层 / 规格表取值）")
  assert.deepEqual(benchCallParams({ _benchReserveTokens: Number.NaN }), {}, "非有限预算 ⇒ 不抬（与抬升判据同式）")
})

check("run.mjs 启动门：枚举面零阻断 ⇒ 照跑 exit 0；有阻断（判官槽位 spec 未命中）⇒ 拒跑 exit 1 + 逐条点名 + 零网络", async () => {
  const orig = globalThis.fetch
  let calls = 0
  globalThis.fetch = () => { calls++; throw new Error("network disabled by check") }
  try {
    // 对照用例：真数据（真 roster + 真 judge.json + 真 spec 表）⇒ 枚举面零阻断 ⇒ dry-run 全链路照跑
    const okRun = await runCli(["--dry-run", "--models", "mimo-v2.6-flash", "--dims", "reasoning", "--label", `pf-ok-${process.pid}`])
    assert.equal(okRun.code, 0, okRun.out)
    assert.equal(calls, 0, "对照腿零网络")
    // 阻断用例：stub judge.json 槽位模型未在册（spec 未命中 = 项②）⇒ 启动门拒跑
    const bad = join(tmpDir(), "judge-unknown-slot.json")
    writeFileSync(bad, JSON.stringify({
      version: 1,
      frozenAtSuiteVersion: 7,
      judges: [
        { provider: "deepseek", model: "no-such-judge-model", maxTokens: 2048, timeoutSec: 30 },
        { provider: "deepseek", model: "deepseek-v4-pro", maxTokens: 2048, timeoutSec: 30 },
      ],
      arbiter: { provider: "deepseek", model: "deepseek-flash", maxTokens: 2048, timeoutSec: 30 },
      fallbacks: [{ provider: "deepseek", model: "glm-5.3-flashx", maxTokens: 2048, timeoutSec: 30 }],
    }), "utf8")
    _setJudgeConfigPathForCheck(bad)
    const blocked = await runCli(["--dry-run", "--models", "mimo-v2.6-flash", "--dims", "reasoning", "--label", `pf-blocked-${process.pid}`, "--judge-config", bad])
    assert.equal(blocked.code, 1, blocked.out)
    assert.ok(blocked.out.includes("跑前预检：枚举面阻断 1 条"), `启动门拒跑（实得：${blocked.out}）`)
    assert.ok(blocked.out.includes("判官 A 位：spec 未命中「no-such-judge-model」"), "阻断逐条点名（预检面点名、非泛化报错）")
    assert.equal(calls, 0, "枚举面零网络（拒跑前不触网、拒跑后亦不触网）")
  } finally {
    globalThis.fetch = orig
    _resetJudgeConfigPathForCheck()
  }
})

await run()
