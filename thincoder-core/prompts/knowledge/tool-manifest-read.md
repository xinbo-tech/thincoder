aliases: 清单, 项目档案, 只读
这个文件装着 version / phase / docRoot / codePaths / index。

target —— 你指的项目根或目录；**必填** —— 省略即被拒绝。相对路径按会话锚点解析。工作区目标（其下有几个项目）会连同完整候选清单一并报出 —— 请指名你要的项目根，并把它作为 target 传入。

`docRoot` 每个文档层一个条目，各是一个目录（字符串 | 多根数组 | `null` = 缺席）：requirements / specs / design / modules / batches。

`standards` 是标准**层** —— 一个目录，其下的 `.md` 文件（含子目录，按层根相对的路径顺序）就是标准；不接受文件路径（一个键，一个含义）。

只读：唯一的动作是 `read`。创建或编辑清单归主 agent —— 这个子代理变体没有 init / 写动作。

read —— 用一个稳定的锚报告清单状态：`state=ok|missing|invalid|workspace|no-project`。ok 状态打印清单 JSON，另加 missingKeys / errors 行（仅在有内容时）。从不抛出 —— 清单缺失是报出来，不是拒绝。

用它定位文档，而不是假设一个路径：读 `docRoot.<key>`，把你的目标解析到那个根之下。某个面缺失（`null`）意味着这个项目里没有那一层文档 —— 报出来，不要编一个路径。