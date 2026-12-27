---
name: github-execution-planning
description: Reconcile GitHub tracking for explicitly authorized delivery, handoff or issue management.
---

# Track an outcome

Confirm the repository and find the existing issue by scope and links. Preserve
human edits. Use the official GitHub MCP for issue and project tools. For a
standalone issue pass only owner, repo, title and the intended body to create_issue.
Omit all parent fields, including parent_issue_number. Never invent a number,
send empty placeholders or treat a PR as an issue parent. If optional fields
appear compulsory, stop before writing and report the tool schema mismatch.

Read [issue structure](references/issue-structure.md) only for decomposition.
Use the repository project, matching deliverable milestone and relevant existing
fields. Inherit the milestone for children. Respect automated board workflows.
The supplemental github-projects server is disabled by default. Use it only
when explicitly enabled for a missing capability such as milestone management.
Never send issue creation through its manage_issues tool. If a capability is
unavailable, preserve the existing record and report exactly what remains.

After a deterministic error stop that operation. After an ambiguous response,
look up the record once by repository, scope and link. Never blindly retry.
