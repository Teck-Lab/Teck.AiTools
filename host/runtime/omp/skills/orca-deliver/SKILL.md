---
name: orca-deliver
description: Prepare an Orca prototype for reviewed delivery or publish a PR when explicitly requested.
---

# Deliver the existing change

1. Confirm scope, repository, branch and prior work. Keep a request for local
   preparation local. Use the [OpenSpec lifecycle](../orca-feature-workflow/references/lifecycle.md)
   for substantive features. Capture what was actually built, remaining gaps
   and acceptance checks. Reuse the plan across visual iterations.
2. For authorized delivery, use github-execution-planning to reuse or create
   tracking and reconcile project and milestone. Avoid duplicate records.
3. Check the [affected layers](../orca-feature-workflow/references/testing.md),
   follow repository preflight and run one [independent review](../orca-feature-workflow/references/review-gates.md)
   of the assembled change. Report missing evidence honestly.
4. Use github-publication only within the authorized scope. Link the issue,
   describe checks and gaps and report the PR and CI state. Follow repository
   rules for OpenSpec verification, sync and archive. Do not merge or deploy
   without authority.
