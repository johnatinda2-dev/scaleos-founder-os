# Founder OS — Database Architecture

> Version 1.0-draft | Branch: `architecture/technical-spec-v1` | Status: Proposed schema for review

## 1. Database purpose and boundaries

This database supports the independent Founder OS SaaS application. It owns the records and workflows listed below. It does not share tables or runtime database connections with other ScaleOS products.


# Database architecture — shared platform rules

## Database engine and tenancy
Use PostgreSQL. Each product has its own database and migration history. All tenant-owned tables include `organization_id UUID NOT NULL` referencing the product-local `organizations(id)`. Do not share a database across products. The only cross-product references are opaque external IDs plus source-system identifiers; never create cross-database foreign keys.

## Shared foundation tables (required in every product database)
- `organizations`: id UUID PK; legal_name/name; slug; status active|suspended|closed; default_currency CHAR(3) NULL; timezone VARCHAR(64) NOT NULL; country_code CHAR(2) NULL; created_at, updated_at TIMESTAMPTZ.
- `users`: id UUID PK; email CITEXT UNIQUE NOT NULL; password_hash/auth_provider_subject managed by auth library; email_verified_at; status invited|active|suspended|closed; created_at, updated_at.
- `memberships`: id UUID PK; organization_id FK; user_id FK; role_key VARCHAR(80); status invited|active|suspended; joined_at; created_at; UNIQUE(organization_id,user_id).
- `invitations`: id UUID PK; organization_id FK; email CITEXT; role_key; token_hash; expires_at; accepted_at NULL; invited_by FK users; created_at.
- `audit_events`: id UUID PK; organization_id FK; actor_user_id UUID NULL FK; action VARCHAR(120); entity_type VARCHAR(100); entity_id UUID NULL; before_data JSONB NULL; after_data JSONB NULL; request_id VARCHAR(100) NULL; occurred_at TIMESTAMPTZ NOT NULL. Append-only; redact secrets and unnecessary PII.
- `idempotency_keys`: id UUID PK; organization_id FK; key VARCHAR(160); request_hash CHAR(64); response_status SMALLINT; response_body JSONB; expires_at; created_at; UNIQUE(organization_id,key).
- `webhook_endpoints`: id UUID PK; organization_id FK; url TEXT; secret_reference TEXT (secret stored in secret manager, not plaintext); subscribed_events JSONB; active BOOLEAN; created_at, updated_at.
- `webhook_deliveries`: id UUID PK; organization_id FK; endpoint_id FK; event_id UUID; attempt_count INTEGER; status pending|delivered|failed; next_attempt_at; delivered_at NULL; last_error TEXT NULL; created_at.

## Required database conventions
- UUID primary keys; foreign keys with explicit ON DELETE behavior; use RESTRICT for financial/legal/audit history and CASCADE only for disposable dependent rows where policy permits.
- Store timestamps as TIMESTAMPTZ in UTC. Store organization timezone as IANA zone. Use DATE for calendar dates and local business dates.
- Use NUMERIC/DECIMAL for money and quantities; never FLOAT/REAL for currency. Store ISO-4217 currency codes.
- Use CITEXT or normalized lowercase indexes for email. Phone numbers use E.164 format when available.
- Add `created_at` and `updated_at` to mutable business tables; immutable event/ledger tables use `occurred_at`/recorded timestamps and no in-place updates.
- All uniqueness constraints involving tenant data include organization or a tenant-owned parent key. Add indexes for common tenant-scoped filters and foreign keys.
- Use CHECK constraints for local invariants, FK/UNIQUE constraints for relational invariants, and transactions/row locks for aggregate invariants (e.g. payment allocation totals, balanced journals, overlapping capacity).
- Use database Row Level Security as defense in depth where supported, but do not rely on RLS alone. Set tenant context safely per transaction; never trust organization_id supplied by an untrusted client.
- Avoid storing raw secrets, payment card data, authentication tokens or full external message bodies unless a documented lawful purpose and approved secure design exist.
- Use private object storage for files. Store storage keys, checksums, MIME type, byte size, uploader and retention metadata in DB; never public file URLs.
- Define retention, legal hold, export and erasure policies before production. Audit records may require restricted retention rather than hard deletion.

## ERD notation
Each table below lists its proposed columns and types. `PK` is primary key; `FK` is foreign key; `NULL` means optional. All listed domain tables also include `organization_id UUID NOT NULL FK organizations(id)` unless explicitly noted. Mutable tables carry `created_at` and `updated_at`; event/snapshot tables carry their own immutable timestamp.

## Schema status
This is a detailed logical/physical design baseline, not an applied migration. Field-level design must be reviewed against product requirements, privacy rules and the chosen ORM before generating migrations. Do not begin application code until each product owner approves its schema and state transitions.


## 2. Product-specific domain tables

### 1. `departments`

**Proposed columns:** id UUID PK; organization_id UUID FK; name VARCHAR(120) NOT NULL; code VARCHAR(40) NOT NULL; parent_department_id UUID NULL FK departments; status active|archived; created_by UUID FK users; created_at, updated_at TIMESTAMPTZ

**Constraints and indexes:** UNIQUE(organization_id,code); INDEX(organization_id,status)

**Purpose and relationships:** Department groups objectives, risks and metrics.

### 2. `metric_definitions`

**Proposed columns:** id UUID PK; organization_id UUID FK; department_id UUID NULL FK; name VARCHAR(160) NOT NULL; key VARCHAR(80) NOT NULL; description TEXT NULL; unit VARCHAR(40) NOT NULL; aggregation latest|sum|average|min|max|count; target_direction increase|decrease|range|informational; owner_user_id UUID FK; active BOOLEAN; created_at, updated_at

**Constraints and indexes:** UNIQUE(organization_id,key); INDEX(organization_id,department_id,active)

**Purpose and relationships:** Metric metadata; snapshots hold observations.

### 3. `metric_snapshots`

**Proposed columns:** id UUID PK; organization_id UUID FK; metric_definition_id UUID FK; period_start DATE NOT NULL; period_end DATE NOT NULL; numeric_value NUMERIC(20,6) NULL; text_value TEXT NULL; source_type manual|import|integration; source_reference VARCHAR(500) NULL; recorded_by UUID FK; recorded_at TIMESTAMPTZ; note TEXT NULL

**Constraints and indexes:** CHECK(period_end>=period_start); CHECK(exactly one of numeric_value/text_value); INDEX(org,metric_definition_id,period_end DESC); UNIQUE(metric_definition_id,period_start,period_end,source_type)

**Purpose and relationships:** Immutable dated measurement; correction creates a new superseding record.

### 4. `objectives`

**Proposed columns:** id UUID PK; organization_id UUID FK; department_id UUID NULL FK; title VARCHAR(200) NOT NULL; description TEXT NULL; period_start DATE NOT NULL; period_end DATE NOT NULL; status draft|active|at_risk|completed|cancelled; owner_user_id UUID FK; created_by UUID FK; created_at, updated_at

**Constraints and indexes:** CHECK(period_end>=period_start); INDEX(org,status,period_end); INDEX(org,owner_user_id)

**Purpose and relationships:** Objective parent for measurable key results.

### 5. `key_results`

**Proposed columns:** id UUID PK; organization_id UUID FK; objective_id UUID FK; title VARCHAR(200) NOT NULL; measurement_unit VARCHAR(40) NOT NULL; baseline NUMERIC(20,6) NOT NULL; target NUMERIC(20,6) NOT NULL; current_value NUMERIC(20,6) NULL; owner_user_id UUID FK; due_date DATE NOT NULL; status draft|active|at_risk|completed; created_at, updated_at

**Constraints and indexes:** INDEX(org,objective_id); INDEX(org,owner_user_id,status)

**Purpose and relationships:** Measured result attached to one objective.

### 6. `initiatives`

**Proposed columns:** id UUID PK; organization_id UUID FK; objective_id UUID NULL FK; title VARCHAR(200) NOT NULL; description TEXT NULL; owner_user_id UUID FK; start_date DATE NULL; due_date DATE NULL; status proposed|planned|active|blocked|completed|cancelled; budget_amount NUMERIC(18,2) NULL; currency CHAR(3) NULL; created_at, updated_at

**Constraints and indexes:** INDEX(org,status,due_date); INDEX(org,objective_id)

**Purpose and relationships:** Execution work supporting strategy.

### 7. `decisions`

**Proposed columns:** id UUID PK; organization_id UUID FK; title VARCHAR(200) NOT NULL; context TEXT NOT NULL; decision_text TEXT NULL; requested_by UUID FK; decision_owner_id UUID FK; status proposed|pending_approval|approved|rejected|implemented|superseded; decided_at TIMESTAMPTZ NULL; effective_at TIMESTAMPTZ NULL; created_at, updated_at

**Constraints and indexes:** INDEX(org,status,created_at DESC); INDEX(org,decision_owner_id)

**Purpose and relationships:** Decision record; approvals are separate rows.

### 8. `decision_approvals`

**Proposed columns:** id UUID PK; organization_id UUID FK; decision_id UUID FK; approver_user_id UUID FK; outcome approved|rejected; comment TEXT NULL; decided_at TIMESTAMPTZ NOT NULL

**Constraints and indexes:** UNIQUE(decision_id,approver_user_id); INDEX(org,decision_id)

**Purpose and relationships:** Enables separation-of-duties approval rules.

### 9. `risks`

**Proposed columns:** id UUID PK; organization_id UUID FK; title VARCHAR(200) NOT NULL; description TEXT; category VARCHAR(80); likelihood SMALLINT CHECK 1..5; impact SMALLINT CHECK 1..5; owner_user_id UUID FK; mitigation TEXT; status open|mitigating|accepted|closed; review_date DATE NULL; created_at, updated_at

**Constraints and indexes:** INDEX(org,status,review_date); INDEX(org,owner_user_id)

**Purpose and relationships:** Risk register with scored likelihood and impact.

### 10. `review_cycles`

**Proposed columns:** id UUID PK; organization_id UUID FK; cycle_type daily|weekly|monthly|quarterly; title VARCHAR(160); starts_on DATE; ends_on DATE; status planned|open|closed; facilitator_user_id UUID FK; closed_at TIMESTAMPTZ NULL; created_at

**Constraints and indexes:** CHECK(ends_on>=starts_on); INDEX(org,cycle_type,starts_on DESC)

**Purpose and relationships:** Review period; entries preserve decisions and discussion.

### 11. `review_entries`

**Proposed columns:** id UUID PK; organization_id UUID FK; review_cycle_id UUID FK; department_id UUID NULL FK; entry_type metric|win|blocker|decision|action|note; objective_id UUID NULL FK; decision_id UUID NULL FK; risk_id UUID NULL FK; issue_id UUID NULL FK; initiative_id UUID NULL FK; metric_snapshot_id UUID NULL FK; body TEXT NOT NULL; owner_user_id UUID NULL FK; due_date DATE NULL; created_by UUID FK; created_at

**Constraints and indexes:** Composite tenant-safe FKs from `(organization_id, <typed_reference_id>)` to `(organization_id,id)` on each allowed target table; CHECK that zero or one of the six typed reference columns is populated; INDEX(org,review_cycle_id,created_at); INDEX(org,owner_user_id,due_date); add reference indexes as justified by query patterns.

**Purpose and relationships:** A review entry may optionally reference one objective, decision, risk, issue, initiative or metric snapshot. PostgreSQL enforces target existence and same-organization ownership. Application authorization still validates entry-type compatibility and actor permissions.

## 3. Relationship map

- `departments`: tenant-owned domain table; foreign keys shown in its proposed columns point to product-local records.
- `metric_definitions`: tenant-owned domain table; foreign keys shown in its proposed columns point to product-local records.
- `metric_snapshots`: tenant-owned domain table; foreign keys shown in its proposed columns point to product-local records.
- `objectives`: tenant-owned domain table; foreign keys shown in its proposed columns point to product-local records.
- `key_results`: tenant-owned domain table; foreign keys shown in its proposed columns point to product-local records.
- `initiatives`: tenant-owned domain table; foreign keys shown in its proposed columns point to product-local records.
- `decisions`: tenant-owned domain table; foreign keys shown in its proposed columns point to product-local records.
- `decision_approvals`: tenant-owned domain table; foreign keys shown in its proposed columns point to product-local records.
- `risks`: tenant-owned domain table; foreign keys shown in its proposed columns point to product-local records.
- `review_cycles`: tenant-owned domain table; foreign keys shown in its proposed columns point to product-local records.
- `review_entries`: tenant-owned domain table; foreign keys shown in its proposed columns point to product-local records.

All domain tables reference `organizations`. User ownership/approval fields reference `users`. Keep deletion restrictive for financial, contractual, approval, audit and historical evidence records. Use explicit archival/status transitions instead of cascading deletion of business history.

## 4. Mandatory integrity rules

- Tenant-scoped reads and writes must always filter by authenticated organization membership.
- Enforce the documented UNIQUE, CHECK and FK constraints in the database, not only in forms.
- Execute multi-record state transitions in a single transaction.
- Preserve history for approvals, stage changes, payment evidence, incident timelines, reviews and other material events.
- Prevent cross-tenant references even if a client submits another tenant's UUID.
- Index every high-volume foreign key and the common `(organization_id, status, created_at)` access patterns after validating actual query plans.
- Add partial indexes for active/open records where supported and justified by query patterns.
- Use optimistic concurrency/version columns for records edited by multiple users; use row locks for financial/stock/capacity aggregates.

## 5. Data lifecycle and security classification

- **Public:** approved marketing/publication content only.
- **Internal:** ordinary operational metadata.
- **Confidential:** customer, employee, commercial, financial and operational records.
- **Restricted:** credentials (never stored), payment evidence, employee-sensitive data, privileged legal matters and security incident evidence. Restrict at service and storage layers; audit access where appropriate.

Classifications are defaults; perform a field-level data inventory before production. Define retention and deletion rules per jurisdiction and contract.

## 6. Migration and implementation plan

1. Review this logical schema with the product owner and reconcile it with the business documentation.
2. Produce an ER diagram and state-transition diagrams from the approved schema.
3. Convert the approved design into ORM models and SQL migrations.
4. Apply migrations to an empty disposable database and verify deterministic setup.
5. Add seed data for a synthetic demo tenant only; never seed real customer or employee data.
6. Add database tests for constraints, tenant isolation, transaction invariants and deletion behavior.
7. Capture migration rollback/forward-repair strategy and backup/restore test evidence.
8. Only then implement application services and UI.

## 7. Decisions requiring explicit approval

- Exact jurisdiction(s), privacy/data-residency and retention obligations.
- Whether multiple legal entities are required within one customer organization.
- Data import/export requirements and external system identifiers.
- Required currencies, timezones, fiscal periods and localization.
- High availability, backup RPO/RTO and expected data volume.
- For integrations, authoritative source of each field and conflict-resolution rules.

## 8. Schema review checklist

- [ ] All entities map to an approved business process.
- [ ] Required/optional fields and state enums approved.
- [ ] Tenant-scoped FK and uniqueness constraints verified.
- [ ] Sensitive data and retention classification reviewed.
- [ ] Indexes aligned to screen/API query patterns.
- [ ] Append-only history and audit requirements covered.
- [ ] Transaction boundaries and concurrency risks tested.
- [ ] Migration and restore plan approved.
- [ ] Product owner sign-off recorded.

---
This document adds database design without replacing existing business documentation or the product technical specification. No database migrations or application code are created by this document.


## Phase 2 correction — tenant-safe relationships and authorization baseline

This section supersedes any earlier ambiguous wording in this document where a plain FK is described as sufficient for tenant isolation.

### Tenant-safe key and FK pattern
- Every tenant-owned parent table MUST declare `UNIQUE (organization_id, id)` in addition to its UUID primary key.
- Every FK from one tenant-owned table to another tenant-owned table MUST include both columns: `FOREIGN KEY (organization_id, parent_id) REFERENCES parent_table (organization_id, id)`. A child may not reference a parent from another organization.
- Every user-attributed field on a tenant-owned row (owner, assignee, creator, approver, reviewer, actor) MUST resolve through the product-local `memberships` row using `FOREIGN KEY (organization_id, user_id) REFERENCES memberships (organization_id, user_id)`, with membership status checked as active at authorization time. Add nullable semantics only where the workflow permits it.
- `memberships` retains `UNIQUE (organization_id,user_id)`; add `UNIQUE (organization_id,id)`. `users` remain product-local identities, not cross-product identities.
- Tenant-scoped unique constraints use organization scope or the appropriate tenant-owned parent scope. Never use a globally unique business number unless explicitly required.
- RLS is defense in depth. Set tenant context only from authenticated server-side identity within each transaction; clear it safely on pooled connections. Service policies must still verify membership and role.

### Permission enforcement baseline
- Define permissions as actions on resource types, not UI visibility. Every read, create, update, transition, export, attachment download and webhook action is authorized server-side.
- Resolve role from the active organization membership; deny by default. Validate object organization, membership status, resource assignment and restricted-field policy before returning data.
- Privileged actions (role changes, approvals, exports, deletion, finance posting, legal privileged access, IT grants) require explicit permission and append-only audit evidence. Apply separation of duties where stated by product rules.
- Background jobs and webhook handlers use narrowly scoped service identities, organization context and idempotency keys; never bypass tenant constraints.
- Use soft archive/status for business records. Hard deletion is restricted by retention, legal hold, ledger, audit and evidence requirements.

### Required database and authorization tests
- Cross-tenant parent FK insertion is rejected by PostgreSQL.
- Cross-tenant user/membership assignment is rejected.
- Suspended membership cannot read or mutate tenant records.
- Every protected endpoint rejects missing/invalid organization context and unauthorized roles.
- RLS tests run with non-owner application DB role (not superuser/bypassrls).
- Tenant context does not leak across pooled connections or background jobs.
- Export/download and privileged-read audit events are recorded.

### Migration naming and execution convention
Use ordered, product-local, immutable migration files: `YYYYMMDDHHMMSS_<sequence>_<short_description>`. Never edit a migration already applied to a shared environment. Prefer expand → backfill → validate → contract for non-empty production databases. Each migration must have a tested rollback where safe, or a documented forward-repair plan for irreversible data transformations. Generate migrations only after field-level owner sign-off.


## Phase 2 domain correction — issues
Add the missing `issues` domain table because the technical specification explicitly includes an Issue entity and a Risk, Issue & Exception workflow.

**issues proposed columns:** id UUID PK; organization_id UUID NOT NULL; title VARCHAR(200) NOT NULL; description TEXT NULL; severity low|medium|high|critical; status open|triaged|in_progress|blocked|resolved|closed; department_id UUID NULL; objective_id UUID NULL; risk_id UUID NULL; owner_user_id UUID NOT NULL; due_date DATE NULL; resolution TEXT NULL; created_by UUID NOT NULL; resolved_at TIMESTAMPTZ NULL; created_at, updated_at TIMESTAMPTZ.

**Constraints:** UNIQUE(organization_id,id); composite tenant-safe FKs to departments/objectives/risks/memberships; CHECK resolved_at is set only for resolved/closed states; indexes on (organization_id,status,severity), (organization_id,owner_user_id,status), (organization_id,due_date). Risk linkage is optional; an issue is not automatically a risk. Use append-only status history/audit events.

**Review entry correction:** replace untyped `reference_id` with `reference_type` + `reference_id` and a strict server-side allow-list, or preferably typed nullable FKs for metric_snapshot, objective, decision, risk, issue and initiative. Never accept arbitrary table names from a client.


## Step 3 reconciliation addendum — permission-supporting data model (design only)

**Authority:** This addendum reconciles the schema with the product-owner-approved `PERMISSION-MATRIX.md` V1.0. Where earlier sections describe the Founder as having full control, the approved restricted-Founder policy in the permission matrix takes precedence. This addendum is a logical design proposal; it does not create or authorize executable migrations.

### A. Organization-scoped access grants

Add a logical `access_grants` entity to represent explicit access to sensitive records and resource scopes.

**Proposed columns:** id UUID PK; organization_id UUID NOT NULL; subject_membership_id UUID NOT NULL; resource_type VARCHAR(100) NOT NULL; resource_id UUID NULL; classification VARCHAR(40) NULL; permitted_actions JSONB NOT NULL; granted_by_membership_id UUID NOT NULL; reason TEXT NOT NULL; status active|revoked|expired; starts_at TIMESTAMPTZ NOT NULL; expires_at TIMESTAMPTZ NULL; revoked_at TIMESTAMPTZ NULL; revoked_by_membership_id UUID NULL; created_at TIMESTAMPTZ NOT NULL.

**Constraints and behavior:** UNIQUE(organization_id,id); composite tenant-safe FKs for all membership references; CHECK expires_at IS NULL OR expires_at > starts_at; revoked state requires revoked_at and revoker; indexes on (organization_id,subject_membership_id,status), (organization_id,resource_type,resource_id), and expiry for active grants. A grant is limited to its declared organization, subject, resource/classification, action set and validity window. Grant creation, change and revocation are audited. Access checks fail closed when the grant is absent, expired, revoked or out of scope. Do not accept arbitrary resource table names from clients.

### B. General approval workflow

The existing `decision_approvals` entity is decision-specific and is insufficient for all approval classes in the approved policy. Introduce a reusable logical approval model; retain `decision_approvals` only as a compatibility/read model if needed, with one authoritative approval outcome to avoid divergent records.

**approval_requests proposed columns:** id UUID PK; organization_id UUID NOT NULL; action_type VARCHAR(120) NOT NULL; target_type VARCHAR(100) NOT NULL; target_id UUID NULL; requested_by_membership_id UUID NOT NULL; status pending|approved|rejected|cancelled|expired; payload JSONB NOT NULL (validated server-side and minimized); reason TEXT NOT NULL; requested_at TIMESTAMPTZ NOT NULL; due_at TIMESTAMPTZ NULL; resolved_at TIMESTAMPTZ NULL; idempotency_key VARCHAR(160) NULL.

**approval_decisions proposed columns:** id UUID PK; organization_id UUID NOT NULL; approval_request_id UUID NOT NULL; approver_membership_id UUID NOT NULL; outcome approved|rejected; reason TEXT NOT NULL; decided_at TIMESTAMPTZ NOT NULL.

**approval_delegations proposed columns:** id UUID PK; organization_id UUID NOT NULL; delegator_membership_id UUID NOT NULL; delegate_membership_id UUID NOT NULL; action_type VARCHAR(120) NOT NULL; scope_type VARCHAR(100) NULL; scope_id UUID NULL; limit_amount NUMERIC(20,4) NULL; currency CHAR(3) NULL; starts_at TIMESTAMPTZ NOT NULL; expires_at TIMESTAMPTZ NULL; revoked_at TIMESTAMPTZ NULL; created_at TIMESTAMPTZ NOT NULL.

**Constraints and behavior:** all tenant-owned tables have UNIQUE(organization_id,id) and composite tenant-safe membership/parent FKs. Enforce requester membership != approver membership at the database boundary where practical and always in the transactional service authorization; one eligible decision per request/approver unless the workflow explicitly supports multi-stage approvals. Delegations are explicit, action-specific, scope-limited, time-bounded, revocable and audited. The requester cannot approve their own request, including through delegation or role elevation. If no eligible independent approver exists, the request remains pending. Financial thresholds require an organization-configured amount and currency basis before the workflow can be enabled.

### C. Emergency access and recovery evidence

Add logical `emergency_access_requests` and `emergency_access_reviews` entities.

**emergency_access_requests proposed columns:** id UUID PK; organization_id UUID NOT NULL; requester_membership_id UUID NOT NULL; incident_reference VARCHAR(160) NULL; reason TEXT NOT NULL; verification_method VARCHAR(100) NOT NULL; status requested|granted|denied|expired|revoked|reviewed; requested_at TIMESTAMPTZ NOT NULL; granted_by_membership_id UUID NULL; granted_at TIMESTAMPTZ NULL; expires_at TIMESTAMPTZ NULL; revoked_at TIMESTAMPTZ NULL; scope JSONB NOT NULL; notification_status VARCHAR(40) NULL.

**emergency_access_reviews proposed columns:** id UUID PK; organization_id UUID NOT NULL; emergency_access_request_id UUID NOT NULL; reviewer_membership_id UUID NOT NULL; outcome accepted|follow_up_required|rejected; findings TEXT NOT NULL; reviewed_at TIMESTAMPTZ NOT NULL; follow_up_due_at TIMESTAMPTZ NULL.

**Constraints and behavior:** composite tenant-safe FKs; grant scope is least-privilege and time-limited; requester cannot be the independent reviewer; every request, grant, use, expiry, revocation and review creates audit evidence. The policy's proposed review target is within 24 hours, subject to confirmation before release. Emergency access never grants audit-history update/delete capability and cannot bypass tenant isolation.

### D. Audit-event protection and integrity

The existing `audit_events` table remains the event record, but its protection design must be strengthened:

- Application database roles receive INSERT and narrowly scoped SELECT only; no UPDATE or DELETE privileges on audit history.
- Add database-level rejection of UPDATE and DELETE for audit rows as defense in depth, owned by a separately controlled database role. Runtime application credentials must not own the table, disable triggers, or have schema-owner/superuser/BYPASSRLS privileges.
- Restrict direct access to before/after payloads; redact credentials, tokens, secrets and unnecessary sensitive data. Record metadata sufficient for accountability without duplicating entire sensitive records.
- Record actor membership, organization, action, target, outcome, request/correlation ID and UTC occurrence time. System actors must use explicit scoped service identities, not fabricated human users.
- Consider a separately controlled tamper-evident export/checkpoint or external append-only archive for stronger protection against database-owner compromise. This is a security architecture decision to validate, not a claim that a trigger alone makes logs absolutely immutable.
- Audit privileged reads, access-grant lifecycle, approvals, exports, membership changes and emergency-access lifecycle.

### E. Membership and tenant authorization refinements

The shared `memberships` entity remains the authority for organization role and membership status. Add or confirm fields for `suspended_at`, `suspended_by_membership_id`, `removed_at`, `removed_by_membership_id`, and `revocation_reason` (nullable where state does not apply), or an append-only membership lifecycle event entity if immutable lifecycle history is preferred. Do not physically delete membership rows that are referenced by historical records. Session/token revocation and authorization cache invalidation are runtime requirements; a database status change alone is insufficient unless every request re-checks membership or uses revocation-aware sessions.

All user-attributed domain references must use tenant-scoped membership references, not bare global user IDs. Keep the established composite tenant key/FK pattern. Organization context must be derived from authenticated server identity, never trusted from client-supplied organization IDs.

### F. Review-entry reference integrity

Resolve the current polymorphic `review_entries.reference_id` design before migration. Preferred design: typed nullable composite FKs for the supported target entities (metric snapshot, objective, decision, risk, issue and initiative), with a CHECK constraint ensuring the selected reference matches `entry_type` and the supported-reference cardinality. If this produces excessive nullable columns, use `reference_type` plus `reference_id` with a strict server-side allow-list and explicit target-organization verification; document that this alternative is not protected by a conventional FK. Never accept arbitrary table names or unvalidated target IDs from clients.

### G. Issues and domain reconciliation

The `issues` entity from the prior domain correction is part of the authoritative logical model and must appear in the ERD and migration plan. It remains distinct from `risks`; optional risk linkage does not make an issue a risk. Keep append-only issue status history or equivalent audit evidence.

### H. Schema-to-policy design obligations

The database and service design must support every row in `PERMISSION-MATRIX.md`: role and scope checks, sensitive grants, approval requests and independent decisions, delegated approver authority, audit-only append behavior, emergency access/review, export evidence, membership revocation and cross-tenant rejection. See `PERMISSION-SCHEMA-TRACEABILITY.md` for the detailed mapping and unresolved release decisions.

**Status:** Proposed reconciliation for product-owner review. No SQL, ORM migration, database mutation, or application code is included or authorized.


## Owner-approved schema decision — multi-department assignments

**Decision:** One Department Lead may manage multiple departments, but only through explicit, organization-scoped assignments. This decision was approved by the product owner on 2026-11-28.

Add the logical join entity `membership_department_assignments`.

**Proposed columns:** id UUID PK; organization_id UUID NOT NULL; membership_id UUID NOT NULL; department_id UUID NOT NULL; assignment_type VARCHAR(40) NOT NULL DEFAULT 'lead' (initial allowed value: `lead`; future values require policy approval); assigned_by_membership_id UUID NOT NULL; starts_at TIMESTAMPTZ NOT NULL; ends_at TIMESTAMPTZ NULL; revoked_at TIMESTAMPTZ NULL; revoked_by_membership_id UUID NULL; reason TEXT NULL; created_at TIMESTAMPTZ NOT NULL.

**Constraints:** UNIQUE(organization_id,id); composite tenant-safe FKs to memberships and departments; prevent duplicate active assignments for the same membership/department; CHECK ends_at IS NULL OR ends_at > starts_at; revoked_at/revoked_by must be consistently populated. Add indexes for active assignments by (organization_id,membership_id) and (organization_id,department_id). Use a partial unique index or equivalent constraint to prevent duplicate active lead assignments for the same membership and department.

**Authorization behavior:** A Department Lead's access is the union of the explicitly assigned departments, intersected with the record's classification, action permission and any sensitive-data grant. Assignment to one department does not imply access to another. A user may hold no department assignment or multiple assignments. Assignment creation, change, expiry and revocation are audited. Only an authorized organization administrator may assign or revoke a department lead assignment; the exact authority must follow the approved membership/permission policy. Revocation must take effect promptly, including API and active-session authorization checks.

This is a logical schema decision only; no migration or application code is created.


## Owner-approved decision — configurable one- or two-approver workflows

**Decision approved 2026-11-28:** Approval requirements are configurable by action type and risk classification. Standard approval-required actions require one independent authorized approver. High-risk approval-required actions require two independent authorized approvers. The requester is never eligible to approve their own request.

**Default high-risk action classes:** sensitive permission changes; removal of an administrator; critical security-setting changes; deletion or closure of designated critical records; bulk exports; and contractual/legal commitments. Organization owners may classify additional action types as high-risk through a separately authorized, audited configuration process. Financial commitments above the organization-defined approval threshold require at least one independent approver; whether a particular financial commitment also meets a high-risk/two-approver rule depends on its separately configured risk classification and limits.

**Schema implications:** `approval_requests` must capture the applied approval-policy version or immutable policy snapshot, required_approvals (1 or 2), risk_classification, action_type, target, requester membership and status. `approval_decisions` must store each distinct approver membership, outcome, reason and timestamp, with a uniqueness rule preventing duplicate decisions by the same approver for one request. A request may become approved only after the required number of distinct eligible approvals; any rejection follows the action-specific rejection rule and must prevent execution pending any permitted resubmission. The policy applied at request time must not silently change if organization settings are edited later.

**Separation of duties:** Every approver must be an active member with explicit authority for that action and scope. Neither approval slot may be filled by the requester. Two approvals must come from two distinct people/memberships; delegation cannot cause one person to satisfy both approval slots. A requester cannot approve through a delegated identity or by changing roles after submission. If the required number of eligible independent approvers is unavailable, the request remains pending.

**Still to decide before release:** exact action-specific rejection/resubmission behavior and organization-specific financial thresholds/currency basis. High-risk approvals are owner-approved to run in parallel. This decision does not authorize migrations or application code.


## Owner-approved schema decision — typed review-entry references

**Decision:** Review-entry references use typed nullable foreign-key columns with tenant-safe composite constraints. This supersedes earlier draft wording that described a generic polymorphic `reference_id` or left the choice open.

**Allowed reference targets:** `objectives`, `decisions`, `risks`, `issues`, `initiatives`, and `metric_snapshots`.

**Logical columns:** `objective_id UUID NULL`, `decision_id UUID NULL`, `risk_id UUID NULL`, `issue_id UUID NULL`, `initiative_id UUID NULL`, and `metric_snapshot_id UUID NULL`. Retain `organization_id UUID NOT NULL` on `review_entries`.

**Integrity requirements:**
- Each target table must expose `UNIQUE (organization_id, id)`.
- Each populated reference uses a composite FK from `(organization_id, <target>_id)` to the corresponding target's `(organization_id, id)`.
- A CHECK constraint enforces that no more than one of the six reference columns is non-NULL for a review entry. An entry may have no linked target.
- Use explicit, restrictive deletion behavior so referenced business history cannot silently disappear.
- Index each reference as justified by review and reporting query patterns.
- Application validation must still enforce that the selected target is valid for the entry type and that the actor is authorized; database FKs enforce existence and tenant consistency, not business authorization.

**Rationale:** Typed FKs provide database-enforced referential integrity and prevent cross-organization links. The wider table is accepted in exchange for stronger integrity and clearer schema relationships. Do not use a generic `reference_type/reference_id` pair for this relationship.

**Verification before migration approval:** Test each of the six valid references, an entry with no reference, rejection of multiple simultaneous references, rejection of nonexistent targets, rejection of cross-organization targets, and the documented delete/archive behavior.

**Status:** Owner-approved logical schema decision. Documentation only; no executable SQL, migration or application code is authorized by this decision.


## Owner-approved decision — parallel high-risk approvals

**Decision:** The two independent approvals required for high-risk approval-required actions are collected in parallel. Both eligible approvers receive the same request independently; neither approval is contingent on the other approver acting first.

**Completion rule:** The request remains pending until two distinct, authorized and eligible approver memberships have approved it. The requester cannot approve their own request. The two approval decisions must come from different people, and delegation cannot allow one person to occupy both approval positions. A single approval is insufficient for a high-risk request.

**Schema and evidence:** Preserve each decision as a separate approval-decision record linked to the same approval request, including approver membership, outcome, reason/comment and decision timestamp. Preserve the request's required approval count, risk classification and immutable policy snapshot. The request may transition to approved only when the required two affirmative decisions are recorded. Do not infer completion from notification delivery or assignment status.

**Verification:** Test that both approvers can act independently; the first approval leaves the request pending; the second distinct eligible approval completes it; duplicate or self-approval is rejected; a rejection does not count as an approval; and concurrent decisions cannot over-count the required quorum.

**Still open:** Define the exact rejection/resubmission lifecycle, including whether a rejected request is terminal or may be resubmitted as a new version/request. No migrations or application code are authorized by this decision.


## Owner-approved decision — rejection and resubmission lifecycle

**Decision:** A rejection immediately places the approval request in the terminal `rejected` state. A rejected request cannot later transition to approved, even if another approver subsequently attempts to approve it. Rejection does not erase or overwrite earlier decisions.

**Resubmission:** The requester may correct the proposal and submit a new approval request. The new request receives a new request identity and a fresh approval process, including a newly captured approval count, risk classification and immutable policy snapshot. The new request should link to the prior rejected request through an explicit `resubmits_approval_request_id` relationship (nullable, tenant-safe composite FK) so the history remains traceable. The prior request and all its decisions remain immutable historical evidence.

**Concurrency and enforcement:** Once a rejection is accepted, the request must be terminal; concurrent or later approvals must not reopen it or count toward approval. State transitions must be transactionally guarded so only decisions valid for the current pending request can affect its status. A rejection must include an attributable approver and a recorded reason/comment according to the approval workflow policy.

**Verification:** Test immediate rejection; prevention of later approval; rejection racing with an approval; resubmission creates a distinct request; the new request starts with zero decisions and the correct current policy snapshot; prior request and decisions remain readable and unchanged; and cross-organization resubmission links are rejected.

**Status:** Owner-approved logical workflow and schema requirement. Exact UI wording and any appeal/escalation path are not defined by this decision. No migrations or application code are authorized.


## Owner-approved financial approval threshold model

Each organization configures its own financial commitment approval threshold. The threshold is denominated in the organization's configured default currency.

For a commitment denominated in the organization's default currency, compare its amount directly with the configured threshold. For a commitment in another currency, normalize the amount into the organization's default currency using an exchange rate recorded for that commitment at the time it is made. Retain the original amount and currency, the normalized amount and currency, the exchange rate used, the rate timestamp, and the rate source/evidence so the decision can be reconstructed during audit. Do not overwrite the original transaction amount with the converted value.

A commitment above the configured threshold requires at least one independent authorized approver. If the commitment is also classified as high-risk, the existing two-distinct-approver rule applies. The requester cannot approve their own commitment. The applicable approval count and policy snapshot must be captured on the approval request when submitted.

The organization-specific threshold and default currency must be maintained as controlled configuration, with changes authorized and audited. Comparisons must use a documented precision/rounding rule; the exact rounding convention remains a technical specification item.

**Unresolved configuration details:** the approved model does not select an exchange-rate provider or prescribe the permitted age of a rate. Define the authoritative rate source, fallback behavior, and stale/missing-rate handling before implementation. A commitment must not silently bypass approval because a conversion rate is unavailable.

**Status:** Owner-approved logical policy and schema requirement. No migrations or application code are authorized.

## Owner-approved approval delegation policy

Approval delegations must be explicit, scoped, time-limited and auditable. Each delegation records the delegator, delegate, organization, permitted action types, applicable resource or organizational scope, start time, expiry time, creation reason and revocation metadata. A delegation cannot grant authority that the delegator does not hold and cannot expand the delegator's own scope.

Delegations become effective only within their stated validity window. They may be revoked immediately by an authorized actor; revocation must be audited and must prevent the delegation from authorizing subsequent decisions. Expired or revoked delegations cannot authorize new approvals. Existing approval decisions remain attributable to the person who actually made them and retain the delegation context used at decision time.

Delegation must never permit a requester to approve their own request. For high-risk actions requiring two distinct independent approvers, one person cannot fill both approval slots, whether acting directly or through delegation. Delegation cannot be chained or re-delegated unless a separate policy explicitly authorizes that behavior; the initial implementation must not assume such permission.

**Verification:** Test scope boundaries, start and expiry enforcement, immediate revocation, unauthorized scope expansion, self-approval prevention, distinct-approver enforcement under delegation, and audit attribution. Delegation changes must not retroactively alter completed decisions.

**Status:** Owner-approved logical policy and schema requirement. No migrations or application code are authorized.

## Owner-approved emergency access review deadline

Every emergency access request must record a specific reason, the requested and approved scope, the activating membership, activation time, and an automatic expiry. Emergency access must be limited to the approved scope and duration; it must not become standing access.

Every emergency access event must receive an independent review within 24 hours of activation. The reviewer must be distinct from the person who activated the emergency access and must have the appropriate review authority. The review records the reviewer, review time, outcome, findings and any required follow-up. Failure to complete the review within 24 hours triggers an alert to the designated security authority for escalation. The missed deadline does not erase the review obligation.

Emergency access activation, use, expiry, revocation, review and escalation must be recorded in the protected audit trail. Review must assess whether the reason and scope were justified, whether access remained within scope and duration, and whether follow-up action is required.

**Verification:** Test mandatory reason and scope, automatic expiry, access termination at expiry, reviewer independence, review completion within 24 hours, overdue alerting/escalation, and immutable audit evidence. The exact emergency access maximum duration and escalation recipient configuration remain separate configuration details to define before implementation.

**Status:** Owner-approved logical policy and schema requirement. No migrations or application code are authorized.

## Owner-approved membership suspension and removal lifecycle

Suspension and removal are separate membership lifecycle actions. **Suspension** temporarily disables the member's access while retaining the active membership record and its historical relationships. An authorized administrator may restore a suspended membership; restoration must be explicitly recorded and audited. While suspended, the member cannot use organization access, including existing sessions or tokens.

**Removal** ends the person's active membership in the organization. Removal must revoke active sessions, tokens, credentials and access grants associated with that membership, including cached authorization state. Removal does not delete the membership's historical record, audit events, approvals, assignments or attributable work. Those records remain available under the applicable retention and access policies.

Both actions require an attributable actor, reason, timestamp and audit event. Critical or sensitive membership removals must use the existing independent approval policy where the action is classified as approval-required. A later return to the organization must create a new membership identity linked to the prior membership for lifecycle history; it must not reactivate or rewrite the removed membership record. Tenant boundaries and historical attribution must be preserved.

**Verification:** Test suspension blocks sessions/tokens and access; authorized restoration is audited; removal revokes sessions, tokens, grants and cached authorization; historical records remain intact; approval is enforced for designated sensitive removals; and rejoining creates a distinct linked membership without rewriting history.

**Status:** Owner-approved logical policy and schema requirement. No migrations or application code are authorized.

## Owner-approved audit retention and tamper-evidence policy

Audit events are append-only and immutable. Application roles, including Founder and administrative roles, must not update or delete historical audit events. Enforce this at the database boundary as well as in application authorization: runtime roles must not own the audit tables or have privileges that bypass the protections, and database-level controls must reject mutation/deletion attempts. Preserve attribution, event time, organization scope and integrity metadata.

Audit retention periods must be configurable under an authorized organization retention policy and must comply with applicable legal, regulatory and contractual requirements. Retention configuration changes must be authorized and audited. A legal hold or investigation hold suspends scheduled disposal for the affected evidence. Before any authorized disposal after the applicable retention period, preserve the evidence required by law, contract, policy or an active hold. Disposal must be controlled, attributable, narrowly scoped and itself audited; no role may silently erase historical evidence.

Critical audit events must be copied to an external tamper-evident archive protected separately from the primary application database. The archive must support integrity verification and controlled access. Archive creation, verification, retention changes, restoration and any authorized disposal must themselves produce audit evidence. External archiving is a defense-in-depth control and does not replace primary-store immutability.

**Verification:** Test application and database-role update/delete denial; role ownership and privilege boundaries; retention configuration authorization; legal/investigation hold behavior; preservation before disposal; audit of archive and disposal operations; and integrity verification of archived critical events.

**Unresolved implementation details:** exact retention durations by event class, jurisdiction-specific schedules, archive technology/provider, archive verification cadence and approved disposal authority must be defined before implementation. No migrations or application code are authorized.

## Owner-approved sensitive-data access grant policy

Sensitive or confidential records require an explicit, active access grant in addition to the actor's ordinary role, membership, department assignment and action permissions. Founder status, administrator status or Department Lead assignment does not by itself authorize access to confidential or restricted records.

### Logical access-grant record

The proposed `access_grants` entity must capture:
- `id`, `organization_id`, and the subject `membership_id`.
- Resource scope: resource type and either a specific resource identifier, an approved resource class, or both where the policy permits.
- Explicit permitted action(s), using the product's controlled action vocabulary.
- Granting actor membership, mandatory reason/justification, and grant creation timestamp.
- `starts_at`, `expires_at`, and nullable revocation timestamp, revoking actor membership and revocation reason.
- Status/effective-state information sufficient to distinguish scheduled, active, expired and revoked grants without rewriting historical grant events.

Use tenant-safe composite foreign keys for organization, subject membership and granting/revoking memberships. Enforce valid time windows and prevent duplicate/conflicting active grants where appropriate. A grant must be scoped to the minimum resource and action set needed. Wildcard or organization-wide grants must not be inferred; any such exceptional scope requires separately authorized policy.

### Authorization and audit behavior

At every protected read or action, the server must verify active membership, ordinary role/action permission, resource tenant, classification, and a matching grant that is active at the time of access and covers the exact resource and action. Deny by default when the grant is absent, expired, revoked, out of scope or invalid. Re-check authorization on each request; do not rely on stale client state or cached grants after revocation.

Authorized revocation takes effect immediately for subsequent authorization checks and must invalidate relevant cached authorization state. Grant creation, modification, activation, use/access decisions, expiry and revocation must produce attributable append-only audit evidence. Record the actor, subject, resource scope, action, decision, reason where applicable, timestamp and correlation/request identifier. Do not log secret values or unnecessary sensitive content.

**Verification:** Test absent, scheduled, active, expired and revoked grants; exact resource/action scope; least-privilege denial; cross-tenant references; unauthorized grant creation/revocation; immediate revocation including caches/sessions where relevant; and audit coverage for grant lifecycle and protected access decisions.

**Status:** Owner-approved logical schema and authorization policy. Resource-class taxonomy, action vocabulary, maximum grant duration and any exceptional broad-scope process remain implementation details to define before migration approval. No migrations or application code are authorized.

## Owner-approved data classification policy

Founder OS uses four organization-wide data classification levels:

1. **Public** — information explicitly approved for public disclosure. Access may be public where the organization has authorized publication; classification alone does not publish information.
2. **Internal** — ordinary non-public operational information available only to authenticated, active organization members with the applicable role/action permission and tenant scope.
3. **Confidential** — sensitive business or personal information, including financial reports, employee records and contracts. Access requires ordinary role/action authorization **and** an explicit active `access_grants` record covering the subject, resource and requested action.
4. **Restricted** — the highest-sensitivity information, such as security credentials, critical legal evidence and highly sensitive personal data. Access requires ordinary authorization and an explicit, narrowly scoped active grant, with stronger monitoring and approval controls. Granting access to Restricted data must itself follow the configured independent approval policy where designated by the organization; access and administrative changes must be audited.

Classification is attached to records/resources and must be enforced server-side on every read, export and action. Access is denied by default when classification is missing or invalid, the actor lacks ordinary permission, the grant is absent/expired/revoked/out of scope, or tenant validation fails. A person's Founder, administrator or Department Lead status does not by itself override classification or create a grant. Public classification does not bypass tenant isolation or authorize access to unpublished/private tenant records.

Classification changes require an authorized actor, a recorded reason and an audit event. Downgrading a classification must not be used to bypass access controls; apply the organization's approval rules to sensitive downgrades and preserve the prior classification in audit history. Exports inherit the source classification and remain subject to export permissions, approvals and audit requirements. Do not place secrets or unnecessary sensitive payloads in audit logs.

**Verification:** Test each level across reads, writes, exports and actions; missing/invalid classification; absent, expired and revoked grants; cross-tenant attempts; role-only access to Confidential/Restricted records; unauthorized classification changes; attempted downgrade bypass; and Restricted-data monitoring/approval evidence.

**Status:** Owner-approved classification model and access policy. Exact resource taxonomy, Restricted-data approval triggers, classification ownership and retention mapping remain to be finalized before migration approval. No migrations or application code are authorized.

## Owner-approved classification ownership and change policy

Each department designates an authorized **Data Classification Owner** for the records and resources within its responsibility. The record creator assigns an initial classification using the approved classification rules; creation does not confer authority to override those rules. The designated Classification Owner may review a classification and raise its sensitivity where justified.

Lowering a record from Confidential or Restricted requires an independent authorized approval under the configured approval policy. The requester cannot approve their own downgrade. Until approval is complete, the existing higher classification remains effective. A downgrade must never be used to bypass access grants, tenant isolation or other controls.

Every classification change records the actor, reason, previous classification, new classification and timestamp in append-only audit evidence. Classification ownership assignments and changes are themselves authorized and audited. If a record has no valid classification, treat it as Internal for access control and deny public disclosure; it cannot be treated as Public until explicitly approved. Where classification is disputed or ownership is unclear, retain the more protective classification pending review.

**Verification:** Test creator assignment against classification rules; owner review and upward classification; independent approval for Confidential/Restricted downgrades; requester self-approval denial; no downgrade before approval; audit completeness; owner assignment changes; unclassified-record fail-safe behavior; and dispute handling.

**Status:** Owner-approved classification ownership and lifecycle policy. Department owner designation workflow, escalation owner for disputed classifications and detailed role mapping remain to be defined before migration approval. No migrations or application code are authorized.

## Owner-approved classification dispute resolution

A classification dispute is first reviewed by the responsible department's designated Data Classification Owner. If the dispute remains unresolved, it is escalated to the designated Founder OS Security Authority, who makes the final internal classification decision within the organization's governance policy. The Security Authority must be independent of the disputed classification change/request where practicable and must not approve their own approval-required action.

While a dispute is open, the more protective of the disputed classifications remains effective. No downgrade, publication or access expansion may take effect while the dispute is pending. The final decision records the dispute, relevant prior and proposed classifications, reviewer/decision-maker, reasoning, decision timestamp and any follow-up actions in append-only audit evidence. The decision-maker must have explicitly assigned authority; Founder or administrator status alone does not substitute for that designation. Reassignment or changes to the designated Security Authority are authorized and audited.

**Verification:** Test owner-first review, escalation when unresolved, Security Authority authorization, independence/self-approval constraints, protective classification during dispute, no premature downgrade/publication/access expansion, final decision audit completeness and authority reassignment.

**Status:** Owner-approved internal dispute-resolution policy. The designated Security Authority role/appointment, backup coverage, response deadline and external/legal appeal path remain to be defined before migration approval. No migrations or application code are authorized.

## Owner-approved Security Authority appointment policy

The Founder appoints the primary Founder OS Security Authority. The appointment must be explicit, scoped to the Security Authority responsibilities, recorded with its effective date and appointing actor, and preserved in append-only audit history. A separate authorized backup Security Authority must also be appointed to provide continuity when the primary is unavailable or conflicted. The backup's scope and activation conditions must be documented; backup status does not create broader access or approval authority than expressly assigned.

The Security Authority and backup cannot approve their own approval-required actions. Appointment, replacement, scope changes and revocation must follow the applicable independent approval requirements, be attributable and reasoned, and be audited. The Founder may initiate/authorize the appointment within the Founder governance policy, but cannot bypass required independent approval or conflict-of-interest controls. Historical appointment records must remain available after replacement or revocation.

**Verification:** Test explicit primary and backup designation; scope and effective dates; authorized appointment/replacement/revocation; required independent approval; conflict/self-approval denial; backup activation and deactivation; no authority escalation through backup status; and complete historical audit attribution.

**Status:** Owner-approved appointment policy. Backup activation triggers, maximum appointment duration/review cadence and exact approval routing for appointment changes remain to be defined before migration approval. No migrations or application code are authorized.

## Owner-approved Security Authority review schedule

Review the primary and backup Security Authority appointments at least every six months. Conduct an immediate out-of-cycle review when either appointee leaves the organization, changes role or scope, becomes conflicted, is suspended, or otherwise may no longer be eligible. The review confirms continued eligibility, independence, assigned scope, backup coverage and current appointment status.

An expired or revoked appointment cannot authorize a decision or approval. Any replacement or scope change follows the approved appointment lifecycle and applicable independent approval rules. Record each scheduled or triggered review, reviewer, review date, outcome, findings and follow-up actions in append-only audit evidence. If a review is overdue, flag and escalate it to the designated governance authority; do not silently extend an appointment.

**Verification:** Six-month review due dates; immediate event-triggered reviews; expired/revoked appointment denial; no implicit extension; reviewer/outcome audit evidence; overdue escalation; and replacement/scope-change approval.

**Status:** Owner-approved review schedule. Exact overdue escalation recipient and grace/escalation timing remain to be defined before migration approval. No migrations or application code are authorized.

## Owner-approved Security Authority overdue-review escalation schedule

When a scheduled or event-triggered review of the primary or backup Security Authority appointment becomes overdue, notify the primary Security Authority immediately at the point the review is marked overdue. If the review remains incomplete for 24 hours after becoming overdue, notify the backup Security Authority. If it remains incomplete for 48 hours after becoming overdue, escalate the overdue review to the Founder.

The review obligation remains open until the required review is completed and recorded; sending a notification or escalation does not satisfy or close the review. Record each overdue state, notification, escalation, recipient, timestamp and delivery/result status in append-only audit evidence. Preserve the underlying review due date, appointment being reviewed and outstanding status throughout the escalation process.

**Verification:** Test immediate primary notification at the overdue threshold; backup notification at 24 hours; Founder escalation at 48 hours; no closure from notification alone; continued open status until review completion; accurate recipient/timestamp/status audit evidence; duplicate-safe escalation processing; and handling of a review completed before a later escalation threshold.

**Status:** Owner-approved escalation schedule. The escalation clock is measured from the time the review becomes overdue. No migrations or application code are authorized.


## Owner-approved maximum emergency-access duration

Emergency access must expire automatically no later than **4 hours after activation**. The four-hour limit is the maximum duration of one emergency-access activation, not a default entitlement to use the full period. Access must be scoped to the minimum resources and actions necessary and may be revoked earlier as soon as the emergency need ends.

Any continuation beyond the four-hour limit requires a new, independently authorized approval before the original access expires. An extension must record its justification and defined scope and must not be treated as an automatic renewal. The requester/activator cannot approve their own extension, and existing independence, approval-cardinality and delegation restrictions continue to apply.

The independent post-activation review remains due within **24 hours of activation**, even when emergency access has already expired or been revoked. Expiry or revocation does not satisfy, cancel or reset that review obligation. Record activation, scope, reason, expiry, early revocation, extension request and decision, and the independent review in append-only audit evidence.

**Verification:** Test automatic expiry at four hours; expiry earlier than four hours when revoked; no access after expiry; extension denied without a new independent approval; extension scope/reason and decision recorded; no self-approval or approval-rule bypass; the 24-hour review remains due after expiry/revocation; and complete immutable audit evidence. No migrations or application code are authorized.

**Status:** Owner-approved maximum emergency-access duration. Four hours is the maximum per activation; any extension requires a new independent approval. No migrations or application code are authorized.


## Owner-approved maximum access-grant durations

Access grants for classified records have the following maximum durations:

- **Confidential:** a grant may remain active for no more than **30 days** from its effective start time.
- **Restricted:** a grant may remain active for no more than **24 hours** from its effective start time.

A grant must expire automatically at its end time. Renewal is not automatic: it requires a fresh authorization, a newly recorded justification and scope, and a new expiry within the applicable maximum duration. Early revocation is permitted at any time by an authorized actor. Expiry or revocation must promptly remove the grant's authorization effect, including from cached authorization decisions and active access paths; a grant must never continue to authorize access after its effective end or revocation.

Every grant creation, authorization decision, activation, renewal, access decision/use, expiry and revocation must be attributable and recorded in append-only audit evidence. The grant's subject, resource/scope, permitted actions, classification, grantor/authorizer, reason, effective start, expiry and revocation metadata must remain available for audit. Department assignment or role membership alone does not extend a grant or bypass these limits.

**Verification:** Test Confidential grants cannot exceed 30 days; Restricted grants cannot exceed 24 hours; automatic expiry; no access after expiry; fresh authorization and new justification for renewal; early revocation; prompt invalidation of sessions/caches or other authorization state; no role-based bypass; and complete immutable evidence for grant lifecycle and access decisions. No migrations or application code are authorized.

**Status:** Owner-approved maximum access-grant durations: 30 days for Confidential and 24 hours for Restricted. Renewal requires fresh authorization. No migrations or application code are authorized.


## Owner-approved sensitive access-grant authorization model

Sensitive access grants must be authorized according to classification, departmental scope and separation of duties:

- A Department Classification Owner may authorize grants only within the department(s) and authority explicitly assigned to that owner. The owner may also submit or sponsor a grant request; authorization must still satisfy the independence rules below.
- Every **Restricted**-data grant requires approval by an independent, authorized Founder OS Security Authority. The requester and grant subject cannot approve their own request. The Security Authority must also be distinct from the requester; if the assigned authority is conflicted or unavailable, the request remains pending until an eligible independent authority can decide it.
- A grant spanning departments requires authorization from the Classification Owner of each receiving department, limited to that department's data and scope. Approval by one department owner does not authorize access to another department's records.
- All grants remain subject to the approved maximum durations (30 days for Confidential and 24 hours for Restricted), least-privilege scope, reason, effective dates, immediate revocation and complete append-only audit evidence. A grant cannot exceed the authorizer's own authority or bypass tenant, role/action, classification or approval controls.

**Verification:** Test department-owner authority is limited to assigned departments; Restricted grants require independent Security Authority approval; requester self-approval is rejected; conflicted/unavailable authorities do not cause automatic approval; cross-department grants require each receiving department owner's authorization; no approval expands the scope beyond the approving owner's authority; and duration, revocation and audit controls remain enforced. No migrations or application code are authorized.

**Status:** Owner-approved sensitive access-grant authorization model. No migrations or application code are authorized.


## Owner-approved consolidated governance decisions

This section records the owner's consolidated approval of the seven governance areas below. It supplements and, where an earlier paragraph labels one of these exact details unresolved, supersedes that earlier open-item statement. Previously approved controls remain in force unless this section expressly adds detail; it does not authorize executable migrations or application code.

### 1. Emergency-access activation authority

Any active organization member may submit an emergency-access request stating the emergency reason, requested resources/actions, scope and duration. The primary Founder OS Security Authority may activate a valid emergency request when eligible and not conflicted. If the primary is unavailable or conflicted, the designated backup may activate it within the backup's explicitly assigned scope. If both primary and backup are unavailable or conflicted, the Founder may act as the documented fallback activator, but Founder status does not confer unrestricted access or waive tenant isolation, least privilege, classification controls, independent approval requirements or conflict-of-interest rules. An activator must not be the requester or the subject of the emergency grant, and must not conduct the independent post-activation review. If no eligible activator is available, the request remains pending; no automatic activation occurs. Every activation remains limited to four hours maximum, is revocable earlier, and triggers the independent review within 24 hours of activation. Activation, fallback use, reason, scope, identity, timing and outcome must be audited.

### 2. Foreign-exchange evidence and approval

Use an organization-configurable, reputable exchange-rate provider. At the commitment/approval point, retain the original amount and currency, normalized amount and organization default currency, exchange rate, rate timestamp, provider/source evidence and applicable conversion/rounding policy. A rate used for approval must be no older than 24 hours at the relevant commitment time. If a valid rate is unavailable or stale, block the approval/commitment flow; never silently bypass or understate the approval threshold. Manual exchange-rate overrides require independent authorization and a recorded reason and evidence. Apply the recognized minor-unit precision for each currency and a deterministic, documented rounding policy; retain the policy/version used so the calculation is reproducible. Existing organization-specific financial thresholds and approval cardinality remain authoritative: above-threshold commitments require at least one independent approver, and two if also classified high-risk.

### 3. Audit retention, archive and disposal

The approved baseline retention periods are **7 years** for security, financial, legal and critical approval audit records, and **3 years** for ordinary operational audit records. These are minimum baseline periods for the relevant classes; a longer applicable legal, regulatory, contractual, investigation or organization policy requirement takes precedence. Legal or investigation holds suspend disposal for affected evidence. No disposal may occur until the applicable retention period has elapsed and all preservation obligations/holds have been checked. Critical audit records must be copied to a separately protected external tamper-evident archive, with integrity verification performed at least daily and failures recorded and escalated. Disposal requires authorization by both the designated Legal Authority and designated Security Authority, with each acting independently and neither approving their own disposal request; all scope, evidence, approvals, execution and outcome are audited. Disposal must never remove evidence subject to an active hold or a longer preservation obligation. The baseline does not weaken append-only primary-store protections.

### 4. Resource classification and permission action vocabulary

Use the standard action vocabulary **read, create, update, delete, export, share, approve, administer**. Authorization must still check tenant, active membership, role/action permission, resource scope, classification and any required active grant. Classification categories include Confidential (including financial, employee, contractual and sensitive customer records) and Restricted (including security credentials, critical legal evidence and highly sensitive personal data), alongside the already approved Public and Internal levels. Classification alone never publishes a resource or bypasses tenant isolation. Restricted broad-scope access is prohibited by default. An exceptional broad-scope Restricted grant requires two distinct independent authorized approvers, one of whom must be the Security Authority, plus authorization from each affected receiving department's Classification Owner. The requester cannot approve; one person cannot fill both approval slots; the grant remains narrowly scoped, reasoned, time-limited and audited. Existing 24-hour Restricted and 30-day Confidential maximum grant durations continue to apply.

### 5. Department classification ownership and disputes

Each department must have one designated primary Data Classification Owner and one designated backup. Each designation is explicitly scoped to the department, has an effective period, is authorized and audited, and preserves appointment history. The backup may act only when the primary is unavailable, conflicted or no longer eligible, and only within the recorded scope. The responsible department's Classification Owner reviews classification disputes first. If a dispute remains unresolved after **two business days**, escalate it to the Founder OS Security Authority for a final internal decision under governance policy. The more protective classification remains effective throughout the dispute; no downgrade, publication or access expansion takes effect while it is open. The Security Authority must have active, explicitly assigned authority and must not approve their own approval-required action. Record dispute timing, parties, evidence, decision and follow-up in append-only audit evidence.

### 6. Security Authority appointment term and backup activation

The primary and backup Security Authority appointments each have a maximum term of **one year**, with a recorded start and expiry date. Their existing review at least every six months and immediate event-triggered reviews remain mandatory. The backup assumes the primary's delegated Security Authority functions only when the primary is unavailable, conflicted or no longer eligible, and only within the backup's recorded scope. An appointment expires at its end date unless a new appointment is completed through the approved appointment process; no silent or automatic extension is permitted. Founder appointment authority remains subject to the previously approved independent approval, conflict-of-interest and audit requirements. Historical appointments and all activation, replacement, renewal, scope-change and revocation events are preserved.

### 7. Governance escalation and recordkeeping

The already approved immediate / 24-hour / 48-hour escalation schedule for overdue Security Authority appointment reviews remains in force. The two-business-day classification-dispute escalation deadline above is separate and does not replace that schedule. Emergency-access review remains due within 24 hours of activation regardless of earlier expiry or revocation. All appointments, disputes, exchange-rate evidence, approval decisions, archive verification, holds, disposal actions, emergency activations and escalations must be attributable and retained under the approved audit policy.

**Verification requirements:** test primary/backup/Founder emergency activation fallbacks and conflicts; requester/subject/activator/reviewer separation; four-hour expiry and 24-hour independent review; 24-hour FX freshness, blocked stale/missing rates, independently approved overrides and reproducible currency rounding; seven-/three-year retention with longer-rule precedence and legal holds; daily archive integrity verification and dual-authority disposal; action vocabulary and Restricted broad-scope two-person approval plus each receiving department owner's authorization; primary/backup department owner scope; two-business-day dispute escalation; one-year Security Authority appointment expiry, six-month reviews and no silent renewal; and complete append-only audit evidence. No migrations or application code are authorized.

**Status:** Owner-approved consolidated governance decisions. These decisions complete the seven areas in this approval package; implementation-specific provider selection, technical archive product and other non-policy engineering choices remain subject to technical design review. No migrations or application code are authorized.

## Comprehensive audit reconciliation — approved governance and remaining schema coverage

This audit reconciliation supersedes earlier statements in this document that describe the now-approved financial FX age/fallback/rounding rules, audit retention durations/archive cadence/disposal authority, resource taxonomy/action vocabulary/grant durations, department Classification Owner coverage/dispute deadline, Security Authority appointment term/backup activation, emergency activation fallback, and appointment-review escalation schedule as unresolved. The later owner-approved sections in this document are authoritative for those policy decisions.

### Logical schema coverage required before migration design is frozen

The following logical records and relationships must be represented in the final field-level schema. Names below are proposed design names, not approved physical table names:

- Department Classification Owner appointments: a department-scoped primary and backup assignment, with membership references, role (primary/backup), scope, effective start/end, appointment/revocation actor, reason and audit history. Do not reuse membership_department_assignments, which represents Department Lead department scope rather than classification-owner authority.
- Security Authority appointments: explicit primary and backup appointment records with scope, start/expiry (maximum one year), appointing actor, current status, review dates/outcomes, activation conditions for backup and historical replacement/revocation. Six-month and event-triggered reviews must be represented.
- Emergency-access activation: retain requester, subject, activator, activation authority path (primary, backup or Founder fallback), reason, incident context, approved resource/action scope, activation/expiry/revocation times and independent reviewer. Preserve the four-hour maximum and 24-hour review obligation.
- Financial approval and FX evidence: organization-scoped threshold/default-currency policy and immutable per-request conversion evidence: original amount/currency, normalized amount/currency, rate, timestamp, provider/source, policy snapshot and deterministic currency precision/rounding rule. Manual override requires independent approval and attributable evidence. Missing/stale rates block the approval/commitment flow.
- Audit retention and holds: versioned retention-policy records by event class, legal/investigation holds with scope and lifecycle, archive verification events, and controlled disposal requests/decisions/execution evidence. Critical event archive verification is at least daily. Disposal requires separate independent authorization by the designated Legal Authority and Security Authority.
- Export evidence: a dedicated export_jobs table (or equivalent export-job/artifact lifecycle entity) is required for generated files, including requester, organization, scope/classification, purpose, approval linkage where required, private storage metadata/checksum, expiry, access/download events and disposal. audit_events alone is not a sufficient artifact lifecycle model.
- Approval links: approval requests and decisions must link to sensitive-grant approvals, Restricted broad-scope exceptions, manual FX overrides, Security/Classification Owner appointments where approval-required, and audit disposal. Preserve the required approval count and immutable policy snapshot.

All new tenant-owned records must follow the composite tenant-safe key/FK pattern and membership-scoped actor references. Authorization must enforce the approved action vocabulary: read, create, update, delete, export, share, approve and administer; classification, scope, grant validity and separation of duties.

### Remaining policy or implementation decisions — not silently assumed

- The Legal Authority appointment policy is now owner-approved and documented: Founder-appointed primary and separate backup, explicit scope, maximum one-year terms, six-month reviews, independent approval of appointment changes and no self-approval. Audit disposal remains disabled until both validly appointed authorities and the required independent dual-approval path are operational. Jurisdiction-specific compliance obligations are now governed by the owner-approved compliance policy addendum; additional customer countries and provider selections remain deployment decisions.
- The appointing authority and detailed lifecycle for department Classification Owner assignments need a final designation workflow. Their primary/backup roles and scope are approved, but the appointment process must be explicitly mapped.
- The exact FX provider remains a provider-selection decision. Whichever provider is selected must meet the approved 24-hour freshness rule and provide reproducible source evidence.
- Jurisdiction-specific retention/privacy/data-residency obligations and any periods longer than the approved 7-year/3-year baseline require legal review before production.
- Exact export artifact retention/expiry periods and the technical archive provider remain to be selected.

**Status:** Comprehensive documentation audit addendum. It reconciles approved policy with logical schema coverage and records remaining decisions. No executable SQL, migrations or application code are authorized.


## Owner-approved Legal Authority appointment policy

The owner has approved the Legal Authority appointment model. The Founder appoints a primary Legal Authority and a separate backup Legal Authority. Each appointment is explicitly scoped, has a maximum term of one year, records its start and expiry dates, and is reviewed at least every six months. Appointment, replacement, renewal, scope change, activation and revocation events must be attributable and audited. No appointment silently renews.

The backup may act only when the primary is unavailable, conflicted or no longer eligible, and only within the backup's recorded scope. The Legal Authority cannot approve their own appointment, their own appointment change, or their own audit-disposal request. Appointment changes require independent approval under the applicable approval policy; the Founder’s appointment role does not waive separation-of-duties rules.

Audit disposal requires two separate, independent approvals: one from the currently appointed, eligible Legal Authority and one from the currently appointed, eligible Security Authority. Neither may approve their own disposal request, and the same person cannot satisfy both authority approvals. If either authority is unavailable, conflicted, expired or otherwise ineligible, disposal remains pending and no disposal may proceed. Existing retention periods, legal/investigation holds, preservation duties, append-only audit controls and disposal evidence requirements remain in force.

Logical schema coverage must include primary/backup Legal Authority appointments, explicit scope, appointing actor, effective dates, maximum one-year expiry, status, review history, activation conditions, replacement/revocation history and links from disposal requests to the two distinct approval decisions. These are logical requirements only; no physical table or migration is created by this approval.


## Owner-approved Department Classification Owner appointment policy

Each department must have one primary and one separate backup Data Classification Owner. The Founder appoints both for that department. Each appointment is explicitly scoped to its assigned department, records the appointed membership, appointing actor, reason, effective start and expiry, status and history, and lasts no more than one year. Both appointments are reviewed at least every six months. No appointment silently renews; an expired appointment cannot authorize classification decisions.

The backup may act only when the primary is unavailable, conflicted or ineligible, and only within the same recorded departmental scope. Appointment, renewal, replacement, scope change, backup activation and revocation require independent approval under the applicable approval policy and must be audited. Neither owner may approve their own appointment or an approval-required classification downgrade they requested. Existing rules remain in force: the department owner reviews classification disputes first; unresolved disputes escalate to the Security Authority after two business days; the more protective classification remains while a dispute is open; lowering Confidential or Restricted classification requires independent approval.

Logical schema coverage must include department-scoped primary/backup assignments, appointment actor, effective dates, maximum one-year expiry, status, six-month review history, backup activation trigger and history, replacement/revocation history and attributable approval decisions. These are logical requirements only; this approval does not create physical tables or migrations.



## Owner-approved jurisdiction-aware compliance policy V1.0

**Status:** Owner-approved architecture and governance requirements. This policy is a design baseline, not a legal opinion, regulatory filing, certification or production compliance attestation. Obtain qualified privacy/legal review for each deployment and material change.

### 1. Jurisdiction and accountability register
- Maintain a versioned compliance register for each organization. Record countries of establishment and operation, customer/data-subject locations, applicable laws and regulator, effective dates, review dates, legal-source references, registration assessments, privacy contact and approval history.
- For each processing activity, record the relevant controller, joint-controller or processor role, purposes, categories of data and data subjects, lawful basis, recipients, subprocessors, retention schedule and applicable jurisdictions. Do not assume one role applies to every activity.
- Maintain jurisdiction-specific obligations as configurable, effective-dated rules. A country entry alone does not establish compliance; obligations require assessment, accountable ownership, evidence and review.
- Kenya is the initial baseline. Additional countries must be explicitly identified and assessed before enabling customer operations or processing subject to their laws.

### 2. Kenya baseline
- Design for the Kenya Data Protection Act, 2019 and applicable subsidiary instruments, including the Data Protection (General) Regulations, Registration Regulations and Complaints Handling and Enforcement Regulations, as amended or replaced.
- Support documented lawful basis and purpose for each processing activity; transparency; purpose limitation; data minimisation; accuracy; storage limitation; security safeguards; controller/processor accountability; and data-subject rights.
- Support controller/processor registration applicability assessments, written data-processing arrangements, subprocessor oversight, Data Protection Officer designation where required, and Data Protection Impact Assessments where legally required or indicated by risk.
- Support personal-data breach assessment, evidence preservation, escalation and jurisdiction-specific notification workflows and deadlines. Do not hard-code one global notification deadline.
- Treat sensitive personal data and other specially protected categories according to the applicable law and stricter approved classification controls.

### 3. Data residency and international transfers
- Distinguish physical storage location from cross-border transfer or remote access. Inventory primary databases, replicas, backups, disaster-recovery copies, object storage, support access, subprocessors and onward recipients.
- Before enabling a transfer, record origin and destination, recipient, purpose, data categories, controller/processor roles, applicable legal mechanism, safeguards, contractual terms, onward-transfer limits, assessment, approval and review/expiry date.
- Block a transfer or cross-border access when required legal basis, safeguards, contractual controls or approvals are missing, expired or invalid. Fail closed; do not infer adequacy from provider location or contract presence alone.
- Support jurisdiction-specific localization and in-country storage requirements when they apply. For Kenya, assess the Data Protection Act's section 50 provisions and applicable transfer conditions; do not interpret them as a blanket requirement that all personal data must always be stored in Kenya.

### 4. Data-subject rights
- Provide a tracked workflow for access/information, correction/rectification, erasure, objection, restriction, portability, consent withdrawal where consent is the basis, and authorised representative requests, as applicable in the relevant jurisdiction.
- Record request identity and verification, representative authority where relevant, jurisdiction, controller, request type, received/validated/due dates, applicable statutory deadline, affected systems and subprocessors, decision, permitted exceptions, response, evidence and appeal/escalation.
- Calculate deadlines from the applicable jurisdiction and request type using versioned rules. Do not use a single global deadline. Escalate approaching and overdue deadlines and preserve proof of response.
- Coordinate search, correction, export, restriction and deletion across production systems, integrations, exports and backups according to the applicable law and documented technical limits.

### 5. Retention, deletion and anonymisation
- Every record category and processing activity must map to an approved, purpose-based retention schedule with jurisdiction, legal basis, start event, duration or review trigger, disposal method, owner and legal-source/evidence reference.
- The previously approved internal defaults remain: seven years for security, financial, legal and critical approval records, and three years for ordinary operational audit records. They are not blanket legal mandates or permission to retain personal data beyond necessity. Apply them only where a documented lawful purpose and applicable law/contract support them; a stricter applicable legal requirement or shorter lawful necessity period takes precedence.
- Where obligations conflict or the lawful period is uncertain, restrict access, suspend routine disposal only where justified, and escalate for qualified legal review. Do not silently extend retention.
- At expiry, delete or irreversibly anonymise data when legally permissible; record execution and verification. Define schedules for primary stores, replicas, object storage, exports, logs and backups, including backup expiry and restoration/re-deletion controls.
- Keep deletion evidence proportionate and avoid retaining the personal data that was supposed to be erased merely to prove deletion. Where law requires preservation, document the exception and scope.

### 6. Legal holds and investigations
- Support holds arising from court orders, regulatory investigations, litigation, credible anticipated claims or other documented legal preservation duties.
- Each hold records issuing authority, case/reference, legal basis, issuer and independent reviewer, scope, custodians, systems, data categories, relevant date range, activation, review cadence, affected retention schedules and release authority.
- Preserve only evidence within the hold's lawful scope; restrict access and audit searches, access, copies, exports, disclosures, changes and release. Preserve integrity, provenance and chain-of-custody evidence.
- Holds suspend disposal only for in-scope records. Review periodically, record scope changes and release promptly when no longer justified. After release, resume the applicable retention schedule and dispose of expired data where lawful.
- Regulatory disclosures and investigations require recorded authority, scope, recipient, legal basis, approvals and evidence of what was disclosed.

### 7. Logical data and workflow requirements
- Add logical capabilities for `compliance_jurisdictions`, `compliance_obligations`, `processing_activities`, `data_residency_policies`, `cross_border_transfers`, `data_subject_requests`, `retention_schedules`, `deletion_jobs`, `legal_holds` and `compliance_reviews`. These are logical design requirements; exact physical tables, fields and relationships remain subject to field-level schema review.
- Model effective dates, status, version/snapshot, accountable membership, approver, reason, legal source, evidence references and audit timestamps where applicable. Tenant-owned records require tenant-safe composite foreign keys and membership-scoped actor references.
- Integrate with existing `access_grants`, classification, approval, export, audit-retention, archive-verification and audit-disposal controls. Compliance workflows do not bypass existing approval cardinality, separation of duties, restricted access or immutable audit rules.
- Provide APIs/jobs for jurisdiction configuration, processing inventories, transfer assessments, rights requests, retention review, deletion execution/verification, hold lifecycle, deadline alerts and compliance evidence exports. Exact route and payload contracts remain for API design review.

### 8. Governance, precedence and release gates
- Organization administrators may not self-declare legal compliance. Jurisdictional obligations and material changes require designated accountable review and recorded approval; legal interpretation must be confirmed by qualified counsel where necessary.
- Where multiple laws apply, assess them together and apply the obligations relevant to the processing. Where requirements conflict, do not automatically choose the least restrictive rule; restrict the affected processing and obtain legal review.
- Before production, complete country-by-country legal review, controller/processor role mapping, transfer assessments, privacy notices and processing terms, registration/DPO assessments, DPIAs where required, breach-response procedures, rights-request testing, retention schedules, hold/release tests and provider/subprocessor review.
- Record unresolved legal questions as release blockers for the affected processing, not as silently accepted defaults. This policy does not certify Founder OS or its customers as compliant.

### 9. Approved baseline sources
- Kenya Data Protection Act, 2019, including sections addressing principles, rights, retention, transfers and localization: https://new.kenyalaw.org/ (use the current consolidated official text).
- Data Protection (General) Regulations, 2021; Data Protection (Registration of Data Controllers and Data Processors) Regulations, 2021; and Data Protection (Complaints Handling and Enforcement Procedures) Regulations, 2021: verify current official versions and amendments through Kenya Law and the Office of the Data Protection Commissioner.
- ODPC guidance and directives applicable to the processing activity and deployment must be recorded in the jurisdiction register. Legal sources and their effective versions must be revalidated before release.

**No migrations, SQL, ORM models or application code are authorized by this policy addendum.**

## Owner-approved international compliance coverage model — V1.0

**Approved:** 2026-11-28. This section records an approved logical data and governance requirement, not a physical schema or legal opinion.

The database design must support a configurable, versioned jurisdiction register for each organisation. Kenya is the first jurisdiction selected for assessment and the initial legal baseline. Additional countries must be assessed and explicitly activated for the relevant processing before customer operations or personal-data processing begin there.

The jurisdiction model must preserve applicable laws/regulators, assessment status, effective dates, review dates, accountable owner, approval evidence and version history. Country-specific obligations must be representable for privacy rights, breach notification, retention/deletion, data residency, cross-border transfers and controller/processor responsibilities. A new legal version must not mutate historical snapshots or past decisions.

Uganda, Tanzania, Rwanda, Nigeria, South Africa and Ghana are suggested assessment priorities only; they are not assessed or activated by this approval. The schema must not hard-code this candidate list as the supported-country limit.

Missing, expired or unresolved assessment/safeguard records must fail closed for affected processing. Storage location, remote access, subprocessors and onward transfers must be distinguishable.

This is a logical architecture requirement only. Exact fields, constraints and relationships remain subject to field-level schema review. No migrations, SQL, ORM models or application code are authorized.

## Owner-approved Compliance Database Design V1.0 — logical architecture

**Approval:** Product owner approved this complete logical design package on 2026-11-28. This approval freezes the logical entity responsibilities, essential field requirements, relationships, tenant-isolation principles, security/audit rules and six workflows below. It does **not** freeze physical PostgreSQL tables or column types, indexes, constraints, API contracts, providers, country-specific legal assessments or implementation.

### 1. Approved logical entities (16)

1. `compliance_jurisdictions` — organisation-scoped country/jurisdiction register; ISO country code, name, status (proposed/assessing/approved/suspended/inactive), regulator, effective/review dates and accountable owner.
2. `jurisdiction_assessments` — jurisdiction and legal-source references, law/version, scope, controller/processor implications, rights, retention, breach, residency and transfer findings, unresolved questions, reviewer, independent approver, decision evidence and effective/review dates.
3. `compliance_obligations` — jurisdiction/legal-source reference, obligation category and description, accountable role, effective/expiry dates, required evidence and status.
4. `processing_activities` — organisation, name/purpose, controller/joint-controller/processor role, lawful basis and rationale, data subjects, recipients/subprocessors, retention and DPIA/risk references, owner, approval history and lifecycle status.
5. `processing_activity_jurisdictions` — links an activity to every applicable jurisdiction, with applicability reason, assessment/legal-rule version and activation status.
6. `processing_data_categories` — category and sensitivity/classification, purpose, data-subject category and linked processing activity.
7. `data_residency_policies` — activity, permitted storage regions, primary/replica/backup/DR locations, remote-access restrictions, legal requirements, version/effective dates and approval/review evidence.
8. `cross_border_transfers` — origin/destination, recipient/subprocessor, activity and data categories, purpose, legal mechanism/safeguards, contractual and assessment evidence, approval, start/expiry/review and suspension/termination reason.
9. `data_subject_requests` — request type, secure individual reference, identity verification, applicable jurisdiction/deadline, affected systems/processors, owner, decision/exception, response evidence, closure and escalation.
10. `breach_incidents` — detection/awareness times, description/severity, affected data subjects/categories/systems/jurisdictions, containment, risk assessment, investigation owner, evidence and closure.
11. `breach_notifications` — incident and jurisdiction, regulator/recipient, applicable rule/deadline, decision/rationale, approval, submission/delivery evidence and follow-up.
12. `retention_schedules` — data category/activity/jurisdiction, legal source/basis, start event, duration/review trigger, disposal method, owner, effective dates and approvals.
13. `deletion_jobs` — trigger/request/schedule, records and systems in scope, legal-hold check, required approval, execution state, deletion/anonymisation result, verification, failure and retry history.
14. `legal_holds` — issuing authority/case/basis, scoped records/custodians/systems, start/review, reviewer, release authority/date and chain-of-custody evidence.
15. `compliance_reviews` — review type, jurisdiction/activity, reviewer/owner, period, findings/actions/risk, approval, next review and evidence.
16. `compliance_evidence` — evidence type and linked subject, private storage reference, classification, uploader/time, integrity hash, retention and access restrictions.

These are logical entities. The final physical representation may combine or split them after field-level reconciliation, without weakening approved requirements.

### 2. Approved relationships and integrity principles

- An organisation may have multiple jurisdictions; a processing activity may be subject to multiple jurisdictions through `processing_activity_jurisdictions`.
- Assessments and obligations belong to a jurisdiction and retain the legal-source/version used.
- Processing categories, residency policies, transfers, rights requests, incidents, notifications and retention schedules link to their relevant activity, data category and jurisdiction as applicable.
- Deletion jobs must link to their trigger and applicable schedule, and check all relevant legal holds before execution.
- Evidence links to the relevant assessment, transfer, request, incident, notification, review or hold.
- Organisation-owned records carry `organization_id`; tenant-owned relationships use tenant-safe composite references. Actor references resolve to memberships in the same organisation.
- Preserve historical legal-rule snapshots, approval references and actor attribution. Do not rewrite historical decisions when rules change.

### 3. Approved security, privacy and audit rules

1. Enforce organisation isolation and tenant-safe relationships throughout.
2. Attribute every approval, assessment and material change to an accountable membership.
3. Apply the existing classification and explicit-grant controls to personal, legal, incident and evidence records; do not infer access from role alone.
4. Keep evidence in private storage with restricted, audited access; avoid unnecessary duplication of sensitive personal data.
5. Emit append-only audit events for compliance actions and preserve immutable history.
6. Requesters cannot approve their own approval-required actions; existing standard/high-risk approval cardinality and separation-of-duties rules apply.
7. A deletion workflow must check retention obligations and legal holds before execution; a hold blocks disposal only for its documented scope.
8. Missing assessments, unresolved legal requirements, or missing/expired transfer safeguards fail closed for affected processing.
9. Privacy and breach deadlines are jurisdiction-specific and must not be replaced with one global hard-coded deadline.
10. Retention periods remain purpose- and jurisdiction-specific. Previously approved internal audit defaults (7 years for critical security/financial/legal/approval records and 3 years for ordinary operational audit records) are not blanket legal mandates; applicable law, contract, necessity and legal holds govern.

### 4. Approved workflows

- **Jurisdiction activation:** register country → assess applicable law → record obligations → independent review/approval → activate only permitted processing.
- **International transfer:** register origin/destination/recipient → identify activity/data → assess legal mechanism and safeguards → obtain required approval → activate → monitor expiry/review; block when safeguards are absent, expired or invalid.
- **Data-subject request:** receive → verify identity → determine applicable jurisdiction and deadline → locate affected systems → decide and apply lawful exceptions → respond → preserve evidence.
- **Personal-data breach:** record incident → assess impact → identify affected jurisdictions → calculate applicable deadlines → obtain required approvals → notify where required → document closure.
- **Retention/deletion:** identify eligible records → check legal holds → verify applicable schedule → obtain required approval → delete/anonymise → verify and audit.
- **Compliance review:** schedule → inspect obligations/evidence → record findings → assign corrective actions → approve closure → preserve history.

### 5. Explicitly outside this approval

Exact physical table/column types, indexes, uniqueness and check constraints; final ERD cardinalities at physical level; API endpoint/payload contracts; storage, FX, notification and archive provider selections; country-specific legal assessments; and implementation remain separate review items. No migrations, SQL, ORM models, application code, deployment or legal-compliance certification is authorized.

## Physical Database Schema Reconciliation — review package V1.0

The owner approved the seven reconciliation rules on 2026-11-28. The detailed proposed PostgreSQL field-level design, keys, constraints, indexes, deletion rules, compliance model, cross-cutting governance records, unresolved decisions and required validation evidence are maintained in [PHYSICAL-DATABASE-SCHEMA-REVIEW.md](PHYSICAL-DATABASE-SCHEMA-REVIEW.md). That document is the review source of truth for the separate physical-schema approval. It is documentation only; no executable SQL, migration, ORM model, application code or deployment is authorized.


## Owner-approved Physical Schema Open Decisions V1.0 — architecture alignment

On 2026-11-28 the owner approved the 15 architectural decisions and two deferrals recorded in [PHYSICAL-DATABASE-SCHEMA-REVIEW.md](PHYSICAL-DATABASE-SCHEMA-REVIEW.md). The authoritative decisions cover: one current membership per user/organisation with suspended membership counted as current and new membership identity on rejoin; global user identity with tenant-scoped membership attribution; normalized compliance evidence links; normalized relational child/junction tables instead of arrays for relational links; one-way processing-activity-to-retention-schedule ownership; typed tenant-safe approval subjects; transaction-locked quorum enforcement; lossless inspection before legacy approval reconciliation; evidence-driven audit partitioning; provider-independent private export storage; provider-independent FX integration with the approved 24-hour freshness rule; jurisdiction-specific legal review; inherited evidence classification; bounded/versioned JSONB; PostgreSQL version selected only at implementation time; and dual Legal/Security Authority approval for audit disposal.

Country-specific legal assessments and RPO/RTO selection remain open prerequisites. Provider selections, PostgreSQL major version, exact JSON limits and audit partition interval also remain unselected pending evidence. The physical schema is not thereby approved. No SQL, migrations, ORM models, application code or deployment are authorized.


## Final Physical Schema Reconciliation V1.1

The controlling field-level design is in [PHYSICAL-DATABASE-SCHEMA-REVIEW.md](PHYSICAL-DATABASE-SCHEMA-REVIEW.md). The final reconciliation closes the previously open database-structure decisions:

- Global `users` identity with tenant-specific `memberships`; all tenant actor references use membership composite FKs.
- Tenant-safe, typed `compliance_evidence_links` and typed approval-subject columns; no unchecked polymorphic subject IDs.
- Typed `access_grant_resources`; explicit classification/resource/department scope.
- Normalized recipient, data-subject type, region, request-system, incident, transfer, legal-hold custodian/system/subject relationships.
- One-way retention ownership: `retention_schedules.processing_activity_id`; no reciprocal activity FK.
- A single authoritative `approval_decisions` ledger with row-locked transactional quorum enforcement.
- Explicit `financial_commitments` and linked FX evidence for threshold approval.
- Hold-aware, dual-authority audit disposal and independently reviewed emergency access.
- Restrictive deletion by default; no cascade across tenant, membership, approval, audit, legal, compliance, evidence or financial history.

The physical design remains subject to separate owner approval. External providers, country-specific legal assessments, RPO/RTO, PostgreSQL major version, JSONB numeric limits and workload-dependent partition/index tuning remain evidence-based pre-implementation or affected-production release gates. No implementation is authorized.

 
## Physical Schema V1.1 — Owner Approval and Freeze

**Owner decision:** Approved by the product owner on 2026-11-28.

**Approved baseline:** Founder OS Physical Database Schema Reconciliation V1.1, including tenant-safe typed relationships, normalized compliance and evidence links, the 21 typed approval-subject references, typed access-grant resource links, financial commitment and FX evidence records, approval quorum/concurrency rules, audit immutability, legal-hold/disposal controls, and restrictive historical deletion.

**Status:** The physical schema and ERD are frozen as the approved documentation/design baseline on `architecture/technical-spec-v1`. This freeze means subsequent design changes require an explicit, versioned change proposal and owner approval. It does not represent a deployed or tested database.

**Explicitly open:** country-specific legal assessments; business-approved RPO/RTO; object-storage, KMS, FX and archive provider selections; PostgreSQL major version/extensions; workload measurements, partition/index tuning and numeric JSONB limits. These remain pre-implementation or affected-production release gates.

**Approval boundary:** This approval authorizes documentation/design freeze only. It does not authorize executable SQL, migrations, ORM models, application code, backfills, data migration, provider procurement, deployment, production activation or legal-compliance certification. Each requires separate approval and supporting evidence.

**Legacy approval-ledger safeguard:** The existence or absence of historical `decision_approvals` data has not been established by repository code search. Source databases, backups and deployed environments must be inventoried and reconciled losslessly before any migration proposal or cutover.

