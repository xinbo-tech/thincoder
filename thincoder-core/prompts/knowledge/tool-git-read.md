aliases: git, 只读, 版本库, 查看提交
这里什么都不写仓库：不提交、不暂存、不改分支或标签、不推送、不检出、不恢复快照。唯一的例外在 `checkpoint` 里，下面会说明。

这一工具面承载的动作：diff / status / log / show / ls-remote / blame / checkpoint 的 list·cat / tag 的 list / branch 的 list / stash 的 list / remote 的 list / worktree 的 list。

- diff：自上次提交以来的 unified diff（`staged` —— 仅暂存区；`ref` —— 与某个提交 / 分支比较；`path` —— 限定范围）。
- status：工作树状态 —— 已暂存 / 未暂存 / 未追踪 / 冲突。
- log：最近的提交（`count`、`oneline`、`path` —— 一个文件的历史）。
- show：一个提交加 --stat（`ref`，默认 HEAD）。
- ls-remote：轻量远端引用检查 —— 走网络（`remote`，可选 `ref`）。
- blame：文件 blame（`path` 必填）。
- checkpoint：快照 —— `checkpointAction` 取 `list`（显示文件树）或 `cat`（从快照 id 取一个文件）；`cat` 要 `checkpointId`。
  HEAD 比最新快照更新时，`list` 会先清掉本项目的快照目录，
  所以一次 `list` 可能只删不加；`cat` 不走那条路径。
- tag / branch / stash / remote / worktree：`tagAction` / `branchAction` / `stashAction` / `remoteAction` / `worktreeAction` 只支持 `list`。

`filter` 收窄以上任何输出（不区分大小写的正则）；`workdir` 在子目录里跑 git（默认：发现的项目仓库根）；`config` 为 `ls-remote` 携带 `git -c` 覆盖项。

这个变体有意不做两件事：它绝不运行写动作，直接调用一个写动作会在任何执行之前被拒绝 —— 什么都不暂存、不提交、不恢复、不推送。活需要写时，报出去，让拥有写权的角色来做。

失败以错误回来 —— `git <action> failed: <reason>`。