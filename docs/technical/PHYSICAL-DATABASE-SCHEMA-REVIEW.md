# Founder OS — Physical Database Schema Review V1.0

> Status: proposed physical schema for owner review; not implementation authority. PostgreSQL target. Prepared under the owner-approved Physical Database Schema Reconciliation Policy V1.0. No executable SQL, migration, ORM model, application code or deployment is included.

## 1. Decision boundary and conventions

This document proposes physical table names, field types, nullability, keys, constraints, indexes and deletion behavior for the Founder OS database. It is a review artifact, not a database build. All names and details remain proposals until separately approved.

### 1.1 Global conventions

- PostgreSQL; UUID primary keys; `TIMESTAMPTZ` for instants stored in UTC; `DATE` for calendar dates; `JSONB` only for bounded, versioned snapshots or provider payload evidence where structured columns are not practical.
- Every tenant-owned table has `organization_id UUID NOT NULL`, primary key `id UUID`, and `UNIQUE (organization_id, id)`. Every tenant-to-tenant FK uses `(organization_id, referenced_id)` to the target's `(organization_id,id)`.
- Every actor FK is a composite membership reference: `(organization_id, actor_membership_id)` to `memberships(organization_id,id)`. Do not use a bare user FK for tenant-scoped authorship, ownership, approval or review. The membership identifies the organization-specific actor; the user identity remains reachable through membership.
- All mutable records have `created_at TIMESTAMPTZ NOT NULL` and `updated_at TIMESTAMPTZ NOT NULL`; immutable event/decision records use `recorded_at` / `occurred_at` and are not updated in place.
- Currency uses `NUMERIC(20,4)` or the explicitly defined precision for the relevant domain plus `CHAR(3)` ISO-4217 currency. Rates use `NUMERIC(24,12)`; never floating-point for money or FX.
- Text identifiers that are enumerations should be constrained by CHECK or governed lookup tables; avoid database ENUM types where evolving versioned workflows require additive values.
- Soft lifecycle status is preferred to destructive deletion for business records. A record with historical approvals, audit, legal, financial or compliance evidence is not physically deleted through application workflows.
- Every table's foreign keys and indexes below are in addition to the global tenant keys and standard audit columns. The final index set must be validated against query plans and volume before implementation.

### 1.2 Shared foundation

| Table | Proposed fields | Keys, constraints and indexes | Deletion |
|---|---|---|---|
| organizations | id UUID PK; legal_name VARCHAR(200); display_name VARCHAR(160); slug VARCHAR(100); status VARCHAR(20); default_currency CHAR(3) NULL; timezone VARCHAR(64); country_code CHAR(2) NULL; created_at, updated_at | UNIQUE(slug); CHECK status in active/suspended/closed; country ISO-3166-1 alpha-2; timezone valid IANA at service boundary | RESTRICT while any tenant data exists; closure is status transition |
| users | id UUID PK; email CITEXT; password/auth subject managed by auth service; email_verified_at TIMESTAMPTZ NULL; status VARCHAR(20); created_at, updated_at | UNIQUE(email); status CHECK | Identity deletion governed by account/legal policy; never cascade tenant history |
| memberships | id UUID PK; organization_id UUID; user_id UUID; role_key VARCHAR(80); status VARCHAR(20); joined_at TIMESTAMPTZ NULL; suspended_at TIMESTAMPTZ NULL; ended_at TIMESTAMPTZ NULL; prior_membership_id UUID NULL; created_at, updated_at | UNIQUE(org,id); composite FK org,user to users only if users has tenant-compatible key is not appropriate: use user_id FK to users(id), plus UNIQUE(org,user,id) as needed; partial UNIQUE(org,user_id) WHERE status IN ('invited','active','suspended') (owner-approved: suspended counts as current); CHECK lifecycle timestamps; prior membership composite self-FK | RESTRICT; ended memberships retained; rejoin creates a new membership linked to prior membership |
| invitations | id UUID PK; organization_id; email CITEXT; role_key; token_hash; expires_at; accepted_at NULL; invited_by_membership_id; created_at | UNIQUE(org,id); composite inviter FK; unique active invite policy; INDEX(org,email,expires_at) | Revoke/expire status; retain security audit, purge token material after expiry under retention |
| audit_events | id UUID PK; organization_id; actor_membership_id UUID NULL; action VARCHAR(120); entity_type VARCHAR(100); entity_id UUID NULL; classification VARCHAR(20); before_data JSONB NULL; after_data JSONB NULL; request_id VARCHAR(100) NULL; occurred_at TIMESTAMPTZ; integrity metadata/checkpoint reference | UNIQUE(org,id); composite actor FK; INDEX(org,occurred_at DESC); INDEX(org,entity_type,entity_id,occurred_at); CHECK classification vocabulary; redact secrets and unnecessary personal data | Append-only; no application UPDATE/DELETE; retention/disposal only through separately approved dual-authority archival process |
| idempotency_keys | id UUID PK; organization_id; key VARCHAR(160); request_hash CHAR(64); response_status SMALLINT; response_reference JSONB; expires_at; created_at | UNIQUE(org,key); INDEX(expires_at) | Purge expired entries after operational replay window; never use as audit history |
| webhook_endpoints | id UUID PK; organization_id; url TEXT; secret_reference TEXT; subscribed_events JSONB; active BOOLEAN; created_at, updated_at | UNIQUE(org,id); INDEX(org,active); URL allow-list/SSRF validation outside DB | Disable then delete only after delivery history retention review |
| webhook_deliveries | id UUID PK; organization_id; endpoint_id UUID; event_id UUID; attempt_count INTEGER; status VARCHAR(20); next_attempt_at; delivered_at NULL; last_error TEXT NULL; created_at | Composite endpoint FK; UNIQUE(org,id); INDEX(org,status,next_attempt_at); INDEX(org,event_id) | Retain operational evidence per schedule; endpoint deletion RESTRICT while retained deliveries reference it |

**Membership rule (owner-approved 2026-11-28):** one current membership per user per organisation; invited, active and suspended count as current, while ended memberships remain historical. Rejoining after an ended membership creates a new membership ID linked to the prior membership. The global `users` identity may belong to multiple organisations. The prior-membership link must be same-organisation, non-self-referential and cycle-free.

## 2. Core Founder OS domain

For all tables in this section: tenant key `(organization_id,id)`; actor/owner fields use composite membership FKs; created/updated timestamps apply unless marked immutable.

| Table | Proposed fields and types | Additional constraints and indexes | Deletion |
|---|---|---|---|
| departments | id UUID; organization_id UUID; name VARCHAR(120); code VARCHAR(40); parent_department_id UUID NULL; status VARCHAR(20); created_by_membership_id UUID; created_at, updated_at | UNIQUE(org,code); composite self-FK (org,parent_department_id); composite creator FK; CHECK status active/archived; INDEX(org,status) | RESTRICT if referenced; archive instead |
| membership_department_assignments | id UUID; organization_id; membership_id UUID; department_id UUID; assignment_type VARCHAR(40); assigned_by_membership_id UUID; starts_at TIMESTAMPTZ; ends_at TIMESTAMPTZ NULL; revoked_at TIMESTAMPTZ NULL; reason TEXT; created_at | composite membership/department/assigner FKs; CHECK end > start; partial unique active assignment per membership/department/type; INDEX(org,membership_id,ends_at); INDEX(org,department_id,ends_at) | Revoke/end; preserve history |
| metric_definitions | id UUID; organization_id; department_id UUID NULL; name VARCHAR(160); key VARCHAR(80); description TEXT NULL; unit VARCHAR(40); aggregation VARCHAR(20); target_direction VARCHAR(20); owner_membership_id UUID; active BOOLEAN; created_at, updated_at | UNIQUE(org,key); composite department/owner FKs; CHECK aggregation and target vocabularies; INDEX(org,department_id,active) | RESTRICT if snapshots exist; deactivate |
| metric_snapshots | id UUID; organization_id; metric_definition_id UUID; period_start DATE; period_end DATE; numeric_value NUMERIC(20,6) NULL; text_value TEXT NULL; source_type VARCHAR(30); source_reference VARCHAR(500) NULL; recorded_by_membership_id UUID; recorded_at TIMESTAMPTZ; note TEXT NULL; supersedes_snapshot_id UUID NULL | composite metric, actor and supersedes FKs; CHECK period_end >= period_start; CHECK exactly one of numeric_value/text_value; UNIQUE(metric_definition_id,period_start,period_end,source_type) subject to source semantics; INDEX(org,metric_definition_id,period_end DESC) | Immutable; corrections create superseding row |
| objectives | id UUID; organization_id; department_id UUID NULL; title VARCHAR(200); description TEXT NULL; period_start DATE; period_end DATE; status VARCHAR(20); owner_membership_id UUID; created_by_membership_id UUID; created_at, updated_at | composite FKs; CHECK period_end >= period_start; CHECK status draft/active/at_risk/completed/cancelled; INDEX(org,status,period_end); INDEX(org,owner_membership_id) | Archive/cancel; RESTRICT if referenced by key results/reviews |
| key_results | id UUID; organization_id; objective_id UUID; title VARCHAR(200); measurement_unit VARCHAR(40); baseline NUMERIC(20,6); target NUMERIC(20,6); current_value NUMERIC(20,6) NULL; owner_membership_id UUID; due_date DATE; status VARCHAR(20); created_at, updated_at | composite objective/owner FKs; CHECK status vocabulary; INDEX(org,objective_id); INDEX(org,owner_membership_id,status) | RESTRICT; close/archive |
| initiatives | id UUID; organization_id; objective_id UUID NULL; title VARCHAR(200); description TEXT NULL; owner_membership_id UUID; start_date DATE NULL; due_date DATE NULL; status VARCHAR(20); budget_amount NUMERIC(20,4) NULL; currency CHAR(3) NULL; created_at, updated_at | composite objective/owner FKs; CHECK dates and budget/currency nullability pair; INDEX(org,status,due_date); INDEX(org,objective_id) | Archive/cancel; preserve budget/approval evidence |
| decisions | id UUID; organization_id; title VARCHAR(200); context TEXT; decision_text TEXT NULL; requested_by_membership_id UUID; decision_owner_membership_id UUID; status VARCHAR(24); decided_at TIMESTAMPTZ NULL; effective_at TIMESTAMPTZ NULL; created_at, updated_at; approval_request_id UUID NULL | composite actor FKs; composite approval request FK; CHECK lifecycle; INDEX(org,status,created_at DESC); INDEX(org,decision_owner_membership_id) | RESTRICT; supersede rather than delete |
| decision_approvals | **Do not create as a second independent approval ledger.** Historical data, if any, must be mapped to `approval_decisions` with original actor, outcome, timestamp and evidence. | Migration mapping and duplicate detection must be documented before implementation | Retire from target schema after historical reconciliation; no silent loss |
| risks | id UUID; organization_id; title VARCHAR(200); description TEXT NULL; category VARCHAR(80); likelihood SMALLINT; impact SMALLINT; owner_membership_id UUID; mitigation TEXT NULL; status VARCHAR(20); review_date DATE NULL; created_at, updated_at | CHECK likelihood/impact 1..5; CHECK status; composite owner FK; INDEX(org,status,review_date); INDEX(org,owner_membership_id) | Close/archive; preserve history |
| issues | id UUID; organization_id; department_id UUID NULL; objective_id UUID NULL; risk_id UUID NULL; title VARCHAR(200); description TEXT NULL; severity VARCHAR(20); status VARCHAR(20); owner_membership_id UUID NULL; created_by_membership_id UUID; due_date DATE NULL; resolved_at TIMESTAMPTZ NULL; created_at, updated_at | composite FKs; CHECK severity/status; INDEX(org,status,severity); INDEX(org,owner_membership_id,due_date) | Close/archive; restrict deletion while referenced |
| review_cycles | id UUID; organization_id; cycle_type VARCHAR(20); title VARCHAR(160); starts_on DATE; ends_on DATE; status VARCHAR(20); facilitator_membership_id UUID; closed_at TIMESTAMPTZ NULL; created_at | CHECK ends_on >= starts_on; CHECK cycle/status vocabularies; composite facilitator FK; INDEX(org,cycle_type,starts_on DESC) | Closed cycles immutable; preserve |
| review_entries | id UUID; organization_id; review_cycle_id UUID; department_id UUID NULL; entry_type VARCHAR(20); objective_id UUID NULL; decision_id UUID NULL; risk_id UUID NULL; issue_id UUID NULL; initiative_id UUID NULL; metric_snapshot_id UUID NULL; body TEXT; owner_membership_id UUID NULL; due_date DATE NULL; created_by_membership_id UUID; created_at | composite FK for each reference and actor; CHECK zero or one of six references populated; CHECK entry_type vocabulary; INDEX(org,review_cycle_id,created_at); INDEX(org,owner_membership_id,due_date); individual indexes on six nullable reference columns | RESTRICT; append corrections as new entries |

**Review-entry rule:** zero or one of the six nullable typed references may be populated. Each referenced target must be in the same organisation. Entry-type/target compatibility and actor authorization are service-level rules and must be covered by tests.

## 3. Governance, authorization and approval entities

All records are tenant-owned; all people are referenced by membership IDs with composite same-organisation FKs. Every authorization-changing event is audited.

| Table | Proposed fields and types | Constraints/indexes | Deletion |
|---|---|---|---|
| access_grants | id UUID; organization_id; subject_membership_id UUID; resource_type VARCHAR(80); resource_id UUID NULL; classification VARCHAR(20); actions TEXT[]; reason TEXT; granted_by_membership_id UUID; approved_by_approval_request_id UUID NULL; starts_at TIMESTAMPTZ; expires_at TIMESTAMPTZ; revoked_at TIMESTAMPTZ NULL; revoked_by_membership_id UUID NULL; created_at | composite subject/grantor/revoker/approval FKs; CHECK expiry > start; action array restricted to read/create/update/delete/export/share/approve/administer; CHECK max 30d Confidential and 24h Restricted; indexes (org,subject,expires_at), (org,resource_type,resource_id), partial active grant | Revoke/expire; retain audit history |
| approval_requests | id UUID; organization_id; request_type VARCHAR(100); subject reference represented by typed nullable tenant-safe FK columns for the approved supported-subject inventory (exact target-column inventory to be completed before schema freeze; no generic subject_type/subject_id pair); requester_membership_id UUID; reason TEXT; risk_level VARCHAR(20); required_approver_count SMALLINT; policy_version VARCHAR(80); policy_snapshot JSONB; status VARCHAR(20); submitted_at TIMESTAMPTZ; expires_at TIMESTAMPTZ NULL; rejected_at TIMESTAMPTZ NULL; resubmits_approval_request_id UUID NULL; created_at, updated_at | requester/resubmission composite FKs; CHECK required count 1 or 2; CHECK status; high-risk requires 2; requester cannot equal any decision actor; INDEX(org,status,submitted_at); individual indexes on typed subject FK columns; unique idempotency key per org | Never delete; rejected/expired/cancelled remain historical |
| approval_decisions | id UUID; organization_id; approval_request_id UUID; approver_membership_id UUID; outcome VARCHAR(20); reason TEXT NULL; decided_at TIMESTAMPTZ; delegation_id UUID NULL; decision_sequence SMALLINT | composite FKs; UNIQUE(org,approval_request_id,approver_membership_id); CHECK outcome approve/reject; CHECK approver != requester enforced by transaction/trigger; two-person distinctness; INDEX(org,approval_request_id,decided_at) | Immutable; rejection terminal; resubmission is new request |
| approval_delegations | id UUID; organization_id; delegator_membership_id UUID; delegate_membership_id UUID; request_type_scope TEXT[]; resource_scope JSONB; reason TEXT; starts_at; expires_at; revoked_at NULL; created_at | composite FKs; CHECK distinct people and expiry > start; no chaining; active scope index | Revoke/expire; preserve decisions |
| emergency_access_requests | id UUID; organization_id; requester_membership_id UUID; subject_membership_id UUID; reason TEXT; incident_reference VARCHAR(200) NULL; resource_scope JSONB; action_scope TEXT[]; status VARCHAR(20); activator_membership_id UUID NULL; activation_path VARCHAR(20) NULL; requested_at; activated_at NULL; expires_at NULL; revoked_at NULL; review_due_at NULL | composite actor FKs; requester != subject != activator; action vocabulary; max four hours; activation path primary/backup/founder_fallback; INDEX(org,status,requested_at) | Preserve immutable lifecycle; no delete |
| emergency_access_reviews | id UUID; organization_id; emergency_access_request_id UUID; reviewer_membership_id UUID; outcome VARCHAR(20); findings TEXT; reviewed_at; evidence_reference TEXT NULL | composite FKs; reviewer distinct from requester, subject and activator; UNIQUE(org,emergency_access_request_id) if exactly one final review, otherwise versioned review rows; INDEX(org,reviewed_at) | Immutable; append supplemental review |
| memberships | lifecycle fields and history as in foundation | membership_department_assignments, role changes and grants refer to membership identity; suspension invalidates sessions/tokens and active authorization caches; rejoin creates new membership row | Never cascade into authored records |

### Approval invariants

- Standard approval-required request snapshots one independent approver; high-risk snapshots two distinct independent approvers. Both high-risk approvers may act in parallel; one approval leaves request pending.
- Requester never approves own request. A delegated approval remains attributed to the actual delegate and cannot let one person fill two approval slots.
- Rejection is terminal. Any correction requires a new request linked by `resubmits_approval_request_id`; old request and decisions remain immutable.
- The request stores the policy version, required count and decision-relevant policy snapshot at submission. Later policy edits do not rewrite in-flight requirements.
- Database uniqueness prevents duplicate decisions by one approver; transaction/locking logic prevents race conditions from marking approved before the required distinct decisions exist.

## 4. Compliance physical schema — 16 entities

All tables below have `id UUID`, `organization_id UUID NOT NULL`, `UNIQUE(organization_id,id)`, `created_at`, `updated_at` unless the row is explicitly immutable. Every actor is a same-organisation membership FK. Sensitive content is minimized and classified; evidence is stored privately and referenced by opaque storage key.

| Table | Proposed fields and types | Constraints/indexes | Deletion |
|---|---|---|---|
| compliance_jurisdictions | country_code CHAR(2); jurisdiction_name VARCHAR(160); regulator_name VARCHAR(200) NULL; status VARCHAR(20); accountable_membership_id UUID; effective_from DATE NULL; review_due DATE NULL; activated_at TIMESTAMPTZ NULL | UNIQUE(org,country_code); ISO country code; status proposed/assessing/active/suspended/inactive; composite owner FK; INDEX(org,status,review_due) | Status transition only; RESTRICT if assessments/activities exist |
| jurisdiction_assessments | jurisdiction_id UUID; assessment_version INTEGER; legal_name VARCHAR(240); source_uri TEXT; source_published_at DATE NULL; assessed_scope TEXT; controller_processor_findings JSONB; rights_findings JSONB; retention_findings JSONB; breach_findings JSONB; residency_transfer_findings JSONB; unresolved_questions JSONB; outcome VARCHAR(20); assessed_by_membership_id UUID; approved_by_membership_id UUID NULL; assessed_at; effective_from DATE; review_due DATE; supersedes_assessment_id UUID NULL | UNIQUE(org,jurisdiction_id,assessment_version); composite jurisdiction/supersedes/actor FKs; assessor != approver; INDEX(org,jurisdiction_id,effective_from DESC) | Immutable version; supersede, never overwrite |
| compliance_obligations | jurisdiction_id UUID; assessment_id UUID; obligation_code VARCHAR(100); category VARCHAR(40); description TEXT; responsible_role VARCHAR(80); owner_membership_id UUID NULL; source_reference TEXT; effective_from DATE; effective_to DATE NULL; status VARCHAR(20); evidence_required BOOLEAN | composite FKs; UNIQUE(org,jurisdiction_id,obligation_code,effective_from); CHECK effective_to > effective_from; INDEX(org,status,effective_to) | Retire/supersede; preserve evidence |
| processing_activities | activity_code VARCHAR(80); name VARCHAR(200); purpose TEXT; processing_role VARCHAR(30); lawful_basis VARCHAR(80); lawful_basis_rationale TEXT; data_subjects TEXT[]; recipients JSONB; subprocessors JSONB; retention_schedule_id UUID NULL; risk_level VARCHAR(20); dpia_status VARCHAR(20); owner_membership_id UUID; status VARCHAR(20); created_at,updated_at | UNIQUE(org,activity_code); role controller/joint_controller/processor; composite owner FK; INDEX(org,status); retention FK added after retention_schedules to avoid cycle | Disable/retire; preserve historical transfer and rights evidence |
| processing_activity_jurisdictions | processing_activity_id UUID; jurisdiction_id UUID; assessment_id UUID; applicability_reason TEXT; legal_rule_version VARCHAR(80); status VARCHAR(20); effective_from DATE; effective_to DATE NULL | UNIQUE(org,processing_activity_id,jurisdiction_id,effective_from); composite FKs; CHECK dates; INDEX(org,jurisdiction_id,status) | End applicability; preserve history |
| processing_data_categories | processing_activity_id UUID; category_code VARCHAR(80); category_name VARCHAR(160); classification VARCHAR(20); sensitivity VARCHAR(40); purpose TEXT; data_subject_category VARCHAR(100); special_category BOOLEAN; created_at | composite activity FK; CHECK classification; INDEX(org,processing_activity_id,classification) | Retire; never cascade from activity |
| data_residency_policies | processing_activity_id UUID; policy_version INTEGER; permitted_regions JSONB; primary_region VARCHAR(100); replica_regions JSONB; backup_regions JSONB; disaster_recovery_regions JSONB; remote_access_rules JSONB; legal_requirements TEXT; status VARCHAR(20); approved_by_approval_request_id UUID NULL; effective_from; effective_to NULL | UNIQUE(org,processing_activity_id,policy_version); composite activity/approval FKs; INDEX(org,processing_activity_id,status) | Immutable version; supersede |
| cross_border_transfers | processing_activity_id UUID; source_jurisdiction_id UUID; destination_jurisdiction_id UUID; processing_activity_recipient_id UUID; purpose TEXT; mechanism VARCHAR(100); safeguards JSONB; contract_reference TEXT NULL; assessment_reference TEXT; approval_request_id UUID NULL; status VARCHAR(20); starts_at; expires_at NULL; reviewed_at NULL; suspension_reason TEXT NULL | composite activity/jurisdiction/approval FKs; source != destination; CHECK expiry; INDEX(org,status,expires_at); transfer categories are represented by tenant-safe rows in `cross_border_transfer_data_categories` | Suspend/terminate; retain contract and transfer evidence |
| data_subject_requests | request_reference VARCHAR(100); request_type VARCHAR(30); subject_reference TEXT; received_at; identity_verified_at NULL; jurisdiction_id UUID; due_at; affected_systems JSONB; processor_contacts JSONB; owner_membership_id UUID; decision VARCHAR(30) NULL; exception_reason TEXT NULL; response_at NULL; response_evidence_id UUID NULL; status VARCHAR(20); closed_at NULL | UNIQUE(org,request_reference); composite jurisdiction/owner/evidence FKs; INDEX(org,status,due_at); subject reference encrypted/tokenized at app/storage layer | Restricted retention schedule; erase unnecessary identity data when lawful |
| breach_incidents | incident_reference VARCHAR(100); detected_at; awareness_at; summary TEXT; severity VARCHAR(20); affected_subject_estimate BIGINT NULL; containment_actions JSONB; risk_assessment TEXT; owner_membership_id UUID; status VARCHAR(20); closed_at NULL | UNIQUE(org,incident_reference); composite owner FK; CHECK estimate >= 0; INDEX(org,status,detected_at DESC); affected categories, systems and jurisdictions use the normalized tenant-safe child tables listed below | Preserve investigation and required notification evidence under applicable schedule/hold |
| breach_notifications | breach_incident_id UUID; jurisdiction_id UUID; recipient_type VARCHAR(40); recipient_name VARCHAR(200); rule_reference TEXT; deadline_at TIMESTAMPTZ; decision VARCHAR(30); rationale TEXT; approval_request_id UUID NULL; submitted_at NULL; delivery_reference TEXT NULL; evidence_id UUID NULL; follow_up_due_at NULL; status VARCHAR(20) | composite incident/jurisdiction/approval/evidence FKs; UNIQUE(org,breach_incident_id,jurisdiction_id,recipient_type); INDEX(org,status,deadline_at) | Immutable decision/submission history; corrections via appended events/revisions |
| retention_schedules | schedule_code VARCHAR(100); data_category_code VARCHAR(80); processing_activity_id UUID NULL; jurisdiction_id UUID NULL; legal_source TEXT; lawful_purpose TEXT; start_event VARCHAR(100); retention_duration INTERVAL NULL; review_trigger TEXT NULL; disposal_method VARCHAR(30); owner_membership_id UUID; effective_from DATE; effective_to DATE NULL; status VARCHAR(20) | UNIQUE(org,schedule_code,effective_from); at least one scope (category/activity/jurisdiction); composite FKs; CHECK duration positive if present; INDEX(org,status,effective_to) | Versioned; supersede, never silently rewrite |
| deletion_jobs | job_reference VARCHAR(100); trigger_type VARCHAR(30); trigger_reference TEXT; retention_schedule_id UUID NULL; scope JSONB; legal_hold_check_at TIMESTAMPTZ NULL; hold_blocked BOOLEAN; approval_request_id UUID NULL; requested_by_membership_id UUID; status VARCHAR(20); executed_at NULL; result JSONB NULL; verified_at NULL; failure_details TEXT NULL; created_at,updated_at | UNIQUE(org,job_reference); composite schedule/approval/requester FKs; CHECK verified_at >= executed_at; INDEX(org,status,created_at) | Preserve execution evidence; do not delete job record |
| legal_holds | hold_reference VARCHAR(100); issuing_authority VARCHAR(200); case_reference VARCHAR(160); legal_basis TEXT; scope JSONB; issued_at; activated_at; review_due_at; reviewer_membership_id UUID; release_authority_membership_id UUID NULL; released_at NULL; release_reason TEXT NULL; status VARCHAR(20); evidence_id UUID NULL | UNIQUE(org,hold_reference); composite actor/evidence FKs; CHECK release after activation; INDEX(org,status,review_due_at); custodians and systems use normalized tenant-safe child tables | Release hold; preserve immutable scope and history |
| compliance_reviews | review_reference VARCHAR(100); review_type VARCHAR(40); jurisdiction_id UUID NULL; processing_activity_id UUID NULL; period_start DATE; period_end DATE; reviewer_membership_id UUID; owner_membership_id UUID; findings JSONB; corrective_actions JSONB; risk_level VARCHAR(20); approval_request_id UUID NULL; next_review_at NULL; status VARCHAR(20); completed_at NULL | UNIQUE(org,review_reference); at least one of jurisdiction/activity; composite FKs; CHECK period; INDEX(org,status,next_review_at) | Preserve; close and supersede |
| compliance_evidence | evidence_type VARCHAR(60); (no polymorphic subject columns on this table); storage_key TEXT; classification VARCHAR(20); uploaded_by_membership_id UUID; uploaded_at TIMESTAMPTZ; sha256 CHAR(64); media_type VARCHAR(120) NULL; byte_size BIGINT; retention_schedule_id UUID NULL; access_policy_reference TEXT | composite uploader/schedule FKs; CHECK hash format and byte_size >= 0; subject associations are stored in normalized `compliance_evidence_links`; exact tenant-safe target-FK enforcement is a schema-freeze blocker; INDEX(org,classification,uploaded_at) | Private object storage; delete only under approved retention/hold workflow; record tombstone/audit evidence |

### Compliance normalization and integrity notes

- Owner-approved normalization replaces relational UUID arrays and JSON collections with tenant-safe child/junction rows. JSONB remains for bounded, versioned snapshots and non-relational evidence payloads only.
- Owner-approved retention direction: schedules reference processing activities; processing activities do not carry a reciprocal retention-schedule FK.
- Compliance evidence associations use normalized `compliance_evidence_links`; its target-FK enforcement pattern remains unresolved and blocks physical-schema freeze. No unchecked polymorphic evidence target is accepted.
- Subject identity references must not store unnecessary raw identifiers in ordinary tables. Store encrypted/tokenized reference material in restricted storage with access logging.
- Deadline computation is jurisdiction- and event-specific; do not hard-code one universal notification period.

## 5. Cross-cutting audit, retention, archive, export and authority records

The approved policy requires these logical records in addition to the 16 compliance entities.

| Table | Proposed fields | Constraints/indexes | Deletion |
|---|---|---|---|
| department_classification_owner_assignments | department_id; primary_membership_id; backup_membership_id; scope JSONB; appointed_by_membership_id; approval_request_id; starts_at; expires_at; review_due_at; revoked_at; reason; status | same-org composite FKs; primary != backup; max one-year term; six-month review; independent approval; INDEX(org,department_id,status) | End/revoke, retain |
| security_authority_appointments | primary_membership_id; backup_membership_id; scope JSONB; appointed_by_membership_id; approval_request_id; starts_at; expires_at; review_due_at; revoked_at; status | same-org FKs; primary != backup; max one-year term; six-month review; backup only on primary unavailability/conflict/ineligibility | End/revoke, retain |
| legal_authority_appointments | primary_membership_id; backup_membership_id; scope JSONB; appointed_by_membership_id; approval_request_id; starts_at; expires_at; review_due_at; revoked_at; status | same-org FKs; distinct primary/backup; max one-year term; six-month review; independent appointment approval | End/revoke, retain |
| audit_retention_policies | event_class; duration INTERVAL; legal_basis TEXT; effective_from; effective_to; policy_version; approved_by_approval_request_id; status | UNIQUE(org,event_class,policy_version); CHECK duration > 0; index(org,event_class,status) | Versioned; never rewrite applied policy |
| audit_holds | hold_reference; scope JSONB; legal_basis; issued_by_membership_id; starts_at; review_due_at; released_by_membership_id NULL; released_at NULL; status | same-org actor FKs; scope required; index(org,status,review_due_at) | Release, preserve history |
| archive_verification_events | archive_reference; period_start; period_end; verified_at; verifier_identity; algorithm; digest; result; evidence_reference | immutable; UNIQUE(org,archive_reference,period_end); index(org,verified_at DESC) | Retain per audit schedule |
| audit_disposal_requests | event_scope JSONB; retention_policy_id; hold_check_at; requested_by_membership_id; legal_approval_decision_id; security_approval_decision_id; status; executed_at; execution_evidence | both distinct independent approval decisions; no self-approval; holds block disposal; index(org,status,created_at) | Immutable lifecycle; only scoped authorized disposal |
| export_jobs | requester_membership_id; scope JSONB; classification; purpose; approval_request_id NULL; storage_key; checksum; byte_size; expires_at; status; generated_at; disposed_at | same-org actor/approval FKs; CHECK expiry after generation; index(org,status,expires_at); downloads separately audited | Private artifact; expire and dispose per schedule/hold |
| fx_rate_evidence | approval_request_id; original_amount NUMERIC(20,4); original_currency CHAR(3); normalized_amount NUMERIC(20,4); normalized_currency CHAR(3); rate NUMERIC(24,12); rate_at; source; source_reference; rounding_rule; override_approval_request_id NULL | immutable; same-org approval FKs; stale (>24h) or missing rate blocks commitment; index(org,approval_request_id) | Retain with approval/financial evidence |
| financial_approval_policies | default_currency CHAR(3); threshold_amount NUMERIC(20,4); policy_version; effective_from; effective_to; approved_by_approval_request_id; status | UNIQUE(org,policy_version); threshold >= 0; index(org,status,effective_from DESC) | Versioned; retain historical snapshots |

These authority/retention/export/FX records require the same tenant-safe keys and membership-scoped actor attribution. Their exact final table names and one-to-one/one-to-many cardinalities must be confirmed in the final field-level pass.

## 6. Deletion and lifecycle matrix

| Record family | Default behavior | Physical deletion |
|---|---|---|
| Organization, user, membership | close/suspend/end; revoke credentials, sessions, grants and caches; preserve attribution | Only through separately approved lawful process; no cascading tenant history |
| Departments, objectives, initiatives, risks, issues | archive/close/cancel | Restricted when referenced |
| Metrics and snapshots | definition deactivate; snapshots immutable and superseded | No routine deletion |
| Decisions and approvals | supersede/retain; rejection terminal | Prohibited through application |
| Access grants/delegations | revoke/expire | Preserve historical grant/decision evidence |
| Emergency access | expire/revoke; independent review | Preserve |
| Audit events and archive evidence | append-only; retention hold and dual-authority disposal process | No application deletion |
| Compliance assessments/obligations/policies | version/supersede/retire | Preserve historical version |
| Privacy requests and breach records | close and retain per jurisdictional schedule/hold | Only after lawful schedule and hold clearance |
| Evidence/export artifacts | private storage; expire/dispose under schedule and hold checks | Approved disposal only, with tombstone and audit record |
| Webhook delivery/idempotency operational records | expire after replay/diagnostic window | Controlled purge allowed where no legal/audit retention applies |

No generic `ON DELETE CASCADE` is permitted across organization, membership, approval, audit, legal, compliance or evidence relationships. Use RESTRICT as default; SET NULL only for optional references where attribution/history remains independently preserved and the policy expressly permits it. CASCADE is limited to disposable, non-historical child data with an explicit approved retention rule.

## 7. Index and constraint strategy

1. Unique tenant key on every tenant table: `UNIQUE(organization_id,id)`.
2. Composite FK indexes on referencing columns in the same order as FK columns.
3. Tenant-leading indexes for common list queries: `(organization_id,status,created_at)`, `(organization_id,owner_membership_id,status)`, due-date and expiry variants.
4. Partial indexes for active grants, active assignments, pending approvals, open incidents and unexpired exports; predicates must match canonical lifecycle values.
5. Unique constraints always include organisation and relevant parent scope.
6. CHECK constraints for enumerated states, positive durations/amounts, date ordering, action vocabulary, one-or-zero typed references and mutually exclusive values.
7. Transactional invariants (approval quorum, no self-approval, no duplicate approver, no conflicting active primary/backup appointment, hold-vs-disposal race) require locked transactional service logic and, where practical, database triggers/unique indexes. They must not rely only on client validation.
8. GIN indexes on JSONB/arrays only where measured queries justify them; do not index all JSON by default.
9. Sensitive search fields use tokenized/hashed lookup or carefully scoped encrypted indexes; no broad plaintext index of sensitive personal data.
10. Index review must include expected row counts, tenant cardinality, retention growth and representative EXPLAIN plans before schema freeze.

## 8. Unresolved decisions — must be settled before physical schema freeze

1. **Membership current-row uniqueness:** confirm whether suspended memberships count as the one current membership (proposed yes) and exact re-invitation/rejoin behavior.
2. **User identity model:** confirm global user identity across organizations versus organization-local identities; proposed global `users` with multiple memberships.
3. **Evidence linkage:** choose typed nullable FKs versus a normalized evidence-link table for `compliance_evidence`; generic entity-type/id is not database-enforced.
4. **Array/JSON normalization — RESOLVED BY OWNER:** use tenant-safe normalized child/junction records for transfer categories, incident jurisdictions/categories/systems, legal-hold custodians/systems and recipients/subprocessors. Evidence links are normalized; exact target-FK enforcement remains a schema-freeze blocker.
5. **Processing activity/retention direction:** choose a single FK direction to avoid circular dependency.
6. **Approval subject integrity — DIRECTION APPROVED:** use typed nullable tenant-safe FKs for the supported approval-subject inventory; exact target-column inventory and constraints must be completed before schema freeze. Generic unchecked subject_type/id is prohibited.
7. **Approval quorum enforcement:** specify DB transaction/locking or trigger implementation that safely prevents concurrent decisions from exceeding/incorrectly satisfying quorum.
8. **Decision approval reconciliation — POLICY APPROVED:** inspect actual `decision_approvals` rows before implementation and produce a lossless mapping report; do not assume the table is empty or discard ambiguous/orphaned history. Compatibility treatment depends on inspection.
9. **Audit partitioning and archive boundary:** choose partition strategy, external archive technology, key custody, retention evidence and restore/integrity test requirements. Provider selection remains open.
10. **Export storage and expiry:** choose private object store, encryption/key model, download authorization, exact retention/expiry periods and hold-aware disposal.
11. **FX source:** select provider and evidence contract satisfying the approved 24-hour freshness requirement; no provider selected here.
12. **Jurisdiction-specific fields:** validate each customer country, legal deadlines, lawful bases, transfer mechanisms and retention requirements with qualified local counsel before activating that jurisdiction.
13. **Compliance evidence classification:** define allowed classification per evidence type and whether evidence bytes are encrypted client-side or server-side.
14. **Array/JSON size limits and schema versioning:** set maximum sizes, validation schema versions and redaction rules.
15. **PostgreSQL version/extensions:** confirm target major version, CITEXT availability/alternative, RLS policy capabilities and partitioning approach.
16. **Data volume and availability:** establish tenant sizes, growth, backup/restore targets, RPO/RTO and partition/archival thresholds.
17. **Deletion authority model:** map the approved Legal Authority and Security Authority decisions to a precise transaction that prevents disposal if either approval is missing, expired, revoked, conflicted or mismatched to scope.

## 9. Required validation evidence before physical freeze

- Every tenant FK rejects a cross-organisation reference at database constraint level.
- Every actor FK rejects a membership from another organisation; suspended/ended membership cannot act.
- Rejoin creates a new membership ID; all historical records retain the original membership attribution.
- Approval tests cover requester self-approval, delegation, distinct high-risk approvers, parallel race conditions, rejection terminality and resubmission.
- Typed review-entry references enforce same-tenant target existence and zero-or-one populated target.
- Runtime DB role cannot update/delete audit events or disable immutability controls.
- Legal holds block deletion/disposal for their exact scope; release does not erase hold history.
- Sensitive access fails closed on absent, expired, revoked, wrong-resource or wrong-action grants.
- Compliance activation/transfer/deletion fail closed when assessment, safeguard, deadline or hold checks are missing.
- Evidence/export artifacts are private, classified, expiry-controlled and download-audited.
- Tests run with non-owner application DB credentials and verify tenant context isolation across pooled connections and background jobs.

## 10. Approval and implementation gate

This review is submitted for owner approval as a physical schema design. Approval would authorize documentation freeze only. A separate explicit approval is required before any executable SQL, migrations, ORM models, application code, data backfill or deployment. Provider choices and country-specific legal assessments remain separate decisions.



## Owner-approved Physical Schema Open Decisions V1.0 — 2026-11-28

The owner approved the 15 architectural decisions below. Country-specific legal review and RPO/RTO selection remain explicitly open. This approval authorizes documentation and schema-design reconciliation only; it does not approve the complete physical schema or authorize SQL, migrations, ORM models, application code, deployment or provider procurement.

### Approved architecture decisions

1. **Membership uniqueness and rejoining.** Enforce at most one current membership per user per organisation. Invited, active and suspended memberships count as current; ended memberships are historical. Rejoining after an ended membership creates a new membership ID linked to the prior membership. The partial unique constraint must cover invited/active/suspended states. Preserve the global user identity and historical membership identity. Re-invitation rules must prevent duplicate current invitations without erasing expired/revoked invitation history.
2. **Global user identity.** A user identity is global and may participate in multiple organisations through separate memberships. Tenant-scoped permissions, actor attribution, approvals, ownership and history reference the organisation-specific membership, never a bare user identity.
3. **Compliance evidence relationships.** Use a normalized evidence-link relationship; do not leave compliance evidence dependent on an unchecked polymorphic `related_entity_type/related_entity_id` pair. The precise tenant-safe FK enforcement strategy remains a required schema-freeze design task; the link must support evidence associated with multiple relevant records without weakening referential integrity.
4. **Normalize repeating relationships.** Replace arrays used as relational links with tenant-safe child/junction records. At minimum normalize transfer-to-data-category links; incident-to-jurisdiction, incident-to-category and incident-to-system links; legal-hold-to-custodian and legal-hold-to-system links; and recipient/subprocessor relationships. JSONB is reserved for bounded, versioned snapshots or provider payload evidence, not relational membership.
5. **Retention ownership direction.** `retention_schedules` references its applicable `processing_activities` (nullable only where a schedule is intentionally category-wide); `processing_activities` does not carry a reciprocal retention-schedule FK. A processing activity may have multiple effective-dated schedules. This removes the circular FK.
6. **Approval subject integrity.** Replace generic unchecked `subject_type/subject_id` with typed nullable tenant-safe subject references for the supported approval subject inventory. Require zero-or-one subject reference for each request unless a separately documented approval class explicitly needs a multi-subject request. New approval subject types require schema and policy review; do not silently fall back to polymorphic IDs.
7. **Approval quorum concurrency.** Enforce quorum in one transaction that locks the approval-request row, validates the immutable policy snapshot and approver eligibility, inserts a unique decision, counts distinct eligible approvals and changes terminal status atomically. Duplicate/self approvals, requester/approver overlap and one person filling both high-risk slots must fail under concurrent requests. Rejection remains terminal.
8. **Legacy decision approval reconciliation.** `approval_decisions` is the single authoritative approval-decision ledger. Before implementation, inspect actual historical `decision_approvals` rows, prove a lossless mapping of actor membership, outcome, timestamp, reason/evidence and tenant, and report duplicates/orphans/ambiguous rows. Do not discard or fabricate history. Any compatibility view or archival treatment is decided from that inspection; no migration is authorized now.
9. **Audit partitioning and archive boundary.** Design audit storage for immutable, time-oriented retention and archival. Partitioning is conditional on measured volume, query plans and operational tests; do not select a partition interval without evidence. Partition management must preserve append-only controls and tenant-scoped access. External archive provider, key custody and restore/integrity evidence remain unselected.
10. **Export storage.** Exports use private object storage behind a provider-independent interface, opaque object keys, encryption, authorization on every download, short configurable expiry, audited access and hold-aware disposal. The actual object-storage provider and key-management service remain unselected.
11. **FX provider.** Use a provider-independent FX adapter and preserve original and normalized amounts/currencies, rate, timestamp, source and evidence. Retain the approved 24-hour freshness rule and fail closed when the rate is missing or stale. Provider selection and validation remain open.
12. **Country-specific legal assessment.** Legal obligations must be assessed by qualified counsel for each applicable jurisdiction before affected production processing is enabled. Kenya is the first assessment baseline; no other country is deemed assessed or activated by this approval.
13. **Evidence classification.** Evidence inherits the highest classification of its linked subject records unless a stricter classification is explicitly assigned. Confidential and Restricted evidence remains protected by explicit, scoped, time-limited grants and audited access. A link to a less sensitive record must never downgrade evidence classification.
14. **JSON limits and schema versions.** JSONB is permitted only for documented, versioned, validated, bounded snapshots or provider evidence. Every JSONB field must have an owner, schema version, validation rule, size limit, retention rule and migration/compatibility plan before implementation. Actual numeric limits are deferred until payload and workload evidence is available.
15. **PostgreSQL version.** Select a PostgreSQL major version that is supported at implementation time. Verify official support lifecycle, required feature availability, extension compatibility, backup/restore tooling and hosting support before pinning the version. No version is selected by this approval.
16. **Recovery objectives — deferred.** RPO and RTO are not selected. The business owner must set acceptable data-loss and restoration windows based on service criticality, customer commitments, operating hours, cost and tested recovery capability. Backup/DR architecture cannot be signed off until these are approved and demonstrated.
17. **Audit disposal.** One controlled disposal workflow must lock and validate the relevant retention/hold and authority records, verify that no applicable legal hold blocks disposal, and require two distinct valid independent approvals: one from the appointed Legal Authority and one from the appointed Security Authority. Neither may approve their own request; one person cannot fill both roles. If either authority is absent, expired, conflicted or ineligible, disposal remains pending. Record scope, evidence, approvals, execution and verification in immutable audit history.

### Conditions before physical-schema freeze

- Resolve the evidence-link FK strategy and typed approval-subject target inventory.
- Define normalized child/junction tables and complete the ERD cardinalities.
- Inspect any existing legacy approval rows and produce a lossless reconciliation report.
- Validate constraints and indexes against representative query plans and concurrency tests.
- Obtain jurisdiction-specific legal assessments and business-approved RPO/RTO before the affected production release gates.
- Select external providers and PostgreSQL version through separate evidence-based decisions.

**Approval boundary:** This addendum records owner-approved design direction only. The physical schema remains a proposal pending a separate complete schema approval. No executable SQL, migrations, ORM models, application code, deployment or provider procurement is authorized.


## Approved physical-schema relationship refinements — detailed table proposals

The owner-approved normalization decision requires the following tenant-safe child/junction table proposals. These are documentation-level table definitions, not DDL.

| Proposed table | Proposed fields | Integrity and lifecycle |
|---|---|---|
| `cross_border_transfer_data_categories` | id; organization_id; cross_border_transfer_id; processing_data_category_id; created_at | Composite same-tenant FKs to transfer and category; unique transfer/category pair; restrict deletion while transfer evidence is retained |
| `breach_incident_jurisdictions` | id; organization_id; breach_incident_id; jurisdiction_id; applicability_reason; created_at | Composite same-tenant FKs; unique incident/jurisdiction pair; preserve notification context |
| `breach_incident_data_categories` | id; organization_id; breach_incident_id; processing_data_category_id; affected_subject_estimate NULL; created_at | Composite same-tenant FKs; unique incident/category pair; retain historical impact assessment |
| `breach_incident_systems` | id; organization_id; breach_incident_id; system_reference; system_name; scope_notes NULL; created_at | Same-tenant incident FK; unique incident/system reference; retain evidence and history |
| `legal_hold_custodians` | id; organization_id; legal_hold_id; membership_id NULL; custodian_reference; scope_notes NULL; created_at | Composite same-tenant hold and optional membership FKs; preserve named external custodians as references, not fabricated memberships |
| `legal_hold_systems` | id; organization_id; legal_hold_id; system_reference; system_name; scope_notes NULL; created_at | Same-tenant hold FK; unique hold/system reference; preserve scoped hold coverage |
| `processing_activity_recipients` | id; organization_id; processing_activity_id; recipient_name; recipient_type; country_code NULL; is_subprocessor; contract_reference NULL; starts_at; ends_at NULL | Composite activity FK; controlled recipient type; effective-dated lifecycle; separate recipient/subprocessor records rather than JSON arrays |

The existing `processing_data_categories` table remains the category authority. Transfers and breach incidents link to it through the junction tables above. Legal-hold custodians may be organisation memberships or documented external custodians; external identities must not be misrepresented as organisation memberships.

### Evidence-link integrity remains a physical freeze blocker

`compliance_evidence_links` is the approved normalized relationship. Its proposed fields are `id`, `organization_id`, `compliance_evidence_id`, `subject_kind`, `subject_id`, `created_at`, and an actor/audit reference where required. However, a generic subject ID would still lack a direct FK. Before physical-schema approval, select and document an enforceable strategy (for example, a common tenant-scoped evidence-subject supertype with typed registration of supported target records, or separate typed link tables). Do not claim referential integrity until the chosen strategy enforces it at the database boundary. One evidence record may link to multiple subjects.

### Approval subject inventory remains a physical freeze blocker

The approved direction is typed nullable tenant-safe FKs, not generic `subject_type/subject_id`. The next schema pass must inventory every approval request class and map it to its target table/column, composite FK, nullability and uniqueness rule. Enforce zero-or-one subject reference unless a specifically approved request class needs multiple subjects. No request may be accepted with an unsupported or unvalidated target.

### Deferred evidence-based selections

- External object-storage, key-management, FX and archive providers are not selected.
- PostgreSQL major version and JSONB numeric size limits are not selected.
- Audit partition interval is not selected; choose only after workload and query evidence.
- Country legal assessments and business-approved RPO/RTO remain release prerequisites.
