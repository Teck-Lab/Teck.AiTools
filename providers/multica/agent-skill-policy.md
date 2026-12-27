# Multica OMP agent skills

Multica's skill assignments do not restrict OMP's runtime skill discovery. Each
production Multica agent therefore carries an OMP `--skills=` filter in its
`custom_args`. Preserve the other launch arguments when updating that field.
The filters apply to new runs; existing runs keep their startup configuration.

All delivery roles include `multica-*` and `omp-*` so issue workflow and managed
checkout repair skills remain available when relevant.

The image also installs OpenSpec 2.2.0 skills under `~/.omp/agent/skills` and
`~/.claude/skills`. The `multica-openspec` adapter is covered by `multica-*`.
To invoke OpenSpec's native `openspec` router and `openspec-*` workflow skills
directly from Multica OMP runs, add both patterns to the live `--skills=`
filter for every delivery role, including coordination, on all runtimes.
The custom profile adds new, continue, fast-forward, verify, bulk archive and
onboard to the core workflows. These are available on demand. Follow the
[shared lifecycle](runtime/omp/skills/multica-openspec/references/lifecycle.md).
Add `diagram-design` to planning, review and implementation roles expected to
create or revise a diagram. Preserve their other launch arguments.
The image alone does not change server-stored
Multica agent settings or workflows.

| Agent | Additional OMP skill patterns |
| --- | --- |
| Columbo | None; coordinates and routes domain work. |
| Curie | `aspire*`, `building-*`, `cms-migration`, `crap-score`, `dotnet-*`, `csharp-wolverinefx`, `efcore-patterns`, `background-services`, `http-client-resilience`, `otel-dotnet`, `keycloak-*`, `next-*`, `nx-*`, `optimizing-ef-core-queries`, `payload`, `storefront-best-practices`, `ui-*`, `vercel-react-*` |
| Lovelace | Curie's patterns plus `unslop`; handles general implementation. |
| Hopper | Curie's patterns; reviews plans and changes across domains. |
| Brunel | Curie's patterns; plans across domains. |
| Frontend agent | `aspire`, `aspire-orchestration`, `aspire-monitoring`, `aspire-terminals`, `building-admin-dashboard-customizations`, `building-storefronts`, `next-*`, `nx-*`, `storefront-best-practices`, `ui-*`, `unslop`, `vercel-react-*` |
| Anders Hejlsberg | `aspire*`, `building-with-medusa`, `cms-migration`, `crap-score`, `dotnet-*`, `csharp-wolverinefx`, `efcore-patterns`, `background-services`, `http-client-resilience`, `otel-dotnet`, `keycloak-*`, `nx-*`, `optimizing-ef-core-queries`, `payload` |

Set the generalist, backend and frontend owners in both Multica runtimes to
`litellm/deepseek-v4.1-flash` with `max` thinking. Generic `task` uses DeepSeek
max for routine work. LiteLLM handles fallback to Luna. For complex changes in
any domain, including platform and CI/CD, use `implementer` on Sol 6.2 high. For high-risk
slices marked senior in the plan use `senior-implementer` on Astra 6.3 high.
Brunel uses the read-only `architecture-analyst` on Astra 6.3 high before Plan
Review for material architecture decisions.
Use `--wait-async` for both planners without Plan YOLO. For substantive implementation planning, give the read-only implementation-planner (Astra 6.3 high) the scoped design, checkout revision and acceptance criteria. Integrate its grounded recommendations directly into tasks.md. Reuse unchanged findings for corrections. Keep architecture-analyst focused on material design risks. Neither subagent approves the plan.

The helpers have explicit tool lists without Multica or GitHub MCP access and
cannot delegate further. The primary Multica agent retains integration, issue
actions, and publication. Every writing helper uses `isolated: true` and
nonoverlapping files. When invoking a named worker, omit `task.tasks[].tools`:
that field names eval-defined tools, while the agent frontmatter grants its
built-in tools.

`omp skill list` shows the installed catalog even with `--skills=`. Check the
skills visible to a normal launched session when verifying a filter.

The frontend owner uses Aspire to start the AppHost, wait for readiness, inspect
logs and telemetry, and work with Aspire terminals. AppHost setup, resource
wiring, migration, and deployment remain outside this frontend filter.

When applying the available testing skills, use the smallest real boundary that
proves the change; readiness is startup evidence only. Preserve observable
assertions and required coverage, and do not skip or waive checks for timing.
In helper handoffs, report the tested revision, exact command and result first;
name unrun checks and verify the tested tree and equivalent inputs before
claiming reused evidence.
