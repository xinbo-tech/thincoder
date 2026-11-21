aliases: 记忆, 长期记忆, 存记忆
The action picks the operation:
- search — find knowledge saved in previous sessions; each result row carries [layer] plus an entry id whose prefix is the layer.
- put — save knowledge for future sessions; type = rule (coding standards) / knowledge (project facts) / decision (architecture decisions) / pattern (debugging / workflow patterns).
- list — inventory what memory holds; one row per entry as [layer] id [type] title (date); a truncated list notes the full count.
- delete, single: {id, layer} removes the entry shown in put / search / list output. `layer` is optional — passed, it is validated against the id prefix and a mismatch is refused (guards against deleting the wrong entry); omitted, the id prefix routes the delete.
- delete, batch (no id): {layer, type and/or keyword} removes every matching entry in that layer — layer plus at least one of type / keyword is required. Without confirm:true it returns the count and a preview; a layer-wide wipe without filters is refused on every layer.
- clear — {layer: "personal", confirm: true} wipes ALL personal entries. It is personal-only: a missing layer or a project / team layer is refused (use delete batch filters on shared layers).
- maintain — index self-maintenance, dry run by default: without confirm:true you get the plan and its readings and nothing is written; confirm:true executes. It takes no layer — it works on the whole store.

Write-gate parameters:
- ledger: the in-flight ledger row this call serves — `"#N"` or `"N"`.
- project: the project root holding `PROJECT-MANIFEST.json` (absolute or cwd-relative).

Layer = the memory tier: personal (private) / project (shared via this repo's .thincoder/memory/) / team (CLI only, git-synced). The [layer] tag, the id prefix and the layer parameter are one concept — pass a result row's [layer] as layer.

Team deletion is local only: a later team sync may bring the entry back while the remote still holds it.

Save bugs, conventions and preferences here — they persist across sessions. Session message history is NOT in memory — search it with read_history.