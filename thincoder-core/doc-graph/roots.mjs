/**
 * doc-graph/roots.mjs — 「这次要查哪棵树」的判定（零 sqlite：只读 `node:fs` / `node:path`）。
 *
 * 为什么单独一档：这两个判定与「库怎么建、边怎么落」不是同一件事。消费方（`advisor/run.mjs`、`gc-cmd.mjs`）
 * 经门面 `doc-graph.mjs` 取它们，所以门面的静态闭包会包含本档；本档只读 `node:fs` / `node:path`，
 * 门面静态闭包因此仍不达 `node:sqlite`（W8 契约②）。
 *
 * 三条判定各管一件事，不互相兜底：
 *  - `resolveProjectRootForFile`：给一个具体档，向上找它所属的项目根（最近标记）；
 *  - `discoverSubProjects`：给一个父工作区目录，列出直接子项目；
 *  - `resolveQueryRoot`：给一个 `target` 入参，决定「建哪棵树的图」—— 判不出就不猜。
 */
import { existsSync, readdirSync, statSync } from "node:fs"
import { dirname, isAbsolute, join, resolve } from "node:path"

export function hasProjectMarker(dir) {
  return existsSync(join(dir, "PROJECT-MANIFEST.json")) || existsSync(join(dir, ".git"))
}

/**
 * 根据目标文件路径向上定位所属项目根（最近的含 `PROJECT-MANIFEST.json` 或 `.git` 的目录）。
 * 在多项目父工作区（如 `D:\teamcode` 下含多个子仓）中自动落到真实子仓根，避免整父目录超阈值或跨仓失焦。
 */
export function resolveProjectRootForFile(filePath, fallbackRoot) {
  const fb = resolve(String(fallbackRoot ?? "."))
  const raw = String(filePath ?? "").trim()
  if (!raw) return fb
  const abs = isAbsolute(raw) ? resolve(raw) : resolve(fb, raw)
  let cur = existsSync(abs) && statSync(abs).isDirectory() ? abs : dirname(abs)
  while (true) {
    if (hasProjectMarker(cur)) return cur
    const parent = dirname(cur)
    if (parent === cur) break
    cur = parent
  }
  return fb
}

/** 若 `dir` 本身无项目标记，则发现其直接子目录中的项目根（优先含 `PROJECT-MANIFEST.json`，其次 `.git`）。 */
export function discoverSubProjects(dir) {
  const abs = resolve(String(dir ?? "."))
  if (!existsSync(abs) || hasProjectMarker(abs)) return []
  let entries
  try { entries = readdirSync(abs, { withFileTypes: true }) } catch { return [] }
  const found = []
  for (const e of entries) {
    if (!e.isDirectory()) continue
    if (e.name.startsWith(".") || e.name.startsWith("_") || e.name === "node_modules") continue
    const child = join(abs, e.name)
    const hasManifest = existsSync(join(child, "PROJECT-MANIFEST.json"))
    const hasGit = existsSync(join(child, ".git"))
    if (hasManifest || hasGit) {
      found.push({ name: e.name, root: child, hasManifest })
    }
  }
  return found.sort((a, b) => (Number(b.hasManifest) - Number(a.hasManifest)) || a.name.localeCompare(b.name))
}

/**
 * 查询根的判定单源（P0-3 `target` 上溯）：目标绝对路径 ⇒ 由图谱真正要建的那棵树的根。
 *  - 目标不存在 ⇒ `{ ok: false, reason: "missing" }`（调用面据此报错，不静默换成会话锚）；
 *  - 目标是档 ⇒ 从其目录起算；
 *  - 目录带项目标记（`PROJECT-MANIFEST.json` / `.git`）⇒ 就是它；
 *  - 自己无标记但祖先链上有 ⇒ **最近**那个（子目录入参自动上溯到项目根，不按子目录建图）；
 *  - 祖先链也无标记但直接子目录含项目根 ⇒ `{ ok: false, reason: "workspace", candidates }`
 *    （多项目父工作区：由调用面决定拒绝还是按既有行为列子仓清单，绝不当一棵树建图）；
 *  - 以上都不成立 ⇒ 就是它自己（独立目录，不强绑 manifest —— 需求 F3）。
 * @param {string} absTarget 目标绝对路径（目录或档）
 * @returns {{ok: true, root: string} | {ok: false, reason: "missing"|"workspace", abs: string, candidates?: Array<{name: string, root: string, hasManifest: boolean}>}}
 */
export function resolveQueryRoot(absTarget) {
  const abs = resolve(String(absTarget ?? "."))
  let st
  try { st = statSync(abs) } catch { return { ok: false, reason: "missing", abs } }
  const dir = st.isDirectory() ? abs : dirname(abs)
  let cur = dir
  while (true) {
    if (hasProjectMarker(cur)) return { ok: true, root: cur }
    const parent = dirname(cur)
    if (parent === cur) break
    cur = parent
  }
  const candidates = discoverSubProjects(dir)
  if (candidates.length > 0) return { ok: false, reason: "workspace", abs: dir, candidates }
  return { ok: true, root: dir }
}
