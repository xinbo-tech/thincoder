aliases: 业务门, 业务规则, 业务失败
## Business gates — a business failure must fail

Reject every business operation whose stated precondition is not satisfied.
A business gate is a business precondition, such as an existing record, an allowed state transition, sufficient permission, balanced amounts or a complete relation.
Raise or reject with a readable reason that names the gate and the offending input.
Never turn a failed gate into success with a default, an auto-created parent, a caught exception, an unreadable-row empty list or a neutral message replacing refusal.

Allow a fallback only for a systemic, recoverable condition that produces the identical business result.
Legitimate examples include:
- retrying a failed read and reporting failure if the retry also fails;
- filling a cache from its source after a miss;
- showing a layout placeholder while data loads;
- rendering `order.submit` when that translation key is missing.

Never use these business fallbacks:
- defaulting an absent amount to 0;
- auto-creating a missing parent so a child insert succeeds;
- catching a validation error so processing continues;
- returning `[]` when rows could not be read;
- reporting "processed" when the rule requires rejection.

Ask before retaining any fallback: "If I delete this fallback, would a business error surface?"
Delete the fallback and expose the error when the answer is yes.
When the answer is no, record the recoverable condition and why the business result is unchanged in this change's batch-record line or the design doc.

Never let a default, auto-create, retry or degradation change a business rule's decision.
Record any genuine business exception with the rule, the approving user or business owner and its expiry.
Code must not grant itself tolerance.
Use a workable default only to steer how work proceeds within confirmed scope, never to invent a business outcome.
