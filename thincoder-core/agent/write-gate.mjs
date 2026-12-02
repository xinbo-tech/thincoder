/**
 * agent/write-gate.mjs — M4 写权门禁（评审目标解析 + D5 冻结窗口判据组装 + 写锁）。
 *
 * v2 唯一增量（模块设计 §2.1）：评审对象 / 被审文件路径来源改读 manifest `docRoot`
 * （去硬编码 `docs/`），token 门（`anyLiveDesignSlot`）与冻结窗口谓词本体继承 v1 零改
 * （KD-M4-3）——本档承载四个单点：
 *
 * 1. `resolveReviewTargetPaths(agent)` —— 评审目标解析单点：读 manifest `docRoot`
 *    产出评审对象 / 被审文件的绝对路径集合（目录级；子键值形态 = 串 | 多根数组）。
 *    判定本体（`REVIEW_ROOT_KEYS` 键集 + `resolveReviewRootsFor(dir)`——2026-10-02 收口 ·
 *    台账 #828 按用点形）自本档迁 `review-facts.mjs`（2026-10-04 · #921 · KD-2——本档同名
 *    再出口保既有 import 面）；缺 `docRoot` 键 → `readManifest`
 *    的 fillDefaults 已补默认（架构 §2.3 E2 便利 fallback 落点）；整档缺失 / 非法 JSON →
 *    `{ok:false}` → 回退 DEFAULT_MANIFEST.docRoot（本函数是壳门之下的便利层——E2 的
 *    「整档缺失」由壳面 requireManifest 按用点处置（判 + 报明 / 建档，**不抛**——
 *    启动侧恒不拒，KD-M1-25；**工程模式会话**口径——普通会话装配钩子零 manifest I/O，
 *    KD-M1-12）：CLI make-agent.mjs / VSC setup.mjs 同判）；读错（权限等）→ 上抛不伪装成缺失（manifest.mjs 契约）。
 *    M6 的 `advisor.mjs` design-review 分类分支消费本导出
 *    （KD-M6-1——同源不重复实现；落 dispatch.mjs 会让 advisor 反向 import 门禁簇成环）。
 * 2. `freezeWindowConflict(agent, absPaths)` —— D5 冻结窗口判据组装：被审文件集 =
 *    声明文档集（`inflightDesignReviewConflict` 同源 docAbs 分支）+ 批次档（`run.batchDoc`
 *    分支——评审绑定批档在途时，写批档同样致 stale）。dispatch.mjs
 *    只 import 消费，不再各自直连 `advisor-settle.mjs`。
 * 3. `batchRecordWriteConflict(agent, depth, absPaths)` —— 批次档写门判据组装（#309 ·
 *    `AGENT-LOOP-SUBAGENT.md` §6.29.1）：判据与拒绝文案同址（文案字面只出本档）。
 *    2026-09-29 收窄（台账 #545）：自身批次伴随件（非 `.md` · 同目录 · 词干族 = 三合取）放行——
 *    批次档本体 ∕ 他批伴随件 ∕ 异目录伴随件照拒；两端取用 = 核 `agent/dispatch.mjs` Phase 1（两端同径）。
 * 4. `ledgerBindWriteConflict(agent, depth, tool, toolName, args)` —— 写锁（第三道门 · 设计档 §2.3）：
 *    判据 = 「**本笔报的** `#N` 是目标所属项目台账里一条 `status = 在途` 的行」（笔-账绑定——用户
 *    2026-11-03 02:02 裁「甲 · 逐笔带号」）。**实现面住 `agent/write-gate-ledger.mjs`**（2026-11-05
 *    拆档族整段外移：判据体 `ledgerRowAt` 仍不导出、拒文组装与项目根取法同上）——本档 import 回来
 *    原样 re-export，`dispatch.mjs` 挂点零改；判据与理由的说法见该档档头。
 *    2026-11-03 不分面批：文档面 / 项目状态档 / 产品面 / 产品测面读同一条判据；面在判据里退场。
 *    2026-11-03 笔-账绑定批：入口集扩到十二把（写盘七件 + `bash` ∥ `execute` + `manifest` ∥ `memory` + `git`），
 *    拒文成为唯一教学面（`ledger` 不进 `required`）。
 *    2026-11-03 项目声明面批：**判据点从会话锚换成调用方声明的项目**（决策 40 ∥ 41）——定位参数优先，
 *    `project` 补位；会话锚不作判据点，**只作定界**（`no project on this call` ∥ `declared project is not a project`）。
 *    （定界不是新的：声明相关性那一支一直靠它；2026-11-08 窄口批把定界面从「声明」扩到「目标」——
 *    此前没有任何一句问过「写盘目标在不在这一层工作区」。）
 *    2026-11-04 ssh 传输面批：入口集扩到十三把（+ `ssh`——只有 `get` 往本地落盘，按 action 判要号：
 *    `connect` / `send` / `read` / `list` 不写项目内档，不得被本门问到）。
 *    2026-11-05 `git` 免号批：`git` **整把退出入口集**（十三把 ⇒ 十二把）——提交不落新字节，它记录的
 *    是已被本门缴过账的内容；同一件活被收两次费，而给提交加门等于让人少提交（把兜底做成了阻力）。
 *    判据与理由全文 = 设计档 §2.3「`git` 不进写门」（决策 37 改判）。
 *    2026-11-08 工作区根窄口批（设计档 §2.3.1）：写盘七件的目标沿祖先链取不到项目根时，四条同时成立
 *    （目标在会话锚子树内 ∧ 锚下有带 manifest 的直接子目录 ∧ 本笔显式声明 `project` ∧ 声明解析得出根）
 *    ⇒ 判据点换成声明根、号照原样判。**多一格不是放宽**：无声明 ∥ 目标在锚外 ∥ 锚下无子项目 各落自己那句拒，
 *    锚外照拒；`bash` ∥ `execute` ∥ `memory` 的声明支零改（它们本就没有目标路径这个定位参数，
 *    窄口对它们无意义）。
 *    2026-11-10 `manifest` 出集批：`manifest` **整把退出入口集**（十二把 ⇒ 十一把）——本门的判据要读它
 *    （取根 ∥ `index.writableRepos`），把写这份档放在门后就成环：档缺失建不出项目、档坏修不回来。
 *    `init` 原那条「取根豁免」随之退场。判据与理由全文 = 设计档 §2.3「`manifest` 不进写门」（决策 44）。
 *
 * 继承零改面（本档不碰）：token 门资格判据（anyLiveDesignSlot / validateDesignToken）、
 * 代码路径判定（conventions.mjs 单一权威分类——KD-M4-1 保留为代码路径判定用）。
 */
import { basename, dirname } from "node:path"
// advisor-settle 无上游依赖本簇（dispatch → write-gate → advisor-settle 单向）。normAbs
// 权威本体 = review-facts.mjs（第 33 批迁入），advisor-settle re-export；本档再 re-export
// （指针链非副本），M6 经本档一行 import 取齐。
import { inflightDesignReviewConflict, normAbs } from "../agent-tools/advisor-settle.mjs"
// 批次档路径单源（叶档——`BATCH-RECORD.md` §4.15）：批次档写门基底集取 `batchDocBases`。
import { batchDocBases } from "../agent-tools/batch-paths.mjs"
// 写锁（第三道门）实现面：2026-11-05 拆档族整段搬进 `agent/write-gate-ledger.mjs`（判据体 ∥ 拒文组装 ∥
// 项目根取法 ∥ 入口集枚举）。本档 import 回来原样 re-export——`ledgerBindWriteConflict` 的名字、参数表、
// 返回值、拒文逐字不变，`dispatch.mjs` 挂点零改；`gateKey` 是两档共用的比较键坐标系（本档 `underBase` /
// `batchRecordWriteConflict` 反向取它），单向依赖 `ledger ← 本档`。
import { gateKey, ledgerBindWriteConflict } from "./write-gate-ledger.mjs"
export { ledgerBindWriteConflict }
export { normAbs }
// 2026-10-04（工具路径基面根治批 · #921 · KD-2 同名再出口）：REVIEW_ROOT_KEYS +
// resolveReviewRootsFor 判定本体迁 `review-facts.mjs`（评审事实面——advisor-async 既有
// import 面零新模块边）；本档同名再出口（指针非副本——normAbs 同款先例）——既有 import 面
// （advisor.mjs / 测试）零改；本档消费点 `resolveReviewTargetPaths` 薄委托同名函数。
export { REVIEW_ROOT_KEYS, resolveReviewRootsFor } from "../agent-tools/review-facts.mjs"
import { resolveReviewRootsFor } from "../agent-tools/review-facts.mjs"

/**
 * 评审目标解析单点（M4 §2.1#1）：评审对象 / 被审文件的绝对路径集合（目录级）——
 * 判定本体（manifest `docRoot` 读面 / 缺档回退 / 读错上抛语义）2026-10-04 迁
 * `review-facts.mjs` 单源（KD-2——本档薄委托；详述见该档 resolveReviewRootsFor JSDoc）。
 * 缺 `docRoot` 键 → readManifest 已补默认；整档缺失 / 非法 →
 * `{ok:false}` → 回退 DEFAULT_MANIFEST.docRoot（便利层——E2 的「整档缺失」由壳面
 * requireManifest 按用点处置（判 + 报明 / 建档，**不抛**——启动侧恒不拒，KD-M1-25；**工程模式会话**口径——KD-M1-12），本函数不重复拦）；
 * 读错（权限等）→ 上抛 fail-closed。
 * @param {Object} agent
 * @returns {string[]} 评审目标目录的绝对路径（去重）
 */
export function resolveReviewTargetPaths(agent) {
  return resolveReviewRootsFor(agent?.cwd)
}

/**
 * D5 冻结窗口判据组装（M4 §2.1#2）：评审在途（点火 → 结算）期间父侧对被审文件集
 * （声明文档集 + 批次档）的写入 → 返回冲突 { id, path }；无冲突 → null。
 * 声明文档集分支 = `inflightDesignReviewConflict`（同 docAbs / 同 normAbs，仅 running
 * 未取消的设计条目）；批次档分支 = 同池条目 `run.batchDoc`（评审绑定批档在途时写批档
 * 同样致 stale——被审文件集合流点）。两分支同形返回，消费端拒绝文案零改。
 * @param {Object} agent
 * @param {string[]} absPaths — 本次写将触碰的路径（ABS——调用方 resolve(agent.cwd, p)）
 * @returns {{id: string, path: string}|null} 命中评审 id + 冲突路径（ABS），无冲突 null
 */
export function freezeWindowConflict(agent, absPaths) {
  const declared = inflightDesignReviewConflict(agent, absPaths)
  if (declared) return declared
  // P0-2：批次档分支同样两池都扫（同步设计评审的绑定档也要护）。
  const pools = [agent?._asyncAdvisors, agent?._syncAdvisors]
  const wanted = (absPaths ?? [])
    .filter((p) => typeof p === "string" && p.length > 0)
    .map((p) => normAbs(p, agent?.cwd))
  if (wanted.length === 0) return null
  const wantedSet = new Set(wanted)
  for (const pool of pools) {
    if (!(pool instanceof Map) || pool.size === 0) continue
    for (const entry of pool.values()) {
      if (!entry || entry.reviewType !== "design") continue
      if (entry.status !== "running" || entry.cancelled || entry.done) continue
      // 逐笔绑定快照（发起时点）：同实例的后一笔发起会覆盖 `run.batchDoc`，冻结窗要护的是
      // **本条目被指派的那本档**（判据单源 = `docs/core/design/BATCH-LEDGER-REVIEW-UNIFY.md` §2.15）。
      const batchDoc = entry.batchDoc ?? entry.run?.batchDoc
      if (typeof batchDoc !== "string" || batchDoc.length === 0) continue
      const batchAbs = normAbs(batchDoc, agent?.cwd)
      if (wantedSet.has(batchAbs)) return { id: String(entry.id), path: batchAbs }
    }
  }
  return null
}

/** 批次档写门基底集**按 run 记忆化**（每 run 一次 manifest 读——§6.29.1；键 = agent 对象）。
 *  载体 = WeakMap（agent 回收即随 GC——无跨 run 残留）；cwd 变更即失效重读。
 *  **歧义锚**（多项目并存 · #828）⇒ 基底 = 候选项目基底**并集**（`batchDocBases` 解析单点——覆盖随之对齐）。 */
const batchGateBasesMemo = new WeakMap()

function memoizedBatchBases(agent, cwd) {
  const memo = agent && typeof agent === "object" ? batchGateBasesMemo.get(agent) : null
  if (memo && memo.cwd === cwd) return memo.bases
  const bases = batchDocBases(cwd)
  if (agent && typeof agent === "object") batchGateBasesMemo.set(agent, { cwd, bases })
  return bases
}

/** 目标是否落基底根内（按路径段——win32 大小写归一；同 `batch-paths.mjs` 越基底判据口径）。 */
function underBase(targetKey, baseAbs, cwd) {
  const root = gateKey(normAbs(baseAbs, cwd))
  return targetKey === root || targetKey.startsWith(root.endsWith("/") ? root : root + "/")
}

/** 自身批次伴随件判据（三合取——`AGENT-LOOP-SUBAGENT.md` §6.29.1 · 2026-09-29 收窄 · 台账 #545）：
 *  ① 目标非 `.md`（批次档本体永在门内——含近词干 `<词干>-v2.md`；`.md` 判定大小写不敏感 = fail-closed 侧）；
 *  ② 目标与绑定档同目录；③ 目标基名以 `<词干>.` 或 `<词干>-` 打头（词干 = 绑定档基名剥 `.md`）。
 *  入参 = 比较键（gateKey 归一后——win32 大小写归一同覆盖 ②③ 的字面比较）。
 *  @returns {boolean} 三合取全中 = true（放行面）；余者 false（照拒） */
function isOwnBatchCompanion(targetKey, boundKey) {
  const targetBase = basename(targetKey)
  if (targetBase.toLowerCase().endsWith(".md")) return false // ① 批次档本体（任何 `.md`）永在门内
  if (dirname(targetKey) !== dirname(boundKey)) return false // ② 同目录（按比较键）
  const boundBase = basename(boundKey)
  const stem = boundBase.toLowerCase().endsWith(".md") ? boundBase.slice(0, -3) : boundBase
  return targetBase.startsWith(stem + ".") || targetBase.startsWith(stem + "-") // ③ 词干族（`.` ∕ `-` 前缀）
}

/**
 * 批次档写门判据（#309 · `docs/core/design/AGENT-LOOP-SUBAGENT.md` §6.29.1——containment；
 * 2026-09-29 收窄 · 台账 #545）：
 * 携绑定的子代理（`depth > 0` ∧ `agent._batchDoc` 在场——工程角色 ∥ 普通面 coder，`BATCH-RECORD.md` §4.16）对**批次档文件**的写 ⇒ 目标 ≠ 绑定档
 * **且非绑定批次的伴随件**（见 `isOwnBatchCompanion`）⇒ 冲突（fail-closed；写自己绑定的档 ∥
 * 自身批次伴随件 = 正常面放行）。比较键 = 绝对路径 + win32 大小写归一。
 * 界面：depth 0（主 agent——跨档处置是父侧职责）· 无 `_batchDoc`（未携绑定族——普通面 coder 亦入绑定面）· 主基底外的
 * 普通文件写 —— 三种形态均不进本门（返回 null，行为零变）。判据集由调用方限定 = `FILE_MUTATORS`
 * （`file_ops` / 读类不在门内——§6.29.1 边界）。
 * 拒绝文案**单源 = 本档**（两端直取 `message`——零字面副本）。
 * 恒零抛（形照 `freezeWindowConflict` 先例——全判据带形态守卫）。
 * @param {Object} agent — 子代理 agent（读 `_batchDoc` / `cwd`）
 * @param {number} depth — 执行深度（> 0 = 子代理）
 * @param {string[]} absPaths — 本次写将触碰的绝对路径集（调用方已 resolve）
 * @returns {{bound: string, target: string, message: string}|null} 命中 = 冲突信息 / 否则 null
 */
export function batchRecordWriteConflict(agent, depth, absPaths) {
  if (!(depth > 0)) return null
  const bound = agent?._batchDoc
  if (typeof bound !== "string" || bound.length === 0) return null
  const wanted = (absPaths ?? []).filter((p) => typeof p === "string" && p.length > 0)
  if (wanted.length === 0) return null
  const cwd = agent.cwd
  const bases = memoizedBatchBases(agent, cwd)
  const boundAbs = normAbs(bound, cwd)
  const boundKey = gateKey(boundAbs)
  for (const p of wanted) {
    const target = normAbs(p, cwd)
    const targetKey = gateKey(target)
    if (targetKey === boundKey) continue // 写自己绑定的档 = 正常面
    if (!bases.some((b) => underBase(targetKey, b, cwd))) continue // 非批次档文件（含缺 manifest 的基底外盘面）
    if (isOwnBatchCompanion(targetKey, boundKey)) continue // 自身批次伴随件 = 放行面（三合取——见判据）
    return {
      bound: boundAbs,
      target,
      message: `write refused — cross-batch batch-record write: this child is bound to ${basename(boundAbs)}; ${basename(target)} belongs to a different batch. Write only your own bound record and its companion files (the batch tool targets your bound record); the parent agent handles other batch records.`,
    }
  }
  return null
}
