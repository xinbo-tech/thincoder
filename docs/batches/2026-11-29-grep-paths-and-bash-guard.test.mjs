import { test } from "node:test"
import assert from "node:assert/strict"
import { mkdtempSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"

import { removeTempDirBestEffort } from "../../test/teardown.mjs"
import { isBashCodeFragmentCommand } from "../../thincoder-core/tools/bash.mjs"
import { grepTool } from "../../thincoder-core/tools/search.mjs"

test("isBashCodeFragmentCommand 捕获 Select-String / sls 与括号 Get-Content，同时放行测试与日志文件统计", () => {
  assert.equal(
    isBashCodeFragmentCommand('cd D:\\teamcode\\thincoder; Select-String -Path docs\\core\\design\\CONFIG.md,docs\\cli\\design\\TUI.md -Pattern "planning" | Select-Object -First 20'),
    true,
  )
  assert.equal(
    isBashCodeFragmentCommand('sls -Path thincoder-core\\config.mjs -Pattern "loadConfig"'),
    true,
  )
  assert.equal(
    isBashCodeFragmentCommand('(Get-Item docs\\core\\design\\AGENT-LOOP.md).Length; (Get-Content docs\\core\\design\\AGENT-LOOP.md).Length'),
    true,
  )

  // 放行：跑测试后的管道过滤
  assert.equal(
    isBashCodeFragmentCommand('cd D:\\teamcode\\thincoder; node --test docs/batches/foo.test.mjs 2>&1 | Select-String -Pattern "pass|fail"'),
    false,
  )
  // 放行：统计 .log / .jsonl 日志文件（非源码/文档扩展名）
  assert.equal(
    isBashCodeFragmentCommand('Select-String -Path C:\\Users\\me\\.thincoder\\logs\\agent-2026-11-28.log -Pattern "err:provider"'),
    false,
  )
})

test("grep 支持 paths 多目标数组、逗号分隔回退与 limit 命中上限", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "grep-multi-"))
  t.after(() => removeTempDirBestEffort(dir))
  writeFileSync(join(dir, "a.mjs"), "alpha 1\nalpha 2\nalpha 3\n")
  writeFileSync(join(dir, "b.mjs"), "alpha 4\nbeta 5\nalpha 6\n")
  writeFileSync(join(dir, "c.mjs"), "alpha 7\n")

  // 1) paths 数组精准搜索 a.mjs 与 b.mjs，不扫 c.mjs
  const resMulti = await grepTool.execute({ pattern: "alpha", paths: ["a.mjs", "b.mjs"] }, { cwd: dir })
  assert.match(resMulti, /a\.mjs:1: alpha 1/)
  assert.match(resMulti, /b\.mjs:1: alpha 4/)
  assert.match(resMulti, /b\.mjs:3: alpha 6/)
  assert.doesNotMatch(resMulti, /c\.mjs/)

  // 2) limit 收窄返回条数
  const resLimited = await grepTool.execute({ pattern: "alpha", paths: ["a.mjs", "b.mjs"], limit: 2 }, { cwd: dir })
  const lines = resLimited.trim().split("\n")
  assert.equal(lines.length, 2)
  assert.match(lines[0], /alpha 1/)
  assert.match(lines[1], /alpha 2/)

  // 3) path 逗号分隔回退同样可用
  const resComma = await grepTool.execute({ pattern: "alpha", path: "a.mjs, c.mjs" }, { cwd: dir })
  assert.match(resComma, /a\.mjs:1: alpha 1/)
  assert.match(resComma, /c\.mjs:1: alpha 7/)
  assert.doesNotMatch(resComma, /b\.mjs/)

  // 4) 任一路径不存在明确报错
  const resMissing = await grepTool.execute({ pattern: "alpha", paths: ["a.mjs", "nope.mjs"] }, { cwd: dir })
  assert.match(resMissing, /^grep error: path not found:/)
})
