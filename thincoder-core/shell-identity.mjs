/**
 * shell-identity.mjs — bash 工具**执行器身份与版本**探测单源（bash-executor-face 批 · 台账 #922——
 * 设计权威 = `docs/core/design/BASH-EXECUTOR-FACE.md` §2「接口契约」）。
 *
 * 探测源 = **spawn 同链镜像**（`tools/bash.mjs` spawn 的 `shell` 参数计算式）：
 *   config.shell（trim 后非空即用）→ win32 %COMSPEC% → 兜底字面 `cmd.exe`；
 *   非 win32 = `process.env.SHELL` → 兜底 `/bin/sh`（Node `shell:true` 兜底的事实陈述，非平台推断）。
 * 探测值 = 实际执行器（不是环境快照）；识别表未命中知名字 ⇒ `kind: "unknown"`（fail-open 零猜测——
 * 用户 2026-10-04 22:48 裁定③）；**零静态平台默认**（裁定①）。
 *
 * 版本 = **执行器自报**（`probeShellVersion` 起子进程问它），不从可执行文件名推断；探不到只写名字
 * （`shellVersionLine`），不回落任何版本号。身份写进会话头块那一行，工具描述不再带执行器声明。
 *
 * memo（进程生命周期 + 按配置值键控）先例 = `shell-candidates.mjs`（「shell 路径不热变化」同判据）；
 * 配置值变化 ⇒ memo 未命中重探（K2 配置变更刷新 ∥ 裁定①零静态同时成立）。
 * 测试缝 `_setComSpecForTest` 先例 = `shell-candidates.mjs` `_setShellDetectForTest`。
 */
import { execFile } from "node:child_process"

// 识别表（raw 尾段词 → 显示名 + 语法族）。匹配大小写不敏感，尾段词先剥 `.exe` 后缀（U3——
// `bash.exe` ∥ `cmd.exe` ∥ `pwsh.exe` 均须命中）；序 = 最特异优先：
// `pwsh` 先于 `powershell`；`sh` 排末（防 `fish` 尾段误命中——fish 自目在前）。
const IDENTITY_TABLE = Object.freeze([
  { word: "pwsh", name: "PowerShell (pwsh)", kind: "powershell" },
  { word: "powershell", name: "Windows PowerShell", kind: "powershell" },
  { word: "cmd", name: "cmd.exe", kind: "cmd" },
  { word: "bash", name: "bash", kind: "posix" },
  { word: "wsl", name: "wsl", kind: "posix" },
  { word: "fish", name: "fish", kind: "posix" },
  { word: "zsh", name: "zsh", kind: "posix" },
  { word: "sh", name: "sh", kind: "posix" },
])

/** 尾段词：raw 的最后一段非空词，剥尾 `.exe`（`C:\\...\\bash.exe` → `bash`；`pwsh` → `pwsh`）。 */
function lastWord(raw) {
  const parts = String(raw).trim().split(/[\\/:]+/).filter(Boolean)
  const tail = parts[parts.length - 1] ?? ""
  return tail.toLowerCase().replace(/\.exe$/i, "")
}

/**
 * 探测执行器身份。`configShell` = spawn 侧同一取值（`ctx.agent?.config?.shell ?? null`）。
 * 纯函数（不读环境外的状态；win32 分支内读 `%COMSPEC%`）；memo 按配置值键控。
 * @param {string|null|undefined} configShell
 * @returns {{ raw: string, name: string, kind: "cmd"|"powershell"|"posix"|"unknown", known: boolean }}
 */
export function resolveShellIdentity(configShell) {
  const key = configShell == null ? null : String(configShell)
  if (_memo.key === key) return _memo.value

  // 链 = spawn 侧同式：config.shell trim 后非空即用 → 空/缺省时 win32 读 %COMSPEC%（兜底字面
  // cmd.exe）∥ 非 win32 读 SHELL（兜底 /bin/sh）——探测值 = 实际执行器。
  const trimmed = key == null ? "" : key.trim()
  let raw
  if (trimmed) {
    raw = trimmed
  } else if (process.platform === "win32") {
    const comspec = _comSpecOverride !== null ? _comSpecOverride : process.env.ComSpec
    raw = comspec && comspec.trim() ? comspec : "cmd.exe"
  } else {
    const shell = process.env.SHELL
    raw = shell && shell.trim() ? shell : "/bin/sh"
  }

  const lw = lastWord(raw).toLowerCase()
  // pwsh 分流总则（设计档 §2）：powershell 族值面按 raw 尾段词命中 /pwsh/i 分流——
  // 命中 ⇒ pwsh 形；未命中 ⇒ Windows PowerShell（5.x）形。kind 枚举不动（识别表单目）。
  const pwshForm = /pwsh/i.test(lw)
  const hit =
    IDENTITY_TABLE.find((e) => lw === e.word) ??
    (pwshForm ? null : IDENTITY_TABLE.find((e) => lw.endsWith(e.word)))
  const value = hit
    ? { raw, name: hit.name, kind: hit.kind, known: true }
    : { raw, name: raw, kind: "unknown", known: false }
  _memo.key = key
  _memo.value = value
  return value
}

/** memo（进程生命周期 ∕ 按配置值键控——本档单点持有）。 */
const _memo = { key: undefined, value: null }

/** 版本探测的时间预算（ms）：`probeShellVersion` 的硬上限。装配点原值传入，本常量只说预算。 */
export const SHELL_VERSION_TIMEOUT_MS = 1200

/** 版本串文法：首个 `<数字>(.<数字>)+`——`5.1.22621.6133` ∥ `v24.19.0` ∥ `10.0.22631.6199` 都取这一段。 */
const VERSION_TOKEN_RE = /\d+(?:\.\d+)+/

/** 版本串上限（设计档 §2「版本串收窄」：首个版本 token、去空白换行、上限 32 字符）。 */
const VERSION_MAX_CHARS = 32

/** 单个探测命令的输出上限。超出时 Node 以 `ERR_CHILD_PROCESS_STDIO_MAXBUFFER` 结束子进程 ⇒ 本次按失败处理。 */
const VERSION_MAX_BUFFER = 64 * 1024

/**
 * kind ⇒ 探测命令的**参数**（可执行文件 = `identity.raw` 本身，不经 shell 拼串）。
 * `cmd` 那一行取 `ver` 报的 Windows 版本号：cmd.exe 没有另一条自报版本的面（设计档 §2 探测表）。
 * `unknown` 不在表内 ⇒ 不探测。
 */
const PROBE_ARGS = Object.freeze({
  powershell: Object.freeze(["-NoProfile", "-NonInteractive", "-Command", "$PSVersionTable.PSVersion.ToString()"]),
  posix: Object.freeze(["--version"]),
  cmd: Object.freeze(["/d", "/c", "ver"]),
})

/**
 * 版本单槽缓存：`raw` 记这份版本属于哪个执行器（`null` = 还没探过），`version` = 探测值
 * （探测失败同样缓存为 `null`——不为一条探不到的事实每回合重付一次代价）。
 */
const _versionCache = { raw: null, version: null }

/** 测试缝注入的版本（`null` = 没注入）。注入值优先于缓存与子进程。 */
let _versionForTest = null

/** 测试缝：注入 %COMSPEC% 读数（undefined = 复位真实环境读数）；注入即清两份缓存。 */
let _comSpecOverride = null
export function _setComSpecForTest(value) {
  _comSpecOverride = value === undefined ? null : value
  _memo.key = undefined
  _memo.value = null
  // 同一条身份链上的事实：身份重探了，版本缓存也跟着失效（两者同源）。
  _versionCache.raw = null
  _versionCache.version = null
}

/**
 * 探测执行器**自报**的版本（设计档 §2 探测表）。
 *
 * 硬上限 = `timeoutMs`：超时由 `execFile` 杀掉子进程、回调收到错误 ⇒ `null`。执行器启动失败、非零退出、
 * 输出里没有版本串、`kind: "unknown"`（识别表未命中，不探测）⇒ 同样 `null`。**永不抛、永不拒绝**——
 * 探测失败不该拦住一次 run；唯一抛出的情形是缺 `timeoutMs`（那是调用方的编码错误，不是探测失败）。
 *
 * 结果按 `identity.raw` 单槽缓存：同一个 raw 第二次调用零子进程。raw 变了 ⇒ 重探。
 * @param {{ raw: string, name: string, kind: string, known: boolean }} identity `resolveShellIdentity` 出参
 * @param {{ timeoutMs: number }} opts `timeoutMs` 必填、无默认（缺参即抛并点名该参数）
 * @returns {Promise<string|null>} 版本串 / `null`（探不到）
 */
export async function probeShellVersion(identity, { timeoutMs } = {}) {
  if (typeof timeoutMs !== "number" || !Number.isFinite(timeoutMs) || timeoutMs <= 0) {
    throw new Error(`probeShellVersion: \`timeoutMs\` is required (a positive number, no default) — pass SHELL_VERSION_TIMEOUT_MS; got ${JSON.stringify(timeoutMs)}`)
  }
  if (_versionForTest !== null) return _versionForTest
  const raw = rawOf(identity)
  if (_versionCache.raw === raw) return _versionCache.version
  const args = PROBE_ARGS[identity?.kind]
  const version = args ? await runProbe(raw, args, timeoutMs) : null
  _versionCache.raw = raw
  _versionCache.version = version
  return version
}

/**
 * 会话头那一行里 `Shell:` 的值（设计档 §2）：`<name>` 或 `<name> <version>`。
 * 同步、**只读缓存**（绝不起子进程——压缩后的头块重建走这里）。未探测 / 探测失败 /
 * `kind: "unknown"` ⇒ 只有 `<name>`；`unknown` 的 name 就是 raw 本身，认不出的执行器照样写进会话头。
 * @param {{ raw: string, name: string, kind: string, known: boolean }} identity `resolveShellIdentity` 出参
 * @returns {string}
 */
export function shellVersionLine(identity) {
  const name = identity?.name == null ? rawOf(identity) : String(identity.name)
  const version = cachedVersionFor(identity)
  return version ? `${name} ${version}` : name
}

/**
 * 测试缝：注入版本值（批旁单测用——不起子进程就能判 `shellVersionLine` 的两种形）。
 * 传 `null`（或 `undefined`）即清，与 `_setComSpecForTest(undefined)` 同形；注入即清缓存。
 */
export function _setShellVersionForTest(value) {
  _versionForTest = value == null ? null : String(value)
  _versionCache.raw = null
  _versionCache.version = null
}

/** 身份里的 raw 原值（恒为字符串：`resolveShellIdentity` 的出参面）。 */
function rawOf(identity) {
  return identity?.raw == null ? "" : String(identity.raw)
}

/** 缓存里属于这份身份的值（`raw` 相同才算同一个执行器）；没探过就是 `null`。 */
function cachedVersionFor(identity) {
  if (_versionForTest !== null) return _versionForTest
  return _versionCache.raw === rawOf(identity) ? _versionCache.version : null
}

/**
 * 执行一次探测命令并取版本串。`execFile` 不经 shell（`raw` 带空格的路径免引号）；超时、非零退出、
 * 输出超限都由回调收到错误 ⇒ `null`。`execFile` 对不可执行的目标还会**同步抛**（Windows 上
 * `.cmd` 即 spawn `EINVAL`）⇒ 同一处置。本函数从不拒绝。
 */
function runProbe(file, args, timeoutMs) {
  return new Promise((resolve) => {
    let settled = false
    const finish = (value) => {
      if (settled) return
      settled = true
      resolve(value)
    }
    try {
      execFile(file, args, { timeout: timeoutMs, maxBuffer: VERSION_MAX_BUFFER, windowsHide: true }, (err, stdout) => {
        finish(err ? null : firstVersionToken(stdout))
      })
    } catch {
      finish(null)
    }
  })
}

/** 首个版本 token（设计档 §2「版本串收窄」）；无匹配 ⇒ `null`。 */
function firstVersionToken(output) {
  const hit = VERSION_TOKEN_RE.exec(String(output ?? ""))
  if (!hit) return null
  return hit[0].trim().slice(0, VERSION_MAX_CHARS) || null
}