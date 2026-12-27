# One OpenSpec change per outcome

Follow the repository and the current assignment. Use the `openspec` router
for an existing change before proposing another one. Keep the change as the
technical plan. Issue records link to it. Do not initialize a project, start
another approval cycle or create a change for each UI edit.

## Plan and implement

Use `openspec-explore` for uncertainty and `openspec-propose` for a new
substantive outcome. For incremental planning use `openspec-new-change` and
`openspec-continue-change`. Use `openspec-ff-change` to prepare remaining
artifacts together when the decisions are settled. These are alternatives.
Name the behavior, explicit visual commitments, acceptance checks and freedoms.
Keep implementation tasks checkable before the PR merges.

Once authorized, use `openspec-apply-change`. Reuse the same checkout and
preview across iterations. Check off work only when demonstrated. If several
authors share a change, each reports completed task IDs and evidence to the
integration owner, who maintains the shared checklist without competing writes.

- Iterate on layout, controls, copy, responsive behavior and internal code
  inside the feature. Run relevant checks. Preserve required UX, accessibility,
  permissions, tenant boundaries, behavior and evidence. A task tick or UI
  refinement does not invalidate plan approval. Track meaningful implementation
  notes in tasks.md without rewriting the approved behavior.
- If an edit removes a required action, changes acceptance, needs a new API,
  crosses a security boundary or materially changes architecture or rollout,
  identify the affected requirement and consequence. Pause only dependent work.
  Follow the existing authorization path. Use `openspec-update-change` on
  the same change for the affected decisions and dependent scenarios, design
  and tasks. Respect confirmation prompts and review that delta. Resume apply.
  A bug in code that should already satisfy the plan stays with the author.

## Finish once

The final integration owner (or sole author) checks the assembled implementation
against the active change with `openspec-verify-change` before final review.
Reuse that report in independent review. Resolve concrete gaps with the author.
Do not treat suggestions as new acceptance requirements.

Only when complete, run `openspec-archive-change` on the delivery branch.
Use its `openspec-sync-specs` step for outstanding accepted behavior, or run
`openspec archive <change>` with spec updates enabled. Check any previous sync
before applying deltas. For declared tooling-only changes, preserve skip_specs.
Never archive from a partial child, manufacture evidence, bypass validation or
bulk archive unrelated work. If acceptance is explicitly post-deployment, keep
the change open until it is met and record who will finish it.

Run `openspec validate --all --strict --no-interactive` and
`openspec validate --archived --strict --no-interactive`. Include canonical
specs and the archived change in the implementation PR. Review the resulting
head and require applicable CI. No separate post-merge audit or approval.
When an optional skill is unavailable, perform its documented checks from the
artifacts and installed CLI. Do not investigate the runtime or invent a pass.
