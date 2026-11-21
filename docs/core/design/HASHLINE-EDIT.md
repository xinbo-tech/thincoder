# hashline_edit 工具（HASHLINE-EDIT）· 设计

> 需求 = `docs/core/requirements/TOOLS.md`；共享底层 = `EDIT-HELPERS.md`。
> 相邻设计档：`EDIT.md` 的行号锚。对齐 = 内容身份取代易漂移行号。
> 勘察证据：已读 hash 域、连续块、not-found 与写回。相关 = 当前 read(hashes=true)。

## 1. 参数

path、old_hashes、new_content 必填。old_hashes 来自当前 read(hashes=true)，是连续行的 12 位 SHA256 前缀序列；取的是 UTF-8 解码与 CRLF→LF 归一（`normalizeEOL`）后的整行文本，不是盘上原始字节。

new_content 替换整个目标块；未包含的旧行删除，空内容删除整块。

## 2. 匹配

hashLine 在 normalizeEOL 域计算（CRLF→LF 归一后的整行文本；`hashLine` 取 SHA256 十六进制串前 12 位）。滑窗匹配整个序列，多个位置时报歧义。

找不到时错误带当前 hashes 的前 50 行（档更短时带全部），每行给 12 位哈希、行号与该行前 80 字符，并提示该档可能在上次 read 之后被改过。U+FFFD 给编码警告。

## 3. 写回

按原档 EOL 风格写回并记账：`joinWithEol(lines, raw)` 用 `detectFileEol` 按**首个换行**判风格（混合档随首行，不数次数）。BOM 无剥除代码，作为首行首字符随内容往返；编辑器注入面存在时经 `writeThroughPath` 走编辑器径。目标内容已变时失败，不按旧 hash 改其他行。

## 4. 验证

验证单行/连续块、删除、漂移后仍命中、歧义、not-found、CRLF/BOM、U+FFFD 和编辑器路径。
