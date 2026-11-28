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

**Status:** Technical specification reconciliation only. Legal Authority appointment and department Classification Owner appointment workflow remain governance dependencies. No migrations or application code are authorized.


## Owner-approved Legal Authority governance capability

Founder OS must support a primary and separate backup Legal Authority appointed by the Founder. Each appointment has explicit scope, a maximum one-year term, six-month review cadence, appointing actor, effective dates, backup activation conditions and historical replacement/revocation evidence. Appointment changes require independent approval under the applicable approval policy; the appointee cannot approve their own appointment or change. No silent renewal is permitted.

The audit-disposal workflow must require two distinct, independent, currently eligible approvals: one from the Legal Authority and one from the Security Authority. Neither authority may approve its own disposal request, and one person cannot fill both roles. If either authority is unavailable, conflicted, expired or ineligible, disposal remains pending. Existing retention, legal-hold, preservation and append-only audit controls remain mandatory.

This is a product/architecture requirement only. It does not authorize migrations, application code or deployment.


## Owner-approved Department Classification Owner governance capability

Founder OS must support one primary and one separate backup Data Classification Owner for every department, appointed by the Founder. Each appointment is scoped to its department, has a maximum one-year term, and records the assigned membership, appointing actor, reason, effective dates, status and historical changes. Both appointments must be reviewed at least every six months. No silent renewal is permitted; expired appointments cannot authorize classification decisions.

The backup acts only when the primary is unavailable, conflicted or ineligible, and only within the recorded department scope. Appointment, renewal, replacement, scope change and revocation require independent approval and audit evidence. Neither owner may approve their own appointment or an approval-required classification downgrade they requested. Existing Confidential/Restricted downgrade approvals and Security Authority dispute-resolution rules remain mandatory.

This is a product/architecture requirement only. It does not authorize migrations, application code or deployment.
