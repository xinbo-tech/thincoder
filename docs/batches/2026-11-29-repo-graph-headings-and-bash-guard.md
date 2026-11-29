---
id: 2026-11-29-repo-graph-headings-and-bash-guard
date: 2026-11-29
status: done
owns:
  - docs/core/design/REPO-GRAPH.md
  - docs/core/design/TOOLS.md
  - thincoder-core/doc-graph/code-parsers.mjs
  - thincoder-core/doc-graph/store.mjs
  - thincoder-core/doc-graph.mjs
  - thincoder-core/tools/bash.mjs
  - thincoder-core/tool-docs/bash.md
---

# 知识图谱 Markdown 标题索引与多词检索 + bash 枚举源码拦截

## 背景与根因

审阅真实长任务会话（`38478126a2c4`，共 104 轮工具调用）发现两个紧密关联的问题：

1. **为什么模型后面没再主动用知识图谱**：
   - 第 6 轮模型主动调用了 `repo_graph({ action: "context", query: "规划步 独立规划步 配置开关", target: "D:\\teamcode\\thincoder" })`，却收到 `未在仓库（1601 档）中找到与 "规划步 独立规划步 配置开关" 匹配的文件或导出符号`。
   - 根因是 `doc-graph/store.mjs` 没有 Markdown 章节标题索引，且 `resolveTargetInDb` 只做整串匹配（路径 / 导出符号），既不能识别中文功能概念，也不能把空格分隔的多关键词拆分打分。首查落空后模型弃用 `repo_graph`，转而靠 `grep`/`read`/`bash` 自行摸索。
2. **残留 4 次 `bash` 搜文件漏网**：
   - 均为 PowerShell `Get-ChildItem`（含管道 `Select-Object`/`Where-Object`）枚举仓内源码/文档目录，不在此前 `isBashCodeFragmentCommand` 规则覆盖范围内。

## 改动清单

1. **知识图谱新增 `headings` 索引表（`schema_version = 4`）与第 5 级检索**：
   - `thincoder-core/doc-graph/code-parsers.mjs`：`parseMarkdownDoc` 同步提取 H1–H4 标题及行号（`headings: [{ title, level, line }]`）。
   - `thincoder-core/doc-graph/store.mjs`：`GRAPH_SCHEMA_VERSION` 升至 `4`，新增 `headings(file, title, level, line)` 表与 `idx_headings_file` 索引，建表/升级重建/增量同步全路径入库。
   - `thincoder-core/doc-graph.mjs`：`resolveTargetInDb` 第 5 级新增 `resolveByHeadingsAndTokens`，支持整串/多词匹配文档标题（排除 `docs/batches` 等过程档与测试文档）以及多词路径+符号综合打分；`queryContextPack` 在结果头部标注命中章节（`> 命中章节：... (L行号)`）与其余候选；`getTurnZeroGraphPack` 维持仅采纳高置信度 `exact`/`suffix`/`symbol`。
  - 工具面与提示词同步告知：`thincoder-core/agent-tools/doc-graph.mjs`、`thincoder-core/tool-docs/repo_graph*.md`、`thincoder-core/prompts/knowledge/tool-repo-graph*.md` 与 `thincoder-core/prompts/planning-next-moves.md` 明确说明 `repo_graph(action="context")` 支持直接传中文/英文功能概念与空格分隔多关键词（匹配文档 H1–H4 标题、路径与导出符号），并提醒改签名/共享模块前补查 `action="impact"`。
2. **`bash` 查仓内文件全面收口**：
   - `thincoder-core/tools/bash.mjs`：`isBashCodeFragmentCommand` 新增 PowerShell `Get-ChildItem`/`gci` 及 POSIX/CMD `ls`/`dir` 枚举仓内源码/文档目录或带 `-Filter`/`-Include` 搜索的识别（继续放行 `node_modules`/`.thincoder`/`.git`/`traces`/`logs`/`tmp` 及测试/构建命令）；`codeReadViaBashHint` 补充推荐 `glob`/`ls` 与 `repo_graph`。
   - `thincoder-core/tool-docs/bash.md`：明确禁止用 `bash`（含 PowerShell `Get-Content` / `Select-String` / `Get-ChildItem`）读、搜、列出仓内源码或文档。
3. **设计文档同轮更新**：
   - `docs/core/design/REPO-GRAPH.md`、`docs/core/design/TOOLS.md`。

## 验证

- `node --test docs/batches/2026-11-29-repo-graph-headings-and-bash-guard.test.mjs docs/batches/2026-11-29-grep-paths-and-bash-guard.test.mjs docs/batches/2026-11-28-doc-graph-v2-context-pack.test.mjs docs/batches/2026-11-28-planning-full-read-and-arch-align.test.mjs test/integration/doc-anchor-graph.test.mjs`：**27/27 PASS**（含真实仓库复现第 6 轮 `"规划步 独立规划步 配置开关"` 命中权威设计档）。
- `node scripts/prompt-refs-check.mjs`：命中维持基线 **17**，零新增。
