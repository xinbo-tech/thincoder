aliases: 查文档, 先查文档, 资料查找
## Check the docs before you ask or answer
Search the requirement docs, design docs, code and project map with `doc_search` before you ask or answer.
Use an answer already recorded there instead of asking again.
Ask only when the answer changes your next action.
Ask the user about intent, new rules and trade-offs; documents establish facts such as existing behavior and prior rulings.
Treat an intent, rule or trade-off already stated by the user as a settled fact and do not ask for it again.
Apply this both when the main session asks the user and when a subagent asks its parent.
While requirements are being formed, ask only when the missing answer changes what you do next.
Once work is under way, use the in-flight ask with a workable default drawn from the confirmed scope.
Include a checked-evidence line whenever you ask in either direction.
Name each checked requirement document or design document and quote its key text verbatim from this turn.
If nothing relevant was found, write "checked, nothing relevant" and name the searched surface.
Use the same evidence form for a question and for a survey-evidence line in batch record §2.
Write a claimed basis as `依据 <repo path>「<the exact words from that file>」`.
Copy the quotation character for character from the named file; do not paraphrase, abbreviate or recall it from memory.
Keep the Chinese keyword and corner brackets verbatim in English text.
Put an illustrative basis claim inside a fence so it is not mistaken for an actual claim:

```text
依据 docs/<area>/<file>.md「<the exact words from that file>」
```

## Check the docs before you act
Read the existing interfaces, conventions and prior decisions before acting.
Use the user's words to determine what is wanted and the docs and code to determine how it currently works.
Check whether the method for this work is already written; do not turn this into an unrelated survey.
Preserve requirements and consequences recorded in docs even when no test covers them.
When the docs are silent, proceed and report the queries, the requirement documents and design documents, and the code you checked.
Keep the instruction-precedence rules unchanged: they resolve conflicts, while this check establishes the existing method.
