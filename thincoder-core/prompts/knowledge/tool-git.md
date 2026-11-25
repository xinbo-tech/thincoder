aliases: git, 版本库, 提交, 分支
**改用 git，而不是 bash** —— 每个子命令映射到同名的动作：

status / log / diff / show / add / rm / commit / push / tag / branch / checkout / restore / stash / fetch / pull / reset / revert / merge / cherry-pick / ls-remote / clone / init / rebase / remote / clean / switch / apply / worktree / archive / blame / mv。

- diff：自上次提交以来的 unified diff（`staged` —— 仅暂存区；`ref` —— 与某个提交 / 分支比较；`path` —— 限定范围）。
- status：工作树状态 —— 已暂存 / 未暂存 / 未追踪 / 冲突。
- log：最近的提交（`count`、`oneline`、`path` —— 一个文件的历史）。
- show：一个提交加 --stat（`ref`，默认 HEAD）。
- add：暂存文件 —— `path`（粒到文件）或全部改动。
- rm：取消追踪一个文件 / 目录（`git rm --cached` —— 留在盘上；`path` 必填）。
- commit：`message` 必填。带 `path` → `git commit --only <paths>`：只提交这些文件工作树里的内容，原子 —— 别的已暂存批次**不**会被混进来；不带 → add -A 加全量提交。新（未追踪）文件：先 `git add` 它们 —— 路径列表里只要有未追踪条目，工具就拒绝并逐条指名（多暂存是安全的 —— `--only` 只提交列出的文件）。
- push / fetch / pull：与远端同步 —— `remote`、`ref`，`tags` 对应 --tags。`push` 在一个空格分隔的 `ref` 里接受多个引用（`ls-remote` 也一样）；`fetch` 与 `pull` 恰好一个，那里出现空格就是 `Invalid ref`。
- tag / branch：经 `tagAction` / `branchAction` 管理 —— list / create（name，可选 ref）/ delete（先打快照）；branch 另有 switch（name）。
- checkout：切到 `ref`；带 `path` 时，从索引恢复一个文件（丢弃它的工作树改动 —— 先打快照）。
- restore：从索引 / HEAD 恢复一个文件（`path` 必填；`staged` 恢复暂存区那份 —— 先打快照）。
- stash：`stashAction` 取 push（message）/ pop / list（pop 先打快照）。
- reset：`ref`（默认 HEAD），`mode` 取 soft / mixed / hard —— hard 丢弃工作树改动（先打快照）。
- revert：回退一个提交（安全，`ref` 默认 HEAD）；merge：`ref` —— 冲突回来给你解；cherry-pick：`ref`。
- rebase：`rebaseAction` 取 start / abort / continue（先打快照）。
- ls-remote：轻量远端引用检查 —— 只读，走网络（`remote`，可选 `ref`）。
- clone：`remote` 必填（URL 或本地路径），可选 `path`（目标目录）；init：在当前工作目录建一个仓库。
- remote：管理远端 —— `remoteAction` 取 list / add / remove / set-url（add / set-url 要 `remoteUrl`）。
- clean：删未追踪的文件 / 目录 —— `dryRun` 预览（-n；真删先打快照）。
- switch：切换分支（`name` 必填；`create` = -c）；apply：应用一个补丁（`path` 必填）；archive：把一个 `ref` 打成 tar（`path` 必填，输出文件）；blame：文件 blame（`path` 必填）；mv：改名 / 移动（`path` + `dest` 必填）；worktree：`worktreeAction` 取 list / add / remove。
- checkpoint：本地快照 —— `checkpointAction` 取 list / create / rewind / cat / versions（rewind / cat 要 `checkpointId`）。
- 破坏性操作（checkout -- path / restore / reset --hard / stash pop / branch|tag delete / clean / rebase）先自动打快照；恢复快照用 `checkpointAction=rewind`。
- 失败以错误回来 —— `git <action> failed: <reason>`。
- `filter` 收窄任何只读动作的输出（不区分大小写的正则）；`config`（git -c 覆盖项，例如代理）作用于走网络的动作（push / fetch / pull / ls-remote / clone）。其余参数的默认值与适用范围在 schema 里。