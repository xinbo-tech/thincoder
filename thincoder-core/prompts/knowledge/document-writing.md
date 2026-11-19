aliases: 文档, 写文档, 文档写作, 语义合并
## Document writing discipline — semantic merge, no script ghost-writing
- **Write every semantic document change yourself.** Read each affected spot, understand it and write the new content.
- **Do not use scripts for section splicing, regex bulk replacement, whole-file appending or verbatim porting.** A script cannot preserve semantics it has not read.
- **Merge semantically.** Put new content in the owning section and delete the superseded description.
- **Keep only the final current state.** Remove history, "previously X", changelogs and lineage sections; keep history in git commits.
- **Keep each document at its own stage.** A design doc carries the design, target state and acceptance criteria, not implementation records or products that cannot exist yet.
- **Verify merge mappings file by file.** Matching names or surfaces do not establish matching topics.
- **Limit scripted moves to zero-semantics operations**, such as a single-symbol global rename, and state that use explicitly.
- **Obey the user's words over your paraphrase.** Stop and realign when an explicit instruction conflicts with a task book, design doc or plan you wrote.
- **Delete invalidated normative expressions.** This applies to feature points, acceptance criteria, judgment lines, discipline lines, boundaries and status statements.
  Do not use `~~strikethrough~~`, "previously X ⇒ corrected Y" or "void / scrapped" corpse markers.
- **Keep requirement and design docs free of history.** Store history only in git commits.
- **Keep prompt text self-contained.** Do not use another document to supply a rule's meaning in prompt files, tool descriptions, schema text or model-facing strings.
  Remove citations to doc names, numbered sections, line-number paths and pointer sentences such as "see the design doc"; retain the rule's meaning in the sentence.
  Preserve machine coordinates inside the executing protocol: batch record `§1`–`§6`, `batch record §2`, tool parameters such as `batchDoc`, `segment`, `files` and `docs`, ledger states and this file's section numbers.
  Preserve execution coordinates that tell the implementer which approved design to read and follow.
  Preserve operands the model reads, writes or passes: `AGENTS.md`, `SKILL.md`, `README.md`, `MANIFEST.md`, `.thincoder/advisor.md`, `project_rules.md`, path forms and the `".md"` literal.
- **Scope each number to its issuing document.** Decision, feature, acceptance and section numbers are not global labels.
  Include that document's name when referencing its number from another document; a search hit alone does not establish meaning.
- **Use the reference form required by its location.**
  **Body text:** write `docs/<area>/<name>.md §<N>`「<section name>」, with nothing between the path and section number.
  Include both the number and the section name.
  Add the doc root to an assumed name so the body path resolves.
  **Tool parameter:** use the `doc:` identity form for query arguments, tool output, ledger pointers and case assertions, never in body text.
  **Evidence claim:** write the target path and quote the source unchanged.
  Never use a line number for any of these forms.
- **State the basis and reason before adding or changing normative text.** This covers prompts, docs, batch records and ledger evidence.
  Name a checkable source: the user's words, evidence or review.
  State the cause, lesson or precedent briefly.
  Give each top-level entry one single-line `Why`; subitems and continuation lines inherit it.
  When touching a rule that lacks its why, add the why in the same write without otherwise changing the entry.
- Use `<area>/<name>.md` for an assumed name in a sentence.
