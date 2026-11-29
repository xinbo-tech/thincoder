# 批档 · 知识图谱 v2（Context Graph + 多语言静态索引 + Planning 主动护栏）

- 来源：用户要求重新规划并重构 ThinCoder 知识图谱，使其在真实编码任务中真正发挥作用
- 编制：2026-11-28
- 台账：无（独立批）
- 前情：旧版 `doc_graph` 强绑 `PROJECT-MANIFEST.json`、需手工 `scan`、无代码→代码依赖边、且反引号 `cites-symbol` 噪声高，导致日常几乎不被调用

## 1. 目标与核心变更

1. **多语言零依赖静态解析**（`thincoder-core/doc-graph/code-parsers.mjs`）：原生覆盖 JS/TS（ESM/CJS/动态 import）、Python、C#（.NET，含 `using` 与同命名空间 `.cs` 互引）、Go、Rust 及 Markdown 文档。
2. **自动懒增量 WAL 缓存**（`thincoder-core/doc-graph/store.mjs`）：图谱独立落于 `~/.thincoder/graphs/<sha1>.db`，不再强绑 `PROJECT-MANIFEST.json` 或台账库；每次查询按 `(mtimeMs, size)` 毫秒级跳过未变仓并仅重解析变更文件；`doc-symbol` 仅在命中仓内真实导出表且定义数 ≤ 3 时成边，剔除 80%+ 反引号噪音与过程档噪音。
3. **工具收敛：退场 `peek` 与 `repo_outline`，统一更名为核心工具 `repo_graph`（五只读动作）**（`thincoder-core/doc-graph.mjs`、`doc-graph/outline.mjs`、`agent-tools/doc-graph.mjs`、`tools/index.mjs`、`thincoder-vscode/src/tools/index.mjs`、`agent/setup-reminders.mjs`）：
   - 原 `doc_graph`、`peek`、`repo_outline` 三工具收敛为单工具 **`repo_graph`**，消除模型在「查仓骨架 / 扫文档大纲 / 查依赖关系」上的选择性障碍；
   - 五个只读动作：`context`（动笔前必读包：所属需求与设计 + 上游调用方 + 同级兄弟编排模块 + 直接下游 + 关联测试，全部带精确行数）、`impact`、`overview`（同时接管 `setup-reminders.mjs` 会话启动大纲注入）、`outline`（吸收 `peek` 的批量 Markdown 章节树/按标题抽节与源码顶层导出签名目录，且不再切源码定义体）、`refs`，彻底取消手工 `scan` 门槛与节点前缀语法；
   - `thincoder-core/tools/index.mjs` 与 `thincoder-vscode/src/tools/index.mjs` 移除 `peek` 与 `repo_outline`；删除旧 `tool-docs/{doc_graph,doc_graph-read,peek,repo_outline}.md` 与 `prompts/knowledge/tool-{doc-graph,doc-graph-read,peek,repo-outline}.md`，新增 `repo_graph.md` / `repo_graph-read.md` 与对应知识主题（`tool-docs` 目录口径同步从 71 收正为 69）。
4. **全链路主动 Harness 护栏**（`thincoder-core/agent/planning-step.mjs`、`dispatch-run.mjs`、`run-start.mjs`、`turn-loop.mjs`）：
   - `Planning next moves` 在 Turn 0 开局即从用户输入提取路径/符号候选预热图谱；后续轮次综合 `read`/`grep`/`code_search`/编辑足迹核对未读必读包，并在规划注回执行轮时直透未读清单防转述丢路径；
   - `dispatch-run.mjs` 在源码修改边界对未读设计档与 1 跳上游附一次性 `[repo_graph 提醒]`（会话内去重），覆盖主代理、全部子代理、`tiny` 与短任务；
   - 解析器支持 monorepo workspace 包名（如 `@thincoder/core/...`）、`tsconfig.json` `paths` 别名（`@/*`）、C# `global using` + `delegate` 与 `maxColdFiles` 超大仓防卡顿保护。
5. **实盘试跑打磨（2026-11-28 晚）**：基于 `D:\teamcode` 真实会话（slot 95）暴露的三处体验摩擦完成修复：
   - `context`/`impact`/`refs` 多候选按确定性优先级（`源码 > 设计 > 需求 > 标准/文档 > 测试`）自动展开第 1 候选并附其他候选提示，彻底消除同名 `design`+`requirements` 往返拒回；
   - `outline` 默认 `maxFiles` 从 30 提至 80（上限 120），并新增 `depth` (1–4) 与按批大小自适应紧凑目录模式（>15 档自动切紧凑 H1–H2，扫全仓 69 份设计档不撑爆上下文）；
   - 新增 `resolveProjectRootForFile` 与 `discoverSubProjects`，多项目父工作区（如 `D:\teamcode`）下 `sessionOutlineOf`、`Planning next moves`（Turn 0 与轮间）、`dispatch-run` 编辑边界软提示以及未传 `target` 的 `repo_graph` 调用均自动落到真实子仓根。
6. **二次实盘打磨（slot 96 `#30` 编码任务复盘）**：针对真机编码任务中暴露的滚雪球读码与误报完成四项收紧：
   - **斩断护栏滚雪球 BFS**（`agent/planning-step.mjs` & `doc-graph.mjs`）：区分主目标锚点 `primaryTargetFiles`（已编辑或 `repo_graph` 显式查过）与护栏顺带建议路径 `guardSuggestedPaths`，模型补读上游/同级后只入 `fullReadFiles` 消警、绝不反向塞进 `touchedCodeFiles` 扩散至 2–4 跳；`getMissingReadingPack` 改为取前 3 档而非末尾 3 档；单路径提醒上限 2 次，且改码后/`advisor` 阶段停催同级兄弟模块；
   - **收紧 `context` 文档排序与 `readingPack` 边界**（`doc-graph.mjs`）：新增 `docModuleAffinity` 模块名同源加权并对纯单符号命中的超长综合档（>600 行）降权；1 跳 `doc-cites` 仅作参考引用排末尾，既不给已有档加分反超归属档，也不进入强制 `readingPack`；
   - **跨轮/异步消化轮继承会话已读状态**（`agent/planning-step.mjs`）：结合 `agent._graphFullReadFiles` 判定 `effectiveHasReadDocs` / `effectiveHasReadCode`，消除评审返回修补两行时连报 3 次「未核原有文档即改源码」误报；
   - **清理最后三处运行时 `peek` 残留**：`agent/planning-step.mjs`、`agent-tools/plan.mjs`、`agent-tools/subagent.mjs` 统一切为 `repo_graph`。
7. **三次实盘打磨（slot 97 大型三档上下文上限跨面任务复盘）**：针对 131 轮跨面实盘任务暴露的节拍、续跑失忆、测试误判与工具层摩擦完成六项收口：
   - **默认规划步节拍调宽为 `intervalTurns: 4`**（`config-defaults.mjs`）并对 `PLAN_DRIFT_WARN_TURN` 长偏航提示按 12 轮步长节流，减少顺风执行与收口阶段的过度插队与刷屏；
   - **撞帽续跑段防失忆 + `isKeyhole` 对照会话级已读集**（`agent/planning-step.mjs`、`turn-loop.mjs`、`run-start.mjs`）：续跑段复用 `agent._planningRunState`，且 `isKeyhole` 同步对照 `agent._graphFullReadFiles`，消除评审返工前局部核对精确行时的 5 次误报与续跑段护栏复活；
   - **常规本地测试/构建/git 只读命令不计入外部排障 `probe`**（`agent/planning-step.mjs` `isRoutineVerificationCommand`）：连续跑 `node --test` 验证修复不再误触发「外部排障隧道视野」；
   - **`repo_graph` 两处排序降噪**（`doc-graph.mjs`）：`test/**/*.md`（如 `test/rtm/loop.md`）不再冒充「所属需求与设计」挤进必读包；`callers1`/`callers2` 将 `bench/`、`examples/`、`scripts/` 沉底，不再把压测脚本推成第一上游；
   - **工具层 ① `apply_patch` 放行 1 行非空唯一上下文锚**（`tools/patch.mjs`、`prompts/knowledge/tool-apply-patch.md`、`APPLY-PATCH.md`）：纯 `+` 无坐标 hunk 带 ≥1 行非空上下文行放行至 `applyHunks` 走全文件唯一性校验（仅零上下文或单空行在解析期拒绝）；
   - **工具层 ② 多项目父工作区 `advisor` 自动对齐子仓工作锚**（`advisor/run.mjs` `resolveAdvisorCwd`、`advisor.mjs` `prepareAdvisorMessages`）：当父工作区下 `boundBatchDoc`/`documents`/`paths` 全部落入同一子仓根时，`advisorCwd` 与消息构造侧（`injectProjectGuide` / `resolveScopeFiles` / `buildBatchBrief`）同步对齐该子仓根（单仓项目 100% 零变），消除评审员因消息注释标注父工作区路径导致读相对路径 `ENOENT`；
   - **工具层 ③ `read` / `resolveExternal` 缺 `path` 友好报错**（`tools/file.mjs`、`tools/shared.mjs`）：缺 `path` 时明确提示 `read: path is required`，不再裸抛 Node `TypeError: The "paths[1]" argument must be of type string`。
8. **全角色提示词与文档同轮同步**：全量将 `thincoder-core/prompts/` 下所有 `doc_graph` / `peek` / `repo_outline` 引用统一收口为 `repo_graph`；将需求/设计主档从 `DOC-GRAPH.md` 同步更名为 **`docs/core/requirements/REPO-GRAPH.md`** 与 **`docs/core/design/REPO-GRAPH.md`**，并同步更新 `docs/README.md`、`AGENT-LOOP.md`、`AGENT-LOOP-SUBAGENT.md`、`TOOLS.md`、`ENGINEERING-MODE-V2.md`（需求与设计）、`LEDGER.md`、`MEMORY.md`、`PROMPT-SYSTEM.md`、`PROMPT-COMMON.md`、`CONTEXT-COMPACTION.md`、`DOC-CODE-RECONCILE.md` 与 `thincoder-vscode/scripts/check-vsix.mjs`。

## 2. 验证清单

- 多语言（JS/TS、Python、C#、Go、Rust）+ 文档低噪交集 + 自动 `mtime` 增量 + 无 manifest 仓 + `Planning next moves` 主动护栏单测：`docs/batches/2026-11-28-doc-graph-v2-context-pack.test.mjs`
- 既有集成与规划回归：`test/integration/doc-anchor-graph.test.mjs`、`test/integration/tool-role-fitting.test.mjs`、`test/integration/tester-role.test.mjs`、`docs/batches/2026-11-28-planning-full-read-and-arch-align.test.mjs`
- 提示词与文档引用门禁：`node scripts/prompt-refs-check.mjs`（基线 17 不上升）
