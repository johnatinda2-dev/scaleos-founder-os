# Founder OS — Implementation Readiness Review and Owner Approval Package V1.0

**Status:** Prepared for owner review; NOT approved for implementation  
**Review date:** 2026-11-28  
**Target branch:** `architecture/technical-spec-v1`  
**Controlling design:** Owner-approved and frozen Physical Database Schema Reconciliation V1.1  
**Scope:** Architecture, security, verification, operational requirements, inventory and selection planning only.

> **Hard boundary:** This document does not authorize SQL, migrations, ORM models, application code, backfills, data transformation, provider procurement, deployment, production activation or a claim of legal compliance. A separate explicit implementation authorization is required after the owner approves this readiness package and all mandatory gates are evidenced.

## 0. Executive determination

Founder OS has an approved physical schema and ERD baseline. It is not yet implementation-ready. The remaining work is to turn approved design invariants into testable security and integrity requirements, establish recovery objectives, inspect real legacy data sources, and make evidence-based infrastructure selections.

This package completes the six requested *planning and specification workstreams*. It deliberately does not invent facts that require operational access or business decisions. In particular:

- Tenant-isolation behavior is specified, but cannot be certified until implemented against the actual application database roles and tested.
- Approval/audit test cases are specified, but no tests have been executed against a running system.
- Backup and disaster-recovery controls are specified, but RPO/RTO targets must be selected by the business owner and validated against cost and operational capability.
- The legacy approval-ledger inventory method is complete, but source databases, backups and deployed environments have not been inspected; the existence or absence of historical rows is unknown.
- PostgreSQL remains the target database family. Its major version, extensions, hosting provider and managed-service configuration remain open pending compatibility and operational evidence.
- External object storage, KMS, FX and audit-archive providers remain unselected. No vendor is approved by this document.

**Readiness status: NOT READY for implementation authorization.** The design baseline is frozen; the evidence and owner decisions below remain gates.

## 1. Workstream 1 — Database security and tenant-isolation review

### 1.1 Security objectives

1. A tenant member can access only organisations in which that person has a current, active membership, and only records permitted by role, department assignment, classification, explicit grant and approval policy.
2. No query, relationship, background job, export, webhook, search, cache or administrative path may disclose another organisation's data.
3. Database integrity independently prevents cross-tenant references, even if an application validation is defective.
4. Sensitive-data access fails closed when classification, grant, membership, scope or authorization evidence is absent, expired, revoked or ambiguous.
5. Audit and approval evidence remains attributable, append-only and protected from ordinary application roles, including Founder and administrator roles.
6. Operational and recovery paths preserve the same tenant and classification protections as normal request paths.

### 1.2 Threat model and trust boundaries

| Threat / failure | Required protection | Evidence required before release |
|---|---|---|
| User changes an organisation or record ID in a request | Derive tenant context from authenticated active membership; authorize every object lookup | Cross-tenant negative tests for every tenant-owned resource family |
| Missing tenant predicate in a query | Tenant-leading query policy, composite tenant FKs, row-level security (RLS) as defence in depth | Query-path review and tests using actual runtime credentials |
| Cross-tenant relationship created by a bug | Composite `(organization_id, referenced_id)` foreign keys and unique tenant target keys | Constraint tests attempting mismatched tenant IDs |
| Pooled connection retains previous tenant context | Transaction-scoped tenant context, reset on checkout/check-in and on errors; fail closed when absent | Pool-reuse tests alternating tenants, including exceptions and cancelled transactions |
| Runtime connection owns tables or bypasses RLS | Separate migration/owner and runtime roles; runtime is not table owner, superuser or `BYPASSRLS`; least privilege | Role/grant inspection from deployed configuration |
| Background job or queue omits tenant context | Explicit tenant identity in trusted job envelope; revalidate membership/policy at execution; no global implicit context | Job replay, retry, malformed-envelope and cross-tenant tests |
| Export, report, search or cache bypasses normal authorization | Reapply tenant and classification checks at data-source and delivery boundaries; tenant-key cache namespaces | Export/search/cache isolation tests and audit evidence |
| Suspended or ended membership remains usable | Revoke sessions/tokens/grants and invalidate authorization caches; re-check status on sensitive operations | Session, refresh-token, API-token and cache invalidation tests |
| Sensitive grant is expired/revoked or too broad | Check subject, resource, action, classification, scope, start, expiry and revocation at use time | Boundary tests at start/expiry/revocation and resource mismatch |
| Privileged operator misuses access | Separation of duties, explicit grants, emergency access lifecycle, immutable audit, alerts and independent review | Privileged-action and emergency-access test evidence |
| Audit rows are changed or deleted | Runtime roles cannot update/delete, own table, bypass row security or disable protections; protected archive | Negative SQL privilege tests and archive integrity evidence |
| Restore reintroduces deleted/held data or weakens tenant controls | Restore into isolated environment, reapply hold/deletion ledger and verify policy/configuration before service | Restore and post-restore reconciliation exercise |

### 1.3 Mandatory database and application controls

**Identity and tenant context**
- Resolve a tenant only from the authenticated principal's current membership and an explicitly selected organisation context; never trust a client-supplied `organization_id` alone.
- Validate membership is active for every new session and revalidate on token refresh, privilege elevation and sensitive operations.
- Invited, suspended and ended memberships do not receive normal tenant access. Suspension revokes active sessions/tokens and grants; rejoining creates a new membership identity as already approved.
- System actors and service accounts must be explicitly scoped, attributable and non-interactive where possible. A background service must not become a universal tenant bypass.

**Relational integrity**
- Preserve V1.1 tenant-safe composite foreign keys on every tenant-owned relationship.
- Every tenant-owned row carries `organization_id`; actor references use same-tenant membership IDs, not bare global user IDs.
- No generic untyped tenant reference may replace the approved typed references.
- Restrictive deletion remains the default for memberships, approvals, audit, compliance, evidence and financial records. No broad cascade deletion.
- RLS is additional defence, not a substitute for composite FKs or application authorization.

**RLS and database roles**
- Define separate non-login ownership/migration roles and least-privilege runtime roles. Runtime credentials must not own protected tables, be superuser, or have `BYPASSRLS`.
- Enable and force RLS where selected for tenant-owned tables. Define explicit policies for normal tenant operations and narrowly scoped service operations.
- Set tenant context transaction-locally from trusted server-side identity; missing context denies access. Ensure pool reset on success, rollback, exception, timeout and cancellation.
- Administrative cross-tenant maintenance must use a separately controlled, time-limited, audited pathway; ordinary Founder or administrator UI roles do not imply database bypass.
- Revoke unnecessary schema, table, sequence, function and default privileges. Review SECURITY DEFINER functions, search paths and extension privileges.
- Migrations execute only through a controlled deployment identity after a separate authorization; application runtime cannot run DDL.

**Classification and grants**
- Enforce approved Public/Internal/Confidential/Restricted rules at read, create, update, delete, export, share, approve and administer actions.
- Role or department assignment alone never grants Confidential/Restricted access.
- Confidential grants expire within 30 days; Restricted grants within 24 hours. Verify grant state at access time; do not rely only on cached permissions.
- Restricted broad-scope exception requires two distinct independent approvers, one Security Authority, plus every affected receiving department's Classification Owner. No self-approval or one person filling multiple slots.
- Fail closed on missing or invalid classification, owner appointment, grant, policy version or authorization evidence.

**Audit and evidence**
- Application runtime roles cannot mutate/delete audit events, evidence-link history, approval decisions or other immutable records.
- Audit event payloads must minimize secrets and unnecessary personal data. Do not write passwords, tokens, encryption keys, full payment credentials or unredacted secrets to logs.
- Critical archive copies must be separately protected and integrity-verified at least daily. Audit disposal remains disabled until valid, distinct Legal and Security Authorities and the two-person approval workflow are operational.
- Every denied sensitive action, grant, role change, emergency access, export, approval, membership lifecycle event and privileged operation must be logged at an appropriate level without leaking sensitive payloads.

### 1.4 Tenant-isolation verification matrix

The test suite must exercise each operation family (read/list/search, create, update, delete/archive, export/share, approve/reject, background processing and restore) for at least two synthetic tenants, A and B.

| Test ID | Scenario | Expected result |
|---|---|---|
| TEN-001 | Active Tenant A member requests Tenant B record by guessed UUID | Deny/not found; no data or metadata leakage |
| TEN-002 | Tenant A inserts FK to Tenant B target using Tenant A organization_id | Database rejects composite FK |
| TEN-003 | Tenant A updates Tenant B record through altered route/body ID | Deny; no mutation |
| TEN-004 | Tenant A search, counts, dashboard, autocomplete and pagination | Results and aggregates contain Tenant A only |
| TEN-005 | Same pooled connection serves A then B | B sees only B; no A context retained |
| TEN-006 | Tenant context absent, malformed or expired | Fail closed |
| TEN-007 | Request throws/rolls back/cancels before connection reuse | Next tenant receives clean context |
| TEN-008 | Background job omits or forges tenant context | Reject/quarantine; no global fallback |
| TEN-009 | Webhook delivery, retries and idempotency key collide across tenants | Tenant-scoped delivery and key; no cross-tenant replay |
| TEN-010 | Cache key omits tenant or tenant changes | Test detects isolation failure; production cache key must include tenant |
| TEN-011 | Suspended member reuses old access/refresh token | Deny; sessions/tokens invalidated |
| TEN-012 | Ended member attempts access after rejoining under a new membership | Old identity denied; new identity follows current grants only |
| TEN-013 | Runtime role attempts table ownership, RLS bypass or DDL | Database denies |
| TEN-014 | Runtime role attempts UPDATE/DELETE of audit event | Database denies |
| TEN-015 | Restricted resource accessed with expired/revoked/wrong-resource grant | Deny and audit |
| TEN-016 | Founder or admin accesses confidential record without explicit grant | Deny |
| TEN-017 | Export contains rows across tenants or classification boundary | Block; no artifact delivered |
| TEN-018 | Restore into isolated environment and query both tenants | Tenant separation and RLS remain effective |
| TEN-019 | UUID collision or typed-reference mismatch across tenant | Constraint rejects |
| TEN-020 | Privileged maintenance path invoked without separate authorization | Deny and alert |

**Pass criteria:** all negative tests deny without side-channel disclosure; all positive tests permit only documented scope; database constraints independently reject cross-tenant relationships; tests run using actual non-owner runtime credentials; no unresolved critical/high tenant-isolation defect; evidence includes test version, schema version, database role, result and reviewer.

### 1.5 Review conclusion

The approved V1.1 model provides strong structural foundations (tenant-safe composite FKs, membership-scoped actors, restrictive deletion and typed subject references). It does not itself prove RLS policies, pool hygiene, application query scoping, background-job isolation, cache/export isolation or runtime privilege boundaries. These are implementation acceptance tests and must not be marked passed before execution.

## 2. Workstream 2 — Approval and audit integrity test specifications

### 2.1 Approval invariants under test

- One authoritative workflow: `approval_requests` and `approval_decisions`; no parallel decision ledger.
- Standard action snapshots one independent authorized approver; high-risk action snapshots two distinct independent authorized approvers.
- Requester cannot approve own request. Two high-risk approvers must be distinct from each other and requester.
- High-risk approvals may occur in parallel; first approval leaves request pending; only a second valid distinct approval satisfies quorum.
- One approver cannot fill both positions through delegation or multiple accounts/roles.
- Policy version, required count and decision-relevant policy snapshot are immutable for the submitted request.
- Rejection is terminal. Resubmission creates a new request identity linked to the prior request; original request/decisions remain unchanged.
- A duplicate decision by the same approver/request is rejected.
- A missing eligible approver leaves the request pending; no implicit or self-approval fallback.
- Decision, quorum transition and related subject update occur atomically with locking and idempotency.

### 2.2 Approval test catalogue

| Test ID | Scenario | Expected result |
|---|---|---|
| APR-001 | Standard request receives one eligible independent approval | Approved exactly once |
| APR-002 | Standard requester attempts own approval | Denied; request remains pending |
| APR-003 | High-risk request receives first approval | Remains pending |
| APR-004 | High-risk request receives second distinct eligible approval | Approved atomically |
| APR-005 | Same person submits both high-risk decisions | Second decision rejected; no quorum |
| APR-006 | Same approver submits duplicate/replayed decision | Unique constraint/idempotency prevents duplicate |
| APR-007 | Two high-risk approvals arrive concurrently | Exactly two distinct valid decisions; one terminal transition |
| APR-008 | Two concurrent requests race to approve one request with one remaining slot | No over-count, duplicate quorum or inconsistent state |
| APR-009 | Rejection races with approval | Serialized outcome; rejection terminal if committed first; no reopening |
| APR-010 | Rejected request receives a later approval | Reject; original remains rejected |
| APR-011 | Corrected request resubmitted | New request ID, fresh policy snapshot, linked prior request |
| APR-012 | Policy changes after request submission | In-flight request retains submitted snapshot/count |
| APR-013 | Approver membership suspended/ended before decision | Decision denied |
| APR-014 | Delegation expired, revoked, out of scope or chained | Decision denied |
| APR-015 | Delegate attempts to satisfy two high-risk positions | Denied |
| APR-016 | No eligible approver exists | Pending; no automatic bypass |
| APR-017 | Typed approval subject belongs to another tenant | Composite FK rejects |
| APR-018 | Zero or multiple subject references populated | Check constraint rejects |
| APR-019 | Subject mutation and approval request linking fail mid-transaction | Entire transaction rolls back |
| APR-020 | Retry after client timeout | Idempotent result; no second decision |
| APR-021 | High-risk classification changed after request submission | Existing snapshot governs; new request required for changed action/scope |
| APR-022 | Approver has role but lacks required explicit grant/authority | Decision denied |

**Concurrency method:** use synchronized sessions and repeat race cases under realistic isolation/locking. Assert one terminal status, exact decision cardinality, distinct actors, correct sequence, no lost update and consistent subject state. Run each race repeatedly; capture transaction traces and database errors.

### 2.3 Audit integrity invariants

- Audit records are append-only and immutable to application roles.
- Runtime credentials cannot own audit tables, mutate/delete rows, bypass RLS or disable controls.
- Audit identity and event-envelope descriptors remain stable; `entity_type/entity_id` are not treated as live foreign keys.
- Critical archive copies are protected separately from the primary database and integrity-verified daily.
- Legal holds suspend disposal only for scoped records; holds and release are audited.
- Audit disposal requires two distinct independent approvals: eligible Legal Authority and Security Authority; neither may approve own request; no single person can fill both roles.
- Disposal is disabled if either authority is absent, expired, conflicted, out of scope or ineligible.
- Retention defaults (7 years for critical security/financial/legal/approval records; 3 years for ordinary operational audit) are internal defaults only, subordinate to applicable law, contract, necessity and holds.

### 2.4 Audit and evidence test catalogue

| Test ID | Scenario | Expected result |
|---|---|---|
| AUD-001 | Runtime role UPDATE audit row | Database denies |
| AUD-002 | Runtime role DELETE audit row | Database denies |
| AUD-003 | Runtime role disables trigger/RLS or changes table ownership | Database denies |
| AUD-004 | Audit event has actor from another tenant | Composite FK rejects |
| AUD-005 | Critical event archived | Archive manifest, integrity metadata and source linkage recorded |
| AUD-006 | Daily integrity verification detects tampering | Alert, preserve evidence, open incident; no silent repair |
| AUD-007 | Archive object overwritten/deleted by ordinary runtime identity | Denied |
| AUD-008 | Disposal requested while legal hold active | Disposal blocked |
| AUD-009 | Disposal requested without current Legal Authority | Pending/blocked |
| AUD-010 | Disposal requested without current Security Authority | Pending/blocked |
| AUD-011 | Same person attempts both authority approvals | Denied |
| AUD-012 | Authority approves own disposal request | Denied |
| AUD-013 | One authority expires or becomes conflicted before execution | Revalidate; disposal blocked |
| AUD-014 | Two approvals present but do not reference same disposal request | Denied |
| AUD-015 | Archive manifest fails verification | Disposal blocked; incident escalated |
| AUD-016 | Retention period expires but a scoped hold remains active | Held records preserved; unrelated eligible records unaffected |
| AUD-017 | Hold released | Correct schedule resumes; release and subsequent disposal evidence retained |
| AUD-018 | Redaction/secret filtering | Credentials and unnecessary sensitive data absent from audit payload |
| AUD-019 | Audit table partitioning later proposed | Global identity, tenant/time access, append-only and hold semantics remain proven before approval |
| AUD-020 | Restore archive and verify chain of custody | Evidence, hashes, manifests and actor attribution validate |

### 2.5 Test execution and evidence protocol

Each test result must record: test ID, requirement reference, build/commit, schema version, database major version, role/privileges, tenant fixture, data classification, setup, action, expected result, actual result, pass/fail, logs/evidence reference, tester, independent reviewer and timestamp. Failures are triaged by severity; critical/high failures block release. Test data must be synthetic or appropriately masked. Security-sensitive evidence is classified and access-restricted.

No test is described as passed until actually executed against the implemented system. This package specifies tests only.

## 3. Workstream 3 — Backup, restoration and disaster-recovery requirements

### 3.1 Business decisions still required

The business owner must approve:
- **RPO (Recovery Point Objective):** maximum tolerable data loss measured in time.
- **RTO (Recovery Time Objective):** maximum tolerable service restoration time.
- Service tiers and operating hours, including whether the product must recover outside business hours.
- Availability target and acceptable maintenance windows.
- Geographic recovery requirements and permitted data locations.
- Budget and staffing for backup retention, replicas, archive, restore testing and on-call response.

Do not assume a numerical RPO/RTO. The technical team must present costed options and demonstrate achievable recovery times before the owner selects targets.

### 3.2 Required backup and recovery coverage

Inventory and protect, as applicable:
- Primary PostgreSQL database and transaction logs/WAL needed for point-in-time recovery.
- Object storage and evidence files, including immutable audit archive objects and manifests.
- Encryption keys, KMS key policies, key versions and recovery access procedures.
- Database roles, grants, RLS policies, extensions, configuration, migration history and deployment metadata.
- Provider configuration, secrets references, integration/webhook configuration and critical application configuration (never export plaintext secrets into ordinary backup files).
- Search indexes, caches and queues: identify which are rebuildable and which contain non-reconstructible state.
- External FX, notification, identity, storage and archive evidence needed to interpret historical records.
- Legal holds, deletion ledgers, retention schedules and data-subject request state required to preserve compliance controls after restore.

### 3.3 Baseline controls

1. Automated encrypted backups with documented frequency, retention and failure alerting.
2. Point-in-time recovery where supported, with WAL/transaction-log retention aligned to the approved RPO.
3. At least one logically and administratively separate recovery copy; critical audit archive must not share the same failure/deletion authority as the primary database.
4. Key recovery and rotation procedures tested; backup encryption is useless if keys cannot be recovered.
5. Access restricted to named roles with MFA and audited, time-limited break-glass procedures.
6. Backup jobs report completion, size, duration, age, integrity and destination; missing/stale backups page the accountable operator.
7. Backup retention must follow approved legal and business schedules; legal holds and deletion obligations must be considered.
8. Document provider outage, region outage, credential compromise, ransomware, accidental deletion, corruption, key loss and operator error scenarios.
9. Recovery environment must be isolated from production until integrity, tenant isolation, security configuration and data correctness are verified.
10. Restored data must not silently reactivate revoked users, expired grants, disabled jurisdictions, terminated transfers or completed deletion requests. Reconcile lifecycle/hold/deletion state before opening service.

### 3.4 Recovery runbooks required

- Database point-in-time restore to a chosen timestamp.
- Full-region or hosting-provider outage recovery.
- Object/evidence storage recovery and archive-manifest validation.
- KMS/key access recovery and controlled key rotation.
- Accidental destructive change / corruption recovery.
- Credential compromise and ransomware containment/recovery.
- Restore of application configuration, roles, RLS, extensions and secrets references.
- Reconciliation after restore: audit sequence, approval states, financial/FX snapshots, legal holds, membership revocations, deletion jobs and cross-system consistency.
- Controlled return to service, communication, incident closure and post-incident review.

### 3.5 Restore and disaster-recovery acceptance tests

| Test ID | Exercise | Pass condition |
|---|---|---|
| DR-001 | Restore latest full backup to isolated environment | Database starts; integrity checks pass |
| DR-002 | Point-in-time restore to selected timestamp | Recovered point matches requested timestamp within approved RPO |
| DR-003 | Restore after simulated destructive transaction | Data recovered; subsequent valid transactions reconciled |
| DR-004 | Restore database plus evidence objects | Every referenced critical evidence object is available and hash-valid |
| DR-005 | Recover using documented KMS procedure | Authorized recovery team can decrypt; unauthorized role cannot |
| DR-006 | Simulate primary region/provider outage | Recovery path meets owner-approved RTO/RPO |
| DR-007 | Restore roles, grants, RLS and extensions | Runtime least privilege and tenant isolation remain effective |
| DR-008 | Reconcile legal holds and deletion jobs | Held records remain protected; completed deletion obligations are not silently undone |
| DR-009 | Restore audit archive and verify manifests | Chain of custody and integrity validate |
| DR-010 | Fail a scheduled backup | Alert/escalation occurs within approved operational window |
| DR-011 | Restore under credential compromise scenario | Old compromised credentials are revoked; new secrets/keys applied |
| DR-012 | Full disaster exercise with timed runbook | Actual recovery time and data loss measured and reported |

### 3.6 Cadence and ownership

- Monitor every backup run and alert on failure or age threshold.
- Perform automated integrity checks on every backup where supported.
- Perform a documented restore test at least quarterly during initial operation; review cadence after evidence of service criticality and provider capabilities.
- Perform a full disaster-recovery exercise at least annually and after material architecture/provider changes.
- Verify critical audit archive integrity at least daily, consistent with approved policy.
- Assign accountable service owner, database operator, security reviewer and business incident decision-maker before production.
- Record actual RPO/RTO achieved, exceptions, corrective actions and approval.

**Open owner decision:** select RPO/RTO and service tiers after receiving at least two costed, evidence-backed recovery options. This package intentionally leaves the numeric targets blank.

## 4. Workstream 4 — Legacy data inventory and reconciliation plan

### 4.1 Known fact and limitation

The repository documentation identifies `decision_approvals` as a legacy name and defines `approval_decisions` as the single target decision ledger. A repository code search did not establish whether historical `decision_approvals` rows exist. Repository search is not evidence about production databases, backups, deployed schemas, exports or dormant environments.

**Current status:** source-system inventory not yet performed; row existence/count is UNKNOWN. Do not state the table is empty or absent.

### 4.2 Inventory scope

Create a source register covering:
- Every current and former production database.
- Staging, test, development, demo and customer-specific databases that may contain real records.
- Deployed schema versions and database snapshots.
- Automated and manual backups, point-in-time recovery windows and archived dumps.
- Data exports, CSV/JSON extracts, migration snapshots and operator-held copies.
- Old hosting accounts, cloud projects, regions and retired environments.
- Any previous application release or branch capable of writing approval records.
- Existing audit/archive storage and evidence objects associated with decisions.

For each source record: source ID, owner, environment, provider/account, region, database engine/version if known, schema version, backup dates, access authority, inventory operator, collection date, evidence location, integrity hash, inspection status and limitations.

### 4.3 Read-only inspection procedure

1. Obtain written authorization and named custodian for each source.
2. Preserve a source snapshot or read-only backup before inspection; record hash, timestamp, source and chain of custody.
3. Inspect schema/catalog metadata and all tables/views/partitions with names or mappings related to legacy approvals. Do not assume exact table name only.
4. Identify columns, constraints, indexes, triggers, foreign keys, tenant identifiers, actor references, timestamps, status/outcome values and related decision/request entities.
5. Count rows by source, tenant, date, status and outcome. Capture null distributions and duplicate candidate groups.
6. Profile actor mapping to current/historical membership identities; do not map a bare global user to a tenant without evidence.
7. Identify duplicate, orphaned, cross-tenant, malformed, missing-subject, ambiguous and conflicting records.
8. Identify linked attachments, approval comments, audit events, notifications and external evidence.
9. Reconcile row totals and source checksums against the preserved snapshot.
10. Have a second reviewer independently validate the inventory and sample reconciliation.

Inspection must be read-only. No schema changes, cleanup, deduplication, deletion, backfill or migration is authorized by this plan.

### 4.4 Mapping to the approved target ledger

Target is `approval_decisions`, attached to the corresponding `approval_requests` and their 21 typed approval-subject references under V1.1. Every source row receives one disposition:

- **Mapped:** complete, unambiguous mapping to target request, approver membership, outcome, decision time and evidence.
- **Mapped with documented transformation:** deterministic normalization that preserves source values and records transformation rule/version.
- **Quarantined unresolved:** missing or ambiguous tenant, actor, request, outcome, timestamp or subject mapping; preserved in restricted immutable archive and blocks cutover if material.
- **Proven duplicate:** only where independent evidence establishes duplicate semantics; retain source row IDs and duplicate rationale in manifest, never silently discard.
- **No source rows:** permitted only after all identified sources and backup windows are inspected, with signed evidence of scope and counts.

Required mapping fields include source system/database/table/primary key, source row hash, organization mapping evidence, request mapping, approver membership mapping, original actor identifier, outcome, original timestamp/timezone, reason/comment, delegation reference, subject mapping, linked evidence, transformation version, target key (if mapped), disposition, exception, reviewer and reconciliation timestamp.

### 4.5 Reconciliation acceptance criteria

- 100% of identified source rows have a manifest disposition.
- Source row counts reconcile to the preserved snapshot and extraction counts.
- Every mapped decision retains original actor attribution, tenant attribution, outcome and timestamp; no actor identity is guessed.
- Duplicate/orphan/ambiguous/cross-tenant rows are quantified and dispositioned with evidence.
- Evidence attachments and audit links are accounted for.
- Unresolved rows are preserved in a restricted immutable archive; cutover is blocked until owner accepts an explicit resolution plan.
- Independent reviewer signs off the manifest and source coverage.
- A rollback/restore point exists before any future migration.
- No source is declared clean merely because repository code search returned no matches.

### 4.6 Deliverables before migration authorization

1. Completed source-system register.
2. Read-only inspection logs and schema snapshots.
3. Counts/profile report by source and tenant.
4. Row-level lossless reconciliation manifest.
5. Actor/membership mapping register and unresolved cases.
6. Duplicate/orphan/ambiguous exception register.
7. Evidence/attachment reconciliation report.
8. Independent reviewer sign-off.
9. Cutover/rollback proposal for separate owner approval.

**Current blocker:** these source inventories and reports do not yet exist. This workstream is a complete procedure, not a completed data inspection.

## 5. Workstream 5 — External provider and PostgreSQL selection plan

### 5.1 PostgreSQL selection

PostgreSQL is the approved target database family, but major version and extensions remain open. Select only after:
- Confirming current vendor/community support lifecycle and security-update window at procurement time.
- Testing compatibility of chosen application libraries, migration tooling, drivers, backup/PITR tools, monitoring, extensions and hosting provider.
- Confirming support for required features: composite constraints, RLS/forced RLS, transaction isolation/locking, partial indexes, JSONB, required cryptographic/integrity functions and backup/WAL tooling.
- Reviewing extension supply chain, maintenance ownership, upgrade path and managed-service restrictions.
- Measuring representative workload and data volume before partition/index sizing.
- Running security and restore tests on the exact candidate version.

**Selection rule:** choose a currently supported PostgreSQL major version with a sufficiently long remaining support window, compatible managed-service offering and proven backup/restore path. Do not pin a major version in the frozen schema document until a dated compatibility assessment is approved.

### 5.2 Hosting/managed PostgreSQL scorecard

Score each candidate 0–5 and attach evidence. Suggested weights:

| Criterion | Weight |
|---|---:|
| Security controls, private networking, IAM, encryption and audit | 20% |
| Backup/PITR, restore evidence and achievable RPO/RTO | 20% |
| Availability, regional recovery and operational support | 15% |
| Data residency, subprocessors and cross-border transfer support | 15% |
| PostgreSQL compatibility, extensions and upgrade control | 10% |
| Performance, scaling and workload fit | 10% |
| Cost transparency, exit/export and portability | 5% |
| Support quality, incident communication and contractual terms | 5% |

**Mandatory disqualifiers:** cannot meet approved data location/transfer controls; cannot meet owner-approved recovery targets; no acceptable encryption/key custody; insufficient audit/access controls; cannot provide recoverable backups; unacceptable subprocessor/contract terms; or prevents required tenant/security controls.

Compare at least two credible candidates using the same workload, security questionnaire, recovery exercise, residency map, contract review and total-cost model. Include a self-managed option only if staffing and on-call capability are realistically funded.

### 5.3 Object/evidence storage

Requirements:
- Private-by-default buckets/containers; public access disabled.
- Tenant- and classification-aware authorization; opaque object keys; no direct permanent public URLs.
- Short-lived signed access where justified; server-side authorization before issuing.
- Encryption in transit and at rest, documented key ownership/rotation/recovery.
- Versioning or immutable retention/object lock where required for critical audit evidence; legal hold support.
- Integrity hashes, manifests, upload provenance, malware/content validation where applicable.
- Region/replication/backup locations visible in the data-residency register.
- Lifecycle policies aligned with retention, deletion and legal holds.
- Export and bulk download auditing, rate limits and scoped permissions.
- Full restore/export portability and tested object enumeration.

### 5.4 KMS and key custody

Compare provider-managed and customer-managed key options. Require:
- Clear key ownership, administrators, separation of duties and emergency recovery.
- MFA and role-based key administration; runtime application cannot administer or destroy keys.
- Rotation, revocation, versioning and cryptographic audit logs.
- Multi-region or recovery strategy consistent with residency rules.
- Tested recovery when the primary key administrator is unavailable.
- Documented behavior for encrypted backups, archived evidence and provider exit.
- Key destruction must be blocked while legal holds or retention obligations require decryptability.

### 5.5 FX provider

Requirements already approved:
- Configurable reputable source behind a provider adapter.
- Preserve original amount/currency and normalized amount/currency, rate, timestamp, source/evidence, precision and rounding rule.
- Rate no older than 24 hours at commitment time; missing/stale rates block the commitment.
- Manual override only with reason/evidence and independent authorization.
- Provider selection must assess currency coverage, historical rate availability, timestamp/market conventions, source reliability, SLA, rate corrections, API security, data retention, pricing and exportability.
- Test reproducibility of historical commitment calculations independent of provider availability.

### 5.6 Audit archive provider

Requirements:
- Separate security/account boundary or independently controlled storage plane from primary DB.
- Immutable/tamper-evident retention, object lock or equivalent, retention/legal-hold support and independent credentials.
- Daily integrity verification, signed/hash-chained manifests, evidence of verification and alerting.
- Encryption and KMS separation; recovery and key custody.
- Ability to export all data/manifests without proprietary lock-in.
- Independent Legal + Security dual approval for disposal; provider APIs must not offer an application bypass.
- Demonstrated restore, integrity verification, hold enforcement and deletion/disposal workflow.

### 5.7 Provider selection process and decision record

1. Confirm workload assumptions, data classes, countries, residency and controller/processor roles.
2. Publish a provider-neutral requirements questionnaire.
3. Shortlist at least two candidates per critical capability (database, object storage, KMS, FX, archive) where feasible.
4. Review security certifications and scope, data-processing terms, subprocessors, regions, incident notification, support access, deletion, exit and audit rights.
5. Run proof-of-capability in a non-production sandbox with synthetic data only.
6. Test tenant security, key recovery, backup restore, archive integrity, FX reproducibility and export portability.
7. Compare total cost at expected and growth scenarios, including egress, backup, support, logs, replicas and recovery.
8. Record weighted score, evidence, exceptions, residual risks, exit strategy and accountable owner.
9. Obtain separate owner approval before procurement or production configuration.

**No vendor is selected or approved here.** Candidate selection requires current quotations, contractual terms, data-location evidence and hands-on tests. This package is the plan and decision framework only.

## 6. Workstream 6 — Final implementation-readiness approval package

### 6.1 Readiness gates

| Gate | Required evidence | Current status |
|---|---|---|
| G-01 Physical schema and ERD baseline | Owner approval and frozen V1.1 docs | **APPROVED / FROZEN** |
| G-02 Permission and governance baseline | Owner-approved permission matrix and governance decisions | **APPROVED / DOCUMENTED** |
| G-03 Security/tenant-isolation design | This review and test catalogue | **PREPARED; execution pending** |
| G-04 Approval/audit integrity tests | Test catalogue and future execution evidence | **SPECIFIED; execution pending** |
| G-05 RPO/RTO and recovery design | Owner-selected targets, provider capability, restore evidence | **OPEN** |
| G-06 Legacy source inventory | Source register, snapshots, counts and row-level manifest | **NOT STARTED / UNKNOWN** |
| G-07 PostgreSQL version | Dated support/compatibility decision | **OPEN** |
| G-08 External providers | Security, residency, contractual, cost and recovery scorecards | **OPEN** |
| G-09 Country-specific legal assessment | Qualified counsel and jurisdiction evidence for each enabled country | **OPEN** |
| G-10 Workload/capacity evidence | Expected data volume, growth, query profile and load test plan/results | **OPEN** |
| G-11 Operational ownership | Named accountable DB, security, recovery, legal/privacy and service owners | **OPEN** |
| G-12 Implementation plan | Reviewed sequence, rollback, test strategy and delivery controls | **TO BE PREPARED AFTER GATES** |
| G-13 Separate implementation authorization | Explicit owner approval for migrations/code/deployment scope | **NOT GRANTED** |

### 6.2 Minimum conditions to declare implementation-ready

All mandatory design and business decisions must be resolved or explicitly scoped as non-blocking for a clearly limited development environment. Before production or real personal/customer data:
- Tenant-isolation and privilege tests pass using actual runtime roles.
- Approval/audit concurrency and immutability tests pass.
- RPO/RTO are approved and restore exercises demonstrate capability.
- Legacy data is inventoried and reconciled; no unexplained loss.
- PostgreSQL version and providers are selected with evidence and exit plans.
- Applicable jurisdiction/legal review is complete for enabled processing.
- Workload and capacity assumptions are validated.
- Operational owners, incident response, backup monitoring and recovery runbooks are assigned and rehearsed.
- A final security review finds no unresolved critical/high issue.
- Owner separately approves the implementation scope.

### 6.3 Explicit owner decisions requested

The owner is asked to review the completed specifications and decide:

1. **Approve the security and tenant-isolation control baseline and test catalogue** as mandatory implementation acceptance criteria.
2. **Approve the approval and audit integrity test catalogue** as mandatory acceptance criteria.
3. **Approve the backup/restore/DR requirements framework**, while leaving numerical RPO/RTO open until costed options and measured capability are presented.
4. **Approve the legacy data inventory and reconciliation procedure**, while acknowledging that source inspection and row counts remain unperformed and unknown.
5. **Approve the PostgreSQL/provider selection scorecards and process**, not any specific version, vendor, purchase or production configuration.
6. **Accept the final readiness gate register** and the determination that Founder OS is not yet authorized for implementation until the listed mandatory gates are evidenced and separately approved.

### 6.4 What approval of this package will and will not mean

Approval will:
- Accept these security, tenant-isolation, approval/audit, backup/recovery, legacy-inventory and provider-selection specifications as the documentation baseline.
- Authorize documentation updates and future evidence-gathering/planning within these boundaries.
- Preserve all previously approved schema, permission, legal, audit and governance decisions.

Approval will NOT:
- Declare that security, tenant isolation, backup or audit controls have been implemented or tested.
- Set numeric RPO/RTO, select a PostgreSQL major version, choose a cloud/database/storage/KMS/FX/archive vendor or approve spend.
- Establish that legacy approval data is absent or reconciled.
- Certify legal compliance in Kenya or any other jurisdiction.
- Authorize SQL, migrations, ORM models, application code, backfills, data transformation, procurement, deployment or production use.
- Modify the `main` branch or authorize a change to the frozen V1.1 schema.

## 7. Source-of-truth documents

- [Physical Database Schema Review V1.1](PHYSICAL-DATABASE-SCHEMA-REVIEW.md)
- [Entity Relationship Diagram](ENTITY-RELATIONSHIP-DIAGRAM.md)
- [Database Architecture](DATABASE-ARCHITECTURE.md)
- [Permission Matrix V1.0](PERMISSION-MATRIX.md)
- [Permission Schema Traceability](PERMISSION-SCHEMA-TRACEABILITY.md)
- [Migration Specification](MIGRATION-SPECIFICATION.md)
- [Technical Specification](TECHNICAL-SPECIFICATION.md)
- [Cross-Product Architecture Review](CROSS-PRODUCT-ARCHITECTURE-REVIEW.md)

## 8. Review sign-off record

| Role | Name / evidence | Status |
|---|---|---|
| Product owner | Explicit approval recorded on 2026-11-28; six workstream specifications approved | **APPROVED** |
| Security reviewer | Independent review of tenant/security controls and test evidence | Pending |
| Database reviewer | PostgreSQL/constraint/restore compatibility review | Pending |
| Legal/privacy reviewer | Jurisdiction-specific qualified review | Pending |
| Operations/recovery owner | RPO/RTO, provider capability and recovery exercise | Pending |

**Conclusion:** Founder OS has a frozen and owner-approved schema baseline, and the six readiness workstream specifications are now owner-approved. Founder OS is not yet implementation-ready. Evidence collection and closure of the open gates remain required; only then should a separate implementation authorization be requested.


## Owner Approval Record — Implementation Readiness Review V1.0

**Decision:** APPROVED by the product owner on 2026-11-28, exactly as documented in this review, including all six workstreams, open decisions, readiness gates and implementation restrictions.

**Approved scope:**
1. Database security and tenant-isolation review and test specifications.
2. Approval and audit integrity test specifications.
3. Backup, restoration and disaster-recovery requirements framework.
4. Legacy data inventory and reconciliation procedure.
5. PostgreSQL and external provider selection criteria and process.
6. Final implementation-readiness gate register and approval requirements.

**Open decisions expressly preserved:** numerical RPO/RTO; PostgreSQL major version and extensions; external database/hosting, object-storage, KMS, FX and audit-archive providers; country-specific legal assessments; actual legacy source-system inventory and findings; workload/capacity evidence; and named operational ownership. No provider, version, budget, jurisdiction activation or legacy-data disposition is approved by this decision.

**Implementation boundary:** This approval accepts the documentation baseline and planning/specification requirements only. It does not certify that controls or tests have been implemented or passed, does not establish that legacy data is absent or reconciled, and does not declare legal compliance or implementation readiness. It does not authorize SQL, migrations, ORM models, application code, backfills, data transformations, procurement, deployment or production activation. A separate explicit implementation authorization remains mandatory after the applicable readiness gates have been evidenced and reviewed.

**Branch and change control:** Approval is recorded on `architecture/technical-spec-v1`. The frozen Physical Database Schema Reconciliation V1.1 remains unchanged; any schema change requires a separate versioned proposal and owner approval. The `main` branch is not modified.

**Readiness status after approval:** The six workstream specifications are owner-approved. Evidence-dependent gates remain open; Founder OS is not yet implementation-ready and no implementation work is authorized.


## Evidence Collection and Gate-Closure Plan V1.0 — Owner Approved

The Product Owner approved [Evidence Collection and Gate-Closure Plan V1.0](EVIDENCE-COLLECTION-AND-GATE-CLOSURE-PLAN.md) on 2026-11-28. It establishes the six-workstream evidence sequence, accountable reviewers, evidence-register fields, mandatory stop conditions and final gate-closure decision process.

**Status:** Documentation and evidence-governance baseline approved. The approval does not mean tests have passed, legacy data has been inspected or reconciled, recovery capability has been demonstrated, providers have been selected, legal compliance has been certified or Founder OS is implementation-ready. Any source-system access requires separate authorization and read-only least-privilege controls. A separate explicit implementation authorization remains mandatory after the readiness gates are evidenced and reviewed.

**Restrictions:** No SQL, migrations, ORM models, application code, backfills, data transformations, provider procurement, deployment or production activation is authorized. The frozen Physical Database Schema Reconciliation V1.1 remains unchanged. The `main` branch is not modified.
