# Migration Specification — Founder OS

> Version 1.0 | Branch: `architecture/technical spec v1` | Status: Prepared for technical review; not executable SQL and not approved for production.

## 1. Scope
This document translates the product database architecture into an ordered, product-local migration plan. It preserves original business documentation and does not create application code or run migrations. Each product owns its PostgreSQL database, migration history, deployment and release cadence. No cross-product database FK or mandatory runtime dependency is allowed.

## 2. Ordered migration groups
001 foundation; 010 departments; 020 metric_definitions/objectives/decisions/risks/review_cycles; 030 metric_snapshots/key_results/initiatives/decision_approvals/issues/review_entries

The platform foundation is repeated locally in this database: organizations, users, memberships, invitations, audit_events, idempotency_keys, webhook_endpoints and webhook_deliveries. Confirm PostgreSQL extension availability (e.g. CITEXT) before enabling it.

## 3. Product-specific integrity requirements
Add issues table with severity/status/owner and optional department/objective/risk refs. Review entries use typed references. Test founder-only approvals, issue lifecycle, immutable snapshots and review history.

## 4. Role and permission matrix
Owner/Founder organization-wide visibility of ordinary operational information with explicit grants for confidential employee, financial, legal and other restricted records; Executive/Administrator restricted to delegated administrative scope; Department Lead limited to explicitly assigned departments (including multiple assignments); Contributor limited to own, assigned or explicitly shared work; Viewer/Advisor explicitly granted read-only access.

All roles are organization-scoped through active memberships. Apply least privilege and deny by default. Sensitive fields and record assignment require additional policy checks; roles alone do not grant access to every record. Audit exports, privileged reads, approvals, downloads and material state changes.

## 5. Shared database implementation standards
## Tenant and relational integrity
- Every tenant-owned table has UUID PK, organization_id NOT NULL and UNIQUE(organization_id,id).
- Every FK between tenant-owned tables is composite: (organization_id,parent_id) → parent(organization_id,id).
- Every actor/owner/approver FK is membership-scoped: (organization_id,user_id) → memberships(organization_id,user_id); require active membership at authorization time.
- Tenant-scoped unique constraints include organization_id or the appropriate tenant-owned parent scope.
- Use RESTRICT for audit, financial, legal, approval and evidence history. CASCADE only for disposable children after retention review.
- RLS is defense-in-depth; set tenant context from authenticated server identity and test with the non-owner application DB role.

## Permission baseline
All permissions are enforced server-side with deny-by-default policies. UI hiding is never authorization. Authorize reads, creates, edits, transitions, exports, attachment downloads, privileged reads, role changes, approvals and webhook actions independently. Verify organization, active membership, role, assignment and restricted-field access. Background jobs use scoped service identities and idempotency keys.

## Migration conventions
Use immutable ordered names: `YYYYMMDDHHMMSS_<sequence>_<description>`. Build deterministically from an empty database. For populated environments use expand → backfill → validate → contract. Never edit an applied migration. Each migration needs preconditions, postconditions, lock/availability assessment and a tested rollback where safe, otherwise a forward-repair plan. Backfills must be resumable, batched and idempotent. No real customer data in seeds.

## Validation and tests
- Empty-database migration and repeat-run drift check.
- Verify every FK, composite tenant FK, UNIQUE, CHECK and index.
- Cross-tenant parent and membership references rejected by PostgreSQL.
- Suspended membership and role downgrade denied by service authorization.
- RLS tested with application DB role, not superuser.
- Product-specific aggregate concurrency, approval and immutable-history tests.
- Backup restore and migration replay validated.
- Record schema diff, migration logs, test report and reviewer approval.

## 6. Rollout and rollback
For a new pilot database, use a deterministic baseline followed by feature migrations. For a populated database, use expand/backfill/validate/contract and avoid destructive changes until all application instances are compatible. Roll back only where data loss is impossible; otherwise use a forward-fix migration. Take and verify a backup before high-risk transformations.

## 7. Sign-off checklist
- [ ] Original business-documentation traceability reviewed.
- [ ] Technical specification and ERD match migration order.
- [ ] Field types, nullability, defaults and enums approved.
- [ ] Composite tenant FKs and membership references approved.
- [ ] Role/permission matrix and restricted fields approved.
- [ ] Retention, legal hold, export and erasure rules approved.
- [ ] Migration plan tested on empty and upgrade databases.
- [ ] Product owner and technical reviewer sign-off recorded.

**Status:** Migration specification prepared. Executable SQL/ORM migrations remain intentionally uncreated pending sign-off.


## Step 3 reconciliation — migration design sequence (not executable)

This section updates the design order to account for the approved Founder OS Permission Matrix V1.0 and the proposed schema entities. It is a planning specification only. **Do not generate, run, or deploy migrations on the basis of this section.**

### Proposed logical migration sequence

1. **Foundation and tenant integrity:** confirm organization, user and membership keys; composite tenant-scoped uniqueness/FKs; active-membership authorization assumptions; RLS context strategy.
2. **Core Founder OS domain:** departments, metric definitions/snapshots, objectives, key results, initiatives, decisions, decision approvals, risks, issues, review cycles and review entries. Resolve typed review-entry references before creating constraints.
3. **Sensitive access grants:** add access-grant storage with organization, subject membership, resource/classification, action scope, grantor, reason, validity and revocation lifecycle.
4. **General approvals:** add approval requests, decisions and scoped delegations. Preserve or explicitly map existing decision-specific approval data to the general workflow; do not create two competing sources of truth.
5. **Emergency access:** add request and independent review records, expiry/revocation and notification evidence.
6. **Audit hardening:** establish append-only privileges, database-level update/delete rejection, restricted runtime DB roles and optional tamper-evident external checkpoint/archive design. Validate owner/superuser threat boundaries.
7. **Membership lifecycle and revocation:** confirm lifecycle columns or event table; verify session/token invalidation and authorization cache behavior.
8. **Authorization verification:** test every permission-matrix rule, sensitive access path, approval separation, export, emergency access and tenant boundary using non-owner application DB credentials.

### Required pre-migration design decisions

- Choose typed nullable FKs versus allow-listed `reference_type/reference_id` for review entries; document integrity trade-offs.
- Define sensitive-resource grant granularity (resource instance, resource class, or both), allowed action vocabulary, grant expiry and revocation behavior.
- Implement the approved configurable approval cardinality: one independent approver for standard approval-required actions and two distinct independent approvers for high-risk actions. Collect the two high-risk approvals in parallel. Define rejection/resubmission behavior and configure delegation limits and expiry.
- Define organization-specific financial approval threshold and currency basis before enabling financial approval workflows.
- Confirm the proposed 24-hour emergency review target or set another owner-approved target.
- Decide membership lifecycle fields versus a dedicated append-only lifecycle event entity.
- Define audit retention, restricted audit-read permissions, database owner controls, and whether external tamper-evident archival is required.
- Define exceptional data-erasure process consistent with legal hold, retention, privacy and immutable audit obligations.

### Required test evidence before migration approval

- Cross-tenant FK and membership reference attempts fail at PostgreSQL constraint level.
- Inactive/suspended membership cannot read, mutate, export or approve; revocation invalidates active sessions/tokens within the approved security target.
- Access grants fail closed when absent, expired, revoked, mismatched or outside action/resource scope.
- Requesters cannot approve their own requests, including through delegation or role changes; approvers cannot exceed delegated action/scope/limit.
- Runtime application DB role cannot update/delete audit rows or disable audit protections.
- Emergency access is time-bounded, least-privilege, logged and independently reviewable; it cannot alter audit history.
- Export and privileged-read actions generate audit evidence.
- Tests run using the non-owner application DB role and verify tenant context does not leak across pooled connections or background jobs.

**Current status:** These steps are proposed for review only. No migration files have been generated or executed; no application code has been started.


## Owner-approved schema decision — department assignment model

The approved schema must include `membership_department_assignments` before migration planning is finalized. It provides an explicit many-to-many assignment between active organization memberships and departments, with tenant-safe composite FKs, effective dates, revocation metadata and audit events. A Department Lead's authorization scope is the union of active assigned departments, subject to record classification, action permissions and sensitive grants. Assignment revocation must be tested for prompt enforcement. This is a design requirement only; no migration is authorized.


## Owner-approved decision — configurable approval cardinality

The migration design must preserve approval policy at request time. Add request-level required approval count (1 or 2), risk classification and immutable approval-policy version/snapshot. Standard approval-required actions require one independent approver; high-risk actions require two distinct independent approvers. Neither approver may be the requester, and the two approvers must be distinct from one another. The request may transition to approved only after the required count of eligible decisions exists.

Default high-risk classes: sensitive permission changes, administrator removal, critical security-setting changes, deletion/closure of designated critical records, bulk exports and contractual/legal commitments. Additional high-risk classes require authorized, audited configuration. Financial commitments above the configured threshold require at least one independent approver; two are required when the action is also classified high-risk.

Update the previous generic approval-cardinality pre-migration item to this approved one-or-two rule. Parallel collection of the two high-risk approvals is owner-approved. Rejection/resubmission behavior remains unresolved. No executable migration is authorized.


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


## Owner-approved financial approval threshold requirements

The future migration design must support organization-specific financial commitment thresholds denominated in each organization's configured default currency. The configuration and any changes to it must be auditable and protected by the approved authorization policy.

Financial commitment and approval-request persistence must retain the original amount and currency. Where conversion is required, also persist the normalized amount and organization currency, the exchange rate applied, the rate timestamp, and the rate source/evidence. Preserve the threshold/policy context used when the approval request was submitted. Do not mutate the original transaction amount during normalization.

Approval enforcement must require one independent approver for an above-threshold commitment, or two distinct independent approvers when it is also classified as high-risk. The requester cannot approve their own request. This must work with the previously approved approval snapshot and parallel-decision lifecycle.

Before migration implementation, finalize the authoritative FX source, acceptable rate age, missing/stale-rate fallback behavior, and numeric precision/rounding convention. Missing conversion data must never silently suppress a required approval.

**Status:** Owner-approved logical migration requirement only. No migrations or application code are authorized.

## Owner-approved approval delegation requirements

Future schema and migration design must persist explicit organization-scoped approval delegations with delegator and delegate memberships, permitted action types, resource or organizational scope, creation reason, validity start and expiry, and revocation metadata. Tenant-safe foreign keys and appropriate indexes/uniqueness protections are required.

Authorization must ensure that delegated authority never exceeds the delegator's effective permissions or scope. A delegation is valid only within its time window. Revocation must immediately prevent authorization of future decisions, and expired or revoked delegations must not authorize new approvals. Approval decisions made under delegation must preserve the actual decision-maker and delegation context for audit purposes.

Enforce requester self-approval prevention and require two distinct people for high-risk approval requests even when one or both decisions are delegated. The initial policy disallows delegation chaining and re-delegation unless separately approved. Expiry or revocation must not rewrite completed historical decisions.

**Verification:** Include scope, tenant isolation, time-window, revocation, self-approval, distinct-approver, attribution and historical-integrity tests. No migrations or application code are authorized.

## Owner-approved emergency access review requirements

Future schema and migration design must persist each emergency access event's reason, activating membership, approved scope, activation timestamp and automatic expiry timestamp. Emergency access must be temporary and must not create standing access. Expiry enforcement must terminate the emergency grant.

Every event must be independently reviewed within 24 hours after activation. The reviewer must not be the activator and must hold the required review authority. Persist reviewer identity, review timestamp, outcome, findings and follow-up actions. A missed deadline must trigger an alert/escalation to the designated security authority without closing or erasing the outstanding review obligation.

The audit model must preserve activation, use, expiry, revocation, review and escalation evidence. Verification must cover reviewer independence, deadline enforcement, overdue escalation, automatic expiry and historical audit integrity.

Before implementation, define the maximum emergency-access duration and organization-specific escalation recipient/routing configuration. No migrations or application code are authorized.

## Owner-approved membership suspension and removal requirements

Future schema and migration design must represent suspension and removal as distinct membership lifecycle states/transitions. Suspension temporarily disables organization access while preserving the membership identity and history; restoration is an explicit authorized and audited transition. Suspended memberships must not retain usable sessions, tokens or authorization.

Removal ends active membership and must revoke active sessions, tokens, credentials, access grants and cached authorization state. Removal must preserve the membership record and historical audit events, approvals, assignments and attributable work according to retention/access policy. Persist the actor, reason and timestamp for suspension, restoration and removal. Enforce the existing independent approval workflow for removals classified as sensitive or approval-required.

A returning person must receive a new membership identity linked to the prior membership through a tenant-safe relationship. Do not reactivate or rewrite the removed membership record. Verification must cover access revocation, restoration authorization, sensitive-removal approval, historical preservation and linked rejoining. No migrations or application code are authorized.

## Owner-approved audit retention and tamper-evidence requirements

Future schema and migration design must preserve audit events as append-only, immutable records. Application, Founder and administrative runtime roles must not update or delete historical events. Enforce restrictions through database grants and database-level mutation guards; ensure runtime roles do not own audit tables and cannot bypass protections. Preserve event attribution, timestamp, tenant scope and integrity metadata.

Support authorized, auditable organization retention policies with periods that comply with applicable legal, regulatory and contractual obligations. Model legal/investigation holds so scheduled disposal is suspended for affected evidence. Any authorized disposal must first preserve evidence required by law, contract, policy or active hold; disposal must be controlled, scoped, attributable and audited.

Critical audit events must be copied to a separately protected external tamper-evident archive that supports integrity verification. Record archive creation, verification, restoration, retention changes and authorized disposal in audit evidence. External archive controls supplement primary database immutability.

Verification must cover mutation denial, role privilege boundaries, retention changes, legal holds, preservation-before-disposal, archive integrity and audit of archive/disposal operations. Before implementation, define event-class retention schedules, jurisdiction rules, archive technology/provider, verification cadence and disposal authority. No migrations or application code are authorized.

## Owner-approved sensitive-data access grant policy

The migration design must include the `access_grants` entity before sensitive-data authorization is implemented. The logical record must include organization, subject membership, resource type and scope, permitted action(s), granting actor membership, mandatory reason, creation timestamp, start and expiry timestamps, and revocation timestamp, revoking actor and reason.

Use tenant-safe composite foreign keys for organization and membership relationships. Add appropriate indexes for active grants by organization, subject membership, resource scope and expiry. Enforce valid time windows and prevent invalid or duplicate active grants where appropriate. Resource identifiers must be tenant-validated; use concrete composite foreign keys when the resource table supports them.

Application authorization must require both ordinary role/action permission and a matching active grant for every protected sensitive/confidential read or action. Founder, administrator or Department Lead status alone must never imply a grant. Grant scope is limited to the minimum resource and action set required. Missing, future, expired, revoked, mismatched or cross-tenant grants fail closed. Revocation must immediately affect subsequent checks and invalidate relevant authorization caches.

Audit grant creation, changes, activation, protected access decisions, expiry and revocation through append-only audit events. Preserve attribution, scope, action, decision, reason where applicable and timestamps. Do not store unnecessary sensitive payloads in audit records.

**Migration verification:** Test tenant-safe constraints; grant creation and attribution; start/expiry behavior; least-privilege resource/action matching; denial without a grant; expiry and immediate revocation; stale-cache invalidation; unauthorized grant administration; and complete audit evidence.

Before migration approval, finalize resource-class taxonomy, controlled action vocabulary, maximum grant duration and any exceptional broad-scope approval process.

**Status:** Owner-approved logical migration requirement only. No executable SQL, migration or application code is authorized.

## Owner-approved data classification migration requirements

Implement a controlled classification value on protected resources with exactly these owner-approved levels: `public`, `internal`, `confidential` and `restricted`. Missing or invalid classifications must fail closed; migration/backfill planning must explicitly classify existing records rather than silently treating unknown data as Public.

Authorization requirements:
- Public: only explicitly approved for public disclosure; never bypass tenant isolation or publish records automatically.
- Internal: require active organization membership, tenant scope and applicable role/action permission.
- Confidential: require ordinary role/action permission and a matching active `access_grants` record for the subject, resource and requested action.
- Restricted: require ordinary authorization and a narrowly scoped active grant, stronger monitoring and configured independent approval for designated access/grant actions.
- Founder, administrator and Department Lead status alone do not override classification or substitute for a grant.
- Enforce classification server-side on reads, writes, exports and actions. Exports inherit source classification and applicable export approvals/audit controls.
- Classification changes require authorization, reason and audit evidence. Sensitive downgrades follow approval rules and preserve prior values in history.

**Migration verification:** validate allowed classification values; explicit backfill of existing records; fail-closed behavior; all four levels across every access path; grant lifecycle and tenant isolation; role-only denial for Confidential/Restricted; downgrade controls; export inheritance; and Restricted-data monitoring/approval evidence.

Before migration approval, finalize resource taxonomy, Restricted-data approval triggers, classification ownership and retention mapping. This is a logical migration requirement only; no executable SQL, migration or application code is authorized.

## Owner-approved classification ownership migration requirements

Represent the department-scoped designation of an authorized **Data Classification Owner** and preserve its assignment lifecycle and audit history. The creator may assign an initial classification only according to approved rules and cannot use creation rights to override classification policy. Classification Owners may review and raise sensitivity within their authorized scope.

A downgrade from Confidential or Restricted must require an independent authorized approval under configured approval cardinality. The requester cannot approve their own downgrade. Preserve the existing higher classification until all required approvals are complete. Every classification change must record actor, reason, previous classification, new classification and timestamp in append-only audit evidence. Owner assignment and reassignment must also be authorized and audited.

For records with missing or invalid classification, fail safe: treat them as Internal for access control and prohibit public disclosure until explicit approval. When ownership/classification is disputed, retain the more protective level pending review. Downgrades must not bypass grants, tenant isolation or ordinary role/action controls.

**Migration verification:** owner assignment scope and lifecycle; creator assignment validation; owner review/upgrade; independent downgrade approval and self-approval rejection; unchanged level while approval is pending; complete audit history; missing/invalid classification handling; dispute escalation; and no access-control bypass through downgrade.

Before migration approval, finalize the department owner designation workflow, dispute escalation owner and detailed role mapping. This is a logical migration requirement only; no executable SQL, migration or application code is authorized.

## Owner-approved classification dispute resolution migration requirements

Support a dispute workflow that routes a classification dispute first to the authorized Data Classification Owner for the responsible department. If unresolved, escalate to the explicitly designated Founder OS Security Authority, who makes the final internal classification decision under organization governance policy. Validate the decision-maker's assigned authority; Founder or administrator status alone is not sufficient. Preserve independence and prohibit self-approval for approval-required actions.

While a dispute is open, retain the more protective disputed classification. Block downgrade, publication and access expansion until the dispute is resolved. Store append-only evidence of the dispute, prior and proposed classifications, decision-maker, reasoning, decision timestamp and follow-up actions. Security Authority appointment and reassignment must be authorized and audited.

**Migration verification:** owner-first routing; escalation; designated-authority validation; independence/self-approval; protective classification enforcement; blocked premature downgrade/publication/access expansion; complete decision audit evidence; and appointment/reassignment history.

Before migration approval, finalize the Security Authority role/appointment and backup coverage, response deadline, and external/legal appeal path. This is a logical migration requirement only; no executable SQL, migration or application code is authorized.

## Owner-approved Security Authority appointment migration requirements

Support an explicit designation of a primary Founder OS Security Authority appointed by the Founder and a separate authorized backup. Persist each designation's scope, effective date, appointing actor and lifecycle status; retain historical appointment evidence after replacement or revocation. Document backup activation conditions and enforce only the backup's expressly assigned scope when active.

Appointment, replacement, scope changes and revocation must follow applicable independent approval requirements and be attributable, reasoned and audited. Neither primary nor backup may approve their own approval-required actions. Founder appointment authority does not bypass required independent approval or conflict-of-interest controls.

**Migration verification:** primary/backup distinction; designation scope and effective dates; authorized appointment lifecycle; independent approval; self-approval/conflict denial; backup activation/deactivation; least-privilege enforcement; and historical appointment audit preservation.

Before migration approval, finalize backup activation triggers, appointment review cadence and exact approval routing for appointment changes. This is a logical migration requirement only; no executable SQL, migration or application code is authorized.

## Owner-approved Security Authority review schedule migration requirements

Persist review due dates and review history for primary and backup Security Authority appointments. Require review at least every six months and trigger an immediate out-of-cycle review when an appointee leaves the organization, changes role or scope, becomes conflicted, is suspended or may otherwise be ineligible. Reviews confirm eligibility, independence, scope, backup coverage and appointment status.

Expired or revoked appointments must not authorize decisions or approvals; do not silently extend an appointment. Replacement and scope changes follow the approved appointment lifecycle and applicable independent approval rules. Record reviewer, review date, outcome, findings and follow-up actions in append-only audit evidence. Flag and escalate overdue reviews to the designated governance authority.

**Migration verification:** six-month due-date calculation; event-triggered reviews; expiry/revocation enforcement; no implicit extension; review history and audit evidence; overdue escalation; and controlled replacement/scope changes.

Before migration approval, finalize the overdue escalation recipient and grace/escalation timing. This is a logical migration requirement only; no executable SQL, migration or application code is authorized.

## Owner-approved Security Authority overdue-review escalation migration requirements

The migration design must support the owner-approved overdue escalation schedule for primary and backup Security Authority appointment reviews. When a review becomes overdue, notify the primary Security Authority immediately. If the review remains incomplete 24 hours after becoming overdue, notify the backup. If it remains incomplete 48 hours after becoming overdue, escalate to the Founder. All intervals are measured from the overdue timestamp, not from the time a prior notification is delivered.

Persist sufficient review/escalation state to identify the appointment under review, due/overdue timestamp, current completion status and escalation stage. Preserve each notification/escalation as attributable append-only evidence, including recipient, stage, timestamp and delivery/result status. The review obligation must remain open until the review is completed and recorded; neither notification nor escalation closes it. Later escalation stages must not be issued once the review is completed.

**Migration verification:** due-to-overdue transition; immediate primary notification; 24-hour backup notification; 48-hour Founder escalation; completion before a threshold suppresses later stages; notification failure does not close the review; open obligation persists until completion; escalation events are attributable and duplicate-safe; and audit history cannot be altered or deleted.

**Status:** Owner-approved logical migration requirement only. No executable SQL, migration or application code is authorized.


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

## Comprehensive audit reconciliation — migration design decisions and prerequisites

The approved decisions in the consolidated governance section supersede earlier pre-migration bullets that still describe the following as undecided: one-or-two approval cardinality and parallel high-risk approvals; rejection/resubmission; typed review-entry FKs; financial threshold/currency basis; emergency review deadline, activation authority and four-hour maximum; Confidential/Restricted grant durations and authorization; audit retention baseline, legal holds, daily archive verification and dual-authority disposal; action vocabulary; department Classification Owner primary/backup and dispute deadline; Security Authority primary/backup, one-year term, six-month reviews and overdue escalation.

### Migration design must include these logical capabilities

1. Department Classification Owner primary/backup appointment records, distinct from Department Lead assignments.
2. Security Authority primary/backup appointment records, maximum one-year term, scope, backup activation, six-month/event-triggered reviews and history.
3. Emergency request/activation records with requester, subject, activator, activation path, scope, four-hour maximum expiry, revocation and independent review due within 24 hours.
4. Organization financial threshold policy and immutable request-time FX evidence; stale/missing rates block the workflow, manual override requires independent approval.
5. Versioned audit retention policies, legal/investigation holds, daily archive verification events, and disposal workflow records requiring independent Legal and Security Authority approvals.
6. Export job/artifact lifecycle records with private storage metadata, classification, expiry and download/access evidence.
7. Approval request/decision relationships for all approval-required workflows, including sensitive grants, broad Restricted exceptions, appointment changes where required, FX overrides and audit disposal.

All new tenant-owned records require tenant-safe composite keys/FKs, membership-scoped actors, appropriate indexes and deletion restrictions preserving evidence. These are logical requirements only; do not generate SQL or migration files under this approval.

### Remaining release blockers

- Legal Authority and Department Classification Owner appointment policies are owner-approved. Audit disposal must remain disabled until valid, independent Legal Authority and Security Authority appointments and the required dual-approval decision path are operational.
- Department Classification Owner appointment authority and lifecycle workflow must be specified.
- Complete jurisdiction/privacy/data-residency and retention review before production; longer legal/contractual requirements override the approved baseline.
- Select the actual FX and external archive providers and validate their security, availability, data location and evidence capabilities.
- Finalize export artifact retention/expiry and storage configuration.

**Status:** Audit reconciliation of logical migration requirements and unresolved release blockers. This is not executable SQL and does not authorize migration generation or application code.


## Owner-approved Legal Authority appointment policy — migration design requirement

The logical migration design must represent a primary and separate backup Legal Authority appointed by the Founder, each with explicit organization scope, membership, role, appointing actor, start date, maximum one-year expiry, status, six-month review history, backup activation conditions and replacement/revocation history. Appointment changes (including renewal, replacement and scope changes) require independent approval under the applicable approval policy. No appointment silently renews, and a Legal Authority cannot approve their own appointment or appointment change.

Audit-disposal requests must link to two distinct approval decisions: one from an eligible appointed Legal Authority and one from an eligible appointed Security Authority. Neither authority may approve its own disposal request, and one person cannot satisfy both roles. If either authority is unavailable, conflicted, expired or ineligible, disposal remains pending and must not execute. Existing retention, legal-hold, preservation, append-only audit and disposal-evidence requirements remain in force.

These are logical migration requirements only. This approval does not authorize SQL, migration files, application code or deployment.


## Owner-approved Department Classification Owner appointment policy — migration design requirement

The logical migration design must represent a primary and a separate backup Data Classification Owner for each department, appointed by the Founder. Each assignment must be tenant- and department-scoped and record the assigned membership, role, appointing actor, reason, start date, maximum one-year expiry, status and historical changes. Both appointments require review at least every six months. No silent renewal is permitted; expired appointments cannot authorize classification decisions.

The backup may act only when the primary is unavailable, conflicted or ineligible, and only within the recorded departmental scope. Appointment, renewal, replacement, scope change and revocation require independent approval under the applicable approval policy and audit evidence. Neither owner may approve their own appointment or an approval-required classification downgrade they requested. Preserve the existing Confidential/Restricted downgrade controls and Security Authority dispute escalation.

These are logical migration requirements only. This approval does not authorize SQL, migration files, application code or deployment.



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

**Approved:** 2026-11-28. This records migration-planning constraints only; it does not authorize creating or running migrations.

Any future migration plan must preserve a configurable, organisation-scoped jurisdiction register, effective-dated/versioned legal obligations, assessment and approval history, and links from processing activities to all applicable jurisdictions. It must preserve historical legal-rule snapshots so future regulatory changes do not rewrite prior approvals or obligations.

Kenya is the first jurisdiction selected for assessment and initial baseline. Uganda, Tanzania, Rwanda, Nigeria, South Africa and Ghana are suggested assessment priorities only; they must not be seeded as legally assessed or activated. Do not encode a fixed supported-country list. A jurisdiction/processing activation gate must require documented assessment and approval before the affected operations begin.

Physical data location, remote access, subprocessors and onward transfers must be separately representable. Exact field-level schema and migration ordering remain pending review. No SQL, migration files, ORM models or application code are authorized by this approval.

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


## Owner-approved Physical Schema Open Decisions V1.0 — migration planning constraints

The owner approved the physical-schema design direction on 2026-11-28. Any future migration plan must respect these constraints:

1. Preserve the global user identity and historical membership IDs. Enforce one current membership per organisation/user across invited, active and suspended states; rejoining after an ended membership creates a new linked membership.
2. Use normalized evidence links and normalized child/junction tables for relational collections. Do not migrate relational arrays into opaque JSON or retain unchecked polymorphic evidence references.
3. Remove the circular processing-activity/retention-schedule relationship by making the schedule point to its activity.
4. Replace unchecked approval subject type/ID pairs with typed tenant-safe subject references.
5. Keep `approval_decisions` as the only authoritative decision ledger. Before any legacy migration, inspect `decision_approvals` data and produce a lossless mapping/reconciliation report; do not assume the table is empty and do not drop history.
6. Enforce approval quorum with transaction-level locking and atomic state transition; include concurrent approval, rejection and duplicate-decision tests.
7. Preserve immutable audit history and dual-authority audit-disposal controls. Partitioning and external archive implementation depend on volume, provider, key-custody and recovery evidence.
8. Keep export storage and FX providers behind adapters. Provider choices are not approved.
9. Apply inherited evidence classification and explicit grants; JSONB fields require versioning, validation and approved size limits.
10. Do not select PostgreSQL major version, partition interval, external providers, country legal rules or RPO/RTO from assumptions.

Country-specific legal review and business-approved RPO/RTO remain release prerequisites. This approval is documentation/design direction only; it does not authorize executable SQL, migration files, data transformation, ORM models, application code or deployment. A separate implementation authorization is required after physical schema approval.


## Physical schema reconciliation V1.1 — migration safety requirements

The controlling proposed physical model is documented in [PHYSICAL-DATABASE-SCHEMA-REVIEW.md](PHYSICAL-DATABASE-SCHEMA-REVIEW.md). No migration is authorized by this documentation update.

Before any future migration proposal:

1. Inventory every source environment, database, backup and deployed schema that may contain legacy `decision_approvals` rows. Repository code-search results alone do not prove that source data is absent.
2. Produce source counts and a row-level reconciliation manifest covering organisation, actor membership, outcome, timestamp, reason/evidence, duplicate/orphan/ambiguous rows and exact target `approval_decisions` mapping.
3. Do not discard or fabricate approval history. Preserve unresolved rows in a restricted immutable archive and block cutover until disposition is approved.
4. Plan tenant-safe composite keys and typed FK creation order, including pending-subject → approval-request → subject approval-reference transaction sequencing where necessary.
5. Backfill normalized evidence, recipient, data-subject, region, transfer, incident and legal-hold junctions with pre/post counts, duplicate checks and tenant-integrity validation.
6. Verify retention schedules are linked only from schedule to processing activity; remove any draft reciprocal FK before schema approval.
7. Test approval quorum, rejection races, legal-hold/disposal locking, active-membership checks, and append-only audit controls using non-owner runtime credentials.
8. Validate restore, RPO/RTO and archive integrity before production cutover; these objectives remain unselected pending business approval.

This is a migration planning constraint only. It does not authorize executable SQL, migrations, backfill, ORM models, application code or deployment.

 
## Physical Schema V1.1 — Owner Approval and Freeze

**Owner decision:** Approved by the product owner on 2026-11-28.

**Approved baseline:** Founder OS Physical Database Schema Reconciliation V1.1, including tenant-safe typed relationships, normalized compliance and evidence links, the 21 typed approval-subject references, typed access-grant resource links, financial commitment and FX evidence records, approval quorum/concurrency rules, audit immutability, legal-hold/disposal controls, and restrictive historical deletion.

**Status:** The physical schema and ERD are frozen as the approved documentation/design baseline on `architecture/technical-spec-v1`. This freeze means subsequent design changes require an explicit, versioned change proposal and owner approval. It does not represent a deployed or tested database.

**Explicitly open:** country-specific legal assessments; business-approved RPO/RTO; object-storage, KMS, FX and archive provider selections; PostgreSQL major version/extensions; workload measurements, partition/index tuning and numeric JSONB limits. These remain pre-implementation or affected-production release gates.

**Approval boundary:** This approval authorizes documentation/design freeze only. It does not authorize executable SQL, migrations, ORM models, application code, backfills, data migration, provider procurement, deployment, production activation or legal-compliance certification. Each requires separate approval and supporting evidence.

**Legacy approval-ledger safeguard:** The existence or absence of historical `decision_approvals` data has not been established by repository code search. Source databases, backups and deployed environments must be inventoried and reconciled losslessly before any migration proposal or cutover.



## Implementation Readiness Review V1.0 — Owner Approval and Migration Boundary

The product owner approved the six-workstream Founder OS Implementation Readiness Review V1.0 on 2026-11-28. This approval accepts the security/tenant-isolation, approval/audit test, backup/recovery, legacy inventory/reconciliation and provider/PostgreSQL selection specifications, plus the readiness gate register. It does **not** authorize migrations or any migration preparation that changes data or schema. Source-system inventory and lossless legacy reconciliation remain prerequisites; the existence or absence of legacy approval rows remains unknown until source databases, backups and deployed environments are inspected. No SQL, migration files, ORM models, application code, backfills, data transformations or deployment are authorized. A separate explicit implementation authorization is required.
