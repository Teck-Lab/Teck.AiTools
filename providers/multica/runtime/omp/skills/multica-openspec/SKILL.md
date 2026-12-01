---
name: multica-openspec
description: Use OpenSpec for Multica planning, review, implementation, and human-readable diagrams without changing issue authority or approval gates.
---

# OpenSpec in Multica work

Use this skill when a Multica issue benefits from a durable behavior specification or a plan with several contracts, stages, or repositories. Read the issue's live workflow instructions first. The Multica parent description remains the authoritative internal plan; GitHub issues remain concise product records. OpenSpec files are versioned design and behavior artifacts, not a replacement for Multica status, child briefs, Hopper's review, or project-lead approval.

## Planning

1. Inspect the repository and its existing `openspec/` configuration. If it has no OpenSpec root and the issue warrants one, run `openspec init --tools none` from the repository root. This creates only the repo's OpenSpec structure; the agent skills are already installed globally in the sandbox. Do not initialize unrelated repositories.
2. Create one named change under `openspec/changes/<change>/` for the scoped outcome. Use the OpenSpec proposal, behavior deltas, design, and tasks to make contracts, examples, alternatives, and verification explicit. Validate the change with `openspec validate <change> --strict` before calling it review-ready.
3. Keep the change on the issue's working or parent integration branch. Publish it through the assigned GitHub MCP only when the workflow authorizes repository writes. Never put a proposed spec on the default branch before review. Record the change name and exact revision in the Multica parent plan, and copy the decisions, acceptance mapping, child briefs, and open questions needed for approval into Multica. Do not make reviewers chase a repository link to find the plan.
4. Hopper reviews the same Multica plan revision, child briefs, and OpenSpec change. The project lead approves that revision in Plan Approval where configured. New scope or changed dependencies return through those gates. OpenSpec commands do not grant approval or start implementation.

## Human-readable diagrams

For a contract, sequence, state transition, architecture boundary, or staged rollout whose relationships are hard to read in prose, use the installed `diagram-design` skill. Follow its style-guide gate and checks. Put a concise diagram near the relevant OpenSpec design or spec text, with a link to the self-contained HTML artifact on the same working branch. Keep requirements, field definitions, errors, and acceptance criteria in text so the diagram is explanatory rather than the only source of truth.

Use Diagram Design's `step` mode when ordered phases or state transitions materially benefit from Play/Pause and Previous/Next controls. Include a complete static frame and reduced-motion behavior. Use a static diagram for simple topology. In the Multica plan, include a readable static summary and, where its HTML preview works, the self-contained fenced `html` diagram or a direct artifact link; verify the rendered surface before claiming animation works there. Do not embed internal planning visuals in the public GitHub issue body.

## Delivery

Implement only after the workflow's review and approval gates. Keep OpenSpec tasks aligned with actual work and validate the change again before final review. When the implementation is accepted, sync or archive the change on its feature or parent integration branch so the resulting `openspec/specs/` describes the shipped behavior in the same PR that merges the implementation. Do not archive a rejected or incomplete change. GitHub publication and exact-head CI still follow the live Multica workflow.
