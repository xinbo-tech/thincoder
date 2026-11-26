/**
 * subagent-ssh-face.test.mjs — 集成用例 SSH-1 ∥ SSH-2 ∥ SSH-3 ∥ SSH-4 ∥ SSH-5 ∥ SSH-6（`test/rtm/tooling.md` 22-6，CLI 22「SSH 接网络设备」）。
 * 机制正文 = `docs/core/design/TOOLS.md` §6.4（轮次收尾与子代理上抛）∥ §6.1（池帽）。
 *
 * 业务入口 = 用户在 normal 模式派一个 coder 去连远程主机。他期待两件事：
 *   ① 子代理手上有 `ssh` 工具（不然连不上，只能靠 `bash ssh host <cmd>` 拼一次性命令）；
 *   ② 子代理开出来的远程会话不占主会话那 4 个槽位，也不在子代理退出后继续活着。
 *
 * SSH-1..4 钉 `discardSshSessions` 被调之后的行为（清自己的池、不动父池、缺席面、`history` 载体）。
 * SSH-5 / SSH-6 钉「结清点会被执行到」：注入缝 = `ctx.runAgent`，假 runner 捕获内部创建的
 * `child` 并给它建池，返回（成功路）或抛错（`catch` 路）后都断言池为空。两条都不起网络、不读真 key。
 *
 * 仍未覆盖：async spawn 的 `finally`、阻塞路 `finally`、异步飞刀 `finally` 三处——见批档 §6 新债。
 */
import { test } from "node:test"
import assert from "node:assert/strict"

import { excludeSubagentTools, SUBAGENT_TOOL_EXCLUSIONS } from "../../thincoder-core/agent/helpers.mjs"
import { discardSshSessions } from "../../thincoder-core/agent-tools/ssh-session.mjs"
import { executeEscalateAction } from "../../thincoder-core/agent-tools/subagent-actions.mjs"
import { builtinTools } from "../../thincoder-core/tools/index.mjs"

test("SSH-1 子代工具面含 ssh、不含 question", async (t) => {
  const parentFace = builtinTools
  assert.ok(parentFace.some((tool) => tool.name === "ssh"), "夹具前提：父面有 ssh")
  assert.ok(parentFace.some((tool) => tool.name === "question"), "夹具前提：父面有 question")

  const childFace = excludeSubagentTools(parentFace)
  const names = childFace.map((tool) => tool.name)

  assert.ok(names.includes("ssh"), "子代面必须含 ssh——子代理要能连远程主机")
  assert.ok(!names.includes("question"), "子代面不得含 question——depth>0 没有用户可问")
  assert.deepEqual([...SUBAGENT_TOOL_EXCLUSIONS], ["question"], "排除集只剩 question")
  assert.equal(parentFace.length - childFace.length, 1, "只排除一个：父子面数量差 = 1")
})

test("SSH-2 子代理自建 ssh 池，主会话的池不受影响", async (t) => {
  const parent = { _sshSessions: new Map([["1", { id: 1 }]]) }
  const child = { history: {} } // 子代理自己的 agent 对象：没有 _sshSessions

  const before = parent._sshSessions.size
  // 子代理的池是懒建的（`sshPool` 自建），所以它清的是自己那份——父池连碰都不该碰
  discardSshSessions(child)
  assert.equal(parent._sshSessions.size, before, "父池条数不变")

  child._sshSessions = new Map([["2", { id: 2 }]])
  discardSshSessions(child)
  assert.equal(child._sshSessions.size, 0, "子代理自己的池被清空")
  assert.equal(parent._sshSessions.size, before, "父池仍不变——两条池互不相干")
})

test("SSH-3 结清对缺席面是 no-op，对在场池返回条数", async (t) => {
  assert.equal(discardSshSessions(null), 0, "null ⇒ 0")
  assert.equal(discardSshSessions({}), 0, "没有池 ⇒ 0")
  assert.equal(discardSshSessions({ _sshSessions: new Map() }), 0, "空池 ⇒ 0 且不建动作")
  assert.equal(discardSshSessions({ _sshSessions: "not-a-map" }), 0, "非 Map ⇒ 0（不抛）")

  // 非空池：hardClose 内部尽力（杀树 / 出池 / 墓碑都可能对假条目无操作）——这里钉的是「池被清空」，
  // 真杀进程由 ssh 族既有用例覆盖，不在本例。
  const agent = { _sshSessions: new Map([["a", { id: "a" }], ["b", { id: "b" }]]) }
  discardSshSessions(agent)
  assert.equal(agent._sshSessions.size, 0, "调用后池为空")
})

test("SSH-4 池挂在 history 载体上时也排空（与同档三处同源取值）", async (t) => {
  // `findEntry` / `listSsh` / `finalize` 都走 `carrierField`（父字段优先、回落 history）。
  // 直读 `_sshSessions` 的实现在这种载体形态上会静默返回 0、会话照旧活着——这条钉的就是它。
  const history = { _sshSessions: new Map([["c", { id: "c" }]]) }
  const agent = { history }
  discardSshSessions(agent)
  assert.equal(history._sshSessions.size, 0, "载体上的池被清空")
})

test("SSH-5 同步飞刀成功收尾时清空它自己建的 ssh 池（结清点接线的运行期证明）", async (t) => {
  // 这条钉的是「五个结清点里的同步飞刀那一处**会被执行到**」——SSH-2 ∥ SSH-3 ∥ SSH-4 只钉
  // `discardSshSessions` 被调之后的行为，不钉谁调它。注入缝 = `ctx.runAgent`（`subagent-actions.mjs`
  // 的 `const runner = ctx.runAgent ?? runAgent`），假 runner 捕获内部创建的 child 并给它建池，
  // 返回后断言池已空。不起真 provider、无网络。
  const provider = { name: "anthropic", model: "claude-x", apiKey: "sk-test" }
  const parent = {
    provider,
    tools: [],
    cwd: process.cwd(),
    memory: null,
    config: {
      providersList: [provider],
      agent: { consultModels: [{ provider: "anthropic", model: "claude-x" }] },
    },
  }
  let captured = null
  const ctx = {
    agent: parent,
    depth: 0,
    callbacks: {},
    runAgent: async (childAgent) => {
      captured = childAgent
      // 子代理在远程主机上开了两个会话
      childAgent._sshSessions = new Map([
        ["c1", { state: "ready", close() {} }],
        ["c2", { state: "ready", close() {} }],
      ])
      return "done"
    },
  }

  const out = await executeEscalateAction({ task: "do it", async: false }, ctx)

  assert.ok(captured, "假 runner 被调用（同步飞刀确实起了子代理）")
  assert.equal(captured._sshSessions.size, 0, "结清后子代理的池为空")
  assert.match(String(out), /post-op report/, "成功路返回术后报告形态")
})

test("SSH-6 同步飞刀子代理抛错时也清空它的 ssh 池（catch 路接线）", async (t) => {
  // 与 SSH-5 同一条注入缝，走的是另一侧：runner 抛错 ⇒ `runWithContinue` 重抛 ⇒
  // `executeEscalateAction` 外层 `catch` 里那处 `discardSshSessions(child)`。
  const provider = { name: "anthropic", model: "claude-x", apiKey: "sk-test" }
  const parent = {
    provider,
    tools: [],
    cwd: process.cwd(),
    memory: null,
    config: {
      providersList: [provider],
      agent: { consultModels: [{ provider: "anthropic", model: "claude-x" }] },
    },
  }
  let captured = null
  const ctx = {
    agent: parent,
    depth: 0,
    callbacks: {},
    runAgent: async (childAgent) => {
      captured = childAgent
      childAgent._sshSessions = new Map([["c3", { state: "ready", close() {} }]])
      throw new Error("child blew up")
    },
  }

  const out = await executeEscalateAction({ task: "do it", async: false }, ctx)

  assert.ok(captured, "假 runner 被调用")
  assert.equal(captured._sshSessions.size, 0, "异常退出后子代理的池也为空")
  assert.match(String(out), /error:/, "返回错误形态")
})