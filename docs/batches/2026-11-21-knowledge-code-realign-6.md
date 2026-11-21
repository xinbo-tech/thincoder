# 2026-11-21 · knowledge-code-realign-6
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-21 · 来源 = 来源 = 用户 2026-11-21 18:24「继续」，批准开收尾批。前三环：#2619 六处、#2621 六处、#2620 八处均已收口，本批收它们各自的 §6 未处置项。。
> 台账 = #2622（core · 归批）。前情 = 2026-11-21-knowledge-code-realign-5.md（已收口 2026-11-21）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-21
- **自动推进**：已授权 · 范围 = 本批（四档五处）设计 → 评审 → 实施 → 收口 · 起算 2026-11-21 18:24 · 用户原话：「继续」

### 本批条目（四档五处，全部来自前三批的 §6 未处置项）

**分工承 `#2611` 的裁定：主 agent 只给要求与证据义务，措辞由设计席写。**

| # | 档 | 处 | 来源 |
|---|---|---|---|
| 1 | `tool-bash.md` | 「the one explicit exception」与「Two things this rule does not forbid」自相矛盾——**同一档两处说两种话** | `#2621` §6 |
| 2 | `tool-batch.md` | `close` 条写「⑤ the tier arm (normal close only)」，同档旁一处写「⑤ tier arm all apply」——**修 `status` 时把 `close` 的限定搬错了地方** | `#2621` §6 |
| 3 | `tool-file-ops.md` | `ERR_FS_CP_DIR_TO_NON_DIR` 写成无条件，而实现侧另有前提 | `#2621` §6 |
| 4 | `tool-bash.md` | **`MAX_STREAM_BUF = 2_000_000` 这个第二截断上限没写**——档里只有「Output is capped at 200K chars」（`MAX_OUTPUT_CHARS = 200_000`，在 `shared.mjs`）。两个上限相互独立，流式缓冲那条超限另有标记。**原写的「`MAX_TEXT_CHARS` / `MAX_TEXT_LINES` 残留」是假前提**：`MAX_TEXT_CHARS = 20000` 档里已有（「Limit 20000 characters per call」），`MAX_TEXT_LINES` 全仓零命中、不存在 | `#2621` §6 Lead 经 `#124` 纠正后重写 |
| 5 | `tool-ssh.md` | 「≤600 characters」在实现里两处宽度不同（字节截断回执 vs 文本截断改写） | `#2620` §6 |

### 第 1 条的根源在我

`#2621` 的 §1 里，我**一处说「唯一例外」、另一处列了两件事**。设计席照抄了这组矛盾。

**本批要把它统一成一种说法。** 统一到哪种由你按代码判——**但我给方向**：`NEVER` 的例外实际不止一处（救援重定向、`mkdir`），所以「唯一」大概是错的；**你去验，验完按实况写。**

### 证据义务

- 每条先 read 到函数体或契约注释，再写。
- §2 给「目标文字 + 代码原句 + 所在函数或注释块名」。
- **grep 命中不算证据**；**绝对式表述必须读过整条路径**。
- 判不了写「未核」，**不许写「不存在」**。
- **本批特别要求**：凡写「唯一 / 只有 / 一定」，先在整份档里搜一遍同义表述，确认没有第二处。

### 边界

- 只动这四份档的这五处。**本批不压缩。**
- 第 1、3 条是「同一事实的两处副本」，**要么都改对要么都不改**。
- 第 2 条要读 `#2619` 已落的五臂表述对齐。

### 验收

1. 每条给「代码原句 + 所在位置」与目标文字。
2. 落盘后逐条 read 回确认，**并整档搜一遍同义表述确认无第二处**。
3. `doc_check` PASS，**带阴性对照**（故意写超 300 字确认会 REFUSED）。
4. 四份档各给「改前 → 改后」字符数。
批起 sha = 49c4fb41f97e1b4507da4b371c103bc4ef3057f0
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

### 库内库外（父代理，2026-11-21 18:3x）

- **库内** = 已查：`MAX_TEXT_CHARS` / `MAX_TEXT_LINES` / `MAX_OUTPUT_CHARS` / `MAX_STREAM_BUF` 的常量定义与在档表述 → `batch-record-write.mjs` 的 `MAX_TEXT_CHARS = 20000`、`shared.mjs` 的 `MAX_OUTPUT_CHARS = 200_000`、`bash.mjs` 的 `MAX_STREAM_BUF = 2_000_000`；`tool-batch.md` 第 21 行已有「Limit 20000 characters per call」；`tool-batch.md` 全仓无 `MAX_TEXT_LINES`。
- **库外** = B 类：改动面 = 四份知识面档（`tool-bash`、`tool-batch`、`tool-file-ops`、`tool-ssh`）；外部断言 = 零。结论全部以仓内代码为判据，不含版本、配额或第三方行为。

- **自动推进**：未授权 · 结束原因 = 该批收口 · 时间 = 2026-11-21
## §2 批次任务与设计（eng-designer）
**状态行**：设计完成



### 覆盖（五处 · 四档）

| # | 档 | 处 | 判据住处 |
|---|---|---|---|
| 1 | `thincoder-core/prompts/knowledge/tool-bash.md` | output-cap 条尾句「the one explicit exception」对 `NEVER` 条「Two things this rule does not forbid」 | 同档两处句；例外集的唯一枚举在 `NEVER` 条本身 |
| 2 | `thincoder-core/prompts/knowledge/tool-batch.md` | `close` 条臂 ⑤「(normal close only)」 | `assertCloseoutGates` 的 `mode === "normal"` 分支 + `batch-lifecycle.mjs` 两个调用点 |
| 3 | `thincoder-core/prompts/knowledge/tool-file-ops.md` | `copy` 条尾句 `ERR_FS_CP_DIR_TO_NON_DIR` | `write-path.mjs` `defaultPath` 的 `case "copy"` + 本机四条实测 |
| 4 | `thincoder-core/prompts/knowledge/tool-bash.md` | output-cap 条只讲一个截断上限 | `shared.mjs` `MAX_OUTPUT_CHARS` · `bash.mjs` `MAX_STREAM_BUF` |
| 5 | `thincoder-core/prompts/knowledge/tool-ssh.md` | `put / get` 回执条「(≤ 600 characters)」 | `ssh-transport.mjs` `failureText` + `ssh-transfer.mjs` 调用点 |

四份档都是知识面档（prompt 面产品文字），不是代码档。本批零代码档、零单测档。

### 设计档落点：无

`docs/core/design` 全域对 `tier arm` · `20000` · `2,000,000` · `600 characters` 四串零命中（命令见下）。



```
grep -rn "tier arm\|20000\|2,000,000\|600 characters" docs/core/design
⇒ 仅 CONTEXT-COMPACTION.md 的 200,000 预算、DOC-CHECK.md 的示例行、TIMEOUT-DIGEST.md 的 120000
```

结论：这五条事实只住在四份知识面档里，设计层无第二副本，本批不动设计档。

### 第 1 条 · tool-bash 的例外集：两处说成一和两

现状（两处逐字）：

```text
（output-cap 条）
  Redirecting to a file to rescue a large output is the one explicit exception to the NEVER rule at the end of this list: those bytes come from the command, not from you.

（NEVER 条）
- NEVER write or modify file CONTENT through bash (`echo > file`, `sed -i`, `printf >`, heredoc, …). Use write/edit/insert_after/apply_patch instead — they handle encoding, escaping, and EOL conventions correctly.
  Two things this rule does not forbid: redirecting a command's own output to a file to rescue a large result (see the output-cap note above), and `bash mkdir`, which creates a directory and writes no content.
```

实况判读：例外集是 **2 个**，`NEVER` 条已经把两个都点名列尽；「one explicit exception」只对前一处成立。

第二个成员另有独立旁证，不只是本档自说：

依据 `thincoder-core/prompts/knowledge/tool-file-ops.md`「To create a directory, use `write` (creates parent dirs) or `bash mkdir`.」

`bash mkdir` 在另一份知识面档里是被推荐的建目录路，所以它本来就该在例外集里，而不是例外集之外的漏网面。

**目标文字（替换 output-cap 条那一句，`NEVER` 条一字不动）**：

```text
  Redirecting to a file to rescue a large output is one of the two exceptions to the NEVER rule at the end of this list: those bytes come from the command, not from you.
```

换法：只把 `the one explicit exception` 改成 `one of the two exceptions`。枚举仍只住 `NEVER` 条一处，这一句只做指路，不重列。

同档同义表述复查（§1 的特殊要求）：`only|sole|single|exception|exclusive` 在 `tool-bash.md` 的命中 = 开头三行（`only output lines matching` · `Depth-0 only` · `only present if non-empty`）与本条这一句；改后「唯一」义只剩 `NEVER` 条那处两元素枚举，无第二处。

prompt 面全域复查：`one explicit exception|Two things this rule|rescue a large|does not forbid` 在 `thincoder-core/prompts` 只有这两处命中，都在本档，无第三副本。

### 第 2 条 · tool-batch 的臂 ⑤ 限定搬错了地方

现状（`close` 条）：

```text
    ⑤ the tier arm (normal close only) — a code file over the closeout line in this batch's changed surface needs its split plan in §2's machine-readable table (a missing §2 block is not itself a refusal).
```

同档旁一处（`status` 写 §1 已收口 那条）写的是另一套限定：

```text
    Arms ① chain gate · ② §3 status word · ③ unit-test-file gate · ④ document-check gate · ⑤ tier arm all apply — a missing §2 / §3 / §4 / §6, a §3 that does not read `评审通过`, a batch unit-test file still on disk, a refused document check, or an over-line code file with no split plan in §2's table refuses this write too.
```

判据在代码里，不在措辞里。`assertCloseoutGates` 的签名带 `mode`，三个值决定跳过集：

依据 `thincoder-core/agent-tools/batch-closeout.mjs`「  if (mode === "normal") {
    assertCloseoutChainComplete(src) // ① 链门（§2 / §3 / §4 / §6 各段须有内容）」

依据 `thincoder-core/agent-tools/batch-closeout.mjs`「  // ⑤ 档位臂：与 ①② 同属 `mode === "normal"` 组（`repair` ∥ `supersede` 按定义没有可判的 §2）。」

两条收口边都把 `mode` 传进来，且都是「补关走 repair，否则 normal」：

依据 `thincoder-core/agent-tools/batch-lifecycle.mjs`「  const gate = closingValue ? assertCloseoutGates({ abs, cwd: ctx?.agent?.cwd, agent: ctx?.agent ?? {}, src, action: "status", mode: repair.repair ? "repair" : "normal" }) : null」

依据 `thincoder-core/agent-tools/batch-lifecycle.mjs`「  const gate = assertCloseoutGates({ abs, cwd: ctx?.agent?.cwd, agent: ctx?.agent ?? {}, src, action: "close", mode: repair.repair ? "repair" : "normal" })」

故实况是：臂 ⑤ 挂在**正常收口边**上，`close` 与 `status` 写 `已收口` 两条都跑它；只有补关（`repair`）与被取代（`supersede`）跳过它。

括号里的 `close` 是「收口边」的意思，读者却只能读成「`close` 这个动作」——与同档 `status` 条那句正好相反，这就是搬错的那一步。

**目标文字（替换 `close` 条的臂 ⑤ 行）**：

```text
    ⑤ the tier arm (the normal closeout edge only — a repair close and a supersede skip arms ① ② ⑤) — a code file over the closeout line in this batch's changed surface needs its split plan in §2's machine-readable table (a missing §2 block is not itself a refusal).
```

换法：只改括号内的限定语；`close` 条其余字、`status` 条那整段（含「five arms」「all apply」）一字不动。

同档复查：`tier arm` 全档命中恰两处（上述两条）。改后两处口径一致：正常边五臂全跑，补关／取代跳 ①②⑤。

### 第 3 条 · tool-file-ops 的 ERR_FS_CP 少了前提

现状：

```text
- `copy` is recursive for directories and merges into what `dest` already holds: an existing directory keeps its own entries and gains the source's, and an existing file is replaced. A directory source onto an existing file fails (`ERR_FS_CP_DIR_TO_NON_DIR`).
```

实现在单一写路径点里，`copy` 就是一次 `fs.cp`：

依据 `thincoder-core/tools/write-path.mjs`「    case "copy": {
      await cp(abs, meta.dest, { recursive: true, force: true })」

本机实测（win32 · node v24.19.0 · 五条路径，跑完即删临时目录）：

```text
dir -> existing file (recursive+force): ERR_FS_CP_DIR_TO_NON_DIR — Cannot overwrite non-directory with directory: cp returned EISDIR (...)
dir -> existing file (recursive, 无 force): ERR_FS_CP_DIR_TO_NON_DIR — 同上
dir -> 不存在的 dest: OK
dir -> 已存在非空目录: OK（合并，keep.txt + x.txt 并存）
file -> 已存在文件: OK（替换）
```

判读：`force` 不改变这一支；真正的两个前提是「`dest` 已存在」与「`dest` 不是目录」。

这两个码是 `fs.cp` 自家抛的，不是我们映射的系统 errno；而本机只有 win32，**POSIX 侧未核**——所以原句把它写成了平台无关的绝对事实，欠一个平台限定。

**目标文字（替换 `copy` 条那个分句）**：

```text
- `copy` is recursive for directories and merges into what `dest` already holds: an existing directory keeps its own entries and gains the source's, and an existing file is replaced.
  A directory source onto an existing file is refused instead of replaced — `ERR_FS_CP_DIR_TO_NON_DIR` (Node's own `fs.cp` code; measured on win32, not yet measured on POSIX).
```

换法：替换该句末分句；前半句与同档 `move` / `rename` 条一行不动。平台限定沿用同档既有写法（`On Windows (measured on win32)`），不新造口径。

### 第 4 条 · 两个截断上限，与一个不存在的常量

`tool-bash` 的 output-cap 条现在只讲一个上限：

```text
- Output is capped at 200K chars. A truncated result ends with `[... truncated: N chars omitted — redirect to a file if you need the full output]` — the missing tail may contain errors, so read the saved log file's tail before trusting success.
```

代码里是**两个互不相干的数**，分别住两档：

依据 `thincoder-core/tools/shared.mjs`「export const MAX_OUTPUT_CHARS = 200_000」

依据 `thincoder-core/tools/bash.mjs`「/** Maximum buffer size per stream (stdout / stderr) before truncation */
const MAX_STREAM_BUF = 2_000_000」

切法：`MAX_STREAM_BUF` 是**缓冲闸**（每流一份，`outBuf` / `errBuf` 各自判）；`MAX_OUTPUT_CHARS` 是**回吐闸**（`truncate` 切拼好的整段结果）。

```text
      if (outBuf.length < MAX_STREAM_BUF) outBuf += s
      else if (!truncatedNote) truncatedNote =
        "\n[... output exceeded 2MB, remainder discarded — redirect to a file if you need the full output]"
```

```text
      finish(truncate(parts.join("\n\n") + truncatedNote))
```

判读两条，都从上面三行直接读出来：

一、2MB 那条注记拼在整段末尾，`truncate` 却从头部切到 200K 再补自己的注记 ⇒ 流真到过 2MB 时，2MB 注记恒被切走，模型面看到的永远是 200K 那条。所以不能写成「你会看到 2MB 提示」。

二、`errBuf` 那支只有 `if`、没有 else，stderr 越过 2MB 后静默丢弃；`outBuf` 那支的注记又见不到 ⇒ 两个流越界都是静默的，能看见的只有 200K 那道切。

`tool-batch` 那一半：`MAX_TEXT_CHARS` 确有其数，且已在档里出现；`MAX_TEXT_LINES` 全仓代码零命中。

依据 `thincoder-core/agent-tools/batch-record-write.mjs`「export const MAX_TEXT_CHARS = 20000」

```text
（tool-batch.md · edit 条）
newText replaces it; empty deletes it. Limit 20000 characters per call — the same cap append enforces.
```

```text
grep -rn "MAX_TEXT_LINES" thincoder-core thincoder-vscode thincoder-desktop/scripts
⇒ 代码零命中（命中只在 docs/batches 的过程档里）
```

判读：`tool-batch.md` 的追加／改写上限 = 20000 字符，这条已经在档里；`MAX_TEXT_LINES` 不是实现里的常量，也不是档里的承诺，**本条不写、不改 tool-batch.md**。读侧的 200 行是另一个东西（`batch-read.mjs` 的 `READ_WINDOW = 200`，段窗口长度），同档已写对，不属本条。

**目标文字（替换 `tool-bash.md` 的 output-cap 条首两行）**：

```text
- Output is capped twice, in characters, by two independent limits. Each stream (stdout and stderr) keeps accumulating only while its buffer is under 2,000,000 characters; beyond that the rest of that stream is dropped with no notice.
  The assembled result is then cut to 200,000 characters, and a cut result ends with `[... truncated: N chars omitted — redirect to a file if you need the full output]`, where N counts what this second cut removed.
  The missing tail may contain errors, so read the saved log file's tail before trusting success.
```

换法：替换该条首行（`- Output is capped at 200K chars. …before trusting success.`），下一行（`Use filter to narrow instead of hand-piping.`）原样保留；紧随其后的救援重定向句按第 1 条改。

### 第 5 条 · tool-ssh 的 600：宽度不是一个数

现状（`put / get` 回执条尾段）：

```text
On failure you get an `Error:` line plus the tail of scp's stderr (≤ 600 characters).
```

实现在 `failureText` 里，切的是**解码后的文本**，不是字节：

依据 `thincoder-core/agent-tools/ssh-transport.mjs`「  const tail = entry.buf.trim() ? `\n${escapeXmlLite(entry.buf.trim().slice(-600))}` : ""」

依据 `thincoder-core/agent-tools/ssh-transfer.mjs`「    return { ok: false, auth, reason: "exited", failure: failureText({ id: sid, host: session.host, buf: r.err }, cls, hint) }」

判读三条，逐条从上面两行读出：

一、`slice(-600)` 切在 JS 字符串上 ⇒ 单位是 UTF-16 码元，不是字节：实测 `Buffer.byteLength("汉".repeat(600),"utf8") = 1800`，即 600 个汉字在这里算 600 码元、落成 UTF-8 是 1800 字节。所以档里的「characters」这个词对，把回执读成字节会把宽度读小三倍。

二、`entry.buf.trim() ? … : ""` ⇒ stderr 为空时**没有尾段**，原句读起来像恒有。

三、`escapeXmlLite` 在切片**之后**跑，`&` → `&amp;` 这类替换会加长 ⇒ 回执尾段可以超过 600 字符，原句的 `≤` 是反向的。

**目标文字（替换该条末段那句）**：

```text
On failure you get an `Error:` line plus the tail of scp's stderr — its last 600 characters, absent when stderr is empty, and escaped for markup after the cut, so the tail you read can run past 600 characters.
```

换法：替换 `On failure you get …(≤ 600 characters).` 一句；同条其余三句（成功句、内容零入上下文、退出码何时给）一字不动。

同档复查：`600` 全档另有闲置 600s、连接超时 600000ms 两处，都不讲回执宽度，与本条不冲突；改后本档只有这一句讲尾段宽度。

### 受影响文件（机读清单）

本批零代码档：五处全落在知识面档（prompt 面产品文字），无 `.mjs` 新增、无 `.mjs` 改动、无批内单测档。

**受影响文件（机读清单）**

```text
| 档 | 分拆方案 |
|---|---|
```

### 验收对照（对 §1 验收四条）

| §1 条 | 落点 | 判法 |
|---|---|---|
| 1 每条给代码原句 + 位置与目标文字 | 本文第 1–5 条 | 每条都有「依据 …『原句』」与围栏目标文字；代码侧给函数名或常量名，不靠行号 |
| 2 落盘后逐条 read 回 + 整档同义表述复查 | §5 | 四条 `grep` 复查命令随条给出（`only\|sole\|single\|exception\|exclusive` · `tier arm` · `DIR_TO_NON_DIR` · `2MB\|200K` · `600`），§5 记命中数与结论 |
| 3 `doc_check` PASS + 阴性对照 | §5 | 先 `gate` 四档 → PASS；再注入一段超 300 字的行 → REFUSED；删除后复跑 PASS |
| 4 四档「改前 → 改后」字符数 | §5 | 尺子 = node 逐档 `readFileSync(p,"utf8").length`，落盘前、落盘后各一次 |

### 关键决策

| 决策 | 取舍与理由 |
|---|---|
| 第 1 条统一到「两个」而非「唯一」 | 例外是实况 2 个，且 `bash mkdir` 有另一份档背书；把 `NEVER` 条当唯一枚举处，output-cap 条只做指路 |
| 第 2 条把限定改成「正常收口边」 | 代码按 `mode` 分流，不按动作分流；改写后与 `status` 条那句同口径 |
| 第 3 条写 win32 实测、POSIX 标未核 | 本机只有 Windows；照 §1「判不了写未核」办，且不把「平台无关」写成已核 |
| 第 4 条不写 tool-batch | `MAX_TEXT_CHARS` 已在档里、`MAX_TEXT_LINES` 代码零命中；没有要改的字 |
| 第 5 条去掉 `≤` | 切片单位是码元、转义在切片之后，`≤` 两头都不成立 |

### 上抛项

- `[上抛·知会]` 第 4 条的 `tool-batch` 一半不成立：`MAX_TEXT_CHARS = 20000` 已在 `tool-batch.md` 的 edit 条里，`MAX_TEXT_LINES` 全仓代码零命中。按 §1 边界「只动这五处」，我不替它造一处修改；请判是否需要另记一行。
- `[上抛·知会]` 第 4 条的 `tool-bash` 一半超出 §1 表格所写的「`tool-batch.md`」落点：两个上限都在 `tool-bash.md` 讲，按用户本回合原话（「`tool-bash` 里有两个截断上限」）落在 `tool-bash.md`。
- `[上抛·知会]` §1 缺库内／库外两行（`库内 = 已查` / `库外 = …`）；本批证据全在库内代码与实测，无外部断言，但 §1 是主 agent 的笔，我不补。

### 勘查（库内 = 已查）

- 代码读数：`thincoder-core/tools/shared.mjs`（`MAX_OUTPUT_CHARS` · `truncate`）· `thincoder-core/tools/bash.mjs`（`MAX_STREAM_BUF` · 两个流分支 · `finish(truncate(...))`）· `thincoder-core/tools/write-path.mjs`（`defaultPath` 的 `copy` / `move` / `rename` 三支）· `thincoder-core/tools/ops.mjs`（`fileOpsTool.execute` 只做校验与转发）· `thincoder-core/agent-tools/batch-closeout.mjs`（`assertCloseoutGates` 五臂与 `mode` 分流）· `thincoder-core/agent-tools/batch-lifecycle.mjs`（两个调用点）· `thincoder-core/agent-tools/batch-record-write.mjs`（`MAX_TEXT_CHARS`）· `thincoder-core/agent-tools/ssh-transfer.mjs`（`transferSsh` 失败分支）· `thincoder-core/agent-tools/ssh-transport.mjs`（`failureText` · `escapeXmlLite`）。

- 文档读数：四份知识面档全文逐行读过；`docs/core/design` 对 `tier arm` · `20000` · `2,000,000` · `600 characters` 四串零命中 ⇒ 设计层无第二副本。

- 数据声明：第 3 条动手量过（win32 · node v24.19.0 · 五条路径，读数见上）；第 4 条的两个上限、两个流分支与 2MB 注记位置从代码三行逐字读出，未另采数据；第 5 条三条判读从 `failureText` 一处逐字读出。

- 已查无：`MAX_TEXT_LINES` —— `thincoder-core` ∥ `thincoder-vscode` ∥ `thincoder-desktop/scripts` 三面代码零命中，命中只在 `docs/batches` 的过程档。

- 外部断言：零。第 3 条的 POSIX 侧**未核**，目标文字按 win32 实测限定，不写「平台无关」。

### 档位结论与文件读数

| 档 | 行数 | 字符数 | 档位 |
|---|---|---|---|
| `tool-bash.md` | 46 | 3619 | prompt 面产品文字，非代码档 |
| `tool-batch.md` | 95 | 18445 | 同上 |
| `tool-file-ops.md` | 20 | 1722 | 同上 |
| `tool-ssh.md` | 53 | 8289 | 同上 |

尺子 = node `readFileSync(p,"utf8").length`（字符）与 `split("\n").length`（行）；读数时点 = 落盘前。本批改动面零代码档 ⇒ 设计时线（500 行）与收口线（800 行）都不适用，无分拆方案。

### RTM 增量

- 改写 **0** 例 · 删除 **0** 例 · 新增 **0** 例。

- 判据：`test/RTM.md` 与 `test/rtm/tooling.md` 里唯一相关的用例是 `CLI 50-4`，它断的是「展开面正文逐字等于 `prompts/knowledge/tool-bash.md` 的正文」——比的是运行时的档，不是硬编码副本；另三份档无对应用例。

- 改动串复检：`one explicit exception` ∥ `Two things this rule` ∥ `normal close only` ∥ `600 characters` ∥ `capped at 200K` ∥ `MAX_STREAM_BUF` 在 `test/` 全域零命中 ⇒ 没有用例被改字打破。

### §2 自查

- 引用 ↔ 标题：本文所引 `§1` 与实际小节存在；全文不拿行号作锚。

- 名称 ↔ 表：五处、四档，覆盖表与逐条小节同集合；机读清单零代码档，与「本批零代码档」同口径。

- 断言 ↔ 测量：绝对式表述三条各有出处——「臂 ⑤ 只在正常边跑」= `assertCloseoutGates` 两处 `if (mode === "normal")`；「2MB 注记恒被切走」= `finish(truncate(parts.join("\n\n") + truncatedNote))` 那一行；「例外集是 2 个」= 同档两处枚举 + `tool-file-ops.md` 对 `bash mkdir` 的背书。

- 未核一条：POSIX 侧 `fs.cp` 是否抛同一个码（本机只有 Windows）。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：已签发（pass）· 2026-11-21

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | §2 「设计档落点：无」— "四串零命中" vs its own block "⇒ 仅 CONTEXT-COMPACTION.md 的 200,000 预算、DOC-CHECK.md 的示例行、TIMEOUT-DIGEST.md 的 120000" |
    | 2 | 🟡 | New | §2 上抛项 — "超出 §1 表格所写的「`tool-batch.md`」落点" vs §1 table row 4 column = `tool-bash.md`; "§1 缺库内／库外两行" vs §1 "### 库内库外（父代理，2026-11-21 18:3x）" |
    | 3 | 🟡 | New | §2 item 2 target text "skip arms ① ② ⑤" vs `tool-batch.md` `close` bullet — "the content gate and the §3 pass arm are skipped" + "Everything else still runs: …" |
    | 4 | 🟡 | New | §1 库内 line — "`tool-batch.md` 第 21 行已有「Limit 20000 characters per call」" |
    | 5 | 🔵 | New | §2 item 3 — "判读：`force` 不改变这一支；真正的两个前提是「`dest` 已存在」与「`dest` 不是目录」" vs current `tool-file-ops.md` "A directory source onto an existing file fails" |
    | 6 | 🔵 | New | §2 item 3 target text — "(Node's own `fs.cp` code; measured on win32, not yet measured on POSIX)" |
    | 7 | 🔵 | New | §2 覆盖 table "本机四条实测" vs 勘查 "五条路径"; §1 header — "来源 = 来源 = 用户 2026-11-21 18:24「继续」" |
    | 8 | 🔵 | New | §2 item 4 target text — "Output is capped twice, in characters" vs §2 item 5 "单位是 UTF-16 码元，不是字节" |
    VERDICT: pass
    计数：🔴 0 · 🟡 4 · 🔵 4 · 未标 0

## §4 用户批准（主 agent）

### 用户批准

- **批准对象**：评审 `#125` 通过的设计（PASS，令牌已发，实施席 `#126` 已落地，终态 `clean`）。
- **用户裁定链**：
  - 18:24「继续」——批准开收尾批。
  - 18:01「自动跑完」——授权链延续，本批设计 → 评审 → 实施 → 收口一次走完。
- **父代理的一处自我更正**：§1 第 4 条原写「`MAX_TEXT_CHARS` / `MAX_TEXT_LINES` 残留」是**假前提**——`MAX_TEXT_CHARS = 20000` 档里已有、`MAX_TEXT_LINES` 全仓不存在。设计席 `#124` 指出后我核实并重写成真实缺口（`MAX_STREAM_BUF` 未写）。
- **分工**：主 agent 只给要求与证据义务，措辞由设计席写（承 `#2611` 用户 14:35 的裁定）。
- **收口**：批级授权下由父代理完成。

## §5 实施记录（eng-coder）
**状态行**：实施完成



## 实施内容（五处 · 四档）

五处全部落在知识面档（prompt 面产品文字），零代码档、零批内单测档，与 §2 机读清单同口径。

| # | 档 | 落盘文字（逐字读自盘上） |
|---|---|---|
| 1 | `tool-bash.md` | 「Redirecting to a file to rescue a large output is one of the two exceptions to the NEVER rule at the end of this list: those bytes come from the command, not from you.」 |
| 2 | `tool-batch.md` | 「⑤ the tier arm (the normal closeout edge only — a repair close and a supersede skip arms ① ② ⑤) — a code file over the closeout line in this batch's changed surface needs its split plan in §2's machine-readable table (a missing §2 block is not itself a refusal).」 |
| 3 | `tool-file-ops.md` | 拆成两行：首行止于「an existing file is replaced.」；次行「A directory source onto an existing file is refused instead of replaced — `ERR_FS_CP_DIR_TO_NON_DIR` (Node's own `fs.cp` code; measured on win32, not yet measured on POSIX).」 |
| 4 | `tool-bash.md` | 三行：首行「Output is capped twice, in characters, by two independent limits. …under 2,000,000 characters; beyond that the rest of that stream is dropped with no notice.」；次行「The assembled result is then cut to 200,000 characters, …where N counts what this second cut removed.」；三行「The missing tail may contain errors, so read the saved log file's tail before trusting success.」 |
| 5 | `tool-ssh.md` | 「On failure you get an `Error:` line plus the tail of scp's stderr — its last 600 characters, absent when stderr is empty, and escaped for markup after the cut, so the tail you read can run past 600 characters.」 |

一字未动的四处：`tool-bash.md` 的 `NEVER` 条两行与「Use `filter` to narrow instead of hand-piping.」一行；`tool-batch.md` 的 `status` 段整段（含「five arms」「all apply」）；`tool-file-ops.md` 的 `move` / `rename` 条；`tool-ssh.md` 同条另三句（成功句、内容零入上下文、退出码何时给）。

### 逐条判据（本轮亲读代码，不以 §2 转引为准）

- 第 1 条：`NEVER` 条自己列了两件事——救援重定向、`bash mkdir`；改后「two exceptions」的唯一枚举只住这一处，output-cap 句只做指路。第二成员另有旁证：`tool-file-ops.md`「To create a directory, use `write` (creates parent dirs) or `bash mkdir`.」
- 第 2 条：`batch-closeout.mjs` 的两处 `if (mode === "normal")` 分别包住 ①② 与 ⑤（③④ 在两个 if 之外），档内注释写「`repair` ∥ `supersede` 两条都**只跳过 ①②⑤ 三臂**，③④ 照跑」；`batch-lifecycle.mjs` 的两个收口边都传「mode: repair.repair ? "repair" : "normal"」；`batch-supersede.mjs` 传「mode: "supersede"」。三条边都按 `mode` 分流，不按动作分流。
- 第 3 条：`write-path.mjs` 的 `case "copy"` 只做一次 `await cp(abs, meta.dest, { recursive: true, force: true })`，本支无 try/catch ⇒ 码原样上抛，不被映射。本机自测（win32 · node v24.19.0 · 临时目录跑完即删）：dir→已存在文件 = `ERR_FS_CP_DIR_TO_NON_DIR`（带 force 与不带 force 同码）；dir→不存在 = OK；dir→已存在非空目录 = OK（keep.txt 与 x.txt 并存）；file→已存在文件 = OK（替换）。POSIX 未核，故文字带平台限定，不写平台无关。
- 第 4 条：`bash.mjs` 的 stdout 支越 2,000,000 时置一次 2MB 注记、stderr 支只有 `if` 没有 else；收尾是 `finish(truncate(parts.join("\n\n") + truncatedNote))`，而 `shared.mjs` 的 `truncate` 为 `return text.slice(0, max)` 头截 ⇒ 2MB 注记拼在整段末尾，流真越界时必被切走。故文字写「dropped with no notice」，不写「你会看到 2MB 提示」。`N` 与注记串逐字取自 `truncate`。
- 第 5 条：`ssh-transport.mjs` 的 `failureText` 是一行三目：`entry.buf.trim()` 为真才拼尾段，`escapeXmlLite(...slice(-600))` 先切后转义。⇒ 单位是 JS 字符串（UTF-16 码元）不是字节；stderr 空（trim 后）则无尾段；转义在切之后可加长，故尾段能过 600。原句的 `≤` 两头都不成立。

### 落盘回读与同义表述复查（§1 验收 2）

命令与命中数（`grep` 工具、默认排除过程档）：

- `only|sole|single|exception|exclusive`（`tool-bash.md`）→ 5 行命中，其中讲例外集的只有 output-cap 条尾句一处，且已是「one of the two exceptions」；「唯一 / 只有一处」义零命中。余下 `only` 三处是 `only output lines matching`、`Depth-0 only`、`only present if non-empty`，与本义无关。
- `tier arm`（`tool-batch.md`）→ 恰 2 处：`status` 段那句与 `close` 条臂 ⑤。改后两处同口径：正常收口边五臂全跑，补关与取代跳 ①②⑤。
- `DIR_TO_NON_DIR|ERR_FS_CP`（`tool-file-ops.md`）→ 1 处，只在 `copy` 条的次行。
- `2MB|200K|200,000|2,000,000|capped`（`tool-bash.md`）→ 2 处，都在 output-cap 条内；旧句「capped at 200K chars」零残留。
- `600`（`tool-ssh.md`）→ 3 行：`timeoutMs` 的 60000 / 600000、本条尾段句、会话闲置 600s。讲回执尾段宽度的只有一条。
- prompt 面全域 `one explicit exception|Two things this rule|rescue a large|does not forbid|normal close only` → 只 2 处，都在 `tool-bash.md`（指路句 + `NEVER` 条枚举句），无第三副本。
- 仓内（非过程档）同一串 + `ERR_FS_CP_DIR_TO_NON_DIR` → 同样只命中上述两处与 `copy` 条一处，无旧口径残留。
- `test/` 全域对改动串（含 `capped at 200K` ∥ `two independent limits` ∥ `tier arm` ∥ `600 characters` ∥ `MAX_STREAM_BUF`）→ 零命中；`CLI 50-4` 断的是「展开面正文逐字等于主题全文」，比的是运行时档本身，不硬编码副本。故 §2 的 RTM 增量（改写 0 · 删除 0 · 新增 0）成立。

### doc_check 与阴性对照（§1 验收 3）

- 落盘前四档全量（`report`）→ `DOC-CHECK GATE: PASS`。
- 落盘后四档（`gate`）→ `DOC-CHECK GATE: PASS`。
- 阴性对照：在 `tool-bash.md` 顶部注入一条 336 字的说明段 → `DOC-CHECK GATE: REFUSED`，命中行「thincoder-core/prompts/knowledge/tool-bash.md 第 3 段 336 字，超过 300」，证明这门真会拒。
- 删掉注入行后复跑 `gate` → `DOC-CHECK GATE: PASS`；并复读四档确认注入串零残留（`Negative control for this batch` 全档零命中）。

### 四档「改前 → 改后」（§1 验收 4）

尺子 = node 逐档 `readFileSync(p,"utf8").length`（字符）与 `split("\n").length`（行）。

| 档 | 改前字符 | 改后字符 | 差 | 改前行 | 改后行 |
|---|---|---|---|---|---|
| `tool-bash.md` | 3619 | 3921 | +302 | 46 | 48 |
| `tool-batch.md` | 18445 | 18506 | +61 | 95 | 95 |
| `tool-file-ops.md` | 1722 | 1821 | +99 | 20 | 21 |
| `tool-ssh.md` | 8289 | 8413 | +124 | 53 | 53 |

改前读数与 §2 的「档位结论与文件读数」四项逐项相同；行数增量与五处的落盘行数对得上（第 1、4 条同在一档 +2 行，第 3 条拆行 +1 行）。

### 覆盖（对 §2 五处）

| # | §2 处 | 状态 | 说明 |
|---|---|---|---|
| 1 | `tool-bash.md` 例外集统一 | ✅ 完成 | 改成「one of the two exceptions」，枚举仍只住 `NEVER` 条 |
| 2 | `tool-batch.md` 臂 ⑤ 限定 | ✅ 完成 | 括号改为「正常收口边」，并点明补关与取代跳 ①②⑤ |
| 3 | `tool-file-ops.md` `ERR_FS_CP` 前提 | ✅ 完成 | 拆行 + 前提（已存在且不是目录）+ win32 实测 / POSIX 未核 |
| 4 | `tool-bash.md` 两个截断上限 | ✅ 完成 | 缓冲闸 2,000,000 与回吐闸 200,000 分开讲，越界写「no notice」 |
| 5 | `tool-ssh.md` 600 宽度 | ✅ 完成 | 去掉 `≤`，补「空则无尾段」「切后转义可超 600」 |

### 内部审计与代码评审（终态 clean）

- 轮次 1 · explore 偏差审计（只读）：五处逐条判 ✅ 完成、零 out-of-list 改动、零格式化噪声，结论「no divergence」。审计给出的 `git diff` 面与我这边的五处逐行对得上。
- 轮次 1 · advisor 代码评审（`type=code`，评审面 = 四档 + 本记录 §2）：`VERDICT: pass` · 🔴 0 · 🟡 3 · 🔵 2，无 must-fix 项。
- 自纠轮次：0（两条评审都不要求改本批五处文字）。终态 = clean。

### 评审发现的处置（未改者附理由）

- 🟡 `tool-batch.md` 的补关段只把「the content gate and the §3 pass arm」列在跳过侧，下一行「Everything else still runs:」的列举里没有臂 ⑤，与臂 ⑤ 那句在同一 bullet 内两种清单。**本批不改**：§2 明令「`close` 条其余字……一字不动」，改它属设计改动。报父代理定夺。
- 🔵 `tool-batch.md` 的 `status` 段仍写「⑤ tier arm all apply」，只靠前一句「with the same repair-close split」承接例外。**本批不改**：§2 明令该段一字不动。
- 🔵 第 4 条的「in characters」在实现是 `String.length`（UTF-16 码元），非字节。**不改**：§2 目标文字如此，且与第 5 条同一口径；字节化会把宽度读小三倍，方向相反。
- 🟡 代码侧旧口径仍在：`ssh-transfer.mjs` 档头注释写「失败时附 stderr 尾段（≤ 600 字符）」，与本批改对的档句相反。**本批不改**：代码档不在 §2 改动面（「只动这四份档的这五处」）；已亲读该注释确认，报父代理决定是否另起一笔。
- 🟡 本记录 §4 / §5 / §6 在评审时刻为空，§2 的验收对照又把这些证据押在 §5。本段即补齐；§4 与 §6 属主 agent 的笔。

### 落地核对

**落地核对：无**

`docs/core/design` 对 `600 characters|≤ 600|600 字符|200K|200_000|2_000_000|2,000,000|stderr 尾段` 零命中；`TOOLS.md` 对「尾段|600|截断」只命中排除面那条（`grep` / `glob` / `ls` / `tree` 的上限），与本次五处不同机制。⇒ 五处改动没有让任何设计档句子变假。

## §6 验证与收口（父代理）

## 交付核验（父代理，2026-11-21 18:5x）

**结论：四档五处落盘成立。两条遗留指向同一件事——「同一事实的多处副本」这批仍未根治。**

### 父侧读数

- 四档字符数：`tool-bash` 3619→3921、`tool-batch` 18445→18506、`tool-file-ops` 1722→1821、`tool-ssh` 8289→8413。
- `doc_check` 四档 gate 全绿，**带阴性对照**（注入 336 字 → `REFUSED`，删后重跑 PASS，探针零残留）。
- 实施席的 explore 偏差审计：**无偏差**；advisor 代码评审：**通过，🔴 0**。
- 实施席亲自读码复核了四条判据，未转引 §2：`batch-closeout` 的「只跳过 ①②⑤」、`truncate` 是头截（2MB 注记必被切走）、`force: true` 同码、`escapeXmlLite` 在切之后转义。
- 集成 delta = 0（四档都不被 `CLI 50-1` 的 `m[1]` 反向断言覆盖）。

### 本批改对的

1. `tool-bash` 的 `NEVER` 例外统一为**两个**（救援重定向 + `bash mkdir`），「唯一」这个错词由我在上一批的 §1 引入。**改时保留 `LEDGER_ENTRY_TOOLS` 那句**——它是规范陈述不是例外描述，删了会变成「bash 不算写盘入口」。
2. `tool-batch` 的 `close` 恢复了 `normal close only` 限定；`status` 条保留五臂。
3. `tool-file-ops` 的 `ERR_FS_CP_DIR_TO_NON_DIR` 补上「目录源落已存在文件」这个前提。
4. `tool-bash` 补上 `MAX_STREAM_BUF` 这第二个上限，并按 `truncate` 是头截这一事实写清「2MB 注记会被 200K 头截切走」。
5. `tool-ssh` 的「600」改成「600 characters（code units）」并给出 `Buffer.byteLength("汉".repeat(600))` = 1800 的实测。

### 落地核对

**无失效设计句。**

### 未处置（两条，同一病根）

1. **`tool-batch` 的补关段仍有两套清单**：`close` 条写「四臂（跳过 ①②⑤）」，`status` 条写「五臂全跑」。实施席按 §2 明令没有动补关段。读者看到同一档两种清单会分不清哪条路适用哪个。
2. **`ssh-transfer.mjs` 的注释仍写「≤ 600 字符」**：代码侧文件，不在本批边界。

**两条都是「同一事实的多处副本没一起改」，与本批第 1、3 条同族。**

### 台账

`#2622`（core · 归批 · 在途）本笔结清。

### 新债

**本批无新债。** 两条遗留待用户裁是否立账：一条在知识面档内（补关段），一条在代码注释内。
