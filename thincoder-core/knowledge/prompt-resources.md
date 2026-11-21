aliases: 提示词资源, 知识资源, 随包资源
# Prompt and knowledge resources

Prompt-assembly topics live in `prompts/knowledge`. Full normal and engineering prompts inline those topics at their master anchors; tiny prompts omit the anchored bodies and allow on-demand queries.

Pure-query topics live in this directory. They are available through `knowledge` in every work mode and are never inlined into a system prompt.

Pure-query membership comes from the directory a topic sits in, not from anything inside the file. The token PURE_QUERY_ONLY_MARKER sits in this topic as a canary: because this directory is never inlined in any mode, the token appears in no assembled prompt.

Topic identifiers share one global namespace across both directories, so a duplicate identifier is an installation error rather than an order-dependent choice.
