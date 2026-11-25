aliases: 执行脚本, 运行代码, node
子进程是一个纯 node ESM 环境：顶层 `await` 与动态 `import()` 可用，也不注入任何全局变量。

文件的读 / 写 / 搜索归专门的 read/ls/glob/grep/write/edit 工具，不归 execute。脚本确实需要 fs/path 时，在代码里 `import` 那个 `node:` 模块 —— 一行显式 import。

**改用 execute，而不是 bash：**
- `node -e "…"` → execute（内联代码；顶层 await + import() + console 都能用）
- `node <script.mjs>` → execute 配 scriptFile（在一个子 node 进程里跑该文件）
- `node --test <file>` / `node --check <file>` → execute 配 scriptFile + nodeArgs（timeoutMs 最高 600000 —— 长套件也放得下）

写闸参数：
- ledger：这次调用所服务的在途台账行 —— `"#N"` 或 `"N"`。
- project：存放 `PROJECT-MANIFEST.json` 的项目根（绝对路径或相对于 cwd）。
  只有工程写闸适用的地方、且调用没传 `workdir` 时才要 `project`。

注意：
- `console.log(...)` 打到结果里；对象在需要处会被 JSON 字符串化。
- 非零退出或抛出的异常，会把 stderr（错误 + 栈）作为结果返回。
- 输出上限约 50KB；超出时会追加一个显式的 `[output truncated]` 标记 —— 大结果分段打印，或让脚本写进文件（node:fs），再用 `read` 工具把它读回来。
- 源码改动用 `write`/`edit`/`apply_patch`。`bash` 仍覆盖包管理器 / CLI 子进程（`npm test`/`npm publish`/`vsce`）、服务器与交互式 / TTY 程序 —— execute 覆盖进程内 JS 与 `node <script>`/`node --test`/`node --check`，不覆盖任意 CLI 或长跑程序。
- 不可逆性：它以完整的文件系统权限运行，没有自动撤销 —— 脚本的副作用是永久的；有风险的批量操作之前先打检查点（git）。