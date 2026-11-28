/**
 * keyboard-protocol.mjs — Kitty CSI-u, xterm modifyOtherKeys, and VT100 SS3
 * application-keypad sequence translator for raw-mode TUI stdin.
 *
 * Node's readline.emitKeypressEvents stops parsing CSI parameters after 4 digits
 * and does not recognize Kitty CSI-u (e.g. numpad \x1b[57407u / \x1b[57419u → leaks
 * "7u" / "9u"), lock-modified CSI arrows (\x1b[1;129A → leaks "9A"), or SS3 keypad
 * (\x1bOx). Translating these at the stdin layer before keyStream preserves full
 * numpad, Shift/Alt+Enter, Esc, and Ctrl/Alt shortcut support across modals.
 */

// Kitty keyboard protocol modifier bitmask (param = 1 + bitmask).
const MOD_SHIFT = 1
const MOD_ALT = 2
const MOD_CTRL = 4
const MOD_OTHER = 8 | 16 | 32 // Super / Hyper / Meta
const MOD_CAPSLOCK = 64
const MOD_NUMLOCK = 128
const MOD_LOCKS = MOD_CAPSLOCK | MOD_NUMLOCK

// Kitty functional keypad codepoints (https://sw.kovidgoyal.net/kitty/keyboard-protocol/)
const KITTY_KP_CHAR = {
  57399: "0", // KP_0
  57400: "1", // KP_1
  57401: "2", // KP_2
  57402: "3", // KP_3
  57403: "4", // KP_4
  57404: "5", // KP_5
  57405: "6", // KP_6
  57406: "7", // KP_7
  57407: "8", // KP_8
  57408: "9", // KP_9
  57409: ".", // KP_DECIMAL
  57410: "/", // KP_DIVIDE
  57411: "*", // KP_MULTIPLY
  57412: "-", // KP_SUBTRACT
  57413: "+", // KP_ADD
  57415: "=", // KP_EQUAL
  57416: ",", // KP_SEPARATOR
}

const KITTY_KP_ENTER = 57414

// NumLock-off keypad navigation/editing keys → standard ANSI sequences for readline.
const KITTY_KP_NAV = {
  57417: "\x1b[D",  // KP_LEFT
  57418: "\x1b[C",  // KP_RIGHT
  57419: "\x1b[A",  // KP_UP
  57420: "\x1b[B",  // KP_DOWN
  57421: "\x1b[5~", // KP_PAGE_UP
  57422: "\x1b[6~", // KP_PAGE_DOWN
  57423: "\x1b[H",  // KP_HOME
  57424: "\x1b[F",  // KP_END
  57425: "\x1b[2~", // KP_INSERT
  57426: "\x1b[3~", // KP_DELETE
  57427: "",        // KP_BEGIN (numpad 5 with NumLock off — no-op)
}

// VT100 / xterm SS3 application keypad (\x1bO<ch>) — disjoint from arrows/F1–F4.
const SS3_KP = {
  p: "0", q: "1", r: "2", s: "3", t: "4",
  u: "5", v: "6", w: "7", x: "8", y: "9",
  j: "*", k: "+", l: ",", m: "-", n: ".", o: "/",
  M: "\r", X: "=",
  E: "",           // KP_BEGIN (numpad 5 with NumLock off) — no-op, aligned with KITTY_KP_NAV
}

const isPrivateUse = (cp) => cp >= 0xe000 && cp <= 0xf8ff

function translateKeyCode(code, shiftedCode, bits) {
  const active = bits & ~MOD_LOCKS
  const shift = (active & MOD_SHIFT) !== 0
  const alt = (active & MOD_ALT) !== 0
  const ctrl = (active & MOD_CTRL) !== 0
  const other = (active & MOD_OTHER) !== 0
  const capsLock = (bits & MOD_CAPSLOCK) !== 0

  if (other) return ""

  // Numpad printable characters (digits & operators)
  if (Object.hasOwn(KITTY_KP_CHAR, code)) {
    const ch = KITTY_KP_CHAR[code]
    if (!ctrl && !alt) return ch
    if (alt && !ctrl && !shift) return `\x1b${ch}`
    return ""
  }

  // Enter / Numpad Enter
  if (code === 13 || code === KITTY_KP_ENTER) {
    if (!ctrl && (shift || alt)) return "\x1b\r"
    if (active === 0) return "\r"
    return ""
  }

  // Numpad navigation / editing keys (NumLock off)
  if (Object.hasOwn(KITTY_KP_NAV, code)) {
    return active === 0 ? KITTY_KP_NAV[code] : ""
  }

  // Escape
  if (code === 27) {
    return active === 0 ? "\x1b" : ""
  }

  // Tab
  if (code === 9) {
    if (active === 0) return "\t"
    if (shift && !ctrl && !alt) return "\x1b[Z"
    return ""
  }

  // Backspace
  if (code === 127 || code === 8) {
    return (!ctrl && !alt) ? "\x7f" : ""
  }

  // Ctrl + ASCII letter (a–z / A–Z); ignore Ctrl+Shift so copy shortcuts don't abort
  if (ctrl && !shift) {
    const lower = code >= 65 && code <= 90 ? code + 32 : code
    if (lower >= 97 && lower <= 122) {
      // Ctrl+Alt+V → image-paste path (\x1bv → meta+v in key-handler-edit)
      if (alt) return lower === 118 ? "\x1bv" : ""
      return String.fromCharCode(lower - 96)
    }
    return ""
  }

  // Alt + ASCII printable
  if (alt && !ctrl) {
    if (code >= 32 && code <= 126) return `\x1b${String.fromCharCode(code)}`
    return ""
  }

  // Printable Unicode / ASCII characters reported in CSI-u (e.g. with NumLock/CapsLock)
  if (!ctrl && !alt && code >= 32 && code <= 0x10ffff && code !== 127 && !isPrivateUse(code)) {
    if (shift && shiftedCode != null && shiftedCode >= 32 && shiftedCode <= 0x10ffff && !isPrivateUse(shiftedCode)) {
      return String.fromCodePoint(shiftedCode)
    }
    if (code >= 97 && code <= 122 && (shift !== capsLock)) {
      return String.fromCharCode(code - 32)
    }
    return String.fromCodePoint(code)
  }

  return ""
}

/** Split an incomplete trailing mouse or keyboard-protocol CSI sequence so it can
 *  be reassembled with the next stdin data chunk. Never buffers a bare `\x1b` so
 *  the Escape key stays responsive. */
export function splitIncompleteProtocolTail(text) {
  // 有意为之：控制字符协议/转义序列分片识别正则（鼠标 SGR / CSI-u / modifyOtherKeys / VT100 SS3 应用键盘）。
  // 三支尾形：`\x1b[<…`（鼠标 SGR 参数未完）、`\x1b[…`（CSI 参数未完，首块可能只有 `\x1b[`）、
  // `\x1bO`（SS3 应用键盘第 2 字未到）。裸 `\x1b` 永不暂存 —— Escape 键保持即时。
  const tail = text.match(/\x1b\[(?:<[\d;]*|[\d:;]*)$|\x1bO$/)
  if (!tail) return { complete: text, pending: "" }
  return { complete: text.slice(0, -tail[0].length), pending: tail[0] }
}

/** Translate Kitty CSI-u, xterm modifyOtherKeys, lock-modified CSI cursor/tilde keys,
 *  and VT100 SS3 application-keypad sequences into standard bytes / ANSI sequences
 *  that Node's readline.emitKeypressEvents parses reliably. */
export function translateKeyboardProtocol(text) {
  // 有意为之：控制字符协议/转义序列翻译正则（CSI-u / modifyOtherKeys / 锁键 CSI / SS3 小键盘）
  return text
    // 1. Kitty CSI-u: \x1b[code[:shifted[:base]][;mod[:eventType][;text]]u
    .replace(/\x1b\[(\d+(?::\d*)*)(?:;(\d*(?::\d*)?)(?:;[\d:]*)?)?u/g, (_m, keyPart, modPart) => {
      const keyPieces = keyPart.split(":")
      const code = Number(keyPieces[0])
      const shiftedCode = keyPieces[1] ? Number(keyPieces[1]) : null
      let modRaw = 1
      let eventType = 1
      if (modPart) {
        const modPieces = modPart.split(":")
        if (modPieces[0]) modRaw = Number(modPieces[0])
        if (modPieces[1]) eventType = Number(modPieces[1])
      }
      if (eventType === 3) return "" // drop key-release events
      const bits = Number.isFinite(modRaw) && modRaw > 1 ? modRaw - 1 : 0
      return translateKeyCode(code, shiftedCode, bits)
    })
    // 2. xterm modifyOtherKeys: \x1b[27;mod;code~
    .replace(/\x1b\[27;(\d+);(\d+)~/g, (_m, modStr, codeStr) => {
      const modRaw = Number(modStr)
      const code = Number(codeStr)
      const bits = Number.isFinite(modRaw) && modRaw > 1 ? modRaw - 1 : 0
      return translateKeyCode(code, null, bits)
    })
    // 3. Lock-only modifiers (CapsLock=64 / NumLock=128 → mod 65 / 129 / 193) on standard
    //    CSI cursor/Home/End/tilde keys (otherwise readline truncates at 4 chars and leaks "9A")
    .replace(/\x1b\[1;(?:65|129|193)([ABCDHF])/g, "\x1b[$1")
    .replace(/\x1b\[(\d+);(?:65|129|193)~/g, "\x1b[$1~")
    // 4. VT100 SS3 application keypad (\x1bOp..\x1bOy, \x1bOj..\x1bOo, \x1bOM, \x1bOX, \x1bOE)
    //    `E` = KP_BEGIN（NumLock 关的小键盘 5）；表里映射为空串 = no-op，与 CSI-u 57427 同口径。
    .replace(/\x1bO([Ep-yj-oMX])/g, (_m, ch) => SS3_KP[ch])
}

/** Translate Shift+Enter sequences (including lock-bit & keypad Enter variants) into `\x1b\r`.
 *  Preserved for callers/tests invoking Shift+Enter translation directly. */
export function translateShiftEnter(text) {
  // 有意为之：控制字符协议/转义序列翻译正则（Shift+Enter 双协议）
  return text
    .replace(/\x1b\[(?:13|57414);(?:2|66|130|194)(?::[12])?u/g, "\x1b\r")
    .replace(/\x1b\[27;(?:2|66|130|194);13~/g, "\x1b\r")
}

/** Strip any remaining unrecognized Kitty CSI-u or xterm modifyOtherKeys sequences
 *  (including single-parameter and colon sub-parameter forms) so fragments never leak
 *  into the input box. Call AFTER translateKeyboardProtocol / translateShiftEnter. */
export function stripKeyboardProtocol(text) {
  // 有意为之：控制字符协议/转义序列剥离正则（未识别 CSI-u / modifyOtherKeys 兜底清理）
  return text
    .replace(/\x1b\[[\d:;]+u/g, "")
    .replace(/\x1b\[27;[\d:;]+~/g, "")
}
