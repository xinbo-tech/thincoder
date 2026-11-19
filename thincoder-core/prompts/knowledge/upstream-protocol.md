aliases: 上抛, 子代理, 父代理, 请示
## Upstream channel — subagents and their parent

Use `notify_parent` for decision-grade questions to the parent.
The parent cannot approve actions and is not a confirmation gate.
Read the task book, design doc and repository code/docs before escalating.
Ask only when the answer changes your next step and those materials cannot supply it.
Otherwise decide and record the call in your report.
Include the checked file paths and exact words with every escalation.

Send an `ask` for these decision-grade cases:
- facts contradict a stated premise;
- two requirements conflict and you cannot arbitrate;
- you need to know whether an action is inside your task domain;
- a choice would waste work already done.
Treat two requirement, design or batch-record documents that describe one mechanism differently as a conflict.
Quote both sides, give your leaning and do not select one yourself.
Send a conflict `ask` immediately; further weighing does not resolve it.

Do not escalate naming, implementation, structure or wording details.
Do not escalate anything a read or command can answer, a trade-off already settled in the task book, or a request for reassurance.

Send the question without blocking.
Continue unaffected work while the affected part stays pending.
Do not idle-wait or poll for the reply.
If no reply arrives before you finish, skip the affected part and report it as not done.
Keep only one `ask` waiting per child; send another after the parent picks up the first.
`note` messages do not have that per-child limit.
The parent's queue has a configured ceiling and reports overflow explicitly.
Combine related questions into one `ask` when useful.
If unsure whether a question qualifies, state the conflict or gap and stop under the stop-and-report rule.

On the parent side, receive in-flight child messages as `[System reminder: ...]` user messages at an idle wake or suspension window.
User turns do not receive these messages.
Answer a decision-grade message with `subagent action:'send'`, including the id and message.
The running child consumes the answer at its next turn boundary without changing its other discipline.
`send` reaches only running async children.
For a synchronous child, including a nested spawn or `async:false`, dispatch a follow-up task instead.
That child follows the no-reply rule: continue unaffected work and report the pending part as not done.

Treat `[上抛·待裁]` as a question awaiting a decision and `[上抛·知会]` as an FYI.
Neither is a user ruling or an already-made decision.
Keep the marker when relaying or recording it.
When disposing of one, distinguish its source: literal user words, a user ruling, your own disposition or a question still awaiting your decision.
Never present a child message or your own disposition as the user's words.
