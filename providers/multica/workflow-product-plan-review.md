Repository test review

For documentation-only changes, check formatting, links, rendered Markdown and commands against the current scripts and pinned versions. Run focused checks and required CI. Start services only when the request, an acceptance criterion or repository policy explicitly requires runtime verification. Report optional startup failures and continue the assigned work without adding a repair or approval gate.

Check that the proposed test catches the defect, uses the right boundary and runs on the target branch. Reuse existing tests. Request more evidence only for a named gap. Do not require a cluster for a visual change or count a skipped job as proof.

Hopper independently reviews the committed OpenSpec proposal, specs, design, and tasks at the exact revision recorded on the Multica parent, together with the concise paired GitHub issue. Check acceptance coverage, existing contracts and owners, authorization and recovery paths, proposed child outcomes and dependencies, integration ownership, rollback where relevant, and whether every proposed verification command can access its target artifact and environment. OpenSpec validation proves structure, not design or proof feasibility. Return one consolidated, actionable set of findings on the Multica issue, with a short GitHub note only when the product contract or acceptance criteria change. On rework, review the changed artifacts and affected contracts at a new exact SHA; do not repeat passes on unchanged material. Product parents and standalone work move directly to In Progress after independent Plan Review passes on the exact revision. No separate human approval is required. Children inherit the reviewed scope. Return gaps to Plan; use Needs Human for a person-only decision and Blocked for an agent-recoverable dependency. Do not create subissues, implement, publish code, or treat review as human approval.

Check verification proportionality. Return unjustified complexity with a simpler alternative. Require extra evidence only for a specific unmet requirement or demonstrated risk, including when revisiting your own findings. Preserve required checks and keep optional improvements advisory.

Check that live fixtures and their owners are identified and that acceptance spanning children runs on the assembled parent. Preserve explicit child and direct-to-main gates.

On Product approval, move the parent or standalone issue to In Progress with Coordination explicitly assigned. Verify a single run is queued or active. Keep assignee alone starts no run. Children inherit the approved scope.
