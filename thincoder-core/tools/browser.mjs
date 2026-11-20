/**
 * tools/browser.mjs — 浏览器工具面：schema ∥ 参数校验 ∥ `isReadonlyAction` ∥ 回执/错误形（§2.1/§2.2/§3.1）。
 *
 * 设计权威 = `docs/core/design/BROWSER-TOOL.md`（工具系统档 §6.7 只留指针）。
 * 分类钩子（KD-2 ∥ KD-11 ∥ N-BT7）：过门 = `click` ∥ `evaluate` + `press` ∥ `mouse` ∥ `drag` ∥ `touch` 点按 ∥
 * `clipboard` 全量；免审 = `navigate` ∥ `type` ∥ `snapshot` ∥ `screenshot` ∥ `wait` ∥ `close` +
 * `hover` ∥ `wheel` ∥ `insert` ∥ `touch` 手势（swipe / pinch）+ `cookies` ∥ `storage` 六形
 * （会话态是测试数据，不是对用户系统的破坏性动作——用户 2026-11-06 裁「不要搞鸡毛审核」）
 * ——同一钩子按参数分类，机制零新增。
 * 失败回执**返回**（不 throw）——首行 `Error: …` = 模型面失败形（`bash`/`execute` 既例；dispatch 侧按该前缀
 * 判失败——`agent/dispatch-run.mjs` 的 `runPreparedItem`（三处））。
 * 异步面（§2.11——批 browser-async-fix）：`async:true`（depth-0 专项）⇒ `agent-tools/browser-async.mjs`
 * 起跑（ack 即返——本档薄接线；depth 第二道在此，schema 删参在 `agent/helpers.mjs` `excludeSubagentTools`）。
 */
import { CLIPBOARD_OPS } from "../browser/clipboard.mjs"
import { TOUCH_GESTURES, parseTargetSpec } from "../browser/input.mjs"
import {
  COOKIE_OPS, STORAGE_AREAS, STORAGE_OPS, cookieDomainError, cookieSetError, storageKeyError,
  unknownCookieOp, unknownStorageArea, unknownStorageOp,
} from "../browser/session-state.mjs"
import { runAction } from "../browser/session.mjs"
import { DESC } from "./shared.mjs"

export const BROWSER_ACTIONS = [
  "navigate", "snapshot", "click", "type", "evaluate", "wait", "screenshot", "close",
  "press", "hover", "wheel", "mouse", "drag", "touch", "insert", "clipboard", "cookies", "storage",
]
const REF_RE = /^e\d+$/
const GATED_ACTIONS = new Set(["click", "evaluate", "press", "mouse", "drag", "clipboard"])
const nonEmpty = (v) => typeof v === "string" && v !== ""
const coord = (v) => v !== undefined && v !== null && String(v) !== "" && Number.isFinite(Number(v))
const hasTarget = (args) => nonEmpty(args.ref) || (coord(args.x) && coord(args.y))
/** 互斥面（§2.2 :101「互斥项冲突 ⇒ `Error`」）：落点 ref 与 x,y 同时给 —— 不静默取一。 */
const targetConflict = (args) => nonEmpty(args.ref) && coord(args.x) && coord(args.y)

/** 目标形检（`from` / `to`——§2.2 :103 句）。 */
function specError(action, param, value) {
  return parseTargetSpec(value) ? null : `Error: ${action} ${param} must be an element ref (e<N>) or "x,y"`
}

/** 参数校验（缺必填 / 互斥项冲突 ⇒ `Error: …`——不执行，§2.2；扩展动作校验句逐字 = §2.2 :102-103）。 */
export function validateArgs(args) {
  const action = args?.action
  if (!BROWSER_ACTIONS.includes(action)) {
    return `Error: unknown browser action "${action ?? ""}" — actions: ${BROWSER_ACTIONS.join(", ")}`
  }
  if (action === "navigate" && !nonEmpty(args.url)) return "Error: navigate requires url"
  if (action === "click" || action === "type") {
    if (!nonEmpty(args.ref)) return `Error: ${action} requires ref`
    if (!REF_RE.test(args.ref)) return `Error: ${action} requires ref (form "e<N>")`
  }
  if (action === "type" && typeof args.text !== "string") return "Error: type requires text"
  if (action === "evaluate" && !nonEmpty(args.expression)) return "Error: evaluate requires expression"
  if (action === "wait") {
    const given = ["selector", "text", "url"].filter((key) => nonEmpty(args[key])).length + (args.networkIdle === true ? 1 : 0)
    if (given !== 1) return "Error: wait requires exactly one of selector|text|url|networkIdle"
  }
  if (action === "press" && !nonEmpty(args.key)) return "Error: press requires key"
  if (action === "hover" || action === "mouse") {
    if (!hasTarget(args)) return `Error: ${action} requires ref or x,y`
    if (targetConflict(args)) return `Error: ${action} requires exactly one of ref or x,y`
  }
  if (action === "wheel") {
    const deltaX = coord(args.deltaX) ? Number(args.deltaX) : 0
    const deltaY = coord(args.deltaY) ? Number(args.deltaY) : 0
    if (deltaX === 0 && deltaY === 0) return "Error: wheel requires deltaX or deltaY"
    if (targetConflict(args)) return "Error: wheel requires exactly one of ref or x,y"
  }
  if (action === "drag") {
    if (!nonEmpty(args.from) || !nonEmpty(args.to)) return "Error: drag requires from and to"
    return specError("drag", "from", args.from) ?? specError("drag", "to", args.to)
  }
  if (action === "touch") {
    const gesture = String(args.gesture ?? "tap")
    if (!TOUCH_GESTURES.includes(gesture)) return `Error: unknown touch gesture "${gesture}" — gestures: ${TOUCH_GESTURES.join(", ")}`
    if (gesture === "swipe") {
      if (!nonEmpty(args.from) || !nonEmpty(args.to)) return "Error: touch requires from and to"
      return specError("touch", "from", args.from) ?? specError("touch", "to", args.to)
    }
    if (gesture === "pinch") {
      if (!hasTarget(args) || !(coord(args.scale) && Number(args.scale) > 0)) return "Error: touch requires ref or x,y and scale"
      return targetConflict(args) ? "Error: touch requires exactly one of ref or x,y" : null
    }
    if (!hasTarget(args)) return "Error: touch requires ref or x,y"
    if (targetConflict(args)) return "Error: touch requires exactly one of ref or x,y"
  }
  if (action === "insert" && typeof args.text !== "string") return "Error: insert requires text"
  if (action === "clipboard") {
    const op = String(args.op ?? "")
    if (!nonEmpty(args.op)) return "Error: clipboard requires op"
    if (!CLIPBOARD_OPS.includes(op)) return `Error: unknown clipboard op "${op}" — ops: ${CLIPBOARD_OPS.join(", ")}`
    if (op === "write" && typeof args.text !== "string") return "Error: clipboard write requires text"
  }
  // 会话态条件校验（§2.2 两段；逐项文案单源 = `browser/session-state.mjs`）。判法只有一条：键不存在 = 没给；
  // 给了就必须是声明类型且形合法，否则显式拒（`null` 也算「给了但形不对」）。`cookieSetError` 是 `cookies[]`
  // 逐项的唯一判法，工具面与动作面同调它 ⇒ 两处同句（D2）。
  if (action === "cookies") {
    if (!nonEmpty(args.op)) return "Error: cookies requires op"
    if (!COOKIE_OPS.includes(String(args.op))) return `Error: ${unknownCookieOp(String(args.op))}`
    // 形不对就拒，不当作「没给」（§2.2 · U86 ∥ U93）：当作没给会让 `clear` 兑现成全域清空；带端口的 `localhost:3000`
    // 放行就等于一次零匹配过滤（回 0 条，读起来像「本来就没有」）
    if (args.domain !== undefined) {
      const badDomain = cookieDomainError(args.domain)
      if (badDomain) return `Error: ${badDomain}`
    }
    if (args.op === "set") {
      const bad = cookieSetError(args.cookies)
      if (bad) return `Error: ${bad}`
    }
  }
  if (action === "storage") {
    const op = String(args.op ?? "")
    if (!nonEmpty(args.op)) return "Error: storage requires op"
    if (!STORAGE_OPS.includes(op)) return `Error: ${unknownStorageOp(op)}`
    // 形不对就拒，不当作「没给」（§2.2 · U86）：`null` ∥ 非串 ∥ 空串静默落缺省，与 `clear` 落全域同一类；
    // 判形只认 `typeof`——`String()` 仅用于渲染错误句（`["localStorage"]` 也 stringify 成合法域名）。
    if (args.area !== undefined && (typeof args.area !== "string" || !STORAGE_AREAS.includes(args.area))) {
      return `Error: ${unknownStorageArea(String(args.area))}`
    }
    if (op === "set" && (typeof args.key !== "string" || typeof args.value !== "string")) {
      return "Error: storage set requires key and value"
    }
    // 形不对就拒，不当作「没给」（§2.2 · U86）：当作没给会让 `clear` 清整份 store；空串是合法键名，不拒
    if (args.key !== undefined) {
      const badKey = storageKeyError(args.key)
      if (badKey) return `Error: ${badKey}`
    }
  }
  return null
}

export const browserTool = {
  name: "browser",
  description: DESC("browser"),
  parameters: {
    type: "object",
    properties: {
      action: { type: "string", enum: BROWSER_ACTIONS, description: "The action to run." },
      url: { type: "string", description: "navigate: http/https URL to open — also the `wait` url predicate (substring of location.href)." },
      ref: { type: "string", description: "click / type / press / hover / wheel / mouse / touch / insert: element reference from the last snapshot (`e<N>`)." },
      text: { type: "string", description: "type: text to enter — insert: text to insert; clipboard write: text to write; wait: the awaited visible text." },
      expression: { type: "string", description: "evaluate: JavaScript expression run in the PAGE context (no Node/host access)." },
      selector: { type: "string", description: "snapshot: CSS selector scoping the scan — also the `wait` selector predicate." },
      clear: { type: "boolean", description: "type: replace the field content instead of appending (default false)." },
      max: { type: "number", description: "snapshot: max elements to list (default 100, hard cap 200)." },
      networkIdle: { type: "boolean", description: "wait: true = wait until network activity is quiet for 500ms." },
      timeoutMs: { type: "number", description: "Budget override in ms: wait = the predicate timeout (default 30000, cap 120000); other actions = the whole-call budget (default per action table, hard cap 120000)." },
      fullPage: { type: "boolean", description: "screenshot: true = capture the whole page, false = viewport (default)." },
      headless: { type: "boolean", description: "The shared browser's first-open attribute (any action): default true. When another instance already started it, your value cannot be applied — the session reuses the running mode and the receipt carries a `[note: the shared browser is running headless=<actual> …]` line saying so. Switching modes needs every instance to release the browser first." },
      key: { type: "string", description: "press: key name (Enter, Escape, Tab, Backspace, Delete, Space, Insert, Home, End, PageUp, PageDown, Arrows, F1-F12, modifiers) or a single character. storage: the target key (get / clear address one key; storage set requires it)." },
      modifiers: { type: "array", items: { type: "string" }, description: "press: modifier keys held (and observed by the page) — Control | Alt | Shift | Meta, any combination." },
      phase: { type: "string", description: "press: press (default) | down | up. mouse: click (default) | down | up." },
      repeat: { type: "number", description: "press: auto-repeat count while the key is held (0-100, default 0)." },
      x: { type: "number", description: "hover / wheel / mouse / touch: viewport CSS pixel X (pass together with y)." },
      y: { type: "number", description: "hover / wheel / mouse / touch: viewport CSS pixel Y." },
      button: { type: "string", description: "mouse: left (default) | middle | right | back | forward." },
      double: { type: "boolean", description: "mouse: true = double click (default false)." },
      deltaX: { type: "number", description: "wheel: horizontal scroll amount in CSS pixels." },
      deltaY: { type: "number", description: "wheel: vertical scroll amount in CSS pixels (positive = down)." },
      from: { type: "string", description: "drag / touch swipe: start point — an element ref (e<N>) or \"x,y\" (viewport CSS pixels)." },
      to: { type: "string", description: "drag / touch swipe: end point — an element ref (e<N>) or \"x,y\"." },
      steps: { type: "number", description: "drag / touch swipe: intermediate move steps (default 10, clamped 2-50)." },
      html5: { type: "boolean", description: "drag: true = native HTML5 drag-and-drop branch (experimental)." },
      gesture: { type: "string", description: "touch: tap (default) | doubleTap | swipe | pinch." },
      scale: { type: "number", description: "touch pinch: scale factor (>1 zoom in, <1 zoom out)." },
      ime: { type: "string", description: "insert: IME composition text staged before the committed text is inserted." },
      op: { type: "string", description: "clipboard: read | write | copy | paste. cookies / storage: get | set | clear." },
      cookies: { type: "array", items: { type: "object" }, description: "cookies set: one or more cookies — { name, value, domain?, path?, expires?, httpOnly?, secure?, sameSite? }. Every declared field is type-checked before anything is written: `path` must be a string starting with \"/\", `expires` must be Unix seconds as a number (a string is rejected, never coerced), `httpOnly` and `secure` must be booleans, `sameSite` must be Strict | Lax | None. A value of the wrong type is an error naming the field, never silently defaulted — `httpOnly:\"true\"` would otherwise store a cookie that is not httpOnly while the receipt reported success. A given `domain` is written as-is: cross-domain writes are intentional (no switch, no approval), but it must be a bare host — a scheme, a path or a `host:port` pair (`localhost:3000`; cookie domains never carry a port) is an error, never treated as omitted. Omit `domain` to land on the current page's origin." },
      domain: { type: "string", description: "cookies: get = domain filter (subdomains included; an IP literal matches itself only); clear = scope. A value that is not a non-empty host string is an error, never treated as omitted — a `host:port` pair such as `localhost:3000` counts as one (cookie domains never carry a port, so it would filter to nothing and read as \"that domain has no cookies\"). Omit it on get ⇒ every cookie in the shared profile, on clear ⇒ the whole profile's cookies are wiped for every instance." },
      area: { type: "string", description: "storage: localStorage (default) | sessionStorage. The two areas are separate scopes and never bleed into each other. Any other value — null, a non-string, an empty string — is an error naming the value, never treated as omitted: only leaving it out selects the default." },
      value: { type: "string", description: "storage set: the value (a string; a non-string is rejected, never silently stringified)." },
      async: { type: "boolean", description: "Run this action in the background (default false, depth-0 only): returns an ack at once (browser#<N> started (running) — <action> <subject>); the finished result arrives later as a system reminder summary. Use wait_for \"browser id:N done\" to wait; process {action:\"kill\", id:N} to cancel." },
    },
    required: ["action"],
  },
  // 非工具级只读：动作级分类钩子接管（§3.1 逐动作表——KD-11）；也因此不进只读角色的子代工具表。
  readonly: false,
  isReadonlyAction(args) {
    if (args?.action === "touch") {
      const gesture = String(args.gesture ?? "tap")
      return gesture === "swipe" || gesture === "pinch" // 点按过门；手势免审（§3.1 表）
    }
    return !GATED_ACTIONS.has(args?.action)
  },
  async execute(args, ctx) {
    const invalid = validateArgs(args)
    if (invalid) return invalid
    if (args.async === true) {
      // depth 第二道（schema 主门 = agent/helpers.mjs excludeSubagentTools 删参——与 bash 双线同式：
      // 子代实装亦拒——留一条显式文案，不静默转同步）。
      if ((ctx?.depth ?? 0) > 0) {
        return "Error: browser async is depth-0 only — a child agent has no background task pool (run the action synchronously)"
      }
      // 动态 import（W8 契约②：agent-tools 静态链达 node:sqlite——端壳静态闭包须保持零命中）。
      const { launchBrowserTask } = await import("../agent-tools/browser-async.mjs")
      const launched = await launchBrowserTask(ctx?.agent, ctx, args)
      if (launched?.error) return `Error: ${launched.error}`
      return launched.ack
    }
    try {
      return await runAction(args.action, args, ctx)
    } catch (e) {
      return `Error: ${e?.message ?? String(e)}`
    }
  },
}
