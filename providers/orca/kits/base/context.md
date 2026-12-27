# Teck project sandbox

This Docker Sandbox belongs to one Orca project. Keep changes in the selected
worktree. Use child worktrees when writers would conflict. Keep one editor per checkout. OMP native
helpers remain subordinate to their parent assignment. Credentials are managed
by the Docker Sandbox proxy; never print, copy or try to recover real keys.

Use Orca Desktop for interactive previews in the assigned SSH worktree. Read
skill://orca-cli/references/browser.md. Open the preview with the native
Orca CLI and keep its page ID for interaction. Keep Playwright for repeatable tests and agent-browser for
separate headless checks. Keep TLS validation enabled.

KIND uses the Docker daemon inside this project VM. Create clusters on demand
with unique names and explicit kubeconfigs; remove only your own test cluster.
K3s Testcontainers supplies its own K3s image. The Kubernetes kit provides the
device prerequisites for both harnesses, not a permanently running K3s service.

## Stripe development

Use the bundled stripe-best-practices and stripe-docs skills for Stripe tasks.
Use the pinned CLI and public docs. Never run login, switch accounts, create a
sandbox, print tokens or run live-mode commands. Leave simulated checkout as
the default. Use only the development sandbox for explicit provider tests.
On the remote worker add `--api-base "$TECK_STRIPE_API_BASE"` to API and
listen commands when set. The leader delegates payment tests to the worker.
Keep webhook signing secrets out of logs and handoffs.
