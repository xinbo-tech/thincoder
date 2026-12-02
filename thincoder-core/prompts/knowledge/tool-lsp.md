aliases: 定义, 引用, 符号, 代码导航
用它理解代码结构，不必靠 grep 猜函数位置或类型形状。找文件用 `glob`，找模块依赖与结构归属用 `repo_graph` —— 定义 / 引用 / 诊断用 `lsp`。

参数：
- subcommand（必填）：LSP 操作 —— "definition" | "references" | "hover" | "symbols" | "diagnostics"
- uri（必填）：目标文件路径（相对于项目根）
- line：1 起算的行号（用于 definition/references/hover）
- character：1 起算的字符偏移（用于 definition/references/hover）

注意：
- 返回所请求的 LSP 结果：定义位置、引用、悬停信息、文档符号或诊断 —— 或一条错误信息。