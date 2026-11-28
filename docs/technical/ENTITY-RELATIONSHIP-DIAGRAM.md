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


## Step 3 reconciliation — permission and governance entities

The following logical relationships extend the domain ERD to support the approved Founder OS Permission Matrix V1.0. These are design relationships only; they are not applied database objects.

```mermaid
erDiagram
  ORGANIZATIONS ||--o{ MEMBERSHIPS : scopes
  MEMBERSHIPS ||--o{ ACCESS_GRANTS : receives
  MEMBERSHIPS ||--o{ ACCESS_GRANTS : grants
  MEMBERSHIPS ||--o{ APPROVAL_REQUESTS : requests
  APPROVAL_REQUESTS ||--o{ APPROVAL_DECISIONS : receives
  MEMBERSHIPS ||--o{ APPROVAL_DECISIONS : decides
  MEMBERSHIPS ||--o{ APPROVAL_DELEGATIONS : delegates
  MEMBERSHIPS ||--o{ APPROVAL_DELEGATIONS : receives
  MEMBERSHIPS ||--o{ EMERGENCY_ACCESS_REQUESTS : requests
  EMERGENCY_ACCESS_REQUESTS ||--o{ EMERGENCY_ACCESS_REVIEWS : reviewed_by
  MEMBERSHIPS ||--o{ EMERGENCY_ACCESS_REVIEWS : reviews
  ORGANIZATIONS ||--o{ AUDIT_EVENTS : records
  ORGANIZATIONS ||--o{ ISSUES : owns
  DEPARTMENTS o|--o{ ISSUES : groups
  OBJECTIVES o|--o{ ISSUES : relates_to
  RISKS o|--o{ ISSUES : may_link
```

### Relationship and enforcement notes

- Every relationship between tenant-owned entities MUST use composite `(organization_id, id)` keys/FKs; membership actor references resolve through the same organization's membership.
- `access_grants` records explicit, scoped and revocable access to sensitive resources or classifications. The grantor and subject are memberships in the same organization.
- `approval_requests` represent approval-required actions across domains. `approval_decisions` capture independent approver outcomes. `approval_delegations` are scoped, time-limited and revocable; they do not permit self-approval.
- `emergency_access_requests` capture verified, minimum-scope emergency access. `emergency_access_reviews` capture independent post-event review. Both link to append-only audit evidence.
- `audit_events` are append-only for runtime application roles. Database ownership and external tamper-evidence controls must be separately governed; no application role can update/delete historical events.
- `issues` remains distinct from `risks`; a nullable risk link is contextual, not an entity equivalence.
- Review-entry references must use typed FKs or a strict allow-listed type/ID pair with server-side tenant verification. Arbitrary polymorphic references are not accepted.

### ERD reconciliation status

This diagram is the proposed reconciled logical view. Before migration generation, the owner must approve the final reference strategy for review entries, access-grant granularity, multi-stage approval cardinality, and the membership lifecycle representation. No migration or application code is authorized by this ERD.


## Owner-approved decision — Department Lead may manage multiple departments

A Department Lead can be assigned to more than one department. Model this as an explicit many-to-many relationship between `memberships` and `departments` using `membership_department_assignments`, with organization-scoped composite foreign keys, assignment start/end and revocation timestamps, assigning membership and audit evidence.

```mermaid
erDiagram
  ORGANIZATIONS ||--o{ MEMBERSHIPS : scopes
  ORGANIZATIONS ||--o{ DEPARTMENTS : owns
  MEMBERSHIPS ||--o{ MEMBERSHIP_DEPARTMENT_ASSIGNMENTS : receives
  DEPARTMENTS ||--o{ MEMBERSHIP_DEPARTMENT_ASSIGNMENTS : assigned_to
  MEMBERSHIPS ||--o{ MEMBERSHIP_DEPARTMENT_ASSIGNMENTS : assigned_by
```

Authorization for a Department Lead is limited to the union of active, explicitly assigned departments and remains subject to record classification, action permissions and sensitive-data grants. No implied organization-wide access is created. Assignment and revocation are audited.


## Owner-approved decision — configurable approval cardinality

Approval cardinality is configurable by action type and risk classification:

- Standard approval-required action: one independent authorized approver.
- High-risk approval-required action: two independent authorized approvers.
- The requester is never an eligible approver. For a two-approval request, both approvers must be distinct from the requester and from each other.
- Default high-risk classes are sensitive permission changes, administrator removal, critical security-setting changes, deletion/closure of designated critical records, bulk exports, and contractual/legal commitments. Additional high-risk classes may be configured through an authorized and audited process.
- Financial commitments above the organization-defined threshold require at least one independent approver; a second approver is required if the configured risk classification also marks the action high-risk.
- Approval request records must preserve the policy version/snapshot and required approval count in force when submitted. Approval is complete only when the required number of distinct eligible approvals is recorded.

Parallel collection of the two high-risk approvals is owner-approved. Rejection/resubmission behavior remains open for owner review. No migration or application code is authorized.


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

Add organization-scoped financial approval configuration containing the configured threshold amount and the organization's default currency. Changes to this configuration are authorized and audited.

A financial commitment/approval request must preserve:
- Original amount and transaction currency.
- Normalized amount and organization's default currency when conversion is required.
- Exchange rate used, rate timestamp, and rate source/evidence.
- The threshold/policy context applied when the request was submitted.

The original amount and currency remain authoritative transaction evidence; conversion is additional audit data, not a replacement. A commitment above the organization's threshold requires one independent approver. If it is also high-risk, two distinct independent approvers are required under the existing high-risk rule. The requester cannot approve.

The exact exchange-rate provider, rate-age limit, fallback behavior, and rounding convention remain unresolved design details and must be settled before implementation.

**Status:** Owner-approved logical policy and data requirement. No migrations or application code are authorized.

## Owner-approved approval delegation policy

Represent approval delegation as an explicit relationship between the delegating membership and delegate membership, scoped to the organization, permitted action types, and applicable resource or organizational scope. Store a validity start and expiry, creation reason, and revocation actor, time and reason. Enforce tenant-safe relationships and prevent duplicate/conflicting active delegations where appropriate.

A delegation cannot grant more authority than the delegator possesses. It is effective only during its validity window; revocation takes effect immediately for future decisions. Expired or revoked delegations cannot authorize new approvals. Preserve the delegation identity/context on each approval decision for audit attribution.

The authorization model must prohibit requester self-approval and must ensure two high-risk approval slots are filled by two distinct people, not one person acting directly and/or as a delegate. Delegation chaining or re-delegation is not permitted by the initial policy unless separately approved.

**Status:** Owner-approved logical policy and relationship requirement. No migrations or application code are authorized.

## Owner-approved emergency access review deadline

The emergency access data model must retain the activation reason, requested/approved scope, activating membership, activation time, and expiry time. Emergency access is temporary and must automatically expire; it cannot create standing permissions.

Each emergency access event requires an independent review within 24 hours after activation. The reviewer must be a different membership from the activator and must hold the required review authority. Persist reviewer identity, review timestamp, outcome, findings and follow-up actions. If the deadline is missed, create an escalation/alert to the designated security authority while retaining the outstanding review obligation.

Activation, use, expiry, revocation, review and escalation must be linked to protected audit evidence. Review must evaluate justification, scope compliance, duration compliance and required remediation.

**Unresolved:** exact maximum emergency-access duration and the organization-specific escalation recipient/routing configuration must be specified before implementation.

**Status:** Owner-approved logical policy and relationship requirement. No migrations or application code are authorized.

## Owner-approved membership suspension and removal lifecycle

Membership lifecycle must distinguish `suspended` from `removed` (or equivalent terminal membership state). Suspension disables access but preserves the membership and its historical relationships; authorized restoration returns access through an explicit audited lifecycle transition. Removal ends active organization membership and revokes active sessions, tokens, credentials and access grants, including cached authorization state, while preserving historical membership identity and attributable records.

Persist the actor, reason and timestamp for suspension, restoration and removal. Apply the existing independent approval workflow to removals designated sensitive or approval-required. A returning person receives a new membership identity linked to the prior membership through a tenant-safe relationship; the removed membership and its historical records are not reactivated or rewritten.

**Status:** Owner-approved logical lifecycle and relationship requirement. No migrations or application code are authorized.

## Owner-approved audit retention and tamper-evidence policy

The audit-event store must be append-only and immutable. Application and administrative roles, including Founder roles, cannot update or delete historical events. Enforce this through database privileges and database-level mutation guards; runtime roles must not own the audit tables or hold bypass privileges. Retain event attribution, timestamp, organization scope and integrity metadata.

Retention periods are configurable through authorized, audited organization policy and must meet applicable legal, regulatory and contractual requirements. Legal or investigation holds suspend disposal for affected evidence. Before any authorized disposal, preserve evidence required by law, contract, policy or an active hold. Disposal must be controlled, scoped, attributable and audited.

Critical audit events must also be copied to a separately protected external tamper-evident archive that supports integrity verification. Archive creation, verification, restoration, retention changes and authorized disposal must be audited. External archiving supplements rather than replaces primary database immutability.

Exact retention schedules, archive technology, verification cadence and disposal authority remain implementation prerequisites.

**Status:** Owner-approved logical policy and data requirement. No migrations or application code are authorized.

## Owner-approved sensitive-data access grant policy

Add `access_grants` as a tenant-owned authorization entity related to:
- One organization.
- One subject organization membership receiving access.
- One granting actor membership.
- An optional revoking actor membership.
- A defined resource scope (resource type plus a specific resource identifier, an approved resource class, or both where allowed).
- One or more explicitly permitted actions from a controlled action vocabulary.

The grant records its mandatory reason, creation time, `starts_at`, `expires_at`, and revocation timestamp, revoking actor and reason when revoked. All membership relationships use tenant-safe composite foreign keys. The resource scope must be tenant-validated; where a concrete resource is referenced, enforce tenant-safe referential integrity when the target table permits it.

A grant is effective only within its time window and while not revoked. It authorizes only the stated actions on the stated resource scope. Sensitive/confidential access requires both ordinary role/action authorization and a matching active grant. Founder, administrator or Department Lead status alone does not create a sensitive-data grant. Revocation must take effect immediately for subsequent authorization checks.

Grant creation, changes, activation, protected access decisions, expiry and revocation generate append-only audit events. The relationship model must preserve grant history and actor attribution rather than deleting or silently rewriting grants.

**Verification:** Diagram and schema review must show organization, subject, grantor and revoker relationships; tenant-safe constraints; resource/action scope; validity and revocation lifecycle; and audit-event relationships. Test least privilege, absent/expired/revoked grants, cross-tenant references and immediate revocation.

**Status:** Owner-approved logical relationship and authorization policy. Resource taxonomy, controlled action vocabulary, maximum grant duration and exceptional broad-scope rules remain to be finalized before migration approval. No migrations or application code are authorized.

## Owner-approved data classification policy

The relationship model assigns each protected resource a classification from this controlled set:

- **Public:** explicitly approved for public disclosure; classification does not itself publish a record.
- **Internal:** authenticated active organization members may access only within tenant scope and applicable role/action permissions.
- **Confidential:** sensitive business or personal records (for example, financial reports, employee records and contracts); requires ordinary role/action authorization plus an explicit active `access_grants` record for the subject, resource and action.
- **Restricted:** highest-sensitivity records (for example, security credentials, critical legal evidence and highly sensitive personal data); requires ordinary authorization plus a narrowly scoped active grant, stronger monitoring and configured independent approval for designated grant/access actions.

Enforce classification server-side for reads, writes, exports and actions. Missing or invalid classification fails closed. Founder, administrator or Department Lead status alone never overrides classification or substitutes for a grant. Public classification does not bypass tenant isolation or publish private records. Classification changes require authorization, reason and append-only audit evidence; sensitive downgrades follow approval rules and preserve prior values in history. Exports inherit source classification and applicable controls.

**Verification:** Confirm classification is represented in the resource model and enforced at each access path; test all four levels, missing/invalid values, grant lifecycle, tenant boundaries, unauthorized downgrades, export inheritance and Restricted-data monitoring/approval.

**Status:** Owner-approved classification model. Resource taxonomy, Restricted-data approval triggers, classification ownership and retention mapping remain open before migration approval. No migrations or application code are authorized.

## Owner-approved classification ownership and change policy

Each department designates an authorized **Data Classification Owner** for resources under its responsibility. The creator assigns the initial classification using approved rules; creator status does not authorize an override. The Classification Owner may review and raise sensitivity. Lowering Confidential or Restricted requires independent authorized approval under the configured approval policy; the requester cannot approve their own downgrade. The existing higher classification remains effective until approval is complete.

Every change records actor, reason, previous level, new level and timestamp in append-only audit evidence. Classification-owner assignments and changes are authorized and audited. A missing/invalid classification is treated as Internal for access control and is never considered Public; public disclosure requires explicit approval. Where ownership or classification is disputed, retain the more protective level pending review. Downgrades cannot bypass grants, tenant isolation or other controls.

**Verification:** Validate creator assignment, owner review/upgrade, independent downgrade approval, self-approval denial, no premature downgrade, audit history, owner assignment lifecycle, unclassified fail-safe and dispute handling.

**Status:** Owner-approved policy. Department owner designation workflow, escalation owner for disputes and detailed role mapping remain open before migration approval. No migrations or application code are authorized.

## Owner-approved classification dispute resolution

Classification disputes are reviewed first by the responsible department's Data Classification Owner. If unresolved, escalate to the designated Founder OS Security Authority, which makes the final internal classification decision under organization governance policy. The decision-maker must have explicitly assigned authority and should be independent of the disputed change/request; self-approval remains prohibited for approval-required actions. Founder or administrator status alone does not confer this designation.

Until resolution, retain the more protective disputed classification. No downgrade, publication or access expansion may take effect while the dispute is open. Record the dispute, prior/proposed classifications, decision-maker, reasoning, timestamp and follow-up actions in append-only audit evidence. Designation and reassignment of the Security Authority are authorized and audited.

**Verification:** Owner-first review; unresolved escalation; designated-authority validation; independence/self-approval; protective classification during dispute; no premature downgrade/publication/access expansion; decision audit trail; and authority reassignment.

**Status:** Owner-approved process. Security Authority appointment/role, backup coverage, response deadline and external/legal appeal path remain open before migration approval. No migrations or application code are authorized.

## Owner-approved Security Authority appointment policy

The Founder appoints the primary Founder OS Security Authority through an explicit, scoped and audited designation. A separate authorized backup must also be appointed for continuity. Record each appointment's scope, effective date and appointing actor; retain historical records after replacement or revocation. Backup status does not confer authority beyond the explicitly assigned scope and documented activation conditions.

The primary and backup cannot approve their own approval-required actions. Appointment, replacement, scope change and revocation follow applicable independent approval requirements and must record actor, reason, effective time and audit evidence. The Founder cannot bypass required independent approval or conflict-of-interest controls.

**Verification:** Explicit primary/backup assignment; scope and effective dates; authorized changes; independent approval; self-approval/conflict denial; backup activation/deactivation; no implicit authority escalation; and preserved history.

**Status:** Owner-approved policy. Backup activation triggers, appointment review cadence and exact approval routing for appointment changes remain open before migration approval. No migrations or application code are authorized.

## Owner-approved Security Authority review schedule

Review primary and backup Security Authority appointments at least every six months. Trigger an immediate review if either appointee leaves the organization, changes role or scope, becomes conflicted, is suspended or may otherwise be ineligible. Confirm eligibility, independence, scope, backup coverage and appointment status.

Expired or revoked appointments cannot authorize decisions or approvals and are not silently extended. Replacement and scope changes follow the approved appointment lifecycle and applicable independent approval rules. Record reviewer, date, outcome, findings and follow-up actions in append-only audit evidence. Overdue reviews are flagged and escalated to the designated governance authority.

**Verification:** Six-month review cadence; immediate event-triggered review; expired/revoked appointment denial; no implicit extension; audit evidence; overdue escalation; and controlled replacement/scope changes.

**Status:** Owner-approved schedule. Overdue escalation recipient and grace/escalation timing remain open before migration approval. No migrations or application code are authorized.

## Owner-approved Security Authority overdue-review escalation schedule

The review lifecycle must support a timed escalation chain measured from the moment a scheduled or event-triggered appointment review becomes overdue:

- At the overdue threshold: notify the primary Security Authority immediately.
- At 24 hours overdue, if still incomplete: notify the backup Security Authority.
- At 48 hours overdue, if still incomplete: escalate to the Founder.

The review remains open until the review itself is completed and its outcome is recorded. Notifications and escalation do not complete the review. Preserve the review due date, appointment reference, open/overdue state, escalation stage and append-only evidence for each notification/escalation, including recipient, timestamp and delivery/result status.

**Verification:** Confirm the three escalation thresholds and recipients; stop later escalation stages when the review is completed; ensure notification delivery never closes the review; preserve full escalation history; and prevent duplicate escalation events. No migrations or application code are authorized.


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

## Comprehensive audit reconciliation — governance entity coverage

The owner-approved governance decisions require the following additional logical relationships to be represented in the field-level ERD before migration approval. These are proposed logical entities/relationships, not claims that database tables have been created:

- DEPARTMENT_CLASSIFICATION_OWNER_ASSIGNMENTS: belongs to an organization and department; assigns a membership as primary or backup; records scope, effective period, appointing membership, reason, revocation/replacement and audit history. Keep separate from MEMBERSHIP_DEPARTMENT_ASSIGNMENTS, which controls Department Lead operational scope.
- SECURITY_AUTHORITY_APPOINTMENTS: records primary and backup Security Authority memberships, explicit scope, appointing membership, start and expiry (maximum one year), status, backup activation condition, six-month/event-triggered reviews and replacement/revocation history.
- EMERGENCY_ACCESS_REQUESTS and EMERGENCY_ACCESS_REVIEWS: include requester, subject, activator, activation path (primary, backup or Founder fallback), reason, incident context, approved resource/action scope, activation and four-hour maximum expiry, early revocation, independent reviewer and review due/outcome. The review remains due within 24 hours even after expiry or revocation.
- FINANCIAL_APPROVAL_POLICIES and per-request FX conversion evidence: link the organization's threshold/default currency and immutable request-time policy snapshot to original and normalized amounts, currencies, rate, rate timestamp, source, precision/rounding rule and any independently approved manual override.
- AUDIT_RETENTION_POLICIES, AUDIT_HOLDS, ARCHIVE_VERIFICATION_EVENTS and AUDIT_DISPOSAL_REQUESTS: model event-class retention, legal/investigation holds, daily archive integrity verification, dual independent Legal Authority + Security Authority disposal decisions and attributable execution evidence.
- EXPORT_JOBS (or equivalent): links requester, scope/classification, purpose, approval, private artifact metadata, expiry and download/access evidence. Audit events remain the accountability stream, not the only export artifact record.
- APPROVAL_REQUESTS / APPROVAL_DECISIONS must relate to the grant, exception, appointment, FX override and disposal workflows that require approval, preserving request-time approval count and policy snapshot.

All tenant-owned relationships use composite (organization_id,id) FKs and actor membership references. No cross-product database relationships are introduced.

**Reconciled governance status:** Legal Authority and Department Classification Owner appointment policies are owner-approved and documented, including primary/backup coverage, scope, maximum one-year terms, six-month reviews, independent appointment controls and no self-approval. Audit disposal remains disabled until valid Legal and Security Authority appointments and the required independent dual-approval path are operational. Jurisdiction-aware compliance requirements are owner-approved and documented. Additional customer-country assessments and FX/archive provider selections remain open deployment decisions, not unresolved policy approvals.

**Status:** Audit reconciliation of logical ERD coverage. No physical schema, migration or application code is created or authorized.


## Owner-approved Legal Authority appointment policy

Represent the approved Legal Authority model in the logical ERD:

- A primary and a separate backup Legal Authority appointment, each linked to an organization and an eligible membership.
- Explicit role (primary/backup), scope, appointing Founder membership, start date, expiry date (maximum one year), status, reason and replacement/revocation history.
- Appointment review records, with reviews at least every six months and event-triggered review where eligibility changes.
- Backup activation records identifying the trigger (primary unavailable, conflicted or ineligible), activation actor, scope and time.
- Audit-disposal requests linked to two distinct approval decisions: one by the eligible Legal Authority and one by the eligible Security Authority.

The Founder appoints the primary and backup, but appointment changes require independent approval under the applicable approval policy. A Legal Authority cannot approve their own appointment/change or their own disposal request. The same person cannot satisfy both disposal authority approvals. If either authority is unavailable, conflicted, expired or ineligible, disposal remains pending. No appointment silently renews. All tenant-owned relationships use organization-safe composite foreign keys and preserve historical appointment evidence.

This policy adds logical ERD requirements only; it does not create physical tables or migrations.


## Owner-approved Department Classification Owner appointment policy

Represent the approved policy in the logical ERD with department-scoped primary and backup Classification Owner appointments, each linked to an organization, department and eligible membership. Record appointment role, scope, appointing Founder membership, reason, effective dates, maximum one-year expiry, status, review history, backup activation trigger and replacement/revocation history.

The Founder appoints both roles for each department. Appointment, renewal, replacement and scope changes require independent approval and audit evidence. Both appointments are reviewed at least every six months; no silent renewal is permitted. The backup acts only when the primary is unavailable, conflicted or ineligible and only within the recorded department scope. Neither owner may approve their own appointment or an approval-required classification downgrade they requested. Preserve existing independent approval for Confidential/Restricted downgrades and existing Security Authority dispute escalation. All tenant-owned relationships use organization-safe composite foreign keys.

This is a logical ERD requirement only; it does not create physical tables or migrations.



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

**Approved:** 2026-11-28. Add the following logical relationships to the compliance domain during field-level ERD reconciliation; this approval does not freeze physical tables or authorize implementation.

- An organisation may maintain multiple jurisdiction-register entries, each with assessment status, effective-dated/versioned legal obligations, review history and accountable approval evidence.
- A processing activity may be associated with every jurisdiction whose law applies to that activity; do not assume a one-country-per-organisation or one-law-per-processing-activity model.
- Cross-border transfer records must identify origin, destination, recipient/subprocessor, affected processing activity, legal mechanism/safeguards, approval and review/expiry.
- Retention schedules, data-subject requests, breach workflows and residency policies must be traceable to the applicable jurisdiction and the legal-rule version used for the decision.
- Historical approvals and processing decisions must retain their original jurisdiction/legal-rule snapshot when rules are updated.

Kenya is the first jurisdiction selected for assessment. Uganda, Tanzania, Rwanda, Nigeria, South Africa and Ghana are suggested assessment priorities only, not assessed or activated jurisdictions. The jurisdiction registry is configurable and must not be limited to this list.

No physical schema, SQL, migrations or application code are authorized by this documentation decision.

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

## Physical schema relationship map — proposed V1.0

The following diagram expands the logical ERD to include the approved compliance and governance schema. It is a relationship map for review, not executable DDL. Every tenant-owned relationship is implemented with composite `(organization_id,id)` keys and same-tenant composite foreign keys. Actor relationships resolve through memberships.

```mermaid
erDiagram
  ORGANIZATIONS ||--o{ MEMBERSHIPS : has
  USERS ||--o{ MEMBERSHIPS : participates
  ORGANIZATIONS ||--o{ COMPLIANCE_JURISDICTIONS : registers
  COMPLIANCE_JURISDICTIONS ||--o{ JURISDICTION_ASSESSMENTS : assessed_by
  JURISDICTION_ASSESSMENTS ||--o{ COMPLIANCE_OBLIGATIONS : defines
  COMPLIANCE_JURISDICTIONS ||--o{ COMPLIANCE_OBLIGATIONS : governed_by
  PROCESSING_ACTIVITIES ||--o{ PROCESSING_ACTIVITY_JURISDICTIONS : applies_in
  COMPLIANCE_JURISDICTIONS ||--o{ PROCESSING_ACTIVITY_JURISDICTIONS : covers
  JURISDICTION_ASSESSMENTS ||--o{ PROCESSING_ACTIVITY_JURISDICTIONS : assessed_under
  PROCESSING_ACTIVITIES ||--o{ PROCESSING_DATA_CATEGORIES : processes
  PROCESSING_ACTIVITIES ||--o{ DATA_RESIDENCY_POLICIES : governed_by
  PROCESSING_ACTIVITIES ||--o{ CROSS_BORDER_TRANSFERS : transferred_for
  COMPLIANCE_JURISDICTIONS ||--o{ CROSS_BORDER_TRANSFERS : source_or_destination
  PROCESSING_ACTIVITIES ||--o{ DATA_SUBJECT_REQUESTS : implicated_in
  COMPLIANCE_JURISDICTIONS ||--o{ DATA_SUBJECT_REQUESTS : deadline_from
  BREACH_INCIDENTS ||--o{ BREACH_NOTIFICATIONS : may_require
  COMPLIANCE_JURISDICTIONS ||--o{ BREACH_NOTIFICATIONS : notified_under
  PROCESSING_ACTIVITIES ||--o{ RETENTION_SCHEDULES : retained_by
  RETENTION_SCHEDULES ||--o{ DELETION_JOBS : triggers
  LEGAL_HOLDS ||--o{ DELETION_JOBS : blocks_scope
  COMPLIANCE_JURISDICTIONS ||--o{ COMPLIANCE_REVIEWS : reviewed
  PROCESSING_ACTIVITIES ||--o{ COMPLIANCE_REVIEWS : reviewed
  COMPLIANCE_EVIDENCE }o--|| ORGANIZATIONS : tenant_scoped
  MEMBERSHIPS ||--o{ ACCESS_GRANTS : subject_or_grantor
  MEMBERSHIPS ||--o{ APPROVAL_REQUESTS : requests
  APPROVAL_REQUESTS ||--o{ APPROVAL_DECISIONS : receives
  MEMBERSHIPS ||--o{ APPROVAL_DECISIONS : decides
  MEMBERSHIPS ||--o{ APPROVAL_DELEGATIONS : delegates_or_receives
  MEMBERSHIPS ||--o{ EMERGENCY_ACCESS_REQUESTS : requests_or_activates
  EMERGENCY_ACCESS_REQUESTS ||--o{ EMERGENCY_ACCESS_REVIEWS : reviewed_by
  MEMBERSHIPS ||--o{ EMERGENCY_ACCESS_REVIEWS : reviewer
  ORGANIZATIONS ||--o{ AUDIT_EVENTS : records
  ORGANIZATIONS ||--o{ EXPORT_JOBS : owns
  ORGANIZATIONS ||--o{ FX_RATE_EVIDENCE : records
  ORGANIZATIONS ||--o{ AUDIT_RETENTION_POLICIES : governs
  ORGANIZATIONS ||--o{ AUDIT_HOLDS : holds
  ORGANIZATIONS ||--o{ ARCHIVE_VERIFICATION_EVENTS : verifies
  ORGANIZATIONS ||--o{ AUDIT_DISPOSAL_REQUESTS : controls
  ORGANIZATIONS ||--o{ SECURITY_AUTHORITY_APPOINTMENTS : appoints
  ORGANIZATIONS ||--o{ LEGAL_AUTHORITY_APPOINTMENTS : appoints
  ORGANIZATIONS ||--o{ DEPARTMENT_CLASSIFICATION_OWNER_ASSIGNMENTS : appoints
```

### ERD interpretation and outstanding refinements

- The diagram intentionally shows conceptual relationships where the final field-level design still needs normalized join tables (for example, transfer-to-data-category, incident-to-jurisdiction/category/system, hold-to-custodian/system and evidence-to-subject).
- `COMPLIANCE_EVIDENCE` is currently modeled with an allow-listed entity reference; its final typed-FK or evidence-link-table strategy remains open.
- `APPROVAL_REQUESTS` subject references require a typed subject FK strategy or allow-listed subject registry; a bare type/UUID pair is not database-enforced.
- Avoid a circular processing-activity/retention-schedule FK. Select one canonical ownership direction in the final field-level reconciliation.
- This ERD does not imply that any table exists in a live database. The physical schema review remains subject to separate owner approval; migrations and implementation are not authorized.


## Physical Schema Open Decisions V1.0 — ERD amendments and deferred cardinalities

Owner approval on 2026-11-28 establishes the following relationship requirements for the next ERD revision:

- `users` is global; one user can have multiple organisation-scoped `memberships`. Each organisation permits at most one current membership for a user across invited, active and suspended states. Rejoining after ended membership creates a new membership row linked to the prior row.
- A processing activity has zero or more applicable retention schedules; each schedule points to its processing activity where activity-specific. There is no reciprocal retention-schedule FK on processing activities.
- Replace relational UUID arrays with normalized tenant-safe junction/child relationships: transfer/data category; incident/jurisdiction, incident/category, incident/system; legal hold/custodian and legal hold/system; recipient/subprocessor.
- Compliance evidence uses a normalized evidence-link relationship supporting multiple linked subjects. Its exact FK enforcement pattern is a physical-schema freeze blocker and must not remain a generic unchecked type/ID pair.
- Approval requests use typed nullable tenant-safe subject references for the supported subject inventory; generic unchecked `subject_type/subject_id` is not accepted.
- Approval decisions belong to one authoritative `approval_decisions` ledger. Quorum is evaluated atomically under a lock on the parent request.
- Audit disposal is related to retention/hold state and requires separate valid Legal Authority and Security Authority decisions.

The complete table/column cardinalities and exact FK strategy for evidence links and approval subjects remain to be drawn and reviewed before physical-schema approval. Country-specific legal review and RPO/RTO selection remain open. This ERD addendum records requirements, not a completed or approved physical ERD. No implementation is authorized.


## Final physical schema reconciliation V1.1 — controlling relationship model

The following relationship map supplements and supersedes earlier conceptual edges where they conflict. It depicts the owner-approved typed and normalized relationships; it is a documentation diagram, not executable DDL.

```mermaid
erDiagram
  ORGANIZATIONS ||--o{ MEMBERSHIPS : has
  USERS ||--o{ MEMBERSHIPS : participates_through
  MEMBERSHIPS ||--o{ MEMBERSHIP_DEPARTMENT_ASSIGNMENTS : assigned
  DEPARTMENTS ||--o{ MEMBERSHIP_DEPARTMENT_ASSIGNMENTS : scopes

  PROCESSING_ACTIVITIES ||--o{ PROCESSING_ACTIVITY_RECIPIENTS : has
  PROCESSING_ACTIVITIES ||--o{ PROCESSING_ACTIVITY_DATA_SUBJECT_TYPES : processes
  PROCESSING_ACTIVITIES ||--o{ PROCESSING_ACTIVITY_JURISDICTIONS : applies_in
  COMPLIANCE_JURISDICTIONS ||--o{ PROCESSING_ACTIVITY_JURISDICTIONS : governs
  COMPLIANCE_JURISDICTIONS ||--o{ JURISDICTION_ASSESSMENTS : assessed_by
  COMPLIANCE_JURISDICTIONS ||--o{ COMPLIANCE_OBLIGATIONS : defines
  PROCESSING_ACTIVITIES ||--o{ PROCESSING_DATA_CATEGORIES : includes
  PROCESSING_ACTIVITIES ||--o{ RETENTION_SCHEDULES : scoped_by
  RETENTION_SCHEDULES ||--o{ DELETION_JOBS : triggers

  PROCESSING_ACTIVITIES ||--o{ CROSS_BORDER_TRANSFERS : transfers
  PROCESSING_ACTIVITY_RECIPIENTS ||--o{ CROSS_BORDER_TRANSFERS : recipient
  CROSS_BORDER_TRANSFERS ||--o{ CROSS_BORDER_TRANSFER_DATA_CATEGORIES : covers
  PROCESSING_DATA_CATEGORIES ||--o{ CROSS_BORDER_TRANSFER_DATA_CATEGORIES : categorized

  BREACH_INCIDENTS ||--o{ BREACH_INCIDENT_JURISDICTIONS : affects
  COMPLIANCE_JURISDICTIONS ||--o{ BREACH_INCIDENT_JURISDICTIONS : jurisdiction
  BREACH_INCIDENTS ||--o{ BREACH_INCIDENT_DATA_CATEGORIES : affects
  PROCESSING_DATA_CATEGORIES ||--o{ BREACH_INCIDENT_DATA_CATEGORIES : category
  BREACH_INCIDENTS ||--o{ BREACH_INCIDENT_SYSTEMS : involves
  BREACH_INCIDENTS ||--o{ BREACH_NOTIFICATIONS : notified_by

  LEGAL_HOLDS ||--o{ LEGAL_HOLD_CUSTODIANS : preserves_for
  LEGAL_HOLDS ||--o{ LEGAL_HOLD_SYSTEMS : covers
  LEGAL_HOLDS ||--o{ LEGAL_HOLD_SUBJECTS : preserves
  DATA_SUBJECT_REQUESTS ||--o{ DATA_SUBJECT_REQUEST_SYSTEMS : searches
  DATA_SUBJECT_REQUESTS ||--o{ DATA_SUBJECT_REQUEST_RECIPIENTS : contacts
  PROCESSING_ACTIVITY_RECIPIENTS ||--o{ DATA_SUBJECT_REQUEST_RECIPIENTS : responds

  COMPLIANCE_EVIDENCE ||--o{ COMPLIANCE_EVIDENCE_LINKS : linked_by
  COMPLIANCE_EVIDENCE_LINKS }o--o| JURISDICTION_ASSESSMENTS : typed_target
  COMPLIANCE_EVIDENCE_LINKS }o--o| COMPLIANCE_OBLIGATIONS : typed_target
  COMPLIANCE_EVIDENCE_LINKS }o--o| PROCESSING_ACTIVITIES : typed_target
  COMPLIANCE_EVIDENCE_LINKS }o--o| CROSS_BORDER_TRANSFERS : typed_target
  COMPLIANCE_EVIDENCE_LINKS }o--o| DATA_SUBJECT_REQUESTS : typed_target
  COMPLIANCE_EVIDENCE_LINKS }o--o| BREACH_INCIDENTS : typed_target
  COMPLIANCE_EVIDENCE_LINKS }o--o| BREACH_NOTIFICATIONS : typed_target
  COMPLIANCE_EVIDENCE_LINKS }o--o| RETENTION_SCHEDULES : typed_target
  COMPLIANCE_EVIDENCE_LINKS }o--o| DELETION_JOBS : typed_target
  COMPLIANCE_EVIDENCE_LINKS }o--o| LEGAL_HOLDS : typed_target
  COMPLIANCE_EVIDENCE_LINKS }o--o| COMPLIANCE_REVIEWS : typed_target

  APPROVAL_REQUESTS ||--o{ APPROVAL_DECISIONS : receives
  MEMBERSHIPS ||--o{ APPROVAL_DECISIONS : acts
  APPROVAL_REQUESTS }o--o| DECISIONS : typed_subject
  APPROVAL_REQUESTS }o--o| ACCESS_GRANTS : typed_subject
  APPROVAL_REQUESTS }o--o| FINANCIAL_COMMITMENTS : typed_subject
  APPROVAL_REQUESTS }o--o| CROSS_BORDER_TRANSFERS : typed_subject
  APPROVAL_REQUESTS }o--o| DATA_SUBJECT_REQUESTS : typed_subject
  APPROVAL_REQUESTS }o--o| BREACH_NOTIFICATIONS : typed_subject
  APPROVAL_REQUESTS }o--o| DELETION_JOBS : typed_subject
  APPROVAL_REQUESTS }o--o| AUDIT_DISPOSAL_REQUESTS : typed_subject

  FINANCIAL_COMMITMENTS ||--o{ FX_RATE_EVIDENCE : converted_with
  APPROVAL_REQUESTS ||--o{ APPROVAL_DELEGATIONS : authorizes
  EMERGENCY_ACCESS_REQUESTS ||--o{ EMERGENCY_ACCESS_REVIEWS : reviewed_by
  AUDIT_DISPOSAL_REQUESTS ||--o{ APPROVAL_DECISIONS : requires
```

**Cardinality and enforcement notes**

- Every edge between tenant-owned entities is a composite foreign key on `(organization_id,id)`; actor edges terminate at same-organisation memberships.
- `COMPLIANCE_EVIDENCE_LINKS` is one row per evidence/subject association. It has one and only one populated typed target FK, selected from the approved target inventory; one evidence record can therefore link to multiple records without a polymorphic ID.
- `APPROVAL_REQUESTS` has one and only one populated typed subject FK from its complete allow-list. The diagram shows representative targets; the physical schema review contains the full list and exact FK inventory.
- `RETENTION_SCHEDULES` references `PROCESSING_ACTIVITIES`; the reverse FK is prohibited. An activity may have multiple effective-dated schedules.
- Relational recipient, category, jurisdiction, system, custodian, region and request-system associations are child/junction rows, not JSON arrays.
- `AUDIT_EVENTS.entity_type/entity_id` is an immutable event-envelope descriptor rather than a live FK, so historical audit evidence survives target archival/disposal. Hold and disposal scopes use typed links/manifests.
- The physical schema review is the source of truth for the exact field, constraint, index, nullability and deletion specifications.


### Evidence-link lifecycle and organisation-level approvals

```mermaid
erDiagram
  COMPLIANCE_EVIDENCE_LINKS ||--o{ COMPLIANCE_EVIDENCE_LINK_EVENTS : lifecycle
  MEMBERSHIPS ||--o{ COMPLIANCE_EVIDENCE_LINK_EVENTS : attributes
  ORGANIZATIONS ||--o{ APPROVAL_REQUESTS : scopes
```

Each evidence link has one typed target FK in the controlling physical schema. Attachment and revocation are separate append-only lifecycle events; the link row is not rewritten or deleted. An organisation-wide approval uses the explicit `organization_subject_id` FK rather than an untyped subject descriptor.

 
## Physical Schema V1.1 — Owner Approval and Freeze

**Owner decision:** Approved by the product owner on 2026-11-28.

**Approved baseline:** Founder OS Physical Database Schema Reconciliation V1.1, including tenant-safe typed relationships, normalized compliance and evidence links, the 21 typed approval-subject references, typed access-grant resource links, financial commitment and FX evidence records, approval quorum/concurrency rules, audit immutability, legal-hold/disposal controls, and restrictive historical deletion.

**Status:** The physical schema and ERD are frozen as the approved documentation/design baseline on `architecture/technical-spec-v1`. This freeze means subsequent design changes require an explicit, versioned change proposal and owner approval. It does not represent a deployed or tested database.

**Explicitly open:** country-specific legal assessments; business-approved RPO/RTO; object-storage, KMS, FX and archive provider selections; PostgreSQL major version/extensions; workload measurements, partition/index tuning and numeric JSONB limits. These remain pre-implementation or affected-production release gates.

**Approval boundary:** This approval authorizes documentation/design freeze only. It does not authorize executable SQL, migrations, ORM models, application code, backfills, data migration, provider procurement, deployment, production activation or legal-compliance certification. Each requires separate approval and supporting evidence.

**Legacy approval-ledger safeguard:** The existence or absence of historical `decision_approvals` data has not been established by repository code search. Source databases, backups and deployed environments must be inventoried and reconciled losslessly before any migration proposal or cutover.

