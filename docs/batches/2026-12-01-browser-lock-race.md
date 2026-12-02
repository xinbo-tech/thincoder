# 2026-12-01 · browser-lock-race
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-12-01 · 来源 = 用户指令「修」——四次全量集成中 bash#3 的 34-1 报 `EEXIST: file already exists, open '…/.thincoder/browser/session.lock'`，34-2 连带卡到 120s 超时；另三次全绿（时序相关）。
> 台账 = #118「browser-lock-race」（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-12-01
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 2f54c545778bb2595d0b195f7005ce3d028a9234
<§1 模板占位：本批条目 / 关键判据 / 授权口径>
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

## 根因

`thincoder-core/browser/pool.mjs` 的 `REAL.claim`：

```js
/** 创建即领取：`wx` 成功才算获得（EEXIST ⇒ false）。「先查后建」在两实例同时首开那一窗必漏。 */
claim: (path, text) => {
  mkdirSync(dirname(path), { recursive: true })
  const fd = openSync(path, "wx")     // ← EEXIST 直接抛，没接
  try { writeSync(fd, text) } finally { closeSync(fd) }
  return true
},
```

注释声明的契约是「EEXIST ⇒ false」（竞争失败，交给外层四形重判），实现却没有 `try/catch` —— `openSync(path, "wx")` 在锁已被抢时抛 `EEXIST`，异常一路穿过 `claimSlot` → `attachOrLaunch`，落成动作的失败回执。

于是「两个实例同时首用」这条核心承诺（`BROWSER-TOOL.md` §3「共享 pool 记录持有者与使用者」、`browser-shared-pool` 34-1 断言「只拉起一台浏览器，两边都拿到会话」）在**竞争时序**下不成立：输的一边把「别人正在启动」当成错误交出去，而不是等待或接管。34-2 的超时是它的下游——一方没进等待形，浏览器迟迟起不来，`/json/version` 探针 2 s 无应答，子进程耗到 120 s 上限。

红不红取决于两进程启动的相对时序，所以四次全量里红一次。

## 修法

1. `REAL.claim` 按契约捕 `EEXIST` ⇒ 返回 `false`（其它错误照旧抛——磁盘满、权限这类不是竞争）。
2. 竞争失败后加一次短退避（`WAIT_POLL_MS`）再重判：`CLAIM_ATTEMPTS` 只有 5 次，赢家写回锁之前输家可能把 5 次尝试烧光，落到「pool did not settle」的第二类假失败。退避把「立即重判」改成「等赢家一步」，与「等待」形的 50 ms 轮询同拍。
3. 设计档 §3 补一句领取契约（竞争失败不抛错、外层按四形重判）。

## 验收

- 单测：两个逻辑实例（同进程、`_deps.pid` 区分）同时 `attachOrLaunch` ⇒ **都不抛**，且收敛到同一台浏览器（一个持有、一个接入）；另证 `claim` 竞争失败返回 `false` 而非抛出。
- 真跑 `browser-shared-pool` 34-1 ∥ 34-2 ∥ 34-3 全绿。
- 全量集成集绿。

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| thincoder-core/browser/pool.mjs | `REAL.claim` 捕 EEXIST ⇒ false；竞争失败后退避一拍 |
| docs/core/design/BROWSER-TOOL.md | §3 补领取契约一句 |
| docs/batches/2026-12-01-browser-lock-race.test.mjs | 本批单元测试（收口即删） |

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🟡 | New | `docs/core/design/BROWSER-TOOL.md` §3「领取是原子的」引用「外层按四形重判」，但本档只有 §1「模块」…§6「验证」，全文无「四形」（接入/持有/等待/接管）定义；`thincoder-core/browser/pool.mjs` 档头「`docs/core/design/BROWSER-TOOL.md` §12」「§12「四形如何不重不漏」」与 `test/integration/browser-shared-pool.test.mjs`「设计：`docs/core/design/BROWSER-TOOL.md` §12 ∥ §12.1」所指的 §12 ∥ §12.1 ∥ §2.4 ∥ §7 S7 在本档均不存在 |
| 2 | 🟡 | New | `docs/batches/2026-12-01-browser-lock-race.test.mjs`「连续两次领取失败后仍收敛（退避一拍，不把 CLAIM_ATTEMPTS 烧光）」：失败次数由读取次数驱动、只到 2 次，而 `thincoder-core/browser/pool.mjs` 的 `CLAIM_ATTEMPTS = 5`——删掉 `attachOrLaunch` 里的 `await d.sleep(WAIT_POLL_MS)` 该用例照旧绿，§5 的「三处重判各加一拍退让」无读数 |
| 3 | 🔵 | New | `docs/batches/2026-12-01-browser-lock-race.test.mjs` 「`attachOrLaunch({ paths, url: null, wantedHeadless: true, io: … })`」对 `thincoder-core/browser/pool.mjs` 的 `export async function attachOrLaunch({ paths, wantedHeadless = true, io = {} } = {})`（无 `url` 参数）；同用例的 `await sleep(5)` 亦非必需——`claimSlot` 的 `d.claim` 在该函数的首个 `await` 之前同步完成 |
| 4 | 🔵 | New | `thincoder-core/browser/pool.mjs` 的 `REAL.claim`「try { writeSync(fd, text) } finally { closeSync(fd) }」：`openSync(…, "wx")` 已建档，`writeSync` 失败时空锁残留；在新的「EEXIST ⇒ false」契约下无人能自愈（`readHolder` 读空档返回 null ⇒ 每次领取都 EEXIST ⇒ 全实例 5 次后报「pool did not settle」），真实原因不再浮出 |

VERDICT: pass
计数：0 🔴 · 2 🟡（均非必修行）· 2 🔵

### 轮次 2（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🟡 | New | `BROWSER-TOOL.md` §3「外层按四形重判」；全档仅 §1–§6，无四形表、无 §12 |
| 2 | 🟡 | New | 本记录 §5「评审轮 1 后的修复」#1 断言已记入 §6；§6 正文为空 |
| 3 | 🟡 | New | `pool.mjs` `REAL.listDir` 的 `catch { return [] }` → `liveUsers` 零条目 → `claimSlot` 调 `d.reclaim` |
| 4 | 🔵 | New | 用例无直调断言；`REAL` 未导出，§2「另证 `claim` 返回 false」只能间接覆盖 |
| 5 | 🔵 | New | §5「验证」段「读数次数驱动」 vs 盘上用例 2 的驱动量 `winnerSettled` |
| 6 | 🔵 | New | §5 无全量集成读数行（§2 验收第 3 项） |

VERDICT: pass
计数：0 🔴 · 3 🟡（均非必修）· 3 🔵

## §4 用户批准（主 agent）

## 批准

用户当轮指令「修」——AUTO 模式，工具调用自动批准。授权范围 = 上一条汇报里建议的「共享浏览器锁竞争」一项。

## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



## 实施

`thincoder-core/browser/pool.mjs`：

1. `REAL.claim` 补 `try/catch`：`EEXIST` ⇒ `false`（其它错误照旧抛——磁盘满 ∥ 权限不是竞争）。这是缺陷本体：注释早已声明该契约，实现漏了。
2. `attachOrLaunch` 的三处「重判」前各加一拍退让（`d.sleep(WAIT_POLL_MS)`）：领取失败 ∥ 接管抢输。否则 `CLAIM_ATTEMPTS = 5` 会在赢家写回锁之前烧光，落成第二类假失败（`pool did not settle`）。
3. 设计档 `docs/core/design/BROWSER-TOOL.md` §3 补领取契约一段。

## 验证

**缺陷复现（修复前）**：本批单测 2/2 **全红**，栈直接指到缺陷行：

```
Error: EEXIST: file already exists, open '…\session.lock'
    at openSync (node:fs:622:18)
    at Object.claim (…/browser/pool.mjs:69:16)
    at claimSlot (…/browser/pool.mjs:190:10)
    at attachOrLaunch (…/browser/pool.mjs:245:26)
```

与线上 34-1 的失败信息同形。

**修复后**：本批单测 **2/2 绿**（用例：① 两实例同时首开——输家不抛、`launches === 1`、各一条标签页、接入者 `starterPid` 为持有者，且**锁未被输家动过**（仍记 111 / 端口未被覆写）；② **退避一拍是承重的**——启动窗 30 ms、退避 50 ms，「无锁」谎报绑定到「赢家是否已把端口写回锁」，反向探针见下）。

**真跑**：`browser-shared-pool`（CLI 34-1/34-2/34-3）连跑三轮，**9/9 全绿**（修前该族单跑 3 次红 2 次）。

## 评审轮 1 后的修复（2🟡 · 2🔵）

- **#2 🟡 用例没证明退避承重**（评审：把三处 `sleep` 全删，原用例也照旧绿）。重写用例：把「无锁」的谎报绑定到**赢家是否已把端口写回锁**（`winnerSettled`），而不是绑定读取次数；启动窗 30 ms、退避 50 ms ⇒ 无退避时 5 次重判在亚毫秒内跑完全落窗内。**反向探针**：把 `WAIT_POLL_MS` 临时置 0 ⇒ 用例 2 抛 `the shared browser pool did not settle (repeated claim races)`；恢复 50 ⇒ 2/2 绿。退避现在有读数。
- **#3 🔵 多余实参与多余等待**：删掉 `url: null`（`attachOrLaunch` 签名无此键）；删掉 `await sleep(5)`，改为注释说明「`claim` 在首个 await 之前同步完成」。
- **#4 🔵 写失败留空锁档**：`claim` 的 `writeSync` 失败时先 `rmSync` 掉刚建的档再抛——否则新契约下空档会让后续每次领取都判「竞争失败」，五次烧完只报 did-not-settle，真因被掩埋。
- **#1 🟡 设计档指针漂移**（`BROWSER-TOOL.md` 全文无 §12/§12.1/§2.4/§7，各模块注释仍引）：评审判「本批不必改；报出放行」。**接受**：属既有状态、横跨六档注释，另批处理；本批新增句里的「四形」已在**评审轮 2** 改为自含表述（接入 / 等待 / 接管），代码注释里的 §12 指针仍留作另批。

## 一次我自己的纪律失误（如实记录）

为做反向探针，我用 `bash` + `Set-Content` 批量改了 `pool.mjs` —— 违反「改文件只用编辑工具」。PowerShell 5.1 的 `Set-Content` 默认编码把 UTF-8 中文注释写坏，`git diff --stat` 立刻显出异常规模（58 增 72 删，远超实际改动）。处置：`git checkout` 恢复该档，用 `edit` 工具重做那两处改动（diff 回到 22 增 3 删），反向探针改用「把 `WAIT_POLL_MS` 临时置 0」这一处 `edit` 完成。教训：**探针本身也必须走编辑工具**，命令工具写盘在这种仓里必坏。

## 评审轮 2 后的修复（3🟡 · 3🔵）

- **#1 🟡 §3 里「四形」无定义（语义悬空）**：改为自含表述——「外层重读端口与锁后按接入 / 等待 / 接管重判」。
- **#3 🟡 `REAL.listDir` 吞掉一切读失败**（既有代码，非本批改动）：`catch { return [] }` 把 EACCES/EPERM/EIO 也当空集 ⇒ `liveUsers` 报零条目 ⇒ 越过「有他实例活条目就不收、不拉起」的门槛去回收同 profile 孤儿。**本轮不改**（不在本批授权面，且改动会触及回收判据），记为技术债，汇报里点明。
- **#4 🔵 「`claim` 返回 false」无直调**：`REAL` 未导出、无法直调；本批改用例 ① 新增两条断言——**锁未被输家动过**（pid 仍 111、端口未被覆写），并在此记明该项为**经两个用例间接覆盖**。
- **#5 🔵 §5 并存两版用例②描述**：已删旧形态，只留「退避一拍是承重的」当前版。
- **#6 🔵 §5 无全量集成读数**：补在下方。

## 轮 2 后读数

- 本批单测 **2/2 绿**（新增「锁未被输家动过」两条断言后重跑）。
- `browser-shared-pool`（CLI 34-1/34-2/34-3）连跑三轮 **9/9 全绿**。
- **全量集成集**：`node test/run.mjs` → **304 tests / 304 pass / 0 fail**（169 s）。

## §6 验证与收口（父代理）

## 收口结论

修好了：`REAL.claim` 现在按它自己注释早先声明的契约接住 `EEXIST ⇒ false`（竞争失败不是错误），`attachOrLaunch` 三处重判前各退让一拍（否则 5 次重判会在赢家写回锁之前烧光）。写失败时不再留空锁档（新契约下空档会让后续每次领取都判竞争失败、真因被掩埋）。

**读数**：修复前本批单测 2/2 全红（栈直指 `pool.mjs:69` 的 `openSync`，与线上 34-1 的 EEXIST 同形）→ 修复后 2/2 绿；`browser-shared-pool` 34-1/34-2/34-3 连跑三轮 **9/9**（修前该族单跑 3 次红 2 次）；全量集成 **304/304、0 失败**；评审两轮共 10 条全部处置。

**两笔留给后续（都已报出、非本批授权面）**：

1. `BROWSER-TOOL.md` 的节号漂移——该档只有 §1–§6，而 `pool.mjs` / `session.mjs` / `cdp.mjs` / `launch.mjs` / `snapshot.mjs` 与集成用例都在引「§12 / §12.1 / §2.4 / §7」。本批新增句已改成自含表述，代码注释里的指针仍悬空。
2. `REAL.listDir` 把一切读目录失败当空集（`catch { return [] }`）——EACCES/EPERM/EIO 下会让 `liveUsers` 报零条目，从而越过「有他实例活条目就不收、不拉起」的门槛去回收同 profile 孤儿。与需求档 §4「不把读失败当空集合」相悖。既有代码，本批未改。

**本批的一处自律失误（已修正并留档）**：曾用 `bash` + `Set-Content` 改 `pool.mjs` 做反向探针，PowerShell 5.1 默认编码把中文注释写坏（`git diff --stat` 显出 58 增/72 删的异常规模）；已 `git checkout` 恢复、用 `edit` 重做改动（diff 回到 22 增/3 删），探针改用「临时把 `WAIT_POLL_MS` 置 0」这一处 `edit` 完成。命令工具写盘在本仓必坏，探针同样受限。
