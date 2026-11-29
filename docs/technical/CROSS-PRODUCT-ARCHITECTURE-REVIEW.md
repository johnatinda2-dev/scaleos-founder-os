# ScaleOS Suite — Cross-Product Architecture Review

> Version 1.0 | Review branch: `architecture/technical-spec-v1` | Status: Architecture review completed; remediation decisions and product-owner sign-off remain open.
>
> This is a suite-level architecture control document. It does not make Founder OS a parent application and does not introduce a shared runtime, shared database or mandatory dependency between products.

## 1. Scope and method

Reviewed the nine existing repositories' `docs/technical/TECHNICAL-SPECIFICATION.md` and `docs/technical/DATABASE-ARCHITECTURE.md` on `architecture/technical-spec-v1`. The original business documentation remains authoritative for business processes and product scope. This review identifies consistency, data ownership, integration, integrity and security decisions to close before migrations or application code.

The current database designs contain **116 proposed domain tables** across the nine products, plus the common platform foundation repeated independently in each product database.

| Product | Domain tables | Product boundary |
|---|---:|---|
| Founder OS | 11 | Founder-facing management, objectives, decisions, risks and reviews |
| Sales System | 11 | B2B CRM, pipeline, follow-up and WhatsApp/email sales activity |
| Marketing System | 11 | Campaigns, content, lead capture, consent and attribution |
| Finance System | 15 | Invoicing, payments, expenses, accounting and authorization evidence |
| Delivery & Operations | 14 | Phase 1 delivery/project execution; procurement and stock are Phase 2 |
| People System | 15 | Recruitment, employee records, onboarding, leave and performance |
| IT System | 13 | Assets, systems, access governance, incidents and recovery evidence |
| Legal System | 12 | Contracts, versions, approvals, obligations and compliance evidence |
| Customer Success | 14 | Handoffs, onboarding, support, health, renewals and churn prevention |
| **Total** | **116** | |

## 2. Suite-wide architecture decisions

### 2.1 Independence
- Each product has its own application, PostgreSQL database, migration history, deployment, secrets, monitoring, release cadence and operational ownership.
- No shared database, cross-database foreign keys, shared runtime or mandatory central application.
- Each product must remain useful if the other eight are unavailable.
- Cross-product exchange is optional, explicit and API/webhook based.

### 2.2 Common platform contract
Repeat these product-local foundation tables in each database: `organizations`, `users`, `memberships`, `invitations`, `audit_events`, `idempotency_keys`, `webhook_endpoints`, `webhook_deliveries`.

Use consistent conventions: UUIDs; tenant-scoped records; UTC `TIMESTAMPTZ`; IANA organization timezone; ISO currency codes; `NUMERIC` for money; private object storage; append-only audit/evidence history; server-side authorization; idempotent APIs; signed webhooks; and tenant isolation tests.

These are repeated local implementations, not shared physical tables. User IDs and organization IDs are product-local identifiers. Do not assume that the same UUID represents the same user or organization in two products.

### 2.3 Cross-product integration contract
Every integration must define:
1. Source product and authoritative owner of each field.
2. Target product and tenant mapping.
3. Stable external reference: `source_system`, `source_record_id`, and schema/event version.
4. Signed event/webhook, timestamp, replay protection and idempotency key.
5. Retry/backoff, dead-letter/replay procedure and delivery audit.
6. Conflict handling, deletion/erasure propagation and event retention.
7. Explicit opt-in configuration and graceful behaviour when the source is unavailable.

Never copy an authoritative record into another product and then allow both products to edit it. Consumers store a local projection/reference with provenance and freshness.

### 2.4 Proposed system-of-record boundaries

| Business record / fact | Authoritative product | Consumers may hold |
|---|---|---|
| Lead, account prospect, opportunity, quote, sales activity | Sales | External reference and read-only projection |
| Campaign, content, marketing consent and attribution | Marketing | Sales may receive qualified lead/source context |
| Invoice, payment, expense, journal, reconciliation, payment-condition evidence | Finance | Other products consume verified status/event references |
| Delivery job, plan, milestone, quality and acceptance evidence | Delivery & Operations | CS receives accepted handoff reference |
| Employee, employment, leave and performance records | People | IT receives minimum access lifecycle events |
| Asset, system, access grant, security incident and restore evidence | IT | Other products consume limited status/reference |
| Contract, version, approval, obligation and legal matter | Legal | Other products consume approved contract/reference status |
| Customer onboarding, support case, health, renewal and churn | Customer Success | Sales/Finance may receive renewal or customer-risk summaries |
| Objectives, decisions, risks and management review snapshots | Founder OS | Receives explicitly shared, attributed KPI snapshots |

Founder OS is a management product, not a master database or integration broker. It should ingest only explicitly authorized summaries and snapshots.

## 3. Cross-product review findings

### 3.1 Blocking before migrations

| ID | Finding | Affected product(s) | Required resolution |
|---|---|---|---|
| X-01 | Tenant isolation is described, but ordinary single-column FKs do not by themselves prove that parent and child rows belong to the same organization. | All nine | Add tenant-safe composite uniqueness/FKs where applicable (for example `UNIQUE(organization_id,id)` on referenced parents and composite child FKs), or prove equivalent database enforcement. Keep service authorization and RLS as additional layers. |
| X-02 | User ownership fields refer to product-local users but do not consistently specify membership validity for the row's organization. | All nine | Require active membership for actor/owner/approver in the same organization; validate in transactional service policy and test cross-tenant user references. |
| X-03 | Sales is explicitly a WhatsApp + Email sales CRM, but the current schema only has generic `activities`; it does not model connected channels, conversations/threads, message/event metadata or sync state. | Sales | Reconcile with original business documentation. Before claiming/building a unified inbox, approve the provider-neutral conversation model, privacy/retention, provider adapters, webhook idempotency and message-sync behaviour. |
| X-04 | Founder OS technical domain model includes `Issue` and the screen/module includes Risks & Issues, but the database design lists `risks` without an `issues` table. | Founder OS | Add a product-specific issues entity or formally narrow the technical specification; preserve the original business workflow. |
| X-05 | Stock movement references `location_id` without a stock-location table. Phase 2 procurement also lacks purchase-order lines and goods-receipt detail. | Delivery & Operations | Do not implement Phase 2 stock/procurement yet. Complete location, PO line, receipt/inspection and movement ledger design, then approve scope. |

### 3.2 High-priority integrity and workflow decisions

| ID | Finding | Affected product(s) | Required resolution |
|---|---|---|---|
| X-06 | Generic polymorphic references can bypass relational integrity. | Founder OS, Finance, other event references | For Founder review entries, add `reference_type` and strict allow-list validation or typed FKs. For journal source references, define a source registry and immutable source identity. |
| X-07 | Sales `leads.converted_opportunity_id` is not explicitly declared as an FK; activity/task rows can have multiple optional subjects. | Sales | Add the conversion FK and uniqueness/consistency rule; enforce exactly one primary subject for each activity/task or introduce a typed subject association. |
| X-08 | Marketing consent is keyed by `subject_key` without a fully specified identity-resolution contract; audience segment membership and campaign attribution semantics are not fully defined. | Marketing | Approve subject identity, consent purpose/channel/legal basis, withdrawal suppression, segment snapshot semantics and attribution model before sending campaigns or reporting ROI. |
| X-09 | Financial aggregate constraints are stated conceptually but require precise transactional rules. Payment evidence can have no parent; journal lines need balancing rules. | Finance | Require evidence to reference a payment and/or invoice; enforce payment allocation ceilings, invoice totals, balanced posted journals, currency policy, immutable posting and reversal-only correction. |
| X-10 | Legal approvals are tied to a contract, not explicitly to the reviewed version. | Legal | Add version linkage or define approval as applying to one immutable current version; prevent signing a different version from the approved one. |
| X-11 | Customer Success cases have SLA due timestamps but no FK to an SLA calendar or explicit policy snapshot. | Customer Success | Record the applied SLA calendar/version on case creation and retain the policy snapshot used to calculate deadlines. |
| X-12 | People data includes highly sensitive employment and performance information; salary reference is free text. | People | Define field-level access, purpose/retention, export controls and audit of privileged reads. Use secure document metadata or a restricted structured compensation model rather than unrestricted free text. |
| X-13 | IT asset inventory does not explicitly associate an asset with a system or vendor. | IT | Confirm whether asset-to-system/vendor traceability is required by original procedures; add optional FKs only if needed. |
| X-14 | Founder metric and review history is intended to be append-only, but correction/supersession and polymorphic review references need explicit rules. | Founder OS | Define snapshot supersession and review-entry reference typing; prohibit silent mutation of closed periods. |

### 3.3 Security, lifecycle and operations baseline

Before production, each product must also close:
- Field-level classification and access matrix, especially People, Legal, Finance and IT restricted records.
- Explicit retention, export, deletion, legal hold and subject-rights workflows by jurisdiction.
- Attachment/object metadata, private storage, signed download URLs, malware/type/size checks and retention.
- Database migration rollback/forward-repair and backup restore evidence.
- Concurrency strategy for allocations, journals, capacity slots, approvals and status transitions.
- Audit coverage for sensitive reads, exports, privileged changes and authorization events.
- Provider-independent adapters for email, WhatsApp, payment, signature and identity integrations.
- OpenAPI contracts, event versioning, test fixtures and synthetic-only seed data.

## 4. Product ERD inventory

Each repository contains its own `docs/technical/ENTITY-RELATIONSHIP-DIAGRAM.md`. These are logical relationship diagrams based on the proposed database architecture, not applied SQL schemas. They document the product-specific relationships and known gaps. Diagram review does not substitute for field-level schema sign-off.

## 5. Required approval gates

Do not start application implementation or apply migrations until these gates are recorded:

1. **Business traceability:** every table and workflow maps to an original business process or an explicitly approved addition.
2. **Data model:** fields, nullability, unique constraints, composite tenant-safe FKs, indexes, deletion behaviour and lifecycle states approved.
3. **Workflow integrity:** state-transition rules, approvals, separation of duties and transaction boundaries approved.
4. **Security/privacy:** roles, restricted fields, retention, jurisdictions and integration data-sharing approved.
5. **Integration:** system-of-record boundaries, event contracts and failure/replay behaviour approved.
6. **Testability:** acceptance tests, tenant isolation tests and database invariant tests written and reviewed.
7. **Migration readiness:** deterministic empty-database migration, rollback/forward-repair and restore plan approved.

## 6. Recommended order of implementation after sign-off

1. Product-local foundation in each repository: organizations, authentication, memberships, RBAC, audit, idempotency and webhook outbox/delivery.
2. Domain foundation and core CRUD/workflows in each product, following that product's technical specification and ERD.
3. Enforce the blocking business invariants and test tenant isolation.
4. Add provider integrations and cross-product event contracts only after core workflows are stable.
5. Complete hardening, operational evidence and controlled pilots before production claims.

## 7. Status

- [x] Nine technical specifications reviewed.
- [x] Nine database architecture documents reviewed.
- [x] Nine product-specific logical ERDs prepared.
- [x] Suite-wide architecture and ownership boundaries documented.
- [x] Cross-product risks and remediation decisions recorded.
- [ ] Product-owner approval of each ERD and schema.
- [ ] Resolution/acceptance of blocking findings X-01 through X-05.
- [ ] Field-level schema and state-transition sign-off.
- [ ] Migrations generated and tested (not started).
- [ ] Application code implemented (not started).

**Decision:** The cross-product architecture review and logical ERDs are prepared as a review baseline. They are not a declaration that all schemas are production-approved. Keep application coding and migration generation on hold until the listed blocking decisions and sign-off gates are resolved.


## Phase 2 correction log — 2026-11-28

The initial blocking findings X-01 through X-05 have been addressed at the **documented schema-design level** across this suite:

| Finding | Design correction now documented | Status |
|---|---|---|
| X-01 Tenant-safe relationships | Composite `(organization_id,id)` uniqueness and composite tenant-scoped foreign-key pattern required for every tenant-owned parent/child relation | Design corrected; must be enforced and tested in migrations |
| X-02 Membership-scoped actors | Actor/owner/approver references resolve through organization memberships; active membership and server-side role checks required | Design corrected; runtime authorization not implemented |
| X-03 Sales channel inbox gap | Provider-neutral channel connections, conversations, participants, immutable events and sync cursors specified | Design corrected; integration implementation not started |
| X-04 Founder OS issue entity | First-class `issues` table added to database design and ERD | Design corrected; migration not created |
| X-05 Delivery Phase 2 stock gaps | `stock_locations`, PO lines, goods receipts and receipt lines specified; stock movement location FK corrected | Design corrected; Phase 2 remains deferred |

Additional product-specific design clarifications have been recorded for Marketing consent/attribution, Finance evidence and ledger invariants, People effective-dated records and sensitive fields, IT secret boundary, Legal version-specific approvals, and Customer Success SLA policy snapshots.

## Phase 2 deliverables

- [x] Nine database architecture documents updated with tenant-safe relationship and permission standards.
- [x] Product-specific database corrections recorded.
- [x] Nine ERDs reconciled with corrected design additions.
- [x] Nine product-specific migration specifications created.
- [x] Cross-product system-of-record and optional integration boundaries retained.
- [ ] Product owner approval of all nine schemas and permission matrices.
- [ ] Jurisdiction, privacy, retention and data-residency decisions approved.
- [ ] Migration execution plan and target PostgreSQL/ORM versions confirmed.
- [ ] Executable migrations generated and tested (not started).
- [ ] Application code implemented (not started).

**Important status distinction:** Phase 2 documentation is prepared, but the database constraints do not exist in a running database until migrations are generated and applied. No application code or database migrations have been written or executed. Product-owner approval remains required before implementation.

## Owner-approved international compliance coverage model — V1.0

**Approved:** 2026-11-28. This is a Founder OS architecture decision and a cross-product integration constraint, not a statement that every ScaleOS product or jurisdiction has completed legal assessment.

Founder OS must support a configurable, versioned jurisdiction register. Kenya is the first jurisdiction selected for assessment and the initial legal baseline. Other jurisdictions must be assessed and explicitly activated for the relevant customer operations and processing before those operations begin. The product architecture must not hard-code a fixed country list.

Uganda, Tanzania, Rwanda, Nigeria, South Africa and Ghana are suggested assessment priorities only; none is deemed legally assessed or activated by this approval. Each independently deployed ScaleOS product remains responsible for its own processing inventory, controller/processor role assessment, subprocessor and transfer records, retention schedules, privacy-rights and breach workflows, and applicable legal review. Cross-product APIs/webhooks must not bypass jurisdiction gates or transfer safeguards.

Jurisdiction rules are versioned and effective-dated; updates must not silently alter historical records or decisions. This approval does not establish a shared database or make Founder OS a central runtime for the other products. No migrations, SQL or application code are authorized.


---

## Master Product Architecture V1.0 reconciliation addendum

The nine products are independently deployable, independently operable and independently sellable. Founder OS is one of the nine and is a complete standalone company operating system. It can be purchased and used without the other eight products. When a customer opts in to integrations, Founder OS also serves as the suite-wide integration, intelligence, reporting and orchestration centre.

The earlier sentence in §2.4 stating that “Founder OS is a management product, not a master database or integration broker” remains valid only in its data-authority sense: Founder OS is not the master database for other products and does not own their source records. It is superseded to the extent it implies Founder OS cannot provide an optional integration and orchestration layer. Founder OS may broker authorized contract-based exchanges while source/target products retain authority over their own records and execution.

The earlier restriction that Founder OS should ingest only authorized summaries and snapshots is refined: a documented contract may authorize appropriate event, reference, status or reporting data for a specific purpose and scope. Data minimization, provenance, tenant-safety, classification and permission rules remain mandatory.

Suite-wide invariants: each product owns its runtime, database, migrations, authentication/membership boundary, authorization, domain logic, deployment, secrets, release cadence and monitoring; no shared product database, cross-product foreign keys, direct cross-product database access or mandatory central runtime; integrations are opt-in, least-privilege, versioned, authenticated/signed, idempotent, replay-protected, observable and disableable; source products remain authoritative; target products validate and execute write actions under their own policies; product-local IDs require explicit mapping; integration outages cannot disable standalone workflows.

At reconciliation time, the eight non-Founder repositories were inspected on their `main` branches at README level. The expected `docs/technical/TECHNICAL-SPECIFICATION.md` and `docs/technical/CROSS-PRODUCT-ARCHITECTURE-REVIEW.md` paths returned 404 in all eight repositories. This addendum therefore does not claim that eight detailed technical specifications were reviewed or reconciled. Findings and follow-up are recorded in [NINE-PRODUCT-ARCHITECTURE-RECONCILIATION-AND-APPROVAL-PACKAGE-V1.0.md](NINE-PRODUCT-ARCHITECTURE-RECONCILIATION-AND-APPROVAL-PACKAGE-V1.0.md).

This is documentation alignment only. It does not authorize implementation, deployment, external infrastructure access, branch synchronization or changes to `main`.
