---
name: omp-child-repo-delegation
description: Run isolated OMP helpers from a verified Git checkout nested inside a Multica task folder.
---

# Isolated helpers in a child checkout

Use this skill when a Multica task starts OMP outside the Git checkout and the work needs isolated helpers. OMP chooses the isolation source from the session's startup directory. A shell `cd` inside that session does not change it.

Before edits, delegation, preview or push, verify the physical parent Git root is inside the active Multica task workdir. Never symlink to another task. Stop on mismatch and preserve unpublished work.

1. Use the checkout path supplied by the caller or returned by the checkout command. Do not select the first child directory or infer a repository from folder names. Run `git -C "$checkout" rev-parse --show-toplevel` to get `repo_root`, then `git -C "$repo_root" rev-parse HEAD`. Confirm the root is the intended checkout and HEAD equals the expected commit before delegation. Stop and report a mismatch or missing expected commit.
2. Keep the existing session as integration owner. Start a separate headless session with `omp --cwd "$repo_root" -p --wait-async --max-time 5m`, passing it the already-scoped helper tasks. Give writing helpers nonoverlapping file ownership and set `isolated: true` on each task. The new session must start at `repo_root`; running `cd` through a shell tool in the original session is insufficient.
3. Have the original session verify the expected checkout, HEAD and resulting diff after automatic patch application. Never reapply an integrated patch. If OMP cannot create an isolated workspace or capture a patch, report the exact error and preserve the evidence. Do not switch to shared writes or retry in a loop.

## Subagent checkout verification

Pass the parent Git root, expected commit, input files and any supplied digests to each isolated subagent. Include these checks in the task prompt.

Before editing in an isolated task, resolve `git rev-parse --show-toplevel` to a
physical path. It must match your OMP-assigned checkout and differ from the
parent's resolved Git root. Check `git rev-parse HEAD` against the supplied
commit and verify the expected input files and any supplied digests. Stop and
report the exact mismatch if a check fails. OMP can detach Git metadata.
Never require a shared `.git` directory or matching `--git-common-dir` paths.

Keep concurrency at `32`, `autoParallel` off and the configured isolation backend unchanged (`auto` in the local sandbox, `rcopy` on the remote Docker worker). Do not add a static `--cwd` argument to Multica agents or change the daemon or delegation policy.
