# Founder OS — Permission-to-Schema Traceability V1.0

**Status:** Proposed reconciliation for product-owner review  
**Policy source:** `PERMISSION-MATRIX.md` V1.0 (approved)  
**Branch:** `architecture/technical-spec-v1`  
**Scope:** Logical schema and enforcement traceability only  
**Implementation boundary:** No migrations, SQL, ORM models, application code, or database changes are authorized.

## 1. Purpose

This document maps each approved permission-policy obligation to the logical data structures and enforcement responsibilities needed to implement it. It is a design traceability aid, not a claim that the proposed entities already exist in a database.

## 2. Traceability matrix

| Approved policy requirement | Logical schema support | Enforcement responsibility | Verification evidence |
|---|---|---|---|
| Five organization-specific roles | `memberships.role_key` and membership status | Resolve role from active membership; deny by default | Role-by-action positive and negative tests |
| Restricted Founder access | Membership role plus `access_grants` | Organization-wide ordinary operational visibility; sensitive records require explicit grant | Founder denied confidential record without grant; allowed within grant |
| Executive delegated administration | `memberships`; `approval_delegations` where approval authority is delegated | Check explicit admin capability, scope, action and expiry | Admin cannot perform undelegated admin or sensitive action |
| Department Lead scope | `departments`; department references on domain records; membership-to-department assignment model (must be finalized) | Enforce assigned department on every read/write | Cross-department access denied |
| Contributor assigned/shared scope | Domain owner/assignee references; explicit sharing/access grants | Enforce own/assigned/shared record scope | Unassigned and unshared records denied |
| Viewer/Advisor read-only scope | `access_grants` or explicit share grants | Permit only read actions for explicitly shared resources; expiry/revocation enforced | Writes and default exports denied |
| Sensitive employee/financial/legal access | `access_grants` | Validate subject, organization, resource/classification, actions, validity and revocation | Missing, expired, revoked or mismatched grants denied |
| Approval-required actions | `approval_requests`, `approval_decisions` | Server-side state machine and eligible approver validation | No action completes before required approval |
| No self-approval | Requester/approver membership references | Compare stable membership identities in transactional approval path; delegation cannot bypass | Self-approval denied, including role elevation/delegation cases |
| Delegated approver authority | `approval_delegations` | Enforce action, scope, limit, validity and revocation | Out-of-scope/expired delegation denied |
| Immutable audit history | `audit_events` | Runtime DB role INSERT/SELECT only; DB-level UPDATE/DELETE rejection; tightly controlled ownership | Runtime role cannot update/delete or disable protection |
| Audit read restrictions | `memberships` plus permission policy | Authorize audit reads separately and audit privileged reads | Unauthorized audit access denied and recorded |
| Emergency access | `emergency_access_requests`, `emergency_access_reviews` | Strong verification, minimum scope, expiry, notifications and independent review | Emergency access limited, logged and reviewable |
| Data exports | `audit_events`; export job/evidence record (specific entity decision remains open) | Check export scope; sensitive and bulk export approval; protect generated artifacts | Export records actor, scope, purpose, timestamp and outcome |
| Tenant isolation | `organization_id`; composite tenant-scoped unique keys/FKs; RLS | Derive tenant from authenticated server context; validate active membership on every operation | Cross-tenant FK, API, background job and RLS tests fail closed |
| Suspension/removal | `memberships.status` plus lifecycle fields or append-only lifecycle events | Revoke sessions/tokens and authorization caches; preserve historical actor attribution | Suspended/removed user denied promptly; history retained |
| No ordinary permanent deletion | Status/archive lifecycle and audit evidence | Deny hard delete in application roles; exceptional erasure governed separately | Delete requests cannot bypass retention/legal hold controls |
| Issues and risk distinction | `issues`, `risks`, optional issue-to-risk relationship | Keep separate workflows and histories | Issue can exist without risk; linkage remains tenant-safe |
| Review-entry references | Typed nullable FKs preferred, or strict allow-listed type/ID | Verify target type and same-organization ownership | Invalid type, missing target and cross-tenant target rejected |

## 3. Proposed logical entities and purpose

| Entity | Purpose | Key design notes |
|---|---|---|
| `access_grants` | Explicit sensitive-record/resource access | Subject and grantor memberships; resource/classification; action set; reason; start/expiry/revocation |
| `approval_requests` | Reusable approval workflow for different action types | Requester membership, action/target, reason, status, timestamps and validated payload |
| `approval_decisions` | Approver outcomes | Approver membership, outcome, reason and timestamp; requester must differ |
| `approval_delegations` | Explicit delegated approval authority | Action/scope/limit, start/expiry/revocation; no self-approval loophole |
| `emergency_access_requests` | Emergency access request/grant lifecycle | Identity verification, reason, incident context, minimum scope, grantor, expiry/revocation |
| `emergency_access_reviews` | Independent post-event review | Reviewer membership, findings, outcome and review timestamp |
| `audit_events` (hardened) | Append-only accountability record | Runtime insert-only privilege; update/delete rejection; optional external tamper-evidence |
| `issues` | Risks & Issues workflow entity | Distinct from risks; optional tenant-safe relationship |
| Membership lifecycle fields or event entity | Suspension/removal/reinstatement evidence | Preserve actor attribution; revoke active sessions/tokens |

These entities are proposed logical design. The final field-level schema, constraints, indexes, deletion behavior and ORM representation require review before migration generation.

## 4. Important design caveats and unresolved decisions

1. **Department assignment:** The current schema references departments on business records but does not fully define how a membership is assigned to one or more departments. Decide whether to add a membership-department join entity with effective dates and a primary department indicator.
2. **Approval cardinality:** Decide whether each action type requires one approver, a quorum, sequential stages, or conditional combinations. The proposed `approval_decisions` structure must enforce the selected cardinality.
3. **Decision approvals:** Decide how existing `decision_approvals` rows map to the general approval workflow. There must be one authoritative approval outcome, not competing records.
4. **Export evidence:** Decide whether exports need a dedicated `export_jobs`/artifact record in addition to audit events. Generated files require private storage, expiry and access controls.
5. **Audit threat model:** Database triggers and runtime privilege restrictions protect against application-role tampering, not an unrestricted database owner/superuser. Decide whether external append-only archival or cryptographic checkpoints are required.
6. **Membership revocation:** Decide between lifecycle columns and a dedicated append-only membership event table. Either approach must invalidate active sessions/tokens and authorization caches.
7. **Review-entry references:** Prefer typed composite FKs. If an allow-listed type/ID pair is chosen, document the absence of a conventional FK and enforce same-tenant target validation in services.
8. **Financial threshold:** Configure threshold and currency basis per organization before enabling the workflow.
9. **Emergency review deadline:** The permission matrix proposes a 24-hour target; confirm or change before release.
10. **Retention and erasure:** Define jurisdiction-aware retention, legal hold, privacy erasure and audit retention policy before production.

## 5. Required security and data-integrity tests

- Every role/action combination is tested for both permitted and forbidden cases.
- Founder sensitive-data access without an explicit active grant is denied.
- Department, assignment and explicit-share boundaries are enforced on reads and writes.
- Suspended membership cannot read, mutate, approve, export or download attachments.
- Requester cannot approve their own request, including via delegation or membership/role changes.
- Delegated approver cannot exceed action, scope, limit or validity.
- Runtime DB role cannot UPDATE or DELETE audit rows and cannot disable audit protections.
- Cross-organization references are rejected by composite foreign keys and service authorization.
- Emergency grants expire, revoke and require independent review; audit history remains protected.
- Sensitive and bulk exports require correct authorization and generate evidence.
- Tests use the non-owner application DB role and validate RLS/tenant context across pooled connections and background jobs.

## 6. Review status

This traceability matrix is prepared for product-owner review. It does not imply that any proposed entity, constraint, trigger, policy or test has been implemented.

**No migrations have been generated or executed. No application code has been started. No changes have been made to `main`.**


## Owner-approved decision — multiple department assignments

**Decision:** A Department Lead may manage multiple explicitly assigned departments.

**Schema support:** Add `membership_department_assignments`, a tenant-scoped join entity connecting an organization membership to a department. Store assignment start/end, revocation, assigning membership and optional reason. Composite tenant-safe FKs must prevent cross-organization assignments.

**Enforcement:** Department Lead access is restricted to active assigned departments. Multiple assignments combine only as a union of those departments; they do not grant access to unassigned departments or override confidential-record grants, action permissions or approval rules. Assignment changes are audited and revocation is enforced promptly.

**Verification:** Test a Lead assigned to two departments can access permitted records in both; cannot access a third unassigned department; loses access promptly when one assignment is revoked; and cannot bypass sensitive-data or approval controls through department assignment.


## Owner-approved decision — configurable approval cardinality

**Approved policy:** Standard approval-required actions require one independent authorized approver. High-risk approval-required actions require two independent authorized approvers. Requesters cannot approve their own requests.

**Default high-risk classes:** sensitive permission changes; administrator removal; critical security-setting changes; deletion/closure of designated critical records; bulk exports; and contractual/legal commitments. Additional action types may be designated high-risk only through authorized, audited configuration. Financial commitments above the organization-configured threshold require one independent approval unless the applicable risk classification also requires two.

**Schema and enforcement:** Store the required approval count (1 or 2), risk classification and immutable policy version/snapshot on each approval request. Each approval decision identifies a distinct active approver membership. For two-approval requests, both approvers must be distinct from the requester and each other, with explicit authority for the action and scope. Delegation cannot let one person fill both approval slots. If enough eligible independent approvers are unavailable, the request remains pending.

**Verification:** Test one-approval completion; high-risk requests remaining pending after one approval; completion after two distinct eligible approvals; duplicate approver rejection; requester self-approval rejection; delegated self-approval rejection; and policy edits not changing requirements on already-submitted requests.

**Open design details:** rejection/resubmission rules; organization-specific financial thresholds and currency basis. Parallel collection of high-risk approvals is owner-approved.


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


## Owner-approved financial approval threshold policy

| Policy requirement | Schema / authorization traceability |
|---|---|
| Organization sets its own financial commitment threshold | Organization-scoped configuration stores threshold amount and default currency; configuration changes are authorized and audited. |
| Commitments in another currency are compared consistently | Preserve original amount/currency plus normalized amount/currency, exchange rate, rate timestamp, and rate source/evidence. |
| Preserve audit evidence | Never replace the original transaction amount with the converted amount; retain the threshold/policy context applied at request time. |
| Above-threshold commitment | Require at least one independent authorized approver; requester cannot approve their own request. |
| Above-threshold and high-risk commitment | Apply the existing two-distinct-independent-approver rule. |
| Missing or stale FX data | Must not silently bypass approval; provider, rate-age limit, fallback, and rounding rules remain unresolved pre-implementation items. |

**Status:** Owner-approved policy. No migrations or application code are authorized.

## Owner-approved approval delegation policy

| Policy requirement | Schema / authorization traceability |
|---|---|
| Explicit, limited delegation | Store delegator, delegate, organization, permitted actions, resource/organizational scope, reason and validity window. |
| No privilege escalation | Delegate authority cannot exceed the delegator's effective permissions or scope. |
| Time-bounded authority | Enforce start and expiry; expired delegations cannot authorize new decisions. |
| Immediate revocation | Record revocation actor, timestamp and reason; revoked delegations cannot authorize future decisions. |
| Preserve attribution | Each delegated approval decision records the actual decision-maker and delegation context. |
| No self-approval | Delegation cannot allow a requester to approve their own request. |
| Distinct high-risk approvers | One person cannot fill both required approval slots through direct and delegated authority. |
| No implicit delegation chain | Delegation chaining/re-delegation is disallowed unless separately authorized by a future policy. |

Completed approval decisions remain attributable historical records; later expiry or revocation does not rewrite them. No migrations or application code are authorized.

## Owner-approved emergency access review deadline

| Policy requirement | Schema / authorization traceability |
|---|---|
| Justified, limited emergency access | Persist reason, activating membership, approved scope, activation time and expiry. |
| Automatic expiry | Enforce expiry and terminate emergency access when the approved duration ends. |
| Independent review within 24 hours | Record a reviewer distinct from the activator, review time, outcome, findings and follow-up. |
| Overdue review escalation | Alert the designated security authority when the 24-hour deadline is missed; keep the review obligation open. |
| Auditability | Preserve activation, access use, expiry, revocation, review and escalation in the protected audit trail. |
| Review quality | Assess justification, scope and duration compliance, and remediation needs. |

The maximum emergency-access duration and escalation recipient/routing configuration remain open implementation prerequisites. No migrations or application code are authorized.

## Owner-approved membership suspension and removal lifecycle

| Policy requirement | Schema / authorization traceability |
|---|---|
| Suspension is temporary | Preserve membership identity and history; record status transition, actor, reason and timestamp. |
| Suspended members lose access | Revoke or invalidate sessions/tokens and block organization authorization while suspended. |
| Authorized restoration | Record restoration as an explicit audited lifecycle transition. |
| Removal ends active membership | Revoke sessions, tokens, credentials, access grants and cached authorization state. |
| Preserve historical evidence | Retain membership, audit events, approvals, assignments and attributable work under retention/access policy. |
| Sensitive removal approval | Enforce the existing independent approval workflow when the removal is classified as approval-required. |
| Rejoining | Create a new membership identity linked to the prior membership; do not rewrite or reactivate the removed record. |

All lifecycle transitions must be attributable and audited. No migrations or application code are authorized.

## Owner-approved audit retention and tamper-evidence policy

| Policy requirement | Schema / authorization traceability |
|---|---|
| Immutable audit history | Append-only audit events; application, Founder and administrative roles cannot update/delete; database-level protections and least-privilege runtime roles enforce this. |
| Configurable retention | Authorized organization retention policy defines periods and is itself audited. |
| Legal and investigation holds | Holds suspend disposal of affected evidence until formally released. |
| Evidence preservation | Preserve records required by law, contract, policy or active hold before any authorized disposal. |
| Controlled disposal | Disposal is narrowly scoped, attributable, authorized and itself audited; no silent deletion. |
| External tamper evidence | Critical events are copied to a separately protected external archive with integrity verification. |
| Archive lifecycle audit | Archive creation, verification, restoration, retention changes and disposal are recorded. |

**Implementation prerequisites:** define retention periods by event class and jurisdiction, archive technology/provider, verification cadence and authorized disposal authority. No migrations or application code are authorized.

## Owner-approved sensitive-data access grant policy

| Permission / control requirement | Required schema and enforcement trace |
|---|---|
| Explicit grant for sensitive/confidential records | `access_grants` records the subject membership, resource scope and permitted actions. |
| Grant is attributable and justified | Store granting actor membership, mandatory reason and creation timestamp. |
| Time-bounded access | Store `starts_at` and `expires_at`; reject access outside the effective window. |
| Immediate revocation | Store revocation timestamp, revoking actor and reason; re-check grants on every protected request and invalidate relevant authorization caches. |
| Least privilege | Match the grant to the exact resource/resource class and controlled action(s); no implied wildcard access. |
| Role is not a substitute for a grant | Founder, administrator and Department Lead status/assignment alone does not authorize sensitive-data access. Enforce ordinary role/action permission AND a matching active grant. |
| Tenant isolation | Use tenant-safe composite FKs for subject, grantor and revoker memberships; validate resource organization. |
| Auditability | Append-only audit events for grant lifecycle, protected access decisions, expiry and revocation, including actor, subject, scope, action, decision and timestamp. |

**Required negative and lifecycle tests:** no grant; scheduled grant before start; active grant within scope; action outside scope; resource outside scope; expired grant; revoked grant; cross-tenant subject/resource; unauthorized grant or revocation; stale cache after revocation; and missing audit event. All unauthorized cases must fail closed.

**Status:** Owner-approved policy and schema traceability. Resource-class taxonomy, controlled action vocabulary, maximum grant duration and exceptional broad-scope rules remain open for pre-migration design. No migrations or application code are authorized.

## Owner-approved data classification policy

| Owner-approved rule | Schema / authorization consequence |
|---|---|
| Four controlled levels: Public, Internal, Confidential, Restricted | Resource records carry a validated classification; unknown or missing values fail closed. |
| Public means explicitly approved for public disclosure | Public classification does not itself publish a record or bypass tenant isolation. |
| Internal is organization-only | Require active membership, tenant scope and applicable role/action permission. |
| Confidential requires explicit access | Require ordinary role/action authorization AND an active `access_grants` record matching subject, resource and action. |
| Restricted receives strongest controls | Require ordinary authorization and narrowly scoped active grant; apply stronger monitoring and configured independent approval for designated access/grant actions. |
| Role is not a classification override | Founder, administrator and Department Lead status alone do not grant Confidential or Restricted access. |
| Classification changes are controlled | Require authorized actor, reason and append-only audit evidence; sensitive downgrades follow approval rules and preserve history. |
| Exports inherit classification | Apply source classification, export permissions, required approvals and audit controls to exported data. |

**Required tests:** all four levels across read/write/export/action paths; missing or invalid classification; absent/expired/revoked/out-of-scope grants; role-only access attempts; cross-tenant attempts; unauthorized classification changes and downgrade bypass; Restricted-data monitoring and approval; and export classification inheritance.

**Open before migration approval:** resource taxonomy, Restricted-data approval triggers, classification ownership and retention mapping. No migrations or application code are authorized.

## Owner-approved classification ownership and change policy

| Owner-approved rule | Schema / authorization consequence |
|---|---|
| Each department designates a Data Classification Owner | Maintain an authorized owner assignment scoped to the department/resources; changes are audited. |
| Creator assigns initial classification using approved rules | Creation does not authorize arbitrary classification or override. |
| Classification Owner may review and raise sensitivity | Owner action must be authorized and attributable. |
| Confidential/Restricted downgrade requires independent approval | Apply configured approval cardinality; requester cannot approve their own downgrade; retain old higher level until approval completes. |
| Every change preserves history | Append-only audit evidence stores actor, reason, previous level, new level and timestamp. |
| Unclassified/invalid records fail safe | Treat as Internal for access control and never Public; explicit approval is required before public disclosure. |
| Disputed/unclear classification | Retain the more protective level pending authorized review. |
| Downgrade cannot bypass controls | Continue enforcing grants, tenant isolation and ordinary role/action authorization. |

**Required tests:** creator classification validation; owner assignment and reassignment; authorized review/upgrade; independent Confidential/Restricted downgrade approval; self-approval rejection; unchanged classification while pending; audit completeness; missing/invalid classification; dispute escalation; and attempted access-control bypass by downgrade.

**Open before migration approval:** department owner designation workflow, dispute escalation owner and detailed role mapping. No migrations or application code are authorized.

## Owner-approved classification dispute resolution

| Owner-approved rule | Schema / authorization consequence |
|---|---|
| Department Classification Owner reviews first | Route dispute to the authorized owner for the affected department/resource. |
| Unresolved dispute escalates to Founder OS Security Authority | Maintain an explicitly designated, authorized Security Authority role/assignment; Founder/admin status alone is insufficient. |
| Security Authority makes final internal decision | Validate assigned authority and preserve decision attribution; independence is expected and self-approval remains prohibited for approval-required actions. |
| More protective classification remains while dispute is open | Block downgrade, publication and access expansion until resolution. |
| Decision is permanently auditable | Append-only record includes dispute, prior/proposed levels, decision-maker, reasoning, timestamp and follow-up actions. |
| Authority appointment/reassignment is controlled | Authorize and audit designation changes and preserve historical attribution. |

**Required tests:** owner-first routing; unresolved escalation; unauthorized decision rejection; independence/self-approval; protective classification during dispute; blocked downgrade/publication/access expansion; complete decision evidence; and designation/reassignment audit history.

**Open before migration approval:** Security Authority appointment/role and backup coverage, response deadline, and external/legal appeal path. No migrations or application code are authorized.

## Owner-approved Security Authority appointment policy

| Owner-approved rule | Schema / authorization consequence |
|---|---|
| Founder appoints primary Security Authority | Store explicit designation, scope, effective date and appointing actor; audit appointment. |
| Separate authorized backup is required | Preserve distinct primary and backup assignments, scopes and documented activation conditions. |
| Backup authority is limited | Backup status grants no authority beyond explicitly assigned scope and active conditions. |
| Primary and backup cannot approve their own approval-required actions | Apply requester/approver independence checks to appointment and approval workflows. |
| Appointment lifecycle is controlled | Appointment, replacement, scope change and revocation follow applicable independent approval requirements and retain actor, reason, effective time and immutable history. |
| Founder cannot bypass governance controls | Founder appointment power remains subject to required independent approval and conflict-of-interest rules. |

**Required tests:** primary/backup distinction; scope/effective dates; authorized appointment changes; independent approval; self-approval/conflict denial; backup activation/deactivation; no implicit authority escalation; and retained historical attribution.

**Open before migration approval:** backup activation triggers, appointment review cadence and exact approval routing for appointment changes. No migrations or application code are authorized.

## Owner-approved Security Authority review schedule

| Owner-approved rule | Schema / authorization consequence |
|---|---|
| Review primary and backup at least every six months | Store review due date and review history for each appointment. |
| Immediate review after departure, role/scope change, conflict, suspension or eligibility concern | Support event-triggered review and promptly re-evaluate appointment eligibility. |
| Expired/revoked appointments cannot authorize decisions | Validate active appointment status at decision time; do not silently extend appointments. |
| Reviews preserve evidence | Record reviewer, date, outcome, findings and follow-up actions in append-only audit history. |
| Overdue reviews are escalated | Flag overdue review and route to designated governance authority. |
| Replacement/scope changes remain controlled | Apply appointment lifecycle and applicable independent approval rules. |

**Required tests:** six-month due dates; event-triggered review; expiry/revocation denial; no automatic extension; review audit completeness; overdue escalation; and replacement/scope-change approval.

**Open before migration approval:** overdue escalation recipient and grace/escalation timing. No migrations or application code are authorized.

## Owner-approved Security Authority overdue-review escalation schedule

| Owner-approved rule | Schema / authorization consequence |
|---|---|
| Primary notified immediately when review becomes overdue | Create an attributable notification/escalation event at the overdue threshold. |
| Backup notified after 24 hours overdue if still incomplete | Support a second timed escalation stage and preserve recipient and timestamp. |
| Founder notified after 48 hours overdue if still incomplete | Support a third timed escalation stage with attributable escalation evidence. |
| Review stays open until completed | Notifications, delivery and escalation do not satisfy the review obligation or change it to completed. |
| Every notification/escalation is auditable | Append-only evidence records review, escalation stage, recipient, timestamp and delivery/result status. |
| Escalation stops after completion | Do not issue later escalation stages after the review is completed and recorded. |

**Required tests:** immediate primary notification; backup notification at 24 hours; Founder escalation at 48 hours; completed-before-threshold suppression of later notifications; review remains open after notification; complete immutable notification/escalation evidence; and duplicate-safe processing.

**Status:** Owner-approved escalation schedule. Measure all intervals from the time the review becomes overdue. No migrations or application code are authorized.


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

## Comprehensive audit reconciliation — traceability closure and outstanding controls

This addendum supersedes earlier traceability rows and caveats that label Department Lead assignment, approval cardinality, typed review-entry references, FX freshness/fallback/rounding, emergency duration/review/escalation, access-grant duration/authority, classification ownership, audit retention/archive cadence/disposal, or Security Authority appointment/review timing as undecided. The latest owner-approved decisions recorded in the sections above are authoritative.

| Approved requirement | Required logical schema support | Enforcement / test evidence |
|---|---|---|
| Primary and backup Department Classification Owners | Department-scoped owner-assignment record with membership, role, scope, effective period and lifecycle history | Only assigned owner acts for that department; backup only on approved trigger; appointment and revocation audited |
| Primary and backup Security Authority; one-year term | Security Authority appointment record with scope, primary/backup, start/expiry, activation conditions and review history | No expired/revoked authority; six-month and event-triggered reviews; no silent renewal |
| Emergency activation fallback | Emergency request stores requester, subject, activator and activation path (primary/backup/Founder fallback) | Eligibility, conflict and requester/subject/activator separation; four-hour expiry; independent review within 24 hours |
| FX policy | Organization financial policy plus immutable per-request conversion evidence and override approval link | Rate no older than 24 hours; stale/missing rate blocks flow; override independently approved; reproducible currency rounding |
| Audit retention and holds | Versioned event-class retention policy, legal/investigation hold, archive verification and disposal workflow records | 7-year critical / 3-year ordinary baseline, longer legal requirement wins, daily archive verification, disposal requires independent Legal + Security authorization |
| Export artifact lifecycle | Export job/artifact record linked to actor, scope, classification, approval, private storage metadata, expiry and access history | Scope and bulk approval enforced; private artifact access, expiry and downloads audited |
| Restricted broad-scope exception | Approval request with two distinct independent decisions, one from Security Authority, plus receiving department owner authorizations | No self-approval, no one filling both slots, each department scope authorized, fail closed |

**Reconciled governance status:** Legal Authority and Department Classification Owner appointment policies, and the jurisdiction-aware compliance policy, are now owner-approved and documented. Audit disposal remains disabled until valid Legal and Security Authority appointments and the required independent dual-approval path are operational. Country-by-country legal assessments, exact FX/archive/export provider choices and production evidence remain release prerequisites.

**Status:** Owner-approved policies are traceable to required logical structures above. This is design documentation only; no migrations or application code are authorized.


## Owner-approved Legal Authority appointment policy — traceability

| Approved requirement | Required logical schema support | Enforcement / test evidence |
|---|---|---|
| Founder appoints primary and separate backup Legal Authority | Organization-scoped appointment records with role, membership, scope, appointing actor, effective dates and history | Both roles are separately assigned; appointment actions audited |
| Maximum one-year term and six-month reviews | Start/expiry fields and appointment review history | Expired appointments cannot authorize; reviews due at least every six months; no silent renewal |
| Backup activation | Activation record with trigger, actor, time and scope | Backup acts only when primary unavailable, conflicted or ineligible and only within recorded scope |
| Independent appointment changes | Approval request/decision relationship for appointment, renewal, replacement and scope changes | Appointee cannot approve own appointment/change; applicable approval cardinality and separation rules enforced |
| Dual-authority audit disposal | Disposal request linked to two distinct decisions, one Legal Authority and one Security Authority | Both authorities independently eligible; neither approves own request; same person cannot fill both roles; if either unavailable/conflicted/expired/ineligible, disposal remains pending |

The existing retention baseline, legal/investigation holds, longer-preservation precedence, append-only audit protections and disposal evidence rules remain unchanged. Legal Authority appointment and disposal are tenant-scoped and audited. No migrations or application code are authorized.


## Owner-approved Department Classification Owner appointment policy — traceability

| Approved requirement | Required logical schema support | Enforcement / test evidence |
|---|---|---|
| Primary and separate backup for each department | Organization- and department-scoped appointment assignments linked to eligible memberships | Exactly one active primary and one active backup per department, subject to an explicitly governed vacancy state |
| Founder appoints both owners | Appointing Founder membership, reason and appointment event | Appointment actor is authorized; appointment is audited |
| Maximum one-year term; six-month reviews | Effective start/expiry and review history | Expired appointment cannot authorize; review due at least every six months; no silent renewal |
| Backup activation | Activation record with trigger, actor, time and department scope | Backup acts only when primary unavailable, conflicted or ineligible and only within recorded scope |
| Independent appointment changes | Approval request/decision references for appointment, renewal, replacement and scope change | Neither the primary nor backup owner may approve their own appointment or appointment change; applicable approval cardinality and separation-of-duties controls are enforced |
| No self-approval of requested downgrade | Classification change request linked to requester and independent decision | Owner cannot approve an approval-required downgrade they requested; Confidential/Restricted downgrade rules remain enforced |
| Auditability and dispute continuity | Append-only audit events and links to classification dispute workflow | Appointment, review, activation, change and revocation events attributable; unresolved disputes retain protective classification and escalate to Security Authority after two business days |

No migrations or application code are authorized by this documentation approval.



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

## Owner-approved international compliance coverage model — V1.0 traceability

**Approved:** 2026-11-28.

| Approved requirement | Logical traceability requirement | Enforcement / evidence |
|---|---|---|
| Configurable international coverage | Organisation-scoped jurisdiction register; no hard-coded country allow-list | Multiple applicable jurisdictions can be recorded for one organisation and processing activity |
| Kenya first | Kenya assessment/baseline record with legal sources, effective version, owner and review evidence | Revalidate official sources before production; no certification implied |
| Assess before operating in another country | Jurisdiction assessment and activation lifecycle linked to processing activities | Affected processing remains blocked until required assessment and approval are recorded |
| Country-specific obligations | Versioned obligations for rights, breaches, retention, residency, transfers and controller/processor duties | Apply effective jurisdiction rules; fail closed on missing or unresolved requirements |
| Cross-border safeguards | Transfer records linked to origin/destination, recipient, processing, legal mechanism, safeguards and approval | Block missing, expired or invalid safeguards; include remote access, subprocessors and onward transfers |
| Historical legal integrity | Immutable/effective-dated rule version references or snapshots on decisions | New legal versions do not silently rewrite prior decisions or records |
| Assessment priorities | Candidate metadata only for Uganda, Tanzania, Rwanda, Nigeria, South Africa and Ghana | Candidates are not marked assessed or activated by this approval |

This is traceability documentation, not a finalized physical schema. No migrations, SQL or application code are authorized.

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


## Physical Schema Open Decisions V1.0 — permission and governance traceability

Owner approval dated 2026-11-28 adds the following governance traceability requirements:

| Approved rule | Required schema/design trace |
|---|---|
| Global user identity; tenant-scoped actor | Actor, requester, approver, reviewer, owner and grant-subject references resolve through same-organisation membership rows. One current membership per user/organisation includes invited, active and suspended; ended history is retained and rejoin creates a new linked membership. |
| Normalized compliance evidence links | Evidence association must be represented by normalized tenant-safe link records; generic unchecked type/ID references are not acceptable. Exact FK enforcement remains a physical-schema freeze item. |
| Normalized relational collections | Transfers, incidents, legal holds, recipients/subprocessors use child/junction rows rather than UUID arrays for relational membership. |
| Typed approval subjects | Approval requests reference supported subject records through typed tenant-safe nullable FKs; no generic unchecked subject type/ID pair. |
| Atomic approval quorum | Approval request row lock, distinct eligible approver checks, unique decision per approver/request and atomic status transition preserve standard/high-risk quorum under concurrency. |
| Legacy decision ledger | `approval_decisions` is authoritative; legacy `decision_approvals` rows require inspection and lossless mapping before migration. |
| Audit disposal | Disposal requires no blocking hold and two distinct valid approvals: Legal Authority and Security Authority; neither self-approves and one person cannot fill both roles. |
| Classification inheritance | Evidence inherits the highest classification of linked subjects or stricter assigned classification; Confidential/Restricted access requires explicit scoped grants and audit. |

Country-specific legal assessments and RPO/RTO remain open. Provider choices and physical FK details remain subject to separate review. This traceability update does not authorize implementation.


## Final Physical Schema Reconciliation V1.1 — permission and integrity traceability

The controlling field-level specification is [PHYSICAL-DATABASE-SCHEMA-REVIEW.md](PHYSICAL-DATABASE-SCHEMA-REVIEW.md).

| Security/governance requirement | Physical enforcement design |
|---|---|
| Tenant isolation | Composite `(organization_id,id)` unique keys and composite tenant FKs on every tenant-owned relationship |
| Actor identity | Every tenant actor/requester/approver/reviewer/owner/grant subject resolves through a same-organisation membership FK; global user IDs are not actor references |
| Membership lifecycle | One current invited/active/suspended membership per user/organisation; ended memberships preserved; rejoin creates a new linked membership identity |
| Sensitive access | `access_grants` with explicit scope and `access_grant_resources` typed target links; classification grants have an explicit ceiling and expiry; Confidential <=30 days and Restricted <=24 hours |
| Evidence confidentiality | `compliance_evidence` classified by highest linked-subject classification; `compliance_evidence_links` has exactly one typed target FK per link row and same-tenant FK enforcement |
| Approval integrity | One `approval_requests` workflow; exactly one typed subject FK from allow-list; one decision per approver/request; row-locked atomic quorum; no self-approval |
| High-risk separation | Two distinct eligible approver memberships, both distinct from requester; delegated authority cannot fill two slots |
| Emergency access | Four-hour maximum activation; independent final reviewer; append-only review sequence; 24-hour review alert/escalation; no automatic activation |
| Legal hold | Typed hold-subject links plus normalized custodians/systems; hold-vs-disposal transaction lock and exact-scope blocking |
| Audit immutability | Runtime role cannot mutate/delete audit rows or bypass controls; audit event subject descriptor is intentionally not a live FK; archive/verification evidence retained |
| Audit disposal | Two distinct valid approvals from appointed Legal and Security Authorities; neither self-approves; no disposal while a hold applies |
| Historical preservation | RESTRICT default; no cascading deletion across tenant, membership, approval, audit, legal, compliance, evidence or financial history |

No implementation is authorized. This traceability update records the design proposal for separate physical-schema approval.

 
## Physical Schema V1.1 — Owner Approval and Freeze

**Owner decision:** Approved by the product owner on 2026-11-28.

**Approved baseline:** Founder OS Physical Database Schema Reconciliation V1.1, including tenant-safe typed relationships, normalized compliance and evidence links, the 21 typed approval-subject references, typed access-grant resource links, financial commitment and FX evidence records, approval quorum/concurrency rules, audit immutability, legal-hold/disposal controls, and restrictive historical deletion.

**Status:** The physical schema and ERD are frozen as the approved documentation/design baseline on `architecture/technical-spec-v1`. This freeze means subsequent design changes require an explicit, versioned change proposal and owner approval. It does not represent a deployed or tested database.

**Explicitly open:** country-specific legal assessments; business-approved RPO/RTO; object-storage, KMS, FX and archive provider selections; PostgreSQL major version/extensions; workload measurements, partition/index tuning and numeric JSONB limits. These remain pre-implementation or affected-production release gates.

**Approval boundary:** This approval authorizes documentation/design freeze only. It does not authorize executable SQL, migrations, ORM models, application code, backfills, data migration, provider procurement, deployment, production activation or legal-compliance certification. Each requires separate approval and supporting evidence.

**Legacy approval-ledger safeguard:** The existence or absence of historical `decision_approvals` data has not been established by repository code search. Source databases, backups and deployed environments must be inventoried and reconciled losslessly before any migration proposal or cutover.

