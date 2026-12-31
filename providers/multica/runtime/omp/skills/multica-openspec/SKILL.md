---
name: multica-openspec
description: Use OpenSpec for Multica planning, review, implementation, and human-readable diagrams without changing issue authority or approval gates.
---

# OpenSpec in Multica work

Follow the shared [OpenSpec lifecycle](references/lifecycle.md). Keep UI
iteration inside the approved feature. Reopen only the affected material
decision. An implementation defect returns to the author in In Progress.

Use this skill when a Multica issue benefits from a durable behavior specification or a plan with several contracts, stages, or repositories. Read the issue's live workflow instructions first. The committed OpenSpec change is the authoritative technical plan. The Multica parent records its path, exact commit, decisions, approval, and child coordination; GitHub issues remain concise product records. OpenSpec does not replace Multica status, independent review, or Platform's human Plan Approval.

## Planning

Use normal OMP execution with --wait-async. Investigate before editing. Write only authorized planning artifacts and tracker records. Use the repository's OpenSpec schema and keep one technical plan in the change. Do not draft a second OMP plan or require a mode transition. Use the active workflow's independent reviewer for Plan Review.

For substantive implementation planning, give the read-only implementation-planner (Sol 6.2 high) the scoped design, checkout revision and acceptance criteria. Integrate its grounded recommendations directly into tasks.md. Reuse unchanged findings for corrections. Keep architecture-analyst focused on material design risks. Neither subagent approves the plan.

For each implementation slice, record the affected files or components, dependencies, technical risk and acceptance checks. Explain any need for senior implementation. Keep helper names, models and thinking levels out of OpenSpec. The implementation owner chooses any helper in the Multica execution brief.

Check for concurrent edits to records you will write. Preserve unrelated edits. Reopen plan review only for material changes to approved scope, contracts, task dependencies or required evidence. Routine package and lockfile updates alone preserve plan approval. An unrelated sibling status, comment or metadata change alone does not invalidate approval. Record the current reference and continue. Never carry PR approval across a changed head.

Map criteria to existing tests, missing assertions and the smallest useful test layer. Explain why any new browser or cluster test needs that environment. Check the actual target branch policy in docs/ci.md, name local child checks and reserve assembled acceptance for the parent where appropriate. Flag baseline changes explicitly.

Plan each required check once. Check the reviewed head, target, acceptance and required CI before merge. Keep assembled acceptance and final parent CI on the parent PR.

For authorized final PRs from `integration/*` or `delivery/*` into `main`, treat the planning base as context. A newer main tip alone does not require syncing, replanning or reapproval. GitHub tests the combined result in `merge_group`. Keep review bound to the PR head and target branch. Renew review and checks if either changes. Resolve real conflicts and preserve explicit pins and holds.

An equivalent Product replacement on delivery/<issue>-<slug> for a proven ancestry conflict stays in In Progress under the repository's final PR recovery policy. Retain the approved plan and archive. Revisit only material scope or constraint changes. Require fresh review and CI on the replacement.

Before approval, name the owner, environment, dependencies and available fixtures for each live check. Put acceptance that requires multiple children on the assembled parent before its final merge. Keep child-local checks and required CI on each PR. Preserve explicit child and direct-to-main gates unless the project lead approves a change.

1. Inspect the repository and its existing `openspec/` configuration. If it has no OpenSpec root and the issue warrants one, run `openspec init --tools none` from the repository root. This creates only the repo's OpenSpec structure; the agent skills are already installed globally in the sandbox. Do not initialize unrelated repositories.
2. Create one named change under `openspec/changes/<change>/` for the scoped outcome. Use the OpenSpec proposal, behavior deltas, design, and tasks to make contracts, examples, alternatives, proposed child outcomes, and feasible verification explicit. Run `openspec status --change <change> --json` and `openspec validate <change> --strict --no-interactive` before calling it review-ready. Structural validation does not establish that the proof can run or that the design is accepted.
3. Keep the change on the issue's working or parent integration branch. Publish it through the assigned GitHub MCP when the workflow authorizes repository writes. Never put a proposed spec on the default branch before review. Record its path, branch, exact commit, acceptance mapping, open decisions, and reviewer verdict briefly on the Multica parent. Do not copy the full proposal, design, specs, tasks, or evidence log into either issue.
4. The assigned independent reviewer checks that exact OpenSpec revision and returns one consolidated set of findings. Product parents and standalone work move directly to In Progress after independent Plan Review passes on the exact revision. No separate human approval is required. Children inherit the reviewed scope. Platform change requires human Plan Approval from the project lead. Coordination assigns Sprint automatically without a separate approval. Create Multica implementation children in In Progress only after the applicable review gates pass. Pair only independently trackable product outcomes with GitHub subissues. Use the tasks and dependencies in `tasks.md`. Each child gets a concise independent outcome and acceptance evidence. Changed scope or contracts return through review and approval. OpenSpec commands do not grant approval or start implementation.

## Human-readable diagrams

For a contract, sequence, state transition, architecture boundary, or staged rollout whose relationships are hard to read in prose, use the installed `diagram-design` skill. Follow its style-guide gate and checks. Put a concise diagram near the relevant OpenSpec design or spec text, with a link to the self-contained HTML artifact on the same working branch. Keep requirements, field definitions, errors, and acceptance criteria in text so the diagram is explanatory rather than the only source of truth.

Use Diagram Design's `step` mode when ordered phases or state transitions materially benefit from Play/Pause and Previous/Next controls. Include a complete static frame and reduced-motion behavior. Use a static diagram for simple topology. Link the artifact from the OpenSpec design; verify the rendered surface before claiming animation works there. Do not duplicate the diagram in the Multica or public GitHub issue body.

## Delivery

After approval, the assigned author may update direct or transitive packages and lockfiles for the work, including routine upgrades without a failing check. Make the smallest necessary code, test, tooling and security fixes without replanning. Judge impact, not version number. Keep the approved outcome, acceptance criteria, architecture, public contracts, security guarantees and required evidence intact. Respect explicit pins, exclusions and holds. Reopen only the affected decision for material changes.

Treat local Lefthook failures like CI failures. For Gitleaks, inspect redacted results, replace proven synthetic fixtures with generated test data and rerun the hook. Keep suspected real secrets out of commits and logs, pause affected publication and escalate privately. Never bypass checks. Run affected tests and scans and obtain fresh review and required CI on each changed PR head.

Record meaningful implementation deviations in the existing tasks.md and validate the change. Keep the approved plan revision for routine fixes. Use the authorized writer for a compatible dependency-only repair. Route shared blockers outside that scope to Coordination.

Implement only after the workflow's review and approval gates. The final integration owner verifies the assembled change, syncs accepted behavior and archives the completed change in the same PR before final review. Validate archived tasks. Do not archive a rejected or incomplete change. GitHub publication and exact-head CI still follow the live Multica workflow.
