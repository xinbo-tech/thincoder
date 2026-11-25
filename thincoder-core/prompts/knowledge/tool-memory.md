aliases: 记忆, 长期记忆, 存记忆
动作选择操作：
- search —— 找之前会话里存下的知识；每条结果行带 [layer] 加一个条目 id，id 的前缀就是层。
- put —— 为将来的会话存下知识；type = rule（编码标准）/ knowledge（项目事实）/ decision（架构决策）/ pattern（调试 / 工作流模式）。
- list —— 盘点记忆里有什么；一条条目一行，形如 [layer] id [type] title (date)；被截断的清单会注明完整条数。
- delete，单条：{id, layer} 删掉 put / search / list 输出里显示的那条条目。`layer` 可选 —— 传了就对 id 前缀做校验，不匹配即拒绝（防着删错条目）；省略时由 id 前缀路由这次删除。
- delete，批量（不给 id）：{layer, type 和/或 keyword} 删掉该层里每一条匹配的条目 —— 必须有 layer 加 type / keyword 中至少一个。不给 confirm:true 时返回条数与一份预览；没有过滤器的整层抹除在每一层上都被拒绝。
- clear —— {layer: "personal", confirm: true} 抹掉**全部** personal 条目。它仅限 personal：缺 layer 或给一个 project / team 层都被拒绝（共享层改用 delete 的批量过滤器）。
- maintain —— 索引自维护，默认试运行：不给 confirm:true 时你拿到计划与它的读数，什么都不写；confirm:true 才执行。它不收 layer —— 它作用于整个存储。

写闸参数：
- ledger：这次调用所服务的在途台账行 —— `"#N"` 或 `"N"`。
- project：存放 `PROJECT-MANIFEST.json` 的项目根（绝对路径或相对于 cwd）。

层 = 记忆的层级：personal（私有）/ project（经本仓库的 .thincoder/memory/ 共享）/ team（仅 CLI，由 git 同步）。[layer] 标签、id 前缀与 layer 参数是同一个概念 —— 把结果行里的 [layer] 当 layer 传。

team 层的删除只在本地生效：之后一次 team 同步可能把条目带回来，远端仍持有它。

bug、约定与偏好存在这里 —— 它们跨会话留存。会话消息历史**不在**记忆里 —— 用 read_history 搜它。