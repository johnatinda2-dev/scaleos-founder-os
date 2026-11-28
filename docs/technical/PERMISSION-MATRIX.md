# Founder OS Permission Matrix — V1.0

**Status:** Product-owner approved; documentation baseline  
**Version:** 1.0  
**Repository:** `johnatinda2-dev/scaleos-founder-os`  
**Branch:** `architecture/technical-spec-v1`  
**Scope:** Authorization policy for Founder OS  
**Implementation status:** Specification only. No migrations or application code are authorized by this document.

## 1. Purpose and governing principles

This matrix defines role-based access, record scope, sensitive-data restrictions, approval authority, audit requirements, emergency access, exports, and organization isolation for Founder OS.

The implementation MUST enforce authorization on the server and at the data-access layer. Hiding controls in the user interface is not an authorization control.

Core principles:

1. **Restricted Founder access:** The Founder has organization-wide visibility of ordinary operational information. Access to confidential employee, financial, legal, and other specially classified records requires explicit authorization.
2. **Least privilege:** Every role receives only the permissions required for its assigned responsibilities.
3. **Separation of duties:** A requester cannot approve their own approval-required action.
4. **Tenant isolation:** A user can access only organizations in which they have active membership, subject to permissions within that organization.
5. **Immutable audit history:** No application role, including the Founder, may edit or delete historical audit entries.
6. **Explicit sensitive access:** Seniority or a broad role does not automatically grant access to sensitive records.
7. **Revocation:** Suspension or removal immediately revokes access; historical attribution is retained.
8. **No silent emergency bypass:** Emergency access permits only necessary intervention and never permits alteration or erasure of audit history.

## 2. Roles

| Role | Responsibility | Default scope |
|---|---|---|
| Owner/Founder | Organization oversight and governance | Organization-wide ordinary operational information; sensitive records require explicit authorization |
| Executive/Administrator | Workspace administration and delegated operations | Explicitly delegated administrative and operational scope |
| Department Lead | Department management | Assigned department |
| Contributor | Execution of assigned work | Own, assigned, or explicitly shared records |
| Viewer/Advisor | Read-only stakeholder access | Explicitly shared or approved records |

Role assignments are organization-specific. A role in one organization grants no authority in another organization.

## 3. Permission legend

- **Allowed:** Permitted within the role's stated scope and subject to applicable data classification.
- **Conditional:** Requires an additional grant, delegated authority, confirmation, or approval workflow as specified.
- **Limited:** Permitted only for own, assigned, department, or explicitly shared records.
- **Denied:** Not permitted through ordinary role permissions.

A conditional permission is not a standing grant. The server must verify the required conditions for each operation.

## 4. General action matrix

| Action | Owner/Founder | Executive/Administrator | Department Lead | Contributor | Viewer/Advisor |
|---|---|---|---|---|---|
| View ordinary organization records | Allowed, organization-wide | Limited to delegated scope | Limited to assigned department | Limited to own, assigned, or shared records | Limited to explicitly shared records |
| View organization-wide dashboards | Allowed, subject to sensitive-data rules | Conditional, if delegated | Limited to department | Limited to assigned/shared summaries | Conditional, explicitly shared summaries |
| Create ordinary records | Allowed | Conditional, within delegated scope | Allowed, within department | Limited, where assigned workflow permits | Denied |
| Edit ordinary records | Conditional, based on record ownership, classification, and workflow | Conditional, within delegated scope | Limited to department and permitted records | Limited to own/assigned records and permitted fields | Denied |
| Archive records | Conditional; approval where designated critical | Conditional; delegated authority and approval where required | Conditional; department scope and approval where required | Denied by default | Denied |
| Permanently delete records | Denied through ordinary role permissions | Denied through ordinary role permissions | Denied | Denied | Denied |
| Assign tasks | Allowed | Conditional, within delegated scope | Allowed, within department | Denied | Denied |
| Submit progress updates | Allowed | Allowed | Allowed | Allowed, for assigned work | Denied |
| Manage workspace settings | Conditional; sensitive changes require confirmation, authorization, and audit | Conditional; delegated settings only | Denied | Denied | Denied |
| Invite members | Allowed | Conditional, if delegated | Denied | Denied | Denied |
| Suspend members | Allowed | Conditional, if delegated | Denied | Denied | Denied |
| Remove members | Allowed | Conditional, if delegated and subject to independent approval where required | Denied | Denied | Denied |
| Change permissions | Conditional; sensitive permission changes require independent approval | Conditional; only within delegated authority and independent approval | Denied | Denied | Denied |
| Approve own approval-required requests | Denied | Denied | Denied | Denied | Denied |
| Approve another person's request | Conditional; only if designated and eligible | Conditional; only if explicitly delegated and eligible | Conditional; only within assigned department authority and eligibility | Denied | Denied |
| View audit logs | Conditional; authorized read-only access | Conditional; authorized read-only access | Limited, authorized read-only access | Denied by default | Denied by default |
| Modify or delete audit history | Denied | Denied | Denied | Denied | Denied |
| Export organization data | Conditional; authorized and logged | Conditional; authorized and logged | Conditional; limited to authorized scope | Denied by default | Denied by default |

**Interpretation:** The Founder is not an unrestricted superuser. Organization-wide visibility applies to ordinary operational information; sensitive data access is separately granted. No role can alter or delete historical audit records. Permanent deletion is denied through ordinary role permissions and must not be implemented as an ordinary CRUD permission.

## 5. Record-category access matrix

| Record category | Owner/Founder | Executive/Administrator | Department Lead | Contributor | Viewer/Advisor |
|---|---|---|---|---|---|
| General objectives | Organization-wide | Delegated scope | Assigned department | Assigned/shared | Explicitly shared |
| Department reports | Organization-wide | Delegated scope | Assigned department | Assigned/shared | Explicitly shared |
| Business risks | Organization-wide operational visibility | Delegated scope | Assigned department | Assigned/shared | Explicitly shared |
| Confidential employee records | Explicit authorization | Explicit authorization | Explicit authorization | Denied by default | Denied by default |
| Confidential financial records | Explicit authorization | Explicit authorization | Explicit authorization | Denied by default | Denied by default |
| Confidential legal records | Explicit authorization | Explicit authorization | Explicit authorization | Denied by default | Denied by default |
| Security incidents | Explicit authorization | Delegated scope | Assigned scope where authorized | Assigned scope where authorized | Denied by default |
| Audit history | Authorized read-only | Authorized read-only | Authorized limited read-only | Denied by default | Denied by default |

Access grants for sensitive records MUST identify the subject, organization, resource or classification, permitted actions, grantor, reason, and (where appropriate) expiry. Grants must be revocable and audited.

## 6. Approval and separation-of-duties policy

The following action classes require an approval workflow:

| Action class | Required control |
|---|---|
| Financial commitment above an organization-defined threshold | Independent approval by an authorized approver |
| Sensitive permission changes | Independent approval by a Founder-designated authorized approver |
| Removal of an administrator | Independent approval |
| Critical security-setting changes | Independent approval |
| Deletion or closure of designated critical business records | Independent approval |
| Contractual or legal commitments | Approval by an authorized independent approver |

Approval workflow requirements:

- The requester and approver MUST be different authenticated users.
- The approver MUST have active membership and explicit authority for the organization and action.
- Executive/Administrators may approve only actions explicitly delegated to them.
- Department Leads may approve only matters within their assigned department and delegated authority.
- Contributors and Viewers/Advisors cannot approve organizational control actions.
- If no eligible independent approver exists, the request remains pending; there is no self-approval fallback.
- Each request and decision records requester, approver, action, target, decision, timestamp, and reason.
- Approval does not remove other authorization, validation, or audit requirements.

## 7. Approval authority matrix

| Role | Approval authority |
|---|---|
| Owner/Founder | May designate authorized approvers and approve eligible requests initiated by other users, subject to the no-self-approval rule and any applicable independent-control requirement |
| Executive/Administrator | May approve only explicitly delegated action types and limits |
| Department Lead | May approve only matters within assigned department authority and delegated limits |
| Contributor | No organizational control approval authority |
| Viewer/Advisor | No approval authority |

An approver designation MUST be explicit, scoped, revocable, and audited. The designation process must not enable a requester to designate themselves as approver for their own pending request.

## 8. Audit and accountability controls

1. Record important create, update, archive, deletion-request, approval, rejection, permission-change, membership, export, and emergency-access events.
2. Each event should identify the actor, organization, action, target, timestamp, outcome, and relevant before/after or change metadata, subject to sensitive-data minimization.
3. Historical audit entries are append-only and tamper-resistant.
4. No application role, including the Founder, may edit or delete historical audit entries.
5. Audit-log read access is separately authorized and logged.
6. Emergency access and subsequent review actions are audited.
7. Retention periods are governed by an approved organizational retention schedule and applicable legal requirements; this document does not set a universal retention duration.

## 9. Emergency access and account recovery

Emergency access MUST:

- Use strong identity verification.
- Require a documented reason and incident or recovery context.
- Grant only the minimum permissions necessary for the intervention.
- Notify designated security contacts where configured and feasible.
- Record all access and actions in the audit trail.
- Require independent post-event review.
- Never permit editing, deleting, disabling, or concealing historical audit records.

The proposed operational review target is within 24 hours. This is a proposed implementation default and must be confirmed in the operational configuration before release.

Account recovery must use a secure identity-verification process and record recovery events. Recovery must not silently grant broader permissions.

## 10. Data export and information protection

- Exports are disabled by default for ordinary users.
- The Founder and explicitly authorized administrators may export only data within their permitted scope.
- Sensitive employee, financial, and legal data exports require additional authorization.
- Bulk exports require independent approval.
- Every export records requester, organization, scope/data category, timestamp, purpose/reason, and outcome.
- Exported files must be protected against unauthorized access and handled under the organization's retention and sharing policies.
- Export grants can be revoked immediately.
- Viewer/Advisor exports are disabled by default.

## 11. Tenant isolation and membership lifecycle

- Every organization is a distinct authorization boundary.
- A user may access organization data only with active membership in that organization and the necessary role/grants.
- All tenant-owned reads and writes MUST be scoped to the authenticated organization context.
- Cross-organization access is prohibited, including for administrators.
- Users with memberships in multiple organizations must explicitly select or switch the active workspace.
- Suspending or removing a member immediately revokes access, including API access and active sessions/tokens according to the authentication/session design.
- Removal or suspension does not erase historical activity, ownership attribution, or audit records.
- Reinstatement requires an authorized, audited action.
- Membership changes are logged.

## 12. Implementation and enforcement requirements

The implementation MUST:

1. Enforce permissions in server-side services and data-access operations, not only in UI components.
2. Resolve actors through active organization membership.
3. Check organization scope on every tenant-owned operation.
4. Apply explicit resource-level grants for sensitive records.
5. Enforce approval workflow and requester/approver separation on the server.
6. Make audit history append-only for application roles and protect it from ordinary update/delete paths.
7. Re-check membership and authorization after suspension, removal, or grant revocation.
8. Log denied sensitive operations and security-relevant authorization failures where appropriate.
9. Test authorization using the actual application database role and tenant context, not only privileged database-owner credentials.
10. Include positive and negative tests for every role, scope, sensitive-data boundary, approval rule, export restriction, and tenant-isolation rule.

## 13. Configuration decisions still required before release

The following values are intentionally configurable or unresolved; the V1.0 policy does not invent organization-specific values:

| Decision | Proposed handling |
|---|---|
| Financial approval threshold | Configurable per organization; threshold and currency basis must be set before enabling the workflow |
| Audit retention duration | Set by an approved retention schedule and applicable legal requirements |
| Emergency access review target | Proposed target: within 24 hours; confirm before release |
| Sensitive-record access | Explicit, scoped, revocable grants |
| Bulk export approval | Independent approval |
| Permanent deletion | Not available as ordinary role permission; any exceptional retention/deletion process requires separately approved policy, legal-hold checks, and auditable controls |
| Viewer/Advisor expiry | Configurable expiry date; access remains limited to explicitly shared information |

## 14. Acceptance criteria

The permission system is not ready for release until tests demonstrate that:

- Each role can perform only the actions allowed by this matrix and within its scope.
- The Founder cannot access confidential records without an explicit grant.
- No user can approve their own approval-required request.
- Delegated approvers cannot approve outside their delegated scope.
- No application role can update or delete historical audit entries.
- Contributors cannot access unassigned or unshared records.
- Viewers/Advisors cannot write data or export by default.
- Suspended/removed members lose access promptly while historical attribution remains.
- Cross-organization reads and writes are denied, including attempts using guessed or substituted identifiers.
- Sensitive exports and bulk exports enforce authorization and audit requirements.
- Emergency access is limited, logged, and reviewable without compromising audit history.

## 15. Change control and status

This matrix is the approved Founder OS V1.0 permission-policy baseline. Changes after approval must be documented, reviewed for impact on schema, authorization services, tests, and audit behavior, and approved before implementation.

**Approval record:** The product owner approved the complete Founder OS Permission Matrix V1.0 in the conversation on 2026-11-28.

**Scope boundary:** This document is a policy and implementation specification only. It does not authorize database migrations, schema changes, application code, deployment, or changes to the `main` branch.

## Owner-approved governance policy addendum — consolidated decisions

This addendum extends the approved Founder OS Permission Matrix V1.0 and supersedes conflicting or stale proposal wording in earlier sections. The underlying role/action matrix remains authoritative except where this addendum provides more specific conditions.

### Sensitive grants and classification

- Use the action vocabulary: read, create, update, delete, export, share, approve and administer.
- Confidential grants expire no later than 30 days; Restricted grants expire no later than 24 hours. Renewal requires fresh authorization; revocation is immediate.
- Department Classification Owners may authorize grants only within explicitly assigned departments and authority. Cross-department grants require each receiving department's Classification Owner.
- Every Restricted-data grant requires independent approval by an eligible Security Authority. Requester and subject cannot approve their own request.
- Restricted broad-scope access is prohibited by default. An exceptional broad-scope grant requires two distinct independent authorized approvers, one of whom is the Security Authority, plus each affected receiving department's Classification Owner. No approver may fill both approval positions.

### Emergency access

- Any active member may submit a request with reason, incident context and exact resource/action scope.
- Primary Security Authority may activate when eligible and unconflicted. If unavailable or conflicted, the designated backup may activate within their assigned scope. If both are unavailable or conflicted, Founder may act as fallback activator only under the approved emergency procedure; this does not create unrestricted Founder access or waive tenant/classification/least-privilege controls.
- Requester, subject and activator must be distinct. The activator cannot perform the independent post-activation review.
- Emergency access expires automatically within four hours, may be revoked earlier, and requires independent review within 24 hours of activation even if already expired/revoked.

### Approval, finance and audit

- Standard approval-required actions need one independent approver; high-risk actions need two distinct independent approvers collected in parallel. Rejection is terminal; corrected proposals use a new linked request.
- Above-threshold financial commitments require at least one independent approver, or two if also high-risk. Use an organization-configured default currency and retain original and normalized amounts plus FX source/rate/time/policy evidence. Rate age may not exceed 24 hours; missing/stale rates block the workflow. Manual FX overrides require independent approval.
- Audit retention baseline: seven years for security, financial, legal and critical approval records; three years for ordinary operational audit records. Longer legal/regulatory/contractual requirements and active holds take precedence. Critical archive integrity is verified at least daily.
- Audit disposal requires independent authorization from both the designated Legal Authority and Security Authority. The appointment policies are owner-approved; disposal remains disabled until both authorities are validly appointed and the independent dual-authorization workflow is operational. Audit events remain append-only and tamper-evident.

### Appointments and escalation

- Each department has a primary and backup Data Classification Owner, explicitly scoped and audited. Classification disputes escalate from the department owner to the Security Authority after two business days; the more protective classification remains in force while disputed.
- Primary and backup Security Authority appointments last no more than one year, are reviewed at least every six months and immediately upon an eligibility-changing event, and cannot be silently renewed. Backup acts only when primary is unavailable, conflicted or ineligible, within recorded scope.
- Existing overdue appointment-review escalation remains: notify primary immediately, backup after 24 hours, Founder after 48 hours. Keep the review open until completed.

### Retention and implementation boundary

These rules supplement the role matrix and must be enforced server-side for every read, write, export, approval and privileged operation. This policy addendum does not authorize migrations, application code, deployment or changes to main.

**Open governance dependencies:** the Legal Authority appointment process and department Classification Owner appointment authority/lifecycle still require explicit approval. Jurisdiction-specific privacy, retention and data-residency review is required before production.


## Owner-approved Legal Authority appointment and disposal permissions

- The Founder appoints a primary Legal Authority and a separate backup Legal Authority.
- Each appointment is explicitly scoped, lasts no more than one year, and is reviewed at least every six months. No silent renewal is permitted.
- Appointment, renewal, replacement, scope change, backup activation and revocation are recorded and audited. Appointment changes require independent approval under the applicable approval policy.
- The backup may act only when the primary is unavailable, conflicted or ineligible, and only within the backup's recorded scope.
- A Legal Authority cannot approve their own appointment/change or their own audit-disposal request.
- Audit disposal requires two distinct independent approvals: an eligible Legal Authority and an eligible Security Authority. Neither may approve their own disposal request, and one person cannot fill both approval roles.
- If either authority is unavailable, conflicted, expired or ineligible, disposal remains pending. Existing retention, legal-hold, preservation and immutable-audit controls remain mandatory.


## Owner-approved Department Classification Owner appointment permissions

- The Founder appoints one primary and one separate backup Data Classification Owner for each department.
- Each appointment is explicitly limited to its department, lasts no more than one year and is reviewed at least every six months. No silent renewal is permitted.
- The backup acts only when the primary is unavailable, conflicted or ineligible, and only within the recorded departmental scope.
- Appointment, renewal, replacement, scope change and revocation require independent approval under the applicable approval policy and must be audited.
- Neither owner may approve their own appointment or an approval-required classification downgrade they requested.
- Expired appointments cannot authorize classification decisions.
- Existing rules remain in force: Confidential/Restricted downgrades require independent approval; the department owner reviews disputes first; unresolved disputes escalate to the Security Authority after two business days; the more protective classification remains while a dispute is open.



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
