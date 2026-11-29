/**
 * doc-graph/process-docs.mjs — 过程档判据单源（图谱面的唯一取法）。
 *
 * 为什么单独一档：判据原先散在两处 —— `code-parsers.isProcessDocPath`（正则硬编码，`doc-graph.mjs`
 * 九处消费面在用）与 `store.walkRepoFiles` 内联的三行（声明面 + 两族补判）。同一份「哪份档是过程档」
 * 出现两个实现，判不同档时没有任何地方能说清哪个对。本档是**唯一**实现，两处都调它。
 *
 * 判据本体 = 三段并集：
 *  1. 声明面 `isExcludedRelPath(rel, decl, root)`（`index.excludePaths` 前缀 ∪ `docRoot.batches` 段序列）；
 *  2. 任意深度的 `batches/` 段（声明面只声明一个根，而旧正则覆盖任意深度）；
 *  3. 任意深度 `changelog.md`（子包更新日志同判）。
 *
 * 依赖面：本档静态引 `../declaration.mjs`，它的静态闭包经 `memory/file-walk.mjs` 达
 * `memory/schema.mjs`（`node:sqlite`）。所以**只有已动态 import 的图形面能引本档** ——
 * `store.mjs`（动态）、`doc-graph.mjs`（入口处动态 import 取谓词）。端壳静态闭包不得命中本档。
 */

import { isExcludedRelPath, loadProjectDeclaration } from "../declaration.mjs"

const BATCH_ANY_SEGMENT = /(?:^|\/)batches\//
// 任意深度 `changelog.md`（不是只管根）：这一族从旧 `code-parsers.isProcessDocPath` 原封不动过来，
// 子包自己的更新日志同样不是权威依据。原名 `CHANGELOG_AT_ROOT` 与行为不符，名字先改对。
const CHANGELOG_ANY_DEPTH = /(?:^|\/)changelog\.md$/i

/**
 * 判一条**根相对**路径是否属于过程档。
 * @param {string} rel 根相对路径（`/` 分隔）
 * @param {Readonly<object>} decl 该项目根所属声明对象（`loadProjectDeclaration` 回执）
 * @param {string} root 项目根绝对路径（声明面换算与面① 判定的锚）
 * @returns {boolean}
 */
export function isProcessDocInRepo(rel, decl, root) {
  const s = String(rel ?? "")
  if (!s) return false
  return isExcludedRelPath(s, decl, root) || BATCH_ANY_SEGMENT.test(s) || CHANGELOG_ANY_DEPTH.test(s)
}

/**
 * 目录剪枝谓词：只认 `index.excludePaths` 前缀，**不**用文件级判据。
 *
 * 为什么两把而不能合一把：过目录剪枝会连里面**要入图**的档一起挡掉，而过程档目录里可以有活测试
 * （`docs/batches/x.test.mjs` —— 文件级判据对它留了口子：`isProcessDocInRepo(rel) && !isTestFilePath(rel)`），
 * 所以 `docs/batches` 这类目录不能剪。前綕排除目录则可以整棵剪：里面每个档都会被面① 挡掉。
 * 比较口径与声明面面① 逐字相同（原样、大小写敏感）：不去大小写归一，两面就不会对同一份
 * `excludePaths` 给出不同答案。
 * @param {string} root 项目根
 * @returns {(rel: string) => boolean}
 */
export function excludedDirPredicate(root) {
  const decl = loadProjectDeclaration(root)
  const list = Array.isArray(decl?.index?.excludePaths) ? decl.index.excludePaths : []
  return (rel) => {
    const s = String(rel ?? "").replace(/\\/g, "/")
    if (!s) return false
    return list.some((p) => p && (s === p || s.startsWith(`${p}/`)))
  }
}

/**
 * 按项目根出一次谓词。谓词只认根相对路径；一次查询入口建一个（不设模块级缓存：
 * 并发查询不同 root 时同一模块共享一份缓存会串味，WAL 下并发读是常态）。
 * @param {string} root 项目根绝对路径
 * @returns {(rel: string) => boolean}
 */
export function processDocPredicate(root) {
  const decl = loadProjectDeclaration(root)
  return (rel) => isProcessDocInRepo(rel, decl, root)
}
