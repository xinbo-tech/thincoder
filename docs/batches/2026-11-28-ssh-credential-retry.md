# 2026-11-28 · ssh-credential-retry

> 编制：主 agent · 2026-11-28 · 来源 = 用户反馈「ssh客户端有个问题：提示输入Credential出错后不会再次让用户输入。」

## 1. 根因

1. `thincoder-core/agent-tools/ssh-session.mjs` 的 `resolveSessionSecret` 在凭据窗提交后只执行一次 `attempt(input.password, asUser)`，一旦服务端拒绝认证即刻返回 `{ state: "fail", phase: "window", r }`，直接中断 `connect` / `put` / `get`，不会重新弹出凭据窗。
2. `thincoder-core/agent-tools/ssh-transport.mjs` 与 `ssh-transfer.mjs` 均监听子进程 `"exit"` 而非 `"close"`，在 Windows / OpenSSH 下易出现 `"exit"` 先于 `stderr` 管道排空触发的竞态，导致 `classifyFailure` 未读到 `Permission denied` 而漏判 `auth`；同时 `classifyFailure` 未覆盖 `Access denied` / `Invalid password` / `Login incorrect` 等设备拒绝词。

## 2. 改动清单

- **`thincoder-core/agent-tools/ssh-session.mjs`**：
  - 导出 `SSH_CREDENTIAL_MAX_ATTEMPTS = 3`，在 `resolveSessionSecret` 中对 `r.auth === true` 且未中止的认证拒绝做有界重试（最多 3 次，对齐 OpenSSH 交互上限；非认证错误或取消立即中止）；重试时沿用上次用户名预填并切换提示键为 `ssh.credentialRetryPrompt`。
  - 重试开新子进程前在 `spawn` 中先 `entry.mask.flush()` 再清空 `entry.buf`，防前次遮蔽尾缓冲残留；重试期取消时返回诚实的 `cancelled after N rejected credential attempt(s)`。
- **`thincoder-core/agent-tools/ssh-vault.mjs`**：`askCredential` 新增向后兼容参数 `promptKey = "ssh.credentialPrompt"`。
- **`thincoder-core/agent-tools/ssh-transport.mjs` & `ssh-transfer.mjs`**：子进程结算监听改为 `"close"` 确保 `stdout`/`stderr` 排空后再分类；`classifyFailure` 补齐 `Access denied|Invalid password|Login incorrect`；`transferSsh` 重试期取消句同步对齐。
- **四端词面与聚焦同步**：
  - `thincoder-core/i18n.mjs`、`thincoder-vscode/locales/{en,zh}.json`、`thincoder-server/public/i18n-{en,zh}-core.mjs` 同步新增 `ssh.credentialRetryPrompt`（Desktop 经核字典自动投影）。
  - `thincoder-desktop/renderer/secret-prompt.mjs` 与 `thincoder-vscode/webview/secret-input.js`：换卡/重开凭据窗时自动聚焦首个未填非勾选输入框（用户名已预填时直接聚焦密码框）。
- **设计档同轮更新**：`docs/core/design/TOOLS.md` §6。

## 3. 验证读数

- `node --test test/unit/ssh-credential-retry.test.mjs test/integration/ssh-device-readability.test.mjs test/integration/ssh-file-transfer.test.mjs test/integration/subagent-ssh-face.test.mjs`：**16/16 PASS**。
- `node scripts/prompt-refs-check.mjs`：保持既有基线 **17**（零新增）。
