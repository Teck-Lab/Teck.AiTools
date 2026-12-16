---
name: dotnet-integration-testing
description: Test .NET services with real dependencies using WebApplicationFactory, Testcontainers, and, for assembled applications, Aspire. Use for API, persistence, messaging, AppHost, or Kubernetes integration and end-to-end tests; not for ordinary unit tests.
---

# .NET integration testing

Write the smallest useful test at the smallest real boundary that can prove the contract. Inspect the repository's test projects, SDK and package pins, fixtures, and CI targets. Reuse existing fixtures and the framework's lifecycle before adding custom harness code. Use [dotnet-xunit](../dotnet-xunit/SKILL.md) for xUnit v3 mechanics.

## Choose the test boundary

| Behavior to prove | Smallest useful harness |
| --- | --- |
| One class's logic | Unit test; no container or AppHost |
| One service with persistence, cache, messaging, or authorization | Existing service fixture with real dependencies via Testcontainers |
| In-process HTTP application behavior | FastEndpoints.Testing or WebApplicationFactory with TestServer; not wire proof |
| Real wire or transport behavior (HTTP/2, gRPC trailers/status, TLS, or listener behavior) | Real listener (for example Kestrel) and a network client |
| An assembled application's API journey | Aspire test AppHost when the repository already uses one; see [Aspire application E2E](references/aspire-testing.md) |
| Static deployment inputs | Manifest and security checks; not proof of live CRDs |
| Live operators, CRDs, or Kubernetes routing | Isolated KIND profile; see [KIND test profile](references/aspire-kind-testing.md) |

Use the repository's pinned Testcontainers modules and real dependency versions. Create isolated database/schema, queue, tenant, and filesystem state for each test or fixture. Share expensive startup only when state can be reset safely. Dispose hosts and containers through the test framework's async lifecycle. Do not treat another developer's shared cluster or persistent volume as a disposable fixture.

When claiming persistence, messaging, cache, authorization, or tenant isolation, exercise the actual dependency (such as PostgreSQL, RabbitMQ, Redis, or Keycloak) and the real service boundary. A mock broker, in-memory store, or fake identity cannot prove that contract.

For replica claims, corroborate committed or replayed state with an independent connection to a real standby or replica. A direct connection proves stored state, not service routing, projection behavior, or whether a read fell back to the primary. Assert no primary fallback, stale reads while replay is paused, and tenant scope through the configured service read path.

Drive the public API or message entry point, then assert the observable result. For writes, verify committed state through a fresh connection or DbContext instead of an entity still tracked by the request. Cover a meaningful failure path when it affects the contract. Readiness alone is startup evidence, not proof of behavior.

Run the narrowest repository target that exercises the change for local feedback. Record the candidate revision, command, result and relevant failure output; name skipped or unrun checks. Do not skip tests, narrow required tests or coverage, or add a timing-only gate to meet a runtime target. Application processes started outside the test process need their own coverage collection; test harness coverage does not measure them.

Where the project runner uses two workers, a required project's failure must not stop queued projects from running. Emit the actionable failure and focused rerun command promptly, drain the queue, report every project in configured order, and fail the top-level command.

When fresh coverage is selected, execute the selected tests rather than replaying reports. Incremental coverage may reuse successful reports only for projects with unchanged transitive inputs; rerun missing, stale or affected results and evaluate the full merged coverage. After a squash, compare the actual tested Git tree with the landed tree and verify equivalent check inputs before carrying forward a passing result. Label that equivalent reuse, not re-execution. For KIND selection and required evidence, follow the target revision's `docs/ci.md` and workflow policy; see [KIND test profile](references/aspire-kind-testing.md) for the isolated cluster layer.

For general WebApplicationFactory and Testcontainers examples, consult the [upstream integration testing skill](https://github.com/wshaddix/dotnet-skills/blob/09da68dc1f3c06f3bde05f49a6301c75478ab123/skills/dotnet-integration-testing/SKILL.md). Prefer the repository's existing fixtures and the local Aspire references when examples differ.
