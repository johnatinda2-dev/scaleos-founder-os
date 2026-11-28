# Founder OS — Entity Relationship Diagram

> Logical ERD derived from `DATABASE-ARCHITECTURE.md`. PostgreSQL implementation is not created by this diagram.

```mermaid
erDiagram
  ORGANIZATIONS ||--o{ DEPARTMENTS : contains
  ORGANIZATIONS ||--o{ METRIC_DEFINITIONS : defines
  ORGANIZATIONS ||--o{ OBJECTIVES : sets
  ORGANIZATIONS ||--o{ DECISIONS : records
  ORGANIZATIONS ||--o{ RISKS : tracks
  ORGANIZATIONS ||--o{ REVIEW_CYCLES : schedules
  ORGANIZATIONS ||--o{ REVIEW_ENTRIES : records
  USERS ||--o{ DEPARTMENTS : creates
  USERS ||--o{ METRIC_DEFINITIONS : owns
  USERS ||--o{ OBJECTIVES : owns
  USERS ||--o{ KEY_RESULTS : owns
  USERS ||--o{ INITIATIVES : owns
  USERS ||--o{ DECISIONS : requests
  USERS ||--o{ DECISION_APPROVALS : approves
  USERS ||--o{ REVIEW_CYCLES : facilitates
  DEPARTMENTS o|--o{ DEPARTMENTS : parent_of
  DEPARTMENTS o|--o{ METRIC_DEFINITIONS : groups
  DEPARTMENTS o|--o{ OBJECTIVES : groups
  DEPARTMENTS o|--o{ REVIEW_ENTRIES : categorizes
  METRIC_DEFINITIONS ||--o{ METRIC_SNAPSHOTS : measured_by
  OBJECTIVES ||--o{ KEY_RESULTS : contains
  OBJECTIVES o|--o{ INITIATIVES : advanced_by
  DECISIONS ||--o{ DECISION_APPROVALS : receives
  REVIEW_CYCLES ||--o{ REVIEW_ENTRIES : contains
```

## Relationship notes
- Every domain entity is tenant-owned by one product-local organization.
- Ownership, authorship, facilitation and approval references point to product-local users; authorization must verify active organization membership.
- Metric snapshots and closed review-period evidence are append-only; corrections create superseding records or audit events.
- `review_entries.reference_id` is polymorphic in the current design. Add `reference_type` and validate allowed target types in the service layer, or replace it with typed nullable foreign keys.
- The technical specification names an Issue entity and a Risks & Issues module, but the current database table list has `risks` and no `issues` table. Resolve this mismatch before migrations.

## Phase 2 reconciliation — corrected issue and tenant relationships

```mermaid
erDiagram
  ORGANIZATIONS ||--o{ ISSUES : owns
  DEPARTMENTS o|--o{ ISSUES : groups
  OBJECTIVES o|--o{ ISSUES : blocks_or_tracks
  RISKS o|--o{ ISSUES : related_risk
  USERS ||--o{ ISSUES : owns
```

`issues` is now an explicit domain entity matching the technical specification. Every relationship above is tenant-safe via composite organization-scoped FKs; user attribution resolves through active memberships. `review_entries` references must be typed and allow-listed (or use typed FKs), not an unqualified UUID.
