/**
 * session-slot-write.mjs — 会话槽「元数据开关」写面（Parnas 边界：开关写决策组——
 * autoApprove / planMode / engineering / advisor guard / 会话级偏好三键
 * （provider / model / effort——§6.21），外加全新槽默认记录与落盘单点）。
 *
 * 归属：会话数据面（同上位 `session.mjs` / `session-slots.mjs` / `session-store.mjs`）。
 * 本档 = **（cwd, slot）形态**的槽写入面（读-改-写）；另一形态 = `session.mjs` 的
 * `saveSession(agent)` 全量面。两者共用同一批原语（`loadSlotFile` / `writeSessionFile` /
 * `slotDigest`）与同一 F2 轮转判据（见下），差别只在入参来源。
 *
 * 轮转判据（与 `session-guard.mjs` 的 agent 面守卫**同判据集**）：磁盘槽文件
 * version>2 / 异 cwd / 会话不符（sessionStart 不一致）→ 先轮转 `.bak` 保留现场再写；
 * 解析失败（损坏 / 半写）→ 改名 `.corrupted` 保留。本面额外收**同会话并发追加**
 * （磁盘 history 比本次待写长 = 窗口内有外部写入 ⇒ 对方现场先轮转 `.bak` 保下，
 * **本快照随后落位**——不静默覆盖，但档位以本次快照为准，较新内容只在 `.bak` 里）。
 * 检查按 mtime 缓存：
 * 文件自上次检查/自写未变就跳过全量解析。
 *
 * token 台账字段（`engDesignTokens`）的**槽 I/O 面**不在本档——单源 = `token-ttl.mjs`
 * （settle 落盘 / 门禁回读 / 链终清理三面齐备）；本档只承载其**保存面合并规则**
 * （`mergeEngTokensForSave`——空态保留 + 并集 + 新铸者胜，纯函数）。批次归属旁列
 * （`engDesignTokenBatches`）同款分层：槽 I/O 在 `token-ttl.mjs`，本档只持其保存面合并规则
 * （`mergeEngTokenBatchesForSave`）。评审封印旁列（`engDesignTokenSeals`，§10.2）同一分层，
 * 合并规则 = `mergeEngTokenSealsForSave`。槽标题写面同样不在
 * 本档——单源 = `session-rename.mjs` 的 `renameSlot`（同 `{ok, reason}` 契约 + mtime 门控）。
 */

import { existsSync, readFileSync, renameSync, statSync } from "node:fs"

import { getSessionId, loadManifest, saveManifest, slotDigest, slotPath, writeSessionFile, sessionEnd } from "./session-slots.mjs"
import { loadSlotFile, isLegacyTransient } from "./session.mjs"
// 槽事件（docs/core/design/SESSION-OBSERVABILITY.md §3.1）：走核日志单一通道 `logEvent`。
import { logEvent } from "./log.mjs"
// token 形态单源（格式校验 + 到期时刻）——本档的保存面合并规则复用同一判定。
import { tokenExpiryMs } from "./token-ttl.mjs"
// 会话级偏好写面（§6.21 判据句 3）的判据单源——档位值域（`specForModel(...).reasoningEffortEnum`）
// 与 off 可达性（`thinkOffPath`）；两叶档（零 import）⇒ 不涉环，核内零第二份族别 / 枚举表。
import { specForModel } from "./model-specs.mjs"
import { thinkOffPath } from "./think-off.mjs"
import { WORK_MODES } from "./config-migrate.mjs"

/** mtime 缓存（键 = 槽文件路径 → 上次所见 mtimeMs）：同一槽连写时跳过重复解析。
 *  测试复位缝（与 `_setSessionsDirForTest` 同款）：缓存为进程级单例，用例间需可复位
 *  ——否则同一路径在同一 mtime tick 内被直接重写时，轮转判定会因「mtime 未变」早退。 */
const slotMtimeCache = new Map()
export function _resetSlotMtimeCacheForTest() { slotMtimeCache.clear() }

/** Fresh slot data default：全新空槽的规范结构（`newSession` 写盘面**同源**——SLOT-END-PARAM
 *  批起 `newSession` 与本构造器单源；`effort: null` = 会话级档位未设态——§6.21 判据句 5 规范
 *  结构同源；老槽无该键由读侧按 `null` 容忍）。首物化即记创建端（§6.20 判据句 4 写面：本端
 *  物化者 = 进程端名；「禁回填」不适用——本构造器只产全新槽）。 */
export function newSlotData(cwd, mode) {
  if (mode !== undefined && !WORK_MODES.includes(mode)) throw new Error(`invalid session work mode: ${JSON.stringify(mode)}`)
  return {
    version: 2, cwd, title: "", updatedAt: Date.now(),
    history: [], contextHistory: [], tasks: [], turns: [],
    ...(mode !== undefined ? { mode } : {}),
    planMode: false, goal: null, autoApprove: false, advisor: null, effort: null,
    pendingInject: [], sessionStart: null,
    createdBy: sessionEnd(),
  }
}

/**
 * 轮转判定（写前）：命中即把现场改名 `.bak-<ts>` 保留，返回该路径或 null。
 * 判据四项——version>2（新版文件，非本版可写）/ 异 cwd（别的项目文件误落本路径）/
 * sessionStart 不符（另一会话现场）/ 磁盘 history 更长（同会话并发追加——对方现场先轮转保下，
 * 本快照随后落位）。
 */
function rotateIfForeign(p, slot, data) {
  try {
    if (!existsSync(p)) return null
    const st = statSync(p)
    if (st.mtimeMs === slotMtimeCache.get(p)) return null // 自上次检查/自写未变——磁盘态已知
    const disk = JSON.parse(readFileSync(p, "utf8"))
    slotMtimeCache.set(p, st.mtimeMs)
    const diskIsNewer = typeof disk?.version === "number" && disk.version > 2
    const diskForeign = typeof disk?.cwd === "string" && typeof data?.cwd === "string" &&
      disk.cwd.toLowerCase() !== data.cwd.toLowerCase()
    const diskStart = disk?.sessionStart ?? null
    const myStart = data?.sessionStart ?? null
    // 盘面长度与快照**同口径**（#441①）：快照 `data` 来自读槽回放（`loadSlotFile` 已按
    // `isLegacyTransient` 过滤，`session.mjs` 读面）⇒ 盘侧同滤——否则坏档里的 legacy 注入
    // 条目会凭空把盘面算长，无并发追加也误判轮转（.bak 白产 + 误报 concurrent append）。
    const diskLonger = Array.isArray(disk?.history) && Array.isArray(data?.history) &&
      disk.history.filter((m) => !isLegacyTransient(m)).length > data.history.length
    if (!(diskIsNewer || diskForeign || (diskStart && diskStart !== myStart) || diskLonger)) return null
    const reason = diskIsNewer ? "newer-version" : diskForeign ? "foreign-cwd" : diskLonger ? "longer-record" : "other-session"
    const bak = `${p}.bak-${Date.now()}`
    renameSync(p, bak)
    console.error(`[session] slot ${slot} holds ${diskIsNewer ? `a newer-version file (v${disk.version})` : diskForeign ? `a foreign-cwd file (${disk.cwd})` : diskLonger ? `a longer record (${disk.history.length} > ${data.history.length} messages — concurrent append)` : `another session (start ${diskStart}, ours ${myStart})`} — preserved as ${bak}`)
    logEvent("slot:rotate", { slot, reason, bak: true, via: "write" })
    return bak
  } catch (e) {
    // 文件存在但不可读（损坏 / 半写）：改名保留现场，不覆盖
    let preserved = false
    if (existsSync(p)) {
      try { renameSync(p, `${p}.corrupted`); preserved = true } catch {}
    }
    // 排障面：区分「现场不可读」与「轮转失败」——静默会让半写/占用现场无从定位。
    console.error(`[session] slot ${slot}: pre-write rotation check failed (${e?.message ?? e}) —${preserved ? " preserved as .corrupted" : " the scene could NOT be preserved"}`)
    // 判别式（设计档 §3.1）：已保全 ⇒ unreadable；未保全 ⇒ rotate-failed（同一个 catch 的两个现场）。
    logEvent("slot:rotate", { slot, reason: preserved ? "unreadable" : "rotate-failed", bak: false, via: "write" })
    return null
  }
}

/**
 * 槽落盘单点（读-改-写面共用）：轮转判定 → 写槽文件 → 回写 manifest 摘要。
 * 返回轮转出的 `.bak` 路径或 null（调用方按需透出）。
 *
 * 创建端（SLOT-END-PARAM 批 §6.20 判据句 4 写面）：入参无 `createdBy` **且**槽文件不在盘
 * （**轮转后**判据——`rotateIfForeign` 已让位现场）⇒ 本端即将首物化 ⇒ 落进程端名；
 * 文件在盘（含老槽无键）⇒ 不动（禁回填）。
 */
export function saveSlotData(cwd, slot, data) {
  data.updatedAt = Date.now()
  const p = slotPath(cwd, slot)
  const rotated = rotateIfForeign(p, slot, data)
  if (data.createdBy === undefined && !existsSync(p)) data.createdBy = sessionEnd()
  writeSessionFile(p, data)
  // 写后取 mtime 单次采集（读失败 ⇒ `0` = 不可得）：缓存（本档路径键）+ 摘要 `ts` 地板入参
  // （#503——保存面写后取 mtime，同族先例 `session-slot-verify.mjs` 的 `runPass`）。
  const wroteMtime = (() => { try { return statSync(p).mtimeMs } catch { return 0 } })()
  slotMtimeCache.set(p, wroteMtime)
  try {
    const m = loadManifest(cwd)
    m.slots[slot] = slotDigest(data, wroteMtime)
    saveManifest(cwd, m)
  } catch { /* 摘要失败非致命——数据已安全，元数据下次 listSlots 惰性恢复 */ }
  return rotated
}

/**
 * 读槽供开关写入。返回已解析槽数据；当槽**尚无数据文件**但本进程已认领该槽
 * （认领先行、首保存落盘前）→ 返回全新默认记录。其余失败（version>2 / 异 cwd /
 * 损坏 / 未知槽）返回 null——保持「未识别的槽 ⇒ 开关写返回 false」的契约。
 */
function loadSlotForWrite(cwd, slot) {
  const data = loadSlotFile(cwd, slot)
  if (data || !slot) return data
  const m = loadManifest(cwd)
  if (m.slotSessions?.[slot] !== getSessionId()) return null
  if (existsSync(slotPath(cwd, slot))) return null // 文件已在但不可读 → 不覆盖
  return newSlotData(cwd)
}

/** 开关写单点：读 → 改一枚开关 → 落盘；槽不可读 ⇒ false（写未发生）。 */
function writeFlag(cwd, slot, mutate) {
  const data = loadSlotForWrite(cwd, slot)
  if (!data) return false
  mutate(data)
  saveSlotData(cwd, slot, data)
  return true
}

/** 会话级 autoApprove 开关（槽字段，非配置文件）。槽不可读 ⇒ false。 */
export function setSlotAutoApprove(cwd, slot, value) {
  return writeFlag(cwd, slot, (d) => { d.autoApprove = value })
}

/** 会话级 planMode 开关（与 autoApprove 同层）。 */
export function setSlotPlanMode(cwd, slot, value) {
  return writeFlag(cwd, slot, (d) => { d.planMode = value })
}

/** 会话级互斥工作模式——槽是会话真值来源；旧 engineering 字段在写入时退役。 */
export function setSlotMode(cwd, slot, value) {
  if (!["tiny", "normal", "engineering"].includes(value)) return false
  return writeFlag(cwd, slot, (d) => {
    d.mode = value
    if (value === "engineering") d.planMode = false
    delete d.engineering
  })
}

/** 旧调用面保留，但写入同样只落到唯一 mode。 */
export function setSlotEngineering(cwd, slot, value) {
  return setSlotMode(cwd, slot, value === true ? "engineering" : "normal")
}

/** advisor 守卫开关（`advisor: { guard }`——空值升格为对象）。 */
export function setSlotAdvisorGuard(cwd, slot, value) {
  return writeFlag(cwd, slot, (d) => {
    d.advisor = { ...(typeof d.advisor === "object" && d.advisor !== null ? d.advisor : {}), guard: value }
  })
}

/**
 * 保存面 token 台账合并规则（纯函数——槽 = 权威台账，保存时不得把内存快照的缺席
 * 当成删除）：
 *  - `incoming === undefined`（调用方未携带该字段）⇒ 保留槽值（空态不触发清理）；
 *  - incoming 空值 ⇒ 槽有值则保留槽、槽也空 ⇒ null（写 null = 清字段）；
 *  - 两端都有 ⇒ 并集：槽独有项保留（consume 已对称删盘，不复活）；同 key 以**新铸者胜**
 *    （token 尾 `:expiresAt` 大者 = 后铸）；平手 / 无法解析 ⇒ 保留槽值（fail-safe）。
 * 槽 I/O 面（读/写/清）在 `token-ttl.mjs`——本函数只产出「应写什么」。
 */
export function mergeEngTokensForSave(incoming, existing) {
  if (incoming === undefined) return existing ?? null
  const hasNew = incoming && typeof incoming === "object" && !Array.isArray(incoming) && Object.keys(incoming).length > 0
  const slotHas = existing && typeof existing === "object" && !Array.isArray(existing) && Object.keys(existing).length > 0
  if (!hasNew) return slotHas ? existing : null
  if (!slotHas) return incoming
  const expiry = (t) => tokenExpiryMs(t) ?? -Infinity
  const out = { ...existing }
  for (const [key, tok] of Object.entries(incoming)) {
    if (!(key in out) || expiry(tok) > expiry(out[key])) out[key] = tok
  }
  return out
}

/**
 * 保存面「批次归属旁列」合并规则（DESIGN-TOKEN-SETTLEMENT §10 / KD-BG7——纯函数）：
 *  沿用 `mergeEngTokensForSave` 的「槽独有项保留」半边（忙时保存不得把内存快照的缺席当成删除），
 *  同 key 冲突**以新写者胜**——旁列值是路径，无 mint 时刻可比，不比 `expiresAt`。
 *  - `incoming === undefined`（调用方未携带该字段）⇒ 保留槽值；
 *  - incoming 空值 ⇒ 槽有值则保留槽、槽也空 ⇒ null（写 null = 清字段）；
 *  - 两端都有 ⇒ 并集：槽独有项保留、incoming 覆盖同 key。
 *  理由：忙时保存把归属写丢 ⇒ 收口 no-op ⇒ 凭证留存，正是 §10 要消的窗口。
 */
export function mergeEngTokenBatchesForSave(incoming, existing) {
  if (incoming === undefined) return existing ?? null
  const hasNew = incoming && typeof incoming === "object" && !Array.isArray(incoming) && Object.keys(incoming).length > 0
  const slotHas = existing && typeof existing === "object" && !Array.isArray(existing) && Object.keys(existing).length > 0
  if (!hasNew) return slotHas ? existing : null
  if (!slotHas) return incoming
  return { ...existing, ...incoming }
}

/**
 * 保存面「评审封印旁列」合并规则（DESIGN-TOKEN-SETTLEMENT §10.2——纯函数）：与
 * `mergeEngTokenBatchesForSave` **同形**（槽独有项保留；同 key 冲突以新写者胜——封印值是
 * `{ hash, docs, docHashes }`，同一 designId 的新值来自更晚的一次评审，不比时刻、就是新写者）。
 *  - `incoming === undefined`（调用方未携带该字段）⇒ 保留槽值；
 *  - incoming 空值 ⇒ 槽有值则保留槽、槽也空 ⇒ null（写 null = 清字段）；
 *  - 两端都有 ⇒ 并集：槽独有项保留、incoming 覆盖同 key。
 *  理由同批归属：忙时保存把封印写丢 ⇒ 闸面落进「无封印值 ⇒ 不拦」，正是 §10.2 要消的窗口。
 */
export function mergeEngTokenSealsForSave(incoming, existing) {
  if (incoming === undefined) return existing ?? null
  const hasNew = incoming && typeof incoming === "object" && !Array.isArray(incoming) && Object.keys(incoming).length > 0
  const slotHas = existing && typeof existing === "object" && !Array.isArray(existing) && Object.keys(existing).length > 0
  if (!hasNew) return slotHas ? existing : null
  if (!slotHas) return incoming
  return { ...existing, ...incoming }
}

/** 会话级偏好（§6.21）键闭集——表外键 = 整 patch 拒（写未发生）。 */
const SLOT_PREF_KEYS = new Set(["provider", "model", "effort"])

/**
 * 会话级档位归一（§6.21 判据句 3——纯函数、不抛）：`level` → 槽 `effort` 值。
 *  - `null` / `undefined` / `"auto"` ⇒ `null`（未设 ⇒ 回落配置面 / 渠道默认）；
 *  - `"off"` ⇒ 该模型**有 off 路径**（判据单源 = `thinkOffPath`，勿在本档重写族别判定）
 *    ⇒ `"off"`、否则 `null`；
 *  - 其余 ⇒ 逐模型枚举（单源 = `specForModel(model).reasoningEffortEnum`）含之 ⇒ 原字面、
 *    不含 / 无枚举 ⇒ `null`。
 *  `model` 非串（外端脏载 / 手工档）⇒ 按**未登记**归一（`DEFAULT_SPEC` 径）——「不抛」契约。
 *  写面归一只此一处；读侧另容忍表外串（applySession 边界表——不设，不静默改写）。
 */
export function resolveEffortPatch(level, model) {
  if (level == null || level === "auto") return null
  const spec = specForModel(typeof model === "string" ? model : "")
  if (level === "off") return thinkOffPath(spec) ? "off" : null
  return (spec?.reasoningEffortEnum ?? []).includes(level) ? level : null
}

/**
 * 会话级偏好写出口（§6.21 判据句 2——沿 `setSlotAutoApprove` 同形，复用 `writeFlag` 单点）：
 * `patch` 键闭集 = `provider` / `model` / `effort`，**至少一键**（零键 / 表外键 ⇒ `false`，写未
 * 发生）；槽不可读 ⇒ `false`。`provider` / `model` 键入参映射既有槽字段 `activeProvider` /
 * `activeModel`（不新增字段；`null` = 缺键语义——`provider` / `model` 无「未设」态）；`effort` 经
 * `resolveEffortPatch` 归一（`model` 取 `patch.model ?? 槽现值 activeModel`），归一 `null` = 未设
 * （回落配置面 / 渠道默认）——**值置 `null` 不删键**（与 `newSlotData` 规范结构同源）。
 * 只写盘：不碰当前内存态（施加面唯一 = `applySession`——§6.21 判据句 4 / 边界表「写非活动槽」行）。
 *
 * **值域面（#441② 明文——核侧有意不校）**：本出口只校**键闭集**，**不校值域**——`provider` /
 * `model` 传 `null`（或表外字面）按**缺键语义**零改（不报错；`null` 仅对 `effort` 有「未设」
 * 语义）；值域名（`null` 仅 `effort` + `provider` / `model` 非空）由**端侧契约**把守
 * （桌面 IPC「会话级偏好注」；端侧拒例 = `thincoder-desktop/src/main/agent-host.mjs`
 * `prefsPatchFailure`）——读侧容忍为有意（跨端 / 手工改写档零行为变更），核内不立第二份值域校验。
 */
export function setSlotPrefs(cwd, slot, patch) {
  if (!patch || typeof patch !== "object" || Array.isArray(patch)) return false
  const keys = Object.keys(patch)
  if (keys.length === 0 || keys.some((k) => !SLOT_PREF_KEYS.has(k))) return false
  return writeFlag(cwd, slot, (d) => {
    if (patch.provider != null) d.activeProvider = patch.provider
    if (patch.model != null) d.activeModel = patch.model
    if ("effort" in patch) d.effort = resolveEffortPatch(patch.effort, patch.model ?? d.activeModel)
  })
}
