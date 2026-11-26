# 2026-11-26 · project-work-modes
> 编制：主 agent · 2026-11-26 · 来源 = 用户 2026-11-26 15:58「那还是应该在project.md里说清楚一下。」
> 前情 = `2026-11-26-prompt-system-req-fix.md`。
## §1 讨论（主 agent）
**状态行**：进行中
- **已定决定**：在 `docs/core/requirements/PROJECT.md` §5.4 写清三档 mode：配置三值互斥；不另立 TINY-MODE。 · 依据：「那还是应该在project.md里说清楚一下。」 · 时间：2026-11-26 15:58
- **已定决定**：工作流程在 tiny / normal / engineering 三种模式下都要遵守。差别不是免流程。 · 依据：「我的观点是工作流程在三种模式下都是要遵守的。」 · 时间：2026-11-26 16:00
- **已定决定**：工程与普通的最大差别是全分工强流程 vs 主 agent 自己干活：工程主 agent 只做用户交互与分派调度，执行工作经子代理；普通（tiny 同此）主 agent 自己工作、按需委派，流程不用机械约束。 · 依据：「我认为工程模式与普通模式最大的区别是工程模式是全分工强流程的…」 · 时间：2026-11-26 16:04
- **已定决定**：主 agent 在三种 mode 下总是做需求。工程的「经子代理」不含需求正文。 · 依据：「对，主agent总是要做需求的！」 · 时间：2026-11-26 16:06
- **已定决定**：把同一套说法同步进提示词系统需求。 · 依据：「回到提示词系统的需求，你把这个跟刚才的 PROJECT.md 也同步一下说法。」 · 时间：2026-11-26 16:10

节号 §5.4 保留。标题从「两种工作模式」改成「工作模式」，与三档表同轮改（D3）。`NORMAL-MODE.md` 两处互指跟标题，避免指针解到已删标题。不改 CONFIG 正文，不改旧批次档。PROMPT-SYSTEM 需求按产品定性同步说法。

## §2 批次任务与设计
**状态行**：进行中

落点：`docs/core/requirements/PROJECT.md` §5.4 · `docs/core/requirements/NORMAL-MODE.md` · `docs/core/requirements/ENGINEERING-MODE-V2.md` §2 / §7.2 · `docs/core/requirements/PROMPT-SYSTEM.md` §2 · `docs/core/design/PROMPT-SYSTEM.md` §4。无新机制。无 `docs/core/design/PROJECT.md`。

## §3 设计评审
**状态行**：进行中

无新机制。产品定性跟上已有 CONFIG / PROMPT-SYSTEM 口径。

## §4 用户批准
**状态行**：进行中

用户 15:58「那还是应该在project.md里说清楚一下。」；16:00「我的观点是工作流程在三种模式下都是要遵守的。」；16:04 工程=全分工强流程、主 agent 只调度；普通=主 agent 自己干活、按需委派、无机械约束。；16:06「对，主agent总是要做需求的！」；16:10 提示词系统需求与 PROJECT §5.4 同步说法。

## §5 实施记录
**状态行**：进行中

- `PROJECT.md` §5.4：三档工作流程均为须遵守。工程 vs 普通的最大差别写成全分工强流程 vs 主 agent 自己干活。表增「需求」（三档均主 agent）、「主 agent」「执行工作」行。tiny 与普通同一套分工。
- `NORMAL-MODE.md`：§2.1 写明主 agent 总是做需求；N1 为约束面上的差别。
- `ENGINEERING-MODE-V2.md` §2 / §7.2：主 agent 总是做需求；除此之外只做交互与调度，设计/实施/评审经子代理。
- `PROMPT-SYSTEM.md`：头注指向 PROJECT §5.4。§2 表列改为「纪律槽」；装配对齐写成 tiny/普通同一套分工、工程为调度面；§10 钉工程人格是调度面且总是做需求；§11 定义权威回 PROJECT。设计 §4 同口径。

## §6 验证与收口
**状态行**：进行中

- 节号 §5.4 仍在。需求/设计面「两种工作模式」「工作流只有两套」0 命中。
- `runDocCheck` 首行 `DOC-CHECK GATE: PASS`（PROMPT-SYSTEM 需求与设计、PROJECT、本批档）。
- **落地核对：无**。
