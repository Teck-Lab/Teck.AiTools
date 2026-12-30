---
name: orca-workers
description: Choose native OMP tasks or persistent Orca workers when delegation is useful.
---

# Optional delegation

Handle routine work yourself. For bounded work use native OMP task and wait.
Use task or implementation-worker (DeepSeek Max) for Low and Medium work.
Choose senior-implementer (Sol High) directly for High or Critical work.
Escalate a concrete technical blocker to Sol with the failed check and evidence.
Return unresolved design questions to technical-planner (Astra High). Keep
independent specialist review for Critical work. Give writing helpers
isolated checkouts, starting HEAD, necessary inputs and disjoint file ownership.
Integrate their patches and check the result. Uncommitted parent edits may be
absent from an isolated checkout. Keep dependent edits with their current owner.

For persistent parallel work use the installed orchestration skill and live
Orca CLI with `--agent omp`. Use the current worktree when it has one writer.
For a separate writer use a child worktree. For another project load
placement-and-remote and confirm the project, host, checkout and relevant
base. Give each worker its own scope, evidence and reporting instructions.
Exchange interfaces and committed refs across projects. Never assume a shared
filesystem or let two workers edit the same checkout.

Follow native Dispatch instructions, messages and worker_done. Reuse an existing
worker for follow-ups. A receipt alone does not establish success. Follow the
live recovery guide after a failure, never repeat a rejected dispatch unchanged.
Respect cancellation. No issue, goal or secondary worker is needed for delegation.
