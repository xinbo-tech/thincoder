/**
 * config-warn.mjs — 配置值告警的唯一出口：人看得到，管道里静默。
 *
 * 为什么要一道闸：装载期「用户 config.json 里某个值不合法 ⇒ 回落默认」这一类告警的读者是**改文件的人**。
 * 当本进程被别的程序拉起（工具调用子进程、CI、端壳），stderr 被管道接管，这句告警就变成调用方的噪声
 * ——它既无权改用户配置，也不该把「有一个值不对」读成一件要处理的事。
 *
 * 判据 = stderr 连着终端：有读者就照常出词，没有就静默。
 *
 * 不归这道闸的：迁移写回失败 ∥ 跳过、自写订阅失败、配置监视回调失败——那是**故障**，不是用户文件里的笔误，
 * 静默掉它就等于吞掉一次失败。它们仍走 `console.warn`。
 *
 * 零本地 import（只碰运行时内建）：`model-context.mjs` 靠这一点把它挂到自己的告警口上而不成环。
 */

/** 测试缝：强制出口开/关（`undefined` = 回到按 stderr 判定）。模块级单例，与闸同寿。 */
let forcedHumanSurface
export function _setHumanSurfaceForTest(v) { forcedHumanSurface = typeof v === "boolean" ? v : undefined }

/** 这一进程的 stderr 那头有没有人在读。 */
export function humanSurface() {
  if (typeof forcedHumanSurface === "boolean") return forcedHumanSurface
  return Boolean(process.stderr && process.stderr.isTTY)
}

/** 值告警的唯一出词口。静默时**不**记账——去重仍归各调用点自己的 Set。 */
export function warnConfig(message) {
  if (!humanSurface()) return
  console.warn(message)
}
