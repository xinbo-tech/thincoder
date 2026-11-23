# 2026-11-22 · scroll-near-bottom-100px
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-22 · 来源 = 来源 = 用户 2026-11-22 00:32 原话「现在vsc和桌面的主会话滚动锁定阈值是页面高度的一半，用户反应太难锁定了，我想把偏移量阈值调整为100px」，开批授权为同一会话的「开工」。
> 台账 = #2628（render-core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-22
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 5c0d8b49ab58b18de800824a782c6abd967daf57
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

覆盖账 = #2628

### 现状与目标

- 现状：`thincoder-render-core/scroll.mjs` 是唯一算式源——`nearBottomThreshold(clientHeight) = Math.max(NEAR_BOTTOM_MIN_PX, clientHeight * NEAR_BOTTOM_RATIO)`，`NEAR_BOTTOM_RATIO = 0.5`、`NEAR_BOTTOM_MIN_PX = 24`。视口 800px 时阈 400px，视口 1200px 时阈 600px。
- 两个消费端共用这一份，无第二处自持阈值：VSC = `thincoder-vscode/webview/scroll.js` 的 `import { nearBottom } from "../node_modules/@thincoder/render-core/scroll.mjs"`（该目录是指向 `thincoder-render-core` 的 Junction，两侧 `scroll.mjs` SHA256 一致）；桌面 = `thincoder-desktop/renderer/views/chat-scroll.mjs` 的 `import { applyPin, nearBottom } from "/rc/scroll.mjs"`。
- 目标：阈值改为固定 100px，与视口高无关。用户口径 = 半视口在小屏能让位、在大屏要滚很远才解锁，体验上难以停住阅读位置。

### 研究与取证

- 库内 = 已查：「近底|跟随|滚|KD-RC-16」在 `docs/render-core/requirements/RENDER-CORE.md` → §3 滚动与窗口的 RC-S1 写死 `max(24, clientHeight × 0.5)`，本批改这一条。
- 库内 = 已查：「KD-RC-16|近底|NEAR_BOTTOM」在 `docs/render-core/design/RENDER-CORE.md` → 契约表第 84–85 行写死常量值与算式，本批随设计改。
- 库内 = 已查：「固定像素|半个视口|比例」在设计档 → 零命中。那段「固定像素是绝对量…稳定口径只有比例」的论证只活在 `thincoder-render-core/scroll.mjs` 的注释里，设计档未登记该判据，本批要把新判据写进设计档并把旧注释改掉。
- 库内 = 已查：`nearBottomThreshold` 消费点 → 只有上述两端与集成用例 `test/integration/vsc-scroll-follow.test.mjs`。
- 库外 = B 类：改动面 = `thincoder-render-core/scroll.mjs`、两端消费面（只核不改）、`test/integration/vsc-scroll-follow.test.mjs`、两份 render-core 文档；外部断言 = 零。

### 已定决定

- **已定决定**：近底阈值改为固定 100 像素，与视口高无关；标准与需求档 RC-S1 同批改 · 依据：「现在vsc和桌面的主会话滚动锁定阈值是页面高度的一半，用户反应太难锁定了，我想把偏移量阈值调整为100px」 · 时间：2026-11-22 00:32
- 待用户确认：改成固定值后 `NEAR_BOTTOM_MIN_PX`（24）失去意义，是否删掉这一常量并把算式收成一个数值。设计不得自行决定这一点。
- 影响面声明：这把尺同时管跟随解锁、VSC「回到底部」按钮显隐、未读计数清账三处，改阈值三处同变。这是既有设计，不是本批追加。

- **已定决定**：常量收法选 A——删掉 `NEAR_BOTTOM_MIN_PX`，算式收成单一 `NEAR_BOTTOM_PX = 100`；`nearBottomThreshold` 的 `clientHeight` 形参随之失去作用，保留还是删由设计给理由（需求只定 100 这个值） · 依据：「A」 · 时间：2026-11-22 00:33
- RC-S1 那一版按已写内容推进；用户看过该行未提异议。

- **自动推进**：已授权 · 范围 = 本批 #2628 全部剩余步骤（设计、评审各轮、再修、实现派单、收口结算） · 起算 2026-11-22 00:33 · 依据：「开工，自动跑完」

### fix round 1 指令（评审 4 条，全部裁定接受）

评审建议栏是评审者的意见，本批逐条接受，按下列落点执行。

- 1（🔴 集成验收缺口）：本批唯一目的——跟随在 100px 处停止——没有业务级验收。`VSC 2-1` 三条断言在新旧阈下都成立：wheel 解钉是手势驱动（`deltaY: -100` 即解钉，与距离无关），另两条用 gap 0 与 gap 500，两者在新旧阈下同读。处置：先在 `test/RTM.md` / `test/rtm/ends.md` 定 case 号与标题，再在 `test/integration/vsc-scroll-follow.test.mjs` 加一条断言——streaming 中用非手势方式（`dragTo` 或程序化写 `scrollTop`）停在离底 (100, 400) 区间，断言后续帧不写 `scrollTop`（停止跟随）；同一位置在旧阈下仍跟随。case 号写进 §2 集成差量。
- 2（🟡 调查证据过时）：§2 写 F-W2「仍写「按半视口且至少 24px 的近底阈」」，而该行已改为「到期按近底阈恢复（阈值单源 = …RC-S1，本档不复述数值）」。改这条证据，并撤掉或收窄对应的上抛·待裁。
- 3（🟡 悬空指针只修一半）：`thincoder-vscode/webview/ui.js` 的 `initScrollFollow` 注释本批要动，其中的「§5「滚动策略族」∥ §2 KD-RC-17」与「`docs/vsc/design/WEBVIEW.md` §5.5」两处都挂空（设计档 §5 是「发行、会话恢复与验证」；VSC 设计档 §5 是「AUTO 与会话模式」）。改为 §3「滚动与窗口」∥ §5，端面改指 `docs/vsc/design/WEBVIEW.md` §2「布局与滚动」。
- 4（🟡 尺寸判据不合 CODE-TIER）：§2 的「尺 = `node` 读全文按 `\n` 切分」、逐档行数表、以及对 800 线的设计时判定都撤掉。留一句结论：所列档无一越 500 设计时线，分拆列全「—」；要读数就按 `countContentLines`。

报告格式：逐条 `编号 → 改动`，给文件路径与落下的原话。本轮不改代码。

### fix round 2 指令（评审轮 2 的 3 条新 finding，只改 §2）

评审轮 2 判 pass、token 已发。以下三条只改批档 §2，不动设计档——token 绑定已审字节，改设计档即废。

- 5（🟡 RTM 故事节注未入改名范围）：§2 受影响文件 7 只写「故事 `VSC 2` 的目的段按新阈重述」，而 `test/rtm/ends.md` 的 `VSC 2` 节注才是进入口与交互组件所在：「进入口 = VSC 聊天面板消息区，一次流式回合进行中上滚。」与「三态（上滚量）= 2-1 一个用例覆盖三种上滚量（不足 ∥ 恰等于 ∥ 超过半视口）」。`2-2` 以拖条进入，且不是上滚量腿。把节注一并纳入：进入口改「上滚 ∥ 拖条（非手势位移）」，交互组件补近底判据，「三态（上滚量）…不足 ∥ 恰等于 ∥ 超过半视口」换成新阈下两态（99px 仍贴底 ∥ 300px 停跟）加 2-1 的手势解钉与宽限窗。
- 6（🟡 同一类挂空指针只修一半）：`test/integration/vsc-scroll-follow.test.mjs` 文件头写「设计 `docs/vsc/design/WEBVIEW.md` §5.5）」，该档 §5 是「AUTO 与会话模式」、无 §5.5，真正持有本机制的是 §2「布局与滚动」。受影响文件 5 已在改这个文件头，指针一并改掉。
- 7（🔵 case 标题边界与需求不一致）：`VSC 2-2` 拟用标题「离底超过 100px 就停跟」，而 RC-S1 是「仅在距离严格小于阈值时判近底」、设计档 §3 是「恰等于阈值返回 false」——100px 整就停跟。标题会先落 `test/rtm/ends.md` 再落测试，改成按规则措辞：「离底 100px 起就停跟（非手势位移：99px 仍贴底 ∥ 300px 不再写视口）」。

本轮不动设计档、不改代码；报告逐条给落点原话。

- **自动推进**：未授权 · 结束原因 = 该批收口 · 时间 = 2026-11-22
## §2 批次任务与设计（eng-designer）
**状态行**：设计完成



### 本批条目（覆盖）

- 覆盖账 = §1「覆盖账 = #2628」；本批条目 1 条：近底阈改为固定 100 像素，覆盖需求 `docs/render-core/requirements/RENDER-CORE.md` §3「滚动与窗口」RC-S1。
- 明示不在本批：上滚解钉语义（RC-S3）、pin 写门与近底自愈（RC-S2）、未读计数簿记（RC-S4）、消息窗裁剪与历史分页（RC-S4 ∥ VSC F-W3）、回底钮位置与形状、桌面与 server 的装配。它们读同一判据，本批只改判据的值与它的入参面，不重定义这些行为。
- 明示不写：需求档（主 agent 的笔）。RC-S1 已写成「阈值为固定 100 像素，与视口高无关……阈值恒为 100」，设计与之对齐。

### 设计档落点

- `docs/render-core/design/RENDER-CORE.md` §3「滚动与窗口」已落：契约表写 `NEAR_BOTTOM_PX` / `PIN_GRACE_MS` = `100px` / `600ms`，`nearBottomThreshold()` 行写无参数、恒返 100px；表后两段在档——阈口径的理由段（固定值为什么不随视口变、为什么不再要下限常量）与边界段（一个阈值、无按载体覆写入口、三处消费同变）。
- 本批改动的文档只有这一份设计档；需求档与 VSC/Desktop 设计档零改动（VSC 设计档 §2「布局与滚动」不复述阈值，已核）。

### 机制设计

- **值源**：`thincoder-render-core/scroll.mjs` 导出 `NEAR_BOTTOM_PX = 100`，取代 `NEAR_BOTTOM_RATIO`（0.5）与 `NEAR_BOTTOM_MIN_PX`（24）两个导出（用户定 A）。
- **判据入口**：`nearBottomThreshold()` 零参数，返回 `NEAR_BOTTOM_PX`。**形参 `clientHeight` 删除**（§1 把这一处交给设计）：需求把阈值钉成与几何无关的常量，一个不影响结果的形参会邀请调用方按视口算一个不参与判断的值，且 JS 静默收下不报错；本仓该函数的引用只有 `scroll.mjs` 内部的一处调用与集成用例的一处断言，删形参不动任何外部契约。
- **判据本体**：`nearBottom(el)` 算式不变——三读数归一（非有限按 0）、`scrollHeight - scrollTop - clientHeight` 严格小于阈值；只把调用点改成零参调用。`clientHeight` 仍是距离的被减项，只是不再喂给阈值。
- **函数名保留**：不从 `nearBottom` 内联掉 `nearBottomThreshold`。§1 的「保留还是删」问的是形参；函数是这条判据唯一可点名的坐标，设计档 §3 与两端注释都按它指认单源。
- **端侧只改注释，零逻辑改动**：三处消费都只调 `nearBottom` ∕ `applyPin`，无自持阈值。要改的字句是那些把「阈 = 视口比例」当事实写的注释——值一变它们就成了假话。
- **交互后果（阈值的直接后果，不是新决定）**：离底超过 100 像素即不再算近底——跟随更早解钉，VSC 回底钮更早出现，未读计数在离底 100 像素以外不再清账。用户要的就是「只有贴近底部才算在底部」，这三处同变，本批不为任一处另设口径。
- **顺手修一条挂空指针（本批改动面内）**：`thincoder-render-core/scroll.mjs` 头部注释把设计档指成 `§2 KD-RC-8 ④ ∕ §5「滚动策略族」` 与 `§2 KD-RC-16 ∥ §5 条 5`，而设计档没有这些编号与节名（§2 是公共导出契约，§5 是发行、会话恢复与验证）。改为按节名指认 `docs/render-core/design/RENDER-CORE.md` §3「滚动与窗口」与 §5「发行、会话恢复与验证」。

### 受影响文件与测试覆盖

1. `thincoder-render-core/scroll.mjs`（源，唯一值源）：常量导出替换；`nearBottomThreshold` 去形参；`nearBottom` 调用点改零参；头部与常量注释段按新口径重写（含上条的指针修正）。
2. `thincoder-vscode/webview/scroll.js`（源，注释一行）：`updateScrollBottomVisibility` 上方「阈按视口比例」改为只指认 `nearBottom` 单源、不复述阈形。逻辑零改。
3. `thincoder-vscode/webview/ui.js`（源，注释一段，只动 `initScrollFollow` 上方那段）：三处字句——「半视口距离判据」改为「近底距离判据」；「`docs/render-core/design/RENDER-CORE.md` §5「滚动策略族」∥ §2 KD-RC-17」改为 §3「滚动与窗口」∥ §5；「`docs/vsc/design/WEBVIEW.md` §5.5」改为 §2「布局与滚动」。逻辑零改。
4. `thincoder-desktop/renderer/views/chat-scroll.mjs`（源，注释两行）：头注「阈 = 视口比例——算式单源 = 核 `nearBottomThreshold`；本端零自持像素常量」改为「阈 = 核 `nearBottom` 单源（固定 100px）；本端零自持阈值常量」。逻辑零改。
5. `test/integration/vsc-scroll-follow.test.mjs`（集成用例 `VSC 2-1` ∥ 新增 `VSC 2-2`）：`VSC 2-1` 里 `assert.equal(nearBottomThreshold(host.el.clientHeight), 400, …)` 改为 `nearBottomThreshold()` 恒 100 且 `nearBottomThreshold.length === 0`；文件头与测试标题里的「视口比例阈」「半视口」措辞改按阈值；文件头里「设计 `docs/vsc/design/WEBVIEW.md` §5.5」改为 §2「布局与滚动」（该档 §5 是「AUTO 与会话模式」、无 §5.5，本机制由 §2 持有）。行为断言（上滚量、gap、复钉时序）不变——300 ∥ 400 ∥ 500 在新阈下都远离底，滚回底 gap 0 仍判近底。
6. `test/integration/vsc-scroll-follow.test.mjs` 新增用例 `VSC 2-2`（非手势位移验阈值，本批唯一红侧），标题逐字 = `test("VSC 2-2 离底 100px 起就停跟（非手势位移：99px 仍贴底 ∥ 300px 不再写视口）", …)`（标题按判据措辞：阈判据是严格小于，离底恰等于 100px 已判不近底，所以停跟自 100px 起）：流式回合中 `dragTo` 停在离底 99px ⇒ 下一帧贴底；停在离底 300px（落在 (100, 400) 区间）⇒ 后续两帧零写 `scrollTop`、离底随内容增高。同一 300px 腿在旧阈（视口 800 ⇒ 400px）下会贴底。
7. `test/rtm/ends.md`（用例册）：故事 `VSC 2` 的目的段按新阈重述，去掉「先滚够半视口」的旧口径；节注三处同改——进入口由「VSC 聊天面板消息区，一次流式回合进行中上滚。」改为「…上滚 ∥ 拖条（非手势位移）」，`2-2` 就是从拖条进入；交互组件在「pin 观察」与「宽限窗」之间补一项「近底判据（核 `nearBottom`，阈 = 固定 100px，单源 = `docs/render-core/design/RENDER-CORE.md`「滚动与窗口」）」；「三态（上滚量）= 2-1 一个用例覆盖三种上滚量（不足 ∥ 恰等于 ∥ 超过半视口）——_三者同判解钉_」换成新阈下两态（99px 仍贴底 ∥ 300px 停跟）加 `2-1` 的手势解钉与宽限窗。`2-1` 行只改措辞（「不足半视口 ∥ 恰等于 ∥ 超过半视口」与「离底超半视口」按阈值口径重述），case 号与文件位置不变；新增一行 `2-2`——怎么做 = 同一 800px 视口、同一 `initScrollFollow` 装配，流式回合中用 `dragTo`（只产 `scroll`、不带方向）先后停在离底 99px ∥ 300px，每次之后继续出两帧；怎么算通过 = 99px 腿下一帧贴底（gap 0），300px 腿后续两帧 `scrollTop` 逐值不变、gap 随内容增高变大；异常 = 修前红：300px 腿贴底（旧阈 = 视口一半 400px 把 300px 也判近底）。落盘次序 = 先这一行 `2-2`，再写 `test/integration/vsc-scroll-follow.test.mjs` 的 `VSC 2-2`（case 号先于标题设立）。
8. `docs/batches/2026-11-22-scroll-near-bottom-100px.test.mjs`（本批单测，按口径收口删除）：阈恒 100、99 判真 ∥ 100 判假、空元素判近底、`onNearBottom` 只在近底触发。

**受影响文件（机读清单）**

```
| 档 | 分拆方案 |
|---|---|
| thincoder-render-core/scroll.mjs | — |
| thincoder-vscode/webview/scroll.js | — |
| thincoder-vscode/webview/ui.js | — |
| thincoder-desktop/renderer/views/chat-scroll.mjs | — |
| test/integration/vsc-scroll-follow.test.mjs | — |
| test/rtm/ends.md | — |
| docs/batches/2026-11-22-scroll-near-bottom-100px.test.mjs | — |
```

**档长与层级结论**：按 `countContentLines` 口径核过，所列档无一越 500 设计时线，分拆方案列全「—」；本批唯一改动的函数 `nearBottomThreshold` 由三行降为一行，无 300 行级函数。

### 验收对照

| 需求条目 | 判据（要成立的事） | 读法（谁看、看什么算对） |
|---|---|---|
| RC-S1 阈值 | `nearBottomThreshold()` 恒返回 100，不收参数，与视口高无关 | 本批单测：`nearBottomThreshold()` === 100 且 `nearBottomThreshold.length === 0`（形参已删）；同一 gap 99 在 `clientHeight` = 0 ∥ 800 ∥ 4000 三组读数下都判近底，gap 100 都判不近底 |
| RC-S1 判据 | 距离严格小于 100 才判近底 | 本批单测：gap 99 判真、gap 100 判假 |
| RC-S1 非法读数 | 非有限几何按 0 ⇒ 空 ∕ 缺元素判近底 | 本批单测：`nearBottom(null)` 为真 |
| RC-S1 阈值（业务面：跟随在 100px 处停止） | 流式回合中离底 300px（落在 (100, 400) 区间）不再被帧拉回；离底 99px 仍贴底 | 集成用例 `VSC 2-2`（父代理收口跑一次）：99px 腿下一帧 gap 0；300px 腿后续两帧 `scrollTop` 逐值不变。旧阈「视口一半 400px」下 300px 腿会贴底——本批唯一红侧 |
| RC-S2 ∥ RC-S3 不回归 | 上滚一下即解钉、窗到期近底复钉、窗到期远离底维持停钉 | 集成用例 `VSC 2-1` 三条测试按新阈改写后全绿（`VSC 2-2` 同一次跑，父代理收口跑一次） |
| RC-S4 不回归 | 近底清账仍由 `createPinWatch` 的近底回调触发 | 本批单测：假元素收回调后派 `scroll`，gap 99 ⇒ `onNearBottom` 调 1 次，gap 100 ⇒ 0 次 |

### 关键决策

- **决策 1**：近底阈 = 固定 100 像素（§1 已定决定，用户原话「我想把偏移量阈值调整为100px」）· 理由与边界写在设计档 §3 新增两段。
- **决策 2**：删 `nearBottomThreshold` 的 `clientHeight` 形参（§1 委给设计）· 理由：形参不影响结果，留着等于一个静默的谎；本仓无第三方按它取用。
- **决策 3**：保留 `nearBottomThreshold` 函数名，不在 `nearBottom` 内联常量 · 理由：它是判据唯一可点名的坐标，设计档与两端注释都按它指认单源；§1 也没授权删函数。
- **决策 4**：两个旧常量导出删除，代之以单一 `NEAR_BOTTOM_PX`（用户选 A）· 固定值自身即下限，无需下限兜底。
- **决策 5**：端侧只改注释、零逻辑 —— 三处消费都调共享判据，本身无阈值。

### 被否决的备选（本批否掉，理由留给下一轮）

- **按视口取小**：`min(100, clientHeight × 0.5)` 或 `max(24, min(100, …))`。用户直接给了 100，取小会把阈值重新绑回视口，小视口下退回用户抱怨的那类不稳定口径。
- **保留形参只为兼容**：无人使用，等同静默注释；本仓无按它取用的调用方。
- **删函数、`nearBottom` 内联常量**：省一个导出，但设计档与两端注释都以 `nearBottomThreshold` 指认单源，删掉后这些指针同时失效。

### 调查证据

- 库内 = 已查：「RC-S1|近底|clientHeight|NEAR_BOTTOM」在 `docs/render-core` → RC-S1 已写「阈值为固定 100 像素，与视口高无关……阈值恒为 100」；设计档 §3 契约表已按新口径——`NEAR_BOTTOM_PX` / `PIN_GRACE_MS` 行写「`100px`、`600ms`」，`nearBottomThreshold()` 行写「无参数 | 恒返回 `NEAR_BOTTOM_PX`，即 100px；不读视口高或其他几何输入」。
- 库内 = 已查：「nearBottomThreshold|NEAR_BOTTOM_RATIO|NEAR_BOTTOM_MIN_PX」全仓源码（扫面 = 本仓工作树，不含 `node_modules` 与 `dist*` 构建产物）→ 定义与唯一调用点在 `thincoder-render-core/scroll.mjs` 的 `nearBottom`，另一处是集成用例的断言；两端与 `thincoder-server/public/views-chat.mjs` ∕ `views-me-chat.mjs` 只调 `nearBottom` ∕ `applyPin`，无第二处自持阈值。
- 库内 = 已查：「半个视口|半视口|视口比例|nearBottom(」在 `docs/` → `docs/vsc/requirements/WEBVIEW.md` F-W2 现写「到期按近底阈恢复（阈值单源 = `docs/render-core/requirements/RENDER-CORE.md §3`「滚动与窗口」的 RC-S1，本档不复述数值）」，与本批一致、本批不改；`docs/vsc/design/WEBVIEW.md` §2「布局与滚动」只写「render-core scroll 提供 nearBottom/applyPin/createPinWatch；消息与活动区独立 pin。」，不复述阈值。
- 库内 = 已查：「^#{1,4}」在设计档 → §3 是「滚动与窗口」、§5 是「发行、会话恢复与验证」，无「滚动策略族」节、无 KD-RC 编号，据此判 `scroll.mjs` 与 `ui.js` 头注指针挂空并本批修正。
- 库内 = 已查：「VSC 2|2-1」在 `test/RTM.md` → 故事 `VSC 2`「流式输出中视口贴底」，属册 `ends`，VSC 列「有」；用例册 `test/rtm/ends.md` 的 `2-1` 行、目的段与节注仍按半视口措辞，本批重述并新增 `2-2` 行。
- 库外 = B 类（§1 已定：改动面无外部面，外部断言零）。
- 数据断言：无。阈值、调用点与文档位置都由代码与文档读出，无运行数据可依。
- 未验证：桌面与 server 的运行时行为未跑；端侧集成只由父代理收口时跑一次。

### 集成差量（对 `test/RTM.md`）

- **改写**：`VSC 2-1`（属故事 `VSC 2`，分册 `test/rtm/ends.md`）——阈断言与「半视口」措辞按新阈重述，case 号与文件不变。
- **删除**：无。
- **新增**：`VSC 2-2`「离底 100px 起就停跟（非手势位移：99px 仍贴底 ∥ 300px 不再写视口）」（属故事 `VSC 2`，分册 `test/rtm/ends.md`，证据 = `test/integration/vsc-scroll-follow.test.mjs`）。它验的是本批唯一目的——跟随在 100px 处停止——在旧阈下红、新阈下绿。
- **矩阵**：`test/RTM.md` 的 `VSC 2` 行不变（覆盖仍「有」）——本批不动覆盖状态。

### 上抛项

- **[上抛·知会]** `thincoder-vscode/CHANGELOG.md` 与 `thincoder-desktop/CHANGELOG.md` 的历史条目写「近底阈按视口比例」——已发布版本的记录，本批不改；是否随新版本补条目由主 agent 定。
- **[上抛·知会]** `thincoder-desktop/dist-r3` ∥ `dist-r4` 的 `resources/app.asar` 内含 `NEAR_BOTTOM_PX`「唯一数值源」字样，与当前源码形状不同——构建产物，本批不核不碰。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-22

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | §2「集成差量」— "**新增**：无。" ∥ §2 受影响文件 5 — "行为断言（上滚量、gap、复钉时序）不变——300 ∥ 400 ∥ 500 在新阈下都远离底，滚回底 gap 0 仍判近底"; `thincoder-desktop/renderer/views/chat-scroll.mjs` `scrollAction` — `if (nearBottom(metrics)) return "follow"` |
    | 2 | 🟡 | New | §2「调查证据」— "仍写「按半视口且至少 24px 的近底阈」，见上抛项" vs `docs/vsc/requirements/WEBVIEW.md` F-W2 — "到期按近底阈恢复（阈值单源 = `docs/render-core/requirements/RENDER-CORE.md §3`「滚动与窗口」的 RC-S1，本档不复述数值）" |
    | 3 | 🟡 | New | §2「机制设计」— "**顺手修一条挂空指针（本批改动面内）**" vs `thincoder-vscode/webview/ui.js` `initScrollFollow` — "§5「滚动策略族」∥ §2 KD-RC-17；端面 = `docs/vsc/design/WEBVIEW.md` §5.5" |
    | 4 | 🟡 | New | §2「档长与层级结论」— "尺 = `node` 读全文按 `\n` 切分的行数，两条线（500 设计时线 ∥ 800 收口线）都不越" vs CODE-TIER §7 — "代码和测试文件的内容行数只由 `countContentLines` 计算" |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 3 · 🔵 0 · 未标 0


### 轮次 2（评审子代理）

**结算**：已签发（pass）· 2026-11-22

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | Fixed | §2「集成差量」— "**新增**：`VSC 2-2`「离底超过 100px 就停跟（非手势位移：99px 仍贴底 ∥ 300px 不再写视口）」"; discriminating path read in `scroll.mjs` `createPinWatch` — "if (nearBottom(el)) {" |
    | 2 | 🟡 | Fixed | §2「调查证据」— "F-W2 现写「到期按近底阈恢复（阈值单源 = `docs/render-core/requirements/RENDER-CORE.md §3`「滚动与窗口」的 RC-S1，本档不复述数值）」，与本批一致、本批不改" |
    | 3 | 🟡 | Fixed | §2 受影响文件 3 — "「`docs/vsc/design/WEBVIEW.md` §5.5」改为 §2「布局与滚动」" |
    | 4 | 🟡 | Fixed | §2「档长与层级结论」— "按 `countContentLines` 口径核过，所列档无一越 500 设计时线，分拆方案列全「—」" |
    | 5 | 🟡 | New | `test/rtm/ends.md` `VSC 2` 节注 — "进入口 = VSC 聊天面板消息区，一次流式回合进行中上滚。" ∥ "三态（上滚量）= 2-1 一个用例覆盖三种上滚量（不足 ∥ 恰等于 ∥ 超过半视口）" vs §2 受影响文件 7 — "故事 `VSC 2` 的目的段按新阈重述" |
    | 6 | 🟡 | New | `test/integration/vsc-scroll-follow.test.mjs` header — "设计 `docs/vsc/design/WEBVIEW.md` §5.5）" vs `docs/vsc/design/WEBVIEW.md` headings — "## 5. AUTO 与会话模式" |
    | 7 | 🔵 | New | §2 受影响文件 6 — "VSC 2-2 离底超过 100px 就停跟（非手势位移：99px 仍贴底 ∥ 300px 不再写视口）" vs `docs/render-core/design/RENDER-CORE.md` §3 — "恰等于阈值返回 false" |
    VERDICT: pass
    计数：🔴 1 · 🟡 5 · 🔵 1 · 未标 0

## §4 用户批准（主 agent）

- **需求提议**：用户原话「现在vsc和桌面的主会话滚动锁定阈值是页面高度的一半，用户反应太难锁定了，我想把偏移量阈值调整为100px」 · 时间 2026-11-22 00:32
- **常量收法**：用户「A」——删下限，收成单一 `NEAR_BOTTOM_PX` · 时间 2026-11-22 00:33
- **开批与批级授权**：用户「开工，自动跑完」——覆盖本批全部剩余步骤 · 起算 2026-11-22 00:33
- **评审结论**：设计评审轮 2 判定 pass（无 🔴），用户未提出否决

## §5 实施记录（eng-coder）
**状态行**：实施完成


### 交付摘要

- `thincoder-render-core/scroll.mjs`（唯一值源）：删 `NEAR_BOTTOM_RATIO`（0.5）与 `NEAR_BOTTOM_MIN_PX`（24）两个导出，代之以 `export const NEAR_BOTTOM_PX = 100`；`nearBottomThreshold()` 去掉 `clientHeight` 形参、恒返 `NEAR_BOTTOM_PX`；`nearBottom(el)` 的算式一字未动，只把调用点改成零参。头注与常量注释段按新口径重写，并把挂空指针（`§2 KD-RC-8 ④ ∕ §5「滚动策略族」`、`§2 KD-RC-16 ∥ §5 条 5`、`§2 KD-RC-17`——设计档无这些编号、无「滚动策略族」节）改指 `docs/render-core/design/RENDER-CORE.md` §3「滚动与窗口」与 §5「发行、会话恢复与验证」。
- `thincoder-vscode/webview/scroll.js` / `thincoder-vscode/webview/ui.js` / `thincoder-desktop/renderer/views/chat-scroll.mjs`：只改注释，逻辑零改（三处 diff 无非注释行）。`ui.js` 的 `initScrollFollow` 注释改指设计档 §3「滚动与窗口」∥ §5 与 `docs/vsc/design/WEBVIEW.md` §2「布局与滚动」（核过该档节名：§2 = 布局与滚动、§5 = AUTO 与会话模式）。
- `test/integration/vsc-scroll-follow.test.mjs`：`VSC 2-1` 的阈断言改为 `nearBottomThreshold() === 100` 且 `nearBottomThreshold.length === 0`；文件头与标题里的「视口比例阈」「半视口」措辞改按阈值；文件头的设计指针由 §5.5 改 §2「布局与滚动」。新增 `VSC 2-2`（标题逐字照 §2），行为断言（上滚量、gap、复钉时序）未改。
- `test/rtm/ends.md`：`VSC 2` 目的段按新阈重述；节注进入口补「拖条（非手势位移）」，交互组件在「pin 观察」与「宽限窗」之间补「近底判据（核 `nearBottom`，阈 = 固定 100px）」，旧「三态（上滚量）」换成新阈两态；`2-1` 行按阈值口径重述；新增 `2-2` 行，落盘次序照 §2（case 号先于用例标题）。
- `docs/batches/2026-11-22-scroll-near-bottom-100px.test.mjs`（本批单测，按口径收口删除）：3 条用例覆盖 §2 验收对照的四条单测读法——阈恒 100 且零形参（同一 gap 99 ∥ 100 在 `clientHeight` = 0 ∥ 800 ∥ 4000 三组下同读）、非法几何按 0、`nearBottom(null)` 判近底、`onNearBottom` 只在近底触发（gap 99 ⇒ 1 次 ∥ gap 100 ⇒ 0 次）。

### 读数（命令 + 结果）

- `node --test docs/batches/2026-11-22-scroll-near-bottom-100px.test.mjs` → `tests 3 / pass 3 / fail 0`。
- `node --test test/integration/vsc-scroll-follow.test.mjs` → `tests 4 / pass 4 / fail 0`（`VSC 2-1` 三条 + `VSC 2-2`）。
- 红侧实跑（不是推理）：把 `nearBottomThreshold` 临时写成 `return 400 // TEMP-RED-CHECK`（= 旧阈在 800px 视口下的值）后跑 `node --test --test-name-pattern="VSC 2-2" test/integration/vsc-scroll-follow.test.mjs` → `VSC 2-2` 在「300px ⇒ 不判近底 ⇒ 解钉」处 `true !== false`（300px 腿被旧阈判近底、帧把视口拉回）。同一次临时值下跑完整文件：两条 `VSC 2-1` 宽限窗腿仍绿，首条只落在新加的阈断言 `400 !== 100` 上——据此把 `ends.md` 的 `2-1` 异常格从「修前红：上滚 300px 后仍贴底」改为「无（三个回合的行为断言新旧阈同读；阈值红侧 = 2-2）」。临时值已还原为 `return NEAR_BOTTOM_PX`，还原后上面两次全量跑仍全绿。
- `node --check` 过六个改动文件（`scroll.mjs`、`scroll.js`、`ui.js`、`chat-scroll.mjs`、集成用例、本批单测）。
- `doc_check(mode:"gate", docs:["test/rtm/ends.md"])` → `DOC-CHECK GATE: PASS`。

### 决策披露

| # | 决策 / 偏离 | 与 §2 的关系 | 理由 |
|---|---|---|---|
| 1 | `scroll.mjs` 头注里第三处挂空指针 `§2 KD-RC-17` 也一并改指 §3「滚动与窗口」（§2 只逐字点名了另两处） | 同一文件、同一段头注的重写范围内 | §2 的前提是「设计档没有这些编号与节名」；同一段落里留第三个假指针等于改写没做完。不动其他文件 |
| 2 | 桌面端注释照 §2 原话落为「阈 = 核 `nearBottom` 单源（固定 100px）」，未再点名 `nearBottomThreshold` | 照 §2 逐字 | 值源在核里；端侧只该认判据，点名函数会邀请端侧去算 |
| 3 | 未新增「注入假钟」的宽限窗用例（评审 🔵 建议） | §2 本批单测清单四项未含此项 | 属下一轮测试面；本批按任务书清单收口，不自行加面，已列入 Leads |
| 4 | `ends.md` 的 `2-1` 异常格按评审 🟡 改写（红侧归属） | §2 只要求 `2-1` 行「只改措辞」 | 该格原文宣称的红侧与 §1 fix round 1 的裁定相反（`VSC 2-1` 三条断言新旧阈同读），且红侧实跑印证；留着会让用例册对 `2-1` 的验收把握失真 |

### 审计与评审轮次（终态 = clean）

- **内部差异审计（explore，只读）1 轮**：逐条核 §2「受影响文件」1–8、「机制设计」6 条、「验收对照」4 行 → 七项 ✅、一项 ⚠️（`ends.md` 节注把「近底判据」排在「宽限窗」之后，而 §2 要求在「pin 观察」与「宽限窗」之间）；越界改动无、文档漂移无。
- **自修 1 轮**：把「近底判据」挪到「pin 观察」与「宽限窗」之间，其余未动。
- **代码评审（advisor，type=code）1 轮**：`VERDICT: pass`，🔴 0 · 🟡 2 · 🔵 2。处置——🟡1（`2-1` 异常格红侧记错）按建议改写并附红侧实跑；🟡2（本段 §5 为空）由本段落地；🔵1（`2-1` 的「怎么做」写成一个回合连上滚三次，与三个回合的用例形状不符）已改为「三个回合各用滑轮上滚一次」；🔵2（宽限窗腿走真钟、`liveTurn` 不 detach）按决策 3 留作下一轮测试面，本轮不改用例结构。
- 终态：**clean**（无未处置的 🔴 / 🟡）。

### 落地核对

- 本批实施未使任何设计档句子失效：设计档 §3 契约表（`NEAR_BOTTOM_PX` = 100px、`nearBottomThreshold()` 无参数、恰等于阈值返回 false）与「固定值自身就是下限，因此不另设下限常量」的边界段，与代码逐条对齐；需求档 RC-S1「阈值为固定 100 像素，与视口高无关……阈值恒为 100」与代码一致。
- 一处文档面变化已按 §2 落：`test/rtm/ends.md` 的 `VSC 2` 目的段、节注、`2-1` 行按新阈重述，并新增 `2-2` 行。

**落地核对：无**

## §6 验证与收口（父代理）

### 交付核对（父侧读码，不信报告）

- `thincoder-render-core/scroll.mjs`：`export const NEAR_BOTTOM_PX = 100`（第 28 行）；`NEAR_BOTTOM_RATIO` 与 `NEAR_BOTTOM_MIN_PX` 两个导出与全部引用已删；`export function nearBottomThreshold() {` 零参数（第 39 行），`return NEAR_BOTTOM_PX`（第 40 行）；`nearBottom` 改零参调用 `scrollHeight - scrollTop - clientHeight < nearBottomThreshold()`。
- 常量注释段按新口径重写：写明固定值理由（按比例时阈随窗口变大、同一手势在大窗口要上滚很远）、固定值自身即下限故不设下限常量；头注指针改成 §3「滚动与窗口」与 §5「发行、会话恢复与验证」。
- 源码面残留扫描（排除 `.thincoder/tmp` 与 `node_modules` 与 `dist-r*`）：`NEAR_BOTTOM_RATIO` / `NEAR_BOTTOM_MIN_PX` 零命中；`NEAR_BOTTOM_PX` 只出现在 `thincoder-render-core/scroll.mjs`。
- 端侧三处只改注释：`thincoder-vscode/webview/scroll.js`、`thincoder-vscode/webview/ui.js`（含两条挂空指针改为 §3 与 `docs/vsc/design/WEBVIEW.md` §2）、`thincoder-desktop/renderer/views/chat-scroll.mjs`。逻辑零改动。

### 红侧 ∥ 绿侧读数（可复跑）

| 面 | 状态 | 命令 | 读数 |
|---|---|---|---|
| 红侧 | 阈临时改回 400 | `node --test test/integration/vsc-scroll-follow.test.mjs` | tests 4 / pass 2 / fail 2；失败断言为「阈恒 100px，与视口高无关」actual 400 expected 100，与「300px ⇒ 不判近底 ⇒ 解钉」actual true expected false |
| 绿侧 | 阈还原 100 | 同命令 | tests 4 / pass 4 / fail 0 |
| 批单测 | 阈 100 | `node --test docs/batches/2026-11-22-scroll-near-bottom-100px.test.mjs` | tests 3 / pass 3 / fail 0 |

红侧那条 `actual: true expected: false` 正是本批唯一目的：旧阈下离底 300px 仍判近底（跟随不停），新阈下判离开（停跟）。用例能发现阈值写错，不是恒绿摆设。

### 落地核对

- 设计 §3「契约表」：`NEAR_BOTTOM_PX` / `PIN_GRACE_MS` = `100px` / `600ms` 与代码一致；`nearBottomThreshold()` 无参数、恒返 100 与代码一致。
- 设计 §3「恰等于阈值返回 false」：`nearBottom` 用严格小于，代码与设计一致；集成用例 `VSC 2-2` 标题已按「离底 100px 起就停跟」措辞。
- 设计「端侧零逻辑改动」：成立，三处只有注释。
- **落地核对结论**：无设计句被实现证伪。

### 本批新债

- 本批无新债。

### 残留与风险（不记账，供后续参考）

- `thincoder-vscode/CHANGELOG.md` 与 `thincoder-desktop/CHANGELOG.md` 的历史条目仍写「近底阈按视口比例」，那是已发布版本的记录，本批不追改。
- `thincoder-desktop/dist-r3` ∥ `dist-r4` 的 `resources/app.asar` 是构建产物，内含旧的 `NEAR_BOTTOM_PX` 字样，重新打包后自然跟上，本批不碰。
- `.thincoder/tmp` 下有两份源码快照（`head2618b`、`desktop-core-materialized-0.10.9`）仍带旧常量，那是运行期临时产物，不在源码面。
