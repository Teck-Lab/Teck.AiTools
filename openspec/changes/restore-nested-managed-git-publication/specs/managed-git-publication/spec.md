# Managed Git Publication Delta

## Purpose

Managed Git publication lets the assigned implementation owner advance a child PR head using its task-owned checkout and the existing branch and coverage controls.

## ADDED Requirements

### Requirement: Managed publication uses only the authorized checkout and ref

The runtime SHALL execute an approved standalone child publication in the verified task-owned Git checkout, using the existing authorized remote and exact child destination. It SHALL preserve the existing coverage preflight, managed bot identity, fast-forward restrictions and GitHub protections. It SHALL NOT change the working directory of ordinary tool calls or change GitHub App publication.

#### Scenario: An authorized checkout is nested below the OMP workdir
- **WHEN** the assigned implementation owner requests the supported standalone push to their child PR head, all existing gates pass, and the task-owned checkout is a nested Git worktree
- **THEN** the push runs in that checkout using its managed Git identity and the exact authorized remote and ref
- **AND** ordinary tool calls and GitHub App operations continue to use their existing routes

#### Scenario: The checkout cannot be authorized
- **WHEN** the effective checkout cannot be matched to the active task's assigned repository and worktree
- **THEN** the operation fails with a checkout authorization error before Git transport; it does not fall back to the OMP workdir or another checkout

#### Scenario: The publication target cannot be authorized
- **WHEN** the operation requests a different remote or ref, or violates the supported command rules
- **THEN** publication is rejected without updating any remote ref

#### Scenario: Required coverage proof does not match the candidate
- **WHEN** the assigned publisher cannot establish valid preflight for the reviewed candidate's checkout, inputs, exact destination and required mode
- **THEN** the publisher withholds the native invocation until matching proof is available

### Requirement: Managed publication preserves a reconciled merge

The operation SHALL publish the approved candidate as-is by fast-forward only. It SHALL NOT substitute a file upload, rewrite the candidate history or retry with force.

#### Scenario: The candidate reconciles the recorded child and parent tips
- **WHEN** the verified candidate contains both reviewed tips and advances the destination by fast-forward
- **THEN** the remote destination advances to the exact candidate SHA and retains both parents

#### Scenario: The source changes before Git resolves the source commit
- **WHEN** the checkout's source ref changes after authorization but before Git binds the commit to send
- **THEN** the operation either sends only the verified candidate or stops before transport
- **AND** the changed, unreviewed commit is not published

#### Scenario: The destination has advanced incompatibly
- **WHEN** the destination no longer advances by fast-forward to the candidate
- **THEN** publication fails, the remote tip is unchanged by the operation, and the owner must reconcile and revalidate before a new attempt
