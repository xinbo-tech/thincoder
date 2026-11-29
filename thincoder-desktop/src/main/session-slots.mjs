/**
 * session-slots.mjs — 端壳：端名声明 + 本端记录（end marker）绑定转口 + 会话清单消费 + 历史页读面 /
 * 会话级偏好写面（桌面端）。
 *
 * 单源 = 核（`@thincoder/core/session-slots.mjs` / `session.mjs` / `session-slot-write.mjs`）：
 * 存储契约与算法全在核 —— 本档只有端身份面与绑定转口，**零算法副本**（读源判据 = 零**会话存储**
 * 直读 ∧ 零就地解析；本档唯一自读 = 本端 `package.json` 的 `version`，供客户端标识声明，PROVIDER.md §6.17；
 * 先例 = `thincoder-vscode/src/extension/session-slots.mjs`）：
 *   ① 端名声明：`END = "desktop"` 经 `setSessionEnd(END)` 一次声明（核缺省取值 = 进程端名
 *      `sessionEnd()` —— CLI 进程零声明即得 `"cli"`）；同处一次客户端标识声明（`setClientIdentity`——PROVIDER.md §6.17）；
 *   ② 转口八项（判据分层 —— 端参绑定 6 / 同形转口 1 / 纯 re-export 1）：端参绑定 = `endMarkerPath` /
 *      `readEndMarker` / `writeEndMarker` / `resumeSlot` / `switchToSlot` / `deleteSlot` —— 一律
 *      `(…) => 核同名(…)` 形态、端参取本档 `END`（`resumeSlot` 走 `{ end: END }`、async；`switchToSlot` /
 *      `deleteSlot` 走末位端参、同步）；**同形转口** = `newSession`（核 marker 写**无端参** ⇒ 端名由本档
 *      声明覆盖，端层不传端参）；**纯 re-export** = `renameSlot`（端无关、不碰 marker）；
 *   ③ `sessionsDir()` 访问器（核未导出根目录 —— 由核 `sessionPath` 反推，随核 `configDir`
 *      与核沙箱缝自动随动，本档零副本）；
 *   ④ 历史页读面（本批增）：`pageHistory` —— 槽读转口核 `loadSlotFile`、窗口切分转口核 `historyWindow`
 *      （页尺 = 核常量 `HISTORY_PAGE_SIZE`；端层只做页游标注与元信息面 ⇒ 零算法副本；**留档批 · #719**：
 *      `{ records: true }` 开直通 —— 留档记录随页入回执）；**#841 增**：回执携 `providerState`（核三态投影 ——
 *      三回执族同形载荷单源 = 本档 `providerStateOf`；单源 = `docs/desktop/design/IPC.md` §2「provider 态投影注」）；
 *   ⑤ 会话级偏好写面（本批增）：`writeSlotPrefs` —— 核 `setSlotPrefs` 转口（键闭集 / 值归一 / 原子写皆
 *      在核）+ 回读 `loadSlotFile` 经 `slotMeta` 出串（回执 `meta` 与 `history:page` **同源同形**）；
 *      **#880 增**：写前读 ⇔ 写入值比对出**实变判据** `changed`（provider/model 面——选定写回门；
 *      单源 = `docs/core/design/SESSION.md` §6.21 判据句 6）；
 *   ⑥ 打开态播种面（桌面残余批 · D17）：`pageHistory` 首屏回执携 `seed` —— `tasks` = 槽数据直取、
 *      `usage` = 核 `sessionReading` 投影（读数算法全在核）；端层只做出参装配（`loadConfig()` →
 *      `providersList` / `provider`）与有效门（数字 ∧ `> 0`）⇒ 零算法副本（形态 / 在场 / 缺席降级单源 =
 *      `docs/desktop/design/IPC.md` §2「打开态播种注」）。
 *   ⑦ 模式位槽投影（状态栏对齐批 · D22）：`pageHistory` 回执 `flags` = 槽字段四布尔（`planMode` /
 *      `autoApprove` / `advisor.guard` / `engineering`）**每次页读皆携** —— 活值优先面（agent 在场）住
 *      宿主转口（`ipc.mjs` 叠加 `agent-host.mjs` `flagsOf`），本档 = 兜底口径（合并裁定；单源 =
 *      `docs/desktop/design/IPC.md` §2「模式位投影注」）。
 *   ⑧ 会话维护族转口（R1 · 桌面功能对位批 · 本节末）：GC ∕ 存量组 ∕ 索引拍五名的核出口转口——
 *      判据与算法全在核（本档零副本）；`dir` 由调用面按端侧派生注入（`sessionsDir()`）。
 *
 * 载入序不变量（批档 §2.4（a））：核 `newSlotData(cwd)` 的 `createdBy = sessionEnd()` ⇒ 端名声明必须先于任何物化写。
 * 本档声明是模块级
 * 副作用（求值期一次）；凡经顶层静态 import 链抵达本档的进程都已完成声明（链 =
 * `main.mjs → ipc.mjs → projects.mjs → session-slots.mjs`）。
 * 端差注销：本端记录 = 本端单写者文件（`{manifest}.desktop`）——与 `.cli` / `.vscode` 互不触碰（NF1）。
 */
import { readFileSync } from "node:fs"
import { dirname } from "node:path"
// 本档体内使用（其余核名 = 纯转口，见下 `export … from`）。
import { sessionPath, setSessionEnd } from "@thincoder/core/session-slots.mjs"
import { setClientIdentity } from "@thincoder/core/client-identity.mjs"
import {
  endMarkerPath as coreEndMarkerPath, readEndMarker as coreReadEndMarker,
  writeEndMarker as coreWriteEndMarker, resumeSlot as coreResumeSlot,
} from "@thincoder/core/session-slots.mjs"
// 会话族核门（本批增 —— 三名皆在 `@thincoder/core/session.mjs` re-export：`newSession` / `switchToSlot` / `deleteSlot`；`renameSlot` 见下 re-export 面）。
// 打开态读数（桌面残余批 · §6.24）：同一 re-export 面——端层只装配入参。
import {
  newSession as coreNewSession, switchToSlot as coreSwitchToSlot, deleteSlot as coreDeleteSlot,
  loadSlotFile, sessionReading,
} from "@thincoder/core/session.mjs"
// 装配面（打开态播种出参）：`providersList` / `provider` 两值由核 `loadConfig` 出（单源）——
// 档位取**本会话自己的槽**（`resolveSessionWorkMode(data, config.agent)`）：槽里的 `mode` 才是该会话的权威档，
// 配置档只在槽未记档时兜底（`docs/core/design/SESSION.md` §8「mode 是会话级 tiny/normal/engineering 权威值」）。
// 与同回执的 `slotFlags` 同源：打开态百分比与模式位不会一屏两个分母。
import { loadConfig, resolveSessionWorkMode } from "@thincoder/core/config.mjs"
// 历史页读面（本批增）：窗口切分与页尺的**单源**在核。
import { HISTORY_PAGE_SIZE, historyWindow } from "@thincoder/core/history-window.mjs"
// 会话级偏好写面（本批增）：核写口转口 —— 本档零算法副本（只补回读投影）。
import { setSlotPrefs as coreSetSlotPrefs } from "@thincoder/core/session-slot-write.mjs"
// 恢复面剥离（#632 · 缺面族批补——@ 文件引用对齐）：端薄壳转核件单源（`node:fs` 探针端侧注入）。
import { stripAtRefs } from "./file-refs.mjs"

// 单源转口（核面 —— 调用方 import 路径与名面不变）：路径 / manifest / 写 / 摘要 / 认领 / 沙箱缝。
export {
  sessionPath, slotPath, manifestPath, loadManifest, saveManifest, writeSessionFile, slotDigest,
  activeSlot, claimSlot, allocateFresh, _setSessionsDirForTest, _resetSessionsDirForTest,
} from "@thincoder/core/session-slots.mjs"
// 会话清单消费（`createdBy` 有值才带 —— 核投影口径；`IPC.md` §2 会话族注）+ 槽重命名纯 re-export。
export { listSlots, slotOccupancy, renameSlot } from "@thincoder/core/session.mjs"
export { ledgerHealth } from "@thincoder/core/session-slots.mjs" // 账本健康出口（账本可靠批 · §6.25 判据句 4——桌面警示面消费）
export { newSlotData } from "@thincoder/core/session-slot-write.mjs"

/** 端常量：本端记录文件后缀 —— 桌面端写 `.desktop`（NF1：本端记录是本端单写者文件）。 */
export const END = "desktop"

/** 端名声明（§6.20 判据句 1）：一次、模块求值期 —— 核 marker 家族与物化入口缺省取之。 */
setSessionEnd(END)

/** 客户端标识声明（PROVIDER.md §6.17）：端名声明同处一次 —— 版本取**本端** `package.json`，
 *  不是 materialize 下来的核树版本（那棵树会滞后）。 */
const DESKTOP_VERSION = JSON.parse(readFileSync(new URL("../../package.json", import.meta.url), "utf8")).version
setClientIdentity({ surface: "desktop", version: DESKTOP_VERSION })

/** 本端 sessions 根目录（核未导出根访问器 —— 核 `sessionPath` 去掉 hash 文件名即根）。
 *  单源：核 `configDir` 变更与核 `_setSessionsDirForTest` 沙箱缝自动随动（本档零副本）。 */
export function sessionsDir() {
  return dirname(sessionPath(process.cwd()))
}

// ─── 本端记录（end marker —— §6.20 判据句 2/3：端参绑定转口，端壳零副本）────────────

/** 本端记录路径：`{manifest}.desktop`（manifest 旁的独立小文件，非内嵌字段 —— NF1）。 */
export const endMarkerPath = (cwd) => coreEndMarkerPath(cwd, END)

/** 读本端记录 → `{ slot: <number|null>, updatedAt }` 或 null。三态语义单源 = 核：
 *  缺失 = 从未记录 / 解析失败 = 按缺失降级 / `slot: null` = 显式置空（绝不触发一次性继承）。 */
export const readEndMarker = (cwd) => coreReadEndMarker(cwd, END)

/** 写本端记录（原子 .tmp+rename —— 核 `writeSessionFile`）：`slot = null` = 显式置空；
 *  失败按无记录降级（NF2，核内语义）—— 不抛、不影响会话数据。 */
export const writeEndMarker = (cwd, slot) => coreWriteEndMarker(cwd, slot, END)

/** 恢复决策：读**本端**记录 → `{ slot, data }`；判据 ①②③ 单源 = 核 `resumeSlot`（恒落一个槽号——
 *  兜底 `allocateFresh`）。**async**（核入口一次异步束）—— 调用面须 `await`。 */
export const resumeSlot = (cwd) => coreResumeSlot(cwd, { end: END })

/** 新建会话：core 负责槽分配与 marker；agent.mode 只播种新会话默认模式。 */
export const newSession = (cwd) => coreNewSession(cwd, { mode: loadConfig().agent.mode })

/** 槽切换（端参绑定）：核 `switchToSlot` 的 marker 写（核 `session-lifecycle.mjs`）走末位端参 ⇒ 绑 `END`。
 *  同步；返回体 = 槽数据 ∥ `null`（非整数槽 / 清单无项 / 数据文件不可读 —— 核 `switchToSlot` 三因同档）。 */
export const switchToSlot = (cwd, slot) => coreSwitchToSlot(cwd, slot, { end: END })

/** 槽删除（端参绑定）：核 `deleteSlot` → bool；`deleteSlot` 读本端记录命中即显式
 *  置空（写端参）⇒ 端层绑 `END`（NF1：本端记录 = 本端单写者文件）。 */
export const deleteSlot = (cwd, slot) => coreDeleteSlot(cwd, slot, { end: END })

// ─── 历史页读面（本批增 —— `docs/desktop/design/IPC.md`:52 / §2 会话族）──────────────

/** 会话键 → 槽号（`String(slot)` —— 十条 `ev:*` 通道与 `msg:*` / `history:page` / `session:prefs` 同键面）：十进制串才认；
 *  坏键 ⇒ null（调用面转 `{ok:false,reason:"bad-key"}`）。**单源**：`agent-host.mjs` 引本导出。 */
export function slotOfKey(key) {
  const raw = typeof key === "string" ? key.trim() : ""
  return /^\d+$/.test(raw) ? Number(raw) : null
}

/** 会话元信息（回执面）：**三键** = 会话级三值（`provider` / `model` / `effort`）**只落非空串**
 *  （字段值由**供给面出串** —— 消费面判据 = 非串 / 空串 ⇒ 零节点）；
 *  键缺（老槽）⇒ 零节点（不猜形）。两模式位（`engineering` / `autoApprove`）随状态栏对齐批撤出本投影 ——
 *  两态呈现面单源 = 状态行 banner 段（供面 = 回执 `flags`；单源 = `docs/desktop/design/IPC.md` §2「模式位投影注」）。
 *  `effort` 值只由本槽字段出串（会话级写面记录 —— 未设 ⇒ 零节点，**不回落**配置面：PROJECT.md T-DSK28）。 */
function slotMeta(data) {
  const meta = {}
  const str = (v) => (typeof v === "string" && v.trim() ? v : null)
  const put = (k, v) => {
    if (v !== null && v !== undefined) meta[k] = v
  }
  put("provider", str(data.activeProvider))
  put("model", str(data.activeModel))
  put("effort", str(data.effort))
  return meta
}

/** 模式位**槽投影**（`flags` 回执键 · 状态栏对齐批 —— 单源 = `docs/desktop/design/IPC.md` §2「模式位投影注」
 *  项 2；合并口径 = 活值优先、**agent 不在场 ⇒ 本投影兜底**）：四布尔逐项取自槽字段（会话状态的权威存储 ——
 *  与 D17 `seed` 同源同形）；字段缺 / 非布尔 ⇒ 该键 `false`（负向锁 —— 显示面零节点，禁假造）。 */
export function slotFlags(data, agentConfig) {
  const mode = resolveSessionWorkMode(data, agentConfig)
  return {
    planMode: mode !== "engineering" && data.planMode === true,
    autoApprove: data.autoApprove === true,
    advisorGuard: data.advisor?.guard === true,
    mode,
  }
}

/** provider 态**投影**（#841 —— 三回执族同形载荷单源：`history:page` ∥ `msg:send` 成功 ∥ 设置写成功）：
 *  核 `loadConfig` 三键 + 解析产物 ⇒ `{ state, channel, model, reason, invalidReason }`（形 ∥ 在场单源 =
 *  `docs/desktop/design/IPC.md` §2「provider 态投影注」项 2）：`channel` ∥ `model` = **config 级**解析
 *  产物（不可解析 ⇒ `null`）；`reason` = 核语义源串（禁串嗅探 —— 渲染面按 `state` 出词）；`invalidReason`
 *  = 核 `providerInvalidReason` 快照（provider 不完整 ⇒ 非空 —— invalid 类合成式的一半）。纯函数。 */
export function providerStateOf(config) {
  const str = (value) => (typeof value === "string" && value !== "" ? value : null)
  return {
    state: str(config?.providerState),
    channel: str(config?.provider?.name),
    model: str(config?.provider?.model),
    reason: str(config?.providerStateReason),
    invalidReason: str(config?.providerInvalidReason),
  }
}

/** 打开态播种面（`history:page` 回执 `seed` —— 形态 / 在场 / 缺席降级单源 = `docs/desktop/design/IPC.md`
 *  §2「打开态播种注」）：`tasks` = 槽数据直取（非数组 ⇒ `[]`——沿核水合口径 `data.tasks ?? []`）；
 *  `usage` = 核 `sessionReading` 打开态读数（模型链入参 = `defaultModel`——2026-10-09 清除批；
 *  档位参与窗口（§2.1，2026-11-28 用户裁决）：上限表经 `caps` 入参，档位取槽 `mode`——
 *  分母 = `min(模型窗口, 槽档上限)` 派生的 `limit`，与恢复后的状态行同一个有效窗口，不因换了消费者而换一个；
 *  有效门 = 数字 ∧ `> 0`——否则键缺席，沿 `ev:usage` 同门）；
 *  配置不可读 / 读数计算抛 ⇒ `usage` 键缺席 + `console.error`（零静默；读面保持 fail-soft）。 */
function openingSeed(data) {
  const seed = { tasks: Array.isArray(data.tasks) ? data.tasks : [] }
  try {
    const config = loadConfig()
    const percent = sessionReading(data, {
      providers: config.providersList,
      fallback: config.provider,
      defaultModel: config.defaultModel,
      caps: config.agent?.contextCaps,
    })
    if (typeof percent === "number" && percent > 0) seed.usage = percent
  } catch (error) {
    console.error("[session-slots] opening reading unavailable:", error)
  }
  return seed
}

/** `history:page(payload)` 读面：载荷 `{ key, before }` ⇒ `{ ok:true, messages, hasOlder, next, meta, flags, providerState, seed? }`；
 *  坏键 / 槽缺（含坏档、异项目档 —— 核 `loadSlotFile` 三因同出口回 null）⇒ `{ ok:false, reason }`
 *  （码 = `bad-key` / `slot-missing`，单源 `docs/desktop/design/IPC.md`:52；**不抛** —— 读面 fail-soft）。
 *  窗口切分 = 核 `historyWindow`（页尺缺省 = 核常量）—— **留档批 · #719**：以 `{ records: true }` 开直通
 *  （留档记录随页入回执；记录计入页量 —— 三式零改）；`next` = 更旧一页的 `before`（`hasOlder === false ⇒ null`）。
 *  `seed` = 打开态播种面：**仅首屏读**（`before == null`）在场——回填读不携（防回填以盘上旧值覆盖活切片）。 */
export function pageHistory(cwd, payload) {
  const slot = slotOfKey(payload?.key)
  if (slot === null) return { ok: false, reason: "bad-key" }
  const data = loadSlotFile(cwd, slot)
  if (!data) return { ok: false, reason: "slot-missing" }
  const history = Array.isArray(data.history) ? data.history : []
  const before = payload?.before ?? null
  // 留档批 · #719：`{ records: true }` 直通 —— 留档记录（`digest` ∥ `subagent` 两型）随页入回执
  //（形 ∥ 在场 ∥ 判据单源 = `docs/desktop/design/RENDERER.md` §1.1「留档记录」条；页尺 = 核常量 —— 零字面量）。
  const { messages: rawMessages, hasOlder } = historyWindow(history, before, HISTORY_PAGE_SIZE, { records: true })
  // #632（缺面族批补 · @ 文件引用对齐）：恢复面显示边界 —— user 消息文本过核件剥离（同位 = VSC
  // `sendHistoryPage`；assistant ∕ tool 零动）；盘面零触碰（注入形 = 落盘形，只剥离显示面）。
  const messages = rawMessages.map((m) => (m.kind === "user" ? { ...m, text: stripAtRefs(m.text) } : m))
  const total = history.length
  const end = before == null ? total : Math.max(0, Math.min(before, total))
  const next = hasOlder ? Math.max(0, end - HISTORY_PAGE_SIZE) : null
  // 同一次配置读同时供旧槽模式回退与 provider 投影；失败时 mode 走 core 的 normal 缺省。
  let config = null
  try { config = loadConfig() } catch (error) { console.error("[session-slots] config unavailable:", error) }
  const receipt = { ok: true, messages, hasOlder, next, meta: slotMeta(data), flags: slotFlags(data, config?.agent) }
  if (config !== null) receipt.providerState = providerStateOf(config)
  if (before == null) receipt.seed = openingSeed(data)
  return receipt
}

// ─── 会话级偏好写面（本批增 —— T-DSK28 · `docs/desktop/design/IPC.md` §2「会话级偏好注」项 2/4/7）──────────

/** `writeSlotPrefs(cwd, slot, patch)` ⇒ `{ ok:true, meta, changed }` ∥ `{ ok:false }`（**写入未发生** —— 理由分档在
 *  动作层 `agent-host.mjs` `setPrefs`）：写盘单源 = 核 `setSlotPrefs`（键闭集 / 值归一 / 原子写皆在核）；
 *  回读 = 同档 `loadSlotFile` ⇒ `meta` 与 `history:page` **同源同形**（同一 `slotMeta` 投影 —— 两通道口径
 *  不分叉）。失败径**无 `meta` 键**（IPC.md §2「会话级偏好注」项 7）；回读失败（写已发生而档不可读）⇒ 直抛
 *  （矛盾态 fail-loud，不吞）。
 *  **#880 增 `changed`（槽面实变判据）**：写前读 ⇔ 写入值比对 —— 比对单元 = 复合串 `provider:model`
 *  （provider 同值而 model 变——同渠道换模型——亦判实变）；`before === null`（槽尚无档）⇒ 真。
 *  唯一生产消费面 = `agent-host.setPrefs` 选定写回门（回声 ∕ 档位径判非实变——零写）；
 *  单源 = `docs/core/design/SESSION.md` §6.21 判据句 6。 */
export function writeSlotPrefs(cwd, slot, patch) {
  // 写前读 = 实变判据基线（#880）。`before === null` = 槽尚无档（首写物化 ∥ 认领先行兜底 `newSlotData`）
  // ⇒ 判实变真（本次写即首置）。
  const before = loadSlotFile(cwd, slot)
  if (!coreSetSlotPrefs(cwd, slot, patch)) return { ok: false }
  const data = loadSlotFile(cwd, slot)
  // 写已发生而档不可读 = 矛盾态 ⇒ fail-loud（**显式判** —— 不倚仗 `slotMeta(null)` 的解引用抛）
  if (!data) throw new Error(`[session-slots] slot unreadable after prefs write: ${slot}`)
  const composite = (d) => `${d.activeProvider ?? ""}:${d.activeModel ?? ""}`
  const changed = before === null || composite(before) !== composite(data)
  return { ok: true, meta: slotMeta(data), changed }
}

// ─── 会话维护族转口（R1 · 桌面功能对位批 —— 判据与算法全在核：本档零算法副本）──────────────

/** 会话数据回收面（核 `thincoder-core/session-gc.mjs` §6.12 / §6.17）：`listColdCwds` = 冷 cwd 枚举
 *  （90 天面）· `deleteColdCwd` = 单组回收（**内部 TOCTOU 重校验** —— 期间变活 ∕ 出窗 ⇒ 拒绝，零删除）；
 *  两函数 `dir` 由调用面注入 = **端侧派生** sessions 根（`sessionsDir()`；核函缺省 = 核内 `configDir` 版
 *  —— 随核沙箱缝走的只有端侧派生径）。 */
export { listColdCwds, deleteColdCwd } from "@thincoder/core/session-gc.mjs"

/** 存量组枚举（核 `session-stale.mjs`：三合取判据 · 显式面候选 = 冷 cwd ∪ 存量组，`limit` 由调用面给）。 */
export { listStaleCwds } from "@thincoder/core/session-stale.mjs"

/** 残留 GC 启动拍转口（核 §6.12 启动钩子）：**每进程每前缀一次**去重 + 启动窗外 3s 延迟拍、异步非阻塞。
 *  桌面恢复径有意走核**裸版**（`session-io.mjs` 头注 —— 避认领竞争）⇒ 端层显式点火在 `ipc.mjs`（恢复入口）
 *  与 `main.mjs`（窗口起后）两处 —— 去重由核内 `scheduledPrefixes` 承担（重复点火零副作用）。 */
export { scheduleSessionGC } from "@thincoder/core/session-gc.mjs"

/** 索引启动拍转口（核 §6.19 触发点②）——**惰性**（核索引链静态导入 `node:sqlite`；端壳静态闭包须零
 *  sqlite，VSC 纪律①同款 `scheduleSessionIndexPassSafe`）。不可得 ⇒ `false` + stderr 一行
 *  （索引 = 派生品：fail-soft，不成红、不假造）。异步：调用面 `await` ∕ `void`。 */
export async function scheduleSessionIndexPass(options = {}) {
  try {
    const { scheduleSessionIndexPass: coreSchedulePass } = await import("@thincoder/core/session-index-pass.mjs")
    return coreSchedulePass(options)
  } catch (error) {
    console.error("[session-slots] session index pass unavailable:", error)
    return false
  }
}
