aliases: 文档图, 锚点图, 只读
这一面只查询图，不构建也不重建它。

这一工具面承载的问题：`forward`（离开一个节点的边）· `reverse`（指向一个节点的边 —— 纯文本搜索答不了的那个问题：「谁引用了这一节？」）· `chain`（从一个节点向外分层走）。

每次调用都要 `target` —— 项目根（持有 PROJECT-MANIFEST.json 的目录；相对路径按会话锚点解析）。它没有默认值，`node` / `depth` 也没有默认值：缺一个就按名字拒绝，绝不用空结果作答。

参数：

- `node`（forward / reverse / chain）—— 身份形式：`req:F16` · `doc:<path>` · `doc:<path>#<section>` · `case:CLI 41-1` · `symbol:editTool` · `ledger:#2236` · `board:core` · `session:<id>`。
- `depth`（仅 chain）—— 要走的边步数；跳按边数算，不按节点数算。
- `kind`（三种查询上可选）—— `cites`、`cites-req`、`mentions-case`、`case-file`、`cites-symbol`、`imports` 的逗号分隔子集。省略它读每一种边（含台账投影）；回执第一行永远打印生效的集合。

读输出：每行一条边，一次一条，后面跟着它的证据（`<referring file> @ <line> 「<the first 80 characters of that line>」`）。

文档目标按文档折叠 —— `doc:P` 与 `doc:P#5` 共用邻居，但每条边仍打印它真实的目标。

空答案与降级答案读起来不一样。「这个节点没有边」是空答案。一张从未构建过的图，读作一个会自我指名的只读空态，而那个状态不是业务上的空图 —— 等扫描入口更新图之后再重试。

用它回答关系型问题：一条需求往下到代码的整条链，以及某条规则最后由哪份文档或哪份批次档提到。