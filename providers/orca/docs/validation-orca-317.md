# Orca 1.4.317 on Docker Sandboxes

Tested December 21–22, 2026 on Windows with Docker Sandboxes 0.54.0 and OMP 19.7.0.

## Project layout

Use one persistent sandbox per Orca project. The project ID determines its Docker SSH alias. After initial provisioning, select the saved sandbox under **Run on** for subsequent workspaces. Worktrees have their own files, branches and sessions. All worktrees in one sandbox share its resources, network policy and operating system. Use separate projects when tasks require separate trust boundaries.

## What ran

The test used a separate desktop profile, a two-CPU, 4 GiB local VM with no host workspace mounted, and a disposable Git repository. The base was the [AITools Orca build](https://github.com/Teck-Lab/Teck.AiTools/actions/runs/50692405959) at digest `sha256:ef313a48f6d6de43bb460c5bf0567935f094021d348412c2f67d2dd889529fcf`. The checkout supplied the workflow files, SSH registration code and activity collector. The Windows desktop deployed its own 1.4.317 managed server inside the VM.

| Check | Observation |
| --- | --- |
| Separate workspaces | Alpha and beta had distinct worktree paths and branches. A file created in alpha stayed out of beta, including after a VM restart. |
| Server restart | Both worktrees reappeared. The first remote query failed while the tunnel was reconnecting. Retrying succeeded. |
| OMP terminal | Three named native helpers ran concurrently. The server, desktop CLI and AITools collector all reported the same three helpers under their parent. The live rows cleared on completion. |
| OMP structured chat | The server accepted a chat launch and completed a task with two helpers. Both reached the model fixture. The server and desktop reported the working parent and zero children. The Windows CLI refused a forced chat launch through `--environment`. |
| Chat status in the panel | Structured sessions have no live PTY. The updated collector used the server ownership flag and live observation to show the working parent. |
| Resource limits | Concurrent test terminals and chats exhausted most of the 4 GiB VM and a CLI call timed out. Closing completed probes freed memory. This configuration was for testing only. |

OMP executed real task calls using scripted OpenAI-compatible responses on loopback. The fixture created the required native goal in terminal mode and delayed each child reply so the live roster could be sampled. It used the tool schema advertised by each launch mode. The test did not measure model quality, visually inspect sidebar rows, or establish that a child transcript can be opened.

The isolated profile and disposable VM were removed. The production plugin and existing sandboxes were left unchanged.

## Packaging and release limits

From the AITools root, run `npm run build:orca`, then `npm --prefix build/orca test`, `npm --prefix build/orca run check` and `npm --prefix build/orca run test:plugin`. All 345 tests and eight SDK panel scenarios passed. The bundle test reconstructs both Linux architectures offline. The bundle refresh separately checked the real Node 24.22.3 archives and executable hashes. The live SSH test exercised the desktop-managed server. It did not boot the legacy compatibility image.

The portable plugin expects a signed Teck.Orca release lock. AITools CI verifies its own image with Cosign. The local `sbx kit verify` check reported an unsigned kit for the AITools tag. The test used the immutable digest verified in CI directly, outside the portable install flow. The production verifier remains unchanged. A clean catalogue installation and first-use recipe provisioning still need validation with a matching release lock.
