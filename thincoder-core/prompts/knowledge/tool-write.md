aliases: 写文件, 新建文件
参数：
- path（必填）：文件路径（相对于 cwd 或绝对路径）
- content（必填）：要写入的完整内容
- ledger：这次调用所服务的在途台账行 —— `"#N"` 或 `"N"`。
- project：存放 `PROJECT-MANIFEST.json` 的项目根（绝对路径或相对于 cwd）。

注意：
- write 替换**整个**文件：先读它，确认你打算整份重写。要定点改动，改用 edit / insert_after。
- 内容一次写入落地，没有临时文件也没有改名，所以两阶段「先暂存再提交」的形式是 `apply_patch` 的，不是这个工具的。
  路由是：接了编辑器时走宿主编辑器自己的写，否则走就地 `writeFile`；两者背后都没有崩溃安全的替换。
- 返回 `Wrote N chars to <path>` + git diff + 语法检查提示。