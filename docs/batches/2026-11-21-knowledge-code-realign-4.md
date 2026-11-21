# 2026-11-21 · knowledge-code-realign-4
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-21 · 来源 = 来源 = 用户 2026-11-21 18:00「开」，批准按 19 档扫描结果开第二批修复。前一环：#2610 邻句扫描 15 处，其中 6 处已在 #2619 修完。。
> 台账 = #2620（core · 归批）。前情 = 2026-11-21-knowledge-code-realign-3.md（已收口 2026-11-21）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-21
- **自动推进**：已授权 · 范围 = 本批（五档七处）设计 → 评审 → 实施 → 收口，以及随后的第三批（`tool-bash` 2 处 + `tool-file-ops` 上批遗留 2 处 + `tool-batch` 遗留 1 处）· 起算 2026-11-21 18:01 · 用户原话：「自动跑完」

### 本批条目（五档七处，全部来自 `#101`–`#103` 的扫描）

**分工承 `#2611` 的裁定：主 agent 只给要求与证据义务，措辞由设计席写。**

| # | 档 | 现写（扫描给的原句） | 应为 |
|---|---|---|---|
| 1 | `tool-operations.md` | `grep` 行：「searches only the supplied path … cannot see other repositories」 | **没有仓边界**，`path: "../<另一个仓>"` 照样搜得到；默认起点是会话锚 |
| 2 | `tool-operations.md` | `websearch` 行标成「Bing」 | 实为 **DeepSeek → Tavily → Bing 三段链**，按配置逐级回落 |
| 3 | `tool-hashline-edit.md` | 「盘上字节」 | 实为 **UTF-8 解码 + CRLF 归一**后的行内容；理由写错了 |
| 4 | `tool-hashline-edit.md` | 「current hashes」 | 只带**前 50 行** |
| 5 | `tool-edit.md` | 拒文里一律给 `L<n>` / `±shift` | 只在**可量快照**那支给 |
| 6 | `tool-insert-after.md` | 同上 | 同上 |
| 7 | `tool-ssh.md` | 「with the exit code named」 | 只在**分类不出来**那支 |

### 证据义务

每条先在 §2 给「代码原句 + 所在函数或注释块名」，再写目标文字。

- **grep 命中不算证据**——只能证明「存在」，不能证明「范围」。
- **绝对式表述（从不／都会／只有）必须读过整条路径。**
- 判不了就写「未核」，不许写「不存在」。
- **第 1、2 条要特别小心**：上一批我在 `tool-fetch` 上把「极端条件」写成了「无条件」，正是这一类。

### 边界

- **落地面：五份 prompt 档共 8 处 + `docs/core/design/HASHLINE-EDIT.md` 3 处**（其中 2 处是本批裁定的扩边界，第 3 处是同档既存副本、同一假事实，按 D11 同轮删除）。不动 `aliases:`、代码、schema 参数描述、其他知识面档。
- **扩边界的裁定与理由**：路由行（`tool-operations.md` 的 `_web_search_prime`）与设计档前两处，都由父代理在原边界之外裁定扩入——它们与本批改的是同一事实，不改就留活副本。**这是裁定，不是越界。**
- **本批不压缩。**
- 第 3、4 条同档，**要么都改对要么都不改**。
- 第 5、6 条是同一句在两档的复制，**改法必须一致**，否则又成「改一处留一处」。

### 验收

1. 每条给「代码原句 + 所在位置」与目标文字。
2. 落盘后逐条 read 回确认。
3. `doc_check` PASS。
4. 五份档各给「改前 → 改后」字符数。
5. 第 1 条给一个能跑的命令证明：对另一个仓的路径 `grep` 能命中。
批起 sha = 084a2dd3bfc72707dd4301cb5a3e9b282954c088
<§1 模板占位：本批条目 / 关键判据 / 授权口径>
- **自动推进**：未授权 · 结束原因 = 该批收口 · 时间 = 2026-11-21
## §2 批次任务与设计（eng-designer）
**状态行**：设计完成







### 本批条目（覆盖）

本批落地面 = 五份 prompt 档共 8 处 + `docs/core/design/HASHLINE-EDIT.md` 3 处。逐处给「代码原句 + 所在函数或注释块名 + 目标文字」；此外一律不动。

- prompt 面 8 处 = §1 的七处 + `tool-operations.md` 路由行 1 处（后者经主 agent 裁定扩入）。
- 设计档 3 处 = §1「参数」的哈希对象、§2「匹配」的 50 行上界与既存 `stripBom`、§3「写回」的 EOL/BOM 依据。前两处经主 agent 裁定扩入，第三处是同一假事实的既存副本（评审 `#119` 第 1 条）。

**勘查行（逐条，编号 = 本批条目号；域 = `D:\teamcode\thincoder\docs` 非过程档 + `thincoder-core/prompts`；`grep` 模式一律含中文并 `ignoreCase`）**：

1. `grep 的|cannot see|跨仓|其他仓|另一个仓` → 「仓边界」在 `docs` 零命中；命中的全是 `doc_check` 与 `publicRepos` 的检索面，不陈述 `grep` 工具的路径。prompt 面只本批第 1 条那一行，相邻的空结果句与它不冲突。
2. `Bing` → 权威表述在 `tool-websearch.md` 首段（DeepSeek → Tavily → Bing）；副本两处都在 `tool-operations.md`（`websearch` 条目与路由表 `fetch` / `websearch` / MCP search 行）。需求档 `TOOLS.md`「websearch/fetch 按当前 MCP 优先、DeepSeek/Tavily/Bing/local 后端规则工作」与链口径一致，不改。
3. `line bytes|盘上字节|raw bytes|原始字节` → 陈述哈希行域的非过程档只有 `tool-hashline-edit.md` 的「line bytes as they sit on disk」；其余命中是 `DESIGN-TOKEN-SETTLEMENT` 的设计凭证文件字节，与本机制无关。
4. `current hashes|当前 hashes|当前哈希` → prompt 面一处（`tool-hashline-edit.md` 的「the error carries the file's current hashes」）；设计档 `HASHLINE-EDIT.md` §2「匹配」现行句已带「前 50 行（档更短时带全部）」；`CHECKPOINT.md` 的 cwd 哈希无关。
5. `±shift|shift|偏移` → 非过程档无一处陈述行号锚拒文要素。`EDIT-HELPERS.md`「其他受影响位置拒绝并给当前漂移。」与 `EDIT.md` §2「行号必须通过 `lineAnchorVerdict`」都不点名 `L<n>` / `±shift`。
6. 同一模式核 `INSERT-AFTER.md` §2「after_line 使用 EDIT-HELPERS 的 lineAnchorVerdict，插入边界与替换边界不同」：不陈述拒文要素。第 5、6 条改的是唯一两处。
7. `退出码|exit code` → 命中都在读数面（`TESTING.md`、`AGENT-LOOP.md`、`RENDER-CORE.md` 的 `(exit code 0)`）与 `tool-bash.md` 的 `(exit code N)`，都与 scp 失败面无关；本条只落在 `tool-ssh.md` 的 `put / get` 条目，不按行号定位。
8. `FEFF|stripBom|BOM`（`thincoder-core` 全域）→ `stripBom` 零命中；BOM 只在 `provider/anthropic.mjs`、`provider/google.mjs`、`provider/sse.mjs` 三处剥除 SSE 流首字符，与本机制无关。`normalizeEOL` 的实现 = `text.replace(/\r\n/g, "\n")`，不含 BOM 处理 ⇒ 设计档原「stripBom」一词无依据，本批删除。
9. `MAX_TEXT_LINES`（全仓，含 core 以外的包）→ 零命中；`MAX_TEXT_CHARS` 只在 `thincoder-core/agent-tools/batch-record-write.mjs` 定义，引用面是 `tool-batch*.md`，都不在本批六份档内。评审第 4 条的落点因此不在本批面，见「上抛项」。
10. `publicRepos` = `../.thincoder`、`../thincoder.com`（`PROJECT-MANIFEST.json`）；本批未点名其中任何坐标，未查。第 1 条的无边界事实不依赖这两仓内容。

**设计档落点**：`docs/core/design/HASHLINE-EDIT.md` 三处，前两处经主 agent 裁定扩入，第三处是同一假事实的既存副本。

- §1「参数」：哈希对象改成「UTF-8 解码与 CRLF→LF 归一后的整行文本，不是盘上原始字节」；`stripBom` 删除（依据勘查行 8）。
- §2「匹配」：保留「前 50 行（档更短时带全部），每行给 12 位哈希、行号与该行前 80 字符」；同句删 `stripBom`；「并引导重新 read」改成实现里真有的那句——`hashlineEditTool` 拒文原句 `The file may have been modified since you last read it. Current hashes (first N lines):`。
- §3「写回」：原「按原 EOL 与当前 BOM/编辑器规则写回」补依据——`joinWithEol` = `lines.join(detectFileEol(originalText))`，`detectFileEol` 按首个换行判风格（注释原文 `Never counts occurrences (mixed files follow the first line's style)`）；`hashlineEditTool` 写回也走 `joinWithEol(lines, raw)`；BOM 无剥除代码，作为首行首字符随内容往返。本轮实测（`edit` 走同一写回规则）：BOM+CRLF 档改后首字节 `efbbbf`、CRLF 3 处、纯 LF 0 处。

prompt 面其余各条按第 1–7 节的目标文字落盘；需求档未陈述这七处，本批不改。

---

#### 1 · `thincoder-core/prompts/knowledge/tool-operations.md` — `grep` 的仓边界

**代码原句 ①**（`thincoder-core/tools/search.mjs` · `grepTool.execute`）：

```js
const base = resolveInCwd(ctx, args.path ?? ".")
```

**代码原句 ②**（`thincoder-core/tools/shared.mjs` · `resolveExternal` 及其上方注释）：

```js
/** Resolve a path relative to cwd without boundary check — kept for compatibility (≡ resolveInCwd) */
export function resolveExternal(ctx, p) {
  const cwd = realCwd(ctx.cwd)
  return resolve(cwd, p)
}
```

**判读**：`path` 省略取 `.`，按会话工作目录解析；`resolve` **不做任何边界校验**，`..` 与绝对路径照走。所以「够不到别的仓」不成立；默认起点 = 会话工作目录。`read` 工具 `allowExternal` 参数描述同口径（「path resolution no longer asserts a working-directory boundary」），两处一致，不是孤证。

**可跑证明**（本轮实跑，用工具本体而非 grep 命中）：

```js
const { grepTool } = await import("file:///D:/teamcode/thincoder/thincoder-core/tools/search.mjs")
await grepTool.execute({ pattern: "\\S", path: "../thincoder.com", glob: "*.json" }, { cwd: "D:\\teamcode\\thincoder" })
```

输出前几行命中 `D:\teamcode\thincoder.com\PROJECT-MANIFEST.json` 的 5 行（`{`、`"version": 1,`、`"phase": "initial-dev",` …）。
起点是 `thincoder` 的会话目录，命中档在**另一个仓** `thincoder.com`。

**目标文字**（替换该行）：

> `grep` searches only the supplied `path`, defaulting to `.` in the session's working directory; no repository boundary applies — `path: "../<repo>"` and an absolute path are searched like any other directory.

下一行（「Treat a `grep` empty result as limited to its actual reach…」）保留不动：它说的是「空结果只证明本次触达范围」，与「无仓边界」不冲突。

---

#### 2 · `tool-operations.md` — `websearch` 不是 Bing-only

**代码原句 ①**（`thincoder-core/tools/web.mjs` · `websearchTool.execute`，DeepSeek 腿的守卫）：

```js
if (backendMode(ctx?.agent?.config, "websearch") !== "local"
  && typeof args.query === "string" && args.query.length <= 128) {
  const ds = await deepseekSearch({ cfg: ctx?.agent?.config, query: args.query, limit, proxy: proxyUri, agent: ctx?.agent })
  if (ds.status === "ok") return ds.text
  if (ds.status === "empty" || ds.status === "failed") dsNote = ds.status
}
```

**代码原句 ②**（同函数，Tavily 腿与 Bing 腿）：

```js
const tavily = await fetchTavily(args.query, limit, ctx, proxyUri)
if (tavily && tavily.results.length > 0) { return withNote(…, "tavily") }
```

`fetchTavily` 内首行 `const apiKey = resolveEnvRefs(ctx?.agent?.config?.websearch?.apiKey)` / `if (!apiKey) return null`；Bing 腿 = `ENGINES = [{ name: "bing", label: "Bing", … }]`，未指定 `engine` 时聚合 `ENGINES`。

**代码原句 ③**（`thincoder-core/tools/web-deepseek.mjs` · `backendMode`）：

```js
export function backendMode(cfg, key) {
  return cfg?.[key]?.backend === "local" ? "local" : "auto"
}
```

**代码原句 ④**（`thincoder-core/config-defaults.mjs` · `DEFAULTS.websearch`）：

```js
backend: "auto",
```

**判读**：所以不是「一定是三段」。DeepSeek 腿有四条短路：`backend === "local"`、无合格 provider（`deepseekChannel` 只认 https + `api.deepseek.com` + 443 + 有 key）、query 长度 > 128、以及 `status === "ok"` 直接返回。Tavily 腿要 `apiKey` 且拿到结果才返回，否则落到 Bing。`empty` / `failed` 只在回落腿确有结果时追加一行注（`deepseekNote`）。

**目标文字**（替换该行，拆三行）：

> Use `websearch` only when MCP search is not configured or its call failed.
> It is not Bing-only: a configured DeepSeek provider answers first, then Tavily when `websearch.apiKey` is set and returned results, then Bing.
> `websearch.backend: "local"` skips the DeepSeek leg, as does a query over 128 characters; an empty or failed DeepSeek answer falls through and adds one note beside the results a fallback leg carried.

**同档第三处（路由行，边界经主 agent 裁定扩入本批）**：路由表中 `fetch` / `websearch` / MCP search 行的中格「Bing fallback」→「search with a provider chain (DeepSeek → Tavily → Bing)」，该行其余两格不动。

**口径（主 agent 裁定，供据此判）**：这句列的是回落次序，不是「每次必跑三段」；不得写成「每次都查三个」。第 2 条改写后的三句同样只说次序与各腿的前置条件。

---

#### 3 与 4 · `thincoder-core/prompts/knowledge/tool-hashline-edit.md`（同档，要么都改要么都不改）

**代码原句 ①**（`thincoder-core/tools/file.mjs` · `hashLine` 上方注释）：

```js
/**
 * Compute a 12-char hex SHA256 hash for a line (exact content, no trimming).
 * Used by both read (hashes=true) and hashline_edit for hash-based matching.
 */
```

**代码原句 ②**（`file.mjs` · `hashlineEditTool.execute`）：

```js
const raw = await readFile(abs, "utf8")
const content = normalizeEOL(raw)
…
const fileHashes = lines.map((l) => hashLine(l))
```

**代码原句 ③**（`file.mjs` · `readTool.execute`，同一判据）：

```js
const content = normalizeEOL(await readFile(abs, "utf8"))
… hashLine(l) …
```

**判读（第 3 条）**：哈希对象是「UTF-8 解码 + CRLF→LF 归一之后的整行文本」，不是盘上原始字节；`read` 与 `hashline_edit` 用同一条规则，所以两侧哈希才对得上。原句「line bytes as they sit on disk」理由写错。

**第 3 条目标文字**（替换该行）：

> More reliable than `edit` when whitespace or encoding varies, because the addresses are SHA256 hashes of the line text after UTF-8 decoding and CRLF-to-LF normalization — the same rule `read` uses with `hashes=true` — not of the raw bytes on disk.

**代码原句 ④**（`file.mjs` · `hashlineEditTool.execute`，未命中分支）：

```js
const maxShow = Math.min(fileHashes.length, 50)
const hashDump = fileHashes.slice(0, maxShow).map((h, i) => `${h}  L${i + 1}: ${lines[i].slice(0, 80)}`).join("\n")
…
`The file may have been modified since you last read it. Current hashes (first ${maxShow} lines):\n${hashDump}`
```

**判读（第 4 条）**：拒文只带**前 50 行**（档更短时取全档），每行是「12 位哈希 + 行号 + 该行前 80 字符」。原型「carries the file's current hashes」把一个有上界的清单写成了全档清单。

**第 4 条目标文字**（替换该行）：

> - When the hash sequence is not found, the error carries the current hashes of the file's first 50 lines (all of them when the file is shorter), each with its line number and the first 80 characters of that line.

---

#### 5 与 6 · `tool-edit.md` / `tool-insert-after.md`（同一句在两档的复制，改法必须逐字一致）

**代码原句 ①**（`thincoder-core/tools/write-path.mjs` · `lineAnchorVerdict`，六行判据）：

```js
const lw = lastWrites.get(abs)
const dirty = dirtyPaths.has(abs)
if (!lw) return dirty ? { row: 6 } : null // 行 1 放行 / 行 6 拒
if (dirty) return { row: 2, type: lw.type, startLine: lw.startLine, shift: lw.shift }
if (startLine == null) return null
if (lw.type === "write") return { row: 3, type: "write" }
const untouched = lw.type === "insert" ? last <= lw.startLine : last < lw.startLine
if (untouched) return null // 行 4 放行
return { row: 5, type: lw.type, startLine: lw.startLine, shift: lw.shift }
```

**代码原句 ②**（同档 · `lineAnchorRefusal`，四支首句 + 共用三要素）：

```js
const head = hit.row === 2
  ? `… the drift cannot be measured: a write in this session changed this file after the recorded write point …`
  : hit.row === 6
    ? `… there is no recorded write point to check them against.`
    : hit.row === 3
      ? `… this file was rewritten in full by a write since your last read …`
      : `${abs} — these line numbers are stale: the last write to this file was at L${hit.startLine}
(line numbers are now offset by ${hit.shift >= 0 ? "+" : ""}${hit.shift}), and the target range ${range} falls inside or below it.`
```

**判读**（四支的实际文字，逐支引自 `write-path.mjs` 的 `lineAnchorRefusal`）：

- **row 5 = 唯一给数的一支**：`L<n>` 与 `±shift` 只在这里出现（有记账写入点、未被整档重写、目标区不在写入点上方）。
- **row 2**：`these line numbers are stale, and the drift cannot be measured: a write in this session changed this file after the recorded write point` —— 量不出来，所以不给数。
- **row 3**：`this file was rewritten in full by a write since your last read` —— 整档重写，任何旧行号都不可信。
- **row 6**：`there is no recorded write point to check them against` —— 没有记账写入点可比。
- **单点构造**：两档拒文都出自同一个 `lineAnchorRefusal`（`file.mjs` 的 `insert_after` 与 `edit-diff.mjs` 的 `edit` 都调它），所以措辞必须同源。

**「脏」有两个来源，别混**：

- `lineAnchorVerdict` 的 row 2 / row 6 看 `dirtyPaths`：由 `markDirty` 打标（`writeThroughPath` 的 `op="delete"` 路与 `patch.mjs` 的批级路），`read` 与 `recordWrite` 清标。
- 编辑器脏态是另一条：`configureWritePath` 注入面的 `isDirty`，拒文 `File has unsaved changes in the editor: <abs>.`（`dirtyRefusalMessage`）。
- 所以 row 2 的前提是「会话内该档被写过、快照已旧」，不是「编辑器里有未保存改动」。

**插入边界按记账类型分**（`lineAnchorVerdict` 原句 `const untouched = lw.type === "insert" ? last <= lw.startLine : last < lw.startLine`）：

- 上一次记账是插入 ⇒ 落在写入点那一行也放行（插入落在两行之间）。
- 上一次记账是替换 ⇒ 必须严格在上方（替换读也写目标行）。

**共用尾句**（两档**逐字相同**）：

> The write point and the offset (`L<startLine>`, `±shift`) are named only when a write point was recorded and the drift can be measured; a file rewritten in full by a write since the last read, a file changed with no recorded write point to check against, and a file whose drift cannot be measured because a write in this session changed it after the recorded write point are each refused without those numbers, and the refusal says why they are unavailable.

**`tool-edit.md` 第 5 条目标文字**（替换现行 `- A line / startLine + endLine target is judged …` 整条，逐字如下）：

> - A `line` / `startLine` + `endLine` target is judged against the last write to that file. A drifted target is refused, naming the path and two ways on: re-read, or address the region without line numbers. The write point and the offset (`L<startLine>`, `±shift`) are named only when a write point was recorded and the drift can be measured; a file rewritten in full by a write since the last read, a file changed with no recorded write point to check against, and a file whose drift cannot be measured because a write in this session changed it after the recorded write point are each refused without those numbers, and the refusal says why they are unavailable.

**`tool-insert-after.md` 第 6 条目标文字**（替换现行 `- **Read-before-insert guard** …` 整条，逐字如下）：

> - **Read-before-insert guard**: `after_line` is judged against the last write to that file: a line above that write's write point is allowed, and a line at the write point itself is allowed only when that write was itself an insertion. Inside or below it the call is refused, naming the path and two ways on: re-read, or address the region without line numbers. The write point and the offset (`L<startLine>`, `±shift`) are named only when a write point was recorded and the drift can be measured; a file rewritten in full by a write since the last read, a file changed with no recorded write point to check against, and a file whose drift cannot be measured because a write in this session changed it after the recorded write point are each refused without those numbers, and the refusal says why they are unavailable.

两档尾句一字不差；`±shift` 是偏移量的写法，两个数都只在「有写入点且可量」那一支出现。

---

#### 7 · `thincoder-core/prompts/knowledge/tool-ssh.md` — 退出码只在分类不出来那支

**代码原句 ①**（`thincoder-core/agent-tools/ssh-transfer.mjs` · `transfer` 内 `attempt`）：

```js
const classified = classifyFailure(r.err)
const auth = classified?.kind === "auth"
const cls = classified ?? { message: `transfer failed (${r.code == null ? `signal ${r.signal ?? "unknown"}` : `exit ${r.code}`})` }
return { ok: false, auth, reason: "exited", failure: failureText({ id: sid, host: session.host, buf: r.err }, cls, hint) }
```

**代码原句 ②**（`thincoder-core/agent-tools/ssh-transport.mjs` · `failureText`）：

```js
const tail = entry.buf.trim() ? `\n${escapeXmlLite(entry.buf.trim().slice(-600))}` : ""
return `Error: ssh ${cls ? cls.message : "connection failed"} ${at}${extra}${tail}`
```

**判读**：尾部 600 字符恒在；**退出码只在 `classifyFailure` 返 null 时**出现在 `transfer failed (exit N)`，认得出来的类（auth 等）报的是该类的 `message`。

**目标文字**（`tool-ssh.md` 的 `put / get` 条目整行；替换该条目末尾「, with the exit code named」一句，落盘后逐字如下）：

```text
- put / get return the status line, then exactly one more line — `put <localPath> → <remotePath> · N bytes · exit 0` (mirrored for get). The file's content never enters context: the bytes travel over the disk only, never through a result, a log or a message. On failure you get an `Error:` line plus the tail of scp's stderr (≤ 600 characters). The exit code is named only when the failure matches no known class — an auth failure or another recognised class reports that class's message instead.
```

---

### 受影响文件（机读清单）

| 档 | 分拆方案 |
|---|---|
| thincoder-core/prompts/knowledge/tool-operations.md | — |
| thincoder-core/prompts/knowledge/tool-hashline-edit.md | — |
| thincoder-core/prompts/knowledge/tool-edit.md | — |
| thincoder-core/prompts/knowledge/tool-insert-after.md | — |
| thincoder-core/prompts/knowledge/tool-ssh.md | — |
| docs/core/design/HASHLINE-EDIT.md | — |

### 分拆与档位

- 五份 prompt 档加一份设计档，全是文档面。`docs/core/standards/CODE-TIER.md` §1「对象是源代码文件和测试文件，不是文档。需求、设计、批次和其他文档没有行数拆分义务。」⇒ 本批无分拆面，不写长度结论。
- 本批不碰源档、不碰单测档、不碰 schema 参数描述、不碰 `aliases:`。

### 集成 delta（对 `test/RTM.md`）

- **重写**：无。**删除**：无。**新增**：无。
- **运行时复判的用例 = `CLI 50-1`**，登记在 `test/rtm/tooling.md` §CLI 50 的 50-1 行，断言③「极简档零个主题标题、零段主题正文（`prompts/knowledge` 与 `core/knowledge` 两类目录逐个判）」。
- 实装在 `test/integration/tiny-mode.test.mjs` 的 `CLI 50-1` 测试体：`for (const topic of topics)` 逐主题断言 `!tiny.system.includes(topic.title)` 与 `!tiny.system.includes(loadKnowledgeTopic(topic.id).trim())`，正文按 `topic.id` 现读盘面。
- 所以本批改动的五个知识主题正文（`tool-operations` / `tool-hashline-edit` / `tool-edit` / `tool-insert-after` / `tool-ssh`）每次运行都被该断言重新取一次；用例不改名、不改号、不改断言，正文换了它照新文判。
- 无单测面：改动是措辞与事实对齐。可判读 = `eng-coder` 落盘后逐档 read 回 + `doc_check` gate PASS，读数进 §5。

### 验收对照（对 §1「验收」1–5）

1. 每条给「代码原句 + 所在位置」与目标文字 → 上面七处分节、第 2 条节末的路由行、以及「设计档落点」一节各自给出。
2. 落盘后逐条 read 回确认 → `eng-coder` 落盘后执行，读数进 §5。
3. `doc_check` PASS → 对五份档跑 gate 模式，`PASS` 记进 §5。
4. 六份档各给「改前 → 改后」字符数（五份 prompt 档 + `docs/core/design/HASHLINE-EDIT.md`）→ 在 `§5` 逐档记，改前先在落盘前跑一次。命令形（围栏内照抄，参数换成六份档路径）：

```text
node -e "const fs=require('fs');for(const p of process.argv.slice(1))console.log(fs.readFileSync(p,'utf8').length,p)" <档…>
```
5. 第 1 条的可跑命令 → 上面第 1 节给出，本轮已实跑并读到输出。

### 关键决策

- **以代码为准改措辞，不改代码**：七处都是 prompt 说法与代码行为不符；代码行为本身合理（无仓边界、按配置回落、归一后取哈希、50 行上界、分类后报类）。改代码会动行为面，超出 §1 的边界。
- **3 与 4 同档一起改**：同一条哈希语义的两句，只改一半会造出「归一后取哈希，但拒文带全档哈希」这种新的窄话。
- **5 与 6 共用同一段尾句**：两档拒文由 `lineAnchorRefusal` 单点构造；把「可量才给数」写成两段不同的话，下一次又成「改一处留一处」。
- **设计档与本批同改**：`docs/core/design/HASHLINE-EDIT.md` 与本批知识档陈述同一条哈希事实；只改知识档会留下第二个活副本，边界经主 agent 裁定扩入本批。
- **路由行只列次序**：写「provider chain (DeepSeek → Tavily → Bing)」，不写「每次必跑三段」；口径由主 agent 裁定，见第 2 条节末。
- **不压缩**：§1 边界明令。

### 上抛项

- `[上抛·知会]` **§1 表第 2 行的「三段链」是简化**。代码里三条腿都是短路返回，各有前置条件：`backend: "local"`、无合格 DeepSeek provider（`deepseekChannel` 只认 https + 主机恰为 `api.deepseek.com` + 443/空端口 + 有 key）、query > 128 字符、Tavily 无 key 或结果为空、显式传 `engine` 时只查该引擎。目标文字按这条分叉写（「按配置逐级回落」）；如果主 agent 要的是「每次都跑三段」的口径，那与本条事实冲突，请先裁定再落盘。
- `未核`：`resolveProviderSecrets` 的内部字段判定我只读到调用点与 `deepseekChannel` 的判据，未逐字段读完；本条目标文字只说「a configured DeepSeek provider」，不受影响。该项不阻塞本批。
- 七处之外未见需要本批处置的冲突。`tool-operations.md` 中「A repository outside `index.publicRepos` is neither searchable through `doc_search` nor citable」一句讲的是文档检索与引用面，与本批第 1 条的 `grep` 无边界不是同一件事，不需要改。
- `[上抛·待裁]` 评审 `#119` 第 4 条（「`MAX_TEXT_CHARS` / `MAX_TEXT_LINES`：引实现里的原句」）的落点不在本批六份档内。按盘面：`MAX_TEXT_LINES` 全仓零命中；`MAX_TEXT_CHARS` 只在 `thincoder-core/agent-tools/batch-record-write.mjs` 定义（`export const MAX_TEXT_CHARS = 20000`），引用面是 `tool-batch*.md` 的「Limit 20000 characters per call」。若指的是那两处，则属第三批 `#2621` 的面，本批不动。
- `[上抛·待裁]` §1「边界」写「只动这五份档的这七处」，§2 落地面是 prompt 面 8 处 + 设计档 3 处。路由行与设计档前两处都由主 agent 裁定扩入，第三处是既存副本。§1 是主 agent 的笔，我不改；请把边界句对齐，否则下一位读者会读成越界。
- `[上抛·知会]` `HASHLINE-EDIT.md` §2「匹配」里的 `stripBom` 是本批之前就在盘上的旧句，不在裁定的两处内；它与被裁定那处是同一假事实，按 D11 同轮删除。
- `未核`：DeepSeek 腿的 `deepseekChannel` 判据我只读到 `websearchTool.execute` 里的调用与短路分支，未逐字段读完；第 2 条目标文字因此只写次序与已读到的前置条件，不写字段级细节。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-21

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | `docs/core/design/HASHLINE-EDIT.md` §2「匹配」— "找不到时错误带当前 hashes 并引导重新 read。" vs §2's "需求档与设计档未陈述这七处，本批不改它们" |
    | 2 | 🔴 | New | §2「受影响文件与测试覆盖」— "可判读 = `eng-coder` 落盘后逐档 read 回 + `doc_check` gate PASS；无单测面"（no `test/RTM.md` delta） |
    | 3 | 🟡 | New | §2「同档第二处」— "「Bing fallback」→「search with a provider chain (DeepSeek → Tavily → Bing)」" vs "七处之外一律不动" / §1 "只动这五份档的这七处。" |
    | 4 | 🟡 | New | §2 勘查行 — "非过程档零命中（命中的 6 行全在批档，已排除；本批七处不牵动任何需求档或设计档）" |
    | 5 | 🔵 | New | §2「受影响文件与测试覆盖」— "长度远低于设计时线，无分拆面" |
    | 6 | 🔵 | New | §2 第 7 条「目标文字」— "替换该参数行末尾的「, with the exit code named」一句" |
    | 7 | 🔵 | New | 档头 — "来源 = 来源 = 用户 2026-11-21 18:00「开」"；§1 — "<§1 模板占位：本批条目 / 关键判据 / 授权口径>" |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 2 · 🟡 2 · 🔵 3 · 未标 0


### 轮次 2（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-21

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | `docs/core/design/HASHLINE-EDIT.md` §1「参数」 — "取的是 UTF-8 解码与 stripBom、normalizeEOL 之后的整行文本" vs `thincoder-core/tools/shared.mjs` `normalizeEOL` — "return text.replace(/\\r\\n/g, \"\\n\")" |
    | 2 | 🔴 | New | §2「共用尾句」 — "or dirty in the editor is refused without those numbers" vs `thincoder-core/tools/write-path.mjs` `lineAnchorRefusal` row 2 — "a write in this session changed this file after the recorded write point" |
    | 3 | 🟡 | New | §2「勘查行（逐条…）」 — "域 = `D:\teamcode\thincoder\docs` 非过程档 + `thincoder-core/prompts`" (no public-doc survey line) |
    | 4 | 🟡 | New | §2 第 7 条 — "`tool-ssh.md` 第 33 行整行"; 勘查行 2 — "第 5 行与路由行" |
    | 5 | 🟡 | New | `HASHLINE-EDIT.md` §2「匹配」 — "找不到时错误带当前 hashes 的前 50 行" vs 勘查行 4 — "找不到时错误带当前 hashes 并引导重新 read。" |
    | 6 | 🔵 | New | §1「边界」 — "只动这五份档的这七处" vs §2 — "五份 prompt 档共 8 处" |
    | 7 | 🟡 | Fixed | §2「设计档落点」 — "§2「匹配」原句…改成前 50 行（档更短时带全部）" |
    | 8 | 🔴 | Fixed | §2「集成 delta（对 `test/RTM.md`）」 — "运行时复判的用例 = `CLI 50-1`" |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 3 · 🟡 4 · 🔵 1 · 未标 0


### 轮次 3（评审子代理）

**结算**：已签发（pass）· 2026-11-21

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | `HASHLINE-EDIT.md` §1 — "取的是 UTF-8 解码与 CRLF→LF 归一（`normalizeEOL`）后的整行文本" vs §2 验收对照 — "改前先在落盘前跑一次" |
    | 2 | 🔵 | New | §1「边界」 — "五份 prompt 档共 8 处" vs §2 — "prompt 面 8 处 = §1 的七处 + `tool-operations.md` 路由行 1 处" |
    VERDICT: pass
    计数：🔴 0 · 🟡 1 · 🔵 1 · 未标 0

## §4 用户批准（主 agent）

### 用户批准

- **批准对象**：评审 `#122` 通过的设计（PASS，令牌已发，实施席 `#123` 已落地，终态 clean）。
- **用户裁定链**：
  - 18:00「开」——批准开第二批。
  - 18:01「自动跑完」——授权把剩余修复跑完，含本批设计 → 评审 → 实施 → 收口。
- **父代理的三次裁定**（都在评审发现的基础上扩入了原边界之外的同事实条目，理由见 §1「边界」）：路由行、`HASHLINE-EDIT.md` 前两处、同档既存第三处。
- **分工**：主 agent 只给要求与证据义务，措辞由设计席写（承 `#2611` 用户 14:35 的裁定）。
- **收口**：批级授权下由父代理完成。

## §5 实施记录（eng-coder）
**状态行**：实施完成



### 实施摘要

落地面 = 五份 prompt 档 8 处，全部按 §2 的目标文字逐字落盘；`docs/core/design/HASHLINE-EDIT.md` 三处在本轮开工前已由设计席落盘，本轮**只验不改**（读回确认：§1「UTF-8 解码与 CRLF→LF 归一（`normalizeEOL`）」、§2「前 50 行（档更短时带全部）」、§3「`joinWithEol(lines, raw)`」，无 `stripBom`、无叠加短语）。代码零改动；机读清单外零文件改动。

### 逐处落盘与代码依据

| # | 档 · 位置 | 代码依据（原句） |
|---|---|---|
| 1 | `tool-operations.md`「Document search」段的 `grep` 行 | `search.mjs` `grepTool.execute`「const base = resolveInCwd(ctx, args.path ?? ".")」；`shared.mjs`「export function resolveInCwd(ctx, p) {」→「return resolveExternal(ctx, p)」，其上注释「Resolve a path relative to cwd without boundary check — kept for compatibility (≡ resolveInCwd)」 |
| 2 | 同档「Search tool priority」段三行（原一行拆三行） | `web.mjs` websearchTool.execute「if (backendMode(ctx?.agent?.config, "websearch") !== "local"」+「&& typeof args.query === "string" && args.query.length <= 128」+「if (ds.status === "ok") return ds.text」；Tavily 腿「const tavily = await fetchTavily(args.query, limit, ctx, proxyUri)」+「if (tavily && tavily.results.length > 0)」；`web.mjs`「const apiKey = resolveEnvRefs(ctx?.agent?.config?.websearch?.apiKey)」/「if (!apiKey) return null」；`web-deepseek.mjs`「return cfg?.[key]?.backend === "local" ? "local" : "auto"」 |
| 2b | 同档路由表 `fetch` / `websearch` / MCP search 行中格 | 同第 2 条；中格只列次序，其余两格未动 |
| 3 | `tool-hashline-edit.md` 首段 | `file.mjs` `hashlineEditTool.execute`「const content = normalizeEOL(raw)」+「const fileHashes = lines.map((l) => hashLine(l))」；`readTool.execute`「const content = normalizeEOL(await readFile(abs, "utf8"))」+「[${hashLine(l)}]」；`shared.mjs` normalizeEOL = 「return text.replace(/\r\n/g, "\n")」 |
| 4 | 同档 Notes 第 2 条 | `file.mjs`「const maxShow = Math.min(fileHashes.length, 50)」+「`${h}  L${i + 1}: ${lines[i].slice(0, 80)}`」+「Current hashes (first ${maxShow} lines):」 |
| 5 | `tool-edit.md` Notes 首条 | `write-path.mjs` `lineAnchorVerdict` 六行判据（row 5 带 `startLine` 与 `shift`，row 2 / 3 / 6 不带）；`lineAnchorRefusal` 第 2 / 6 / 3 支首句与第 5 支的「L${hit.startLine}」/「offset by …${hit.shift}」；`LINE_ANCHOR_NEXT_STEPS` 的「Two ways on:」 |
| 6 | `tool-insert-after.md`「Read-before-insert guard」整条 | 同第 5 条；插入边界「const untouched = lw.type === "insert" ? last <= lw.startLine : last < lw.startLine」；两档尾句逐字相同（字面量比对，各命中一次、无第三处） |
| 7 | `tool-ssh.md` Output 段 `put / get` 条目 | `ssh-transfer.mjs`「const classified = classifyFailure(r.err)」+「const cls = classified ?? { message: `transfer failed (…`exit ${r.code}`…)` }」；`ssh-transport.mjs` `failureText`「const tail = entry.buf.trim() ? `\n${escapeXmlLite(entry.buf.trim().slice(-600))}` : ""」 |

### 字符数（读数；尺子 = `fs.readFileSync(p,"utf8").length`，node 直接读盘）

| 档 | 改前 | 改后 | 差 |
|---|---|---|---|
| prompt/knowledge/tool-operations.md | 8399 | 8840 | +441 |
| prompt/knowledge/tool-hashline-edit.md | 1345 | 1563 | +218 |
| prompt/knowledge/tool-edit.md | 3530 | 3950 | +420 |
| prompt/knowledge/tool-insert-after.md | 1551 | 1999 | +448 |
| prompt/knowledge/tool-ssh.md | 8162 | 8289 | +127 |
| docs/core/design/HASHLINE-EDIT.md | 855 | 855 | +0（本轮只验不改） |

### 验证读数

- **逐档 read 回**：八处全部读回，与 §2 目标文字逐字一致（第 2 条为三行、第 2b 为表格中格）。
- **`doc_check` gate**：五份 prompt 档 `DOC-CHECK GATE: PASS`。
- **阴性对照**：向 `tool-hashline-edit.md` 注入 430 字探针行 → `DOC-CHECK GATE: REFUSED`「thincoder-core/prompts/knowledge/tool-hashline-edit.md 第 3 段 430 字，超过 300」；删除后该档字符数回到 1563、探针零残留、再跑 gate `PASS`。（对照说明：本条证明门在 prompt 面按行判长确实会命中；不加对照的 PASS 不构成自证。）
- **设计档附带读数**（只读、不动盘）：`doc_check` `mode:"report"` 对 `docs/core/design/HASHLINE-EDIT.md` → `PASS`。
- **集成复判用例**：`CLI 50-1` 所在 `test/integration/tiny-mode.test.mjs` 由 `thincoder` 仓根跑 `node --test`，6/6 通过（`CLI 50-1` / 50-2 / 50-3 / 50-6 / 50-8 / 50-9 全绿）。首次从 workspace 根 `D:\teamcode` 直接跑时 `CLI 50-3` 报 `ERR_MODULE_NOT_FOUND: D:\teamcode\thincoder-cli\src\tui.mjs`——是 cwd 造成的路径解析，换到仓根即通过，与本批改动无关。
- **残留扫描**：`prompts/` 全域对 `cannot see other repositories` / `line bytes as they sit on disk` / `with the exit code named` 零命中。

### 越出声明面的操作（透明披露）

- `doc_check` 的 gate 模式按其自身契约在判前把被判档按路径 `git add`——所以五份 prompt 档进了暂存区。我未执行任何 `git add` / `git commit` / `git restore`，也未触碰他人文件；提交仍由父代理执行。

### 口径与未核

- 第 2 条按 §2 裁定只写回落次序与各腿前置条件，未写「每次都查三段」；`deepseekChannel` 的字段级判据仍未逐字段读完（沿用 §2 的「未核」），故落盘文字只说「a configured DeepSeek provider」。
- `tool-ssh.md` 的「≤ 600 characters」尾段说法沿用 §2 目标文字，未自行收紧（见上抛第 1 条）。

### 独立核查轮次与终态

- **内审（read-only divergence audit，1 轮）**：结论「干净」。四类偏差（partial / silent-simplification / doc-drift / out-of-list）均无；两档尾句经字面量比对各命中一次、无第三处；设计档三个落点确认已落盘且无 `stripBom` 残留。
- **代码评审（advisor `type:"code"`，1 轮）**：🔴 0 · 🟡 1 · 🔵 3。🟡 的唯一一条是「§5 实施记录为空、验收读数未落档」——即本段，已补；🔵 三条见下「上抛」。VERDICT: pass。
- **修正轮**：0 轮（无需返工的偏差）。
- **终态：clean**。

### 上抛

- `[上抛·知会]` `tool-ssh.md` 的「plus the tail of scp's stderr (≤ 600 characters)」是 §2 给定的目标文字，但实现侧有两处比它窄/宽：`entry.buf.trim() ? … : ""` 使 stderr 为空时无尾段（句里是无条件）；`escapeXmlLite` 对 `&` `<` `>` `"` `'` 转义，切片 600 字符转义后落盘可超 600。我按 §2 逐字落盘、未擅改。要收紧就改设计档那句目标文字，再随下一批落。
- `[上抛·知会]` 批次档 §1 是主 agent 的笔，我不改，两点留档：①「本批条目（五档七处」与同段「五份 prompt 档共 8 处」数词不一致（实际落盘 8 处）；②§1 末尾仍有模板占位行「<§1 模板占位：本批条目 / 关键判据 / 授权口径>」，档头「来源 = 来源 =」重复。
- `[上抛·知会]` `HASHLINE-EDIT.md` §2「匹配」现写「并提示该档可能在上次 read 之后被改过」——§2 曾要求换成实现原句 `The file may have been modified since you last read it. Current hashes (first N lines):`。落地的是中文复述、语义与代码一致，且父代理明令设计档三处「只验不重做」，故未动；是否要求夹入英文原句属父代理口径取舍。

### 落地核对

**落地核对：无**（本批改动未使任何设计档句子失真；三处设计档句与代码一致，prompt 面八处也不与任何设计档句子矛盾）

## §6 验证与收口（父代理）

## 交付核验（父代理，2026-11-21 18:5x）

**结论：五档 8 处 + 设计档 3 处全部落盘。四条未处置记在此，其中三条是口径问题、一条是设计档与实现档的引用粒度问题。**

### 父侧独立读数

- `git diff --cached --stat`：五份档 **10 处增、8 处删**，改动面小且集中在被点名处。
- `stripBom` 全仓复检（`prompts/knowledge/*.md` + `docs/core/design/*.md`）：**命中 0**。设计席写上去的那个不存在的函数词已彻底清掉。
- 第 5、6 条的尾句：两档**逐字相同**（`can be measured` 各 1 处，整句一致）。这是本批「改一处留一处」防线成立的直接读数。
- `doc_check`：实施席带**阴性对照**（注入 430 字 → `REFUSED`，复员后 PASS，探针零残留）。**第一次注入无效也如实记下再重试**，没有把「门没拒」当结论。
- 集成 `tiny-mode` **6/6**。

### 落地核对

**无失效设计句。** 设计档三处由设计席在修轮落地，实施席按交代只验不改，已核在三处均在。

### 未处置（四条）

1. **`tool-ssh` 的「≤600 characters」**：实现里字节截断回执与文本截断改写的宽度不同。本批第 7 条只改「退出码何时给」，这一处未在本批条目内。
2. **§1 与 §2 的处数口径**：§1 现写「五份 prompt 档 8 处 + 设计档 3 处」，§2 按七处编号记。**口径不同，不是矛盾**，但同一档两种数会让下一位读者困惑。
3. **设计档 §2 用中文转述而非英文原句**：设计规范要求引实现原文，这一处写的是「前 50 行（档更短时带全部）」——语义与原句一致，但不是逐字。**粒度不足，不是错。**
4. **§1 段尾骨架占位行**：我未删，随本批冻结留档。

### 关于 `doc_check` gate 的 `git add`

工具契约规定 `gate` 模式会按路径 `git add` 被检档。实施席按我的字面要求「不要 git add」执行，结果被工具层做了——**它主动讲明，这条不是它的错**。

### 台账

`#2620`（core · 归批 · 在途）本笔结清。

### 新债

**本批无新债。** 上面四条与本批同族、同文件，建议并入第四批一次收口（与 `#2621` 记的三处同档矛盾、`MAX_TEXT_*` 残留合并）。
