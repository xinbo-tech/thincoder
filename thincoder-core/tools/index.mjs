// tools/index.mjs — backend-compatible re-export
export { toOpenAISchema } from "./shared.mjs";

import { readTool, writeTool, editTool, insertAfterTool, hashlineEditTool, readImageTool } from "./file.mjs";
import { applyPatchTool, deleteTool } from "./patch.mjs";
import { bashTool } from "./bash.mjs";
import { globTool, grepTool, lsTool } from "./search.mjs";
import { websearchTool, fetchTool } from "./web.mjs";
import { gitTool } from "./git.mjs";
import { questionTool } from "./question.mjs";
import { lintTool } from "./linter.mjs";
import { lspTool } from "./lsp.mjs";
import { executeTool } from "./execute.mjs";
import { fileOpsTool, processTool, getCurrentTimeTool, waitForTool } from "./ops.mjs";
import { treeTool } from "./tree.mjs";
import { browserTool } from "./browser.mjs";
import { sshTool } from "./ssh.mjs";

// Instance-independent built-in table. `read_image` is deliberately NOT here:
// its registration is capability-gated per model — see `assembleBuiltinTools`.
export const builtinTools = [
  readTool, writeTool, editTool, insertAfterTool, hashlineEditTool, applyPatchTool,
  bashTool, globTool, grepTool,
  websearchTool, lsTool, fetchTool, deleteTool,
  gitTool, questionTool,
  lintTool, lspTool, executeTool,
  fileOpsTool, processTool, getCurrentTimeTool, waitForTool,
  treeTool,
  browserTool,
  sshTool,
];

export {
  readTool, writeTool, editTool, insertAfterTool, hashlineEditTool, applyPatchTool,
  readImageTool, bashTool, globTool, grepTool,
  websearchTool, lsTool, fetchTool, deleteTool,
  gitTool, questionTool,
  lintTool, lspTool, executeTool,
  fileOpsTool, processTool, getCurrentTimeTool, waitForTool,
  treeTool,
  browserTool,
  sshTool,
};

// ── Full built-in registry (CORE-UNIFICATION TOOLS #70) ─────────────────────
// The registry owns the COMPLETE built-in tool face for both shells. The VS Code
// index registers the full table in one place; the CLI splits it between this
// index and its consumer assembly (`cli/make-agent.mjs`). That consumer assembly
// face moves here (`assembleBuiltinTools`) so both shells consume one registry:
// `builtinTools` = the instance-independent static table, plus the instance-bound
// faces (memory / code+doc search / repo outline / settings / peer instances)
// whose factories need the shell's memory handle at run time.
//
// Host-only tools (VS Code `ide` / `focus` — TOOLS #179 ④, IDE capabilities)
// are NOT part of the core registry: the VS Code shell adds them itself.
// D-CC26（context-tool 批 2026-09-21）：宿主 IDE 快照工具自 `context` **改名 `ide`**（`tools/ide.mjs`）
// ——让出 `context` 名给核新工具（`agent-tools/context.mjs`；同名撞车 ⇒ provider 逐字 400）。
//
// `read_image` registration follows VS Code (#70): it is registered only when the
// model accepts image input (`specForModel(model).multimodal`) — the conservative
// default spec carries no `multimodal`, so an unknown or absent model does NOT get
// it. The runtime gate in `tools/file.mjs` stays as a second line of defence.
export async function assembleBuiltinTools({ memory, cwd, projectDir = null, author = "unknown", team = null, model = null } = {}) {
  const { specForModel } = await import("../model-specs.mjs");
  const { memoryTools, codeSearchTool, docSearchTool } = await import("../memory.mjs");
  const { settingsTool } = await import("../agent-tools/settings.mjs");
  const { peerInstancesTool } = await import("../peer-instances.mjs");
  // 投递面工具两件（MULTI-INSTANCE-COLLAB §5.2 / §5.8）：装配点 = `peer_instances` 同点——核基集一处，
  // 两壳（CLI / VSC）同得；`instance_list` 随名册档、`instance_send` 随 inbox 档。
  const { instanceListTool } = await import("../instance-registry.mjs");
  const { instanceSendTool } = await import("../instance-inbox.mjs");
  const imageOk = Boolean(specForModel(model)?.multimodal);
  return [
    ...builtinTools,
    ...(imageOk ? [readImageTool] : []),
    ...memoryTools(memory, { cwd, projectDir, author, team }),
    codeSearchTool(memory),
    docSearchTool(memory),
    settingsTool(),
    peerInstancesTool,
    instanceListTool,
    instanceSendTool,
    // 台账与项目知识图谱工具面（`ledger` / `repo_graph`）随家族段 `agent/family-tools.mjs` 统一装配
  ];
}
