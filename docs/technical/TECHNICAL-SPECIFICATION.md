# Founder OS — Technical Software Specification

> Version: 1.0-draft | Status: Architecture baseline | Repository: `johnatinda2-dev/scaleos-founder-os`
>
> This document defines the software to be built from the repository's existing operating documentation. It is a build blueprint, not evidence that the application has been implemented, tested or approved for production.

## Product purpose

An independent founder-facing management and governance product that gives an owner a reliable view of company health, priorities, decisions, risks and operating cadence. It is not the technical parent application for the other eight ScaleOS products.

## 1. Functional modules

1. Company workspace and configuration
2. Executive dashboard and company scorecard
3. Objectives, key results and strategic initiatives
4. Decision log, decision rights and approvals
5. Risk, issue and exception register
6. Daily, weekly, monthly and quarterly review workflows
7. Cross-functional KPI snapshots entered manually or imported through optional integrations
8. Audit trail and exportable management reports

## 2. User roles and permissions

Owner/Founder (organization-wide visibility of ordinary operational information; explicit authorization required for confidential employee, financial, legal and other restricted records; cannot self-approve approval-required actions or modify/delete audit history); Executive/Administrator (restricted workspace configuration and explicitly delegated administrative operations); Department Lead (assigned-department scope); Contributor (own, assigned or explicitly shared work); Viewer/Advisor (read-only, explicitly granted and revocable access). The approved `PERMISSION-MATRIX.md` V1.0 is the authoritative role/action policy.

Permissions must be enforced by server-side policy checks. Use least privilege, organization-scoped membership and auditable privileged actions.

## 3. Core domain model

Organization, User, Membership, Department, Objective, KeyResult, MetricDefinition, MetricSnapshot, Initiative, Decision, DecisionApproval, Risk, Issue, ReviewCycle, ReviewEntry, Attachment, AuditEvent.

These are conceptual entities, not final ORM schemas. Before implementation, define field-level types, required/optional status, uniqueness, indexes, foreign keys, retention, sensitivity classification and lifecycle states. Avoid duplicating authoritative data owned by an external integration.

## 4. Primary business workflow

Create organization → configure departments and metric definitions → set annual/quarterly objectives → assign owners and due dates → collect weekly metric snapshots → run review cycle → record decisions/actions → track risks and exceptions → close cycle with an auditable summary. Every objective, metric and decision is tenant-scoped and has an owner or accountable role.

## 5. Business invariants and validation

A key result must have a measurable definition, owner, period and target before activation. Metric snapshots retain source, timestamp and author; edits create audit events. Decisions requiring approval cannot be marked approved by their requester when separation of duties is configured. Closed review periods are immutable; corrections are appended. Imported metrics are labelled with source and freshness; missing data is never silently treated as zero.

## 6. Screens and navigation

Executive Home; Company Scorecard; Objectives & Key Results; Initiatives; Decisions; Risks & Issues; Review Calendar; Review Workspace; Reports; Organization Settings; Users & Roles; Audit Log.

## 7. API and integration contract

REST /api/v1 endpoints for organizations, departments, objectives, key-results, metric-definitions, metric-snapshots, initiatives, decisions, approvals, risks, reviews and reports. Provide CSV/PDF export. Optional inbound webhooks/import adapters for other ScaleOS products; no runtime dependency on them.

External integrations must be opt-in, documented and independently disableable. Use signed webhooks, idempotency keys, retry policies and delivery logs. Never couple product availability to an external provider outage.

## 8. MVP scope

Organization/authentication; dashboard with manually entered KPI snapshots; objective and key-result CRUD; decision log with approval states; risk register; weekly review workflow; audit log; CSV export.

## 9. Acceptance criteria

A founder can create a workspace, define an objective, assign measurable key results, enter KPI snapshots, run a weekly review, record an approved decision and export the review. Tenant isolation is verified. A user without permission cannot approve a restricted decision or read another organization’s records.

## 10. Product-specific risks and constraints

Metric definitions can become inconsistent across organizations; mitigate with explicit units, aggregation rules and period definitions. Avoid positioning the product as an ERP or real-time consolidated data warehouse in MVP. The existing Founder OS documentation currently describes master ScaleOS orchestration; retain its business-process content but update technical authority to state that each product is an independent application.


## 1. Product boundary and architecture

- This repository produces one independently deployable, multi-tenant SaaS application. It must remain useful without any other ScaleOS product being installed.
- Each product owns its application runtime, database, migrations, deployment, secrets, release cadence, billing entitlement and operational monitoring.
- Cross-product communication is optional and API/webhook based. No product may read or write another product's database.
- The Founder OS is a separate product, not a central runtime, shared database or mandatory dependency.
- Preserve all existing business documentation. This file is the technical implementation specification and does not replace SOPs, policies, templates or commercial documents.

## 2. Standard engineering baseline

- TypeScript; Next.js App Router and React for the web application; Tailwind CSS with an accessible component system.
- PostgreSQL as the primary relational database; Prisma ORM and versioned migrations unless a documented technical spike justifies an alternative.
- Email/password authentication with verified email, secure session handling and MFA support for privileged users. OAuth may be added later; no provider is mandatory for MVP.
- Server-side authorization on every protected operation. UI hiding is not authorization.
- REST API under /api/v1 with OpenAPI documentation. Validate request/response schemas at boundaries.
- S3-compatible object storage for files; store object metadata and access policy in PostgreSQL. Use short-lived signed URLs.
- Background jobs for reminders, exports, webhook delivery and scheduled workflows. Use an outbox pattern for reliable event publication.
- Vitest for unit/integration tests and Playwright for browser end-to-end tests.
- Structured logs, error monitoring, health checks and environment-based configuration. Never commit secrets.

## 3. Multi-tenancy, identity and authorization

All customer-owned records carry organization_id. Enforce tenant scoping in the service/data-access layer and add database constraints/indexes where appropriate. Roles are organization-scoped and least-privilege. Support invitation, suspension, role change and account deletion/deactivation workflows. Record security-relevant actions in an append-only audit log with actor, organization, action, target, timestamp and request correlation ID.

## 4. Data and API conventions

Use UUID primary keys; UTC timestamps stored consistently; explicit IANA timezone per organization; ISO currency codes and decimal monetary types (never floating-point for money); soft-delete only where legally/operationally appropriate; explicit retention and hard-delete policies. APIs are versioned, paginated, filtered, validated and idempotent for retryable writes. Webhooks are signed, timestamped, replay-protected, retried with backoff and observable. Keep provider-specific integrations behind adapters.

## 5. Security and privacy requirements

HTTPS everywhere; secure cookies; CSRF protection where applicable; rate limiting; input validation; output encoding; secure headers; dependency and secret scanning; encrypted backups; least-privilege service credentials; upload type/size validation and malware scanning where available. Do not log passwords, tokens, payment credentials or unnecessary personal data. Provide data export and deletion workflows subject to legal retention. Perform threat modelling before external integrations and production launch.

## 6. Quality attributes and operational targets

Initial targets: responsive desktop-first UI with usable tablet/mobile layouts; p95 server response under 500 ms for ordinary non-reporting requests under agreed pilot load; 99.5% monthly availability target after production operations are established; daily encrypted backups with documented restore tests; graceful failure for external integrations; accessible forms/navigation aligned to WCAG 2.1 AA goals. These are engineering targets, not current measured guarantees.

## 7. Delivery phases

A. Foundation: app shell, environment configuration, database, migrations, authentication, tenant isolation, RBAC, audit log, CI checks.
B. Core workflows: domain models, validation, service layer, primary screens and permissions.
C. Automation: reminders, scheduled jobs, notifications, imports/exports and optional signed webhooks.
D. Hardening: unit/integration/E2E tests, security review, backup/restore test, observability and performance checks.
E. Pilot: seeded demo workspace, onboarding guide, support process, acceptance evidence and controlled release.

## 8. Definition of done

A feature is complete only when its acceptance criteria pass; server-side authorization and tenant-isolation tests pass; migrations are reproducible from an empty database; validation and error states exist; audit events are emitted for material changes; automated tests pass in CI; documentation and environment examples are updated; no secrets or real customer data are committed. A product is not production-ready merely because its dashboard renders.

## 9. Explicit non-goals for the first release

No shared monorepo, shared database, microservices mesh, AI agent making autonomous business decisions, custom payment processor, native mobile application or mandatory cross-product integration. Add these only after a measurable requirement and architecture review.

## 10. Open decisions to close before production

Confirm target jurisdictions and data-residency needs; select hosting and object-storage providers; define backup/restore RPO and RTO; choose email/SMS/WhatsApp providers; approve subscription billing provider and tax treatment; define support/SLA commitments; review privacy notices and data-processing terms. Provider choices must not be hard-coded into domain logic.


## 11. Implementation backlog

1. Repository and dependency inspection; confirm no existing application code is overwritten.
2. Produce field-level ERD and state-transition diagrams from the conceptual model above.
3. Create database schema and migration plan.
4. Implement authentication, organization tenancy, RBAC and audit foundation.
5. Implement the MVP workflows in the order listed above.
6. Add automated tests for every business invariant and acceptance criterion.
7. Add CI, deployment configuration, monitoring and backup/restore evidence.
8. Run a controlled pilot and record defects, decisions and release approval.

## 12. Sign-off checklist

- [ ] Product owner confirms scope and exclusions.
- [ ] Domain model and ERD reviewed.
- [ ] Role/permission matrix reviewed.
- [ ] API contract reviewed.
- [ ] Privacy, retention and jurisdiction review completed.
- [ ] Acceptance tests approved.
- [ ] Security and operational readiness reviewed.
- [ ] Pilot evidence recorded.

---
Generated as a technical specification addition. Existing operating documentation remains authoritative for business procedures unless explicitly superseded through a reviewed change.

## Owner-approved governance and technical-domain addendum

This addendum aligns the product specification with the approved Founder OS governance decisions and the reconciled database/permission documents. It does not change the product's independence: Founder OS remains a separate application and is not the technical parent of the other eight products.

### Extended conceptual domain model

In addition to the core business entities listed above, the implementation design must account for: AccessGrant; MembershipDepartmentAssignment; DepartmentClassificationOwnerAssignment; SecurityAuthorityAppointment; ApprovalRequest; ApprovalDecision; ApprovalDelegation; EmergencyAccessRequest; EmergencyAccessReview; FinancialApprovalPolicy; FXConversionEvidence; AuditRetentionPolicy; AuditHold; ArchiveVerificationEvent; AuditDisposalRequest; ExportJob/Artifact; and append-only AuditEvent. These are conceptual design requirements, not implemented tables. The field-level ERD and database architecture determine final representation.

### Governance invariants

- Active membership, tenant scope, role/action permission, resource classification and any required active grant are checked server-side on every protected operation.
- Confidential grants expire within 30 days; Restricted grants within 24 hours. Renewal requires fresh authorization; revocation takes effect immediately.
- Standard approval-required actions need one independent approver; high-risk actions need two distinct independent approvers in parallel. Rejection is terminal; resubmission creates a new linked request.
- Emergency access uses the approved primary/backup/Founder fallback activation path, is least-privilege, expires within four hours and receives independent review within 24 hours.
- Financial approvals use the organization threshold/default currency, immutable original and normalized amounts and FX evidence. Rates must be no older than 24 hours; missing/stale rates block the flow; manual overrides require independent approval.
- Audit events are append-only. Baseline retention is seven years for security/financial/legal/critical approval records and three years for ordinary operational records, subject to longer legal/contractual requirements and holds. Critical archive integrity is checked daily. Disposal requires independent Legal and Security Authority authorization and is disabled until Legal Authority appointment is approved.
- Department Classification Owner and Security Authority primary/backup appointments are scoped, time-limited and audited. Security Authority appointments last at most one year and are reviewed at least every six months.

### Additional API capability groups

The API contract must cover sensitive access grants and revocation; department/authority appointments; general approval requests, decisions and delegations; emergency access activation, expiry and review; financial approval policy and FX evidence; audit retention/holds/archive verification/disposal; export job creation, approval, artifact retrieval and expiry; and classification dispute lifecycle. All endpoints require organization-scoped authorization and idempotency for retryable state transitions. The exact route names and payload schemas remain for API-contract design review.

### Acceptance-test additions

Add tests for all approved approval cardinality and rejection rules; sensitive-grant duration/renewal/revocation; emergency activation fallback and independent review; stale/missing FX blocking and override approval; retention/hold/archive/disposal controls; classification-owner scope and dispute escalation; Security Authority appointment expiry/review; export artifact protection; and tenant isolation across every new governance record.

**Status:** Technical specification reconciliation only. Legal Authority and Department Classification Owner appointment policies and the jurisdiction-aware compliance policy are owner-approved and documented. Country-specific legal assessments and provider selections remain production prerequisites. No migrations or application code are authorized.


## Owner-approved Legal Authority governance capability

Founder OS must support a primary and separate backup Legal Authority appointed by the Founder. Each appointment has explicit scope, a maximum one-year term, six-month review cadence, appointing actor, effective dates, backup activation conditions and historical replacement/revocation evidence. Appointment changes require independent approval under the applicable approval policy; the appointee cannot approve their own appointment or change. No silent renewal is permitted.

The audit-disposal workflow must require two distinct, independent, currently eligible approvals: one from the Legal Authority and one from the Security Authority. Neither authority may approve its own disposal request, and one person cannot fill both roles. If either authority is unavailable, conflicted, expired or ineligible, disposal remains pending. Existing retention, legal-hold, preservation and append-only audit controls remain mandatory.

This is a product/architecture requirement only. It does not authorize migrations, application code or deployment.


## Owner-approved Department Classification Owner governance capability

Founder OS must support one primary and one separate backup Data Classification Owner for every department, appointed by the Founder. Each appointment is scoped to its department, has a maximum one-year term, and records the assigned membership, appointing actor, reason, effective dates, status and historical changes. Both appointments must be reviewed at least every six months. No silent renewal is permitted; expired appointments cannot authorize classification decisions.

The backup acts only when the primary is unavailable, conflicted or ineligible, and only within the recorded department scope. Appointment, renewal, replacement, scope change and revocation require independent approval and audit evidence. Neither owner may approve their own appointment or an approval-required classification downgrade they requested. Existing Confidential/Restricted downgrade approvals and Security Authority dispute-resolution rules remain mandatory.

This is a product/architecture requirement only. It does not authorize migrations, application code or deployment.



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

**Approval status:** Approved by the product owner on 2026-11-28. This is an architecture decision and does not constitute legal advice, a country-specific legal assessment, a regulatory filing or a compliance certification.

- Founder OS must support international customer organisations through a configurable, versioned jurisdiction register; the product must not be hard-coded to a fixed country list.
- Kenya is the first jurisdiction selected for assessment and the initial legal baseline. Its applicable Data Protection Act, 2019 and subsidiary regulations must be checked against current official sources before production use.
- Before enabling customer operations or personal-data processing in another country, the organisation must identify and document the applicable laws, regulators, controller/processor obligations, privacy rights, breach-notification requirements, retention rules, transfer safeguards and any residency/localization requirements.
- Uganda, Tanzania, Rwanda, Nigeria, South Africa and Ghana are approved as suggested assessment priorities only. They are not represented as legally assessed, activated or approved operating jurisdictions.
- Each jurisdiction's requirements must be effective-dated and versioned. A legal or policy update creates a new version and must not silently rewrite historical decisions, records or obligations.
- A new jurisdiction remains inactive for affected processing until its required assessment, accountable review and approval evidence are recorded. Missing or unresolved legal requirements block the affected processing.
- The model must distinguish physical data residency from cross-border transfer and remote access, including subprocessors and onward transfers.

This approval authorizes documentation and architecture design only. It does not authorize migrations, SQL, ORM models, application code, deployment or a declaration of legal compliance.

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


## Owner-approved Physical Schema Open Decisions V1.0 — technical requirements

**Approved 2026-11-28.** The technical design must apply the 15 approved decisions and two explicit deferrals in [PHYSICAL-DATABASE-SCHEMA-REVIEW.md](PHYSICAL-DATABASE-SCHEMA-REVIEW.md). Key implementation-independent requirements are:

- Global user identity with organisation-scoped membership attribution and one current membership per organisation/user, counting invited, active and suspended; rejoin creates a new linked membership identity.
- Tenant-safe normalized evidence links and normalized child/junction relationships for relational collections.
- One-way processing activity to retention schedule relationship; no circular FK.
- Typed tenant-safe approval subjects, and atomic quorum evaluation under a locked approval-request row.
- One authoritative approval decision ledger; legacy rows must be inspected and reconciled losslessly before any migration.
- Immutable audit history, evidence-driven partitioning and separate Legal Authority plus Security Authority approval for audit disposal.
- Private provider-independent export storage and provider-independent FX integration; actual providers remain unselected.
- Evidence inherits the highest linked classification; JSONB must be bounded, versioned and validated.
- PostgreSQL major version selected only after implementation-time support and compatibility checks.
- Country-specific legal assessments and business-approved RPO/RTO remain open release prerequisites.

These decisions do not constitute approval of the complete physical schema or authorize SQL, migrations, ORM models, application code or deployment.


## Physical database schema reconciliation V1.1

The proposed PostgreSQL physical model has been reconciled in [PHYSICAL-DATABASE-SCHEMA-REVIEW.md](PHYSICAL-DATABASE-SCHEMA-REVIEW.md), with the controlling relationship map in [ENTITY-RELATIONSHIP-DIAGRAM.md](ENTITY-RELATIONSHIP-DIAGRAM.md). The model uses tenant-safe composite FKs, membership-scoped actors, typed approval subjects, normalized evidence/access-grant links, normalized compliance relationships, one authoritative approval-decision ledger, and restrictive historical deletion.

This is a design-review artifact awaiting separate owner approval. It does not authorize SQL, migrations, ORM models, application code, backfill, deployment or legal-compliance certification. Country-specific legal review and business-approved RPO/RTO remain release prerequisites; provider/version/capacity decisions remain evidence-based implementation selections.

 
## Physical Schema V1.1 — Owner Approval and Freeze

**Owner decision:** Approved by the product owner on 2026-11-28.

**Approved baseline:** Founder OS Physical Database Schema Reconciliation V1.1, including tenant-safe typed relationships, normalized compliance and evidence links, the 21 typed approval-subject references, typed access-grant resource links, financial commitment and FX evidence records, approval quorum/concurrency rules, audit immutability, legal-hold/disposal controls, and restrictive historical deletion.

**Status:** The physical schema and ERD are frozen as the approved documentation/design baseline on `architecture/technical-spec-v1`. This freeze means subsequent design changes require an explicit, versioned change proposal and owner approval. It does not represent a deployed or tested database.

**Explicitly open:** country-specific legal assessments; business-approved RPO/RTO; object-storage, KMS, FX and archive provider selections; PostgreSQL major version/extensions; workload measurements, partition/index tuning and numeric JSONB limits. These remain pre-implementation or affected-production release gates.

**Approval boundary:** This approval authorizes documentation/design freeze only. It does not authorize executable SQL, migrations, ORM models, application code, backfills, data migration, provider procurement, deployment, production activation or legal-compliance certification. Each requires separate approval and supporting evidence.

**Legacy approval-ledger safeguard:** The existence or absence of historical `decision_approvals` data has not been established by repository code search. Source databases, backups and deployed environments must be inventoried and reconciled losslessly before any migration proposal or cutover.



## Implementation Readiness Review V1.0 — Owner Approved

The six remaining Founder OS readiness workstreams are consolidated in [IMPLEMENTATION-READINESS-REVIEW.md](IMPLEMENTATION-READINESS-REVIEW.md): database security and tenant isolation; approval and audit integrity test specifications; backup, restoration and disaster recovery; legacy data inventory and reconciliation; external provider and PostgreSQL selection; and the final implementation-readiness approval gates.

**Status:** Approved by the product owner on 2026-11-28. The package defines documentation requirements and evidence plans only. RPO/RTO, PostgreSQL major version, external providers, jurisdiction-specific legal assessments and source-database inventory remain open. No SQL, migrations, ORM models, application code, backfills, procurement, deployment or production activation is authorized. Approval of the package is not implementation-readiness approval; all evidence-dependent gates remain open and a separate implementation authorization is required.


**Owner approval:** The product owner approved all six workstreams exactly as documented on 2026-11-28, preserving the open decisions and restrictions. See [IMPLEMENTATION-READINESS-REVIEW.md](IMPLEMENTATION-READINESS-REVIEW.md), “Owner Approval Record”.


## Evidence Collection and Gate-Closure Plan V1.0 — Owner Approved

The Product Owner approved [Evidence Collection and Gate-Closure Plan V1.0](EVIDENCE-COLLECTION-AND-GATE-CLOSURE-PLAN.md) on 2026-11-28. This document governs evidence collection for the six Founder OS readiness workstreams: database security and tenant isolation; approval and audit integrity; backup, restoration and disaster recovery; legacy data inventory and reconciliation; PostgreSQL and provider selection; and final readiness review.

The approval is documentation/evidence-planning only. It does not establish that tests have passed, legacy data has been reconciled, recovery capability demonstrated, providers selected, legal compliance certified or implementation readiness achieved. Any source-system access requires separate authorization. No SQL, migrations, ORM models, application code, backfills, data transformations, procurement, deployment or production activation is authorized. A separate explicit implementation authorization remains required after mandatory gates close. The approved physical schema V1.1 remains frozen; `main` is not modified.


## Phase 1 governance and evidence collection authorization

The Product Owner approved Founder OS Phase 1 Governance and Inventory Package V1.0 on 2026-11-28. The approval record is maintained in [PHASE-1-GOVERNANCE-AND-INVENTORY-APPROVAL.md](PHASE-1-GOVERNANCE-AND-INVENTORY-APPROVAL.md). This authorizes repository-level inspection and preparation of reviewer, environment, database/backup, legacy-source and evidence/exception registers only.

The assistant may support documentation and evidence coordination but is not an independent reviewer or accountable technical, legal or operational owner. Required human reviewer/owner positions remain vacant until qualified individuals are appointed and accept responsibility. External account, cloud, hosting, database, server, backup, object-storage and deployed-environment access requires separate explicit authorization. No SQL, migrations, ORM models, application code, backfills, data transformations, procurement, deployment, production activation or changes to `main` are authorized. Founder OS remains NOT READY for implementation until the approved evidence gates are closed and separate implementation authorization is granted.


## Owner-approved Branch Integrity and Architecture Clarification V1.0

The Founder OS Branch Integrity and Architecture Clarification Package V1.0 was approved on 2026-11-29. Founder OS is the business governance and orchestration authority for the eight ScaleOS products, not a shared technical runtime, technical parent or database parent. Each product retains an independently deployable application and database, with optional, explicit, documented contract-based integrations and no direct cross-product database access. The README was clarified to reflect this boundary. See [Branch Integrity and Architecture Clarification Report](BRANCH-INTEGRITY-AND-ARCHITECTURE-CLARIFICATION-REPORT.md).

The comparison snapshot reported 190 commits ahead and one commit behind main. The full commit-by-commit audit and verification/identification of the missing main commit remain outstanding. No branch synchronization, merge, rebase, force push or main modification was performed. This approval does not authorize implementation, deployment or external access.


---

## Master Product Architecture V1.0 reconciliation addendum

Founder OS is one of nine independently deployable, independently operable and independently sellable ScaleOS products. A customer may purchase and operate Founder OS without purchasing, deploying, licensing, connecting or depending on any of the other eight products.

Founder OS is a complete standalone company operating system. Its intended native scope includes company workspace and organisation structure; strategy, objectives and key results; initiatives, tasks, ownership and execution tracking; decisions, approvals and decision history; risks, issues and exceptions; operating reviews and cadence; company scorecards and KPI snapshots; management reporting; governance and accountability; users, memberships, roles and permissions; audit history; and workspace administration. The final MVP capability boundary and acceptance evidence remain subject to product-owner review.

When a customer explicitly connects selected products, Founder OS additionally provides suite-wide integration, company intelligence, consolidated reporting, cross-functional visibility and controlled orchestration. It is not merely a passive dashboard or governance-policy layer.

Founder OS may store authorized source references, integration metadata, event history, KPI snapshots and reporting projections in its own data boundary. These records preserve source identity, tenant mapping, provenance, schema version, source/ingestion timestamps and freshness. They do not transfer ownership of source records.

The product that owns a business domain remains authoritative for its records and final authority for its domain workflow. Founder OS may request a permitted action through a documented contract, but the target product independently checks tenant, identity, authorization, approval requirements, invariants and current state before execution. Founder OS cannot bypass target-product controls or write directly to its database.

Connections are opt-in, customer-authorized, least-privilege, documented and independently disableable. APIs/events/webhooks are versioned, authenticated/signed, replay-protected, idempotent, observable and failure-isolated. Product-local user and organization identifiers are not presumed globally identical. No shared product database, cross-product foreign key, direct database access or mandatory shared runtime is introduced. Every product remains useful if Founder OS or another connected product is unavailable. Imported data preserves provenance, freshness and applicable classification/access restrictions.

Earlier wording in this specification that characterizes Founder OS only as a founder-facing governance product or limits cross-product capability to KPI snapshots is incomplete. Earlier statements that Founder OS is not a technical parent, shared runtime or database parent remain correct. Any wording excluding Founder OS from being the optional suite-wide integration/intelligence/orchestration centre is superseded by [ScaleOS Master Product Architecture V1.0](SCALEOS-MASTER-PRODUCT-ARCHITECTURE-V1.0.md).

The earlier MVP list and acceptance criteria are a narrower first-release proposal, not the complete long-term standalone product definition. The product owner must approve the final standalone capability boundary and release sequencing before implementation.

This is documentation reconciliation only. It does not claim capabilities are implemented, tested, deployed or integrated. Existing approved physical schema, permissions, audit, legal-hold and tenant-safety decisions remain in force. No SQL, migrations, ORM models, application code, deployment, production activation, external system access or changes to `main` are authorized.
