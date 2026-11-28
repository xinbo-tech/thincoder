/**
 * ssh-credential-retry.test.mjs — SSH 凭据窗认证失败自动重问与全链掩蔽/词面一致性单测。
 */
import test from "node:test"
import assert from "node:assert/strict"
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { removeTempDirBestEffort } from "../teardown.mjs"

import {
  SSH_CREDENTIAL_MAX_ATTEMPTS,
  closeSsh,
  connectSsh,
  resolveSessionSecret,
} from "../../thincoder-core/agent-tools/ssh-session.mjs"
import {
  _setSshBinaryForTest,
  _setSshConfigDirForTest,
  classifyFailure,
} from "../../thincoder-core/agent-tools/ssh-transport.mjs"
import {
  _setScpBinaryForTest,
  transferSsh,
} from "../../thincoder-core/agent-tools/ssh-transfer.mjs"
import { CORE_MESSAGES } from "../../thincoder-core/i18n.mjs"
import { EN_CORE } from "../../thincoder-server/public/i18n-en-core.mjs"
import { ZH_CORE } from "../../thincoder-server/public/i18n-zh-core.mjs"

test("resolveSessionSecret re-prompts with retry prompt and updated user prefill on auth failure", async () => {
  const prompts = []
  const answers = [
    { user: "bob", password: "wrong1", save: false },
    { user: "bob", password: "correct", save: false },
  ]
  const tried = []
  const out = await resolveSessionSecret({
    ctx: {
      onSecretInput: async (req) => {
        prompts.push(req)
        return answers.shift() ?? null
      },
    },
    host: "10.0.0.5",
    port: 22,
    user: "alice",
    sessionId: 1,
    offerSave: false,
    attempt: async (secret, asUser) => {
      tried.push({ secret, asUser })
      if (secret === null) return { ok: false, auth: true, failure: "probe auth fail" }
      if (secret === "correct" && asUser === "bob") return { ok: true, reason: "prompt", waitedMs: 10 }
      return { ok: false, auth: true, failure: "Permission denied" }
    },
  })

  assert.equal(out.state, "ok")
  assert.equal(out.source, "window")
  assert.equal(out.user, "bob")
  assert.equal(prompts.length, 2)
  assert.equal(prompts[0].keys.prompt, "ssh.credentialPrompt")
  assert.equal(prompts[0].user, "alice")
  assert.equal(prompts[1].keys.prompt, "ssh.credentialRetryPrompt")
  assert.equal(prompts[1].user, "bob")
  assert.equal(prompts[1].fields.find((f) => f.name === "user")?.prefill, "bob")
  assert.equal(tried.length, 3)
})

test("resolveSessionSecret stops after SSH_CREDENTIAL_MAX_ATTEMPTS, on non-auth failure, on cancel, or on abort", async () => {
  // 1. Exhaust maxAttempts
  let count = 0
  const maxOut = await resolveSessionSecret({
    ctx: { onSecretInput: async () => ({ user: "u", password: `bad-${++count}` }) },
    host: "10.0.0.5",
    port: 22,
    user: "u",
    sessionId: 1,
    attempt: async () => ({ ok: false, auth: true, failure: "Permission denied" }),
  })
  assert.equal(maxOut.state, "fail")
  assert.equal(maxOut.phase, "window")
  assert.equal(count, SSH_CREDENTIAL_MAX_ATTEMPTS)

  // 2. Non-auth failure on 1st window attempt => no second prompt
  let nonAuthPrompts = 0
  const netOut = await resolveSessionSecret({
    ctx: { onSecretInput: async () => { nonAuthPrompts++; return { user: "u", password: "p" } } },
    host: "10.0.0.5",
    port: 22,
    user: "u",
    sessionId: 1,
    attempt: async (secret) => secret === null
      ? { ok: false, auth: true, failure: "probe auth" }
      : { ok: false, auth: false, failure: "host unreachable" },
  })
  assert.equal(netOut.state, "fail")
  assert.equal(nonAuthPrompts, 1)

  // 3. Cancel on 2nd prompt => cancel with attempts: 1
  let cancelStep = 0
  const cancelOut = await resolveSessionSecret({
    ctx: { onSecretInput: async () => (++cancelStep === 1 ? { user: "u", password: "wrong" } : null) },
    host: "10.0.0.5",
    port: 22,
    user: "u",
    sessionId: 1,
    attempt: async () => ({ ok: false, auth: true, failure: "Permission denied" }),
  })
  assert.equal(cancelOut.state, "cancel")
  assert.equal(cancelOut.attempts, 1)

  // 4. Aborted signal after 1st window failure => no second prompt
  const ac = new AbortController()
  let abortPrompts = 0
  const abortOut = await resolveSessionSecret({
    ctx: {
      signal: ac.signal,
      onSecretInput: async () => { abortPrompts++; return { user: "u", password: "wrong" } },
    },
    host: "10.0.0.5",
    port: 22,
    user: "u",
    sessionId: 1,
    attempt: async (secret) => {
      if (secret !== null) ac.abort()
      return { ok: false, auth: true, failure: "Permission denied" }
    },
  })
  assert.equal(abortOut.state, "fail")
  assert.equal(abortPrompts, 1)
})

test("connectSsh and transferSsh automatically re-prompt when password is rejected and keep failed passwords masked", { timeout: 30_000 }, async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "ssh-cred-retry-"))
  const cfgDir = join(dir, "cfg")
  const fakeSsh = join(dir, "fake-ssh.mjs")
  const fakeScp = join(dir, "fake-scp.mjs")
  const sampleFile = join(dir, "payload.txt")
  writeFileSync(sampleFile, "hello transfer\n")

  // Fake SSH binary: rejects probe and any secret !== "right-pass-2"; echoes wrong secret on stderr to verify masking
  writeFileSync(fakeSsh, `
const secret = process.env.TC_SSH_SECRET || ""
const target = process.argv[process.argv.length - 1] || ""
if (secret !== "right-pass-2" || !target.startsWith("admin@")) {
  process.stderr.write("Permission denied, please try again. (" + secret + ")\\n")
  process.exit(255)
}
process.stdout.write("Welcome to test-switch\\ndevice# ")
process.stdin.resume()
process.stdin.on("end", () => process.exit(0))
`)

  // Fake SCP binary: rejects probe and any secret !== "right-pass-2"
  writeFileSync(fakeScp, `
const secret = process.env.TC_SSH_SECRET || ""
if (secret !== "right-pass-2") {
  process.stderr.write("Permission denied (publickey,password).\\n")
  process.exit(1)
}
process.exit(0)
`)

  _setSshConfigDirForTest(cfgDir)
  _setSshBinaryForTest(process.execPath, [fakeSsh])
  _setScpBinaryForTest(process.execPath, [fakeScp])
  const parent = {}
  let sid = null
  t.after(async () => {
    if (sid) {
      try { await closeSsh(parent, {}, { id: sid }) } catch { /* ignore */ }
    }
    _setSshBinaryForTest(null)
    _setScpBinaryForTest(null)
    _setSshConfigDirForTest(null)
    removeTempDirBestEffort(dir)
  })

  // 1. connectSsh: wrong password -> automatic retry prompt -> right password -> ready
  const connectPrompts = []
  const connectReplies = [
    { user: "admin", password: "wrong-pass-1", save: false },
    { user: "admin", password: "right-pass-2", save: false },
  ]
  const res = await connectSsh(parent, {
    onSecretInput: async (req) => {
      connectPrompts.push(req)
      return connectReplies.shift() ?? null
    },
  }, { host: "10.0.0.99", user: "wronguser" })

  assert.equal(res.error, undefined, `expected connect success, got: ${res.error}`)
  assert.match(res.text, /connected/i)
  assert.equal(res.text.includes("wrong-pass-1"), false, "wrong password must be masked")
  assert.equal(res.text.includes("right-pass-2"), false, "right password must be masked")
  assert.equal(connectPrompts.length, 2)
  assert.equal(connectPrompts[0].keys.prompt, "ssh.credentialPrompt")
  assert.equal(connectPrompts[1].keys.prompt, "ssh.credentialRetryPrompt")
  assert.equal(connectPrompts[1].user, "admin")

  sid = `ssh#${(res.text.match(/ssh#(\d+)/) ?? [])[1]}`

  // 2. transferSsh (put): wrong password -> automatic retry prompt -> right password -> exit 0
  const xferPrompts = []
  const xferReplies = [
    { user: "admin", password: "wrong-xfer-1" },
    { user: "admin", password: "right-pass-2" },
  ]
  const xfer = await transferSsh(parent, {
    cwd: dir,
    onSecretInput: async (req) => {
      xferPrompts.push(req)
      return xferReplies.shift() ?? null
    },
  }, { action: "put", id: sid, localPath: sampleFile, remotePath: "/tmp/payload.txt" })

  assert.equal(xfer.error, undefined, `expected transfer success, got: ${xfer.error}`)
  assert.match(xfer.text, /exit 0/)
  assert.equal(xferPrompts.length, 2)
  assert.equal(xferPrompts[0].keys.prompt, "ssh.credentialPrompt")
  assert.equal(xferPrompts[1].keys.prompt, "ssh.credentialRetryPrompt")
})

test("classifyFailure recognizes standard and device auth rejection variants", () => {
  for (const msg of [
    "Permission denied, please try again.",
    "Too many authentication failures",
    "Authentication failed",
    "Access denied",
    "Invalid password",
    "Login incorrect",
  ]) {
    assert.equal(classifyFailure(msg)?.kind, "auth", `expected auth kind for: ${msg}`)
  }
})

test("ssh.credentialRetryPrompt stays synchronized across core, vscode, and server i18n dictionaries", () => {
  const key = "ssh.credentialRetryPrompt"
  assert.ok(CORE_MESSAGES[key]?.en && CORE_MESSAGES[key]?.zh)
  assert.equal(EN_CORE[key], CORE_MESSAGES[key].en)
  assert.equal(ZH_CORE[key], CORE_MESSAGES[key].zh)
  const vscEn = JSON.parse(readFileSync(resolve("thincoder-vscode/locales/en.json"), "utf8"))
  const vscZh = JSON.parse(readFileSync(resolve("thincoder-vscode/locales/zh.json"), "utf8"))
  assert.equal(vscEn[key], CORE_MESSAGES[key].en)
  assert.equal(vscZh[key], CORE_MESSAGES[key].zh)
})
