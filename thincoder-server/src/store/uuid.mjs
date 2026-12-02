/**
 * uuid.mjs — 服务端 UUIDv7 生成器（`store/STORE.md` §2 v28 段；团队台账主键 `uid` 的铸造面）。
 *
 * 为什么服务端自持一份：`thincoder-server` 与 `thincoder-core` 是两个独立包，服务端不 import core
 * （`ledger/LEDGER.md` §3「两账代码路径独立」的同一条纪律）。算法与本机台账 `ledger-db.mjs` 的
 * `newUid()` 同形——RFC 9562 UUIDv7：48 位毫秒时间戳 + 4 位版本 7 + 12 位 rand_a + 2 位变体 + 62 位 rand_b。
 * 选 v7 不选 v4 的理由同 core：时间前缀让字典序 = 创建序。
 */
import { randomBytes } from "node:crypto"

/**
 * 铸一个 UUIDv7（36 字符文本形）。
 * @param {number} [now] 毫秒时间戳（注入缝——确定性用例）
 * @returns {string} `xxxxxxxx-xxxx-7xxx-yxxx-xxxxxxxxxxxx`
 */
export function newUid(now = Date.now()) {
  const b = Buffer.alloc(16)
  b.writeUIntBE(now, 0, 6) // 48 位毫秒时间戳（大端）——2^48 ms ≈ 公元 10889 年
  randomBytes(10).copy(b, 6) // 其余 80 位随机
  b[6] = (b[6] & 0x0f) | 0x70 // 版本 7
  b[8] = (b[8] & 0x3f) | 0x80 // 变体 10xx
  const h = b.toString("hex")
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`
}