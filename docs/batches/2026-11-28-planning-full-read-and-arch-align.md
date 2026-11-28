# Batch: 纠正 bash 碎片读码习惯与规划步完整读码/同源对齐收紧

- 日期：2026-11-28
- 起因：对会话槽 94（`38478126a2c4` traces `#1265–#1344`）复盘发现四项直接诱因导致轻量推理模型（deepseek）在具备规划步时仍写出脱离上游机制的平行逻辑：
  1. 模型全程 0 次调用 `read`/`grep`/`peek`，反复用 `bash` 跑 `node -e "fs.readFileSync(...)"` 每次切 30–60 行碎片读码，漏掉了 `run-start.mjs` 既有 `advisor` 接线、`async-settle.mjs` 出池逻辑及 `planning-step.mjs` 完整实现；
  2. 旧提示词中 `persona-normal.md`、`discipline-normal.md`、`tool-peek.md`、`normal-delivery-collaboration.md` 的「`read` 只留给即将精确编辑的目标片段」口径反过来抑制了完整读入代码文件；
  3. `bash` 切片读源码命中 `DIAG_PROBE_TOOLS`，连续 3 轮就误触发外部排障 `probe` 提醒（催模型别再读盘），反而加速半盲动手；
  4. `planning-next-moves.md` 缺少「内部规划笔记，严禁写成给用户的道歉/答复草稿」与「改代码前必须整档 `read` 并核清同类已有机制上游链路、严禁另起炉灶造平行逻辑」的明确核查。

## 改动清单

1. **工具层即时纠偏（单源检测）**：`thincoder-core/tools/bash.mjs` 导出 `isBashCodeFragmentCommand(command)` 与 `codeReadViaBashHint(command)`，同步执行 `bash` 命中源码碎片读（`node -e` + `readFileSync`/`readFile`/`readdirSync`、`python -c` + `open().read`、或对源码/文档文件执行 `cat`/`head`/`tail`/`sed -n`/`nl`/`type`/`Get-Content`/`gc`，排除写盘/测试/git/日志文件）时即时在输出头部附带非阻塞 `[hint: ...]`，引导改用 `read` 完整读入源码并用 `grep` 追调用点。
2. **规划步分流、执行期动笔前理解闸门与零豁免纠偏**：`thincoder-core/agent/planning-step.mjs` 复用 `isBashCodeFragmentCommand` 导出 `isBashCodeFragmentCall`，把 `bash` 切片读源码排除出 `isDiagnosticProbeCall`（不再误判为外部排障 `probe`）；同时在运行期持续追踪 `fullReadFiles`、`hasReadDocs`、`hasReadCode`、`hasMutatedFiles`、`mutatedCodeFiles`、`bashCodeReadCount` 与 `keyholeReadCount`（对未整档读过的源码文件传 `limit <= 120` 小窗口切片读）：
   - `codeReadHint`：只要出现 `bash` 切片或 `read` 小窗口切片，即在规划步尾部提醒停用碎片读码、改用不传小 `limit` 的完整 `read`；
   - `readinessHint`（动笔前理解闸门）：`turn > 0` 且未动盘时按当前缺失项（未读需求/设计档、未整档读源码、或两者均未读）动态注入提醒（纯远程 SSH 排障轮不误报）；若出现未整档读过任何源码却已直接改源码（`mutatedCodeFiles && !hasReadCode`），立即注入「⚠️ 未完整读码即动笔预警」叫停盲改；
   - 删除 `TRIGGER_REASONS.start` 与 `interval` 短节拍文案里的「单步或明确小改动直接 1–2 步落地」和「侦察够用即改盘」豁免口径，明确**不论改动看起来多小都不豁免**，必须先读清原有需求、设计与完整源码再动笔。
3. **提示词口径统一（独立常驻红线 + 工具描述 + 规划步角色边界）**：
   - `thincoder-core/prompts/common.md`：在 `# 二、行为准则` 下新增独立常驻节 **`## 读代码要读完整文件，不靠碎片拼凑`**（所有模式与子代理全覆盖），明确要求用 `read` 读完整代码文件、严禁用 `bash` 切片、不靠小窗口/关键字碎片拼凑逻辑，并点明「读碎片会漏掉文件级约束、状态初始化/复位与上下游调用链」；§四工具路由同步重申；
   - `thincoder-core/prompts/knowledge/tool-read.md` 与 `tool-bash.md`（即每轮透传给模型的工具 schema 说明 `DESC("read")` / `DESC("bash")`）：`tool-read.md` 首句改为「读源码默认不传 `offset`/`limit`，一次读入完整代码文件，不要把常态源码切成几十行碎片」，`tool-bash.md` 明确把 `node -e "fs.readFileSync(...)"`、`python -c`、`sed -n`、`Get-Content` 列入改用完整 `read` 的禁用项；
   - `thincoder-core/prompts/persona-normal.md`、`discipline-normal.md`、`knowledge/tool-peek.md`、`knowledge/normal-delivery-collaboration.md`：消除「`read` 只留给目标片段」误导口径，明确 `peek` 用于扫目录/多档骨架，理解/排查/修改的源码文件直接用 `read` 完整读入；
   - `thincoder-core/prompts/planning-next-moves.md`：首句明确只输出内部规划笔记、严禁写成对用户道歉/答复草稿；第 1 项加入扩展/改源码前必先完整 `read` 目标与同类上下游实现、沿同源机制扩展、禁造平行逻辑的核查。
4. **同轮设计档更新**：同步更新 `docs/core/design/AGENT-LOOP.md` §7.3 与 `docs/core/design/PROMPT-COMMON.md`（新增 12b 常驻节，常驻节计数 25 → 26）。

## 验证

- 单测：`node --test docs/batches/2026-11-28-planning-full-read-and-arch-align.test.mjs docs/batches/2026-11-28-planning-async-digest-and-eng-designer.test.mjs`
- 引用检查：`node scripts/prompt-refs-check.mjs`（基线 17，不上涨）
