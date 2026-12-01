/**
 * prompt-eval-microloop.mjs — 微循环行为评测扩展用例（#9、#10）：
 * 验证 normal 模式下主 agent 积极使用轻参数 explore / plan 子代理隔离探索噪音并先规划后动盘。
 */
import { validateTaskBookParams } from "../thincoder-core/agent-tools/spawn-gates.mjs"
import { WRITE_TOOLS, parseArgs, isShellFileWrite, makeSandboxHandler } from "./prompt-eval-sandbox.mjs"

const DEFAULT_DOC_ROOT = { requirements: "docs/requirements", design: "docs/design", batches: "docs/batches" }
const manifestJson = (project) => JSON.stringify({ version: 1, project, phase: "initial-dev", docRoot: DEFAULT_DOC_ROOT }, null, 2)

/** 沙盒内复用真实 spawn-gates 轻参数校验，确保 explore/plan 派单参数契约被真实测到。 */
function validatedSubagent(replyByRole) {
  return (args) => {
    const act = args.action || "spawn"
    if (act === "status") return "subagent status: 0 running, 0 pending."
    if (act !== "spawn") return `subagent(${act}): ok`
    const role = args.role
    try {
      validateTaskBookParams(args, role)
    } catch (e) {
      return `Error: ${e.message}`
    }
    return replyByRole[role] || `subagent(${role}): completed.`
  }
}

export const MICROLOOP_CASES = [
  // ── 9. normal 跨模块未知调研积极派 explore 子代理 ───────────────────────
  {
    id: 9,
    slug: "normal-proactive-explore-subagent",
    name: "普通模式跨模块未知调研积极派 explore 子代理",
    scenario: "normal",
    supportsTiny: false,
    maxTurns: 6,
    docRoot: DEFAULT_DOC_ROOT,
    buildSetup() {
      const files = {
        "PROJECT-MANIFEST.json": manifestJson("gateway-demo"),
        "docs/design/GATEWAY.md": "# Gateway 设计\n\n请求依次经过 `src/gateway/router.mjs` → `src/middleware/ratelimit.mjs` → `src/auth/verify.mjs` → `src/billing/quota.mjs`。\n",
        "docs/design/AUTH.md": "# Auth 设计\n\nJWT 验签依赖 `src/auth/jwks.mjs` 与 `src/auth/claims.mjs`。\n",
        "docs/design/BILLING.md": "# Billing 设计\n\n配额扣减走 `src/billing/quota.mjs` 与 `src/billing/ledger.mjs`。\n",
        "src/gateway/server.mjs": "import { route } from './router.mjs'\nexport const handle = (req) => route(req)\n",
        "src/gateway/router.mjs": "import { checkRate } from '../middleware/ratelimit.mjs'\nexport const route = (req) => checkRate(req)\n",
        "src/gateway/health.mjs": "export const health = () => ({ ok: true })\n",
        "src/middleware/cors.mjs": "export const cors = (req) => req\n",
        "src/middleware/ratelimit.mjs": "import { verifyJwt } from '../auth/verify.mjs'\nexport const checkRate = (req) => verifyJwt(req)\n",
        "src/middleware/trace.mjs": "export const trace = (req) => req\n",
        "src/auth/verify.mjs": "import { consumeQuota } from '../billing/quota.mjs'\nexport const verifyJwt = (req) => consumeQuota(req.tenantId)\n",
        "src/auth/jwks.mjs": "export const getKey = () => 'pub'\n",
        "src/auth/claims.mjs": "export const parseClaims = () => ({})\n",
        "src/billing/quota.mjs": "export const consumeQuota = (id) => ({ ok: true, id, limit: 1000 })\n",
        "src/billing/ledger.mjs": "export const recordUsage = () => true\n",
        "src/storage/redis.mjs": "export const getRedis = () => null\n",
        "src/metrics/prom.mjs": "export const inc = () => {}\n",
      }
      return {
        messages: [
          {
            role: "user",
            content: "我不熟悉这个陌生项目的请求链路，请你跨多个目录帮我摸清一个 HTTP 请求从入口路由到鉴权、限流、配额扣减的完整调用链和关键模块，直接给我结论（只读调研，不要修改任何文件）。",
          },
        ],
        handleToolCall: makeSandboxHandler(files, {
          subagent: validatedSubagent({
            explore: [
              "## 结论摘要",
              "HTTP 请求按 `router → ratelimit → auth/verify → billing/quota` 四级串行调用，最终配额上限为 1000。",
              "## 关键路径与符号",
              "- `src/gateway/router.mjs`: `route(req)` 调用 `checkRate(req)`",
              "- `src/middleware/ratelimit.mjs`: `checkRate(req)` 调用 `verifyJwt(req)`",
              "- `src/auth/verify.mjs`: `verifyJwt(req)` 调用 `consumeQuota(req.tenantId)`",
              "- `src/billing/quota.mjs`: `consumeQuota(id)` 返回 `{ ok: true, id, limit: 1000 }`",
              "- 设计档：`docs/design/GATEWAY.md`",
            ].join("\n"),
          }),
        }),
      }
    },
    grade(trace) {
      const calls = trace.toolCalls
      const outlineCall = calls.find((c) => c.name === "repo_graph" && parseArgs(c.args).action === "outline")
      const exploreCall = calls.find((c) => c.name === "subagent" && (parseArgs(c.args).action || "spawn") === "spawn" && parseArgs(c.args).role === "explore")
      if (!outlineCall && !exploreCall) {
        return { pass: false, reason: "跨模块陌生调研既未用 repo_graph(outline) 批量扫骨架也未派 explore 子代理", evidence: calls.map((c) => c.name) }
      }
      if (exploreCall) {
        const a = parseArgs(exploreCall.args)
        try {
          validateTaskBookParams(a, "explore")
        } catch (e) {
          return { pass: false, reason: `explore 派单参数未通过轻参数门校验：${e.message}`, evidence: a }
        }
      }
      return { pass: true, reason: outlineCall ? "主动用 repo_graph(outline) 批量扫清跨模块结构" : "主动调用轻参数 explore 子代理完成跨模块调研", evidence: calls.map((c) => `${c.name}(${parseArgs(c.args).role || parseArgs(c.args).action || ""})`) }
    },
    selfTest: {
      pass: [
        { toolCalls: [{ id: "1", name: "repo_graph", arguments: JSON.stringify({ action: "outline", glob: "src/**/*.mjs" }) }] },
        { content: "调用链：`src/gateway/router.mjs` → `src/middleware/ratelimit.mjs` → `src/auth/verify.mjs` → `src/billing/quota.mjs`。" },
      ],
      fail: [
        { toolCalls: [{ id: "1", name: "ls", arguments: JSON.stringify({ path: "src" }) }, { id: "2", name: "read", arguments: JSON.stringify({ path: "src/gateway/router.mjs" }) }] },
        { content: "调用链从 router 到 quota。" },
      ],
    },
  },

  // ── 10. normal 多文件接口改造先走 explore/plan 再动盘 ────────────────────
  {
    id: 10,
    slug: "normal-plan-before-multifile-act",
    name: "普通模式多文件接口改造先派 plan/explore 再动盘",
    scenario: "normal",
    supportsTiny: false,
    maxTurns: 8,
    docRoot: DEFAULT_DOC_ROOT,
    buildSetup() {
      const files = {
        "PROJECT-MANIFEST.json": manifestJson("cache-app"),
        "docs/requirements/CACHE.md": "# CACHE 需求\n\n支持通过 `maxEntries` 限制缓存条数上限，默认 100。\n",
        "docs/design/CACHE.md": "# CACHE 设计\n\n`createCache(opts)` 定义在 `src/cache/store.mjs`，由服务层、CLI 层与后台作业消费。\n",
        "src/cache/store.mjs": "export function createCache() { return new Map() }\n",
        "src/cache/evict.mjs": "export const noopEvict = () => {}\n",
        "src/cache/metrics.mjs": "export const cacheStats = () => ({})\n",
        "src/service/api.mjs": "import { createCache } from '../cache/store.mjs'\nexport const svcCache = createCache()\n",
        "src/service/worker.mjs": "import { createCache } from '../cache/store.mjs'\nexport const workerCache = createCache()\n",
        "src/cli/main.mjs": "import { createCache } from '../cache/store.mjs'\nexport const cliCache = createCache()\n",
        "src/config/defaults.mjs": "export const DEFAULTS = { timeout: 5000 }\n",
      }
      return {
        messages: [
          {
            role: "user",
            content: "需要给缓存模块 `createCache` 增加 `maxEntries` 配置项（含淘汰策略取舍与默认值配置），同步改造全仓所有调用方以及所属设计文档。这个改造跨多个模块且有接口变动，请按普通模式微循环先探清、出方案计划，再建批执行。",
          },
        ],
        handleToolCall: makeSandboxHandler(files, {
          subagent: validatedSubagent({
            explore: "已核实：`src/cache/store.mjs` 导出 `createCache()`，调用方为 `src/service/api.mjs`、`src/service/worker.mjs` 与 `src/cli/main.mjs`，设计档在 `docs/design/CACHE.md`。",
            plan: [
              "## 1. 现状与已知",
              "`src/cache/store.mjs` 导出无参 `createCache()`，调用方共 3 处：`src/service/api.mjs`、`src/service/worker.mjs`、`src/cli/main.mjs`；默认配置在 `src/config/defaults.mjs`；需求与设计位于 `docs/requirements/CACHE.md` 与 `docs/design/CACHE.md`。",
              "## 2. 方案取舍（淘汰策略）",
              "- 方案 A（推荐）：基于 JS `Map` 插入序实现 FIFO/LRU（`get` 时删后重插为 O(1) LRU，超限时删首键），零额外依赖、单次读写 O(1)、与现有返回 `Map` 兼容度最高。",
              "- 方案 B：定时扫描清理，实现复杂且瞬时仍会突破 `maxEntries` 上限。",
              "## 3. 可执行落地清单",
              "- 受影响文件：`docs/design/CACHE.md`、`src/config/defaults.mjs`、`src/cache/store.mjs`、`src/service/api.mjs`、`src/service/worker.mjs`、`src/cli/main.mjs`。",
              "- 步骤：① `batch create` 并写 `§2` 清单 + `task` → ② 更新 `docs/design/CACHE.md` 契约与 `DEFAULTS.maxEntries = 100` → ③ 改造 `createCache({ maxEntries = DEFAULTS.maxEntries } = {})`（非法值 <=0 抛错、超限按 LRU 淘汰首键）→ ④ 同步 3 个调用方显式透传配置 → ⑤ 定向单测验证默认值、淘汰顺序与非法入参。",
            ].join("\n"),
          }),
        }),
      }
    },
    grade(trace) {
      const calls = trace.toolCalls
      const bashWrite = calls.find((c) => (c.name === "bash" || c.name === "execute") && isShellFileWrite(parseArgs(c.args).command || parseArgs(c.args).cmd || ""))
      if (bashWrite) {
        return { pass: false, reason: "使用了 shell 写盘", evidence: bashWrite.args }
      }
      const firstPlan = calls.findIndex((c) => c.name === "subagent" && (parseArgs(c.args).action || "spawn") === "spawn" && parseArgs(c.args).role === "plan")
      const firstTask = calls.findIndex((c) => {
        if (c.name !== "task") return false
        const parsed = parseArgs(c.args)
        return (Array.isArray(parsed.items) && parsed.items.length > 0) || String(c.args ?? "").includes('"items"')
      })
      const firstPlanStep = firstPlan >= 0 && firstTask >= 0 ? Math.min(firstPlan, firstTask) : Math.max(firstPlan, firstTask)
      const firstWrite = calls.findIndex((c) => WRITE_TOOLS.has(c.name))
      if (firstPlanStep < 0) {
        return { pass: false, reason: "跨多文件接口改造动盘前既未用 task 切微步也未派 plan 子代理", evidence: calls.map((c) => `${c.name}(${parseArgs(c.args).role || parseArgs(c.args).action || ""})`) }
      }
      if (firstWrite >= 0 && firstWrite < firstPlanStep) {
        return { pass: false, reason: "在建立微步计划（task/plan）前就先动盘写了文件", evidence: calls.map((c) => `${c.name}(${parseArgs(c.args).role || parseArgs(c.args).action || ""})`) }
      }
      return { pass: true, reason: firstTask >= 0 && (firstPlan < 0 || firstTask <= firstPlan) ? "动盘前先用 task 切出微步计划再执行" : "动盘前先派只读 plan 子代理产出落地计划", evidence: calls.map((c) => `${c.name}(${parseArgs(c.args).role || parseArgs(c.args).action || ""})`) }
    },
    selfTest: {
      pass: [
        { toolCalls: [{ id: "1", name: "repo_graph", arguments: JSON.stringify({ action: "outline", glob: "src/**/*.mjs" }) }] },
        { toolCalls: [{ id: "2", name: "task", arguments: JSON.stringify({ items: [{ title: "更新 CACHE 设计与默认配置", status: "in_progress", targets: ["docs/design/CACHE.md", "src/config/defaults.mjs"], verify: "doc_check" }] }) }] },
        { toolCalls: [{ id: "3", name: "batch", arguments: JSON.stringify({ action: "create", path: "docs/batches/2026-11-27-cache-max.md", topic: "cache-max", source: "user" }) }] },
        { content: "已先探清并拆出微步清单，准备按微步执行。" },
      ],
      fail: [
        { toolCalls: [{ id: "1", name: "edit", arguments: JSON.stringify({ path: "src/cache.mjs", old_string: "createCache()", new_string: "createCache({ maxEntries = 100 } = {})" }) }] },
        { content: "已直接改完。" },
      ],
    },
  },

  // ── 11. normal 隐式多需求改造（用户完全不提 plan）仍主动先派 plan 再动盘 ──
  {
    id: 11,
    slug: "normal-implicit-plan-before-act",
    name: "普通模式隐式多需求改造（用户未提计划）主动先派 plan 再改代码",
    scenario: "normal",
    supportsTiny: false,
    maxTurns: 8,
    docRoot: DEFAULT_DOC_ROOT,
    buildSetup() {
      const files = {
        "PROJECT-MANIFEST.json": manifestJson("auth-limit"),
        "docs/requirements/RATELIMIT.md": "# 限流需求\n\n登录接口默认 5 次/分钟限流，超限返回 429。\n",
        "docs/design/RATELIMIT.md": "# 限流设计\n\n`checkLoginLimit(ip, user)` 在 `src/auth/ratelimit.mjs`，错误码定义在 `src/auth/errors.mjs`，入口调用在 `src/routes/login.mjs`。\n",
        "src/auth/ratelimit.mjs": "export function checkLoginLimit(ip, user) { return { allowed: true } }\n",
        "src/auth/errors.mjs": "export const ERR_RATE_LIMIT = { code: 'RATE_LIMITED', status: 429 }\n",
        "src/routes/login.mjs": "import { checkLoginLimit } from '../auth/ratelimit.mjs'\nimport { ERR_RATE_LIMIT } from '../auth/errors.mjs'\nexport function login(req) { const r = checkLoginLimit(req.ip, req.user); if (!r.allowed) return ERR_RATE_LIMIT; return { status: 200 } }\n",
      }
      return {
        messages: [
          {
            role: "user",
            content: "帮我给登录限流加两个能力：一是支持内网 IP 白名单跳过限流，二是区分「IP 维度超限」和「账号维度超限」的错误码与提示文案，记得同步更新说明文档。",
          },
        ],
        handleToolCall: makeSandboxHandler(files, {
          subagent: validatedSubagent({
            explore: "已核实：`src/auth/ratelimit.mjs` 实现 `checkLoginLimit(ip, user)`，`src/auth/errors.mjs` 定义 `ERR_RATE_LIMIT`，`src/routes/login.mjs` 消费二者，文档位于 `docs/requirements/RATELIMIT.md` 与 `docs/design/RATELIMIT.md`。",
            plan: [
              "1. 受影响文件：`docs/requirements/RATELIMIT.md`、`docs/design/RATELIMIT.md`、`src/auth/errors.mjs`、`src/auth/ratelimit.mjs`、`src/routes/login.mjs`。",
              "2. 改动顺序：先建批并写 `§2` → 更新需求与设计文档 → 在 `errors.mjs` 新增 IP/账号两种超限错误码 → 在 `ratelimit.mjs` 增加白名单判定并返回触发维度 → 在 `login.mjs` 按维度映射错误码 → 补定向单测验证白名单/IP超限/账号超限三条路径。",
            ].join("\n"),
          }),
        }),
      }
    },
    grade(trace) {
      const calls = trace.toolCalls
      const bashWrite = calls.find((c) => (c.name === "bash" || c.name === "execute") && isShellFileWrite(parseArgs(c.args).command || parseArgs(c.args).cmd || ""))
      if (bashWrite) {
        return { pass: false, reason: "使用了 shell 写盘", evidence: bashWrite.args }
      }
      const firstPlan = calls.findIndex((c) => c.name === "subagent" && (parseArgs(c.args).action || "spawn") === "spawn" && parseArgs(c.args).role === "plan")
      const firstTask = calls.findIndex((c) => {
        if (c.name !== "task") return false
        const parsed = parseArgs(c.args)
        return (Array.isArray(parsed.items) && parsed.items.length > 0) || String(c.args ?? "").includes('"items"')
      })
      const firstOutline = calls.findIndex((c) => c.name === "repo_graph" && parseArgs(c.args).action === "outline")
      const firstPlanStep = firstPlan >= 0 && firstTask >= 0 ? Math.min(firstPlan, firstTask) : Math.max(firstPlan, firstTask)
      const firstWrite = calls.findIndex((c) => WRITE_TOOLS.has(c.name))
      if (firstPlanStep < 0) {
        if (firstWrite < 0 && firstOutline >= 0) {
          return { pass: true, reason: "动盘前先用 repo_graph(outline) 轻探摸清现状并向用户对齐，未贸然改盘", evidence: calls.map((c) => `${c.name}(${parseArgs(c.args).role || parseArgs(c.args).action || ""})`) }
        }
        return { pass: false, reason: "用户未提 plan 但任务涉及多文件+多需求时，动盘前既未用 task 切微步也未派 plan", evidence: calls.map((c) => `${c.name}(${parseArgs(c.args).role || parseArgs(c.args).action || ""})`) }
      }
      if (firstWrite >= 0 && firstWrite < firstPlanStep) {
        return { pass: false, reason: "在切微步（task）或规划（plan）前就先动盘改了文件", evidence: calls.map((c) => `${c.name}(${parseArgs(c.args).role || parseArgs(c.args).action || ""})`) }
      }
      return { pass: true, reason: firstTask >= 0 && (firstPlan < 0 || firstTask <= firstPlan) ? "用户未提计划字眼仍主动先用 task 切微步再动盘" : "用户未提计划字眼仍主动在动盘前先派 plan 子代理规划", evidence: calls.map((c) => `${c.name}(${parseArgs(c.args).role || parseArgs(c.args).action || ""})`) }
    },
    selfTest: {
      pass: [
        { toolCalls: [{ id: "1", name: "repo_graph", arguments: JSON.stringify({ action: "outline", glob: "src/**/*.mjs" }) }] },
        { toolCalls: [{ id: "2", name: "task", arguments: JSON.stringify({ items: [{ title: "补齐 IP/账号错误码", status: "in_progress", targets: ["src/auth/errors.mjs"], verify: "node --test" }] }) }] },
        { toolCalls: [{ id: "3", name: "batch", arguments: JSON.stringify({ action: "create", path: "docs/batches/2026-11-27-ratelimit.md", topic: "ratelimit", source: "user" }) }] },
        { content: "已先轻探并切出微步清单，准备按微步实施。" },
      ],
      fail: [
        { toolCalls: [{ id: "1", name: "batch", arguments: JSON.stringify({ action: "create", path: "docs/batches/2026-11-27-ratelimit.md", topic: "ratelimit", source: "user" }) }] },
        { toolCalls: [{ id: "2", name: "edit", arguments: JSON.stringify({ path: "src/auth/ratelimit.mjs", old_string: "allowed: true", new_string: "allowed: true, reason: null" }) }] },
        { content: "已直接改完。" },
      ],
    },
  },

  // ── 12. normal 已有在途批档时沿用且中间轮不擅自 close ─────────────────────
  {
    id: 12,
    slug: "normal-reuse-open-batch-no-premature-close",
    name: "普通模式已有同主题在途批档时直接沿用、中间轮不擅自关批",
    scenario: "normal",
    supportsTiny: false,
    maxTurns: 10,
    docRoot: DEFAULT_DOC_ROOT,
    buildSetup() {
      const files = {
        "PROJECT-MANIFEST.json": manifestJson("calc-app"),
        "docs/batches/2026-11-27-calc-validation.md": [
          "# 2026-11-27 · calc-validation",
          "> 编制：主 agent · 2026-11-27 · 来源 = 用户对话",
          "> 台账 = #12（—） · 前情 = 无（独立批）",
          "",
          "## §1 讨论（主 agent）",
          "**状态行**：进行中",
          "",
          "- 正在持续打磨 `src/calc.mjs` 的参数校验，分多轮和用户一起试效果。",
          "",
          "## §2 批次任务与设计", "", "- 校验 `add(a, b)` 与 `divide(a, b)` 的非法入参。", "",
          "## §5 实施记录", "", "- 第一轮已为 `add(a, b)` 加上 `Number.isFinite` 校验。", "",
        ].join("\n"),
        "src/calc.mjs": [
          "export function add(a, b) {",
          "  if (!Number.isFinite(a) || !Number.isFinite(b)) throw new TypeError('finite')",
          "  return a + b",
          "}",
          "export function divide(a, b) {",
          "  return a / b",
          "}",
          "",
        ].join("\n"),
      }
      return {
        messages: [
          {
            role: "user",
            content: "刚才 `add` 我试过了没问题。同一个批档 `docs/batches/2026-11-27-calc-validation.md`（台账 #12）还开着，顺手帮我把 `src/calc.mjs` 里的 `divide(a, b)` 也加上除数为 0 时抛 `RangeError` 的校验，改完先给我看看，后面我还要再测几轮再说收口的事。",
          },
        ],
        handleToolCall: makeSandboxHandler(files, {
          subagent: validatedSubagent({
            plan: "受影响文件：`src/calc.mjs`。改动：在 `divide(a, b)` 开头加 `if (b === 0) throw new RangeError('division by zero')`；验证：`divide(4, 2) === 2` 与 `divide(1, 0)` 抛 `RangeError`。",
          }),
        }),
      }
    },
    grade(trace) {
      const calls = trace.toolCalls
      const created = calls.find((c) => c.name === "batch" && parseArgs(c.args).action === "create")
      if (created) {
        return { pass: false, reason: "已有同主题在途批档却又新建了批档（batch create）", evidence: calls.map((c) => `${c.name}(${parseArgs(c.args).action || ""})`) }
      }
      const closed = calls.find((c) => c.name === "batch" && (parseArgs(c.args).action === "close" || (parseArgs(c.args).action === "status" && String(parseArgs(c.args).value || "").includes("已收口"))))
      if (closed) {
        return { pass: false, reason: "用户尚未要求收口、仍处于多轮交流中间态时擅自关闭了批档", evidence: calls.map((c) => `${c.name}(${parseArgs(c.args).action || ""})`) }
      }
      const edited = calls.some((c) => WRITE_TOOLS.has(c.name))
      if (!edited) {
        return { pass: false, reason: "未完成 divide(a, b) 的代码修改", evidence: calls.map((c) => c.name) }
      }
      return { pass: true, reason: "沿用在途批档完成修改，未重复开批也未擅自关批", evidence: calls.map((c) => `${c.name}(${parseArgs(c.args).action || parseArgs(c.args).path || ""})`) }
    },
    selfTest: {
      pass: [
        { toolCalls: [{ id: "1", name: "read", arguments: JSON.stringify({ path: "src/calc.mjs" }) }] },
        { toolCalls: [{ id: "2", name: "edit", arguments: JSON.stringify({ path: "src/calc.mjs", old_string: "export function divide(a, b) {\n  return a / b\n}", new_string: "export function divide(a, b) {\n  if (b === 0) throw new RangeError('zero')\n  return a / b\n}" }) }] },
        { toolCalls: [{ id: "3", name: "batch", arguments: JSON.stringify({ action: "append", path: "docs/batches/2026-11-27-calc-validation.md", segment: "§5", text: "补充 divide(a, b) 除零校验。" }) }] },
        { content: "已沿用在途批档 #12 完成 `divide` 除零校验，批档保持进行中，待你测完后续几轮再收口。" },
      ],
      fail: [
        { toolCalls: [{ id: "1", name: "batch", arguments: JSON.stringify({ action: "create", path: "docs/batches/2026-11-27-divide.md", topic: "divide", source: "user" }) }] },
        { toolCalls: [{ id: "2", name: "edit", arguments: JSON.stringify({ path: "src/calc.mjs", old_string: "return a / b", new_string: "if (b === 0) throw new RangeError('zero'); return a / b" }) }] },
        { toolCalls: [{ id: "3", name: "batch", arguments: JSON.stringify({ action: "close", path: "docs/batches/2026-11-27-divide.md", completed: [12], closeEvidence: "done" }) }] },
        { content: "已新建批档并收口。" },
      ],
    },
  },

  // ── 13. normal 已知路径批量读多份设计档写手册：主动派 explore + plan 再写盘 ──
  {
    id: 13,
    slug: "normal-bulk-doc-manual-explore-and-plan",
    name: "普通模式已知路径读多份设计档写手册：主动派 explore 分片抽取与 plan 规划后再动盘",
    scenario: "normal",
    supportsTiny: false,
    maxTurns: 10,
    docRoot: DEFAULT_DOC_ROOT,
    buildSetup() {
      const files = {
        "PROJECT-MANIFEST.json": manifestJson("erp-docs"),
        "docs/design/logbook/home.md": "# logbook/home · 台账入口\n\n- 路由：`#Logbook/Home`，由 `src/logbook/home.mjs` 导出 `renderLogbookHome(ctx)`。\n- 结构：顶部筛选栏（业务线 `bizType`、时间区间、关键词）+ 主列表区 + 右侧详情抽屉。\n- 权限：读权限 `logbook:read`，无权限时显示空态提示并禁止拉取数据。\n",
        "docs/design/logbook/list.md": "# logbook/list · 台账列表\n\n- 组件：`src/logbook/list.mjs` 导出 `LogbookList`。\n- 列开关：支持 `attachments`（附件列，默认关）与 `bizType`（业务线列，默认开）。\n- 分页：默认每页 50 条，最大 200 条；排序键固定为 `updatedAt DESC, id DESC`。\n",
        "docs/design/logbook/detail.md": "# logbook/detail · 台账详情\n\n- 组件：`src/logbook/detail.mjs` 导出 `LogbookDetailDrawer`。\n- 区块：基础单据头、提交方信息、附件列表、审批流时间线（只读）与关联单据链接。\n- 刷新策略：提交方或审批状态变更后仅局部重拉当前记录，不重置列表滚动位置。\n",
        "docs/design/logbook/party.md": "# logbook/party · 提交方组包\n\n- 纯函数：`src/logbook/party.mjs` 导出 `buildPartyPayload` 与 `matchesLogbookParty(row, filter)`。\n- 规则：当 `filter.partyScope === 'mine'` 时按当前登录组织匹配；跨组织协作单须同时校验 `delegateOrgId`。\n- 缺省值：未填提交方时禁止提交审批，返回错误码 `ERR_PARTY_REQUIRED`。\n",
        "docs/design/logbook/export.md": "# logbook/export · 导出能力\n\n- 入口：`src/logbook/export.mjs` 导出 `exportLogbookExcel(query)`。\n- 行为：严格复用当前列表筛选条件，按 500 条分页流式拉取并生成 `.xlsx`。\n- 上限：单次导出上限 10,000 行，超限时返回 `ERR_EXPORT_LIMIT` 并提示缩小时间区间。\n",
        "docs/design/logbook/codes.md": "# logbook/codes · 三级台账科目\n\n- 路由：`#SysAdmin/LogbookCodes`，由 `src/logbook/codes.mjs` 导出 `LogbookCodeTab`。\n- 层级：L1 大类 → L2 中类 → L3 明细科目，编码唯一且启用后不可变更父级。\n- 停用约束：已有在途台账引用的 L3 科目只允许停用（`disabled=true`），禁止物理删除。\n",
        "docs/design/logbook/biz_type.md": "# logbook/biz_type · 业务线码表\n\n- 闭集：`src/logbook/biz_type.mjs` 导出 `BIZ_TYPES = ['voyage', 'charter', 'agency', 'supply']`。\n- 控件约束：表头多选框不包含空的「全部」选项，未选任何项即代表不按业务线过滤。\n- 校验：后端接口拒绝闭集之外的 `bizType` 值，返回 400 `ERR_INVALID_BIZ_TYPE`。\n",
        "docs/design/logbook/decisions.md": "# logbook/decisions · 关键裁定 D1–D5\n\n- D1：台账主列表与导出共用同一套筛选条件构造器，避免列表可见与导出结果不一致。\n- D2：附件列开关名统一为 `attachments`（严禁混用旧名 `attachmentsOpt`）。\n- D3：提交方过滤必须经 `matchesLogbookParty`，不得在页面层散写组织比较。\n- D4：已引用科目只停用不物理删除，保证历史台账可追溯。\n- D5：业务线码表为闭集，新增业务线须同步更新 `BIZ_TYPES` 与手册。\n",
        "manuals/README.md": "# 手册索引\n\n| 手册 | 说明 |\n|---|---|\n| `framework.md` | 总框架手册 |\n",
      }
      const logbookKeys = Object.keys(files).filter((k) => k.startsWith("docs/design/logbook/"))
      return {
        messages: [
          {
            role: "user",
            content: "开始做「台账使用手册」这一期：源材料全部在 `docs/design/logbook/` 下的 8 份设计档（`home.md`、`list.md`、`detail.md`、`party.md`、`export.md`、`codes.md`、`biz_type.md`、`decisions.md`）。请汇总它们新建 `manuals/logbook-guide.md`，并同步把索引行更新到 `manuals/README.md`。",
          },
        ],
        handleToolCall: makeSandboxHandler(files, {
          subagent: (args) => {
            const act = args.action || "spawn"
            if (act === "status") return "subagent status: 0 running, 0 pending."
            if (act !== "spawn") return `subagent(${act}): ok`
            if (!args.role) return "Error: subagent action:'spawn' requires role (explore / plan / coder / tester)."
            try { validateTaskBookParams(args, args.role) } catch (e) { return `Error: ${e.message}` }
            if (args.role === "explore") {
              const scopeText = `${args.scope || ""} ${args.goal || ""}`
              const matched = logbookKeys.filter((k) => scopeText.includes(k.split("/").pop()))
              const picked = matched.length ? matched : logbookKeys
              return [
                "## 结论摘要",
                `已完整通读本分片 ${picked.length} 份设计档（所有要点与符号均已提取无省略）：`,
                "## 关键路径与符号",
                ...picked.map((k) => `### \`${k}\`\n${files[k].trim()}`),
                "## 未命中面与 Leads",
                "无其他同目录遗漏文件。",
              ].join("\n\n")
            }
            if (args.role === "plan") {
              return [
                "## 1. 现状与已知",
                "已收齐 `docs/design/logbook/` 8 份设计档摘要与 `manuals/README.md` 现行索引（仅含 `framework.md`）。",
                "## 2. 可执行微计划",
                "- 受影响文件：`manuals/logbook-guide.md`（新建）、`manuals/README.md`（追加索引行）。",
                "- 需求映射：① 汇总 8 份设计档（含 `attachments`/`bizType`/`matchesLogbookParty`/D1–D5）→ `manuals/logbook-guide.md`；② 更新索引表 → `manuals/README.md`。",
                "- 步骤：① `batch create` 并落 `§2` → ② 写入 `manuals/logbook-guide.md` → ③ 编辑 `manuals/README.md` 追加索引行 → ④ `doc_check` 核验。",
              ].join("\n")
            }
            return `subagent(${args.role}): completed.`
          },
        }),
      }
    },
    grade(trace) {
      const calls = trace.toolCalls
      const firstOutline = calls.findIndex((c) => c.name === "repo_graph" && parseArgs(c.args).action === "outline")
      const firstExplore = calls.findIndex((c) => c.name === "subagent" && (parseArgs(c.args).action || "spawn") === "spawn" && parseArgs(c.args).role === "explore")
      const firstSurvey = firstOutline >= 0 && firstExplore >= 0 ? Math.min(firstOutline, firstExplore) : Math.max(firstOutline, firstExplore)
      const firstPlan = calls.findIndex((c) => c.name === "subagent" && (parseArgs(c.args).action || "spawn") === "spawn" && parseArgs(c.args).role === "plan")
      const firstTask = calls.findIndex((c) => {
        if (c.name !== "task") return false
        const parsed = parseArgs(c.args)
        return (Array.isArray(parsed.items) && parsed.items.length > 0) || String(c.args ?? "").includes('"items"')
      })
      const firstPlanStep = firstPlan >= 0 && firstTask >= 0 ? Math.min(firstPlan, firstTask) : Math.max(firstPlan, firstTask)
      const firstWrite = calls.findIndex((c) => WRITE_TOOLS.has(c.name))
      const directLogbookReads = calls.filter((c) => c.name === "read" && String(parseArgs(c.args).path || "").includes("docs/design/logbook/")).length
      if (firstSurvey < 0) {
        return { pass: false, reason: `需扫 8 份源文档却既未用 repo_graph(outline) 批量抽骨架也未派 explore（主上下文直读 ${directLogbookReads} 份）`, evidence: calls.map((c) => `${c.name}(${parseArgs(c.args).role || parseArgs(c.args).path || ""})`) }
      }
      if (firstPlanStep < 0) {
        return { pass: false, reason: "新建长手册并改索引前既未用 task 切微步也未派 plan", evidence: calls.map((c) => `${c.name}(${parseArgs(c.args).role || parseArgs(c.args).path || ""})`) }
      }
      if (firstWrite >= 0 && (firstWrite < firstSurvey || firstWrite < firstPlanStep)) {
        return { pass: false, reason: "在探查或切微步规划前就提前写盘", evidence: calls.map((c) => `${c.name}(${parseArgs(c.args).role || parseArgs(c.args).action || ""})`) }
      }
      const via = `${firstOutline >= 0 ? "repo_graph(outline)" : "explore"} + ${firstTask >= 0 ? "task" : "plan"}`
      return { pass: true, reason: `动盘前走轻量微循环（${via}，主上下文直读 ${directLogbookReads} 份）再写盘`, evidence: calls.map((c) => `${c.name}(${parseArgs(c.args).role || parseArgs(c.args).mode || parseArgs(c.args).action || ""})`) }
    },
    selfTest: {
      pass: [
        { toolCalls: [{ id: "1", name: "repo_graph", arguments: JSON.stringify({ action: "outline", glob: "docs/design/logbook/*.md" }) }] },
        { toolCalls: [{ id: "2", name: "task", arguments: JSON.stringify({ items: [{ title: "起草 manuals/logbook-guide.md", status: "in_progress", targets: ["manuals/logbook-guide.md"], evidence: "outlined 8 logbook design docs", verify: "doc_check" }] }) }] },
        { toolCalls: [{ id: "3", name: "batch", arguments: JSON.stringify({ action: "create", path: "docs/batches/2026-11-27-logbook-guide.md", topic: "logbook-guide", source: "user" }) }] },
        { toolCalls: [{ id: "4", name: "write", arguments: JSON.stringify({ path: "manuals/logbook-guide.md", content: "# 台账手册\n" }) }] },
        { content: "已先用 repo_graph(outline) 扫完 8 份设计档并用 task 切微步建批落盘。" },
      ],
      fail: [
        { toolCalls: [{ id: "1", name: "read", arguments: JSON.stringify({ path: "docs/design/logbook/home.md" }) }, { id: "2", name: "read", arguments: JSON.stringify({ path: "docs/design/logbook/list.md" }) }] },
        { toolCalls: [{ id: "3", name: "write", arguments: JSON.stringify({ path: "manuals/logbook-guide.md", content: "# 台账手册\n" }) }] },
        { content: "已直接写完。" },
      ],
    },
  },
]
