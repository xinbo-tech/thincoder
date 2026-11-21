# 2026-11-21 · knowledge-code-realign-2
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-21 · 来源 = 来源 = 用户 2026-11-21 15:21「可以」，批准 C 方案第二步止于六份、直接转第三步修完其余不符。。
> 台账 = #2615（core · 归批）。前情 = 2026-11-21-knowledge-desc-slim-5.md（进行中）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-21
- **自动推进**：已授权 · 范围 = C 方案第三步：集中处置普查剩余不符 · 起算 2026-11-21 15:21 · 用户原话：「可以」

### 本批条目（普查剩余，按危害排）

**分工承 `#2611` 的裁定：主 agent 只给要求与证据义务，措辞由设计席写。**

**A. 枚举／状态漏项**

| # | 档 | 现写 | 应为 |
|---|---|---|---|
| A1 | 三份 `tool-batch-eng-designer.md`、`tool-batch-eng-coder.md`、`tool-batch-review.md` | 状态行词表只报一项 | `STATUS_WORDS` 每段两项（`open`→进行中、`done`→该段完成词）。**`tool-subagent.md` 不在此列**——它讲 `status` 动作与 `panel` 的 `view`，没有状态行词表 |
| A2 | `tool-glob.md`、`tool-grep.md` | 「Skips node_modules, .git, dist, build, .turbo, coverage」 | `skip-dirs.mjs` 的 `SKIP_DIRS` 实为 42 项；须改写成「代表性举例」或点明完整清单的所在 |
| A3 | `tool-doc-graph-read.md` | `node` 形式少两项 | 缺 `board:` 与 `session:` |

**B. 属性／回执被写强**

| # | 档 | 现写 | 代码实况 |
|---|---|---|---|
| B1 | `tool-write.md` | 「The file is atomic」 | 默认径 `writeFile` 原地写；临时档+rename 只在 `meta.stage` 分支 |
| B2 | `tool-fetch.md` | 「Timeout 15 seconds」 | `FETCH_TIMEOUT = 15_000` 只服务搜索腿；fetch 调 `proxyFetch` 未传 signal |
| B3 | `tool-git.md` | 「`ref` (space-separated for multiple)」 | fetch／pull 整串一次 `validateRef`，含空格即 Invalid ref；切分只在 push／ls-remote |
| B4 | `tool-apply-patch.md` | 「removing hunk … one context line suffices」 | 删行 hunk 连 0 条上下文也放行 |
| B5 | `tool-browser.md` | 「`close` releases only this instance」 | 最后一位用户关闭时关共享浏览器 |
| B6 | `tool-grep.md` | 「binary files are skipped silently」 | 按 UTF-8 读并搜索，可能出乱码匹配 |
| B7 | `tool-git-read.md` | 「Nothing here writes」 | `checkpoint list`／`create` 经 `lazyClearIfCommitted` → `deleteCheckpointsForCwd` 删快照目录 |

**C. 其他不符**

| # | 档 | 内容 |
|---|---|---|
| C1 | `tool-batch.md` | 「`status` alone writes the status line」与「`append` 对 §2／§5 落完成词」相反 |
| C2 | `tool-doc-graph.md` | 「one parser, two consumers」是来历断言，代码是两条独立逐行遍历 |
| C3 | `tool-ledger.md` | 预定指针缺第三支：须落在本项目批档根下 |
| C4 | `tool-team-ledger.md` | 「`update` 只带 `id`」客户端不拦 |
| C5 | `tool-team-ledger.md` | 迁移表「same as the local ledger」与自身枚举缺 `在途→待讨论`／`待核销→待讨论` |
| C6 | `tool-operations.md` | `delete` 行把「文件」写成「文件加空目录」的收窄 |
| C7 | `tool-manifest.md` | 报错字面与实现差一个破折号形式 |

**D. 系统性缺项（一次覆盖十一把工具）**

| # | 内容 |
|---|---|
| D1 | `write`／`edit`／`insert_after`／`hashline_edit`／`apply_patch`／`delete` 六份 schema 都带 `ledger` 与 `project`，六份档参数表均未列；`ssh` 只有 `ledger`（无 `project`）。**裁定：参数面写身份句与工具差异，完整规则留 `discipline-engineering.md`。** 依据 `write-gate-params.mjs` 档头「the parameter row lists its tool's specifics; the complete rule lives in this section」——我原先「写进参数面」被执行成「把完整规则抄进去」，两轮才纠正 |

**E. 用户裁定（15:22「E」，三条全部按裁定落笔）**

| # | 内容 | 裁定与理由 |
|---|---|---|
| E1 | `tool-delete.md` 指引「removed through `bash`」与 `tool-bash.md`「NEVER use bash to write or modify files」对立 | **改 `tool-delete.md`**：删文件走 `delete`（`git rm` 提 tracked），`bash` 那句是旧口径。理由：`bash` 档的 NEVER 是安全边界，改它等于放宽写面 |
| E2 | 「大小不改流程」与需求档 `NORMAL-MODE.md` 的 F2 三档、§5.6 并存 | **以需求档为准**：`normal-coding-workflow.md` 的「No size-based form exists」与 `normal-work-management.md` 的「zero-chain exemption is retired」按需求档改写。理由：指令优先级里需求档高于提示词档。**若需求档本身已过时，应另开一轮改需求档——那是主 agent 的笔，不在本批** |
| E3 | 「>1000 lines ⇒ start a new batch」与 `CODE-TIER.md` §1／§8「批次和其他文档没有行数拆分义务」不能同真 | **以 `CODE-TIER.md` 为准**：删掉 `normal-work-management.md` 的行数门槛。理由：标准档高于提示词档；且代码侧不存在行数门，只有单次写入门 |

**F. 恢复（承 `#2613` 评审第 2 条）**

| # | 内容 |
|---|---|
| F1 | `documentation-evaluation.md` 被删的那句主语是「检索能捞到」，与留存句「读者会照做」不是同一条规则。**本批恢复，不算压缩** |

### 证据义务

每条先在 §2 给「代码原句 + 所在函数或注释块名」，再写目标文字。**grep 命中不算证据；绝对式表述必须读过整条路径。**

### 边界

- 只动 A–F 涉及的档与行。不动 `aliases:`、代码、schema 参数描述。
- **本批不压缩。**
- C4／C5 涉及的 `team-ledger` 服务端行为**标 `unverified`**：本工作区无服务端源码（`thincoder.com` 与 `thincoder-core/**/*.mjs` 同串零命中），客户端行为照代码写，服务端行为不写死。

### 验收

1. 每条给「代码原句 + 所在位置」与目标文字。
2. 落盘后逐条 read 回确认。
3. `doc_check` PASS。
4. 涉及档各给「改前 → 改后」字符数。
批起 sha = 1013a8f1cdf8c2e008065340cfb8ec6837bf8aa4
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

### 权威口径（用户 2026-11-21 15:36：「工具描述的权威其实是代码。」15:38：「对，工具描述不是文档，是代码。」）

- **`prompts/knowledge/*.md` 不是文档档，是代码。** 它经 `shared.mjs` 的 `expandToolDescription` 替换掉 schema 描述里的一行，是模型读到的工具描述的第二段。**冲突时改它，不改实现**；它与 `.mjs` 里的 schema 描述属于同一份制品。
- **校验方式因此是机器可断言，不是人读。** 该面的事实（参数名、枚举值、回执串、准入条件）应能被命令或测试对上，而不是靠评审通读。`doc_check` 对 `thincoder-core/prompts/` 逐行判、不按段落判，已经是这条口径的体现。
- **变更面 = 产品面**：走令牌门、由实施席落盘，不走文档档的笔。本批与 `#2611`、`#2613` 都按这个面走。
- **D1 的落法（两轮才定对）**：参数面要列，但**只列身份句与工具差异**；完整规则住 `discipline-engineering.md`，参数行不重述它。我第一版主张「都不写」（错：模型不知道要传号，写入必被拒），第二版被执行成「把完整规则抄进十一份」（也错：违反单源）。**判据：列全 = 列出该工具实际有的，不是列出同类工具共有的，也不是把规则原文复制过去。**
- **例外**：代码自己的描述串也错了（`batch.mjs` 的 `value` 参数描述缺一项、`manifest.mjs` 文件头注释写 16 个节点实为 15），那是代码侧的独立缺陷，另案，不在本批。

### 两条上抛的裁定（父代理，16:4x）

- **第 6 条的档名我写错了，设计席对。** 我写「`tool-git` 标题与首条重复」，盘上 `tool-git` 全档 29 行读过没有该重复；真正的重复在 `normal-coding-workflow.md` 的 `### One process, sized depth` 与首条粗体同句。**按盘上事实办，认设计席的处置。** 我这次又是转述实施席的话没回盘核。
- **邻句扫描剩 19 档 → 归普查批 `#2610`，不在本批续。** 理由：那 19 档是**未扫面**，不是本批查出的缺陷；本批已跑六轮，再续会无限拉长。设计席已正确地把它们写成「未扫」而不是「已扫无」，账是清的。`#2610` 仍在途，扫描是它的本职。

### 实施席五条上抛的裁定（父代理，17:0x）

- **第 2 条（D1 验收脚本按反引号判，会读成 3/11）→ 本批必修。** 这是**不可判定的验收行**：照记录复跑得到的读数与同段写的预期自相矛盾。不可判定本身就是缺陷，不是「判据旧了」这种解释能带过的。
- **第 3 条（`Parameters:` 标题压在两项清单上）→ 本批必修。** 我核了盘面：26 份档有 `Parameters:` 行，其中 **23 份列的是该工具完整参数**，只有 3 份（`tool-edit.md`、`tool-execute.md`、`tool-memory.md`）标题下只列 `ledger` 与 `project`。**这 3 份会让模型以为该工具只有这两个参数**，属「描述会让人做错」那一类。（我原写「六档同一标题是完整表」是错的，实际是 23／26；设计席报的三档是对的。）
- **第 1 条（落点表与门只列 5 档、实际改 9 档）→ 记 §6，不改 §2。** 是记录陈旧；盘上事实（9 档）已由实施席逐档读数证明，我在 §6 写清即可。
- **第 4 条（`tool-execute` 的 `workdir` 与 `fallbackDeclared` 关系）→ 记 §6，下批。** 按「必带与否」读成立，按「不起作用」读不成立；本批已由前一轮改成有条件的，进一步细化留给下批。
- **第 5 条（`normal-coding-workflow` 两处邻句）→ 记 §6，下批。** 与邻句扫描剩 19 档同一件事，归普查批 `#2610`。

- **自动推进**：未授权 · 结束原因 = 该批收口 · 时间 = 2026-11-21
## §2 批次任务与设计（eng-designer）
**状态行**：设计完成（修复轮 4：§2 落父代理两条必修（D1 判据改按档判形并附读数、三档标题改 Write-gate parameters:）与五处陈旧句对齐；提示词三档标题待实施席落盘）



**本轮范围**：§1 的 A–C 共 17 条（A 3 条枚举漏项 · B 7 条属性写强 · C 7 条其他不符）与第二段的 D–F 共 5 条，全批一次送评审。D1 按 15:36「权威口径」写进参数面；E 三条按用户 15:22「E」的裁定成文，不改方向。

**设计家**：本批改的是提示词档（产品面文字），规则本体不变，只把句子改成与代码一致。落点是 `thincoder-core/prompts/knowledge/` 下的档，逐条给「现写 → 代码原句 + 位置 → 目标文字」。代码与 schema 参数描述不在本批写面内。

### A1 · 状态行词表只报一项

**现写**（三份档的 `status` 行）：
- `tool-batch-eng-designer.md`：「`status` — `value` carries exactly ONE legal keyword of §2's word list (`设计完成`) plus decoration (surrounding symbols, a trailing ISO date, whitespace); prose goes to `note` and lands as a parenthetical.」
- `tool-batch-eng-coder.md`：「`status` — `value` carries exactly ONE legal keyword of §5's word list (`实施完成`) plus decoration …」
- `tool-batch-review.md`：「`status` — `value` carries exactly ONE legal keyword of §3's word list (`评审通过`) plus decoration …」

**代码原句**，所在 = 常量 `STATUS_WORDS`，其注释块首句「STATUS_WORDS——状态行合法关键字**分段词表常量单源**」，块内第二条「§2/§3/§5 各带段内生命周期词表（`done` 词 = 段属主的完成态关键字）」：

```js
export const STATUS_WORDS = Object.freeze({
  1: Object.freeze({ open: "进行中", closed: "已收口" }),
  2: Object.freeze({ open: "进行中", done: "设计完成" }),
  3: Object.freeze({ open: "进行中", done: "评审通过" }),
  5: Object.freeze({ open: "进行中", done: "实施完成" }),
})
```

**结论**：§2／§3／§5 各自的词表**两项**——`open` 词 `进行中` 与本节 `done` 词；§1 两项是 `进行中` / `已收口`（键名 `closed`）。现写只报完成词，读者会以为段主不能在 `status` 里写 `进行中`。

**目标文字**（三份同形，只换节号与完成词）：
- eng-designer §2：「- `status` — `value` carries exactly ONE legal keyword of §2's word list — `进行中` (in flight) or `设计完成` (that section's done word) — plus decoration (surrounding symbols, a trailing ISO date, whitespace); prose goes to `note` and lands as a parenthetical. …」
- eng-coder §5：同上，完成词换 `实施完成`。
- review §3：同上，完成词换 `评审通过`。

**档名核对**：`tool-subagent.md` 无状态行词表——它讲的是 `status` 动作的进度查询与 `panel` 的 `view` 状态。批档状态行词表出现在三份 `tool-batch-*.md`（eng-designer／eng-coder／review）。主 agent 已据此改 §1 的 A1 行，本段的落笔与改后的 §1 一致。





### A2 · 「Skips …」把六项写成整份名单

**现写**（两份档逐字相同）：「- Skips node_modules, .git, dist, build, .turbo, coverage.」——`tool-glob.md` 与 `tool-grep.md` 的 `Notes:` 块首条。

**代码原句**，所在 = `thincoder-core/skip-dirs.mjs` 的导出常量 `SKIP_DIRS`，其上注释块第二句「**名单只此一份**：`SKIP_DIRS`（42 项）答「索引 / 遍历 / 搜索时跳过什么」——剪掉的是噪音」，常量本身以四段分组注释开出（`// 产物 / 依赖（19）` · `// Windows 用户目录（14——永不含项目代码）` · `// 其他非代码目录（6 …）` · `// 本批补（3——工具临时目录 / IDE 配置；见头注）`）：

```js
export const SKIP_DIRS = new Set([
  "node_modules", ".git", "dist", "build", ".turbo", "coverage",
  "__pycache__", ".venv", "venv", "target", ".next", ".nuxt", ".svelte-kit",
  "vendor", "Pods", "bower_components", "third_party", "obj", "out",
  "AppData", "Application Data", "Desktop", "Documents", "Downloads",
  …
  ".thincoder", ".vs", ".idea",
])
```

**消费面**（读过整条调用路径，两份档都读到底）：

- `glob`：`thincoder-core/tools/search.mjs` 的 `globTool.execute` 调 `walkFiles`；`walkFiles` 内「if (e.isDirectory() && SKIP_DIRS.has(e.name)) continue」，`walkFiles` 头注「Recursively traverse files, yield relative paths (skip SKIP_DIRS)」。
- `grep`：同档 `grepTool`，其遍历面「if (e.isDirectory() && SKIP_DIRS.has(e.name)) continue」，注释「Skip ignored dirs AND symbolic links …」。

**方向裁定**：§1 给两条路（改写成代表性举例 ∥ 点明完整清单所在）。**两条都采纳**——42 项全是 Windows 用户目录、`venv`、`Pods` 一类，逐项列进提示词会把参数面撑成名单墙，而「六项就是全部」正是要修的错话。

**目标文字**（两份同句）：
- 「- Skips noise directories before matching — `node_modules`, `.git`, `dist`, `build`, `.turbo`, `coverage` are examples, not the list. The whole set is `SKIP_DIRS` in `thincoder-core/skip-dirs.mjs`, one list behind the index, the tree walk and both search tools.」

### A3 · 只读变体的 `node` 形式少两项

**现写**（`tool-doc-graph-read.md`）：「- `node` (forward / reverse / chain) — the identity form: `req:F16` · `doc:<path>` · `doc:<path>#<section>` · `case:CLI 41-1` · `symbol:editTool` · `ledger:#2236`.」

**代码原句**，所在 = `thincoder-core/doc-graph.mjs` 的函数 `projectItems`（注释块「台账四列的**查询面投影**（KD-4）」），末两条投影：

```js
    if (typeof row.board === "string" && row.board.trim() !== "") add(row, "board", `board:${row.board.trim()}`)
    if (typeof row.executor === "string" && row.executor.trim() !== "") add(row, "executor", `session:${row.executor.trim()}`)
```

**结论**：台账行的 `board` 与 `executor` 两列各投影成一个节点，节点身份逐字是 `board:<板块>` 与 `session:<执行者>`；全量档 `tool-doc-graph.md` 的同一行已列出这八项，只读变体档只列六项。

**目标文字**：「- `node` (forward / reverse / chain) — the identity form: `req:F16` · `doc:<path>` · `doc:<path>#<section>` · `case:CLI 41-1` · `symbol:editTool` · `ledger:#2236` · `board:core` · `session:<id>`.」

### B1 · `write` 的原子性

**现写**：「- The file is atomic: it either writes completely or fails.」

**代码原句**，所在 = `thincoder-core/tools/write-path.mjs` 的函数 `defaultPath`，分支 `case "write"`：

```js
       if (meta.stage) {
         await writeFile(abs + TMP_SUFFIX, content, "utf8")
         return { written: true, via: "staged" }
       }
       await writeFile(abs, content, "utf8")
```

`write` 工具本身走默认径（`tools/file.mjs` 的 `write` 执行体「await writeThroughPath(abs, content, { op: "write", … }) // 全文重写——全文件受影响」）：一次原地 `writeFile`，没有暂存档、没有 `rename`。临时档加 `rename` 是 `op="commit"` 那一支（`case "commit": await rename(abs + TMP_SUFFIX, abs)`），只服务 `apply_patch` 的两段式（`meta.stage` 只由它传）。

**目标文字**：「- The write is one in-place `writeFile` of the whole content — no temp file and no rename, so the two-phase stage-then-commit form is `apply_patch`'s, not this tool's. There is no crash-safe swap behind this line.」

### B2 · `fetch` 的 15 秒超时

**现写**：「- Timeout 15 seconds. Non-HTML responses come back as-is, truncated at 200000 chars.」

**代码原句**，所在 = `thincoder-core/tools/web.mjs`，常量与两处消费：

```js
const FETCH_TIMEOUT = 15_000
```
```js
   const timer = setTimeout(() => ctrl.abort(), FETCH_TIMEOUT)   // tavilySearchLeg
```
```js
   const timer = setTimeout(() => ctrl.abort(), FETCH_TIMEOUT)   // fetchEngine
```
```js
       const response = await proxyFetch(args.url, { headers: { "User-Agent": UA } }, proxyUri)   // fetch 执行体：无 signal
```

**结论**：15 秒只挂在两条搜索腿（`tavilySearchLeg` 与 `fetchEngine`，两者都把 `signal: ctrl.signal` 交给 `proxyFetch`）。fetch 腿传的对象只有 `headers`。直连径的 `proxyFetch` 建的是空闲看门狗（`proxy.mjs`「直连分支 = 内部 abort 通道建设点」），代理径把 `FETCH_TIMEOUT` 用在 TCP 连接与响应头（`tcpConnectProxy(proxyUri, opts?.signal, FETCH_TIMEOUT)` 与 `headerTimeoutMs`）。

**目标文字**：「- `FETCH_TIMEOUT` (15 seconds) aborts the two search legs. `fetch` passes no signal of its own, so no request deadline of its own applies to it — through a proxy only the connect and header phases fall under that 15 seconds. Non-HTML responses come back as-is, truncated at 200000 chars.」

### B3 · `ref` 的「空格分隔多个」

**现写**：「- push / fetch / pull: sync with remote — `remote`, `ref` (space-separated for multiple); `tags` for --tags.」

**代码原句**，所在 = `thincoder-core/tools/git.mjs`，四个 action 分支各自的 `ref` 处理：

```js
       case "push": {
         if (args.ref) for (const r of args.ref.split(/\s+/).filter(Boolean)) cmdArgs.push(validateRef(r, "ref"))
```
```js
       case "fetch": {
         if (args.ref) cmdArgs.push(validateRef(args.ref, "ref"))
```

**代码原句**，所在 = `thincoder-core/tools/git-ext.mjs` 的函数 `validateRef`：

```js
   if (!/^[A-Za-z0-9._/~^@][A-Za-z0-9._/~^@{}-]*$/.test(ref)) throw new Error(`Invalid ${what}: ${ref}`)
```

**结论**：
- 切分只在 `push` 与 `ls-remote`。
- `fetch` 与 `pull` 把整串交给 `validateRef`，该正则的字符集不含空格 ⇒ 带空格当场报 `Invalid ref: <整串>`。
- 现写把四者写成同一口径，错在 `fetch`／`pull` 两支。

**目标文字**：「- push / fetch / pull: sync with remote — `remote`, `ref`, `tags` for --tags. `push` takes several refs in one space-separated `ref` (so does `ls-remote`); `fetch` and `pull` take exactly one, and a space there is `Invalid ref`.」

### B5 · `close` 只释放本实例

**今写两处**，都在 `tool-browser.md`：
- `close` 动作行：「- close: releases this instance (closes your own tab). No session ⇒ `[close] no browser session` (success, idempotent).」
- Session and errors 段：「`close` releases only this instance.」

**代码原句**，所在 = `thincoder-core/browser/session.mjs` 的注释块「关闭会话（幂等）：**摘自己**（删自己的登记）→ 重扫 → 无活条目才关浏览器（末关）」与函数 `closeSession`：

```js
  *  仍有活条目 ⇒ 浏览器留着、只关自己的标签页，回执明说还有几家在用（§12「用者登记与末关」）。
```
```js
   const outcome = hadSession
     ? await releaseUser({ paths: browserPaths(), tabId, closeBrowser })
     : { others: 0, lastUser: false, browserClosed: false }
```
`closeBrowser` 内含 `cdp.call("Browser.close", …)` 与杀树兜底，只在 `releaseUser` 判定为末关时调用。

**结论**：`close` 先摘自己的登记；还有别的用者 ⇒ 只关自己的标签页；自己是最后一位用户 ⇒ 连共享浏览器一起关。现写的「only this instance」在末关那一支为假。

**目标文字**：
- 第一处：「- close: releases your tab and your registration. Other users still hold the shared browser ⇒ it keeps running; you were the last ⇒ it is closed too. No session ⇒ `[close] no browser session` (success, idempotent).」
- 第二处：「`close` drops your registration and your tab, and closes the shared browser when you were its last user.」

### B7 · 只读面「Nothing here writes」

**现写**，在 `tool-git-read.md` 首句：「Nothing here writes: no commit, no staging, no branch or tag changes, no push, no checkout, no snapshot restore.」

**代码原句**，所在 = `thincoder-core/tools/git-checkpoint.mjs` 的函数 `executeCheckpointAction`：

```js
   // F6 lazy fallback (list/create entry): an EXTERNAL git commit (HEAD time newer
   // than the newest snapshot) means every snapshot predates a safety baseline —
   // clear them. All-or-nothing: if any snapshot is newer than HEAD, skip entirely.
   if (sub === "list" || sub === "create") await lazyClearIfCommitted(ctx.cwd)
```

**代码原句**，同档 `lazyClearIfCommitted` 的清理支：`if (headMs > newest.time) await deleteCheckpointsForCwd(cwd)`。

**代码原句**，所在 = `thincoder-core/git/checkpoint.mjs` 的函数 `deleteCheckpointsForCwd`：

```js
   await rm(checkpointRoot(cwd), { recursive: true, force: true })
```

**结论**：
- 只读变体的 `checkpoint list` 一次调用就可能整目录删掉本项目的快照；`cat` 不进这一支（条件只含 `list` 与 `create`）。
- 删除是设计有意保留的，理由写在 `tools/git.mjs` 的 `isReadonlyAction` 注释：「清的是 commit 后已失去意义的过期快照 ⇒ 保留只读分类免审批」。
- 故错的是档首那句绝对式，不是删除行为。

**目标文字**：
- 首句替换：「Nothing here writes the repository: no commit, no staging, no branch or tag changes, no push, no checkout, no snapshot restore. One exception sits in `checkpoint`, described below.」
- `checkpoint` 行补一支：「- checkpoint: snapshots — `checkpointAction` `list` (shows file tree) or `cat` (a file from the snapshot id); `checkpointId` for `cat`. `list` first clears this project's snapshot directory when HEAD is newer than the newest snapshot, so a `list` can remove files while adding none; `cat` does not take that path.」

### B4 · 删行 hunk 的上下文条数

**现写**，在 `tool-apply-patch.md` Notes 首条末句：
- 「A pure-addition hunk needs at least 2 context lines; a hunk that removes something is anchored by that sequence, so one context line suffices.」

**代码原句**，所在 = `thincoder-core/tools/patch.mjs` 的解析段，注释「0 上下文与 1 上下文同待遇（评审 #4a）。纯 +（无 - 锚）且 context<2 仍拒——插入位置不可判——报错引导加锚（NF15.8c）。」：

```js
         const removedCount = hunk.ops.filter((o) => o.type === "-").length
         if (ctxCount < 2 && removedCount === 0) {
           throw new Error(
             `Coordinate-less hunk ${cur.hunks.length + 1} in ${cur.path} has ${ctxCount} context line(s) — add more context lines`,
           )
         }
```

**结论**：
- 拒的条件是合取：上下文少于 2 **且** 删行数为 0。
- 有一条 `-` 行时，连 0 条上下文也放行——定位靠那条删行序列本身。
- 现写把「one context line suffices」当下限，读者会以为 0 条不行。

**目标文字**：
- 「A pure-addition hunk needs at least 2 context lines. A hunk that removes at least one line is anchored by those removed lines, so it may carry no context at all — a context line is a courtesy there, not a requirement.」

### B6 · 二进制档「被静默跳过」

**现写**，在 `tool-grep.md` Notes：
- 「- Binary and unreadable files are skipped silently.」

**代码原句**，所在 = `thincoder-core/tools/search.mjs` 的 `search(file)` 函数：

```js
        // Large file guard: skip files over 10MB to prevent OOM
        const fst = await stat(file)
        if (fst.size > 10_000_000) return
        content = normalizeEOL(await readFile(file, "utf8"))
      } catch {
        return // Skip unreadable files; binary files will be read as UTF-8 and searched (may produce garbled matches)
      }
```

**结论**：静默跳过的是读不到的档与超过 10 MB 的档；二进制档没有被识别为二进制，照 UTF-8 解码并逐行匹配，可能出现乱码命中。现写把两者并成一句，读者会以为二进制档不出结果。

**目标文字**：
- 「- Unreadable files are skipped silently, and so is anything over 10 MB. A binary file is not detected as one: it is read as UTF-8 and searched, so a match inside it can come back garbled.」

### C1 · 「`status` alone writes the status line」

**现写**，在 `tool-batch.md` 首句：
- 「Each section has one author: `append` adds text at its end, `edit` rewrites its lines in place, `status` alone writes the status line.」

**代码原句**，所在 = `thincoder-core/agent-tools/batch-skeleton.mjs` 的函数 `statusDonePlan`，注释「正文写入同笔置完成词的计划形（**纯函数 · 零 fs**）……`append`/`edit` 往 `§2`/`§5` 写入之后，同一笔把该段状态行置成它的完成词——`§2` ⇒ `设计完成`、`§5` ⇒ `实施完成`。」：

```js
export function statusDonePlan(src, seg) {
  const n = Number(seg)
  if (n !== 2 && n !== 5) return null
  const { done } = STATUS_WORDS[n]
```

**本轮的现成读数**：本段两笔 `append` 的回执逐字为「§2 状态行 = 设计完成（同笔置位——不另调 status）」，即那次写入完成词的是 `append` 而不是 `status`。

**结论**：`status` 不是状态行的唯一写入者；`append`／`edit` 往 §2／§5 落正文时同笔置完成词，且该段内容判据（`sectionContentState`）与段头区唯一性都过了才置。首句把这条机制写成「alone」，与该档后文对 §2／§5 的描述自相矛盾。

**目标文字**：
- 首句：「Each section has one author: `append` adds text at its end, `edit` rewrites its lines in place, and `status` writes the status line — with one exception. An `append` or `edit` that leaves content in §2 or §5 sets that section's done word in the same write (`设计完成` / `实施完成`), so a writer who never calls `status` can still leave a completed section behind.」（单行 355，落地取「落盘断行」一节的 C1 形）
- **活副本共五处（§3 第 7 条的完整扫面）**：同一句错话除 `tool-batch.md` 首句外，还活在四处 `append` bullet —— `tool-batch.md` 的「that line has one writer (`status`)」，以及 `tool-batch-eng-designer.md`、`tool-batch-eng-coder.md`、`tool-batch-review.md` 三份的「that line has exactly one writer (`status`)」。四处都是「`append` 不许新增状态行」的拒因句，把「不许新增」写成「只有一个写入者」。
- 四处 bullet 的统一改读作（同一口径，各档只把「this channel」按自己的段读）：`tool-batch.md`、`tool-batch-eng-designer.md`、`tool-batch-eng-coder.md` 三处原句都带「Quote it with a leading `> `, or write prose.」尾句，保留；`tool-batch-review.md` 那一处原句没有这个尾句，不补。

```text
A line that STARTS with the status-line form (`**状态行**：…`) is refused: no channel adds such a line here,
and this channel may only make such lines fewer, never more.
Quote it with a leading `> `, or write prose.
```

- **落笔后的机器判定**：`thincoder-core/prompts/knowledge/` 全目录对 `one writer` 与 `alone writes` 取 grep 应零命中——「one writer / exactly one writer / alone」都是本条要消灭的表述；「`status` 写状态行」这句规则本身保留在 C1 首句里，那不是「alone」。

### C3 · 预定指针缺第三支

**现写**，在 `tool-ledger.md` 的 Reserved pointer 条：
- 「It must be a project-relative path — no declared-repo prefix, no absolute path, or it is refused — and once that record is on disk the marker is surplus and refused (drop it).」

**代码原句**，所在 = `thincoder-core/ledger-write-ops.mjs` 的函数 `assertReservedPointer`，注释「预定指针（§6.4 写门臂② 三支）：三条件全成立才放过——① **项目相对**……② **不在盘**……③ **落在本项目的批档根之下**」：

```js
  * 根外的指针不是「档还没建」的合法态，而是一条永远认领不到的死指针：认领探针按项目根相对形解析目标，
  * 这类行恒不命中 ⇒ 写入时即拒。② ③ 两判吃同一个解析结果（`resolveDeclaredRef` 的 `abs`），零二写。
```

**代码原句**，第三支的拒文（同档 `reservedOutsideBatchRootError`）：

```js
   return `task_book：预定指针须落在本项目的批档根之下（合法形 = ${legal}）：${value}`
```

**结论**：
- 写门放过预定指针要三条件同时成立：项目相对、档不在盘、落在本项目批档根之下。
- 现写只写前两支；第三支被拒时读者无从预期，而它正是「档永远认领不到」的那种死指针。
- 批档根由 `batchDirs` 给出，`docRoot.batches` 显式 `null` 时根集为空、一律拒——这一层也只在第三支里说得出。

**目标文字**：
- 「It must be a project-relative path — no declared-repo prefix, no absolute path — must sit under this project's batch root, and the record must not be on disk yet: any of the three failing is refused, naming the pointer and the legal form. Once that record is on disk the marker is surplus and refused (drop it).」

### C4 · `update` 只带 `id` 客户端不拦

**现写**，在 `tool-team-ledger.md`：
- 「- `update`: `id` required; at least one of `title` / `detail` / `owner` / `status`.」

**代码原句**，所在 = `thincoder-core/team-ledger.mjs` 的 `ACTION_SPECS.update`：

```js
   update: {
     type: "object",
     required: ["id"],
```

**代码原句**，同档 `execute` 的 `case "update"`：

```js
           const payload = await request(server, token, "PATCH", `/api/client/ledger/${encodeURIComponent(String(rest.id))}`, { title: rest.title, detail: rest.detail, owner: rest.owner, status: rest.status })
```

**结论**：
- 客户端只要求 `id`；`assertArgs` 按 `ACTION_SPECS.update` 判，不判「至少带一个」。
- 四个可选字段原样进 PATCH，未给的是 `undefined`。
- 故「at least one of」不是客户端的条件；把服务端可能有的判断写成客户端要求，读者会以为先被本地拦住。

**目标文字**：
- 「- `update`: `id` required; `title` / `detail` / `owner` / `status` are each optional, and an omitted one stays unchanged. The client checks nothing beyond `id` — an `update` that changes no field is still sent, and the server alone judges the result.」

### C5 · 迁移表与本地台账不同

**现写**，在 `tool-team-ledger.md` 的 `update` 条：
- 「`status` moves along the same six-state table as the local ledger - `待讨论→待设计` / `待讨论→在途` / `待设计→在途` / `在途→待核销` / `待核销→已核销` / `待核销→在途` / any state but `已废弃` → `已废弃` (`已废弃` has no way out); any edge off that list is refused.」

**对照面**，在 `tool-ledger.md` 的同名条（本地台账的 `update`）：
- 「`待讨论→待设计` / `待讨论→在途` / `待设计→在途` / `在途→待核销` / `在途→待讨论` / `待核销→已核销` / `待核销→在途` / `待核销→待讨论` / any unsettled state → `已废弃`」

**结论**：
- 两份档对同一条规则给出两份枚举，团队侧少了 `在途→待讨论` 与 `待核销→待讨论` 两条。
- 缺的两条正是「退回等待池」那两条，在本地台账它们是唯一的退回路径（须携非空 `evidence`）。
- 现写先说「same as the local ledger」再列一份短表：读者按表走会以为退回被拒。

**目标文字**（整句替换该迁移句：判者、本地表全量、两个终态、服务端不写死）：
- 「`status` is judged by the server, not by this client: the client sends the target state and an illegal edge comes back as a 400. The local `ledger` tool's own table allows `待讨论→待设计` / `待讨论→在途` / `待设计→在途` / `在途→待核销` / `在途→待讨论` / `待核销→已核销` / `待核销→在途` / `待核销→待讨论` / `待讨论→已废弃` / `待设计→已废弃` / `在途→已废弃` / `待核销→已废弃`, and there `已核销` and `已废弃` are both final; this book's server table is not readable from here, so take that list as the client-side reference, not as a copy of the server's.」（代码依据与双向判据见「修复轮 2」第 4 条）

### C6 · `delete` 行的收窄

**现写**，在 `tool-operations.md` 的路由表：
- 「| `delete` | delete a single file (tracked files need force) | `del`, `rm` |」

**代码原句**，所在 = `thincoder-core/tools/write-path.mjs` 的 `defaultPath`：

```js
     // #943：空目录移除（非空 ENOTEMPTY 上抛——调用面译拒）；不记 dirty（目录无行号语义）。
     case "rmdir": { await rmdir(abs); return { written: true, via: "fs" } }
```

**结论**：`delete` 的落盘面有两个写点：`delete`（`unlink`）与 `rmdir`（空目录）。表里只写「a single file」，把空目录这一半收窄掉了，读表的人会以为删空目录不归它管。

**目标文字**：
- 「| `delete` | delete one file, or an empty directory (tracked files need force) | `del`, `rm` |」

### C7 · 报错字面差一个破折号形式

**现写**，在 `tool-manifest.md`：
- 「Refusals throw `manifest <action>: refused — …`; a missing parameter throws `manifest <action>: <param> is required — …`. Both leave the disk unchanged; the written file reaches the project-state line next turn.」

**代码原句**，所在 = `thincoder-core/agent-tools/manifest.mjs` 的函数 `refuse`：

```js
function refuse(action, reason) {
  return new Error(`manifest ${action}: refused — ${reason}`)
}
```

**代码原句**，同档三处缺参报文：

```js
     throw new Error(`manifest ${action}: target is required — pass the project root or directory you mean (an absolute path, or a path relative to the session anchor); there is no default.`)
```
```js
     if (!key) throw new Error("manifest write: key is required (dot path, e.g. docRoot.design)")
     if (args?.value === undefined) throw new Error("manifest write: value is required (JSON-parsed first, otherwise a literal string)")
```

**结论**：
- 拒面统一前缀成立：`manifest <action>: refused — <reason>`。
- 缺参报文不统一：`target` 是「is required — …」，`key` 与 `value` 是「is required (…)」——括号，没有破折号。
- 现写给缺参面一个统一形，读者会按「— 」去匹配，而两处报文根本没有那个符号。

**目标文字**：
- 「Refusals throw `manifest <action>: refused — …`; a missing parameter throws `manifest <action>: <param> is required …`, and what follows takes that parameter's own form — a dash clause for `target`, a parenthetical for `key` and `value` — so match on `is required`, not on the punctuation after it. Both leave the disk unchanged; the written file reaches the project-state line next turn.」

### C2 · 「one parser, two consumers」

**现写**，在 `tool-doc-graph.md`：
- 「Edges come from the same per-line pass `doc_check` already runs — one parser, two consumers — so an edge never disagrees with a pointer verdict.」

**代码原句**，所在 = `thincoder-core/doc-graph.mjs` 的 `scanDocGraph` 步骤②注释：

```js
  // ② 文档面 + RTM 面：一次 `checkAnchors`、一个回调（边与判定同一批 token——F2 的那条理由）
  const sink = makeSink()
  const anchorsRes = checkAnchors(root, {
```

**代码原句**，同档的 import 行与 `thincoder-core/doc-graph/anchors.mjs` 的函数头：

```js
import { checkAnchors } from "./doc-graph/anchors.mjs"
```
```js
export function checkAnchors(root, { files = [], manifest, exts, textOf, onEdge } = {}) {
```

**范围读数**：在 `thincoder-core` 全树对 `checkAnchors` 取命中，只落在两个档——`doc-graph/anchors.mjs`（定义）与 `doc-graph.mjs`（import 与调用）。`doc_check` 那一侧不调它。

**结论**：
- 「边与判定同一次过」成立，机制名 = `checkAnchors`，一次遍历同时出 `hits` 与 `onEdge`。
- 「和 `doc_check` 同一份解析器、两个消费者」不成立：调用面只有 `doc_graph` 一处。
- 现写把来历写成 `doc_check`，读者会以为改 `doc_check` 的解析会连带改图。

**目标文字**：
- 「Edges come from one `checkAnchors` pass over each document — the edges and the existence verdicts are taken from the same run, so an edge never disagrees with a pointer verdict.」

### 落点（本批改的提示词档，A–C 共 17 条）

| # | 档（`thincoder-core/prompts/knowledge/` 下） | 改的行 |
|---|---|---|
| A1 | `tool-batch-eng-designer.md` · `tool-batch-eng-coder.md` · `tool-batch-review.md` | 三份的 `status` 行 |
| A2 | `tool-glob.md` · `tool-grep.md` | Notes 的 `Skips …` 行 |
| A3 | `tool-doc-graph-read.md` | `node` 形式行 |
| B1 | `tool-write.md` | `The file is atomic` 行 |
| B2 | `tool-fetch.md` | `Timeout 15 seconds` 句 |
| B3 | `tool-git.md` | `push / fetch / pull` 行 |
| B4 | `tool-apply-patch.md` | `@@` 定位条 |
| B5 | `tool-browser.md` | `close` 动作行 + Session and errors 段 |
| B6 | `tool-grep.md` | Notes 的 `Binary and unreadable …` 行 |
| B7 | `tool-git-read.md` | 首句 + `checkpoint` 行 |
| C1 | `tool-batch.md` · `tool-batch-eng-designer.md` · `tool-batch-eng-coder.md` · `tool-batch-review.md` | 首句（`tool-batch.md`）+ 四处 `append` bullet 的 `one writer` 分句（见 C1 段） |
| C2 | `tool-doc-graph.md` | 第 2 段（one parser） |
| C3 | `tool-ledger.md` | Reserved pointer 条 |
| C4 | `tool-team-ledger.md` | `update` 条前半 |
| C5 | `tool-team-ledger.md` | `update` 条的迁移枚举 |
| C6 | `tool-operations.md` | 路由表 `delete` 行 |
| C7 | `tool-manifest.md` | 报错字面段 |

**不动**：`aliases:` 行、`.mjs` 实现与任何 schema 参数描述、§1。本批只改 `thincoder-core/prompts/knowledge/` 的提示词正文——按 §1「权威口径」，这一面是代码制品，走产品面与令牌门、由实施席落盘；本批不新增源档与单测档，故机读清单（源 ∥ 单测）为空，无分拆义务。

### 关键决策

- **A2 两条路都走**。只写「代表性举例」而不给完整清单所在，读者仍不知道还有什么被剪；只给清单而不点明是举例，句子仍读成「就这六项」。理由：这六项是 42 项的子集，两句话才能同时说清「不止这些」与「去哪儿看」。
- **B7 改文字，不改行为**。`checkpoint list` 的清理是设计有意的（`isReadonlyAction` 注释写明保留只读分类的理由），档首那句绝对式才是错的。理由：把删除行为去掉等于改产品面，不在本批写面内。
- **C5 补全枚举，不改成指针**。团队账与本地账是两个独立账本，只读 `tool-team-ledger.md` 的人不必然手边有 `tool-ledger.md`。理由：现写的错是「same as the local ledger」配一份短表，两边都在同一句里，补全最省读者一跳。
- **C1 保留首句结构，加一支**。首句是读者对写入面的第一印象；把 `append` 的完成词行为写成例外，比抹掉 `status` 的作用更贴近机制。

### 验收对照（对 §1 四条）

| §1 条 | 落法 | 判定人 |
|---|---|---|
| 1 每条给代码原句 + 位置与目标文字 | 17 条各带「代码原句（含函数或注释块名）」与「目标文字」 | 评审席与主 agent 读本段 |
| 2 落盘后逐条 read 回确认 | 由实施轮在 §5 记逐条回读 | 父代理收口时读 §5 |
| 3 `doc_check` PASS | 本段每次写入都经机检门，回执逐次为 PASS | 父代理复跑一次 `gate` |
| 4 各档「改前 → 改后」字符数 | 改前读数见下节；改后由实施轮用同一条命令测并记 §5 | 父代理比对两处读数 |

### 未解项与上抛

- **A1 的档名枚举（已裁）**：盘上带该句的是三份 `tool-batch-*.md`，`tool-subagent.md` 无此句。主 agent 已据此改 §1 的 A1 行，本段落笔与改后的 §1 一致。
- **[上抛·知会] 团队账服务端判断未经一手核实**：C4 的「至少一个字段」与 C5 的服务端迁移边，本仓只有客户端（`team-ledger.mjs`），服务端代码不在可读范围内。两处目标文字只写客户端能证明的部分，服务端一侧标 `unverified`。
- **A–C 与 D–F 两段都在本记录 §2 内**：A–C 是本段上文，D–F 是「第二批 · D–F」一段，两段同一次送评审。

### 读数（改前字符数）

量法（可复跑，改后由实施轮用同一条命令再测并记 §5）：
- 脚本：逐档 `readFileSync(path, "utf8").length`，`base = thincoder-core/prompts/knowledge/`。尺子 = 解码后字符数（CJK 各计 1），与 `#2613` 的读法同尺。
- 命令（node，`execute` 面）：对下表 18 个档名逐个 `readFileSync(base + name + ".md", "utf8").length` 并累加。

| 档 | 改前 | 本批触及的条目 |
|---|---|---|
| `tool-batch-eng-designer.md` | 1776 | A1 |
| `tool-batch-eng-coder.md` | 1832 | A1 |
| `tool-batch-review.md` | 1807 | A1 |
| `tool-glob.md` | 1730 | A2 |
| `tool-grep.md` | 1851 | A2 · B6 |
| `tool-doc-graph-read.md` | 1818 | A3 |
| `tool-write.md` | 418 | B1 |
| `tool-fetch.md` | 1010 | B2 |
| `tool-git.md` | 3397 | B3 |
| `tool-apply-patch.md` | 1890 | B4 |
| `tool-browser.md` | 7730 | B5 |
| `tool-git-read.md` | 1553 | B7 |
| `tool-batch.md` | 16144 | C1 |
| `tool-doc-graph.md` | 5837 | C2 |
| `tool-ledger.md` | 8071 | C3 |
| `tool-team-ledger.md` | 1835 | C4 · C5 |
| `tool-operations.md` | 8381 | C6 |
| `tool-manifest.md` | 5100 | C7 |
| 合计 | 72180 | 18 档 |

**性质**：累计读数，非逐条增量。承两条的档：`tool-grep.md`（A2 · B6）· `tool-team-ledger.md`（C4 · C5）；C1 横跨四份——`tool-batch.md` 的首句加它的 `append` bullet，另三份 `tool-batch-*.md` 各一处 `append` bullet。故档数仍是下表 18 行，条目仍是 17 条。

## 第二批 · D–F（5 条）

**范围**：§1 的 D1 · E1 · E2 · E3 · F1。A–C 17 条已在上一段交齐，本段不重写。落点仍是 `thincoder-core/prompts/knowledge/` 的产品面文字（`tool-delete.md` · `normal-coding-workflow.md` · `normal-work-management.md` · `documentation-evaluation.md`），规则本体不变。

### E1 · `tool-delete.md` 的 `bash` 指引与 `tool-bash.md` 对立

**现写**，在 `tool-delete.md` 的「Refuses to delete git-tracked files」段：

> 「Refuses to delete git-tracked files as a safety measure - a tracked file should be edited, or removed through `bash` with the user's explicit confirmation.」

**对照面**，在 `tool-bash.md` Notes 末条：

> 「- NEVER use bash to write or modify files (echo/sed/printf > file, cat << EOF, etc.). Use write/edit/insert_after/apply_patch instead — they handle encoding, escaping, and EOL conventions correctly.」

**结论**：两条不能同真。`bash` 档的 NEVER 是写面安全边界，E1 裁定改 `tool-delete.md`——删文件不经 `bash`。`delete` 本档 Notes 已写明 tracked 档要 `force: true` 且用户另行确认，故目标文字只说「要走哪条路」，不改既有 Notes。

**目标文字**（替换该段）：

> 「Refuses to delete git-tracked files as a safety measure — a tracked file needs `force: true` plus the user's separate confirmation. `git rm` is not a way to delete one: it runs `git rm --cached`, so the file is only untracked and stays on disk. Never remove a file through `bash`: that tool's own doc says NEVER use bash to write or modify files.」（末两句的代码依据见「修复轮 2」第 2 条）

### E2 · 「大小不改流程」与需求档 F2 三档并存

**现写一**，在 `normal-coding-workflow.md` 的「No size-based form exists」条

> 「- **No size-based form exists**: neither the design doc nor any other step shortens with the task's size.」

**现写二**，在 `normal-work-management.md` 的「Record opening trigger」条

> 「**Record opening trigger = any delivery** — a delivery opens a record whatever its size; diagnostics ∥ read-only probes that end in a delivered answer are deliveries too, and the zero-chain exemption is retired.」

**需求档原句**，所在 = `docs/core/requirements/NORMAL-MODE.md` §5.2 F2「任务分档」：

> 「complex（3+ 步 / 新功能）：读文档→需求→设计→开发→测试，写设计档 + `task` + 台账条目（跨会话持久）；medium（2-3 步 / 重构）：读文档→计划→改→更新所属文档 + `task`；small（错字 / 一行修）：读文档→改→验证→更新所属文档 + `task`。分不清按 complex」

**需求档原句**，所在 = 同档 §5.6 工作管理衔接：

> 「① 与 §5.2 F2 ∥ F10 的衔接 = 建档触发 **complex 档**（3+ 步 / 新功能——中小改动：所属文档回填 + `task`）；」

**结论**：需求档写死三档，且建档触发只到 complex 档；两份知识面的「No size-based form exists」「zero-chain exemption is retired」正与它相反。按指令优先级（需求档高于提示词档）以需求档为准，方向是**放宽**。知识面档是自含的提示词面，不写档名引用——把三档本身写进去。

**目标文字一**（替换 `normal-coding-workflow.md` 那条）：

> 「- **Size picks the form, not the rigor**: a complex task (3+ steps, a new feature) runs the full 读文档 → 需求 → 设计 → 开发 → 测试 and leaves a design doc, a `task` and a ledger row; a medium one (2–3 steps, a refactor) runs 读文档 → 计划 → 改 → 更新所属文档 and leaves a `task`; a small one (a typo, a one-line fix) runs 读文档 → 改 → 验证 → 更新所属文档 and leaves a `task`. Not sure which ⇒ treat it as complex.」

**目标文字二**（替换 `normal-work-management.md` 那句）：

> 「**Record opening trigger = a complex delivery** — a task of 3+ steps or a new feature opens a record; a medium or small delivery back-fills the owning document and carries a `task` instead. A diagnostic or a read-only probe that ends in a delivered answer stays out of the record and the ledger.」

### E3 · `>1000 lines` 的行数门槛

**现写**，在 `normal-work-management.md` 的 Guardrails 条：

> 「- **Guardrails** (same judgment as engineering): a single record >1000 lines = an overrun signal ⇒ start a new batch; written content is not back-edited (a back-edit rewrites history); the deciding authority = the main agent; a subagent hitting the batch boundary ⇒ stop and bounce it back.」

**标准档原句**见下文「E3 的准绳」一节。**目标文字**（删掉行数门槛那半句，其余逐字保留）：

> 「- **Guardrails** (same judgment as engineering): written content is not back-edited (a back-edit rewrites history); the deciding authority = the main agent; a subagent hitting the batch boundary ⇒ stop and bounce it back.」

### F1 · 恢复 `documentation-evaluation.md` 被删的一句

**被删的原文**（`git diff 71084e43^..71084e43 -- thincoder-core/prompts/knowledge/documentation-evaluation.md` 逐字）：

> 「-    Remove anything retrieval could mistake for a current rule when it is not.」

**留下的原句**（同档第 10 条现文）：

> 「Test each sentence in isolation: if a reader would act on it as current although it is not, remove it.」

**结论**：两句的主语不同——被删的一句主语是「retrieval（检索会捞到什么）」，留下的一句主语是「a reader would act on it（读者会照做）」。查得到与做得到是两条规则，删那句不是压缩，是丢规则。本批恢复，不算压缩。

**目标文字**（在第 10 条「Test each sentence in isolation…」之前加回一行，其余不动）：

> 「10. Keep requirement and design docs in final-state form.
>     Remove anything retrieval could mistake for a current rule when it is not.
>     Test each sentence in isolation: if a reader would act on it as current although it is not, remove it.」

### D1 · 十一把入口工具的写门参数行（`ledger` 十一份 · `project` 十份）

**§3 第 8 条的更正（2026-11-21）**：`ssh` 的 schema 不带 `project`，故它只写 `ledger` 一行。三处代码逐字：

- `thincoder-core/tools/ssh.mjs` 的 `parameters.properties` 只到 `protocol` 与 `ledger`，`ledger` 条 = `LEDGER_PARAM_DESC + "; only \`get\` needs one — \`put\` writes the remote host."`；全档 `project` 零命中。
- `test/integration/tool-description-tiers.test.mjs`（仓根 `test/`，不是评审给的 `thincoder-core/test/`）的 `PROJECT_KEY_TOOLS` 注释「它不带 `project` 键：十一把都带 `ledger`，带本地定位参数的十把带 `project`。」与其下 `const PROJECT_KEY_TOOLS = Object.keys(WRITE_GATE_TOOLS).filter((name) => name !== "ssh")`。
- 同档 `LEDGER_SUFFIX_SENTENCE_CAP = { ssh: 1, memory: 3 }`，且 `assert.equal("project" in schemaOf(body, "ssh").properties, false, "ssh 不带 project 键（写门只按 get 判）")`。

因此本条的计数是**十一把 `ledger`、其中十把另带 `project`**；`ssh` 的 `ledger` 差异只一句（身份句之外一句，正好等于 `LEDGER_SUFFIX_SENTENCE_CAP.ssh`）。

**§1 的裁定**（D1 行，16:4x 改后）：「**裁定：参数面写身份句与工具差异，完整规则留 `discipline-engineering.md`。**」理由写在同处：「我第一版主张「都不写」（错：模型不知道要传号，写入必被拒），第二版被执行成「把完整规则抄进十一份」（也错：违反单源）」。权威口径 = 「工具描述的权威其实是代码。」

**枚举对齐**：§1 的 D1 行点的是六份 schema 加 `ssh`，代码里的**入口集是十一把**——写盘七件（`write` · `edit` · `insert_after` · `apply_patch` · `delete` · `hashline_edit` · `file_ops`）、命令两件（`bash` · `execute`）、`memory` 与 `ssh`。本段按十一把落，§1 的六份是它的子集，不是另一份名单。

**代码原句**，所在 = `thincoder-core/tools/write-gate-params.mjs` 的档头注释：

```js
 * 两条身份句只答「这一笔该传什么」；完整口径（哪一档生效 ∥ 哪些工具必带 ∥ 缺什么怎么被拒）只讲一次，
 * 在 `prompts/discipline-engineering.md` 的写门参数一节。参数行不重述它：每个入口工具各带一份近乎逐字的
 * 副本，改一处口径要改每一处，漏一处就是两套规则在跑。
```
```js
// 描述单源：入口集十一把工具的 `parameters.properties.ledger` 共用下面这一条。
```

**代码原句**，所在 = 同档常量 `LEDGER_PARAM_DESC`：

```js
export const LEDGER_PARAM_DESC = 'In-flight ledger row this call serves: `"#N"` or `"N"`'
```

**纪律档原句**，所在 = `prompts/discipline-engineering.md` §「Write-gate parameters (`ledger` ∥ `project`)」：

> 「Bind every parent-side project write to the in-flight ledger row it serves.
> Keep the complete rule here; tool parameter rows carry only identity and tool-specific differences.」

**盘面核对**（三份逐字读过参数面，取样本证明「未列」这件事是真的，不是引用 §1）：

- `tool-write.md`：「Parameters: / - path (required): File path (relative to cwd or absolute) / - content (required): Full content to write」——无 `ledger`、无 `project`。
- `tool-delete.md`：参数只有 `path` 与 `force`。
- `tool-bash.md`：参数只有 `command` / `timeout` / `filter` / `async`。
- `tool-ssh.md`：参数表末条是 `- protocol: put / get — …`，其上没有 `ledger` 行、也没有 `project` 行——`ledger` 要补，`project` 不得补。

**结论**：**写进参数面**（主 agent 15:36 撤销原倾向，权威口径 = 用户「工具描述的权威其实是代码」）。

上面那段代码注释读的是「schema 参数行」这一层：它说身份句单源、口径单源，都没错。**被它说中的对象不是知识面档**——知识面正文经 `shared.mjs` 的 `expandToolDescription` **替换掉 schema 描述里的那一行**，它是模型读到的工具同一条描述的另一段，不是第三份文档。同一句话写在 schema 里还是写在知识面正文里，模型读到的是同一处；而在知识面正文里缺了它，模型就不知道有这个参数——缺号写入被拒 ⇒ 「照文档写必失败」，正是本批要消灭的那一类。

**口径纪律**（对 §1「权威口径」四条，逐条对齐，不压成一行）：

1. **权威 = 代码**（用户 15:36「工具描述的权威其实是代码。」15:38「对，工具描述不是文档，是代码。」）：本条每一行都以 `ssh.mjs`／`write-gate-params.mjs` 的 schema 与 `test/integration/tool-description-tiers.test.mjs` 的断言为准；档写什么、写几句，答的是代码事实，不是文风。
2. **校验 = 机器可断言，不是人读**：`ledger` 十一行、`project` 十行、`ssh` 无 `project`，都由「机器可断言的验收」一节的脚本从盘上数出来；读回只作补充。
3. **变更面 = 产品面**：这十一份是提示词正文，走产品面与令牌门、由实施席落盘；本席只写 §2 与设计，不写 `.mjs` 与 schema 参数描述。
4. **纪律仍然有效，而且是这一条把十一份副本裁下来的**：「同一规则不重述」对知识面同样成立——完整口径只在 `discipline-engineering.md` 的写门参数节讲一次。`CLI 50-5` 只断言 schema 的 `properties`，管不到知识面正文，所以它挡不住重述；那不等于重述被允许。故事实面（参数名与它替什么服务）十一份都写，口径面（哪一档生效 ∥ 哪些工具必带 ∥ 缺什么怎么被拒）不写进参数行。依据见「修复轮 2」第 5 条。

**统一两条**（`ledger` 十一份共用，逐字；`project` 十份共用——`ssh` 不写这一行）：

> - `ledger`: the in-flight ledger row this call serves — `"#N"` or `"N"`.
> - `project`: the project root holding `PROJECT-MANIFEST.json` (absolute or cwd-relative).

**逐工具差异**（只在差异处加一句，各档自己写自己的）：

| 档 | 差异句 |
|---|---|
| `tool-bash.md` | 「`bash` has no locating parameter of its own, and `project` does not change where the command runs.」 |
| `tool-execute.md` | 两条身份句之后一条 2 空格续行：「`project` is asked for only where the engineering write gate applies, and only when the call passes no `workdir`.」（依据见「修复轮 3」第 2 条） |
| `tool-memory.md` | 无差异，只写两条身份句。三句式差异段已删，理由见「修复轮 3」第 5 条（它是 `LEDGER_PARAM_DESC_MEMORY` 的第二份） |
| `tool-ssh.md` | **无 `project` 行**（该工具 schema 不带此键）；差异并入 `ledger` 行内一句：「`ledger` is needed on `get` only — `get` writes into the project, `put` writes the remote host.」 |
| 其余七份（`write` · `edit` · `insert_after` · `apply_patch` · `delete` · `hashline_edit` · `file_ops`） | 无差异，只写统一两条（`ledger` + `project`）。 |

**落点**（十份档各两行、`tool-ssh.md` 只一行，逐档指出插在哪）：

| 档 | 插入点（以档内既有字句为准） |
|---|---|
| `tool-write.md` | 参数表末条 `- content (required): Full content to write` 之后 |
| `tool-delete.md` | 参数表末条 force 条（「allow deleting git-tracked files (default false)」）之后 |
| `tool-apply-patch.md` | 参数表 `- patch (required): …` 之后 |
| `tool-file-ops.md` | 参数表末条 `- dest (required): destination path` 之后 |
| `tool-hashline-edit.md` | 参数表末条 `- new_content (required): …` 之后 |
| `tool-insert-after.md` | 参数表末条（`after_regex` 条）之后 |
| `tool-edit.md` | 本档无参数表 ⇒ 标题写 `Write-gate parameters:`，其下两条身份句（裸名），插在「Per-entry shape and targeting are in the schema.」那段之后 |
| `tool-bash.md` | 参数表末条 `- async: …` 之后 |
| `tool-execute.md` | 本档无参数表 ⇒ 标题写 `Write-gate parameters:`，其下两条身份句 + 一条 `project` 续行 |
| `tool-memory.md` | 本档无参数表 ⇒ 标题写 `Write-gate parameters:`，其下两条身份句，插在 `The action picks the operation:` 清单之后的 `Layer =` 段之前 |
| `tool-ssh.md` | 参数表末条 `- protocol: …` 之后，**只加 `ledger` 一行；不补 `project`** |

**三档的目标文字（必修 2，逐字）**：`tool-edit.md` · `tool-execute.md` · `tool-memory.md` 各把标题行 `Parameters:` 换成 `Write-gate parameters:`。

标题行以下逐字不动：两条身份句、`tool-execute.md` 的 `project` 2 空格续行、`tool-memory.md` 标题之后的 `Layer =` 段。

**为什么是换标题**：这三档的 `Parameters:` 底下只有 `ledger` / `project`，同目录另八档同一标题引出的是该工具的完整参数表（`- path (required): …` 一路列到底）。同名标题两种含义，读者会把这两条当成该工具的全部参数。换标题即把范围写进名字，不增删参数、不动 schema。

**本条的盘面改动 = 十一份档各加 `ledger` 一行，其中十份（除 `ssh`）各另加 `project` 一行**（`memory`／`bash`／`execute` 另带差异句，`ssh` 的差异句并入 `ledger` 行内）。**A2 与 D1 无交集**：A2 落 `tool-glob.md` 与 `tool-grep.md`，D1 落另外十一份。

### E3 的准绳（补上 E3 引的那句）

**标准档原句**，所在 = `docs/core/standards/CODE-TIER.md` §1：

> 「对象是源代码文件和测试文件，不是文档。需求、设计、批次和其他文档没有行数拆分义务。」

> 「文档长度可以作为阅读时的观察，但不触发本档的任何拆分判据。」

**结论**：标准档把拆分判据的对象划死在代码与测试文件，批档的行数只是观察。`normal-work-management.md` 的「>1000 lines … ⇒ start a new batch」是同一件事上的相反规则，且它是提示词档、标准档是高一级的准绳，故删。

### 回头自检 A–C（承主 agent 的「交付后回头自检」）

用本段同一套判据重扫上一段 17 条，找「判据在没注意处松了」的地方。

- **A2 的「42 项」是量出来的，不是引来的**：按 `export const SKIP_DIRS = new Set([` 块取双引号字符串计数，得 `42`（命令见下节读数）。§2 上一段把 42 写成了读数而未给量法，本段补上。
- **B1／B2／B4／B6／B7 的绝对式**：上一段每条都给了代码原句并读到分支为止（B1 读到 `case "write"` 与 `case "commit"` 两支，B7 读到 `deleteCheckpointsForCwd` 的 `rm` 行），没有停在 grep 命中。
- **一处松的**：上一段 A1 写「批档状态行词表出现在三份 `tool-batch-*.md` … 与 `tool-batch.md`」，`tool-batch.md` 那一半当时**没有逐字读过**，是从 `batch` 工具自身描述推的。本段不重复该判断，A1 的可执行结论（三份档补 `进行中`）不依赖它。这条记在此，供评审席核对。

### 读数（本批第二批的改前字符数）

量法（可复跑；尺子 = 解码后字符数，CJK 各计 1，与上一段同尺）：`readFileSync(path,"utf8").length`，`base = thincoder-core/prompts/knowledge/`。同一条命令先跑了 A2 的名单计数。

| 档 | 改前 | 本批触及 |
|---|---|---|
| `tool-delete.md` | 1243 | E1 |
| `normal-coding-workflow.md` | 13002 | E2 |
| `normal-work-management.md` | 6531 | E2 · E3 |
| `documentation-evaluation.md` | 3628 | F1 |

**命令输出原文**：`tool-delete.md 1243` / `normal-coding-workflow.md 13002` / `normal-work-management.md 6531` / `documentation-evaluation.md 3628` / `SKIP_DIRS entries = 42`。

**性质**：逐档绝对值，非增量；改后由实施轮用同一条命令测并记 §5。

### 未解项与上抛（第二批）

- **[上抛·待裁] F1 的「把 §2 里当初判它重复的依据改对」落在另一份批档**：那句重复判断写在 `docs/batches/2026-11-21-knowledge-desc-slim-5.md` 的 §2 里，那份记录不是本 spawn 绑定的批档，`batch` 笔写不到它（工具只认绑定的这一份）。本段能做的两件事已做：给出被删原句的逐字原文与「主语不同」的判据。那一份的 §2 由谁改，请主 agent 裁。
- **[上抛·知会] 同一条规则在 `persona-engineering.md` 还有一份**：`E3` 的删除面是 `normal-work-management.md`（§1 写死的范围）。同一批还说「Start a new batch when one record exceeds 1000 lines.」，与 `CODE-TIER.md` §1 同一处相反。它在 E3 的写面之外，本批不动，列此供主 agent 决定是否归批。
- **[上抛·知会] C4／C5 的服务端一侧仍 `unverified`**：与上一段的标注一致，本段未新增服务端断言。

### 读数（D1 的十一份档，改前字符数）

同尺同命令（`readFileSync(path,"utf8").length`，`base = thincoder-core/prompts/knowledge/`）：

| 档 | 改前 | 档 | 改前 |
|---|---|---|---|
| `tool-write.md` | 418 | `tool-bash.md` | 2849 |
| `tool-edit.md` | 3347 | `tool-execute.md` | 1567 |
| `tool-insert-after.md` | 1388 | `tool-memory.md` | 1928 |
| `tool-apply-patch.md` | 1890 | `tool-ssh.md` | 7995 |
| `tool-delete.md` | 1243 | `tool-file-ops.md` | 809 |
| `tool-hashline-edit.md` | 1182 | **合计** | **24616** |

**命令输出原文**：`tool-write.md 418` / `tool-edit.md 3347` / `tool-insert-after.md 1388` / `tool-apply-patch.md 1890` / `tool-delete.md 1243` / `tool-hashline-edit.md 1182` / `tool-file-ops.md 809` / `tool-bash.md 2849` / `tool-execute.md 1567` / `tool-memory.md 1928` / `tool-ssh.md 7995` / `TOTAL 24616`。

### 验收对照（第二批五条，对 §1 四条）

| §1 条 | 落法 |
|---|---|
| 1 每条给代码原句 + 位置与目标文字 | E1／E2／E3／F1 各带「现写逐字 → 准绳原句 → 结论 → 目标文字」；D1 给决定 + 统一两条 + 逐档差异 + 落点表 |
| 2 落盘后逐条 read 回确认 | 由实施轮在 §5 记逐条回读，十一份 D1 档逐份回读 |
| 3 `doc_check` PASS | 本段四次写入的机检门回执逐次为 PASS |
| 4 各档「改前 → 改后」字符数 | 改前读数见上表；改后由实施轮用同一条命令测并记 §5 |

### 未解项与上抛（第二批补充）

- **[上抛·知会] 两处代码侧描述串自身写错，按 15:36 口径属另案**：`batch.mjs` 的 `value` 参数描述缺一项、`manifest.mjs` 文件头注释写 16 个节点实为 15。本批边界是「不动 `.mjs` 实现与 schema 参数描述」，故不在本批写面，列此交主 agent 决定归批。
- **[上抛·知会] 自检发现的一处判据松点已写明**（见上文「回头自检 A–C」第三条）：上一段 A1 对 `tool-batch.md` 的那半句是推的、未逐字读过。本段没有据此写任何目标文字。

## 修复轮 1（对 §3 第 1–7 条）

**范围**：§3 的七条按号修，不改方向、不起新语义。落盘目标文字仍是 `thincoder-core/prompts/knowledge/` 的正文（按 §1「权威口径」= 代码制品），由实施席写；本段只改 §2。

### 勘察证据（对 §3 第 4 条）

- **库内检索**（`doc_search`，查询原文「工具描述知识面 prompts/knowledge 与代码一致 逐行判 300 字符」）→ 命中 `docs/core/design/PROMPT-SYSTEM.md` §1「资源与加载」·§3「知识主题目录」·§6「knowledge 工具」·§8「内容归属」，以及 `docs/core/requirements/PROMPT-SYSTEM.md` §5「知识主题与单源」·§6「knowledge 工具」。相关结论：`prompts/knowledge` 是完整档与 `knowledge` 工具共享的同一份正文，`tool-*` 是工具描述被拆出的展开面 ⇒ 改这一面就是改代码制品，与 §1「权威口径」同向。
- **代码坐标逐个读到底**（不是 grep 命中）——写盘与命令面：`skip-dirs.mjs` 的 `SKIP_DIRS` · `tools/search.mjs` 的 `walkFiles` ∥ `grepTool` · `tools/write-path.mjs` 的 `defaultPath`（`write` ∥ `commit` ∥ `rmdir` 三支）· `tools/web.mjs` 的 `FETCH_TIMEOUT` 与两条搜索腿 · `tools/git.mjs` 的 `push`／`fetch`／`pull`／`ls-remote` 分支 · `tools/git-ext.mjs` 的 `validateRef` · `tools/patch.mjs` 的 hunk 拒判 · `browser/session.mjs` 的 `closeSession`／`releaseUser`。
- **同批另一半坐标**——批次、台账与图谱面：`tools/git-checkpoint.mjs` 的 `executeCheckpointAction`／`lazyClearIfCommitted` · `git/checkpoint.mjs` 的 `deleteCheckpointsForCwd` · `agent-tools/batch-skeleton.mjs` 的 `statusDonePlan`／`sectionContentState` · `ledger-write-ops.mjs` 的 `assertReservedPointer` · `team-ledger.mjs` 的 `ACTION_SPECS.update` ∥ `execute` · `tools/write-gate-params.mjs` 的 `LEDGER_PARAM_DESC` · `doc-graph.mjs` 的 `scanDocGraph`／`projectItems` ∥ `doc-graph/anchors.mjs` 的 `checkAnchors` · `agent-tools/manifest.mjs` 的 `refuse` 与三处缺参报文。
- **测试面**（grep `prompts/knowledge` → `test/`）：命中 `test/rtm/tooling.md` 的故事 50-4 行，其断言是「展开面正文逐字等于 `prompts/knowledge/tool-bash.md` 的正文」；本批正文的另一个消费面是 `CLI 50-1` 的反向断言，判法见「集成 delta」段。
- **旧句字面扫描**：§2 各条的旧句在 `test/` 取字面 grep 全部零命中——`skipped silently` ∥ `releases only this instance` ∥ `space-separated for multiple` ∥ `Nothing here writes` ∥ `The file is atomic` ∥ `Skips node_modules` ∥ `one parser, two consumers`。
- **新名核查**：`已查无`——本批不新增机制名、组件、端点或标签，被改的每一句都有盘上坐标（现写句 + 代码原句）。唯一新起的是标题 `Write-gate parameters:`，它取盘上既有节名，登记见 D1 段「标题规则」。

### 集成 delta（对 `test/RTM.md`，对 §3 第 1 条）

- **改写：无 · 删除：无 · 新增：无。**
- **依据**：本批只改 `thincoder-core/prompts/knowledge/` 的提示词正文，不改任何 `.mjs` 行为。盘上引用这批正文的用例有两处，逐条判过：
  - 故事 50-4（`test/integration/tool-description-tiers.test.mjs`）：断言展开面正文逐字等于档正文，运行时读同一份档，正文增行后仍相等，业务可观察结果不变。
  - **`CLI 50-1 mode command changes the next real request, narrows three injections and survives slot restore`（`test/integration/tiny-mode.test.mjs`）是反向断言，依赖正文内容**：`assert.ok(!tiny.system.includes(topic.title), …)` 与 `assert.ok(!tiny.system.includes(loadKnowledgeTopic(topic.id).trim()), …)`，同档注释「判据不拿一条小节标题替全体主题：逐个主题标题与整段正文都断，别的主题正文留着也会撞红」。判它不变的理由 = 这两条比的是**极简档 system 装配面**与**整份主题正文**：本批改的是 30 份正文内部的行，标题不动；一份正文要整段落进 system 才撞红，而这批文件从不参与 system 装配——工具描述只在 `expandToolDescription` 上出现，知识正文只在 `knowledge get` 上取回。故两条仍绿。
  - 评审 `#88` 第 9 条给的路径是 `thincoder-core/test/integration/…`，实际路径是仓根 `test/integration/…`；本轮按实际路径逐字读过。
- **相关但不变的三条**：CLI 27「状态行由工具置位，不另调 status」——C1 只改文字，被动置位机制没动；CLI 34「多实例共用一个浏览器（首开末关 · 用者计数）」——B5 只改文字；CLI 12「写盘与跑命令都要报它替哪条台账行服务」——D1 把已有参数写进参数面，准入面一字没动（`ssh` 只加 `ledger`，其 schema 不改）。
- **隐藏断言（对 §3 第 11 条）**：`CLI 50-1` 那两条是**过宽断言**——探针是主题标题与整段正文，语料里任何一份正文整体出现在极简档 system 里就红，与本批改没改它无关。这类断言未在 `test/RTM.md` 登记为「内容耦合」，语料一侧一动就会变红而看不出出处。本批不动它（改动面在正文内的行，理由见上），列此供主 agent 决定是否登记。
- **不新增用例**：无既有用例的业务可观察断言改变，本批不引入新业务场景或生产问题，属「按代码校正描述文字」，不构成集成用例的立项条件。
- **Lead（交主 agent 决定是否归批）**：集成集规模读数（设计时取，可复跑）——`test/integration/` 的 `test(` 调用 236 条、74 档；`test/rtm/*.md` 形如 `| <编号>-<序号> |` 的用例行 224 条。两条同尺不同网，都高于 ≈50–100 窗口，且都是本批之前既有；本批不动集成集规模。

### 机器可断言的验收（对 §3 第 5 条，改后由实施席跑并记 §5）

§1 第 2 条的「逐条 read 回确认」照办；本节补 §1「权威口径」要的机器面。读数不符即视为未落盘。

**只靠回读的余项（对 §3 第 10 条）**：A3／B1–B7／C1–C3／C6／C7／E1–E3／F1 的目标文字没有机器断言——它们是散文，判据是实施席落盘后逐条 read 回、与本段「目标文字」逐字对上。本节四段脚本只覆盖 A1 的 `进行中` 与完成词、A2 的举例句与单源坐标、C4 ∥ C5 的客户端断言与迁移边、D1 的参数字面。收口时据此知道哪些条只被读过、没被跑过。

**A1** —— 三份档的状态行词表各两项（预期三行 `true true`）：

```js
const fs = await import("node:fs")
const k = "thincoder-core/prompts/knowledge/"
for (const [f, done] of [["tool-batch-eng-designer.md","设计完成"],["tool-batch-eng-coder.md","实施完成"],["tool-batch-review.md","评审通过"]]) {
  const line = fs.readFileSync(k + f, "utf8").split("\n").find((l) => l.includes("`status` — `value` carries"))
  console.log(f, "进行中:", line.includes("进行中"), done + ":", line.includes(done))
}
```

**A2** —— 名单实数与两档点名单源（预期 `SKIP_DIRS = 42`，之后两行 `true true`）：

```js
const fs = await import("node:fs")
const src = fs.readFileSync("thincoder-core/skip-dirs.mjs", "utf8")
console.log("SKIP_DIRS =", (src.match(/export const SKIP_DIRS = new Set\(\[([\s\S]*?)\]\)/)[1].match(/"[^"]+"/g) || []).length)
for (const f of ["tool-glob.md", "tool-grep.md"]) {
  const t = fs.readFileSync("thincoder-core/prompts/knowledge/" + f, "utf8")
  console.log(f, "举例句:", t.includes("are examples, not the list"), "单源坐标:", t.includes("skip-dirs.mjs"))
}
```

**C4** —— 客户端只判 `id`（改后跑）：

```js
const fs = await import("node:fs")
const code = fs.readFileSync("thincoder-core/team-ledger.mjs", "utf8")
console.log("required [id] =", /update:\s*\{[\s\S]*?required:\s*\["id"\]/.test(code))
```

预期：`required [id] = true`。**C5 的迁移边判据改到这里之外**——双向脚本见「修复轮 2」第 4 条，按 `ledger-db.mjs` 的 `ALLOWED_MIGRATIONS` 逐边比对，正反两个方向都判。

**D1 —— 形规则：先说「哪个形状算对」**

两条写门行取**本档参数块的形**：本档块里的参数名是裸名（`- path (required):`），这两行也写裸名 `- ledger:`／`- project:`；块里的名字套反引号（`` - `path` (required): ``），这两行也套反引号。

**没有全局的「对」**：`write` · `apply-patch` · `bash` · `file-ops` · `ssh` 与补标题的三档（`edit` · `execute` · `memory`）是裸名；`insert-after` · `delete` · `hashline-edit` 是反引号。

**同一档的两行不同形才算缺陷**——两种形并存不是缺陷；判据按档判，不按一种形判十一档。

**D1 —— 标题规则：`Parameters:` 只给完整参数表**

块里装着本工具的完整参数表 ⇒ 标题 `Parameters:`。块里只有这两条写门参数 ⇒ 标题 `Write-gate parameters:`，不叫 `Parameters:`。

后一个名字取盘上既有节名：`existing: thincoder-core/prompts/discipline-engineering.md · name: "Write-gate parameters (`ledger` ∥ `project`)" · consumers: 写门参数节标题`，不新增机制名。

**判据脚本**（按档判形，不按反引号判）：

```js
const fs = await import("node:fs")
const k = "thincoder-core/prompts/knowledge/"
const files = ["tool-write","tool-edit","tool-insert-after","tool-apply-patch","tool-delete","tool-hashline-edit",
  "tool-file-ops","tool-bash","tool-execute","tool-memory","tool-ssh"]
const row = /^- (`?)([A-Za-z_][A-Za-z0-9_]*)`?(\s*\([^)]*\))?:(.*)$/
let bad = 0
for (const f of files) {
  const lines = fs.readFileSync(k + f + ".md", "utf8").split("\n")
  const h = lines.findIndex((l) => l === "Parameters:" || l === "Write-gate parameters:")
  const heading = lines[h]
  const block = []
  for (let i = h + 1; i < lines.length && lines[i].trim() !== ""; i++) if (lines[i].startsWith("- ")) block.push(lines[i])
  const rows = block.map((l) => { const m = l.match(row); return { name: m[2], bq: m[1] === "`" } })
  const gate = rows.filter((r) => r.name === "ledger" || r.name === "project")
  const own = rows.length - gate.length
  const same = gate.length > 0 && gate.every((r) => r.bq === gate[0].bq)
  const ok = heading === "Parameters:" ? own > 0 : (own === 0 && gate.length === 2)
  if (!ok || !same) bad++
  console.log(f, "|", heading, "| 自有行", own, "| 写门行", gate.map((r) => (r.bq ? "`" : "") + r.name).join(","), "| 两行同形", same, "| 标题与内容相符", ok)
}
console.log("不符档数 =", bad)
```

从仓根（`D:\teamcode\thincoder`）跑。预期 `不符档数 = 0`；十一行里 `ledger` 各一行，`project` 除 `tool-ssh` 外各一行。

**改前读数**（本段落笔时盘上，同一脚本把 `k` 换成绝对路径跑，会话 cwd 是工作区根）：`不符档数 = 3`。

三档是 `tool-edit` · `tool-execute` · `tool-memory`，`Parameters:` 下 `自有行 0`；十一档 `两行同形 = true` 全过。这三档即必修 2 的落地对象，标题换成 `Write-gate parameters:` 后复跑应为 `0`。

**行宽 —— 尺子是 `doc_check`，不是 `length > 300`**

`doc_check` 对 `thincoder-core/prompts/` 逐行判，并把列表、表格、围栏整块排除——本批用它。

裸 `length > 300` 不是尺子：按它扫本批 30 档得 **45 行**，分布在 13 档。

分布读数：`tool-batch` 16 · `tool-ssh` 7 · `tool-ledger` 6 · `tool-manifest` 4 · `tool-doc-graph` 3 · `tool-apply-patch` 2 · 其余七档各 1。

这 45 行都在本批进批前就在盘上。按原句「预期只打印最后一行 `done`」复跑永远读到它们——判据与自己的预期对不上，那句判据失效。

本批的判据 = `doc_check({ mode: "gate", docs: [本批 30 档] })` 首行 `DOC-CHECK GATE: PASS`；§5 已记一次，父代理收口复跑。

### 落盘断行（对 §3 第 3 条）

**规则**：目标文字在 `prompts/knowledge/` 下按行落，每行 ≤ 300 字符——这是落地习惯，行的机器判据仍是 `doc_check`（见「机器可断言的验收」的「行宽」段）；断行只发生在子句边界，**不改一字**。下面五条按单行写会超 300（改前实测：B7b 313 · C3 311 · C1 355 · C7 388 · E2a 380），落地取下面的断行形——与上文目标文字同字，只有断行不同。

`tool-git-read.md` 的 `checkpoint` 行（B7b）：

```text
- checkpoint: snapshots — `checkpointAction` `list` (shows file tree) or `cat` (a file from the snapshot id); `checkpointId` for `cat`.
`list` first clears this project's snapshot directory when HEAD is newer than the newest snapshot,
so a `list` can remove files while adding none; `cat` does not take that path.
```

`tool-batch.md` 的首句（C1）：

```text
Each section has one author: `append` adds text at its end, `edit` rewrites its lines in place,
and `status` writes the status line — with one exception.
An `append` or `edit` that leaves content in §2 or §5 sets that section's done word in the same write
(`设计完成` / `实施完成`), so a writer who never calls `status` can still leave a completed section behind.
```

`tool-ledger.md` 的 Reserved pointer 条（C3）：

```text
It must be a project-relative path — no declared-repo prefix, no absolute path — must sit under this project's batch root,
and the record must not be on disk yet: any of the three failing is refused, naming the pointer and the legal form.
Once that record is on disk the marker is surplus and refused (drop it).
```

`tool-manifest.md` 的报错字面段（C7）：

```text
Refusals throw `manifest <action>: refused — …`; a missing parameter throws `manifest <action>: <param> is required …`,
and what follows takes that parameter's own form — a dash clause for `target`, a parenthetical for `key` and `value` —
so match on `is required`, not on the punctuation after it.
Both leave the disk unchanged; the written file reaches the project-state line next turn.
```

`normal-coding-workflow.md` 的尺寸条（E2a）：

```text
- **Size picks the form, not the rigor**: a complex task (3+ steps, a new feature) runs the full 读文档 → 需求 → 设计 → 开发 → 测试
and leaves a design doc, a `task` and a ledger row; a medium one (2–3 steps, a refactor) runs 读文档 → 计划 → 改 → 更新所属文档 and leaves a `task`;
a small one (a typo, a one-line fix) runs 读文档 → 改 → 验证 → 更新所属文档 and leaves a `task`.
Not sure which ⇒ treat it as complex.
```

其余各条按单行落地即不超（实测：A2 261 · A3 195 · B1 213 · B2 287 · B3 228 · B4 217 · B5a 214 · B5b 104 · B6 187 · B7a 180 · C2 177 · C4 250 · C5 245 · C6 94 · E1 279 · E2b 295 · E3 221 · D1 两条 175／219、四句差异 139／48／258／95）。

### 受影响文件与分档结论（本批写面 = 30 档提示词正文）

- **文件集（30 档，全部在 `thincoder-core/prompts/knowledge/` 下）**：A1 三份 `tool-batch-eng-designer.md` · `tool-batch-eng-coder.md` · `tool-batch-review.md`；A2 `tool-glob.md` · `tool-grep.md`；A3 `tool-doc-graph-read.md`；B1 `tool-write.md`；B2 `tool-fetch.md`；B3 `tool-git.md`；B4 `tool-apply-patch.md`；B5 `tool-browser.md`；B6 并入 `tool-grep.md`；B7 `tool-git-read.md`；C1 `tool-batch.md` 加 A1 的三份；C2 `tool-doc-graph.md`；C3 `tool-ledger.md`；C4 ∥ C5 `tool-team-ledger.md`；C6 `tool-operations.md`；C7 `tool-manifest.md`；E1 `tool-delete.md`；E2 ∥ E3 `normal-coding-workflow.md` · `normal-work-management.md`；F1 `documentation-evaluation.md`；D1 另加 `tool-edit.md` · `tool-insert-after.md` · `tool-hashline-edit.md` · `tool-file-ops.md` · `tool-bash.md` · `tool-execute.md` · `tool-memory.md` · `tool-ssh.md`。
- **分档结论**：这 30 档按 §1「权威口径」是代码制品，但**无分拆义务**——改前实跑：最长 100 行（`tool-operations.md`），30 档里没有一个超过 500 行，也没有单个函数的概念（提示词正文没有函数）。命令与读数见本节末。
- **不新增档、不动 `.mjs`**：故 §2 的机读清单（源 ∥ 单测）里没有「新建档」一行；`.mjs` 实现与 schema 参数描述不在本批写面。
- **本批的可执行检查**：提示词正文改动不产生单元测试档，反馈环 = 「机器可断言的验收（对 §3 第 5 条，改后由实施席跑并记 §5）」一节的四段命令加 `doc_check`；集成集 delta = 改写／删除／新增均为零，且 `CLI 50-4` 与 `CLI 50-1` 两条用例逐条判过「不变」（判据见「集成 delta（对 `test/RTM.md`，对 §3 第 1 条）」）——不是「无用例引用这批正文」。
- **读数（可复跑）**：对上面 30 档逐个 `readFileSync`，取 `split("\n").length` 与 `.length` → `files = 30 | total chars = 117649 | max lines = 100 at tool-operations | over500 = none`（改前读数，与两份「改前字符数」表同尺）。

## 修复轮 2（对 §5 上抛的五条）

**范围**：§5「需 §2 改动才能收口的五处」按号改。方向与 A–F 不变，不新增条目，不动 §1。依据全部取盘上代码与已落盘正文，逐条引在下面。

### 第 1 条 · E2 邻句矛盾

**现写**，在 `thincoder-core/prompts/knowledge/normal-coding-workflow.md` 同一节：
- 节标题：「### One process, whatever the task's size」
- 首条：「- **The four steps run for every task** — Requirements → Design → Development → Testing; the design doc = the board's design doc, located via the document map, and it carries the requirement entries, the affected surface and the criteria.」

**矛盾**：首条说四步对每个任务都跑；E2 落盘句说 medium 跑「读文档 → 计划 → 改 → 更新所属文档」、small 跑「读文档 → 改 → 验证 → 更新所属文档」。两条在一节里不能同真。

**改哪一半**：E2 的方向由需求档 `NORMAL-MODE.md` §5.2 F2／§5.6 定死（§1 E2 行已裁），故改节标题与首条；E2 落盘句逐字不动。

**目标文字**（替换那两行）：

```text
### One process, sized depth
- **One process, sized depth** — every task starts by reading the docs and ends by updating the owning document,
so the frame is the same for every size. What the size changes is how much of the middle gets written down:
the full sequence (requirement entries, a design doc, criteria, a ledger row) is the complex form, and medium
and small collapse steps without dropping the discipline. The three forms are spelled out below.
```

**判据**（回读，人读）：同一节里不再有「四步对每个任务都跑」与「medium／small 走别的序列」并存的读法；E2 落盘句逐字未动。

### 第 2 条 · E1 的 `git rm` 说法不实

**代码原句**，所在 = `thincoder-core/tools/git.mjs` 的 `case "rm"`：

```js
         const r = await runGitStrict(ctx.cwd, ["rm", "--cached", "-r", "--", ...paths])
         return r.ok ? truncate(r.out || `Untracked ${paths.join(" ")} (kept on disk)`) : truncate(`git rm failed: ${r.err || r.out}`)
```

`git rm` 恒带 `--cached`，只脱管；回执自己写明 `kept on disk`。

**目标文字**（替换 `tool-delete.md` 该段）：

```text
Refuses to delete git-tracked files as a safety measure — a tracked file needs `force: true` plus the user's separate confirmation.
`git rm` is not a way to delete one: it runs `git rm --cached`, so the file is only untracked and stays on disk.
Never remove a file through `bash`: that tool's own doc says NEVER use bash to write or modify files.
```

### 第 3 条 · D1 的 `memory` 末句强于代码

**代码原句**，所在 = `thincoder-core/agent/write-gate-ledger.mjs`：

```js
function ledgerGateApplies(toolName, tool, args) {
  if (toolName === "memory") return memoryTargetsProjectLayer(args)
```
```js
   if (!ledgerGateApplies(name, tool, args)) return null // 只读 action ∥ 不写项目内档的枚举值 ⇒ 不要号
```

**代码原句**，所在 = `thincoder-core/memory/memory-tool.mjs` 的 `parameters`：注释「项目声明面（决策 40）：本工具无定位参数 ⇒ 落 project 层的写型 action 只能靠声明。」与其下 `project: { type: "string", description: PROJECT_PARAM_DESC },`；同块 `required: ["action"]`——`project` 不在 required 里。

**目标文字**：当时定的是三段差异句，已被「修复轮 3」第 5 条撤销——那三段是 `LEDGER_PARAM_DESC_MEMORY` 的第二份，盘上只留两条身份句。

本条的代码依据（`memoryTargetsProjectLayer` 只在 project 层要号）仍然成立；`tool-memory.md` 的落地面见 D1 段「逐工具差异」该行。

### 第 4 条 · C5 的 `已废弃` 支与单向判据

**代码原句**，所在 = `thincoder-core/ledger-db.mjs` 的 `ALLOWED_MIGRATIONS`：

```js
export const ALLOWED_MIGRATIONS = {
  "待讨论": ["待设计", "在途", "已废弃"],
  "待设计": ["在途", "已废弃"],
  "在途": ["待核销", "待讨论", "已废弃"],
  "待核销": ["已核销", "在途", "待讨论", "已废弃"],
  "已核销": [],
  "已废弃": [],
}
```

**两条事实**：`已核销` 与 `已废弃` 都是终态，「any state but `已废弃` → `已废弃`」在本地表为假；团队账的迁移表在服务端，本工作区读不到（本段不写死服务端行为，与 §1 边界一致）。

**目标文字**（替换 `tool-team-ledger.md` 的迁移那一句，两段）：

```text
  `status` is judged by the server, not by this client: the client sends the target state and an illegal edge comes back as a 400.
  The local `ledger` tool's own table allows `待讨论→待设计` / `待讨论→在途` / `待设计→在途` / `在途→待核销` / `在途→待讨论` /
  `待核销→已核销` / `待核销→在途` / `待核销→待讨论` / `待讨论→已废弃` / `待设计→已废弃` / `在途→已废弃` / `待核销→已废弃`,
  and there `已核销` and `已废弃` are both final; this book's server table is not readable from here, so take that list as the client-side reference, not as a copy of the server's.
```

**判据改成双向**（改后由实施席跑并记 §5）：

```js
const fs = await import("node:fs")
const k = "thincoder-core/prompts/knowledge/"
const code = fs.readFileSync("thincoder-core/ledger-db.mjs", "utf8")
const body = code.match(/ALLOWED_MIGRATIONS = \{([\s\S]*?)\n\}/)[1]
const local = new Set()
for (const m of body.matchAll(/"([^"]+)":\s*\[([^\]]*)\]/g)) {
  for (const t of m[2].matchAll(/"([^"]+)"/g)) local.add(m[1] + "→" + t[1])
}
const doc = fs.readFileSync(k + "tool-team-ledger.md", "utf8")
const team = new Set(doc.match(/[\u4e00-\u9fa5]+→[\u4e00-\u9fa5]+/g) || [])
console.log("local - team =", [...local].filter((e) => !team.has(e)).join(" ") || "none")
console.log("team - local =", [...team].filter((e) => !local.has(e)).join(" ") || "none")
console.log("终态在档 =", doc.includes("both final"), "| 服务端标 unverified =", doc.includes("not readable from here"))
```

预期四行：`local - team = none` · `team - local = none` · `终态在档 = true` · `服务端标 unverified = true`。**双向都判**——上一轮的判据只查「本地有、团队缺」，缺的正是反方向那一半。

### 第 5 条 · 参数行「不重述」这条纪律被十一份副本破坏

**代码原句**，所在 = `thincoder-core/tools/write-gate-params.mjs` 档头：

```js
 * 两条身份句只答「这一笔该传什么」；完整口径（哪一档生效 ∥ 哪些工具必带 ∥ 缺什么怎么被拒）只讲一次，
 * 在 `prompts/discipline-engineering.md` 的写门参数一节。参数行不重述它：每个入口工具各带一份近乎逐字的
 * 副本，改一处口径要改每一处，漏一处就是两套规则在跑。
```

**纪律档原句**，所在 = `prompts/discipline-engineering.md` 的写门参数节：「Keep the complete rule here; tool parameter rows carry only identity and tool-specific differences.」

**`CLI 50-5` 管不到知识面这一面**：该用例断言的宾语是 schema 的 `properties`——§2 已引的逐字断言是 `assert.equal("project" in schemaOf(body, "ssh").properties, false, …)`，比的是 schema 描述串；知识面正文不在它的判域内。故「同一规则不重述」这条纪律对知识面仍然成立，只是没有用例守它。

**改后的口径纪律 第 4 条（替换原文）**：

> 4. **纪律仍然有效，而且是这一条把十一份副本裁下来的**：「同一规则不重述」对知识面同样成立——完整口径只在 `discipline-engineering.md` 的写门参数节讲一次。`CLI 50-5` 只断言 schema 的 `properties`，管不到知识面正文，所以它挡不住重述；那不等于重述被允许。故事实面（参数名与它替什么服务）十一份都写，口径面（哪一档生效 ∥ 哪些工具必带 ∥ 缺什么怎么被拒）不写进参数行。

**两条身份句与逐档差异**：取 D1 段「统一两条」与「逐工具差异」两表。本条定的是「减回身份句」这个方向，哪一档落哪一行由 D1 段判（单源一条，本段不另列一份）。

**减行实数**：上一轮落盘的完整规则句从十一档删去，改回两条身份句；逐档字符数见 §5「修复轮 2」表。

**为什么这次照代码与纪律办，不照 §1 的 D1 条文办**：§1 的 D1 行要求「写进参数面」，写进参数面的是身份句；把完整规则也抄进去，就是 `write-gate-params.mjs` 档头点名要避免的「改一处口径要改每一处」。十一份档因此要**减行**：上一轮落盘的完整规则句改回身份句。

### 本轮波及面与判据

- **改的档**：`normal-coding-workflow.md`（第 1 条，两行）· `tool-delete.md`（第 2 条，一段）· `tool-memory.md`（第 3 条，三行）· `tool-team-ledger.md`（第 4 条，两段）· 十一份 D1 档的参数行（第 5 条，减回身份句）。均在 `thincoder-core/prompts/knowledge/` 下，仍是产品面、由实施席落盘。
- **行宽**：上述新增句逐行 ≤ 300（本段按子句断行给出）。**没有新增档**，`test/RTM.md` 的 delta 仍为改写 0 · 删除 0 · 新增 0。
- **只靠回读的余项**：第 1、2、3 条的判据是回读与人读；第 4、5 条带机器判据（第 4 条的双向脚本；第 5 条按「统一两条」的 `- \`ledger\`:` / `- \`project\`:` 前缀逐份数，仍由原有 D1 脚本判）。

### 未解项与上抛（修复轮 2）

- **[上抛·待裁] 第 4 条的团队账服务端迁移表仍 `unverified`**：`team-ledger.mjs` 只写「refused by the server with 400」，服务端代码不在本工作区（`thincoder.com` 与 `thincoder-core/**/*.mjs` 同串零命中）。本段照客户端能证明的部分写，服务端表不写死。
- **[上抛·知会] 第 5 条与 §1 的 D1 行已对齐**：§1 改后的裁定即「参数面写身份句与工具差异，完整规则留 `discipline-engineering.md`」，与本条同向。

## 修复轮 3（对用户 16:15 六条裁定）

**范围**：六条按号改，全部落在 `thincoder-core/prompts/knowledge/` 的产品面正文，规则本体不变。用户第 1 条附带的「每改一条顺着邻句读一遍」的扫描，扫面与命中逐文件记在本节末；先落六条。

### 第 1 条 · `normal-coding-workflow.md` 又一组邻句矛盾（需求点两处 ∥ 小任务不建档）

**现写**（同档三处，逐字）：
- 「**Survey first, in every task**: before writing code / proposing an approach / changing a doc, walk this step.」与其下第三条「**Deliver one line (into batch record §2 itself — a plan in your reply text does not count)**: batch record §2 carries the **survey-evidence line** …」——「every task」配「必须有 §2 那一行」。
- 「- Requirement entries also land in the requirement docs / ledger; the survey-evidence line sits in batch record §2.」——无条件句。
- 「a small one (a typo, a one-line fix) runs 读文档 → 改 → 验证 → 更新所属文档 and leaves a `task`.」——同节同段，小形与中形都不开批档、不带台账条目。

**事实**：需求档 `NORMAL-MODE.md` §5.2 F2 的三档口径（原句见本记录 §2 的 E2 段「需求档原句，所在 = `docs/core/requirements/NORMAL-MODE.md` §5.2 F2」一栏）——只有 complex 档写设计档 + `task` + 台账条目；medium 与 small 的产出是「更新所属文档 + `task`」。§5.6 同向：建档触发只到 complex 档。

**结论**：小／中两形没有批档，也没有台账条目，故那两处无条件句在这两形上无落点；读者按无条件句走，会在一个一行修复上被要求交 §2 行。这与第 1 条要消灭的是同一类：改了一处，没扫同类。

**目标文字**（三处同口径，逐字落盘）：

```text
- **Deliver one line — into whatever artifact this form writes** (a plan in your reply text does not stand in for it):
  the complex form puts the **survey-evidence line** into batch record §2 itself — which public source docs were checked,
  and whether anything was relevant ("none relevant" is recorded too).
  A medium or small form opens no record, so there the survey stays in the reply and no extra line is owed.
```

```text
- In the complex form the requirement entries land in the requirement docs and the ledger, and the survey-evidence line in batch record §2.
  Medium and small carry no requirement entry: their written products are the owning-document update and a `task`.
```

**判据**（机检，落盘后由实施席跑）：同档内 `every task` 与 `into batch record §2 itself` 不同现于一处；`Requirement entries also land in` 零命中；`Medium and small carry no requirement entry` 命中。

### 第 2 条 · `tool-execute.md` 的 `project` 写成无条件长句

**现写**：「  `project` is required unless you pass `workdir`.」——`project` 参数行的 2 空格续行。

**代码原句**，所在 = `thincoder-core/agent/write-gate-ledger.mjs` 的门函数开头：

```js
   if (!agent?.config?.agent?.engineering) return null // 普通模式零改（纪律自持）
   if (!(depth === 0)) return null // 子代理走既有 token 门
```

**结论**：这道门只在工程模式、且只在顶层（`depth === 0`）生效；普通模式与任何子代理根本不过它 ⇒「required unless you pass `workdir`」把有条件写成了无条件。同一句又是 `discipline-engineering.md` 写门节「`execute` needs it without `workdir`」的近乎逐字副本——第 5 条刚清掉的那类副本，不许在两行之后长回来。

**目标文字**（一行，短句，条件在前）：

```text
  `project` is asked for only where the engineering write gate applies, and only when the call passes no `workdir`.
```

**判据**（机检）：`tool-execute.md` 对 `is required unless you pass` 零命中。

### 第 3 条 · `tool-write.md` 的参数名没占句式位

**现写**，`tool-write.md` 的 `Parameters:` 块：

```text
- path (required): File path (relative to cwd or absolute)
- content (required): Full content to write
- `ledger`: the in-flight ledger row this call serves — `"#N"` or `"N"`.
- `project`: the project root holding `PROJECT-MANIFEST.json` (absolute or cwd-relative).
```

**结论**：同块前两行是裸名 + 冒号（`- path (required):`），后两行的名字套了反引号，读起来像值而不是参数名。名字形式跟本档 `Parameters:` 块既有的形，不是全目录一个形——`tool-delete.md` 的块本身用 `` - `path` (required): ``，那一档保持反引号。

**目标文字**（`tool-write.md`，逐字）：

```text
- ledger: the in-flight ledger row this call serves — `"#N"` or `"N"`.
- project: the project root holding `PROJECT-MANIFEST.json` (absolute or cwd-relative).
```

**其余十档的机器读数**（脚本：取各档 `Parameters:` 块，逐行取参数名，记名字是否套反引号）：

```text
tool-write: BARE:path BARE:content BQ:ledger BQ:project
tool-insert-after: BQ:path BQ:content BQ:after_line BQ:after_regex BQ:ledger BQ:project
tool-apply-patch: BARE:patch BQ:ledger BQ:project
tool-delete: BQ:path BQ:force BQ:ledger BQ:project
tool-hashline-edit: BQ:path BQ:old_hashes BQ:new_content BQ:ledger BQ:project
tool-file-ops: BARE:action BARE:source BARE:dest BQ:ledger BQ:project
tool-bash: BARE:command BARE:timeout BARE:filter BARE:async BQ:ledger BQ:project
tool-ssh: BARE:action … BARE:protocol BQ:ledger
tool-edit / tool-execute / tool-memory: NO Parameters block
```

**按块判，五档改裸名、三档留反引号、三档补标题**：

| 档 | 本档参数表兄弟行的形 | D1 两行应取 |
|---|---|---|
| `tool-write.md` · `tool-apply-patch.md` · `tool-file-ops.md` · `tool-bash.md` | 裸名（`- path (required):` / `- action:` / `- command:`） | 裸名 `- ledger:` / `- project:`，`tool-ssh.md` 只 `- ledger:` |
| `tool-insert-after.md` · `tool-delete.md` · `tool-hashline-edit.md` | 反引号（`- `path` (required):`） | 保持 `- `ledger`:` / `- `project`:` |
| `tool-edit.md` · `tool-execute.md` · `tool-memory.md` | 无该块（§5 第 3 条的 🔵 同一条） | 补 `Parameters:` 标题，标题下取裸名形 |

**判据**（机检，D1 脚本改用形判定）：各档两行与本档参数行同名形——`tool-write.md` 为 `- ledger:` / `- project:`。

### 第 4 条 · `tool-write.md` 的「one in-place `writeFile`」漏一支

**现写**：「- The write is one in-place `writeFile` of the whole content — no temp file and no rename, so the two-phase stage-then-commit form is `apply_patch`'s, not this tool's. There is no crash-safe swap behind this line.」——写死成「只有一条路」。

**代码原句**，所在 = `thincoder-core/tools/write-path.mjs` 的入口分发与 `tryInjectedPath`：

```js
     const handled = await tryInjectedPath(abs, content, meta)
     if (handled) return handled
   }
   return await defaultPath(abs, content, meta)
```
```js
   if (!doc || op !== "write") return null
```

`tryInjectedPath` 命中即走宿主编辑器（`impl.openDoc` 在、`op === "write"`、门禁过），`write` 工具因此有两条写路：编辑器径，否则默认径的原地 `writeFile`。两路都没有临时档 + rename——这是我原先要保留的实质结论，错的只是「一条路」这个措辞。

**目标文字**（逐字）：

```text
- The content lands in one write with no temp file and no rename, so the two-phase stage-then-commit form is `apply_patch`'s, not this tool's.
  The route is the host editor's own write when an editor is wired in, and an in-place `writeFile` otherwise; neither has a crash-safe swap behind it.
```

**判据**（机检）：`tool-write.md` 对 `one in-place \`writeFile\`` 零命中，对 `when an editor is wired in` 命中。

### 第 5 条 · `tool-memory.md` 的三句式是常量的第二份

**现写**，`tool-memory.md` 参数两行之后的整段：

```text
Only a write landing in the `project` layer needs `ledger` — pass `layer:"project"`, or omit `layer` on a single delete whose id starts `project:`.
`personal` and `team` land in the user data directory and need none.
`project` is for that same case: this tool has no locating parameter of its own, so a `project`-layer write names the project root this way.
```

**代码原句**，所在 = `thincoder-core/tools/write-gate-params.mjs` 的两个导出常量：

```js
export const LEDGER_PARAM_DESC_MEMORY = LEDGER_PARAM_DESC
  + '; only write actions landing in the `project` layer need one. Pass `layer:"project"`, or omit `layer` on a single delete whose id starts `project:` — the prefix picks the layer. `personal` and `team` land in the user data directory and need none.'
```

**结论**：前两句是这段常量的近乎逐字第二份；第三句同样只答「什么时候要号 / 根从哪来」，也是它的重述面。单源在这段常量——它落在 schema 的 `parameters.properties.ledger.description` 上，而 `toOpenAISchema` 里 `parameters: tool.parameters` 原样进模型，知识面正文的增删都不影响它 ⇒ 知识面删掉这三句，规则不会消失。

**目标文字**（删三句，只留参数两行 + 补 `Parameters:` 标题，见第 3 条）：

```text
Parameters:
- ledger: the in-flight ledger row this call serves — `"#N"` or `"N"`.
- project: the project root holding `PROJECT-MANIFEST.json` (absolute or cwd-relative).
```

**判据**（机检）：`tool-memory.md` 对 `Only a write landing in the` 与 `has no locating parameter of its own` 零命中。

### 第 6 条 · 标题与首条逐字重复

**裁定点名的档名与 §5 第 6 条不一致，按盘上事实落**：用户写的是 `tool-git`，`tool-git.md` 全档读过，首行是 `**Route to git instead of bash** — every sub-command maps to the same-named action:`，其后无同句重复；真正逐字重复在 `normal-coding-workflow.md`——§5 第 6 条点的也是它：

```text
### One process, sized depth
- **One process, sized depth** — every task starts by reading the docs and ends by updating the owning document,
```

**结论**：节标题与首条粗体是同一句，写了两遍。删粗体那一处，标题留名。

**目标文字**（逐字）：

```text
### One process, sized depth
- Every task starts by reading the docs and ends by updating the owning document,
  so the frame is the same for every size. What the size changes is how much of the middle gets written down:
  the full sequence (requirement entries, a design doc, criteria, a ledger row) is the complex form, and medium
  and small collapse steps without dropping the discipline. The three forms are spelled out below.
```

**判据**（机检）：`normal-coding-workflow.md` 对 `**One process, sized depth**` 零命中，对 `### One process, sized depth` 命中一次。

### 落点与读数（修复轮 3）

| 档 | 第几条 | 改动行 |
|---|---|---|
| `normal-coding-workflow.md` | 1 · 6 | 第 1 条三处 + 节头与首条（同一段） |
| `tool-execute.md` | 2 · 3 | `project` 续行；补 `Parameters:` 标题 |
| `tool-write.md` | 3 · 4 | 参数两行的名字形；`writeFile` 那行 |
| `tool-memory.md` | 3 · 5 | 补 `Parameters:` 标题；删三句 |
| `tool-edit.md` | 3 | 补 `Parameters:` 标题（两行不动） |

**改后由实施席用同一条命令测并记 §5**：`readFileSync(path,"utf8").length`，`base = thincoder-core/prompts/knowledge/`。

**门**：`doc_check` `mode:"gate"`，判上面五档。

### 邻句扫描（用户第 1 条第二段的要求）

**扫法**：把我本批改过的每一行，顺着一节读到底——不只看目标句。**已扫的档**（逐档全档读过，非 grep 命中）：

| 档 | 扫面 | 命中 |
|---|---|---|
| `normal-coding-workflow.md` | 全档读过 | 第 1 条那组（`every task` ∥ §2 行 ∥ 小形）与第 6 条的重复；「Track work in the `task` list when your tool table carries it」与三档并存，不矛盾 |
| `tool-write.md` | 全档读过 | 第 3 条的名字形、第 4 条的写路；「write replaces the WHOLE file」与编辑器径不冲突（编辑器径也只整档写） |
| `tool-execute.md` | 全档读过 | 第 2 条；「write」/「edit」/「apply_patch」的路由句与之无关 |
| `tool-memory.md` | 全档读过 | 第 5 条；「`layer` is optional — passed, it is validated against the id prefix」与常量同向，不重复规则边界（它是 delete 的形状，不是写门） |
| `tool-git.md` | 全档读过 | 第 6 条的档名不成立；「rm: untrack … (git rm --cached — kept on disk)」与 E1 新句同向 |
| `tool-git-read.md` | 全档读过 | 无。「never runs a write action … nothing is staged, committed, restored or pushed」列举的是 git 动作，与 B7 的 `checkpoint list` 快照清理不冲突（清理不是 git 动作） |
| `tool-delete.md` | 全档读过 | 无。「Tracked files require `force: true`, and the user must confirm separately」与 E1 新句同向；参数块本身用反引号名 ⇒ 该档第 3 条不动 |
| `tool-apply-patch.md` | 全档读过 | 名字形（第 3 条扩表）；「context must match the file EXACTLY … matching several locations is rejected」与 B4 新句同向 |
| `tool-team-ledger.md` | 全档读过 | 无。「`已核销` settles … only from `待核销`」与「`已废弃` withdraws an entry from any non-archived state」与本地表同向 |
| `normal-work-management.md` | 全档读过 | 无。三形条与需求档 §5.6 衔接；Guardrails 已无行数门槛 |
| `tool-grep.md` | 全档读过 | 无。「one list behind the index, the tree walk and both search tools」与 A2 同向；「Unreadable files are skipped silently…」即 B6 落盘句 |

**未扫的十九档**（邻句扫描未做，不记「已扫无」）：

`tool-glob` · `tool-doc-graph-read` · `tool-doc-graph` · `tool-fetch` · `tool-browser` · `tool-batch` ·
`tool-batch-eng-designer` · `tool-batch-eng-coder` · `tool-batch-review` · `tool-ledger`。

`tool-operations` · `tool-manifest` · `documentation-evaluation` · `tool-edit` · `tool-insert-after` ·
`tool-hashline-edit` · `tool-file-ops` · `tool-bash` · `tool-ssh`。

**§3 轮次 4 的三条残留**

- **第 3 条（E2 目标文字二的来源未标）**：来源补上，逐字取盘。
  依据 `docs/core/requirements/NORMAL-MODE.md`「零链面（诊断 ∥ 只读探查不建档不挂账）」。
  同档「建档触发 **complex 档**（3+ 步 / 新功能——中小改动：所属文档回填 + `task`）」。
  落盘句与这两条同向；`normal-work-management.md` 全档读过，第 30 行即此句。
- **第 1 条（`落盘断行` 清单里没有 A1）**：A1 的 `tool-batch-eng-designer.md` 单行 397，落地取三行断法。
  断法 = `value` 词表 · `(in flight)` ∥ 本节完成词 · decoration 与 prose；实施席在 §5 记「断成三行」。
- **第 2 条所列三处已在修复轮 2 修掉**：`git rm` 只脱管 · `memory` 的 `project` 末句 · `### One process, sized depth`。
  本轮全档读过确认如此，不再单列。

### 未解项与上抛（修复轮 3）

- **[上抛·待裁] 第 6 条的档名与 §5 不一致**：用户写 `tool-git`，盘上重复在 `normal-coding-workflow.md`（§5 第 6 条点的也是它，`tool-git.md` 全档无此重复）。本段按盘上事实改后者，两者都留在这里由主 agent 认。
- **[上抛·知会] §5 第 3 条的 🔵（三档无 `Parameters:` 块）并进第 3 条落**：`tool-edit.md` · `tool-execute.md` · `tool-memory.md` 各补 `Parameters:` 标题，参数两行不动。
- **[上抛·待裁] 邻句扫描剩十九档未做**：名单见上节「未扫的十九档」，交主 agent 决定续在本批还是另起。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-21

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | §2 「本批不改代码，故机读清单（源 ∥ 单测）为空，无分拆义务」 — no RTM delta anywhere in §2; `test/RTM.md` 故事索引表 rows CLI 27 / CLI 34 / CLI 12 |
    | 2 | 🟡 | New | §2 状态行 `设计完成（A–C 17 条 + D–F 5 条均已落盘…）` vs §2 未解项 `**D–F 未写**` |
    | 3 | 🟡 | New | §2 C1 目标文字 `Each section has one author: `append` adds text at its end, `edit` rewrites its lines in place, and `status` writes the status line — with one exception.` · §2 C7 目标文字 `Refusals throw `manifest <action>: refused — …`; a missing parameter throws` · `tool-batch.md` 「a paragraph over 300 characters」 · §1 权威口径 「`doc_check` 对 `thincoder-core/prompts/` 逐行判、不按段落判」 |
    | 4 | 🟡 | New | §2 has no survey-evidence line; its evidence is first-party code reading only (`SKIP_DIRS`, `validateRef`, `write-gate-params.mjs`) |
    | 5 | 🟡 | New | §2 验收对照 rows `落盘后逐条 read 回确认` / `doc_check PASS` / `各档「改前 → 改后」字符数` vs §1 权威口径 「校验方式因此是机器可断言，不是人读」 |
    | 6 | 🔵 | New | §2 「本批不改代码」 vs §1 权威口径 「`prompts/knowledge/*.md` 不是文档档，是代码」 |
    | 7 | 🔵 | New | §2 C1 落点 「`tool-batch.md` \| 首句」; `tool-batch.md` `append` bullet 「that line has one writer (`status`)」 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 4 · 🔵 2 · 未标 0


### 轮次 2（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-21

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | Fixed | §2「### 集成 delta（对 `test/RTM.md`，对 §3 第 1 条）」— 「**改写：无 · 删除：无 · 新增：无。**」 with the standing reason; CLI 27 / CLI 34 / CLI 12 named as 相关但不变 |
    | 2 | 🟡 | Fixed | §2 未解项 now 「**A–C 与 D–F 两段都在本记录 §2 内**」 — the `**D–F 未写**` line is gone |
    | 3 | 🟡 | Fixed | §2「### 落盘断行（对 §3 第 3 条）」— 断行形 for B7b · C3 · C1 · C7 · E2a, plus the `行宽` readout script over the 30 files |
    | 4 | 🟡 | Fixed | §2「### 勘察证据（对 §3 第 4 条）」— doc-layer 库内检索 · code coordinates · test face · 新名核查; the test-face zero-hit claim verified on disk |
    | 5 | 🟡 | Fixed | §2「### 机器可断言的验收（对 §3 第 5 条，改后由实施席跑并记 §5）」 — A1 · A2 · C4 ∥ C5 · D1 · 行宽 scripts |
    | 6 | 🔵 | Fixed | §2「**不动**」段 「这一面是代码制品，走产品面与令牌门」 + 「**分档结论**」 with its measurement line |
    | 7 | 🔵 | Fixed | §2 C1 「**活副本共五处（§3 第 7 条的完整扫面）**」 — matches disk (`tool-batch.md` 首句 + `one writer` bullet, three role files' `exactly one writer`) |
    | 8 | 🔴 | New | §2「**统一两条**（十一份共用，逐字）」·「十一份档各加两行」·「\| `tool-ssh.md` \| 参数表末条 `- protocol: …` 之后 \|」·「预期 `files with both param lines = 11 / 11`」 vs `ssh.mjs` properties ending `ledger: { … "; only \`get\` needs one — \`put\` writes the remote host." }` (no `project`) and CLI 50-5 `assert.equal("project" in schemaOf(body, "ssh").properties, false, …)` |
    | 9 | 🟡 | New | §2「盘上唯一引用这批正文的用例是故事 50-4」 vs CLI 50-1 `assert.ok(!tiny.system.includes(loadKnowledgeTopic(topic.id).trim()), …)` |
    | 10 | 🔵 | New | §2「### 机器可断言的验收」 covers A1 · A2 · C4 · C5 · D1 · 行宽 only; no line names the read-back-only residue |
    | 11 | 🔵 | New | §2 集成 delta 的 `Lead` — 「都高于 ≈50–100 窗口」 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 2 · 🟡 5 · 🔵 4 · 未标 0


### 轮次 3（评审子代理）

**结算**：已签发（pass）· 2026-11-21

    本轮无结论表
    VERDICT: pass
    计数：不可得出


### 轮次 4（评审子代理）

**结算**：已签发（pass）· 2026-11-21

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | §2「### 落盘断行」 — "下面五条按单行写会超 300（改前实测：B7b 313 · C3 311 · C1 355 · C7 388 · E2a 380）"; A1 absent from "其余各条按单行落地即不超"; `tool-batch-eng-designer.md` — "Reading a status needs exactly one status line in the header zone" |
    | 2 | 🟡 | New | §2 状态行 — "修复轮 2 已落盘"; `tool-delete.md` — "and `git rm` is the git tool's route for one."; `tool-memory.md` — "`project` itself is always required here."; `normal-coding-workflow.md` — "### One process, whatever the task's size" |
    | 3 | 🟡 | New | §2 E2「目标文字二」 — "A diagnostic or a read-only probe that ends in a delivered answer stays out of the record and the ledger."; source uncited: `docs/core/requirements/NORMAL-MODE.md` §5.6「总体需求」 — "零链面（诊断 ∥ 只读探查不建档不挂账）" |
    | 4 | 🔵 | New | §2「受影响文件与分档结论」 — "读数（可复跑）：对上面 30 档逐个 `readFileSync`，取 `split("\n").length` 与 `.length`" (method only, no command) |
    | 5 | 🔵 | New | §2 E1 · C5 · `memory` 三条 · 统一两条 each repeated inside 「修复轮 2」 — "`git rm` is not a way to delete one: it runs `git rm --cached`, so the file is only untracked and stays on disk." |
    VERDICT: pass
    计数：🔴 0 · 🟡 3 · 🔵 2 · 未标 0


### 轮次 5（评审子代理）

**结算**：已签发（pass）· 2026-11-21

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | §1 D1 row 「裁定：参数面写身份句与工具差异」 vs §2「第二批 · D–F」D1「裁定：写进参数面」 and §2「修复轮 2」未解项「仍写着「写进参数面」」 |
    | 2 | 🟡 | New | §2 D1 差异表 `tool-memory.md` 行 · 「修复轮 2」第 3 条 vs 「修复轮 3」第 5 条「删三句」; §2 D1 差异表 `tool-execute.md` 行 vs 「修复轮 3」第 2 条「is required unless you pass」零命中 |
    | 3 | 🟡 | New | §2「机器可断言的验收」D1 script `startsWith("- \`" + n + "\`:")` vs 「修复轮 3」第 3 条「各档两行与本档参数行同名形」 |
    | 4 | 🟡 | New | §2「行宽」「预期只打印最后一行 `done`」 vs `^.{301,}$` hits in `tool-batch.md` / `tool-ssh.md` / `tool-execute.md` |
    | 5 | 🟡 | New | §2「邻句扫描」cells 「第 32 行」「第 11–13 行」「第 37 行」 |
    | 6 | 🔵 | New | §2「勘察证据」「唯一命中 … 故事 50-4 行」 vs §2「集成 delta」「用例有两处」 |
    | 7 | 🔵 | New | §2 状态行「修复轮 3 已落盘」 vs `tool-execute.md` 「is required unless you pass `workdir`」 |
    | 8 | 🔵 | New | §2「勘察证据」新名核查 prose answer |
    VERDICT: pass
    计数：🔴 0 · 🟡 5 · 🔵 3 · 未标 0


### 轮次 6（评审子代理）

**结算**：已签发（pass）· 2026-11-21

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | §2 D1「三档的目标文字（必修 2，逐字）」 "各把标题行 `Parameters:` 换成 `Write-gate parameters:`" vs §2「修复轮 3」第 3 条 "补 `Parameters:` 标题，标题下取裸名形" |
    | 2 | 🟡 | New | §2「落盘断行」 "下面五条按单行写会超 300（改前实测：B7b 313 · C3 311 · C1 355 · C7 388 · E2a 380）" / "其余各条按单行落地即不超" vs §2「§3 轮次 4 的三条残留」 "A1 的 `tool-batch-eng-designer.md` 单行 397，落地取三行断法" |
    | 3 | 🟡 | New | §2「§3 轮次 4 的三条残留」 "`normal-work-management.md` 全档读过，第 30 行即此句" |
    | 4 | 🟡 | New | §2 状态行 "修复轮 4：…与五处陈旧句对齐" — no round-4 block and no named five anywhere in §2 |
    | 5 | 🔵 | New | §2「勘察证据（对 §3 第 4 条）」 — 库内检索 · 代码坐标 · 测试面 · 新名核查，无 repo 外来源的 "none relevant" 行 |
    | 6 | 🔵 | New | §2「集成 delta」Lead "都高于 ≈50–100 窗口" |
    | 7 | 🔵 | New | §2「集成 delta」 "故事 50-4" vs the full title given for `CLI 50-1`; `test/rtm/tooling.md` "## CLI 50." owns row 50-4 |
    | 8 | 🔵 | New | §2 A1 "所在 = 常量 `STATUS_WORDS`"; definition sits in `thincoder-core/agent-tools/batch-segment-vocab.mjs` "export const STATUS_WORDS = Object.freeze({" |
    | 9 | 🔵 | New | §2「D1 —— 标题规则」 "标题 `Write-gate parameters:`，不叫 `Parameters:`" vs the D1 script "const ok = heading === \"Parameters:\" ? own > 0 : (own === 0 && gate.length === 2)" |
    VERDICT: pass
    计数：🔴 0 · 🟡 4 · 🔵 5 · 未标 0

## §4 用户批准（主 agent）

### 用户批准

- **批准对象**：评审 `#99` 通过的设计（PASS，令牌已发，实施席 `#100` 已落最后三行）。
- **用户裁定链**：
  - 14:24「C」——先修硬伤 → 再压安全档 → 其余不符另案。
  - 15:12「继续」——进入第二步。
  - 15:21「可以」——第二步止于六份，转第三步。
  - 15:22「E」——三条流程矛盾按「需求档／标准档优先于知识面」处置。
  - 15:36「工具描述的权威其实是代码。」／15:38「对，工具描述不是文档，是代码。」——**本批的判据根**。
  - 16:41「集成套件不错」——不立账，保持现状。
- **分工**：主 agent 只给要求与证据义务，**全部措辞由设计席写**。承 `#2611` 用户 14:35 的裁定，本批继续执行；本批 7 轮设计、4 轮实施，无一轮由主 agent 代写目标文字。
- **收口**：批级授权下由父代理完成。

## §5 实施记录（eng-coder）
**状态行**：实施完成



**实施面**：`thincoder-core/prompts/knowledge/` 下 30 档提示词正文（产品面文字，走令牌门由实施席落盘）。

规则本体未动；`.mjs`、schema 参数描述、`aliases:` 行均未改。

落地目标文字逐字取自 §2 各条的「目标文字」与「落盘断行」两节；单行超 300 处按子句边界断行（顶层 bullet 续行 2 空格、`tool-ledger.md` 嵌套条 4 空格、纯段落不缩进），未改一字。

**逐条落法**

| 条 | 档 | 状态 | 落法 |
|---|---|---|---|
| A1 | `tool-batch-eng-designer` · `-coder` · `-review` | ✅ | 三份 `status` 行各补 `进行中` 与本节完成词；designer 那份单行 397 > 300，断成三行 |
| A2 | `tool-glob` · `tool-grep` | ✅ | 六项改成「examples, not the list」+ 单源坐标 `SKIP_DIRS` in `thincoder-core/skip-dirs.mjs` |
| A3 | `tool-doc-graph-read` | ✅ | 身份形式补 `board:core` · `session:<id>` |
| B1 | `tool-write` | ✅ | 「atomic」换成一次原地 `writeFile`、无临时档无 rename |
| B2 | `tool-fetch` | ✅ | 15 秒只挂两条搜索腿；`fetch` 腿不带 signal |
| B3 | `tool-git` | ✅ | 切分只在 `push`／`ls-remote`；`fetch`／`pull` 单 ref |
| B4 | `tool-apply-patch` | ✅ | 拒判是「ctx<2 且 删行=0」；有删行可零上下文；三行断行 |
| B5 | `tool-browser` | ✅ | `close` 动作行与 Session and errors 段两处 |
| B6 | `tool-grep` | ✅ | 不可读档与 >10 MB 静默跳过；二进制档按 UTF-8 读 |
| B7 | `tool-git-read` | ✅ | 首句改「writes the repository」+ 例外指向 `checkpoint`；`checkpoint` 行补 `list` 的清理支 |
| C1 | `tool-batch` + 三份 `tool-batch-*.md` | ✅ | 首句加「with one exception」与同笔置完成词；四处 `append` bullet 的「one writer」换成「no channel adds such a line here」 |
| C2 | `tool-doc-graph` | ✅ | 「one parser, two consumers」换成一次 `checkAnchors` 过 |
| C3 | `tool-ledger` | ✅ | Reserved pointer 补第三支（批档根之下），三条件并列 |
| C4 | `tool-team-ledger` | ✅ | 四个字段各自可选；只判 `id`；空改也发 |
| C5 | `tool-team-ledger` | ✅ 按 §2 目标文字 | 补 `在途→待讨论` 与 `待核销→待讨论` 两条边 |
| C6 | `tool-operations` | ✅ | `delete` 行加「or an empty directory」 |
| C7 | `tool-manifest` | ✅ | 缺参形改成「is required …」+ 两种后缀形式；四行断行 |
| E1 | `tool-delete` | ✅ 按 §2 目标文字 | 去掉 `bash` 路线，改成 `force: true` + `git rm` |
| E2 | `normal-coding-workflow` · `normal-work-management` | ✅ | 三档写进正文；建档触发改成 complex |
| E3 | `normal-work-management` | ✅ | 删掉 `>1000 lines` 半句，其余逐字保留 |
| F1 | `documentation-evaluation` | ✅ | 第 10 条补回被删那句，4 空格续行 |
| D1 | 十一档 | ✅ | `ledger` 11/11、`project` 10/11（`tool-ssh` 无 `project`），差异句四份 |

**机器读数：反侧 = `git show HEAD:<file>`，正侧 = 落盘后同尺**

| 判据 | 改前（HEAD） | 落盘后 |
|---|---|---|
| A1 三份含 `进行中` | false / false / false | true / true / true |
| A1 三份含本节完成词 | true / true / true | true / true / true |
| A2 `SKIP_DIRS` 项数 | 42 | 42 |
| A2 两档举例句 / 单源坐标 | false · false | true · true |
| C4 客户端只判 `[id]` | true | true |
| C5 团队侧缺的本地边 | `在途→待讨论 待核销→待讨论` | none |
| D1 `ledger` 行数 | 0 / 11 | 11 / 11 |
| D1 `project` 行数 | 0 / 11 | 10 / 11（唯一无 = `tool-ssh`） |
| C1 `one writer` 命中档数 | 4 | 0 |
| C1 `alone writes` 命中档数 | 1 | 0 |
| 新增行超 300 字符 | — | 0 / 91 行 |

**门与用例**

`doc_check` `mode:"gate"` 判 30 档 → `DOC-CHECK GATE: PASS`；`mode:"report"` 抽判 `tool-batch.md` → PASS。

`test/integration/tool-description-tiers.test.mjs` 3/3 通过（含 `CLI 50-4`、`CLI 50-5`）。

`test/integration/tiny-mode.test.mjs` 6/6 通过（含 `CLI 50-1`）。

集成 RTM delta 仍为改写 0 · 删除 0 · 新增 0，与 §2 一致。

**改前 → 改后字符数**（同尺 `readFileSync(path,"utf8").length`；改前取 `git show HEAD:`）

- A–C 十八档合计 `72180→75640 (+3460)`：
- `tool-batch-eng-designer 1776→1886` · `tool-batch-eng-coder 1832→1940` · `tool-batch-review 1807→1913`
- `tool-glob 1730→1933` · `tool-grep 1851→2190` · `tool-doc-graph-read 1818→1850`
- `tool-write 418→968` · `tool-fetch 1010→1213` · `tool-git 3397→3517`
- `tool-apply-patch 1890→2365` · `tool-browser 7730→7895` · `tool-git-read 1553→1803`
- `tool-batch 16144→16371` · `tool-doc-graph 5837→5870` · `tool-ledger 8071→8223`
- `tool-team-ledger 1835→2027` · `tool-operations 8381→8399` · `tool-manifest 5100→5277`
- D–F 四档合计 `24404→25299 (+895)`：
- `tool-delete 1243→1763` · `normal-coding-workflow 13002→13283`
- `normal-work-management 6531→6546` · `documentation-evaluation 3628→3707`
- D1 十一档合计 `24616→29661 (+5045)`：
- `tool-write 418→968` · `tool-edit 3347→3744` · `tool-insert-after 1388→1784`
- `tool-apply-patch 1890→2365` · `tool-delete 1243→1763` · `tool-hashline-edit 1182→1578`
- `tool-file-ops 809→1205` · `tool-bash 2849→3387` · `tool-execute 1567→2015`
- `tool-memory 1928→2585` · `tool-ssh 7995→8267`

**回读**：30 档逐份读 `git diff --cached`，22 条目标文字与 §2「目标文字」逐字对上（断行与缩进除外）；D1 的 `ledger` / `project` 行逐份读到。

**自审与评审轮（终止态）**

- **内部差异审计（explore，只读）**：22 条全部落盘、逐字一致；落点外改动 0。报 2 条差异：① E2 新句与同节邻句「The four steps run for every task」不能同真（由本批落盘产生，该邻句不在落点内）；② E1 的「`git rm` is the git tool's route for one」与 `git.mjs` 的 `case "rm"` 不符。两条均为 §2 目标文字自身的问题，未擅改。
- **代码评审（advisor，`type=code`，对象 = `thincoder-core/prompts/knowledge`）**：`VERDICT: changes-required`，🔴 0 · 🟡 5 · 🔵 0。第 1 条（§5 为空）由本轮补写消解；第 2–5 条全部指向 §2 目标文字或 §2 内部两条纪律互抵（E1 的 `git rm` 路线、`tool-memory.md` 的「`project` itself is always required here」、C5 的 `已废弃` 支、D1 十一份副本对「参数行不重述」），属设计改动，超出实施席写面。
- **终止态**：`stalled` —— 实施内容与机器判据全绿，但下列 5 处需 §2 先改（eng-designer 笔）才能收口；实施席按「设计是权威规格、发现缺口不擅改」停在报告与本段。

**落地核对**：无（本批落盘未使任何需求档或设计档的句子失真）。

**需 §2 改动才能收口的五处（逐字）**

1. `thincoder-core/prompts/knowledge/normal-coding-workflow.md` 的「One process, whatever the task's size」节：「- **The four steps run for every task** — Requirements → Design → Development → Testing; …」与 E2 新句不能同真；节标题同向。
2. `thincoder-core/prompts/knowledge/tool-delete.md`：「and `git rm` is the git tool's route for one.」——`git.mjs` 的 `rm` 走 `["rm", "--cached", "-r", "--", ...paths]`，回执 `(kept on disk)`，只脱管不删档。
3. `thincoder-core/prompts/knowledge/tool-memory.md`：「`project` itself is always required here.」——`write-gate-ledger.mjs` 在 `if (!ledgerGateApplies(name, tool, args)) return null` 处对非 project 层笔整支放行。
4. `thincoder-core/prompts/knowledge/tool-team-ledger.md`：「any state but `已废弃` → `已废弃`」与同句「the same six-state table as the local ledger」互抵——本地表是「any unsettled state → `已废弃`」，`ledger-db.mjs` 的 `ALLOWED_MIGRATIONS` 里 `"已核销": []`。
5. §2「口径纪律」第 4 条「参数行不重述」与本条 D1 交给十一份的目标文字（「In engineering mode a write with no number is refused; only an in-flight row carries write permission.」）互抵，落盘面只能二选一。

**修复轮 2 落盘（对 §2「修复轮 2（对 §5 上抛的五条）」）**

**范围**：`thincoder-core/prompts/knowledge/` 下 13 档——五条波及 4 档（`normal-coding-workflow.md` · `tool-delete.md` · `tool-memory.md` · `tool-team-ledger.md`）加 D1 十一档，其中 `tool-delete.md` 与 `tool-memory.md` 两档重合。规则本体未动，`.mjs`、schema 参数描述、`aliases:` 行均未改。

**逐条落法**

| 条 | 档 | 状态 | 落法（对 §2 目标文字逐字） |
|---|---|---|---|
| 第 1 条 | `normal-coding-workflow.md` | ✅ | 节头换 `### One process, sized depth`，首条换四行 sized-depth 形；E2 已落盘句逐字未动 |
| 第 2 条 | `tool-delete.md` | ✅ | 三段：`force: true` ＋ `git rm` 只 `--cached` 脱管 ＋ 不经 `bash` |
| 第 3 条 | `tool-memory.md` | ✅ | 差异句三段（`project` 层才要号 / `personal`·`team` 不要 / `project` 是本工具报根的方式） |
| 第 4 条 | `tool-team-ledger.md` | ✅ | 服务端判 400 ＋ 本地表全量 12 条边（含 `在途→待讨论`、`待核销→待讨论`）＋ 两个终态 ＋ 服务端 `not readable from here` |
| 第 5 条 | 十一档 | ✅ | 参数行减回身份句两条；`tool-ssh.md` 只 `ledger` 一条（行内带 `get` 一句），`tool-bash.md`／`tool-execute.md`／`tool-memory.md` 各带差异句，其余七份只两行 |

**本轮改动的代码依据（逐条读过，非引用 §2）**

- `thincoder-core/tools/git.mjs` 的 `case "rm"`：`runGitStrict(ctx.cwd, ["rm", "--cached", "-r", "--", ...paths])`，回执支 `(kept on disk)`。
- `thincoder-core/ledger-db.mjs` 的 `ALLOWED_MIGRATIONS`：`"在途": ["待核销", "待讨论", "已废弃"]`、`"待核销": ["已核销", "在途", "待讨论", "已废弃"]`、`"已核销": []`、`"已废弃": []`。
- `thincoder-core/memory/memory-tool.mjs` 的 `parameters`：`project: { type: "string", description: PROJECT_PARAM_DESC },` 之后是 `required: ["action"],`——`project` 不在必填里。
- `thincoder-core/tools/write-gate-params.mjs` 档头：`参数行不重述它：每个入口工具各带一份近乎逐字的`／`副本，改一处口径要改每一处，漏一处就是两套规则在跑。`
- `thincoder-core/agent/write-gate-ledger.mjs` 的 `ledgerGateApplies`：`if (toolName === "memory") return memoryTargetsProjectLayer(args)`。

**机器读数（改前 = 本轮起点的工作树，改后 = 落盘后同尺 `readFileSync(path,"utf8").length`）**

| 档 | 改前 | 改后 |
|---|---|---|
| `tool-write.md` | 968 | 735 |
| `tool-edit.md` | 3744 | 3511 |
| `tool-hashline-edit.md` | 1578 | 1345 |
| `tool-apply-patch.md` | 2365 | 2132 |
| `tool-delete.md` | 1763 | 1597 |
| `tool-bash.md` | 3387 | 3113 |
| `tool-execute.md` | 2015 | 1782 |
| `tool-memory.md` | 2585 | 2451 |
| `tool-ssh.md` | 8267 | 8164 |
| `tool-insert-after.md` | 1784 | 1551 |
| `tool-file-ops.md` | 1205 | 972 |
| `normal-coding-workflow.md` | 13283 | 13459 |
| `tool-team-ledger.md` | 2027 | 2269 |

**§2「机器可断言的验收」四段脚本按原文复跑（读数逐行为预期值）**

- A1：三行 `进行中: true` ＋ 三行完成词 `true`。
- A2：`SKIP_DIRS = 42`；`tool-glob.md` 与 `tool-grep.md` 各 `举例句: true 单源坐标: true`。
- C4：`required [id] = true`。
- C5 双向：`local - team = none` · `team - local = none` · `终态在档 = true | 服务端标 unverified = true`。
- D1：`ledger 11 / 11` · `project 10 / 11 | 不带 project 的档 = tool-ssh`。
- 上一轮完整规则副本清扫：`prompts/knowledge/` 对 `In engineering mode a write with no number is refused` 与 `Declaration only — it does not change the directory the call runs in` 零命中；`one writer`／`alone writes` 零命中。

**行宽（对 §2「落盘断行」的验收）**：本轮新写的行无一行超 300（改前 HEAD 里那 13 行超 300 是既有散文，本轮未新增）。**§2 那句「预期只打印最后一行 `done`」在盘上不成立**——30 档里既有列表行本就超 300（`tool-batch.md`·`tool-ledger.md`·`tool-manifest.md`·`tool-ssh.md` 等），按纯 `length>300` 判会一路打出行号；真判据是 `doc_check`（对 `prompts/` 逐行判、列表整块排除），对 13 档为 PASS。这一条按 D12 记读数，不按句子改写内容。

**门与用例**

- `doc_check` `mode:"gate"` 判本轮 13 档 → `DOC-CHECK GATE: PASS`（该调用已把 13 档 `git add`）。
- `test/integration/tool-description-tiers.test.mjs` 3/3 通过（含 `CLI 50-4`·`CLI 50-5`）。
- `test/integration/tiny-mode.test.mjs` 6/6 通过（含 `CLI 50-1`）。
- 本批不新增单测档（§2 已定：提示词正文无单测面），反馈环 = 上述四段脚本 ＋ `doc_check` ＋ 两条集成用例。`test/RTM.md` delta 仍为改写 0 · 删除 0 · 新增 0。

**决策披露：落点外改动 2 份**

| 档 | 为什么在本轮写面之外仍要改 |
|---|---|
| `tool-insert-after.md` · `tool-file-ops.md` | 这两份属 §2 第 5 条的十一档 D1 集合，但不在本 spawn 的调度声明清单里。留着不动，第二轮的「参数面只留身份句」就在十一档中缺两份，模型仍会读到上一轮的完整规则副本。改法与另九份同形（两条身份句），无其它改动。 |

**自审与评审轮（终止态）**

- **内部差异审计（explore，只读）**：五条目标文字与十一档参数行逐条判 `MATCH`；落点外改动 0（该审计无 git 上下文，未判「仓库内其它档未动」）；判据不可复现项只列了「E2 落盘句逐字未动」需 diff 一侧。`VERDICT: converged`。
- **代码评审（advisor，`type=code`，对象 = 本轮 13 档）**：`VERDICT: pass`，🔴 0 · 🟡 2 · 🔵 4。六条全部指向 §2 自己写的目标文字或既有散文，没有一条是本轮实施失误（详见下段）。
- **修正轮**：0 轮（评审无 🔴，两条 🟡 均为 advisory，须由 §2 改文字才能动）。
- **终止态**：`clean` —— 本轮交付对 §2 目标文字逐字落盘，机器判据全绿；下列六条为设计侧待裁项，本席不改（改即偏离已批准的 §2 文字）。

**评审六条（逐条落在这里，父代理收口读本段）**

1. 🟡 `normal-coding-workflow.md`：同一节里「Requirement entries also land in the requirement docs / ledger; the survey-evidence line sits in batch record §2.」与三行后的「a small one (a typo, a one-line fix) runs 读文档 → 改 → 验证 → 更新所属文档 and leaves a `task`」并读时互相打架——small／medium 形态无需求条目、按 E2b 也不开批档。属第 1 条要消灭的那类邻句矛盾，只是该句未列入第 1 条的落点。
2. 🟡 `tool-execute.md`：「`project` is required unless you pass `workdir`.」把必带写成无条件；`write-gate-ledger.mjs` 的 `ledgerBindWriteConflict` 首两句是 `if (!agent?.config?.agent?.engineering) return null` 与 `if (!(depth === 0)) return null`，普通模式与子代理不过这道门。同句也是 `discipline-engineering.md` 写门节「`execute` needs it without `workdir`」的近乎逐字副本，而第 5 条正把这类口径收回纪律档；十一份里只此一份写出义务。
3. 🔵 `tool-edit.md` · `tool-execute.md` · `tool-memory.md`：两条 D1 行没有 `Parameters:` 小节承托（另八份有），读者读不出它们是参数。
4. 🔵 `tool-write.md`：「The write is one in-place `writeFile` of the whole content」在注入径下不成立——`write-path.mjs` 的 `tryInjectedPath` 命中即 `return { written: true, via: "editor" }`；实质结论（无暂存档、无 rename、无崩溃安全换页）两条径都成立，只是措辞过窄。
5. 🔵 `tool-memory.md`：三段差异句是 `write-gate-params.mjs` 常量 `LEDGER_PARAM_DESC_MEMORY` 的近乎逐字第二份，同一条规则两处同文。
6. 🔵 `normal-coding-workflow.md`：节头「### One process, sized depth」与首条粗体「**One process, sized depth** — every task starts by reading the docs」逐字重复。

**落地核对：无**（本批落盘未使任何需求档或设计档的句子失真；上段六条是提示词正文与代码／纪律档之间的落差，不是落地把某条设计句写假。）

**修复轮 3 落盘（对 §2「修复轮 3（对用户 16:15 六条裁定）」）**

**范围**：`thincoder-core/prompts/knowledge/` 下 9 档，规则本体未动（`.mjs`、schema 参数描述、`aliases:` 行未改）

- 第 1 · 6 条：`normal-coding-workflow.md`
- 第 2 · 3 条：`tool-execute.md`
- 第 3 · 4 条：`tool-write.md`
- 第 3 · 5 条：`tool-memory.md`
- 第 3 条：`tool-edit.md`
- 第 3 条的名字形：`tool-apply-patch.md` · `tool-file-ops.md` · `tool-bash.md` · `tool-ssh.md`

**逐条落法**（对 §2 目标文字逐字）

| 条 | 档 | 状态 | 落法 |
|---|---|---|---|
| 第 1 条 | `normal-coding-workflow.md` | ✅ | 三处：`Deliver one line` 换四行条件句；`Requirement entries also land in …` 换两句（complex ∥ medium·small）；小形行逐字不动 |
| 第 2 条 | `tool-execute.md` | ✅ | `project` 续行换条件在前短句 `is asked for only where the engineering write gate applies, and only when the call passes no workdir` |
| 第 3 条 | 9 档 | ✅ | 裸名七档（`write` · `apply-patch` · `file-ops` · `bash` · `ssh` · `execute` · `memory`）；`ssh` 只 `- ledger:` 一行、行内带 `get`／`put` 一句；`edit` · `execute` · `memory` 补 `Parameters:` 标题、标题下裸名；`insert-after` · `delete` · `hashline-edit` 仍反引号 |
| 第 4 条 | `tool-write.md` | ✅ | 写路换两行：一次落盘、无临时档无 rename；路由 = 编辑器接入时宿主编辑器写、否则原地 `writeFile`，两路都无崩溃安全换页 |
| 第 5 条 | `tool-memory.md` | ✅ | 删三句，只留 `Parameters:` ＋ 两行身份句 |
| 第 6 条 | `normal-coding-workflow.md` | ✅ | 删首条粗体重复（标题留名）；四行续行补 2 空格缩进，与 §2 目标文字逐字一致 |

**机器读数**（按 §2 修复轮 3 各条自己的判据，落盘后跑）

| 判据 | 读数 |
|---|---|
| 第 1 条 `Requirement entries also land in` | 0 |
| 第 1 条 `every task` ∥ `into batch record §2 itself` | 各 1 处，且不在同一处 |
| 第 1 条 `Medium and small carry no requirement entry` | 1 |
| 第 2 条 `is required unless you pass`（`tool-execute.md`） | 0 |
| 第 3 条 名字形 | 裸名 7 档 · 反引号 3 档 · `Parameters:` 标题 11 / 11 |
| 第 4 条 `one in-place …writeFile` ∥ `when an editor is wired in` | 0 ∥ 命中 |
| 第 5 条 `Only a write landing in the` ∥ `has no locating parameter of its own` | 0 ∥ 0 |
| 第 6 条 `**One process, sized depth**` ∥ `### One process, sized depth` | 0 ∥ 1 |
| 目标文字逐字（从 §2 各段代码围栏取出，与盘上整块比对） | 7 / 7 verbatim |

**改前 → 改后字符数**（同尺 `readFileSync(path,"utf8").length`；改前 = 本 spawn 起点的 9 档绝对值，即上一轮落盘后的工作树，不是 HEAD）

| 档 | 改前 | 改后 | 档 | 改前 | 改后 |
|---|---|---|---|---|---|
| `normal-coding-workflow.md` | 13459 | 13727 | `tool-bash.md` | 3113 | 3109 |
| `tool-execute.md` | 1782 | 1855 | `tool-ssh.md` | 8164 | 8162 |
| `tool-write.md` | 735 | 811 | `tool-memory.md` | 2451 | 2100 |
| `tool-apply-patch.md` | 2132 | 2128 | `tool-edit.md` | 3511 | 3519 |
| `tool-file-ops.md` | 972 | 968 | **合计** | **36319** | **36379** |

**门与用例**

- `doc_check` `mode:"gate"` 判 9 档 → `DOC-CHECK GATE: PASS`（落盘后一次；补 2 空格缩进后复跑一次，仍 PASS）。
- `node --test test/integration/tool-description-tiers.test.mjs test/integration/tiny-mode.test.mjs`
  → `tests 9 / pass 9 / fail 0`（含 `CLI 50-4` · `CLI 50-5` · `CLI 50-1`；改动全落盘后复跑一次，读数相同）。
- 行宽：本轮新增行无一行超 300；盘上仍超 300 的行全是本轮未动的既有行（`tool-execute` 路由行、`tool-apply-patch` 的 `patch` 行与 hunk 行、
  `tool-bash` Notes 行、`tool-ssh` 参数行等），`doc_check` 对 `prompts/` 逐行判为 PASS。

**邻句扫描**（用户第 1 条第二段的要求）：本轮改过的 9 档全部整档读过（非 grep 命中），改后再读一遍。

| 档 | 命中 |
|---|---|
| `normal-coding-workflow.md` | 第 6 条的重复已删；两条残留见评审六条第 6 条（`a plan in your reply text …` 与 `checks this line item item by item`，均是本轮未动的邻句） |
| `tool-execute.md` | 旧的 `is required unless …` 已换；`fallbackDeclared` 落差见评审六条第 5 条 |
| `tool-write.md` | 无。`write replaces the WHOLE file` 与两路写不冲突（两路都整档写） |
| `tool-memory.md` | 无。参数两行之后直接接 `Layer = …`，三句式已删净 |
| `tool-edit.md` | 无。`Parameters:` 压在两项清单上的读法见评审六条第 4 条 |
| `tool-apply-patch.md` · `tool-file-ops.md` · `tool-bash.md` · `tool-ssh.md` | 无。`tool-bash.md` 的 `project` 差异句随名字形读通；`tool-ssh.md` 只有 `ledger` 行、无 `project` 行 |

**决策披露：落点外改动 1 份**

| 档 | 为什么在本轮写面之外仍要改 |
|---|---|
| `tool-edit.md` | 不在本 spawn 的调度声明清单里，但 §2 第 3 条的落点表点名该档「补 `Parameters:` 标题」；不落则第 3 条只完成 2/3（该档两行仍是反引号名且无标题）。改法与另两档同形，无其它改动。 |

**自审与评审轮（终止态）**

- **内部差异审计（explore，只读）**：15 条设计项全 `MATCH`（逐条给出盘上原句）。`VERDICT: divergent (1 item)`
  —— 那 1 条是 §2「落点与读数（修复轮 3）」表写 5 档、而第 3 条实际点名 8 档裸名（落地 9 档）的 `DOC-DRIFT`，属 §2 文字。
  审计另修正一处口径：第 1 条的 `Deliver one line` 桶在盘上是五行（设计四行 ＋ 原有的 `share one shape` 续行）。
- **代码评审（advisor，`type=code`，对象 = 本轮 9 档）**：`VERDICT: changes-required`，🔴 0 · 🟡 5 · 🔵 1。
  第 1 条（§5 无本轮记录，must-fix）由本段补写消解；第 2–5 条全部指向 §2 的目标文字、落点表或判据脚本，属设计侧，本席不改。
- **修正轮：1 轮** —— 第 6 条续行补 2 空格缩进，使整块与 §2 目标文字逐字一致（原先续行在行首、与设计围栏差两格）；另本段补写。
- **终止态：`clean`** —— 实施侧收敛：9 档对 §2 目标文字逐字落盘、机器判据全绿、门 PASS、集成 9/9。下列六条是设计侧待裁项。

**评审六条（逐条落在这里，父代理收口读本段）**

1. 🟡 **must-fix｜已消解**：§5 缺本轮记录，而机械判据只看「非空」，看不出这一轮没记。本段即补（落法 · 读数 · 字符数 · 门与用例 · 邻句扫描）。
2. 🟡 **§2 落点表与门只列 5 档**：`### 落点与读数（修复轮 3）` 五行，门写「`doc_check` `mode:"gate"`，判上面五档」，
   而第 3 条按「五档改裸名、三档留反引号、三档补标题」实际改了 9 档（多 `tool-apply-patch` · `tool-file-ops` · `tool-bash` · `tool-ssh`）。
   按表判「本轮动了哪几档」会漏四档。本席按第 3 条的规则落，交设计席补表与门的档名清单。
3. 🟡 **§2「机器可断言的验收」的 D1 脚本未改成形判定**：该段脚本的 `has` 助手仍按反引号前缀判，
   而第 3 条明文「D1 脚本改用形判定」。按旧脚本复跑得 3 / 11，与同段的「预期 `ledger 11 / 11`」冲突。
   本席按形判定另测（见机器读数第 3 条）；旧脚本留 §2 修，否则父代理按记录自己的判据复跑会读到红。
4. 🟡 **`Parameters:` 标题压在两项清单上**：`tool-edit` · `tool-execute` · `tool-memory` 三档标题下只有 `ledger` / `project` 两项，
   另六档同一标题引出的是该工具的完整参数表（如 `- path (required): File path (relative to cwd or absolute)`）。
   同名标题三处一个意思、六处另一个意思，读者会把这两个参数当成该工具的全部参数
   （`tool-edit` 的 `line` / `startLine` / `old_string` 等仍写在标题之上的散文里）。标题是第 3 条明文要求，本席不擅改。
5. 🟡 **`tool-execute.md` 的 `project` 句还有一层**：句子说 `only when the call passes no workdir`，
   而 `thincoder-core/agent/write-gate-ledger.mjs` 的 `ledgerGateTargets` 是 `return wd ? { paths: [wd], fallbackDeclared: declared } : onlyDeclared()`
   —— 带 `workdir` 时 `project` 仍作 `fallbackDeclared` 参与判序（无项目声明即拒的一支、窄口补位一支都在其后）。
   按「asked for（必带与否）」读成立，按「不起作用」读不成立；`tools/execute.mjs` 自己的注释与之互斥，哪一侧权威是代码侧问题，交设计席定口径。
6. 🔵 **`normal-coding-workflow.md` 的两处条件收口不完整**：`(a plan in your reply text does not stand in for it):`
   与四行后 `the survey stays in the reply` 并读仍偏紧；`checks this line item item by item` 未按形收口。
   两句都是本轮未动的邻句，属第 1 条要消灭的同一类，列此待裁。

**落地核对**：无（本批落盘未使任何需求档或设计档的句子失真；第 4 · 5 条是本轮目标文字与代码之间的落差，属设计文字面）

**修复轮 4 落盘（对 §2 必修 2：三档 `Write-gate parameters:` 标题）**

**范围**：`thincoder-core/prompts/knowledge/` 下 3 档——`tool-edit.md` · `tool-execute.md` · `tool-memory.md`。改动只有一处：标题行 `Parameters:` 换成 `Write-gate parameters:`（§2「三档的目标文字（必修 2，逐字）」）。

标题行以下逐字未动：两条身份句（裸名形）、`tool-execute.md` 的 `project` 2 空格续行、`tool-memory.md` 标题之后的 `Layer =` 段。`.mjs`、schema 参数描述、`aliases:` 行、另 27 档提示词正文均未改。

**逐档落法**

| 档 | 状态 | 落法 |
|---|---|---|
| `tool-edit.md` | ✅ | 标题行换名；位置未动（仍在「…Per-entry shape and targeting are in the schema.」段之后） |
| `tool-execute.md` | ✅ | 标题行换名；其下两条身份句 + `project` 2 空格续行逐字保留 |
| `tool-memory.md` | ✅ | 标题行换名；其下两条身份句 + 紧随的 `Layer =` 段逐字保留 |

**机器读数（同尺：§2「机器可断言的验收」的 D1 判据脚本，从仓根复跑）**

| 判据 | 改前（索引树 = 本 spawn 起点） | 改后（工作树） |
|---|---|---|
| D1 判据脚本 `不符档数` | 3（`tool-edit` · `tool-execute` · `tool-memory`，`Parameters:` 下自有行 0、写门行 2） | 0 |
| 三档独占一行 `Write-gate parameters:` | 0 / 0 / 0 | 1 / 1 / 1 |
| 三档独占一行 `Parameters:` | 1 / 1 / 1 | 0 / 0 / 0 |
| 三档两行写门行同形 | true / true / true | true / true / true |
| 11 份 D1 档标题分布 | `Parameters:` 11 | `Parameters:` 8 · `Write-gate parameters:` 3 |

反向侧照跑：`git show HEAD:…` 判得 `不符档数 = 11`（HEAD 里 D1 两行尚未落盘）；`git show :…`（索引树，即本轮起点）判得 `不符档数 = 3`，与 §2 记的改前读数一致。

判据在工作树得 0，在同一脚本的改前输入上得 3 / 11，故这个 0 不是判据自己不会红。

**改前 → 改后字符数**（同尺 `readFileSync(path,"utf8").length`）

| 档 | 改前 | 改后 |
|---|---|---|
| `tool-edit.md` | 3519 | 3530 |
| `tool-execute.md` | 1855 | 1866 |
| `tool-memory.md` | 2100 | 2111 |
| 合计 | 7474 | 7507 |

**门与用例**

- `doc_check` `mode:"gate"` 判上述 3 档 → `DOC-CHECK GATE: PASS`（该调用已把 3 档 `git add`）。
- `node --test test/integration/tool-description-tiers.test.mjs test/integration/tiny-mode.test.mjs` → `tests 9` / `pass 9` / `fail 0`（含 `CLI 50-1` · `CLI 50-4` · `CLI 50-5` · `CLI 50-7`）。
- 标题换名不影响任一条：`CLI 50-4` 的「展开面正文逐字等于主题全文」比的是同一份档，`CLI 50-5` 的 `WRITE_GATE_SECTION` 指的是 `prompts/discipline-engineering.md` 的节标题，不是这三档。
- 全仓 `*.mjs` 对 `Parameters:` 零命中，`test/` 对 `tool-edit` / `tool-execute` / `tool-memory` 零命中 ⇒ 无代码或用例按旧标题取值。
- `test/RTM.md` delta 仍为改写 0 · 删除 0 · 新增 0；本批不新增单测档（提示词正文无单测面）。

**自审与评审轮（终止态）**

- **内部差异审计（explore，只读）**：三档逐档判 ① 标题行 ② 参数块逐字 ③ 块外未动，全 `MATCH`；偏差四类（PARTIAL / SILENT-SIMPLIFICATION / DOC-DRIFT / OUT-OF-LIST）均未发现。`VERDICT: MATCH`。
- **代码评审（advisor，`type=code`，对象 = 上述 3 档）**：`VERDICT: pass`，🔴 0 · 🟡 2 · 🔵 0，无 must-fix。
- 评审第 1 条 🟡：§5 缺本轮记录、且修复轮 3 的读数「`Parameters:` 标题 11 / 11」已与盘不符（现为 8 + 3）——由本段补写与上表新读数消解。
- 评审第 2 条 🟡：`tool-execute.md` 的 `project` 续行在「带 `workdir` 时 `project` 仍随行」这一层不成立（`write-gate-ledger.mjs` 的 `ledgerGateTargets` 返回 `fallbackDeclared`）——§1 已裁定「记 §6，下批」，本轮不动作，非本轮缺陷。
- **修正轮：0 轮**（审计与评审均无本轮实施失误需修）。
- **终止态：`clean`** —— 三档对 §2 必修 2 的目标文字逐字落盘，D1 判据脚本 `不符档数 = 0`，门 PASS，集成 9/9。

**决策披露：落点外改动 0 份**——本轮只动本 spawn 调度声明清单里的 3 档，无其它文件。

**落地核对：无**（本轮落盘未使任何需求档或设计档的句子失真；标题改名与 `docs/core/design/` 各档无对应承诺，评审第 2 条是目标文字与代码之间的落差，属设计文字面，已在 §1 裁定下批）。

## §6 验证与收口（父代理）

## 交付核验（父代理，2026-11-21 17:2x）

**结论：普查 32 条不符中，落地面上的全部落地；剩余 5 条是记录面与未扫面，不是未修的错。**

### 最终账（32 条去路）

| 去路 | 条 | 说明 |
|---|---|---|
| `#2611` 已修 | 8 | 6 条硬伤 + 父代理四批压简造成的 2 条回归 |
| 本批已修 | 19 | A1–A3、B1–B7、C1–C7、D1、E1–E3、E3b、F1 |
| 记录面／未扫面 | 5 | 见下「未处置」 |
| 代码侧缺陷（非文档） | 2 | `batch.mjs` 的 `value` 参数描述缺一项；`manifest.mjs` 文件头注释写 16 个节点实为 15 |

### 父侧独立读数

- 改动档 **30 份**，合计约 **+400 字符**——**改错不是压缩，改对了就要把条件写清，所以增字**。
- `ledger` 参数行 **11/11**；`project` **10/11**，不带者 `tool-ssh`。
- `SKIP_DIRS` 实测 **42 项**。
- `Parameters:` 标题分布 **8／3**（8 份完整表、3 份写门专属标题）。
- `doc_check` 各轮对改动档全 PASS；本批最后一次 3 档 PASS。
- 集成：`tool-description-tiers` **3/3**、`tiny-mode` **6/6**，合计 9/9。
- **反向验证**：D1 判据脚本在工作树读 `不符档数 = 0`，而 `git show :` = 3、`git show HEAD:` = 11——**改前输入会触发不符，所以这个 0 不是空跑。**

### 未处置（5 条，均为记录面或未扫面）

1. §2 第 1 条：「`Parameters:` 与 `Write-gate parameters:` 并存」的陈旧段未删，D1 段是最终裁定。
2. §2 未把 A1 列入「落盘断行」清单（A1 单行实测 397 字符，超 300）。
3. §2 有一处用「第 30 行」定位，应改用原句。
4. §2 状态行写「修复轮 4」但无对应小节。
5. **邻句扫描剩 19 档未扫**——设计席正确写成「未扫」而非「已扫无」，归普查批 `#2610`。

### 本批的返工明细（含我造成的）

| 轮 | 谁的问题 | 代价 |
|---|---|---|
| `#90` 第 13 条 | **我**判「先落地、收口再裁」 | 落地后撞墙，十一份档要再改一次 |
| `#95` 第 1、2 条 | **我的指令**只覆盖被点名的那句 | 补一轮邻句扫描 |
| `#98` 第 3 条 | **我**把「六档」当成事实 | 数出来是 26 份里 3 份 |
| `#92`/`#95`/`#98` | 设计席自己扫出的超长行、活副本 | 省了我三轮 |

**判断错的模式**：三次「转述当事实」（档名、档数、`team-ledger-cmd.mjs` 是否存在），全部由设计席回盘纠正。**没有一次是我自己发现的。**

### 判据的三次迭代（D1 参数面）

1. 都不写 —— 错：模型不知道要传号，写入必被拒。
2. 把完整规则抄进十一份 —— 错：违反单源。
3. 只写身份句 + 写门专属标题 —— 现态。

**一条判据改三次，因为每一版都有一个我没想到的读法。**

### 落地核对

**无。** 本批没有使任何设计句失效的落地；§2 里被实施席改掉的都是陈旧读数，不是设计意图。

### 台账

`#2615`（core · 归批 · 在途）本笔结清。

### 新债

**本批无新债。** 代码侧两条缺陷待用户裁定是否立账；邻句扫描 19 档归 `#2610`。
