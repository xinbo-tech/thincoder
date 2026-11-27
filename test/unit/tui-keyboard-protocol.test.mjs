import { describe, it } from "node:test"
import assert from "node:assert/strict"
import { PassThrough } from "node:stream"
import { emitKeypressEvents } from "node:readline"
import {
  translateKeyboardProtocol,
  translateShiftEnter,
  stripKeyboardProtocol,
  splitIncompleteProtocolTail,
} from "../../thincoder-cli/src/tui/keyboard-protocol.mjs"
import {
  translateShiftEnter as reexportedShiftEnter,
  stripKeyboardProtocol as reexportedStrip,
} from "../../thincoder-cli/src/tui/clipboard.mjs"

function feedPipeline(chunks) {
  const stream = new PassThrough()
  emitKeypressEvents(stream)
  const events = []
  stream.on("keypress", (str, key) => events.push({ str, key }))
  let pending = ""
  for (const chunk of chunks) {
    const split = splitIncompleteProtocolTail(pending + chunk)
    pending = split.pending
    let text = translateKeyboardProtocol(split.complete)
    text = stripKeyboardProtocol(text)
    if (text) stream.write(text)
  }
  return { events, pending }
}

describe("tui keyboard-protocol — Kitty numpad, modifyOtherKeys, SS3, and chunk splitting", () => {
  it("translates Kitty CSI-u numpad digits and operators (NumLock ON, unmodified and with NumLock bit 128)", () => {
    // KP_0..KP_9 (57399..57408), decimal, divide, multiply, subtract, add, equal, separator
    const unmodified = [
      "\x1b[57399u", "\x1b[57400u", "\x1b[57401u", "\x1b[57402u", "\x1b[57403u",
      "\x1b[57404u", "\x1b[57405u", "\x1b[57406u", "\x1b[57407u", "\x1b[57408u",
      "\x1b[57409u", "\x1b[57410u", "\x1b[57411u", "\x1b[57412u", "\x1b[57413u",
      "\x1b[57415u", "\x1b[57416u",
    ].join("")
    assert.equal(translateKeyboardProtocol(unmodified), "0123456789./*-+=,")

    // With NumLock modifier bit (1 + 128 = 129) and CapsLock + NumLock (193) and repeat eventType=2
    const withLocks = "\x1b[57407;129u\x1b[57407;193u\x1b[57407;129:2u\x1b[57407;129:3u"
    assert.equal(translateKeyboardProtocol(withLocks), "888") // release (:3) dropped
  })

  it("translates Kitty CSI-u numpad 8 (KP_8 & NumLock-off KP_UP 57419) without leaking 7u or 9u through readline", () => {
    // Regression for user bug: pressing numpad 8 leaked "9u" (KP_UP 57419) or "7u" (KP_8 57407)
    const { events: evNumLockOn } = feedPipeline(["\x1b[57407u"])
    assert.equal(evNumLockOn.length, 1)
    assert.equal(evNumLockOn[0].str, "8")

    const { events: evNumLockOff } = feedPipeline(["\x1b[57419u"])
    assert.equal(evNumLockOff.length, 1)
    assert.equal(evNumLockOff[0].key.name, "up")
    assert.equal(evNumLockOff[0].str, undefined)
  })

  it("translates all NumLock-off Kitty keypad navigation/editing keys to standard readline keypresses", () => {
    const pairs = [
      ["\x1b[57417u", "left"],
      ["\x1b[57418u", "right"],
      ["\x1b[57419u", "up"],
      ["\x1b[57420u", "down"],
      ["\x1b[57421u", "pageup"],
      ["\x1b[57422u", "pagedown"],
      ["\x1b[57423u", "home"],
      ["\x1b[57424u", "end"],
      ["\x1b[57425u", "insert"],
      ["\x1b[57426u", "delete"],
    ]
    for (const [seq, expectedName] of pairs) {
      const { events } = feedPipeline([seq])
      assert.equal(events.length, 1, `expected 1 event for ${JSON.stringify(seq)}`)
      assert.equal(events[0].key.name, expectedName)
    }
    // KP_BEGIN (57427, numpad 5 with NumLock off) is a silent no-op (never leaks "7u")
    assert.equal(feedPipeline(["\x1b[57427u"]).events.length, 0)
  })

  it("translates Enter, Keypad Enter, Shift+Enter, and Alt+Enter including CapsLock/NumLock bits", () => {
    assert.equal(translateKeyboardProtocol("\x1b[57414u"), "\r")
    assert.equal(translateKeyboardProtocol("\x1b[57414;129u"), "\r")
    assert.equal(translateKeyboardProtocol("\x1b[57414;2u"), "\x1b\r")
    assert.equal(translateKeyboardProtocol("\x1b[57414;130u"), "\x1b\r")
    assert.equal(translateKeyboardProtocol("\x1b[13;2u"), "\x1b\r")
    assert.equal(translateKeyboardProtocol("\x1b[13;66u"), "\x1b\r")  // Shift+Enter + CapsLock
    assert.equal(translateKeyboardProtocol("\x1b[13;130u"), "\x1b\r") // Shift+Enter + NumLock
    assert.equal(translateKeyboardProtocol("\x1b[13;3u"), "\x1b\r")   // Alt+Enter
    assert.equal(translateKeyboardProtocol("\x1b[27;2;13~"), "\x1b\r")
    assert.equal(translateKeyboardProtocol("\x1b[27;130;13~"), "\x1b\r")

    // Legacy translateShiftEnter export remains compatible and handles lock variants
    assert.equal(translateShiftEnter("\x1b[13;2u"), "\x1b\r")
    assert.equal(translateShiftEnter("\x1b[13;130u"), "\x1b\r")
    assert.equal(translateShiftEnter("\x1b[57414;2u"), "\x1b\r")
    assert.equal(reexportedShiftEnter, translateShiftEnter)
    assert.equal(reexportedStrip, stripKeyboardProtocol)
  })

  it("translates Kitty Ctrl/Alt shortcuts, Tab, Backspace, Esc, and lock-modified cursor CSI", () => {
    assert.equal(translateKeyboardProtocol("\x1b[27u"), "\x1b")
    assert.equal(translateKeyboardProtocol("\x1b[9u"), "\t")
    assert.equal(translateKeyboardProtocol("\x1b[127u"), "\x7f")
    assert.equal(translateKeyboardProtocol("\x1b[99;5u"), "\x03")   // Ctrl+C
    assert.equal(translateKeyboardProtocol("\x1b[99;133u"), "\x03") // Ctrl+C + NumLock
    assert.equal(translateKeyboardProtocol("\x1b[99;6u"), "")       // Ctrl+Shift+C must not abort
    assert.equal(translateKeyboardProtocol("\x1b[117;5u"), "\x15")  // Ctrl+U
    assert.equal(translateKeyboardProtocol("\x1b[118;5u"), "\x16")  // Ctrl+V
    assert.equal(translateKeyboardProtocol("\x1b[118;3u"), "\x1bv") // Alt+V
    assert.equal(translateKeyboardProtocol("\x1b[118;7u"), "\x1bv") // Ctrl+Alt+V
    assert.equal(translateKeyboardProtocol("\x1b[56;129u"), "8")    // ASCII '8' with NumLock

    // Lock-modified standard CSI arrow/pgup must not leak "9A"
    const { events } = feedPipeline(["\x1b[1;129A\x1b[5;65~"])
    assert.deepEqual(events.map((e) => e.key.name), ["up", "pageup"])
  })

  it("translates VT100 SS3 application keypad without colliding with SS3 arrows or F1–F4", () => {
    assert.equal(translateKeyboardProtocol("\x1bOp\x1bOx\x1bOy\x1bOn\x1bOk\x1bOM"), "089.+\r")
    // Arrows and F1–F4 pass through untouched
    assert.equal(translateKeyboardProtocol("\x1bOA\x1bOP\x1bOH"), "\x1bOA\x1bOP\x1bOH")
  })

  it("reassembles chunk-split CSI-u sequences and never buffers bare Escape", () => {
    // Bare Esc must pass through immediately (pending === "")
    assert.deepEqual(splitIncompleteProtocolTail("\x1b"), { complete: "\x1b", pending: "" })
    // Split numpad 8 across two stdin chunks
    const { events, pending } = feedPipeline(["\x1b[574", "07u"])
    assert.equal(pending, "")
    assert.equal(events.length, 1)
    assert.equal(events[0].str, "8")
  })

  it("strips unrecognized single-param and sub-param Kitty CSI-u sequences cleanly", () => {
    // Modifier-only key press (Left Shift 57441) and unknown colon forms never leak
    const { events } = feedPipeline(["\x1b[57441u\x1b[57358;1:1u\x1b[27;5;999~"])
    assert.equal(events.length, 0)
    assert.equal(stripKeyboardProtocol("\x1b[57441u\x1b[57358;1:1u"), "")
  })
})
