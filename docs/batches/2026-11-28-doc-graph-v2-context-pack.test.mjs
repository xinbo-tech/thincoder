import { after, test } from "node:test"
import assert from "node:assert/strict"
import { mkdirSync, mkdtempSync, utimesSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { removeTempDirBestEffort } from "../../test/teardown.mjs"

const graphDir = mkdtempSync(join(tmpdir(), "dg-v2-unit-graph-"))
const { _setGraphDirForTest, _resetGraphDirForTest } = await import("../../thincoder-core/doc-graph/store.mjs")
_setGraphDirForTest(graphDir)

const {
  queryContextPack,
  queryImpact,
  queryOverview,
  queryRefs,
  getMissingReadingPack,
  getTurnZeroGraphPack,
} = await import("../../thincoder-core/doc-graph.mjs")
const { repoGraphTool } = await import("../../thincoder-core/agent-tools/doc-graph.mjs")
const { builtinTools, assembleBuiltinTools } = await import("../../thincoder-core/tools/index.mjs")
const { sessionOutlineOf } = await import("../../thincoder-core/agent/setup-reminders.mjs")
const {
  createPlanningState,
  mergePlanningContinuationState,
  isDiagnosticProbeCall,
  isRoutineVerificationCommand,
  PLANNING_DEFAULTS,
  recordPlanningTurnOutcome,
  runPlanningStep,
} = await import("../../thincoder-core/agent/planning-step.mjs")
const { runPreparedItem } = await import("../../thincoder-core/agent/dispatch-run.mjs")
const { editTool, readTool } = await import("../../thincoder-core/tools/file.mjs")
const { applyPatchTool } = await import("../../thincoder-core/tools/patch.mjs")
const { resolveAdvisorCwd } = await import("../../thincoder-core/advisor/run.mjs")
const { prepareAdvisorMessages } = await import("../../thincoder-core/advisor.mjs")

const temps = [graphDir]
function makeTmp(prefix) {
  const dir = mkdtempSync(join(tmpdir(), prefix))
  temps.push(dir)
  return dir
}

after(() => {
  _resetGraphDirForTest()
  for (const p of temps) removeTempDirBestEffort(p)
})

test("JS/TS + Markdown: 自动配对需求/设计、发现上游与同级兄弟模块、剔除泛词反引号噪音与批档噪音", async () => {
  const root = makeTmp("dg-v2-js-")
  mkdirSync(join(root, "src/core"), { recursive: true })
  mkdirSync(join(root, "test"), { recursive: true })
  mkdirSync(join(root, "docs/requirements"), { recursive: true })
  mkdirSync(join(root, "docs/design"), { recursive: true })
  mkdirSync(join(root, "docs/batches"), { recursive: true })

  writeFileSync(join(root, "src/core/target.mjs"), [
    "import { helper } from './helper.mjs'",
    "export function computePlan() { return helper() }",
    "",
  ].join("\n"))
  writeFileSync(join(root, "src/core/helper.mjs"), "export function helper() { return 42 }\n")
  writeFileSync(join(root, "src/core/sibling.mjs"), "export function runSibling() { return 'sib' }\n")
  writeFileSync(join(root, "src/core/orchestrator.mjs"), [
    "import { computePlan } from './target.mjs'",
    "import { runSibling } from './sibling.mjs'",
    "export async function start() { const x = await import('./helper.mjs'); return [computePlan(), runSibling(), x] }",
    "",
  ].join("\n"))
  writeFileSync(join(root, "test/target.test.mjs"), "import { computePlan } from '../src/core/target.mjs'\ncomputePlan()\n")
  writeFileSync(join(root, "docs/requirements/PLAN.md"), "# Plan 需求\n\n目标模块必须支持 `computePlan`。\n")
  writeFileSync(join(root, "docs/design/PLAN.md"), "# Plan 设计\n\n核心实现在 `src/core/target.mjs`，泛词 `v2` 与 `open` 不应产生假边。\n")
  writeFileSync(join(root, "docs/batches/2026-11-28-old.md"), "# 旧批档\n\n提及 `src/core/target.mjs`。\n")

  const res = await queryContextPack(root, "computePlan")
  assert.equal(res.ok, true)
  assert.equal(res.target, "src/core/target.mjs")
  assert.ok(res.docs.some((d) => d.path === "docs/design/PLAN.md"), "应命中设计档")
  assert.ok(res.docs.some((d) => d.path === "docs/requirements/PLAN.md"), "应命中需求档")
  assert.ok(!res.docs.some((d) => d.path.startsWith("docs/batches/")), "过程批档不得混入权威文档")
  assert.ok(res.callers.some((c) => c.path === "src/core/orchestrator.mjs"), "应命中 1 跳上游调用方")
  assert.ok(res.siblings.some((s) => s.path === "src/core/sibling.mjs"), "应命中同上游编排的同级兄弟模块")
  assert.ok(res.deps.some((d) => d.path === "src/core/helper.mjs"), "应命中直接下游依赖")
  assert.ok(res.tests.some((t) => t.path === "test/target.test.mjs"), "应命中关联测试")

  // 验证反引号泛词没有生成假 doc-symbol 边
  const docRefs = await queryRefs(root, "docs/design/PLAN.md")
  assert.ok(!docRefs.includes("`v2`"), "泛词 v2 不应落边")
  assert.ok(!docRefs.includes("`open`"), "泛词 open 不应落边")
})

test("Python + C# (含同命名空间与 using) + Go + Rust 多语言跨文件依赖精准建图（无 PROJECT-MANIFEST.json）", async () => {
  // 1. Python
  const pyRoot = makeTmp("dg-v2-py-")
  mkdirSync(join(pyRoot, "app/services"), { recursive: true })
  writeFileSync(join(pyRoot, "app/services/billing.py"), "def charge_order():\n    return True\n")
  writeFileSync(join(pyRoot, "app/main.py"), "from app.services.billing import charge_order\ncharge_order()\n")
  const pyCtx = await queryContextPack(pyRoot, "billing.py")
  assert.ok(pyCtx.callers.some((c) => c.path === "app/main.py"), `Python 上游应命中：${pyCtx.text}`)

  // 2. C# (.NET): 同命名空间 + 跨命名空间 using
  const csRoot = makeTmp("dg-v2-cs-")
  mkdirSync(join(csRoot, "Core"), { recursive: true })
  mkdirSync(join(csRoot, "App"), { recursive: true })
  writeFileSync(join(csRoot, "Core/SessionStore.cs"), "namespace Demo.Core;\npublic class SessionStore {}\n")
  writeFileSync(join(csRoot, "Core/SessionRunner.cs"), "namespace Demo.Core;\npublic class SessionRunner { private SessionStore _s; }\n")
  writeFileSync(join(csRoot, "App/Program.cs"), "using Demo.Core;\nnamespace Demo.App;\npublic class Program { private SessionStore _s; }\n")
  const csCtx = await queryContextPack(csRoot, "SessionStore")
  assert.ok(csCtx.callers.some((c) => c.path === "Core/SessionRunner.cs"), `C# 同命名空间互引应命中：${csCtx.text}`)
  assert.ok(csCtx.callers.some((c) => c.path === "App/Program.cs"), `C# using 跨命名空间引用应命中：${csCtx.text}`)

  // 3. Go
  const goRoot = makeTmp("dg-v2-go-")
  mkdirSync(join(goRoot, "internal/store"), { recursive: true })
  mkdirSync(join(goRoot, "cmd/api"), { recursive: true })
  writeFileSync(join(goRoot, "go.mod"), "module example.com/myproj\n\ngo 1.24\n")
  writeFileSync(join(goRoot, "internal/store/db.go"), "package store\nfunc OpenDB() {}\n")
  writeFileSync(join(goRoot, "cmd/api/main.go"), "package main\nimport \"example.com/myproj/internal/store\"\nfunc main() { store.OpenDB() }\n")
  const goCtx = await queryContextPack(goRoot, "db.go")
  assert.ok(goCtx.callers.some((c) => c.path === "cmd/api/main.go"), `Go 本地包引用应命中：${goCtx.text}`)

  // 4. Rust
  const rsRoot = makeTmp("dg-v2-rs-")
  mkdirSync(join(rsRoot, "src"), { recursive: true })
  writeFileSync(join(rsRoot, "src/parser.rs"), "pub fn parse_ast() {}\n")
  writeFileSync(join(rsRoot, "src/main.rs"), "mod parser;\nuse crate::parser::parse_ast;\nfn main() { parse_ast(); }\n")
  const rsCtx = await queryContextPack(rsRoot, "parser.rs")
  assert.ok(rsCtx.callers.some((c) => c.path === "src/main.rs"), `Rust mod/use 引用应命中：${rsCtx.text}`)

  // Overview sanity
  const ov = await queryOverview(csRoot)
  assert.ok(ov.includes("cs:3"), `overview 应统计语言：${ov}`)
})

test("自动 mtime 增量刷新：文件改写后无需手工 scan，下次 impact/context 立即反映新依赖与新行数", async () => {
  const root = makeTmp("dg-v2-inc-")
  mkdirSync(join(root, "src"), { recursive: true })
  const lib = join(root, "src/lib.mjs")
  const caller = join(root, "src/caller.mjs")
  writeFileSync(lib, "export const V = 1\n")
  writeFileSync(caller, "export const X = 2\n")
  const oldTime = new Date(Date.now() - 120_000)
  utimesSync(lib, oldTime, oldTime)
  utimesSync(caller, oldTime, oldTime)

  const imp1 = await queryImpact(root, "src/lib.mjs")
  assert.ok(imp1.includes("受影响源码 0 档"), `初次未引用时受影响源码为 0：${imp1}`)

  writeFileSync(caller, "import { V } from './lib.mjs'\nexport const X = V + 1\n// extra line\n")
  const newTime = new Date(Date.now() + 10_000)
  utimesSync(caller, newTime, newTime)

  const imp2 = await queryImpact(root, "src/lib.mjs")
  assert.ok(imp2.includes("受影响源码 1 档"), `改写后应自动反映受影响源码 1 档：${imp2}`)
  assert.ok(imp2.includes("src/caller.mjs (4 行)") || imp2.includes("src/caller.mjs (3 行)"), `应反映新行数：${imp2}`)
})

test("Planning next moves 主动护栏：未读完关键设计档与上游源码时自动点名注入，整档 read 后自动消除", async () => {
  const root = makeTmp("dg-v2-guard-")
  mkdirSync(join(root, "src"), { recursive: true })
  mkdirSync(join(root, "docs/design"), { recursive: true })
  writeFileSync(join(root, "src/core.mjs"), "export function doCore() { return 1 }\n")
  writeFileSync(join(root, "src/entry.mjs"), "import { doCore } from './core.mjs'\nexport function main() { return doCore() }\n")
  writeFileSync(join(root, "docs/design/CORE.md"), "# Core 设计\n\n主逻辑位于 `src/core.mjs`。\n")

  const capturedPrompts = []
  const chatFn = async (_provider, { messages }) => {
    capturedPrompts.push(String(messages.at(-1)?.content ?? ""))
    return { content: "1. 先整档读完设计档与上游入口。", usage: { inputTokens: 10, outputTokens: 10 } }
  }
  const agent = {
    cwd: root,
    provider: { name: "test-provider", model: "test-model", apiKey: "k", baseUrl: "http://localhost" },
    history: [{ messages: [{ role: "user", content: "修改 doCore 的行为" }] }],
    _graphReadingPack: [],
    _contextState: { pendingInjects: [] },
  }

  // 工具执行 context 时自动把必读包写入 agent._graphReadingPack
  await repoGraphTool.execute({ action: "context", target: root, query: "src/core.mjs" }, { agent })
  assert.ok(agent._graphReadingPack.length >= 2, "context 调用后应登记 _graphReadingPack")

  const state = createPlanningState()
  // 模拟模型仅切片读了 src/core.mjs（未整档 read，也没读设计档和 entry.mjs）
  recordPlanningTurnOutcome(state, {
    cwd: root,
    results: [
      { toolCall: { name: "read", arguments: JSON.stringify({ path: "src/core.mjs", offset: 1, limit: 1 }) }, result: "1|export function doCore() { return 1 }\n... (1 more lines)" },
    ],
  })

  await runPlanningStep(agent, {
    trigger: "interval",
    cfg: { enabled: true, intervalTurns: 3, model: "same" },
    state,
    systemPrompt: "sys",
    toolSchemas: [],
    toolByName: new Map(),
    callbacks: {},
    turn: 1,
    input: "修改 doCore 的行为",
    chatFn,
  })

  const prompt1 = capturedPrompts.at(-1)
  assert.ok(prompt1.includes("图谱必读核对"), `规划步应注入图谱必读核对：${prompt1}`)
  assert.ok(prompt1.includes("docs/design/CORE.md"), `应点名未读设计档：${prompt1}`)
  assert.ok(prompt1.includes("src/entry.mjs"), `应点名未读上游调用方：${prompt1}`)

  // 即使模型完全没调过 doc_graph（清空 _graphReadingPack），仅靠 touchedCodeFiles 护栏依然自动点名
  agent._graphReadingPack = []
  await runPlanningStep(agent, {
    trigger: "interval",
    cfg: { enabled: true, intervalTurns: 3, model: "same" },
    state,
    systemPrompt: "sys",
    toolSchemas: [],
    toolByName: new Map(),
    callbacks: {},
    turn: 2,
    input: "修改 doCore 的行为",
    chatFn,
  })
  const promptAuto = capturedPrompts.at(-1)
  assert.ok(promptAuto.includes("图谱必读核对"), `未调 doc_graph 时主动护栏仍须触发：${promptAuto}`)
  assert.ok(promptAuto.includes("docs/design/CORE.md"), `主动护栏须点名未读设计档：${promptAuto}`)
  assert.ok(promptAuto.includes("src/entry.mjs"), `主动护栏须点名未读上游调用方：${promptAuto}`)

  // 模拟模型整档读完设计档、core.mjs 和 entry.mjs
  recordPlanningTurnOutcome(state, {
    cwd: root,
    results: [
      { toolCall: { name: "read", arguments: JSON.stringify({ path: "docs/design/CORE.md" }) }, result: "1|# Core 设计" },
      { toolCall: { name: "read", arguments: JSON.stringify({ path: "src/core.mjs" }) }, result: "1|export function doCore() { return 1 }" },
      { toolCall: { name: "read", arguments: JSON.stringify({ path: "src/entry.mjs" }) }, result: "1|import { doCore } from './core.mjs'" },
    ],
  })

  const checkAfter = await getMissingReadingPack(root, {
    targetFiles: [...state.touchedCodeFiles],
    fullReadFiles: state.fullReadFiles,
    pinnedPack: agent._graphReadingPack,
  })
  assert.equal(checkAfter, null, "全部整档读完后应返回 null 彻底消警")

  await runPlanningStep(agent, {
    trigger: "interval",
    cfg: { enabled: true, intervalTurns: 3, model: "same" },
    state,
    systemPrompt: "sys",
    toolSchemas: [],
    toolByName: new Map(),
    callbacks: {},
    turn: 3,
    input: "修改 doCore 的行为",
    chatFn,
  })
  const prompt2 = capturedPrompts.at(-1)
  assert.ok(!prompt2.includes("图谱必读核对"), `全部整档读完后不应再触发图谱预警：${prompt2}`)
})

test("Monorepo workspace 包名 + tsconfig paths 别名 + C# global using 与 delegate 精准建边", async () => {
  // 1. JS/TS monorepo workspace + tsconfig paths
  const mono = makeTmp("dg-v2-mono-")
  mkdirSync(join(mono, "packages/core/src"), { recursive: true })
  mkdirSync(join(mono, "apps/web/src/utils"), { recursive: true })
  writeFileSync(join(mono, "packages/core/package.json"), JSON.stringify({
    name: "@acme/core",
    exports: { ".": "./src/index.ts", "./*": "./src/*" },
  }))
  writeFileSync(join(mono, "tsconfig.json"), `{
    // JSONC comment
    "compilerOptions": { "baseUrl": ".", "paths": { "@/*": ["apps/web/src/*"], } }
  }`)
  writeFileSync(join(mono, "packages/core/src/index.ts"), "export function bootCore() { return 1 }\n")
  writeFileSync(join(mono, "packages/core/src/auth.ts"), "export function verifyToken() { return true }\n")
  writeFileSync(join(mono, "apps/web/src/utils/fmt.ts"), "export function fmtDate() { return '' }\n")
  writeFileSync(join(mono, "apps/web/src/main.ts"), [
    "import { bootCore } from '@acme/core'",
    "import { verifyToken } from '@acme/core/auth.ts'",
    "import { fmtDate } from '@/utils/fmt'",
    "export const ok = [bootCore(), verifyToken(), fmtDate()]",
  ].join("\n"))

  const impCore = await queryImpact(mono, "packages/core/src/index.ts", { depth: 1 })
  assert.ok(impCore.includes("apps/web/src/main.ts"), `workspace 裸包导入须命中：${impCore}`)
  const impAuth = await queryImpact(mono, "packages/core/src/auth.ts", { depth: 1 })
  assert.ok(impAuth.includes("apps/web/src/main.ts"), `workspace 子路径导入须命中：${impAuth}`)
  const impFmt = await queryImpact(mono, "apps/web/src/utils/fmt.ts", { depth: 1 })
  assert.ok(impFmt.includes("apps/web/src/main.ts"), `tsconfig @/* 路径别名须命中：${impFmt}`)

  // 2. C# global using + delegate
  const cs = makeTmp("dg-v2-cs-global-")
  mkdirSync(join(cs, "App"), { recursive: true })
  mkdirSync(join(cs, "Core"), { recursive: true })
  writeFileSync(join(cs, "Core/Events.cs"), "namespace Demo.Core;\npublic delegate void EventCallback(string msg);\n")
  writeFileSync(join(cs, "App/GlobalUsings.cs"), "global using Demo.Core;\n")
  writeFileSync(join(cs, "App/Handler.cs"), "namespace Demo.App;\npublic class Handler { public EventCallback OnEvent; }\n")
  const csCtx = await queryContextPack(cs, "EventCallback")
  assert.equal(csCtx.target, "Core/Events.cs")
  assert.ok(csCtx.callers.some((c) => c.path === "App/Handler.cs"), `C# global using + delegate 须命中：${csCtx.text}`)
})

test("Turn 0 开局预热 + grep 结果提取 + 规划注回执行轮直透未读清单（防转述丢失）", async () => {
  const root = makeTmp("dg-v2-t0-")
  mkdirSync(join(root, "src"), { recursive: true })
  mkdirSync(join(root, "docs/design"), { recursive: true })
  writeFileSync(join(root, "src/scheduler.mjs"), "export function scheduleNextJob() { return 1 }\n")
  writeFileSync(join(root, "src/runner.mjs"), "import { scheduleNextJob } from './scheduler.mjs'\nexport function run() { return scheduleNextJob() }\n")
  writeFileSync(join(root, "docs/design/SCHEDULER.md"), "# Scheduler 设计\n\n实现在 `src/scheduler.mjs`。\n")

  // Turn 0 直接从用户输入里的符号名预热必读包
  const t0Pack = await getTurnZeroGraphPack(root, "帮我修复 `scheduleNextJob` 重复调度的问题")
  assert.ok(t0Pack, "Turn 0 须能从用户输入提取符号并命中必读包")
  assert.ok(t0Pack.missingDocs.some((d) => d.path === "docs/design/SCHEDULER.md"))
  assert.ok(t0Pack.missingCallers.some((c) => c.path === "src/runner.mjs"))

  const capturedPrompts = []
  const agent = {
    cwd: root,
    provider: { name: "test-provider", model: "test-model", apiKey: "k", baseUrl: "http://localhost" },
    history: [{ messages: [{ role: "user", content: "帮我修复 scheduleNextJob 重复调度的问题" }] }],
    _contextState: { pendingInjects: [] },
  }
  const state = createPlanningState()
  await runPlanningStep(agent, {
    trigger: "start",
    cfg: { enabled: true, intervalTurns: 3, model: "same" },
    state,
    systemPrompt: "sys",
    toolSchemas: [],
    toolByName: new Map(),
    callbacks: {},
    turn: 0,
    input: "帮我修复 scheduleNextJob 重复调度的问题",
    // 故意让规划模型只回一句笼统的话（不提具体文件路径），验证直透清单补位
    chatFn: async (_provider, { messages }) => {
      capturedPrompts.push(String(messages.at(-1)?.content ?? ""))
      return { content: "1. 先读一下相关代码再修改。", usage: { inputTokens: 10, outputTokens: 10 } }
    },
  })

  assert.ok(capturedPrompts[0].includes("docs/design/SCHEDULER.md"), "Turn 0 规划提示须带图谱必读设计档")
  const injected = String(agent._pendingInject?.at(-1)?.content ?? "")
  assert.ok(injected.includes("图谱未读必读清单"), `规划摘要省略路径时须在 pushInject 直透：${injected}`)
  assert.ok(injected.includes("docs/design/SCHEDULER.md"), `直透须含设计档：${injected}`)
  assert.ok(injected.includes("src/runner.mjs"), `直透须含上游调用方：${injected}`)

  // grep 全仓返回（未传 path 参数）也能把命中源码记入 touchedCodeFiles
  const state2 = createPlanningState()
  recordPlanningTurnOutcome(state2, {
    cwd: root,
    results: [
      { toolCall: { name: "grep", arguments: JSON.stringify({ pattern: "scheduleNextJob" }) }, result: "src/scheduler.mjs:1:export function scheduleNextJob() { return 1 }\n" },
    ],
  })
  assert.ok(state2.touchedCodeFiles.has("src/scheduler.mjs"), "grep 返回的源码路径须进入 touchedCodeFiles")
})

test("dispatch-run 工具边界软提示：子代理/短任务改源码时一次性提醒未读设计档与 1 跳上游，去重且整档 read 后不打扰", async () => {
  const root = makeTmp("dg-v2-dispatch-")
  mkdirSync(join(root, "src"), { recursive: true })
  mkdirSync(join(root, "docs/design"), { recursive: true })
  writeFileSync(join(root, "src/core.mjs"), "export function calc() { return 1 }\n")
  writeFileSync(join(root, "src/app.mjs"), "import { calc } from './core.mjs'\nexport const v = calc()\n")
  writeFileSync(join(root, "docs/design/CORE.md"), "# Core 设计\n\n核心计算在 `src/core.mjs`。\n")

  const agent = { cwd: root }
  // 模拟 depth=1 子代理（无 Planning next moves）直接 edit src/core.mjs
  const res1 = await runPreparedItem(
    { toolCall: { id: "tc1", name: "edit", arguments: "{}" }, tool: editTool, args: { path: "src/core.mjs", old_string: "return 1", new_string: "return 2" } },
    agent, 1, null, {},
  )
  assert.equal(res1.ok, true)
  assert.ok(res1.result.includes("[repo_graph 提醒]"), `未读设计档/上游时改码须附轻提示：${res1.result}`)
  assert.ok(res1.result.includes("docs/design/CORE.md"), `轻提示须点名设计档：${res1.result}`)
  assert.ok(res1.result.includes("src/app.mjs"), `轻提示须点名 1 跳上游：${res1.result}`)

  // 第二次再改同一文件，同一路径会话内已提醒过 ⇒ 不重复刷屏
  const res2 = await runPreparedItem(
    { toolCall: { id: "tc2", name: "edit", arguments: "{}" }, tool: editTool, args: { path: "src/core.mjs", old_string: "return 2", new_string: "return 3" } },
    agent, 1, null, {},
  )
  assert.equal(res2.ok, true)
  assert.ok(!res2.result.includes("[repo_graph 提醒]"), `同一路径同会话不应重复刷屏：${res2.result}`)

  // 新会话若先整档 read 了设计档与上游，再改码 ⇒ 零提示
  const agentReadFirst = { cwd: root }
  await runPreparedItem({ toolCall: { id: "r1", name: "read", arguments: "{}" }, tool: readTool, args: { path: "docs/design/CORE.md" } }, agentReadFirst, 1, null, {})
  await runPreparedItem({ toolCall: { id: "r2", name: "read", arguments: "{}" }, tool: readTool, args: { path: "src/app.mjs" } }, agentReadFirst, 1, null, {})
  const res3 = await runPreparedItem(
    { toolCall: { id: "tc3", name: "edit", arguments: "{}" }, tool: editTool, args: { path: "src/core.mjs", old_string: "return 3", new_string: "return 4" } },
    agentReadFirst, 1, null, {},
  )
  assert.equal(res3.ok, true)
  assert.ok(!res3.result.includes("[repo_graph 提醒]"), `先整档读完设计档与上游后不应再提示：${res3.result}`)
})

test("工具收敛验证：peek 与 repo_outline 已退场，repo_graph outline 覆盖批量文档大纲/按节抽取/代码顶层签名，sessionOutlineOf 切到 repo_graph", async () => {
  // 1. builtinTools 与 assembleBuiltinTools 不再暴露 peek 与 repo_outline
  assert.ok(!builtinTools.some((t) => t.name === "peek"), "builtinTools 不得再含 peek")
  assert.ok(!builtinTools.some((t) => t.name === "repo_outline"), "builtinTools 不得再含 repo_outline")

  const root = makeTmp("dg-v2-outline-")
  mkdirSync(join(root, "docs/design"), { recursive: true })
  mkdirSync(join(root, "docs/batches"), { recursive: true })
  mkdirSync(join(root, "src"), { recursive: true })
  writeFileSync(join(root, "docs/design/ALPHA.md"), [
    "# Alpha 设计",
    "这是首句概述。",
    "",
    "## 1. 架构分层",
    "| 模块 | 职责 |",
    "|---|---|",
    "| core | 调度 |",
    "",
    "## 2. 边界约束",
    "绝不能静默降级。",
  ].join("\n"))
  writeFileSync(join(root, "docs/batches/2026-11-28-temp.md"), "# 临时批档\n\n## 1. 架构分层\n\n批档正文。\n")
  writeFileSync(join(root, "src/worker.mjs"), [
    "export function startWorker(cfg) {",
    "  const secretBody = 'do-not-slice-me'",
    "  return [cfg, secretBody]",
    "}",
    "export class WorkerPool {}",
  ].join("\n"))
  writeFileSync(join(root, "src/index.mjs"), "import { startWorker } from './worker.mjs'\nexport const run = () => startWorker({})\n")

  const assembled = await assembleBuiltinTools({ memory: null, cwd: root })
  assert.ok(!assembled.some((t) => t.name === "peek"), "assembleBuiltinTools 不得再含 peek")
  assert.ok(!assembled.some((t) => t.name === "repo_outline"), "assembleBuiltinTools 不得再含 repo_outline")

  // 2. outline 批量扫文档大纲（默认排除过程批档）
  const docOutline = await repoGraphTool.execute({ action: "outline", target: root, glob: "docs/**/*.md" }, { agent: { cwd: root } })
  assert.ok(docOutline.includes("docs/design/ALPHA.md"), `大纲须含设计档：${docOutline}`)
  assert.ok(docOutline.includes("# Alpha 设计"), `大纲须含 H1 标题：${docOutline}`)
  assert.ok(docOutline.includes("## 1. 架构分层"), `大纲须含 H2 标题：${docOutline}`)
  assert.ok(docOutline.includes("table: 模块 | 职责"), `大纲须含表头：${docOutline}`)
  assert.ok(!docOutline.includes("2026-11-28-temp.md"), `默认须排除过程批档：${docOutline}`)
  assert.ok(docOutline.includes("excluded by default"), `须提示排除了过程批档：${docOutline}`)

  // 3. outline 传 paths/glob + query 按标题抽节
  const sec = await repoGraphTool.execute({ action: "outline", target: root, glob: "docs/**/*.md", query: "边界约束" }, { agent: { cwd: root } })
  assert.ok(sec.includes("绝不能静默降级"), `按标题抽节须返回节正文：${sec}`)
  assert.ok(!sec.includes("2026-11-28-temp.md"), "抽节默认也排除过程批档")

  // 4. outline 扫源码仅输出顶层导出签名目录，不切源码函数体
  const codeOutline = await repoGraphTool.execute({ action: "outline", target: root, paths: ["src/worker.mjs"] }, { agent: { cwd: root } })
  assert.ok(codeOutline.includes("export function startWorker"), `须列顶层导出函数签名：${codeOutline}`)
  assert.ok(codeOutline.includes("export class WorkerPool"), `须列顶层导出类签名：${codeOutline}`)
  assert.ok(!codeOutline.includes("do-not-slice-me"), `不得切片返回源码函数体：${codeOutline}`)
  assert.ok(codeOutline.includes("`read` 整档读入"), `须引导用完整 read 读源码：${codeOutline}`)

  // 5. sessionOutlineOf 直接由 repo_graph 紧凑 overview 驱动（零 memory 依赖）
  const startupOutline = await sessionOutlineOf({ cwd: root, memory: null })
  assert.ok(startupOutline && startupOutline.includes("[Repo Overview]"), `sessionOutlineOf 须返回 repo_graph 紧凑概览：${startupOutline}`)
  assert.ok(startupOutline.includes("src/worker.mjs"), `启动概览须含源码入口：${startupOutline}`)
})

test("实盘三项体验修复：多候选自动优先展开、outline 大批量自适应紧凑 H1-H2、多项目父工作区自动落子仓", async () => {
  // 1. 同名 design + requirements 多候选：context 不再拒回，自动展开 design 并附其他同名候选
  const dupRoot = makeTmp("dg-v2-dup-")
  mkdirSync(join(dupRoot, "docs/core/design"), { recursive: true })
  mkdirSync(join(dupRoot, "docs/core/requirements"), { recursive: true })
  writeFileSync(join(dupRoot, "docs/core/design/FEATURE.md"), "# Feature 设计\n\n实现说明。\n")
  writeFileSync(join(dupRoot, "docs/core/requirements/FEATURE.md"), "# Feature 需求\n\n目标约束。\n")

  const dupRes = await queryContextPack(dupRoot, "FEATURE.md")
  assert.equal(dupRes.ok, true, "同名 design + requirements 必须直接展开而非拒回")
  assert.equal(dupRes.target, "docs/core/design/FEATURE.md", "优先展开 design 档")
  assert.ok(dupRes.text.includes("其他同名候选"), `输出须提示其他同名候选：${dupRes.text}`)
  assert.ok(dupRes.text.includes("docs/core/requirements/FEATURE.md"), `须在配对/候选中列出 requirements 档：${dupRes.text}`)

  // 2. outline 大批量（20 档）自动切紧凑 H1-H2，默认 maxFiles=80 一次扫完且过滤 H3/长导语
  const batchRoot = makeTmp("dg-v2-big-outline-")
  mkdirSync(join(batchRoot, "docs/design"), { recursive: true })
  for (let i = 1; i <= 20; i++) {
    writeFileSync(join(batchRoot, `docs/design/DOC-${String(i).padStart(2, "0")}.md`), [
      `# Doc ${i}`,
      "非常长的首句导语不应该在大批量紧凑模式下占用大量上下文空间。",
      "## 1. 主节",
      "### 1.1 子子节不该出现在紧凑模式",
      "正文。",
    ].join("\n"))
  }
  const bigOut = await repoGraphTool.execute({ action: "outline", target: batchRoot, glob: "docs/design/*.md" }, { agent: { cwd: batchRoot } })
  assert.ok(bigOut.includes("扫描 20 档"), `20 档须一次扫完：${bigOut.slice(0, 200)}`)
  assert.ok(bigOut.includes("H1-H2 紧凑"), `>15 档须自动切紧凑 H1-H2：${bigOut.slice(0, 200)}`)
  assert.ok(!bigOut.includes("### 1.1 子子节不该出现在紧凑模式"), "紧凑 H1-H2 不得展开 H3")
  assert.ok(!bigOut.includes("非常长的首句导语"), "紧凑模式不得带长导语")

  // 显式传 depth=1 只出 H1
  const h1Only = await repoGraphTool.execute({ action: "outline", target: batchRoot, paths: ["docs/design/DOC-01.md"], depth: 1 }, { agent: { cwd: batchRoot } })
  assert.ok(h1Only.includes("# Doc 1"), "depth=1 须保留 H1")
  assert.ok(!h1Only.includes("## 1. 主节"), "depth=1 不得出 H2")

  // 3. 多项目父工作区（cwd = parentWs，子仓 subproj 含 PROJECT-MANIFEST.json）
  const parentWs = makeTmp("dg-v2-multi-ws-")
  const sub = join(parentWs, "myrepo")
  mkdirSync(join(sub, "src"), { recursive: true })
  mkdirSync(join(sub, "docs/design"), { recursive: true })
  writeFileSync(join(sub, "PROJECT-MANIFEST.json"), JSON.stringify({ version: 1, phase: "initial-dev" }))
  writeFileSync(join(sub, "src/engine.mjs"), "export function bootEngine() { return 1 }\n")
  writeFileSync(join(sub, "src/cli.mjs"), "import { bootEngine } from './engine.mjs'\nexport const r = bootEngine()\n")
  writeFileSync(join(sub, "docs/design/ENGINE.md"), "# Engine 设计\n\n核心在 `src/engine.mjs`。\n")

  // 3a. sessionOutlineOf 在父工作区自动列子仓而非空白
  const wsOutline = await sessionOutlineOf({ cwd: parentWs, memory: null })
  assert.ok(wsOutline.includes("Multi-Repo Workspace") && wsOutline.includes("myrepo"), `父工作区启动大纲须列子仓：${wsOutline}`)

  // 3b. Turn 0 预热在父工作区下自动落到子仓 myrepo
  const wsT0 = await getTurnZeroGraphPack(parentWs, "修复 myrepo 里 `bootEngine` 的问题")
  assert.ok(wsT0, "父工作区 Turn 0 须自动落子仓命中")
  assert.ok(wsT0.missingDocs.some((d) => d.path === "myrepo/docs/design/ENGINE.md"), `路径须折回工作区相对路径：${JSON.stringify(wsT0)}`)
  assert.ok(wsT0.missingCallers.some((c) => c.path === "myrepo/src/cli.mjs"), `上游须折回工作区相对路径：${JSON.stringify(wsT0)}`)

  // 3c. dispatch-run 在父工作区下改子仓源码自动触发 [repo_graph 提醒]
  const wsAgent = { cwd: parentWs }
  const wsEdit = await runPreparedItem(
    { toolCall: { id: "ws1", name: "edit", arguments: "{}" }, tool: editTool, args: { path: join(sub, "src/engine.mjs"), old_string: "return 1", new_string: "return 2" } },
    wsAgent, 1, null, {},
  )
  assert.equal(wsEdit.ok, true)
  assert.ok(wsEdit.result.includes("[repo_graph 提醒]"), `父工作区改子仓源码须触发提醒：${wsEdit.result}`)
  assert.ok(wsEdit.result.includes("myrepo/docs/design/ENGINE.md"), `提醒须指向子仓设计档：${wsEdit.result}`)
  assert.ok(wsEdit.result.includes("myrepo/src/cli.mjs"), `提醒须指向子仓上游：${wsEdit.result}`)

  // 3d. 未传 target 但 query 含子仓路径时，repo_graph(context) 自动落子仓
  const wsCtx = await repoGraphTool.execute({ action: "context", query: "myrepo/src/engine.mjs" }, { agent: { cwd: parentWs } })
  assert.ok(wsCtx.includes("docs/design/ENGINE.md") && wsCtx.includes("src/cli.mjs"), `未传 target 时子仓路径须自动落仓：${wsCtx}`)
})

test("slot-96 回归修复：文档归属防大档/1跳引用污染、护栏防滚雪球BFS、提醒上限与异步消化轮继承会话已读状态", async () => {
  // 1. 文档归属排序与 readingPack 边界：模块同源 PROVIDER.md 须压过顺口提符号的 700 行综合大档，且 1 跳 doc-cites 不进 readingPack
  const docRankRoot = makeTmp("dg-v2-docrank-")
  mkdirSync(join(docRankRoot, "thincoder-core/provider"), { recursive: true })
  mkdirSync(join(docRankRoot, "docs/core/design"), { recursive: true })
  mkdirSync(join(docRankRoot, "docs/core/requirements"), { recursive: true })
  writeFileSync(join(docRankRoot, "thincoder-core/provider/list-models.mjs"), "export function listModels() { return [] }\n")
  writeFileSync(join(docRankRoot, "docs/core/requirements/PROVIDER.md"), "# Provider 需求\n\n须提供 `listModels` 接口。\n")
  writeFileSync(join(docRankRoot, "docs/core/design/PROVIDER.md"), "# Provider 设计\n\n相邻设计档：`docs/core/design/CONTEXT-COMPACTION.md`。\n实现导出 `listModels`。\n")
  const filler = Array.from({ length: 680 }, (_, i) => `说明行 ${i}`).join("\n")
  writeFileSync(
    join(docRankRoot, "docs/core/design/CONTEXT-COMPACTION.md"),
    `# Context Compaction 设计\n\n关联文档：\`docs/core/design/ADVISOR-GUARDS.md\`。\n顺带提及 \`listModels\`。\n${filler}\n`,
  )
  writeFileSync(join(docRankRoot, "docs/core/design/ADVISOR-GUARDS.md"), "# Advisor Guards 设计\n\n评审防线说明。\n")

  const rankRes = await queryContextPack(docRankRoot, "thincoder-core/provider/list-models.mjs")
  assert.equal(rankRes.ok, true)
  assert.equal(rankRes.docs[0]?.path, "docs/core/design/PROVIDER.md", `同源设计档应排第 1，实际：${rankRes.docs.map((d) => d.path).join(", ")}`)
  assert.equal(rankRes.docs[1]?.path, "docs/core/requirements/PROVIDER.md", `配对需求档应排第 2，实际：${rankRes.docs.map((d) => d.path).join(", ")}`)
  const packDocPaths = rankRes.readingPack.filter((x) => x.role === "doc").map((x) => x.path)
  assert.ok(packDocPaths.includes("docs/core/design/PROVIDER.md"), "readingPack 须含同源设计档")
  assert.ok(packDocPaths.includes("docs/core/requirements/PROVIDER.md"), "readingPack 须含同主题需求档")
  assert.ok(!packDocPaths.includes("docs/core/design/CONTEXT-COMPACTION.md"), `超长弱关联大档不得进强制 readingPack：${packDocPaths}`)
  assert.ok(!packDocPaths.includes("docs/core/design/ADVISOR-GUARDS.md"), `1 跳 doc-cites 不得进强制 readingPack：${packDocPaths}`)

  // 2. 彻底斩断滚雪球 BFS：链式调用 a <- b <- c <- d，补读护栏点名的 b 后绝不继续扩散催读 c / d
  const bfsRoot = makeTmp("dg-v2-nobfs-")
  mkdirSync(join(bfsRoot, "src/mod"), { recursive: true })
  mkdirSync(join(bfsRoot, "docs/design"), { recursive: true })
  writeFileSync(join(bfsRoot, "src/mod/a.mjs"), "export function fnA() { return 1 }\n")
  writeFileSync(join(bfsRoot, "src/mod/sib.mjs"), "export function fnSib() { return 2 }\n")
  writeFileSync(join(bfsRoot, "src/mod/b.mjs"), "import { fnA } from './a.mjs'\nimport { fnSib } from './sib.mjs'\nexport function fnB() { return fnA() + fnSib() }\n")
  writeFileSync(join(bfsRoot, "src/mod/c.mjs"), "import { fnB } from './b.mjs'\nexport function fnC() { return fnB() }\n")
  writeFileSync(join(bfsRoot, "src/mod/d.mjs"), "import { fnC } from './c.mjs'\nexport function fnD() { return fnC() }\n")
  writeFileSync(join(bfsRoot, "docs/design/A.md"), "# A 设计\n\n核心在 `src/mod/a.mjs`。\n")
  writeFileSync(join(bfsRoot, "docs/design/C.md"), "# C 设计\n\n核心在 `src/mod/c.mjs`。\n")

  const captured = []
  const chatFn = async (_p, { messages }) => {
    captured.push(String(messages.at(-1)?.content ?? ""))
    return { content: "1. 按计划继续。", usage: { inputTokens: 10, outputTokens: 10 } }
  }
  const bfsAgent = {
    cwd: bfsRoot,
    provider: { name: "test", model: "m", apiKey: "k", baseUrl: "http://localhost" },
    history: [{ messages: [{ role: "user", content: "修改 fnA" }] }],
    _graphReadingPack: [],
    _graphFullReadFiles: new Set(),
    _contextState: { pendingInjects: [] },
  }
  await repoGraphTool.execute({ action: "context", target: bfsRoot, query: "src/mod/a.mjs" }, { agent: bfsAgent })
  const bfsState = createPlanningState()
  recordPlanningTurnOutcome(bfsState, {
    cwd: bfsRoot,
    results: [
      { toolCall: { name: "repo_graph", arguments: JSON.stringify({ action: "context", query: "src/mod/a.mjs" }) }, result: "ok" },
      { toolCall: { name: "read", arguments: JSON.stringify({ path: "src/mod/a.mjs" }) }, result: "full" },
    ],
  })

  // 第 1 轮规划：应点名 A.md、b.mjs、sib.mjs
  await runPlanningStep(bfsAgent, {
    trigger: "interval", cfg: { enabled: true, intervalTurns: 2, model: "same" },
    state: bfsState, systemPrompt: "sys", toolSchemas: [], toolByName: new Map(), callbacks: {}, turn: 1, input: "修改 fnA", chatFn,
  })
  assert.ok(captured.at(-1).includes("src/mod/b.mjs"), `首轮应点名直接上游 b.mjs：${captured.at(-1)}`)

  // 模型听话补读 A.md、b.mjs 和 sib.mjs —— b.mjs 不得反向进入 touchedCodeFiles 触发 c.mjs / d.mjs 雪崩！
  recordPlanningTurnOutcome(bfsState, {
    cwd: bfsRoot,
    results: [
      { toolCall: { name: "read", arguments: JSON.stringify({ path: "docs/design/A.md" }) }, result: "full" },
      { toolCall: { name: "read", arguments: JSON.stringify({ path: "src/mod/b.mjs" }) }, result: "full" },
      { toolCall: { name: "read", arguments: JSON.stringify({ path: "src/mod/sib.mjs" }) }, result: "full" },
    ],
  })
  assert.ok(!bfsState.touchedCodeFiles.has("src/mod/b.mjs"), "护栏建议顺带补读的 b.mjs 不得反向加入 touchedCodeFiles")

  await runPlanningStep(bfsAgent, {
    trigger: "interval", cfg: { enabled: true, intervalTurns: 2, model: "same" },
    state: bfsState, systemPrompt: "sys", toolSchemas: [], toolByName: new Map(), callbacks: {}, turn: 2, input: "修改 fnA", chatFn,
  })
  const afterReadPrompt = captured.at(-1)
  assert.ok(!afterReadPrompt.includes("图谱必读核对"), `补读完 b.mjs 后应彻底消警，不得扩散到 c.mjs/d.mjs：${afterReadPrompt}`)
  assert.ok(!afterReadPrompt.includes("src/mod/c.mjs"), `绝不能滚雪球催读 2 跳上游 c.mjs：${afterReadPrompt}`)

  // 3. 异步消化轮（新 createPlanningState）继承会话级 agent._graphFullReadFiles，不误报「未核原有文档」，且改码后不催读 sibling，评审文案无 peek
  const asyncAgent = {
    cwd: bfsRoot,
    provider: { name: "test", model: "m", apiKey: "k", baseUrl: "http://localhost" },
    history: [{ messages: [{ role: "user", content: "修改 fnA" }] }],
    _graphReadingPack: [{ path: "src/mod/sib.mjs", lines: 1, role: "sibling" }],
    _graphFullReadFiles: new Set(["docs/design/a.md", "src/mod/a.mjs"]),
    _contextState: { pendingInjects: [] },
  }
  const asyncState = createPlanningState({ advisorReviewTypes: ["code"] })
  // 异步消化轮里直接根据评审改了两行源码，本轮 state.hasReadDocs 原本是 false
  recordPlanningTurnOutcome(asyncState, {
    cwd: bfsRoot,
    results: [
      { toolCall: { name: "edit", arguments: JSON.stringify({ path: "src/mod/a.mjs", old_string: "1", new_string: "2" }) }, result: "ok" },
    ],
  })
  await runPlanningStep(asyncAgent, {
    trigger: "advisor", cfg: { enabled: true, intervalTurns: 2, model: "same", autoTurn: true },
    state: asyncState, systemPrompt: "sys", toolSchemas: [], toolByName: new Map(), callbacks: {}, turn: 1, input: "", chatFn,
  })
  const advisorPrompt = captured.at(-1)
  assert.ok(!advisorPrompt.includes("未核原有文档即改源码提醒"), `会话已整档读过文档，异步消化轮不得误报：${advisorPrompt}`)
  assert.ok(!advisorPrompt.includes("未完整读码即动笔预警"), `会话已整档读过源码，异步消化轮不得误报：${advisorPrompt}`)
  assert.ok(!advisorPrompt.includes("同级编排模块"), `改码/评审阶段不得再催读同级兄弟模块：${advisorPrompt}`)
  assert.ok(!advisorPrompt.includes("`peek`"), `评审专项提示不得残留已退场工具 peek：${advisorPrompt}`)
  assert.ok(advisorPrompt.includes("`repo_graph`"), `评审专项提示应指引使用 repo_graph：${advisorPrompt}`)

  // 4. 同一未读路径最多提醒 2 次，第 3 次规划步不再无限复读
  const capState = createPlanningState()
  recordPlanningTurnOutcome(capState, {
    cwd: bfsRoot,
    results: [{ toolCall: { name: "read", arguments: JSON.stringify({ path: "src/mod/a.mjs" }) }, result: "full" }],
  })
  const capAgent = {
    cwd: bfsRoot,
    provider: { name: "test", model: "m", apiKey: "k", baseUrl: "http://localhost" },
    history: [{ messages: [{ role: "user", content: "修改 fnA" }] }],
    _graphReadingPack: [],
    _graphFullReadFiles: new Set(),
    _contextState: { pendingInjects: [] },
  }
  await runPlanningStep(capAgent, { trigger: "interval", cfg: { enabled: true, intervalTurns: 2, model: "same" }, state: capState, systemPrompt: "sys", toolSchemas: [], toolByName: new Map(), callbacks: {}, turn: 1, input: "修改 fnA", chatFn })
  assert.ok(captured.at(-1).includes("src/mod/b.mjs"), "第 1 次应提醒")
  await runPlanningStep(capAgent, { trigger: "interval", cfg: { enabled: true, intervalTurns: 2, model: "same" }, state: capState, systemPrompt: "sys", toolSchemas: [], toolByName: new Map(), callbacks: {}, turn: 2, input: "修改 fnA", chatFn })
  assert.ok(captured.at(-1).includes("src/mod/b.mjs"), "第 2 次应提醒")
  await runPlanningStep(capAgent, { trigger: "interval", cfg: { enabled: true, intervalTurns: 2, model: "same" }, state: capState, systemPrompt: "sys", toolSchemas: [], toolByName: new Map(), callbacks: {}, turn: 3, input: "修改 fnA", chatFn })
  assert.ok(!captured.at(-1).includes("图谱必读核对"), `满 2 次上限后第 3 次应静默不再复读：${captured.at(-1)}`)
})

test("slot-97 回归修复：节拍=4、续跑继承状态与会话已读防误报切片、测试不算probe、test/rtm与bench降噪、apply_patch单非空锚、多仓advisor对齐", async () => {
  // 1. 默认节拍 = 4
  assert.equal(PLANNING_DEFAULTS.intervalTurns, 4, "默认规划步节拍应为 4")

  // 2. 常规测试/构建/git 只读命令不计入外部排障 probe
  assert.equal(isRoutineVerificationCommand("cd D:\\teamcode\\thincoder; node --test test/integration/tiny-mode.test.mjs"), true)
  assert.equal(isRoutineVerificationCommand("npm test"), true)
  assert.equal(isRoutineVerificationCommand("git status --short"), true)
  assert.equal(isRoutineVerificationCommand("nvidia-smi"), false)
  assert.equal(isDiagnosticProbeCall({ toolCall: { name: "bash", arguments: JSON.stringify({ command: "node --test a.test.mjs" }) } }), false)
  assert.equal(isDiagnosticProbeCall({ toolCall: { name: "bash", arguments: JSON.stringify({ command: "curl -v http://127.0.0.1:8080/health" }) } }), true)

  // 3. isKeyhole 对照会话级 agent._graphFullReadFiles + 撞帽续跑状态继承 + 偏航提示节流
  const s1 = createPlanningState()
  s1.mutatedCodeFiles = true
  s1.guardSuggestedPaths.add("src/upstream.mjs")
  const continued = mergePlanningContinuationState(s1, { advisorReviewTypes: ["code"] })
  assert.equal(continued, s1, "续跑段应沿用同一状态对象")
  assert.equal(continued.mutatedCodeFiles, true, "续跑段不得丢失 mutatedCodeFiles")
  assert.ok(continued.guardSuggestedPaths.has("src/upstream.mjs"), "续跑段不得丢失 guardSuggestedPaths")
  assert.ok(continued.advisorReviewTypes.includes("code"), "续跑段应合并新投递的 advisorReviewTypes")

  const sessionFull = new Set(["thincoder/thincoder-core/window-policy.mjs"])
  recordPlanningTurnOutcome(continued, {
    cwd: "D:\\teamcode",
    sessionFullReadFiles: sessionFull,
    results: [
      { toolCall: { name: "read", arguments: JSON.stringify({ path: "D:\\teamcode\\thincoder\\thincoder-core\\window-policy.mjs", offset: 55, limit: 20 }) }, result: "snippet" },
    ],
  })
  assert.equal(continued.keyholeReadCount, 0, "本会话已整档读过的文件局部复核精确行不得判为切片")

  // 偏航提示节流：turn=8 提醒一次，turn=12 不重复刷屏，turn=20 才再次提醒
  const driftPrompts = []
  const driftAgent = {
    cwd: makeTmp("dg-v2-drift-"),
    provider: { name: "test", model: "m", apiKey: "k", baseUrl: "http://localhost" },
    history: [{ messages: [{ role: "user", content: "完成上下文上限特性" }] }],
    _contextState: { pendingInjects: [] },
  }
  const driftState = createPlanningState()
  const driftChat = async (_p, { messages }) => { driftPrompts.push(String(messages.at(-1)?.content ?? "")); return { content: "继续" } }
  await runPlanningStep(driftAgent, { trigger: "interval", cfg: { enabled: true, intervalTurns: 4, model: "same" }, state: driftState, systemPrompt: "sys", toolSchemas: [], toolByName: new Map(), callbacks: {}, turn: 8, input: "完成上下文上限特性", chatFn: driftChat })
  await runPlanningStep(driftAgent, { trigger: "interval", cfg: { enabled: true, intervalTurns: 4, model: "same" }, state: driftState, systemPrompt: "sys", toolSchemas: [], toolByName: new Map(), callbacks: {}, turn: 12, input: "完成上下文上限特性", chatFn: driftChat })
  await runPlanningStep(driftAgent, { trigger: "interval", cfg: { enabled: true, intervalTurns: 4, model: "same" }, state: driftState, systemPrompt: "sys", toolSchemas: [], toolByName: new Map(), callbacks: {}, turn: 20, input: "完成上下文上限特性", chatFn: driftChat })
  assert.ok(driftPrompts[0].includes("已运行较多轮"), "turn=8 首次满线应附偏航提醒")
  assert.ok(!driftPrompts[1].includes("已运行较多轮"), "turn=12 距上次不足 12 轮不应刷屏复读")
  assert.ok(driftPrompts[2].includes("已运行较多轮"), "turn=20 间隔满 12 轮后应再次提醒")

  // 4. repo_graph 排序降噪：test/rtm/*.md 不冒充所属需求/设计，bench/ 不抢第一上游
  const noiseRoot = makeTmp("dg-v2-noise-")
  mkdirSync(join(noiseRoot, "thincoder-core"), { recursive: true })
  mkdirSync(join(noiseRoot, "bench/lib"), { recursive: true })
  mkdirSync(join(noiseRoot, "docs/core/design"), { recursive: true })
  mkdirSync(join(noiseRoot, "test/rtm"), { recursive: true })
  writeFileSync(join(noiseRoot, "thincoder-core/config.mjs"), "export function loadConfig() { return {} }\n")
  writeFileSync(join(noiseRoot, "thincoder-core/agent.mjs"), "import { loadConfig } from './config.mjs'\nexport const a = loadConfig()\n")
  writeFileSync(join(noiseRoot, "bench/lib/client.mjs"), "import { loadConfig } from '../../thincoder-core/config.mjs'\nexport const b = loadConfig()\n")
  writeFileSync(join(noiseRoot, "docs/core/design/CONFIG.md"), "# Config 设计\n\n入口在 `thincoder-core/config.mjs`。\n")
  writeFileSync(join(noiseRoot, "test/rtm/loop.md"), "# RTM\n\n涉及 `thincoder-core/config.mjs` 与 `loadConfig`。\n")

  const noiseCtx = await queryContextPack(noiseRoot, "thincoder-core/config.mjs")
  assert.ok(!noiseCtx.docs.some((d) => d.path === "test/rtm/loop.md"), `test/rtm/loop.md 不得进入所属需求与设计：${noiseCtx.docs.map((d) => d.path)}`)
  assert.equal(noiseCtx.callers[0]?.path, "thincoder-core/agent.mjs", `核心源码应排在 bench/ 之前：${noiseCtx.callers.map((c) => c.path)}`)

  // 5. apply_patch 工具层：放行 1 行非空唯一上下文锚，仍拒绝零上下文/单空行/多匹配
  const patchRoot = makeTmp("dg-v2-patch-")
  const targetFile = join(patchRoot, "sample.mjs")
  writeFileSync(targetFile, "const header = 'unique-anchor'\nconst dup = 1\n\nconst dup = 1\n", "utf8")
  const patchOk = await applyPatchTool.execute({
    patch: [
      "--- a/sample.mjs",
      "+++ b/sample.mjs",
      "@@",
      " const header = 'unique-anchor'",
      "+const inserted = true",
    ].join("\n"),
  }, { cwd: patchRoot, agent: {} })
  assert.ok(patchOk.includes("Applied patch to 1 file(s)"), `1 行非空唯一锚应成功落盘：${patchOk}`)
  // 1 行非空但命中多处 ⇒ 仍应明确拒绝
  await assert.rejects(
    () => applyPatchTool.execute({
      patch: ["--- a/sample.mjs", "+++ b/sample.mjs", "@@", " const dup = 1", "+const x = 2"].join("\n"),
    }, { cwd: patchRoot, agent: {} }),
    /matches 2 locations/,
  )
  // 零上下文纯 + ⇒ 解析期直接拒绝
  await assert.rejects(
    () => applyPatchTool.execute({
      patch: ["--- a/sample.mjs", "+++ b/sample.mjs", "@@", "+const orphan = 1"].join("\n"),
    }, { cwd: patchRoot, agent: {} }),
    /Coordinate-less hunk/,
  )

  // 6. 多项目父工作区 advisor 自动对齐子仓根（单仓项目恒保持原样）
  const wsParent = makeTmp("dg-v2-adv-ws-")
  const subA = join(wsParent, "repo-a")
  const subB = join(wsParent, "repo-b")
  mkdirSync(join(subA, "docs/batches"), { recursive: true })
  mkdirSync(join(subA, "src"), { recursive: true })
  mkdirSync(join(subB, "src"), { recursive: true })
  writeFileSync(join(subA, "PROJECT-MANIFEST.json"), JSON.stringify({ version: 1 }))
  writeFileSync(join(subB, "PROJECT-MANIFEST.json"), JSON.stringify({ version: 1 }))
  const batchA = join(subA, "docs/batches/2026-11-28-demo.md")
  const srcA = join(subA, "src/core.mjs")
  const srcB = join(subB, "src/other.mjs")
  writeFileSync(batchA, "# batch\n")
  writeFileSync(srcA, "export const x = 1\n")
  writeFileSync(srcB, "export const y = 2\n")

  assert.equal(resolveAdvisorCwd(wsParent, { boundBatchDoc: batchA, paths: [srcA] }), subA, "同属 repo-a 时 advisorCwd 须对齐 repo-a")
  assert.equal(resolveAdvisorCwd(wsParent, { paths: [srcA, srcB] }), wsParent, "跨多个子仓时保持原父工作区不误切")
  assert.equal(resolveAdvisorCwd(subA, { boundBatchDoc: batchA, paths: [srcA] }), subA, "单仓项目恒原样返回")

  // 6b. prepareAdvisorMessages 传入 advisorCwd 时，项目指南注释应反映对齐后的子仓根而非父工作区
  writeFileSync(join(wsParent, "AGENTS.md"), "# parent ws\n")
  writeFileSync(join(subA, "AGENTS.md"), "# repo-a guide\n")
  const advMsgs = prepareAdvisorMessages(
    { cwd: wsParent, history: [], config: { agent: {} }, _advisorRound: 0, _mutatedThisRun: true },
    "code", null, ["docs/design/X.md"], "", [srcA], null, null, null, true, subA,
  )
  const advUserText = String(advMsgs[1]?.content ?? "")
  assert.ok(advUserText.includes("# repo-a guide"), `advisor 消息应注入子仓 AGENTS.md：${advUserText.slice(0, 400)}`)
  assert.ok(advUserText.includes(`under ${subA})`), `advisor 消息应标注对齐后的子仓根：${advUserText.slice(0, 400)}`)
  assert.ok(!advUserText.includes(`under ${wsParent})`), `advisor 消息不得再标注父工作区路径误导相对路径：${advUserText.slice(0, 400)}`)

  // 7. read 缺 path 给出明确参数提示，不裸抛 Node TypeError paths[1]
  await assert.rejects(
    () => readTool.execute({}, { cwd: patchRoot, agent: {} }),
    /read: path is required/,
  )
})
