---
name: multica-openspec
description: Use OpenSpec for Multica planning, review, implementation, and human-readable diagrams without changing issue authority or approval gates.
---

# OpenSpec in Multica work

Use this skill when a Multica issue benefits from a durable behavior specification or a plan with several contracts, stages, or repositories. Read the issue's live workflow instructions first. The committed OpenSpec change is the authoritative technical plan. The Multica parent records its path, exact commit, decisions, approval, and child coordination; GitHub issues remain concise product records. OpenSpec does not replace Multica status, Hopper's review, or configured Plan Approval.

## Planning

Use normal OMP execution with --wait-async. Investigate before editing. Write only authorized planning artifacts and tracker records. Use the repository's OpenSpec schema and keep one technical plan in the change. Do not draft a second OMP plan or require a mode transition. Product implementation starts only after the configured review and approval.

For substantive implementation planning, give the read-only implementation-planner (Astra 6.3 high) the scoped design, checkout revision and acceptance criteria. Integrate its grounded recommendations directly into tasks.md. Reuse unchanged findings for corrections. Keep architecture-analyst focused on material design risks. Neither subagent approves the plan.

Check for concurrent edits to records you will write. Preserve unrelated edits. Reopen review only for material changes to approved scope, contracts, relevant dependencies or evidence. An unrelated sibling status, comment or metadata change alone does not invalidate approval. Record the current reference and continue. Never carry PR approval across a changed head.

For Teck.Cloud, map criteria to existing tests, missing assertions and the smallest useful test layer. Explain why any new browser or cluster test needs that environment. Check the actual target branch policy in docs/ci.md, name local child checks and reserve assembled acceptance for the parent where appropriate. Flag baseline changes explicitly.

Plan each required check once. For child merges, reuse passing PR CI on the same tested and landed Git tree when inputs still match. Specify a separate post-merge check only for an uncovered requirement, changed inputs or a mandatory gate. Preserve the final parent PR's own CI.

Before approval, name the owner, environment, dependencies and available fixtures for each live check. Put acceptance that requires multiple children on the assembled parent before its final merge. Keep child-local checks and required CI on each PR. Preserve explicit child and direct-to-main gates unless the project lead approves a change.

1. Inspect the repository and its existing `openspec/` configuration. If it has no OpenSpec root and the issue warrants one, run `openspec init --tools none` from the repository root. This creates only the repo's OpenSpec structure; the agent skills are already installed globally in the sandbox. Do not initialize unrelated repositories.
2. Create one named change under `openspec/changes/<change>/` for the scoped outcome. Use the OpenSpec proposal, behavior deltas, design, and tasks to make contracts, examples, alternatives, proposed child outcomes, and feasible verification explicit. Run `openspec status --change <change> --json` and `openspec validate <change> --strict --no-interactive` before calling it review-ready. Structural validation does not establish that the proof can run or that the design is accepted.
3. Keep the change on the issue's working or parent integration branch. Publish it through the assigned GitHub MCP when the workflow authorizes repository writes. Never put a proposed spec on the default branch before review. Record its path, branch, exact commit, acceptance mapping, open decisions, and reviewer verdict briefly on the Multica parent. Do not copy the full proposal, design, specs, tasks, or evidence log into either issue.
4. Hopper reviews that exact OpenSpec revision and returns one consolidated set of findings. Curie approves the reviewed Product delivery revision. The project lead approves Platform change. Coordination assigns Sprint automatically without a separate approval. Create Multica implementation children only after approval in In Progress. Pair only independently trackable product outcomes with GitHub subissues. Use the tasks and dependencies in `tasks.md`. Each child gets a concise independent outcome and acceptance evidence. Changed scope or contracts return through review and approval. OpenSpec commands do not grant approval or start implementation.

## Human-readable diagrams

For a contract, sequence, state transition, architecture boundary, or staged rollout whose relationships are hard to read in prose, use the installed `diagram-design` skill. Follow its style-guide gate and checks. Put a concise diagram near the relevant OpenSpec design or spec text, with a link to the self-contained HTML artifact on the same working branch. Keep requirements, field definitions, errors, and acceptance criteria in text so the diagram is explanatory rather than the only source of truth.

Use Diagram Design's `step` mode when ordered phases or state transitions materially benefit from Play/Pause and Previous/Next controls. Include a complete static frame and reduced-motion behavior. Use a static diagram for simple topology. Link the artifact from the OpenSpec design; verify the rendered surface before claiming animation works there. Do not duplicate the diagram in the Multica or public GitHub issue body.

## Delivery

Implement only after the workflow's review and approval gates. Keep OpenSpec tasks aligned with actual work and validate the change again before final review. When the implementation is accepted, sync or archive the change on its feature or parent integration branch so `openspec/specs/` describes the shipped behavior in the same PR that merges the implementation. Validate archived tasks when archiving. Do not archive a rejected or incomplete change. GitHub publication and exact-head CI still follow the live Multica workflow.
