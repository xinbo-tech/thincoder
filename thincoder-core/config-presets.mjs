/**
 * config-presets.mjs — provider preset table + entry builder（核内单一预设面）。
 *
 * 来源（#129 融合：自 CLI / VSC 两张逐条同值的预设表取一侧）：
 *  - `PROVIDER_PRESETS` = 取 CLI 侧为单一权威（VSC 侧现经由
 *    `@thincoder/core/config.mjs` 取用，无独立镜像档；本档 = 两表
 *    融合后的唯一定义处）。
 *  - `presetToEntry` = 取 VSC 侧独有导出（CLI 侧对应实现在
 *    `cli/setup-wizard.mjs`，同字节语义）。
 *
 * 预先声明（2026-10-09 清除批：渠道单值 `model` 退场——PROVIDER.md §6.16 M3）：预置**不携带**
 * 默认模型（新装种子 = 零播种）；模型身份唯二 = 顶层 `defaultModel` 复合串 ∥ 会话槽选定；
 * 候选清单字段亦不预置——运行期从 provider 拉取（`GET /models`）。
 *
 * 2026-12-03（批 `2026-12-03-retire-provider-maxtokens`，台账 #131）：预置**不再带 `maxTokens`**。
 * 输出预算是**按模型**的量——同一渠道下各模型的 `maxOutput` 互不相同（`qwen` 渠道同时服务规格
 * 65,536 与 393,216 的模型），渠道级预设值却对渠道下所有模型一律生效，是层位错配：实测同一值
 * 对 `qwen3.5-27b` 发出模型上限的 2 倍、对 `qwen4-max` 只给能力的 1/3。
 * 输出预留现在只按模型取：端自报 → 静态表 `maxOutput` → 未命中时模型窗口 ÷ 4
 * （`CONTEXT-COMPACTION.md` §2.2.3）。历史「预置 ≤ 规格不变式」（`CHANGELOG.md`）是按
 * 「一渠道一模型」写的，一并退役。
 *
 * 2026-12-03（批 `2026-12-03-retire-provider-model-params`，台账 #133）：预置**不再带
 * `thinking` / `reasoningEffort`**（`temperature` 本就不在预置表里）。它们是模型语义参数——
 * 同一个值换模型就从合法变非法（`kimi-k2.6` 只受理 `temperature: 1`；`glm-5.3` 恒思考、无 off 面），
 * 合法域只有规格表能定，不能挂在渠道预置上。落点 = 设置层 `config.modelParams`（会话一份），
 * 每调用经 `chat(provider, { modelParams })` 下发（用户裁定「不应该有任何 provider 级别的模型参数」）。
 * 旧值照 `providers[].maxTokens` 先例：只停读、不归一、不剥键、不告警。
 */

/** Built-in provider presets: shared by the `/model` provider flow, the first-run wizard, and the desktop / VSC provider forms. */
export const PROVIDER_PRESETS = {
  deepseek: { baseURL: "https://api.deepseek.com", desc: "DeepSeek" },
  kimi:     { baseURL: "https://api.moonshot.cn/v1", desc: "Kimi / Moonshot" },
  "kimi-code": { baseURL: "https://api.kimi.com/coding/v1", desc: "Kimi For Coding (platform.kimi.com — sk-kimi- keys; NOT interchangeable with Moonshot)" },
  glm:      { baseURL: "https://open.bigmodel.cn/api/paas/v4", desc: "Zhipu GLM" },
  "glm-code": { baseURL: "https://open.bigmodel.cn/api/coding/paas/v4", desc: "Zhipu GLM Coding Plan (coding endpoint — same key as GLM; server-forced thinking)" },
  qwen:     { baseURL: "https://dashscope.aliyuncs.com/compatible-mode/v1", desc: "Qwen / Alibaba" },
  qwenplan: { baseURL: "https://token-plan.cn-beijing.maas.aliyuncs.com/compatible-mode/v1", desc: "Qwen Token Plan (百炼套餐)" },
  mimo:     { baseURL: "https://api.xiaomimimo.com/v1", desc: "MiMo (Xiaomi)" },
  mimoplan: { baseURL: "https://token-plan-cn.xiaomimimo.com/v1", desc: "MiMo Token Plan (小米套餐 — tp- keys; 与按量付费 sk- 密钥不通用)" },
  minimax:  { baseURL: "https://api.minimaxi.com/v1", chatPath: "/text/chatcompletion_v2", desc: "MiniMax" },
  openai:   { baseURL: "https://api.openai.com/v1", desc: "OpenAI" },
  claude:   { baseURL: "https://api.anthropic.com/v1", format: "anthropic", desc: "Claude (Anthropic)" },
  gemini:   { baseURL: "https://generativelanguage.googleapis.com/v1beta", format: "google", desc: "Gemini (Google)" },
  // Gemini OpenAI 兼容端点（Google 官方——2026-10-09 server 预设批 · 台账 #1128）：与 `gemini`（原生
  // `format:"google"`）同 key、两形态并存——本键 = OpenAI `/chat/completions` 侧（PROVIDER.md §6.11）。
  // **待验（无 key——未实拉 `/models`；接入后按实拉复核）**；`thinking` / `reasoningEffort` 不设 = 不发（载荷面未测——D-13）。
  "gemini-openai": { baseURL: "https://generativelanguage.googleapis.com/v1beta/openai", desc: "Gemini (Google) — OpenAI-compatible side (same key as gemini)" },
  grok:     { baseURL: "https://api.x.ai/v1", desc: "Grok (xAI)" },
  mistral:  { baseURL: "https://api.mistral.ai/v1", desc: "Mistral" },
  volcengine: { baseURL: "https://ark.cn-beijing.volces.com/api/v3", desc: "Volcengine Ark (豆包)" },
  hunyuan:  { baseURL: "https://api.hunyuan.cloud.tencent.com/v1", desc: "Hunyuan (腾讯混元)" },
  // TokenHub = Tencent MaaS 聚合网关（另一主机；`hy3` 在本规格表有行）。`thinking` / `reasoningEffort`
  // 一律**不设 = 不发**（两新渠道的 thinking 载荷行为未测 —— MODEL-SPECS §9.6 D-13）。
  tokenhub: { baseURL: "https://tokenhub.tencentmaas.com/v1", desc: "Tencent TokenHub (腾讯混元网关)" },
  // Huawei Cloud MaaS（ModelArts Studio）——OpenAI 兼容 `…/openai/v1`（区域端点变体走自定义渠道
  // 自助路径——PROVIDER.md §6.21）。**待验（无 key——未实拉 /models；接入后按实拉取值复核）**；
  // `thinking` / `reasoningEffort` 不设 = 不发（载荷面未测——D-13）。
  huawei: { baseURL: "https://api.modelarts-maas.com/openai/v1", desc: "Huawei Cloud ModelArts Studio (华为云 MaaS)" },
  siliconflow: { baseURL: "https://api.siliconflow.cn/v1", desc: "SiliconFlow (硅基流动)" },
  openrouter: { baseURL: "https://openrouter.ai/api/v1", desc: "OpenRouter" },
  groq:     { baseURL: "https://api.groq.com/openai/v1", desc: "Groq" },
  // OpenCode Go 订阅网关（opencode.ai/zen 取 sk- key ∥ 无 OAuth）——官方档（go.mdx）双协议混装 ⇒ 拆双预设
  // （PROVIDER.md §6.11）：本键 = OpenAI 兼容 `/chat/completions` 侧；`opencode-go-anthropic` = Anthropic
  // `/messages` 侧（同 key——模型按侧选）。字段集 = 最小面：`thinking` / `reasoningEffort` 不设 = 不发
  // （D-13 同口径）。**待验（无 key——未实拉 `/models` ∕ 载荷未实测；接入后按实拉复核）**；
  // `x-opencode-session` 头 = **必需**（不带 ⇒ 上游回 `HTTP 400 {"type":"MissingSessionID"}`——实测见
  // PROVIDER.md §6.17）；值形 = 模板 `${sessionId}`，每次请求现取本进程会话 id（解析单源 = `withUserAgent`）。
  // 两条预设都携缺省值：新装即带上，用户无需手改配置；不声明该头的其它渠道出站头零变化。
  "opencode-go": { baseURL: "https://opencode.ai/zen/go/v1", headers: { "x-opencode-session": "thincoder-${sessionId}" }, desc: "OpenCode Go subscription (sk- key from opencode.ai/zen; OpenAI-compatible models — MiniMax/Qwen via opencode-go-anthropic)" },
  "opencode-go-anthropic": { baseURL: "https://opencode.ai/zen/go/v1", format: "anthropic", headers: { "x-opencode-session": "thincoder-${sessionId}" }, desc: "OpenCode Go — Anthropic Messages side (same sk- key as opencode-go; MiniMax/Qwen models)" },
}

/** Build the stored provider entry from a preset — strip the display field, keep the rest
 *  （2026-10-09 清除批：不产 `model` 键——渠道不携模型；候选清单不再由预设播种）。 */
export function presetToEntry(name) {
  const preset = PROVIDER_PRESETS[name]
  if (!preset) return null
  const { desc: _, ...entry } = preset
  return { name, ...entry }
}
