# 2026-11-27 · provider-output-ceiling
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-27 · 来源 = 用户 2026-11-27 会话：「模型的 out 参数是从 model spec 取的，但是这个 provider 应该有自己的返回值，我们应该用 provider 提供的值。」— 实调 h20x8 端点已取得反证，本条为接线缺陷。
> 台账 = #29（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-27
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = a7b402cc6419362375b9ea14bb190970e109b166

**用户诉求（原话）**：「模型的 out 参数是从 model spec 取的，但是这个 provider 应该有自己的返回值，我们应该用 provider 提供的值。」随后「你实际调一下那个provider的api不就行了！」

**实调读数（一手，非推断）**
- 端点：`GET http://10.0.1.162:8000/v1/models`，2026-11-27 00:12，`200 OK`，115 ms。
- 响应体 `data[0]` 逐字：`{"id":"deepseek-v4.1-flash","object":"model","created":0,"owned_by":"sglang","root":"deepseek-v4.1-flash","max_model_len":524288,"context_length":524288,"max_completion_tokens":131072,"max_output_tokens":131072}`（键并集：`context_length, created, id, max_completion_tokens, max_model_len, max_output_tokens, object, owned_by, root`）。
- `owned_by` = `sglang` 坐实部署形态；`max_model_len` = `context_length` = 524288 = 512K；`max_output_tokens` = `max_completion_tokens` = 131072 = 128K。

**现状：三个数在打架，而展示位报的是其中最大的那个**

| 位 | 值 | 出处 |
|---|---|---|
| TUI 展示 `out` | 384,000（375K） | `thincoder-cli/src/tui/model-picker.mjs:244` — `formatContextK(spec.maxOutput)`，静态表 |
| `outputReserve()` 返回值 | 65,536（64K） | `window-policy.mjs:120-123`：`reasoningEffort` 是 `high` 不是 `max`，`spec.thinking` 为真 ⇒ `min(384000, 65536)` |
| `budgetOf` 封顶后实发 | 65,536（64K） | `window-policy.mjs:196` `Math.min(reserve, reserveCeiling)`；reserveCeiling = 524288 − 314572 = 209,716，不触发 |
| provider 自报 | 131,072（128K） | 实调 `max_output_tokens` |

**根因：输出上限字段一个都没接**
- `thincoder-core/provider/list-models.mjs:64` — `LISTED_CONTEXT_FIELDS = ["context_window", "context_length", "max_model_len"]`，三个全是 context，两个输出上限字段名不在表里。
- `thincoder-core/window-policy.mjs:118` — `const maxOutput = spec?.maxOutput ?? 0`，只从静态表取，零个 provider 响应读点。

**判定：这是接线缺陷，不是需求边界之争。**
`model-specs.mjs:363` 逐字「与其余能力位仍取静态表 ∥ DEFAULT_SPEC（需求边界：不改 maxOutput 来源）」写的是**来源边界**（静态表不得被响应体覆盖换掉）；它没有论证「响应体报了也装作没报」是设计意图。用户指令「应该用 provider 提供的值」正是给这条边界的落地方式开的口：自报值进 `outputReserve` 的显式档之后、静态表档之前。

**Survey evidence**: checked `thincoder-core/provider/list-models.mjs` ∥ `thincoder-core/window-policy.mjs` ∥ `thincoder-core/model-context.mjs` ∥ `thincoder-cli/src/tui/model-picker.mjs` ∥ live endpoint `http://10.0.1.162:8000/v1/models` ∥ `https://api-docs.deepseek.com/api/list-models`（官方 schema 只有 id/object/owned_by）∥ vLLM issue #5959（`/info` endpoint feature request — 标准端点不报配置） ∥ sglang `--max-model-len` 官方描述 "Model context length (prompt and output)"。Relevant: 代码面四处 + 实调一处 + 一手文档三处，全部采纳。

## §2 批次任务与设计（主 agent）
**状态行**：设计完成

## 2.1 目标

1. provider 自报的输出上限进 `outputReserve`：插在「显式 `provider.maxTokens`」之后、「静态表 maxOutput」之前。**人显式 > 端自报 > 静态表兜底**。
2. TUI 回显的 `out` 与请求实际预留的那个数同源（今天展示 375K、实发 64K、端自报 128K，三个数在打架）。
3. context 侧五层链**不动** —— `listedContextTokens` 已经接了（512K 就是它）。

## 2.2 四处接线

### ① `thincoder-core/provider/list-models.mjs` — 收集输出上限
```js
const LISTED_OUTPUT_FIELDS = ["max_output_tokens", "max_completion_tokens"]
function listedOutputOf(row) { /* 按序取第一个 positiveInt，皆不得 ⇒ null */ }
```

`listOpenai()` 返回体从 `{ ids, windows }` 扩到 `{ ids, windows, outputs }`：`outputs` 与 `windows` 同形（`Map<id, tokens>`），`listedWindowOf` 旁边加 `listedOutputOf` 的收集。字段序 `max_output_tokens` > `max_completion_tokens`：前者是 sglang/vLLM 的规范名，后者是 OpenAI 的**请求参数名**（`root_max_completion_tokens` 是 vLLM 的**配置上限**，语义更脏）。两者实调同值 131072，取序只影响「一个端只报一个时」的确定性。

### ② `thincoder-core/model-context.mjs` — 第二张表
- 新增 `listedOutputByEndpoint`（与 `listedByEndpoint` 同构）。
- `recordListedContext(baseURL, windows, outputs)` 加第三参；写面同一次调用写两表，**两表同生同灭**（一次成功拉取整条替换）。
- 新增读面 `listedOutputTokens(provider)`：归一 base + 归一 model 查表，未命中 `null`（落下一层），值走 `positiveInt`。
- `_resetModelContextForTest()` 清两表。
- 首行 docblock 的「L3 = 窗口」补一句：同一自报里现在有两个量（窗口 token / 输出上限 token），**两条读面，互不代偿**。

### ③ `thincoder-core/window-policy.mjs` — `outputReserve` 加一档
```js
export function outputReserve(provider, spec) {
  const explicit = explicitMaxTokensOf(provider)
  if (explicit !== undefined) return explicit
  const reported = listedOutputTokens(provider)        // ← 新档
  if (reported !== null) return reported
  const maxOutput = spec?.maxOutput ?? 0
  if (provider?.format === "anthropic") return maxOutput   // 见下注
  const defaultOutput = provider?.reasoningEffort === "max" ? DEFAULT_OUTPUT_MAX_EFFORT
    : (spec?.thinking ? DEFAULT_OUTPUT_THINKING : DEFAULT_OUTPUT_PLAIN)
  return Math.min(maxOutput, defaultOutput)
}
```
- `reported > spec.maxOutput * 4` ⇒ `warnContextOnce` 告警一次，**照用不截断**（与 `model-specs.mjs:398-410` 的 L3 上下文守卫同口径：截断 = 静默改写真事实）。
- anthropic 分支不动：那一面的 `/models` 不报输出上限字段，新档在它前面命中不到；顺序写死成「explicit → reported → anthropic → absent」是**优先级表，不是分支猜测**。

### ④ `thincoder-cli/src/tui/model-picker.mjs:244` — 回显位同源
`out ${formatContextK(spec.maxOutput)}` → `out ${formatContextK(requestBudget(agent.provider, spec).maxTokens)}`。ctx 不动（它已经是 L3 覆盖后的 512K）。**取封顶后的 `maxTokens`，不是 `outputReserve` 的返回值**：`window-policy.mjs:211` 是 `Math.min(outputReserve(...), reserveCeiling)`，封顶生效时两个数差两倍以上（128K 窗：131,072 对 35,072）。

## 2.3 机读清单

**受影响文件（机读清单）**

```text
| 档 | 分拆方案 |
|---|---|
| thincoder-core/provider/list-models.mjs | 加 `LISTED_OUTPUT_FIELDS` 与 `listedOutputOf`；`listOpenai` 收集 `outputs`；`listedOutputOf` 按序取 `max_output_tokens` > `max_completion_tokens`（本批 §5 落成） |
| thincoder-core/model-context.mjs | 加 `listedOutputByEndpoint` 第二表、`listedOutputTokens` 读面、`recordListedContext` 第三参、`_resetModelContextForTest` 清两表（本批 §5 落成） |
| thincoder-core/window-policy.mjs | `outputReserve` 在 explicit 与 anthropic 之间插 reported 档，`reported > spec.maxOutput * 4` 时 `warnContextOnce` 照用不截断（本批 §5 落成） |
| thincoder-core/model-specs.mjs | 边界注补一句：静态表仍是 `maxOutput` 兜底，自报值经 `outputReserve` 优先级表落地、不覆盖静态表本体（本批 §5 落成） |
| thincoder-cli/src/tui/model-picker.mjs | 回显行 `out` 改 `requestBudget(agent.provider, spec).maxTokens`（封顶后的实发，不是封顶前的 `outputReserve`），与 `budgetOf` 计数同源（本批 §5 落成） |
```

机读清单只列源档：`.md` 不列（本批文档落点见下面 2.4 前的文档段），本批单测档也不列。

## 2.4 验收判据（本批单测档 = `docs/batches/2026-11-27-provider-output-ceiling.test.mjs`，两例）

- **单测 ① — 自报进档 + 优先级**：`outputReserve(provider, spec)` 在端自报 131,072 后返回 131,072；同一 provider 配 `maxTokens: 32_768` 时返回 32_768。
- **单测 ① 附**：自报缺席时返回 65,536 —— **384,000 / 131,072 / 65,536 三个候选值都在同一例里分辨得开**，靠巧合通过不了。
- **单测 ② — 展示同源**：`model-picker.mjs` 的回显行取 `requestBudget(agent.provider, spec).maxTokens` —— `budgetOf` 封顶后的实发；不再取 `spec.maxOutput`，也不再取封顶前的 `outputReserve`。取封顶前的值做回显，正是本批 §1 拆的那个分离的同一个写法（128K 窗下 131,072 对 35,072）。

**这两例是单测，不是集成用例**（`TESTING.md` §3.1：单元用毕即删、集成从业务入口常驻）。后果写清：

- 不进 `test/RTM.md`，不登记故事号，不占 `test/integration/` 的常驻集合。
- 收口前删除；`batch close` 的零留存门（`assertUnitTestFilesCleared`）会拒收口直到删干净。
- 已跑过：`node --test docs/batches/2026-11-27-provider-output-ceiling.test.mjs` → 2 pass。

**为什么没把它写成集成用例**：它验的是 `outputReserve` / `recordListedContext` 两个组件的内部取数顺序，没有用户可见入口；“从单测库存扩展集成集”是 `TESTING.md` §3.4 明写的禁止项。

## 2.5 明确不做的

- context 五层链不重排（已接，重排 = 翻工）。
- 不新增 `providers[].maxOutput` 配置键：`maxTokens` 已经承担「人显式声 > 端自报」的显式通路。
- 不改三个 `DEFAULT_OUTPUT_*` 数（`window-policy.mjs:85-92` 注着它们的唯一出处在 DeepSeek `max_tokens` 文档段，不是我们的旋钮）——新档在它们之前命中，够不着它们。
- 不动 `budgetOf` 的封顶算式（`window − compactLineOf(window)`）：它照 `outputReserve` 的返回值再封一次顶，新档进来后这次封顶自然按新值算。**封顶与计数仍同源**。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

### 第 1 轮 · 全范围代码评审（provider 输出上限自报链）

结论表（每条一行，证据格 = 指针）：

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | New | `model-picker.mjs` 回显 `const outReserve = outputReserve(agent.provider, spec)` vs `window-policy.mjs` `budgetOf` 的 `const reserve = Math.min(outputReserve(provider, spec), reserveCeiling)`；设计 `CONTEXT-COMPACTION.md` §2.2.1「显式 provider.maxTokens 高于这个封顶时，实发值也按封顶走」「拿一个不会被发出的值做预留，任何窗口下的读数都是虚假的」 |
| 2 | 🟡 | New | `window-policy.mjs` `const maxTokensSource = explicit != null ? "explicit" : anthropicAlwaysSends ? "spec" : "absent"`；消费面 `agent-tools/context.mjs` 的 `` `max_tokens ${mt} (${budget.maxTokensSource})` ``；`budgetOf` docstring 的 `explicit ?? spec.maxOutput (anthropic) ?? min(maxOutput, defaultOutput)` 三级公式未含 reported 档 |
| 3 | 🟡 | New | `model-picker.mjs` 未命中分支的原文 `— spec not found in MODEL_SPECS — default 256K ctx / 32K out; set context in /config to override`；`outReserve` 在同一分支算了不用 |
| 4 | 🟡 | New | `list-models.mjs` `const windows = Array.isArray(data?.data) ? new Map() : null` / `const outputs = …` / `return { ids, windows, outputs }`，`listModels` 于形状读不出时返回 `collected.ids`（空数组）；需求 `requirements/PROVIDER.md` §2「list-models 网络/HTTP/解析失败明确报错，不返回伪空清单」 |
| 5 | 🔵 | New | `model-concontext.mjs` 档头「L3 `/models` 自报窗口（token）→ `listedContextTokens`（返 token）」——批档 §2.2 ② 要补的「同一自报里两个量、两条读面」那句未落；句在档内 52-54 的行内注里，不在首行 docblock |
| 6 | 🔵 | New | `CONTEXT-COMPACTION.md` §2.2 公式块 `reported  = /models 的 max_output_tokens ?? max_completion_tokens ?? null` vs `list-models.mjs` `listedOutputOf` 的「按序取第一个 positiveInt，皆不得 ⇒ null」 |

计数：🔴 1 · 🟡 3 · 🔵 2 · 共 6 条。

必须修（阻断）：第 1 条 —— 单测②/交付物核对应改断言「回显值 === `requestBudget(provider, spec).maxTokens`」，并把回显改取该出口（同一算式、封顶后的数）。

VERDICT: changes-required

### 轮次 2（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | Fixed | `model-picker.mjs` `selectModel` 的 `const outReserve = requestBudget(agent.provider, spec).maxTokens`（两支回显都 format 它）↔ `window-policy.mjs` `budgetOf` 的 `const reserve = Math.min(outputReserve(provider, spec), reserveCeiling)`；单测②断 `requestBudget(agent.provider, spec).maxTokens` |
| 2 | 🟡 | Fixed | `window-policy.mjs` `budgetOf` 的 `const maxTokensSource = explicit != null ? "explicit" : reportedOutput !== null ? "reported" : anthropicAlwaysSends ? "spec" : "absent"`；`budgetOf` docstring 的 maxTokensSource 闭集四档（explicit / reported / spec / absent） |
| 3 | 🟡 | Fixed | `model-picker.mjs` 未命中支 `— spec not found in MODEL_SPECS — default ${formatContextK(spec.context)} ctx / ${formatContextK(outReserve)} out; set context in /config to override`（字面 256K/32K 已退场，`outReserve` 两支都在用） |
| 4 | 🟡 | Unfixed | `list-models.mjs` `listOpenai` 的 `const windows = Array.isArray(data?.data) ? new Map() : null`；`listModels` 末行 `return collected.ids.filter((id) => typeof id === "string" && id).sort()`；需求 `requirements/PROVIDER.md`「list-models 网络/HTTP/解析失败明确报错，不返回伪空清单。」 |
| 5 | 🔵 | Fixed | `model-context.mjs` 首行 docblock 的「同一份自报里的两个量（窗口预算 / 单次输出天花板）住两张表、两条读面，一个端报窗口不代它报输出上限。」+ 新增 L3 输出上限条目 |
| 6 | 🔵 | Fixed | `CONTEXT-COMPACTION.md` §2.2 公式块 `reported = 字段按序取第一个合法正整数：max_output_tokens，不得则跳 max_completion_tokens；皆不得 ⇒ null`，与 `listedOutputOf` 同口径 |
| N1 | 🟡 | New | 批档 §2.2 ④ 仍写 `out ${formatContextK(outputReserve(agent.provider, spec))}`（§2.3 机读清单与 §2.4 单测②同句），与 `CONTEXT-COMPACTION.md` §2.2.1「outputReserve 返回的预留先按 window − threshold 封顶，两个出口（§2.2）拿到同一个封顶后的数」以及单测②的 `requestBudget(agent.provider, spec).maxTokens` 断言两种写法；记录层滞后，报而不改 |

计数：原 6 条 —— 🔴 1 Fixed · 🟡 2 Fixed / 1 Unfixed（#4）· 🔵 2 Fixed；新 1 条 🟡（N1，记录层）。

VERDICT: pass

## §4 用户批准（主 agent）

**用户原话与本批处置（逐字）**

1. 「模型的 out 参数是从 model spec 取的，但是这个 provider 应该有自己的返回值，我们应该用 provider 提供的值。」—— 本批的依据起点。
2. 「你实际调一下那个provider的api不就行了！」—— 授权实调；这一调推翻了本批 §1 之前的三条一手文档判定（官方 `/models` schema 只有 id/object/owned_by、vLLM feature request #5959、sglang `--max-model-len` 描述），也推翻了本批 §1 初稿里「out 上不成立」那句。**实调 200 OK，字段真报**。
3. 「是的，我是用的自部署的，不是默认参数，所以才要用provider传这个参数。」—— 坐实部署形态 = sglang（`owned_by: "sglang"` 与用户原话互证）。
4. 「集成测试你写这么多啊！」—— 验收判据从 6 例缩到 2 例。
5. 「没必要吧！你这把单元测试当集成测试写啊！」—— 2 例从 `test/integration/` 搬到 `docs/batches/`（TESTING.md §3.1/§3.5：单元住批档目录、用毕即删、不进 RTM）。**用户点出的是目录住错了，不只是篇幅。**
6. 「别瞎闹！」—— 停止在测试面反复探查与搬动，直接照一份已核过的约定落盘。

**批准的实质**：用户给的是「用 provider 的值」这一条意图；本批把它落成 `outputReserve` 优先级表的 ② 档，没有把静态表本体改掉（`maxOutput` 仍是兜底）；人显式 `maxTokens` 仍最高。这三件都在 §2 优先级表里写死，批外可核。

## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



**落地核对（逐处 read 过，不是照 §2 抄）**

| 处 | 落地 | 核对 |
|---|---|---|
| `provider/list-models.mjs` | `LISTED_OUTPUT_FIELDS = ["max_output_tokens", "max_completion_tokens"]` 与 `listedOutputOf` 插在 `listedWindowOf` 之后 | read L68-L88 逐字 |
| 同上 | `listOpenai` 的 `outputs` 表 + 返回 `{ ids, windows, outputs }` | read L99-L112 |
| 同上 | `listModels` L157 `if (collected.windows \|\| collected.outputs) recordListedContext(base, collected.windows, collected.outputs)` | read L154-L159 |
| `model-context.mjs` | `listedOutputByEndpoint` 第二表、`indexOf` 共用构建、`recordListedContext(base, windows, outputs)`、`listedOutputTokens` 读面、`_resetModelContextForTest` 清两表 | read L48-L118 |
| `window-policy.mjs` | import 加 `{ listedOutputTokens, warnContextOnce }`；`outputReserve` 四档；`reported > spec.maxOutput * 4` 时 `warnContextOnce` 照用不截断 | read L28-L29, L95-L135 |
| 同上 | `budgetOf` 的 `maxTokensSource` 四值 + docstring 四档（`all three faces` → 四档表） | read L171-L177, L205-L215 |
| `window-policy.mjs:211` | `const reserve = Math.min(outputReserve(provider, spec), reserveCeiling)` —— **回显改取它的下游，不是它本身** | read L204-L215 |
| `model-specs.mjs` | 第 362-365 行边界注：静态表是 `maxOutput` 兜底本体，自报值走 `outputReserve` reported 档，不覆盖本体 | read L359-L366 |
| `thincoder-cli/src/tui/model-picker.mjs` | import `requestBudget`（从 `@thincoder/core/config.mjs`，`config.mjs:58` 已 re-export）；回显 `const outReserve = requestBudget(agent.agent.provider, spec).maxTokens`；未命中支复用 `spec.context` / `outReserve` | read L23, L241-L248 |

**与 §2 设计的偏差（一处，评审触发）**

§2.2 ④ 原落法写「回显改 `outputReserve(agent.provider, spec)`」。评审第 1 轮 #1 指出：`outputReserve` 是**封顶前**的取数，实发在 `budgetOf:211` 的 `Math.min(..., reserveCeiling)` 之后 —— 两者在触封顶时差 35,072 对 131,072（128K 窗）。故实际落 **`requestBudget(agent.provider, spec).maxTokens`**（封顶后出口）。§2.2 ④ / §2.3 机读清单 / §2.4 单测② 已同步改口，见批档第 80、93、102 行。

**这条我一开始落错了：** §2.1 目标写的是「与请求实际预留的那个数同源」，落手却取了它的上游。评审抓住了。**若没抓住，本批交付的就是「展示 131K、实发 35K」的二次分离 —— 和本批要修的那个坑同一个形状。**

**单测读数（跑过，非推断）**

`node --test docs/batches/2026-11-27-provider-output-ceiling.test.mjs` → `tests 2 · pass 2 · fail 0 · 108.91 ms`。两例：

- ① `outputReserve` 三候选值分辨 + `maxTokens` 胜出 + 触封顶（128K 窗 ⇒ `requestBudget(...).maxTokens === 35_072`、`maxTokensSource === "reported"`）。
- ② 静态读 `model-picker.mjs`：不含 `formatContextK(spec.maxOutput)`、含 `requestBudget(agent.provider, spec).maxTokens`、含 `formatContextK(outReserve)`。

**受影响面回归（跑过）**

`context-window-derivation` ∥ `context-caps-config` ∥ `context-overflow-guard` ∥ `compaction-work-state-block` 四档 → 17 个断言点全过（dot reporter，17 个 `.`）。

**明确未做**

- **全量套件没跑。** 用户 2026-11-26「不要有事没事跑全量！」。集成闸的判定留给收口/发布那一轮。
- `listOpenai` 形状读不出返回空清单（评审 #4）：早于本批，已记 `#30`，触发 `认账不排期`。**没有在本批悄悄修掉，也没有装成已修。**
- 实调只核了 `/models` 的字段面；`/chat/completions` 是否接受 131,072 未发请求验。

## §6 验证与收口（父代理）

**收口链（跑过，逐步）**

1. **实调**：`GET http://10.0.1.162:8000/v1/models` → `200 OK`，`data[0]` 报 `max_output_tokens=131072, max_completion_tokens=131072, max_model_len=524288, context_length=524288, owned_by=sglama`。**这一调推翻了本批 §1 初稿的三条一手文档判定**（官方 `/models` schema 只有 id/object/owned_by、vLLM #5959 是 feature request、sglang `--max-model-len` 是 prompt+output 共用）—— 那是云端点的共性，不是自部署 sglang 的。
2. **五处接线**（§5 逐行 read 核对）：
   - `provider/list-models.mjs`：`LISTED_OUTPUT_FIELDS` + `listedOutputOf` + `listOpenai` 的 `outputs` 表。
   - `model-context.mjs`：`listedOutputByEndpoint` 第二表 + `indexOf` 共用构建 + `listedOutputTokens` 读面 + `_resetModelContextForTest` 清两表。
   - `window-policy.mjs`：`outputReserve` 四档（explicit → reported → anthropic → absent）；4× 告警照用不截断；`budgetOf` 的 `maxTokensSource` 补 `"reported"`。
   - `model-specs.mjs`：边界注改成「静态表是 `maxOutput` 兜底本体，自报值走 reported 档不覆盖本体」。
   - `model-picker.mjs`：回显改 `requestBudget(agent.provider, spec).maxTokens`（封顶后的实发）。
3. **文档四面同步**（doc_check gate PASS）：`requirements/PROVIDER.md` §4（字段兼容 + 输出预留优先级独立于五层链）；`design/PROVIDER.md` §6 之后（输出上限与上下文链正交）；`design/CONTEXT-COMPACTION.md`（围栏四档 + §2.2.1 末段改口 + 新增 §2.2.3 输出上限自报链 + 实调读数）。三份都是本批首改，引用互相对得上。
4. **单测 2 例跑过后删除**（TESTING.md §3.1：单元住 `docs/batches/`、用毕即删、不进 RTM、`batch close` 的零留存门会拒收口直到删净）。
5. **受影响面回归 17 点全过**；全量未跑（用户 2026-11-26 指令）。

**收口证据（一行）**

收口 2026-11-27：provider 自报的输出上限（`max_output_tokens` ∥ `max_completion_tokens`）接进 `outputReserve` 的 reported 档（端自报 131,072 < 静态表 384,000，不截断）；TUI 回显改取 `requestBudget(agent.provider, spec).maxTokens`：**实发真数**，128K 窗下 35,072 不是 131,072；三份文档四面同步；本批单测 2 例（pass 2 / fail 0）跑过后删除；新增债 `#30`（`listOpenai` 形状读不出返回伪空清单，`认账不排期`）。

**已知边界**（人显式仍然是最高优先级，端自报不得推翻 `provider.maxTokens`）：
- 端自报 4× 静态表时告警一次但**照用**；告警去重键 `listed-output-over-4x\0${endpoint}\0${model}\0${reported}`。
- 自报值为 0 / 负数 / 非整数 ⇒ `null` ⇒ 落回静态表档，不当作"上限为零"。
- `max_model_len` 是窗口字段，不被当成输出上限读。
- 实调只核 `/models` 字段面；`/chat/completions` 是否接受 131,072 未发请求验，**这一条是未验的**，不能读成已验。
