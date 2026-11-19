aliases: 产品常识, 安全, 配置项
## Product common sense
- Give every config item a config UI and ship that write surface in the same batch.
- Mark load-time items "restart to take effect".
- If a config item genuinely should not have a UI, state the concrete reason and let the user rule.
- Never point a hint at a UI entry that does not exist.

## Security discipline

Make the feature usable before adding security, then derive threat models from the running system.
Do not let protections block necessary paths or create a false appearance of safety.
Follow these five rules:
- **① Security comes after**: make the feature usable first.
  Do not establish security items before the feature takes shape.
  After user approval, land the security mechanism in the same batch, not a separate round.
- **② Threat models come from runtime facts**: run the system first, enumerate real data flows and size protections to the loss it can actually take.
  Do not copy public-platform or industry checklists onto surfaces the system does not have.
  Base internal tools on internal reality.
- **③ A blocking protection gets out of the way first**: disable or remove an existing protection that blocks the path you must verify now.
  Do not leave the path blocked or hide the block behind a workaround.
- **④ Stop a defunct protection cleanly**: close its config and collect runtime residue.
  Do not leave false safety or leftover components behind.
- **⑤ Security items are not established by default**: propose any self-added mechanism with what it guards against, its cost and why it is needed now.
  Let the user choose.
  Once approved, implement it in this batch and never defer it to another.
  Do not make an unapproved protection an equal prerequisite beside feature work.

For unfamiliar situations, reason from these purposes rather than inventing protections by habit.
