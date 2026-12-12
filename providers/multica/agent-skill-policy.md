# Multica OMP agent skills

Multica's skill assignments do not restrict OMP's runtime skill discovery. Each
production Multica agent therefore carries an OMP `--skills=` filter in its
`custom_args`. Preserve the other launch arguments when updating that field.
The filters apply to new runs; existing runs keep their startup configuration.

All seven agents include `multica-*` and `omp-*` so issue workflow and managed
checkout repair skills remain available when relevant.

The image also installs OpenSpec 2.2.0 skills under `~/.omp/agent/skills` and
`~/.claude/skills`. The `multica-openspec` adapter is covered by `multica-*`.
To invoke OpenSpec's native `openspec` router and `openspec-*` workflow skills
directly from Multica OMP runs, add both patterns to the live `--skills=`
filter for Brunel, Hopper, Lovelace, and the implementation owners. Add
`diagram-design` to Brunel, Hopper, and any implementation owner expected to
create or revise a diagram. Preserve
their other launch arguments. The image alone does not change server-stored
Multica agent settings or workflows.

| Agent | Additional OMP skill patterns |
| --- | --- |
| Columbo | None; coordinates and routes domain work. |
| Curie | `aspire*`, `building-*`, `cms-migration`, `crap-score`, `dotnet-*`, `keycloak-*`, `next-*`, `nx-*`, `optimizing-ef-core-queries`, `payload`, `storefront-best-practices`, `ui-*`, `vercel-react-*` |
| Lovelace | Curie's patterns plus `unslop`; handles general implementation. |
| Hopper | Curie's patterns; reviews plans and changes across domains. |
| Brunel | Curie's patterns; plans across domains. |
| Frontend agent | `aspire`, `aspire-orchestration`, `aspire-monitoring`, `aspire-terminals`, `building-admin-dashboard-customizations`, `building-storefronts`, `next-*`, `nx-*`, `storefront-best-practices`, `ui-*`, `unslop`, `vercel-react-*` |
| Anders Hejlsberg | `aspire*`, `building-with-medusa`, `cms-migration`, `crap-score`, `dotnet-*`, `keycloak-*`, `nx-*`, `optimizing-ef-core-queries`, `payload` |

The named OMP agents are packaged in `runtime/omp/agents/`. Routine bounded
frontend and backend implementation goes to `frontend-implementer` or
`backend-implementer` on Sol 6.2. An OpenSpec task with a concrete senior risk
goes to `senior-implementer` on Astra 6.3. Brunel uses the read-only
`architecture-analyst` on Astra 6.3 for material architecture decisions before
Plan Review. Generic `task` stays on DeepSeek/Luna for small bounded work.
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
