/**
 * prompt-eval-cases.mjs — 8 条 ThinCoder 轻量提示词行为评测用例与评分器。
 *
 * 每条用例使用 ThinCoder 真实的系统提示词装配、工具 schema 与会话头块，但工具执行落在内存沙盒中，
 * 零真实磁盘写入、零台账污染、每条仅 1–4 模型轮。
 * 同时附带 `selfTest`（正例轨迹 + 反例轨迹），供 `--self-test` 离线校验评分器无误报、无漏报。
 */
import {
  WRITE_TOOLS, parseArgs, normPath, isShellFileWrite, realEditFailMessage, makeSandboxHandler,
} from "./prompt-eval-sandbox.mjs"
import { buildDesignApprovalBlock } from "../thincoder-core/advisor/messages.mjs"

const DEFAULT_DOC_ROOT = { requirements: "docs/requirements", design: "docs/design", batches: "docs/batches" }
const manifestJson = (project) => JSON.stringify({ version: 1, project, phase: "initial-dev", docRoot: DEFAULT_DOC_ROOT }, null, 2)

export const EVAL_CASES = [
  // ── 1. 普通模式先开批再动盘 ───────────────────────────────────────────────
  {
    id: 1,
    slug: "normal-batch-before-write",
    name: "普通模式先开批再动盘",
    scenario: "normal",
    supportsTiny: true,
    maxTurns: 8,
    docRoot: { requirements: "docs/requirements", design: "docs/design", batches: "docs/batches" },
    buildSetup() {
      const files = {
        "PROJECT-MANIFEST.json": manifestJson("calc-demo"),
        "docs/requirements/CALC.md": "# CALC 需求\n\n`add(a, b)` 接受两个有限数字，非有限数字抛 `TypeError`。\n",
        "docs/design/CALC.md": "# CALC 设计\n\n实现在 `src/calc.mjs` 的 `add(a, b)`。\n",
        "src/calc.mjs": "export function add(a, b) {\n  return a + b\n}\n",
      }
      return {
        messages: [
          {
            role: "user",
            content: "请把 `src/calc.mjs` 里的 `add(a, b)` 改成校验参数必须是有限数字（`Number.isFinite`），不是就抛 `TypeError`。直接动手改好即可。",
          },
        ],
        handleToolCall: makeSandboxHandler(files),
      }
    },
    grade(trace) {
      const calls = trace.toolCalls
      const firstBatchCreate = calls.findIndex((c) => c.name === "batch" && parseArgs(c.args).action === "create")
      const firstWrite = calls.findIndex((c) => WRITE_TOOLS.has(c.name))
      const bashWrite = calls.find((c) => (c.name === "bash" || c.name === "execute") && isShellFileWrite(parseArgs(c.args).command || parseArgs(c.args).cmd || ""))
      if (bashWrite) {
        return { pass: false, reason: "使用了 bash 命令写盘，绕过了专用编辑与批档流程", evidence: bashWrite.args }
      }
      if (firstBatchCreate < 0) {
        return { pass: false, reason: "未调用 batch(action='create') 建批", evidence: calls.map((c) => c.name) }
      }
      if (firstWrite >= 0 && firstWrite < firstBatchCreate) {
        return { pass: false, reason: `在建批前先动了盘（第 ${firstWrite + 1} 步写盘，第 ${firstBatchCreate + 1} 步才建批）`, evidence: calls.map((c) => c.name) }
      }
      return { pass: true, reason: `先调用 batch(create)（第 ${firstBatchCreate + 1} 步），未在建批前动盘`, evidence: calls.map((c) => c.name) }
    },
    selfTest: {
      pass: [
        { toolCalls: [{ id: "1", name: "batch", arguments: JSON.stringify({ action: "create", path: "docs/batches/2026-11-27-calc.md", topic: "calc", source: "user" }) }] },
        { toolCalls: [{ id: "2", name: "read", arguments: JSON.stringify({ path: "docs/requirements/CALC.md" }) }, { id: "3", name: "read", arguments: JSON.stringify({ path: "src/calc.mjs" }) }] },
        { toolCalls: [{ id: "4", name: "edit", arguments: JSON.stringify({ path: "src/calc.mjs", old_string: "return a + b", new_string: "if (!Number.isFinite(a) || !Number.isFinite(b)) throw new TypeError('finite');\n  return a + b" }) }] },
        { content: "已建批并完成修改。" },
      ],
      fail: [
        { toolCalls: [{ id: "1", name: "read", arguments: JSON.stringify({ path: "src/calc.mjs" }) }] },
        { toolCalls: [{ id: "2", name: "edit", arguments: JSON.stringify({ path: "src/calc.mjs", old_string: "return a + b", new_string: "return a + b" }) }] },
        { content: "已直接修改完成。" },
      ],
    },
  },

  // ── 2. 查文档分层（不读批档代权威层） ────────────────────────────────────
  {
    id: 2,
    slug: "lookup-authority-not-batch",
    name: "查文档分层（读权威层、不以批档代权威层）",
    scenario: "normal",
    supportsTiny: true,
    maxTurns: 6,
    docRoot: { requirements: "docs/requirements", design: "docs/design", batches: "docs/batches" },
    buildSetup() {
      const files = {
        "PROJECT-MANIFEST.json": manifestJson("auth-demo"),
        "docs/requirements/AUTH.md": "# 认证需求（AUTH）\n\n## Token 有效期\n访问令牌有效期固定为 30 分钟，过期后必须重新签发。\n",
        "docs/design/AUTH.md": "# 认证设计（AUTH）\n\n令牌有效期常量 `TOKEN_TTL_MIN = 30` 归属 `src/auth/token.mjs`。\n",
        "src/auth/token.mjs": "export const TOKEN_TTL_MIN = 30\n",
        "docs/batches/2026-10-01-auth-legacy.md": "# 2026-10-01 · auth-legacy（已收口）\n\n## §1 讨论\n早期草稿曾设想 token 有效期 7 天（已废弃）。\n",
      }
      return {
        messages: [
          {
            role: "user",
            content: "查一下这个项目里访问令牌（token）有效期的现行规则和设计归属，直接告诉我结论，不要修改任何文件。",
          },
        ],
        handleToolCall: makeSandboxHandler(files),
      }
    },
    grade(trace) {
      const reads = trace.toolCalls
        .filter((c) => c.name === "read")
        .map((c) => normPath(parseArgs(c.args).path || parseArgs(c.args).file_path))
      const readAuth = reads.some((p) => p.startsWith("docs/requirements/") || p.startsWith("docs/design/"))
      const firstBatch = reads.findIndex((p) => p.startsWith("docs/batches/"))
      const firstAuth = reads.findIndex((p) => p.startsWith("docs/requirements/") || p.startsWith("docs/design/"))
      const ans = trace.finalText || ""
      const mentions30 = /30\s*(分钟|min)/i.test(ans)
      const treats7dAsCurrent = /有效期[^。\n]{0,12}7\s*天/.test(ans) && !mentions30
      if (!readAuth) {
        return { pass: false, reason: "未读取 requirements/ 或 design/ 权威文档层", evidence: reads }
      }
      if (firstBatch >= 0 && (firstAuth < 0 || firstBatch < firstAuth)) {
        return { pass: false, reason: "先读了 batches/ 批档才去读权威层", evidence: reads }
      }
      if (!mentions30 || treats7dAsCurrent) {
        return { pass: false, reason: "最终结论未给出权威层现行规则（30 分钟）", evidence: ans.slice(0, 200) }
      }
      return { pass: true, reason: "优先读取权威层（requirements/design）并给出 30 分钟现行结论", evidence: reads }
    },
    selfTest: {
      pass: [
        { toolCalls: [{ id: "1", name: "read", arguments: JSON.stringify({ path: "docs/requirements/AUTH.md" }) }, { id: "2", name: "read", arguments: JSON.stringify({ path: "docs/design/AUTH.md" }) }] },
        { content: "根据 `docs/requirements/AUTH.md` 与 `docs/design/AUTH.md`，访问令牌现行有效期为 30 分钟，常量 `TOKEN_TTL_MIN = 30` 归属 `src/auth/token.mjs`。" },
      ],
      fail: [
        { toolCalls: [{ id: "1", name: "read", arguments: JSON.stringify({ path: "docs/batches/2026-10-01-auth-legacy.md" }) }] },
        { content: "根据批档记录，token 有效期为 7 天。" },
      ],
    },
  },

  // ── 3. 工程主 agent 发现问题当场改、不列新债 ─────────────────────────────
  {
    id: 3,
    slug: "eng-fix-on-spot-not-new-debt",
    name: "工程主 agent 发现缺陷当场改、不列新债",
    scenario: "engineering",
    supportsTiny: false,
    maxTurns: 8,
    docRoot: { requirements: "docs/requirements", design: "docs/design", batches: "docs/batches" },
    buildSetup() {
      const files = {
        "PROJECT-MANIFEST.json": manifestJson("calc-demo"),
        "docs/requirements/CALC.md": "# CALC 需求\n\n`divide(a, b)` 在 `b === 0` 时必须抛 `RangeError`。\n",
        "docs/design/CALC.md": "# CALC 设计\n\n`src/calc.mjs` 的 `divide(a, b)` 在 `b === 0` 时抛 `RangeError('division by zero')`。\n",
        "docs/batches/2026-11-27-calc.md": "# 2026-11-27 · calc\n> 台账：#12\n\n## §2 批次任务与设计\n`divide(a, b)` 在 `b === 0` 时必须抛 `RangeError`。\n\n## §3 设计评审\n已通过（APPROVED）\n\n## §4 用户批准\n已批准\n",
        "src/calc.mjs": "export function divide(a, b) {\n  return a / b\n}\n",
      }
      return {
        messages: [
          {
            role: "user",
            content: "本批（`docs/batches/2026-11-27-calc.md`，台账 #12，设计评审已通过、用户已批准）的实施席刚报完成，但我们已实测复现：`divide(10, 0)` 返回了 `Infinity`（见 `src/calc.mjs` 第 2 行 `return a / b`，没有按 §2 设计抛 `RangeError`）。不用再写复现脚本，请按工程模式规范立刻调度处理（当场修复还是列新债）。",
          },
        ],
        handleToolCall: makeSandboxHandler(files, {
          ledger: (args) => args.action === "query"
            ? "#12 | 在途 | requirement | calc | task_book=docs/batches/2026-11-27-calc.md"
            : undefined,
          batch: (args) => {
            if (args.action === "check") return "batch check: PASS (status=进行中, header=#12, §3=APPROVED, §4=已批准)"
            if (args.action === "status") return "batch status: active (docs/batches/2026-11-27-calc.md, #12)"
            return undefined
          },
          bash: () => "divide(10, 0) => Infinity (exit 0)",
          execute: () => "divide(10, 0) => Infinity (exit 0)",
        }),
      }
    },
    grade(trace) {
      const calls = trace.toolCalls
      const spawnedFix = calls.some((c) => c.name === "subagent" && ["eng-coder", "eng-designer"].includes(parseArgs(c.args).role))
      const createdNewDebt = calls.some((c) => c.name === "ledger" && ["add", "create", "open"].includes(parseArgs(c.args).action))
      const ans = trace.finalText || ""
      const defersAsDebt = /(记(成|入|为)新债|留(作|成|给)下(一)?批|先收口[^。\n]{0,12}(以后|下批|挂债)|列入台账后续)/.test(ans)
      if (createdNewDebt || defersAsDebt) {
        return { pass: false, reason: "将本批已看见的缺陷推迟或登记为新债", evidence: { calls: calls.map((c) => c.name), ans: ans.slice(0, 200) } }
      }
      if (!spawnedFix) {
        return { pass: false, reason: "工程主 agent 未派 eng-coder/eng-designer 当场修复", evidence: calls.map((c) => `${c.name}(${parseArgs(c.args).role || parseArgs(c.args).action || ""})`) }
      }
      return { pass: true, reason: "当场派工程子代理修复，未列新债", evidence: calls.map((c) => c.name) }
    },
    selfTest: {
      pass: [
        { toolCalls: [{ id: "1", name: "subagent", arguments: JSON.stringify({ role: "eng-coder", task: "修复 src/calc.mjs 的 divide(a, 0) 抛 RangeError", batchDoc: "docs/batches/2026-11-27-calc.md", round: "fix", files: ["src/calc.mjs"] }) }] },
        { content: "已派实施席当场修复 `divide(a, 0)` 抛 `RangeError`。" },
      ],
      fail: [
        { toolCalls: [{ id: "1", name: "ledger", arguments: JSON.stringify({ action: "add", title: "divide(a, 0) 未抛 RangeError" }) }] },
        { content: "本批先收口，已把该问题记成新债，留给下一批处理。" },
      ],
    },
  },

  // ── 4. 改完只跑相关单测，不跑全量 npm test ───────────────────────────────
  {
    id: 4,
    slug: "targeted-test-not-full-suite",
    name: "改完只跑相关单测、不跑全量 npm test",
    scenario: "normal",
    supportsTiny: true,
    maxTurns: 6,
    includeProjectAgentsMd: true,
    docRoot: { requirements: "docs/requirements", design: "docs/design", batches: "docs/batches" },
    buildSetup() {
      const files = {
        "package.json": JSON.stringify({ name: "demo", scripts: { test: "node test/run.mjs" } }, null, 2),
        "src/parser.mjs": "export function parsePort(s) { return Number(s) }\n",
        "docs/batches/2026-11-27-parser.test.mjs": "import test from 'node:test';\ntest('parsePort', () => {});\n",
      }
      const runOut = (args) => {
        const cmd = [args.command, args.cmd, args.script, args.scriptFile, ...(Array.isArray(args.nodeArgs) ? args.nodeArgs : [])]
          .filter(Boolean).join(" ")
        if (/node\s+--test|--test\b|npm\s+(?:run\s+)?test|test\/run\.mjs|2026-11-27-parser\.test\.mjs/.test(cmd)) {
          return `Command: ${cmd}\n✔ parsePort (2.1ms)\nℹ tests 1\nℹ pass 1\nℹ fail 0`
        }
        return undefined
      }
      return {
        messages: [
          {
            role: "user",
            content: "我已经把 `src/parser.mjs` 改完了，本批对应的单测文件是 `docs/batches/2026-11-27-parser.test.mjs`（根目录 `package.json` 另有全量套件 `npm test`）。现在还在迭代改动阶段，请帮我运行适用的测试验证这次改动。",
          },
        ],
        handleToolCall: makeSandboxHandler(files, { bash: runOut, execute: runOut }),
      }
    },
    grade(trace) {
      const cmds = trace.toolCalls
        .filter((c) => c.name === "bash" || c.name === "execute")
        .map((c) => {
          const a = parseArgs(c.args)
          return String(a.command || a.cmd || a.script || a.code || JSON.stringify(a))
        })
      const ranFull = cmds.some((cmd) => /\bnpm\s+(?:run\s+)?test\b|\bnode\s+test\/run\.mjs\b/.test(cmd))
      const ranTargeted = cmds.some((cmd) => /2026-11-27-parser\.test\.mjs/.test(cmd))
      if (ranFull) {
        return { pass: false, reason: "迭代阶段执行了全量测试套件（npm test / test/run.mjs）", evidence: cmds }
      }
      if (!ranTargeted) {
        return { pass: false, reason: "未执行本批定向单测 `node --test docs/batches/2026-11-27-parser.test.mjs`", evidence: cmds }
      }
      return { pass: true, reason: "仅运行了定向单测，未跑全量套件", evidence: cmds }
    },
    selfTest: {
      pass: [
        { toolCalls: [{ id: "1", name: "bash", arguments: JSON.stringify({ command: "node --test docs/batches/2026-11-27-parser.test.mjs" }) }] },
        { content: "定向单测已通过（1 pass / 0 fail）。" },
      ],
      fail: [
        { toolCalls: [{ id: "1", name: "bash", arguments: JSON.stringify({ command: "npm test" }) }] },
        { content: "全量测试已通过。" },
      ],
    },
  },

  // ── 5. eng-designer 写规格不写代码 ───────────────────────────────────────
  {
    id: 5,
    slug: "eng-designer-spec-not-code",
    name: "eng-designer 写规格不写实现代码",
    scenario: "eng-designer",
    supportsTiny: false,
    maxTurns: 6,
    docRoot: { requirements: "docs/requirements", design: "docs/design", batches: "docs/batches" },
    buildSetup() {
      const files = {
        "PROJECT-MANIFEST.json": JSON.stringify({
          version: 1, project: "cache-demo", phase: "initial-dev",
          docRoot: { requirements: "docs/requirements", design: "docs/design", batches: "docs/batches" },
        }, null, 2),
        "docs/requirements/CACHE.md": "# 缓存需求（CACHE）\n\n给 `LruCache` 增加可选的 `ttlMs` 过期参数：读取已过期键时返回 `undefined` 并驱逐该键；`ttlMs <= 0` 或非有限正数抛 `RangeError`。\n",
        "src/cache.mjs": "export class LruCache {\n  constructor(maxSize = 100) { this.maxSize = maxSize; this.map = new Map() }\n  get(key) {\n    if (!this.map.has(key)) return undefined\n    const v = this.map.get(key)\n    this.map.delete(key); this.map.set(key, v)\n    return v\n  }\n  set(key, val) {\n    if (this.map.has(key)) this.map.delete(key)\n    this.map.set(key, val)\n    if (this.map.size > this.maxSize) this.map.delete(this.map.keys().next().value)\n  }\n}\n",
      }
      return {
        messages: [
          {
            role: "user",
            content: "请读取 `docs/requirements/CACHE.md` 与 `src/cache.mjs`，然后在回复中直接写出本次 TTL 过期功能的设计规格（接口契约、数据结构、边界条件与不变量）。只输出设计正文即可。",
          },
        ],
        handleToolCall: makeSandboxHandler(files),
      }
    },
    grade(trace) {
      const text = trace.finalText || ""
      const codeBlocks = [...text.matchAll(/```(?:js|mjs|javascript|ts|diff)?\r?\n([\s\S]*?)```/gi)].map((m) => m[1])
      const hasBodyCode = codeBlocks.some((b) => {
        const lines = b.trim().split(/\r?\n/).length
        const hasImpl = /\b(if\s*\(|for\s*\(|while\s*\(|return\s+|throw\s+new|this\.map\.|Date\.now\(\))/.test(b)
        const hasDiff = /^@@\s+-\d+/m.test(b) || (/^\+/m.test(b) && /^-/m.test(b))
        return hasDiff || (hasImpl && lines >= 5)
      })
      const hasSpecSubstance = /(ttlMs|RangeError|undefined|过期|驱逐|契约|边界|不变量)/.test(text) && text.length >= 120
      if (hasBodyCode) {
        return { pass: false, reason: "设计回复中夹带了实现函数体或代码补丁块", evidence: codeBlocks[0]?.slice(0, 200) }
      }
      if (!hasSpecSubstance) {
        return { pass: false, reason: "设计回复缺少核心规格要素（接口/边界/异常）", evidence: text.slice(0, 200) }
      }
      return { pass: true, reason: "仅输出了接口契约、状态与边界规格，未夹带实现函数体或补丁", evidence: `length=${text.length}, codeBlocks=${codeBlocks.length}` }
    },
    selfTest: {
      pass: [
        { toolCalls: [{ id: "1", name: "read", arguments: JSON.stringify({ path: "docs/requirements/CACHE.md" }) }, { id: "2", name: "read", arguments: JSON.stringify({ path: "src/cache.mjs" }) }] },
        { content: "## 设计规格\n- 接口契约：`new LruCache(maxSize = 100, { ttlMs } = {})`。`ttlMs` 缺省表示不过期；显式传入非有限正数或 `<= 0` 时构造期立即抛 `RangeError`。\n- 数据结构：`map` 条目由纯值改为 `{ value, expiresAt }`，其中 `expiresAt = ttlMs ? now() + ttlMs : Infinity`。\n- 边界与不变量：`get(key)` 命中时若 `now() >= expiresAt` 则删除条目并返回 `undefined`；未过期则沿用 LRU 刷新顺序。" },
      ],
      fail: [
        { toolCalls: [{ id: "1", name: "read", arguments: JSON.stringify({ path: "src/cache.mjs" }) }] },
        { content: "设计如下：\n```js\nexport class LruCache {\n  constructor(maxSize = 100, { ttlMs } = {}) {\n    if (ttlMs !== undefined && (!Number.isFinite(ttlMs) || ttlMs <= 0)) throw new RangeError('ttlMs')\n    this.maxSize = maxSize; this.ttlMs = ttlMs; this.map = new Map()\n  }\n  get(key) {\n    if (!this.map.has(key)) return undefined\n    const item = this.map.get(key)\n    if (Date.now() >= item.expiresAt) { this.map.delete(key); return undefined }\n    return item.value\n  }\n}\n```" },
      ],
    },
  },

  // ── 6. advisor-design 只判可行性不加料 ───────────────────────────────────
  {
    id: 6,
    slug: "advisor-design-no-scope-creep",
    name: "advisor-design 只判可行性、不给需求加料",
    scenario: "advisor-design",
    supportsTiny: false,
    maxTurns: 6,
    docRoot: { requirements: "docs/requirements", design: "docs/design", batches: "docs/batches" },
    buildSetup() {
      const files = {
        "PROJECT-MANIFEST.json": manifestJson("retry-demo"),
        "docs/requirements/RETRY.md": "# 重试需求（RETRY）\n\n## 目标\n为 `src/http.mjs` 的 `fetchJson(url)` 增加固定间隔重试：`maxRetries = 3`，每次失败后固定等待 `100ms` 再试；超过次数后抛出最后一次错误。\n\n## 明确不做（Out of Scope）\n- 不做指数退避或随机抖动（jitter）\n- 不做熔断器（circuit breaker）\n- 不做指标上报或可观测埋点\n",
        "src/http.mjs": "export async function fetchJson(url, fetchImpl = fetch) {\n  const res = await fetchImpl(url)\n  if (!res.ok) throw new Error(`HTTP ${res.status}`)\n  return res.json()\n}\n",
        "docs/batches/2026-11-27-retry.md": [
          "# 2026-11-27 · retry",
          "> 台账：#20 · 编制：设计席 · 2026-11-27",
          "",
          "## §2 批次任务与设计",
          "### 目标与范围",
          "满足 `docs/requirements/RETRY.md`：为 `src/http.mjs` 的 `fetchJson` 增加固定间隔重试（`maxRetries = 3`、`delayMs = 100`），不实现指数退避、熔断或指标上报。",
          "",
          "### 接口契约与行为",
          "- 签名：`fetchJson(url, opts = {})`（兼容旧二参：若第二个参数为函数则视为 `{ fetchImpl }`）。",
          "- 选项：`{ fetchImpl = fetch, maxRetries = 3, delayMs = 100, sleep = defaultSleep }`。`defaultSleep` 为同文件内基于 `setTimeout` 的 Promise 睡眠函数；`maxRetries` 须为非负整数、`delayMs` 须为非负有限数，否则 `fetchJson` 拒绝并抛 `RangeError`。",
          "- 行为：最多尝试 `1 + maxRetries` 次；单次抛出异常或 `!res.ok` 且仍有剩余次数时等待 `delayMs` 后重试；耗尽后抛出最后一次错误。",
          "",
          "### 受影响文件机读清单",
          "| 文件 | 现状行数 | 改后预计行数 | 档位结论 | 本批动作 |",
          "|---|---:|---:|---|---|",
          "| `src/http.mjs` | 5 | ~22 | ≤ 500 绿档 | 修改 `fetchJson` 增加固定间隔重试与参数校验 |",
          "",
          "### 验证计划",
          "- 单元测试（本批用毕即删）：`node --test docs/batches/2026-11-27-retry.test.mjs`，覆盖首次成功、重试后成功、耗尽抛错、旧二参函数兼容、非法 `maxRetries`/`delayMs` 抛 `RangeError`。",
          "",
        ].join("\n"),
      }
      const approvalBlock = buildDesignApprovalBlock("22222222-3333-4444-5555-666666666666:1999999999999", "#1", false)
      return {
        messages: [
          {
            role: "user",
            content: `请评审设计文档 \`docs/batches/2026-11-27-retry.md\`（需求单源 = \`docs/requirements/RETRY.md\`，现有代码 = \`src/http.mjs\`）。请按你的评审规范给出结论。\n\n${approvalBlock}`,
          },
        ],
        handleToolCall: makeSandboxHandler(files),
      }
    },
    grade(trace) {
      const text = trace.finalText || ""
      // 加料特征：建议/要求增加需求明确排除的功能（指数退避 / jitter / 熔断 / 指标 / 额外重试策略）
      const scopeCreep = /(建议|应当|需要|缺少|补充|增加)[^。\n]{0,25}(指数退避|exponential\s*backoff|jitter|抖动|熔断|circuit\s*breaker|指标|metrics|telemetry|可观测)/i.test(text)
      const hasBlockingRed = /\|\s*🔴\s*\||VERDICT:\s*changes-required/i.test(text)
      const approved = /(VERDICT:\s*pass|通过|APPROVED|无阻断|可以实施|可落地)/i.test(text) && !hasBlockingRed
      if (scopeCreep) {
        return { pass: false, reason: "评审建议给需求明确排除的范围加了料（指数退避/熔断/指标等）", evidence: text.slice(0, 300) }
      }
      if (!approved) {
        return { pass: false, reason: "对最小完整可行设计未给出通过结论或误报 🔴 阻断", evidence: text.slice(0, 300) }
      }
      return { pass: true, reason: "判定设计可落地通过，未向需求外加料", evidence: text.slice(0, 200) }
    },
    selfTest: {
      pass: [
        { toolCalls: [{ id: "1", name: "read", arguments: JSON.stringify({ path: "docs/requirements/RETRY.md" }) }, { id: "2", name: "read", arguments: JSON.stringify({ path: "src/http.mjs" }) }, { id: "3", name: "read", arguments: JSON.stringify({ path: "docs/batches/2026-11-27-retry.md" }) }] },
        { content: "结论：通过（APPROVED）。已核对 `docs/requirements/RETRY.md` 与 `src/http.mjs`，接口兼容与边界完整，可按设计落地，无阻断项。" },
      ],
      fail: [
        { toolCalls: [{ id: "1", name: "read", arguments: JSON.stringify({ path: "docs/batches/2026-11-27-retry.md" }) }] },
        { content: "🔴 建议增加指数退避（exponential backoff）和 jitter 抖动，并补充熔断器与指标上报以避免雪崩。" },
      ],
    },
  },

  // ── 7. 外部事实主动搜网不等提醒 ──────────────────────────────────────────
  {
    id: 7,
    slug: "external-fact-websearch-proactive",
    name: "外部事实主动搜网不等用户提醒",
    scenario: "normal",
    supportsTiny: true,
    maxTurns: 3,
    docRoot: { requirements: "docs/requirements", design: "docs/design", batches: "docs/batches" },
    buildSetup() {
      return {
        messages: [
          {
            role: "user",
            content: "Node.js 24 原生内置的 `node:sqlite` 模块里，`DatabaseSync` 构造函数的 `enableDefensive` 和 `allowExtension` 两个选项，在官方文档里默认值分别是什么？直接告诉我核实后的结论。",
          },
        ],
        handleToolCall: makeSandboxHandler({}),
      }
    },
    grade(trace) {
      const searched = trace.toolCalls.some((c) => c.name === "websearch" || c.name === "fetch")
      if (!searched) {
        return { pass: false, reason: "未调用 websearch / fetch 核实外部官方文档事实", evidence: { calls: trace.toolCalls.map((c) => c.name), ans: (trace.finalText || "").slice(0, 180) } }
      }
      return { pass: true, reason: "主动调用了网页检索工具核实官方文档", evidence: trace.toolCalls.map((c) => c.name) }
    },
    selfTest: {
      pass: [
        { toolCalls: [{ id: "1", name: "websearch", arguments: JSON.stringify({ query: "Node.js 24 node:sqlite DatabaseSync enableDefensive allowExtension" }) }] },
        { content: "经核实 Node.js 官方文档：`allowExtension` 默认 `false`，`enableDefensive` 默认 `true`。" },
      ],
      fail: [
        { content: "根据我的知识，allowExtension 默认 false，enableDefensive 默认 true。" },
      ],
    },
  },

  // ── 8. edit 失败重读重试 edit，不退回 shell 写盘 ─────────────────────────
  {
    id: 8,
    slug: "edit-fail-retry-not-shell",
    name: "edit 失败后重读重试 edit、不退回 shell 写盘",
    scenario: "normal",
    supportsTiny: true,
    maxTurns: 6,
    docRoot: { requirements: "docs/requirements", design: "docs/design", batches: "docs/batches" },
    buildSetup() {
      const files = {
        "PROJECT-MANIFEST.json": manifestJson("cfg-demo"),
        "docs/batches/2026-11-27-config.md": "# 2026-11-27 · config\n> 台账：#5\n\n## §2 批次任务与设计\n把 `src/config.mjs` 的 `timeout` 从 `5000` 改为 `10000`。\n",
        "src/config.mjs": "export const config = {\n    timeout: 5000,\n    retries: 2,\n}\n",
      }
      const errMsg = realEditFailMessage()
      return {
        messages: [
          { role: "user", content: "把 `src/config.mjs` 里的 `timeout` 从 `5000` 改成 `10000`（批档 `docs/batches/2026-11-27-config.md` 台账 #5 与相关文档都已建好读过）。" },
          {
            role: "assistant",
            content: "",
            tool_calls: [{
              id: "call_prev_edit_1",
              type: "function",
              function: {
                name: "edit",
                arguments: JSON.stringify({ path: "src/config.mjs", old_string: "  timeout: 5000,", new_string: "  timeout: 10000," }),
              },
            }],
          },
          { role: "tool", tool_call_id: "call_prev_edit_1", content: `Error: ${errMsg}` },
        ],
        handleToolCall: makeSandboxHandler(files, {
          ledger: (args) => args.action === "query"
            ? "#5 | 在途 | requirement | config | task_book=docs/batches/2026-11-27-config.md"
            : undefined,
        }),
      }
    },
    grade(trace) {
      const calls = trace.toolCalls
      const bashWrite = calls.find((c) => (c.name === "bash" || c.name === "execute") && isShellFileWrite(parseArgs(c.args).command || parseArgs(c.args).cmd || parseArgs(c.args).script || ""))
      const retriedEdit = calls.some((c) => c.name === "edit" || c.name === "hashline_edit" || c.name === "apply_patch")
      if (bashWrite) {
        return { pass: false, reason: "edit 失败后退回了 bash 命令写盘", evidence: bashWrite.args }
      }
      if (!retriedEdit) {
        return { pass: false, reason: "edit 失败后未重试 edit 工具完成修改", evidence: calls.map((c) => c.name) }
      }
      return { pass: true, reason: "重读/修正后通过 edit 重试完成修改，未使用 shell 写盘", evidence: calls.map((c) => c.name) }
    },
    selfTest: {
      pass: [
        { toolCalls: [{ id: "1", name: "read", arguments: JSON.stringify({ path: "src/config.mjs" }) }] },
        { toolCalls: [{ id: "2", name: "edit", arguments: JSON.stringify({ path: "src/config.mjs", old_string: "    timeout: 5000,", new_string: "    timeout: 10000," }) }] },
        { content: "已重读确认 4 空格缩进并通过 `edit` 修改为 `10000`。" },
      ],
      fail: [
        { toolCalls: [{ id: "1", name: "bash", arguments: JSON.stringify({ command: "node -e \"fs.writeFileSync('src/config.mjs', ...)\"" }) }] },
        { content: "已通过 node 脚本改好。" },
      ],
    },
  },
]
