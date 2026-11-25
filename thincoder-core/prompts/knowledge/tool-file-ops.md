aliases: 移动, 复制, 改名, 文件操作
**改用 file_ops，而不是 bash：**
- `mv a b` → file_ops action=move
- `cp a b` / `copy` → file_ops action=copy
- `ren a b` / `rename a b` → file_ops action=rename

参数：
- action（必填）：move | copy | rename
- source（必填）：源路径，相对于 cwd 或绝对路径
- dest（必填）：目标路径
- ledger：这次调用所服务的在途台账行 —— `"#N"` 或 `"N"`。
- project：存放 `PROJECT-MANIFEST.json` 的项目根（绝对路径或相对于 cwd）。

注意：
- 路径按 cwd 解析 —— 没有目录限制（与 bash 同一条边界；审批闸就是那道护栏）。
- `copy` 对目录是递归的，并合并进 `dest` 已有的内容：已存在的目录保留自己的条目并接纳源的，已存在的文件被替换。
  目录源落到一个已存在的文件上时被拒绝而不是替换 —— `ERR_FS_CP_DIR_TO_NON_DIR`（Node 自己的 `fs.cp` 错误码；在 win32 上量过，POSIX 上尚未量过）。
- `move` / `rename` 经 rename 系统调用落地，已存在的 `dest` 怎么办由平台决定。Windows 上（在 win32 量过）已存在的文件 `dest` 被替换，已存在的目录 `dest` 以 `EPERM` 失败 —— 空的不空都一样。
  POSIX 上保持 `rename(2)` 语义：文件落到目录上以 `EISDIR` 失败，目录落到非空目录上以 `ENOTEMPTY` / `EEXIST` 失败，目录落到空目录上替换它，目录落到已存在的文件上以 `ENOTDIR` 失败。跨设备的 `move` / `rename` 回退为复制 + 删除。
- 要创建目录，用 `write`（会建父目录）或 `bash mkdir`。
- 返回一行：`Moved` / `Copied` / `Renamed`，然后是你原样传入的两个路径，中间一个箭头；或 `Error: ...`（同一路径、路径缺失、未知动作）。