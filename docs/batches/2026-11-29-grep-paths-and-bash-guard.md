# 2026-11-29 · grep-paths-and-bash-guard

## 来源与实盘依据

审计 2026-11-28/29 两轮实跑全部 29 条 `bash` 调用，发现其中 10 次为 PowerShell `Select-String -Path <一或多个代码/设计档> -Pattern ... | Select-Object -First N`、2 次为 `(Get-Content <设计档>).Count` 探行数：
1. `tools/bash.mjs` 的 `isBashCodeFragmentCommand` 正则漏了 `Select-String` / `sls` 与括号起头的 `(Get-Content ...)`，导致 12 次均零触发 `[hint:]` 与规划步纠偏；
2. `tools/search.mjs` 的 `grep` 此前仅支持单 `path` 与固定 200 条上限，模型想一次搜 2 个指定文件并控前 20 条时习惯退回 PowerShell `Select-String`。

## 改动范围

- `thincoder-core/tools/bash.mjs`：`SHELL_FILE_SLICE_RE` 增 `Select-String|sls` 与 `(` 前导边界，`CODE_FILE_EXT_RE` 增 `)` / `,` 尾边界（保留 `git`/`npm`/`pnpm`/`node --test` 与非代码 `.log`/`.jsonl` 放行）。
- `thincoder-core/tools/search.mjs`：`grepTool` 新增可选参数 `paths`（多文件/目录数组）与 `limit`（默认 200、封顶 200），并兼容单 `path` 逗号分隔多目标回退（仅当原串非现存路径时拆分）。
- `thincoder-core/tool-docs/grep.md`、`thincoder-core/tool-docs/read.md`、`thincoder-core/prompts/knowledge/tool-grep.md`：简洁补齐 `paths`/`limit`、禁止 `Select-String` 替代 `grep`、以及 `read` 自带截断与总行数回报无需 `bash` 探行数。
- `docs/core/design/TOOLS.md`：同轮同步 `grep` 与 `isBashCodeFragmentCommand` 规格。
- `docs/batches/2026-11-29-grep-paths-and-bash-guard.test.mjs`：新增单元回归。

## 验证记录

- `node --test docs/batches/2026-11-29-grep-paths-and-bash-guard.test.mjs docs/batches/2026-11-28-planning-full-read-and-arch-align.test.mjs docs/batches/2026-11-28-live-run-fixes.test.mjs`：**12/12 PASS**（含 `Select-String`/`sls`/括号 `Get-Content` 拦截与测试/日志放行、`grep` `paths` 多目标数组 + 逗号回退 + `limit` 收窄 + 缺失路径报错）。
- `node scripts/prompt-refs-check.mjs`：维持基线 **17**，零新增命中。
