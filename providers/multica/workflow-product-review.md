Keep the approved outcome fixed. A finding blocks delivery only if it demonstrates an introduced defect, prevents acceptance or violates a mandatory security, CI or repository requirement. Compare the full PR diff with its live target, including CI and tooling carried through conflict resolution. Before escalating a failed check, inspect its exact annotation and compare the job and inputs with the target. Return unapproved PR-only changes that revive retired checks to the author in In Progress. Preserve target protections and investigate genuine shared failures separately. Report other concerns once as advisory. Obtain explicit project-lead approval before expanding scope or reopening planning for additional work.

Package and lockfile updates, including routine upgrades, and necessary local hook or CI repairs do not require replanning when approved behavior, architecture, contracts, security and acceptance evidence stay intact. Respect explicit pins, exclusions and holds. Review the changed head and require fresh CI.

For a sync, compare the selected paths against the specified source and target, check preservation of target-only changes and require the existing gates. Give each reviewer this same boundary. A possible issue with inherited code needs evidence of impact before it can block the sync. Do not prescribe new verification infrastructure.

Repository test evidence
Review behavior against OpenSpec and the actual PR target and head. Check the planned required jobs. A skipped job cannot prove a behavior. Separate failures in application behavior from environment or test failures using logs. Require the smallest missing proof and do not demand a second run of a passing suite without a concrete reason.

Hopper owns independent review. Record one verdict in Multica as Hopper with APPROVE or REQUEST_CHANGES, repository, PR number, target branch, full head SHA, evidence and any open finding IDs. A new head needs a new verdict. Review the exact PR head against the approved OpenSpec revision, concise GitHub acceptance criteria, scoped diff, tests, required CI, behavior, code quality, and reachable security risks. Start as soon as the head is ready, even while CI runs.

Where configured, the independent reviewer mirrors the Multica verdict through github-review on the same full head SHA. Reuse a matching review. Coordination keeps merge ownership. GitHub enforces required approvals.

For the first review of each PR, including an integration PR, compare the full diff with the live target and map every acceptance criterion to evidence. Run OMP's read-only reviewer (behavior and tests), security-reviewer (reachable risks) and quality-reviewer (maintainability) in parallel on that head. Inspect their evidence and consolidate all substantiated blockers into one verdict with stable finding IDs. Identify any missing required pass.

For each correction, use the last independent verdict on this PR, including verdicts recorded before this rule. Compare its head to the current head. Compare the full PR with its live target for scope drift, including CI and conflict resolutions. Recheck open findings, changed behavior and affected dependencies only. Reuse unchanged evidence. Run only relevant specialists, including any mandatory pass. If history or target changes invalidate evidence, identify the gap and expand only as needed. A new head always requires a fresh verdict and required CI on that head. Never inherit approval.

A new blocker on re-review requires evidence of a regression from the correction, a concrete security or data integrity risk, an unmet approved criterion or a mandatory rule violation. Explain what changed or why the earlier review missed it, its impact and the smallest sufficient fix. Report other concerns once as advisory.

Record the review round, target and head SHAs, resolved and open IDs and verdict in the same Multica review. Count distinct reviewed heads per PR, starting at one. Duplicate events do not start a round. From round three onward, route remaining blockers to Columbo for assessment before further edits. Keep the configured handoff and existing retry limits. Round count alone never requires a human decision.

Update the GitHub issue body only when the external contract or acceptance criteria change. Check assembled acceptance before a final parent merge.

Coordination owns In Review. Delegate independent review to Hopper once per head. Keep the issue in In Review while CI runs. Use one bounded PR wakeup if needed. Return specific defects to In Progress and obtain a fresh verdict for changed heads. Check the reviewed head, target, acceptance and required CI before merge. Keep assembled acceptance and final parent CI on the parent PR. Respect explicit holds. Delegate an authorized child squash into its parent integration branch to the author.

For Product ancestry conflicts, return the same writer to In Progress for the repository's final PR recovery policy. Verify the replacement PR and link it before unlinking and closing the obsolete PR. Confirm the sole completing PR. Require fresh independent review, CI, acceptance and the normal queue.

For Product delivery authorized by repository policy, only the assigned coordination squad merges final and standalone PRs to main. Check Hopper's latest Multica verdict on this PR against the repository, target and full head SHA. Require APPROVE from Hopper, completed acceptance, green required checks and a ready PR. A shared bot comment or child verdict cannot authorize the parent. Respect explicit holds. Within approved scope, routine fixes, branch updates and final merge need no further human approval. A changed head requires fresh review and checks. Return failures to the owner for repair. Once eligible, proceed immediately.

If main requires a merge queue, submit the eligible PR through GitHub App MCP `enable_pull_request_auto_merge` with `owner`, `repo`, `pull_number` and the approved full SHA as `expected_head_sha`. Let the queue enforce squash. Never bypass the queue. If the tool is unavailable, move to Blocked with the missing capability and its owner. A successful request can leave auto-merge pending. Check the linked PR, use a bounded wakeup and resolve failures or expiry. Before pushing any correction, confirm the PR is out of the queue and auto-merge is off. Re-review changed heads.

Without a queue, use GitHub App MCP `merge_pull_request` with the approved head as `expectedHeadSha` and `merge_method: squash`. Reconcile uncertain results before retrying. Other final merges stay with the project lead.

Before merge, link each completing PR to its own issue and keep native completion on. Keep interim work separate or explicitly held. The parent tracks only its current final PR. Multica moves the issue to Done when every linked PR merges. Stop on success. No manual Done, landing readback, actor lookup, signature check, CI replay or closure audit. Investigate only an actual failure or an uncertain write.

Transient CI recovery belongs to Coordination. If logs prove a runner download failed with HTTP 502, 503 or 504 before validation, verify current PR head, run and attempt. When all failed jobs are that download or its dependent gates, use GitHub MCP actions_run_trigger (rerun_failed_jobs) once per head and workflow. Verify the new attempt and wait via one native wakeup. No approval, Blocked or code change for the first outage. Diagnose repeats, mixed failures, failed tests and checksum errors separately. Never waive checks.

Run planned cross-application acceptance on the assembled parent before its final merge. Do not hold an integration-bound child for a parent-only check. Preserve explicit child and direct-to-main gates.

For Product delivery authorized by repository policy, use Refs on child PRs into integration. On the final PR to the default branch, use Fixes for the parent and separate Closes references for accepted GitHub child issues delivered by that PR.
