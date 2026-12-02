# 代理出口（PROXY）· 设计

> 需求 = `docs/core/requirements/CONFIG.md`；provider = `PROVIDER.md`；超时 = `TIMEOUT-DIGEST.md`。
> 相邻设计档：`MULTI-INSTANCE-COLLAB.md` 的配置归一与 `PROVIDER.md` 的分阶段超时。对齐 = 显式启用、单点传输。
> 勘察证据：已读 proxy 配置、逐渠消费、CONNECT、chunked/CE 和 TLS。相关 = 当前 proxy.uri 与 provider.proxy。

## 1. 配置

proxy 规范形为 `{uri,web}`；旧裸字符串按当前兼容读取。normalizeProxy 统一合法形态。

providers[].proxy:true 且 proxy.uri 存在时，该渠道模型请求使用代理；默认直连。模型请求不使用环境变量作隐式代理。

web 工具按逐次 proxy 参数，不自动继承 config。web 字段只服务当前测试入口，UI 不得暗示它全局控制 web 工具。

## 2. 目标与传输

proxyFetch(url,opts,proxyUri)：

- 无代理：原生 fetch。
- HTTPS 目标：HTTP CONNECT + TLS。
- HTTP 目标：经典 absolute-form 转发。
- loopback：isLoopbackTarget 命中即直连。

坏代理 URI 给可读错误。CONNECT/TLS、响应头、body 按当前分阶段超时。

**请求体分帧**：带体请求（`opts.body` 在场）由 `streamHttpResponse` 补分帧——**长度可算的体**（string ∥ Buffer ∥ TypedArray ∥ DataView ∥ ArrayBuffer，判据 `Buffer.byteLength` 能算）补 `Content-Length`（UTF-8 字节数，不是 `String.length`），其余（异步可迭代）补 `Transfer-Encoding: chunked` 并按块分帧（每块先归一为 Buffer，块头写字节数）；调用方已自带这两个头之一时不覆盖。缺分帧声明的带体请求在 HTTP/1.1 下等于**没有体**：Google 回 411 Length Required、OpenAI 回 400 could-not-parse-JSON-body（2026-12-01 实测，两径共用本函数故经代理的一切带体 POST 同病）。

## 3. 响应体

streamHttpResponse 统一处理流式 body：

- chunked 由 createChunkedDecoder 剥帧，畸形按当前透传规则。
- content-encoding 的已知单 token 用 node:zlib 解压，未知/多 token 透传。
- 背压传到上游，drain 也算消费进度。
- body 终止通过 destroyBody/terminateBody，防止未处理 error。
- 直连 web ReadableStream 使用 IDLE_ABORT 通道。

## 4. TLS

CONNECT 内 TLS 默认 rejectUnauthorized=true。只有 opts.insecureTls===true 才显式放宽；它是编程 opts，不是隐式配置。

## 5. 宿主

core 提供注入与传输，CLI/VSC/Desktop 在各自 provider 装配点调用。server 网关的对应实现由 server 设计档负责。

**逐渠开关的写面（三端同判据）**：`true` 写 `providers[].proxy`、`false` **删键**（不落 `proxy: false`）。

| 端 | 入口 | 实现 |
|---|---|---|
| CLI | `/model` → 渠道行 → `Set provider proxy…`（渠道菜单的 `Settings` 组） | `provider-admin.mjs` 的 `setProviderProxyFlow` |
| VSC | 设置面板渠道行 | `settings.mjs` 的 `handleSetProviderProxy` |
| 桌面 | `provider:setProxy` IPC | `providers.mjs`（沿 VSC 同判据） |

CLI 此前只有 `addProviderFlow` 在**加渠道时**问一次，加完无入口改——2026-12-01 补 `setProviderProxyFlow` 填上这个缺口（入口在 `/model` 的渠道菜单，见 `PROVIDER.md` §7.2）。

**只开旗不开 uri 是静默直连**：`providers[].proxy: true` 生效还要求 `proxy.uri` 在案（§1）。CLI 的回显因此分两支——uri 在案报「via `<uri>`」，不在案报警示并指向 `/config → proxy`。别让用户以为开了旗就生效了。

## 6. 验证

验证逐渠开关、env 不隐式代理模型、loopback、坏 URI、CONNECT/转发、请求体分帧（多字节字符按字节数、调用方自带分帧不覆盖、无体请求不加体头）、chunked 边界、解压失败、背压、断流和 TLS 默认拒绝。
