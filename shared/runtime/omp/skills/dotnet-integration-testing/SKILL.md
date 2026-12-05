---
name: dotnet-integration-testing
description: Test .NET services with real dependencies using WebApplicationFactory, Testcontainers, and, for assembled applications, Aspire. Use for API, persistence, messaging, AppHost, or Kubernetes integration and end-to-end tests; not for ordinary unit tests.
---

# .NET integration testing

Inspect the repository's existing test projects, SDK and package pins, fixtures, and CI targets before choosing a harness. Keep an existing harness unless the task calls for changing it. Use [dotnet-xunit](../dotnet-xunit/SKILL.md) for xUnit v3 fixture and assertion mechanics.

## Choose the test boundary

| Behavior to prove | Smallest useful harness |
| --- | --- |
| One class's logic | Unit test; no container or AppHost |
| One service with persistence, cache, or broker | Existing service fixture with Testcontainers and, for HTTP, WebApplicationFactory |
| An assembled application's API journey | Aspire test AppHost when the repository already uses one; see [Aspire application E2E](references/aspire-testing.md) |
| Deployment manifests, operators, or Kubernetes routing | Isolated KIND profile; see [KIND test profile](references/aspire-kind-testing.md) |

Use the repository's pinned Testcontainers modules and real dependency versions. Create isolated database/schema, queue, tenant, and filesystem state for each test or fixture. Share expensive startup only when state can be reset safely. Dispose hosts and containers through the test framework's async lifecycle. Do not treat another developer's shared cluster or persistent volume as a disposable fixture.

Drive the public API or message entry point, then assert the observable result. For writes, verify committed state through a fresh connection or DbContext instead of an entity still tracked by the request. Cover a meaningful failure path when it affects the contract. Readiness alone is startup evidence, not proof of behavior.

Run the narrowest repository test target that exercises the change and record the candidate revision, command, result, and relevant failure output. Application processes started outside the test process need their own coverage collection; test harness coverage does not measure them.

For general WebApplicationFactory and Testcontainers examples, consult the [upstream integration testing skill](https://github.com/wshaddix/dotnet-skills/blob/09da68dc1f3c06f3bde05f49a6301c75478ab123/skills/dotnet-integration-testing/SKILL.md). Prefer the repository's existing fixtures and the local Aspire references when examples differ.
