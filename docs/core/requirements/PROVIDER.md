# 供应商与模型（PROVIDER）· 需求

> 设计 = `docs/core/design/PROVIDER.md`；预算 = `CONTEXT-COMPACTION.md`；超时 = `TIMEOUT-DIGEST.md`。

## 1. 统一调用

chat/createProvider 对 OpenAI 兼容、Anthropic、Google、Responses 提供统一结果与错误语义。模型能力由核规格与运行时信息决定，不由端壳复制。

## 2. 请求与错误

- 支持流式内容、reasoning、tool_calls、usage、finishReason、中断和 partial。
- 重试、退避、超时、限流和 AbortError 语义统一且可中断。
- 400 等业务拒绝不能静默改成成功；仅当前图像与越窗自愈有显式一次重发。
- list-models 网络/HTTP/解析失败明确报错，不返回伪空清单。
- 缺 API key 在发送前失败，零请求。
- onWait 的 gate/retry/overloaded/warn/quota 由核映射，未知或缺值不显示伪文案。

## 3. 模型选择

- 候选来自运行期 /models；providers[].models 与 providers[].model 不是当前选择源。
- defaultModel 使用 provider:model；显式合法复合值不要求出现在候选里。
- 会话槽选择优先于默认；无有效默认时可运行回退必须明示。
- 候选未命中不静默改变当前选择。
- 配置迁移保留凭据与 defaultModel，清理旧模型字段。

## 4. 规格与窗口

- 静态查表按模型名最后一个 `/` 段、大小写不敏感和当前前缀规则。
- modelContext 与列表 id 按末段相等，不向同族长名发散。
- 上下文优先级：modelContext[K] → 列表自报 token → 静态表 → DEFAULT_SPEC。旧键 provider.context 已于 2026-11-29 退役，不再参与解析（写在配置里的该键静默忽略）。
- 列表字段兼容 context_window/context_length/max_model_len。输出上限字段兼容 max_output_tokens/max_completion_tokens。
- 输出预留优先级（四档序，全项目统一编号）：① 本次调用的显式预留（`chat()` 的 `opts.reserveTokens`，引擎内部覆盖，不是用户旋钮）→ ② 端自报的输出上限 → ③ 静态表 maxOutput → ④ 静态表未命中该模型时取模型窗口 ÷ 4。自报值超过静态表 4 倍时告警，照用不截断。用户面渠道级键 providers[].maxTokens 已于 2026-12-03 退役：只停读，不归一 ∥ 不剥键 ∥ 不告警，写它不再影响任何预算读数。
- 非法值落下一层；异常大值照用并告警，不静默截断。
- modelContext 的写、清、显示在各端设置 UI 可用，单位统一 K。

## 5. 请求头

- providers[].headers 铺到当前聊天、模型清单和标题等相关通路，内置协议头优先。
- User-Agent = ThinCoder/<surface>/<version>，由宿主启动注入，渠道不可覆盖。
- ${sessionId} 在请求装配时替换为进程会话实例 id；未声明该模板不新增头。
- 凭据和敏感配置不进入日志。

## 6. 图像与工具回放

非视觉模型发送前按当前规则处理图像。图像语义拒绝可全剥、注记并重发一次；人读记录不改。

Anthropic 等原生适配保持 tool_use/tool_result 配对，重开会话后能继续工具对话。Gemini thought signature 在当前支持路径捕获并回带。

Google 原生回放将 assistant `tool_calls` 转为 model 角色的 `functionCall`，将 tool 消息转为 user 角色的 `functionResponse`；结果名按消息 `name`、声明面 id 表、调用 id 序号后缀三面依次恢复，三面都取不到时该条结果退出本次请求并留痕，不整轮失败。每个调用的 `extra_content.google.thought_signature` 回带为对应 part 的 `thoughtSignature`；本步首个 `functionCall` 无可回带的签名时用官方哨兵 `skip_thought_signature_validator` 保请求合法（换 provider 续跑与会话截断后的历史靠这一手继续可用），连续同角色内容沿用既有合并规则。

Google 原生发送面的工具参数声明按该渠道可接受的字段投影：JSON Schema 的扩展关键字（如 `additionalProperties`、`$ref`、`$schema`）、数组形 `type` 与布尔属性 schema 不得原样发出。工具声明来自本机工具与外部 MCP 服务器，其 schema 形态差异不能让整轮请求被 400 拒绝。

Google 渠道可按渠道开启搜索接地（`providers[].grounding`）：开启后模型可在回答前自行发起 Google 搜索，响应带回查询、来源与支持段落；未开启时不发内置搜索工具，也不产生搜索费用。开关按渠道存、缺省关闭，三端设置界面同键同判据，只有 Google 格式渠道提供该控件。接地元数据缺席为 null——没有搜索就不出伪来源。

## 7. 验收

验证各 transport、流帧、配对、工具参数投影、错误分类、无 key、窗口四层、模型放行、列表失败、请求头、图像自愈和跨端一致性。具体模型能力以当前一手来源与实测为准。
