# ScaleOS Master Product Architecture V1.0

> Status: Owner-directed architecture clarification, documented 2026-11-29  
> Scope: All nine ScaleOS products  
> Repository: `johnatinda2-dev/scaleos-founder-os`  
> Branch: `architecture/technical-spec-v1`

## 1. Purpose and controlling principle

ScaleOS consists of nine independently deployable, independently operable and independently sellable products. Founder OS is one of those nine products. It is a complete standalone company operating system and, when a customer chooses to connect other products, the suite-wide integration, intelligence and orchestration centre.

**Master principle:** Every ScaleOS product works on its own. Founder OS also works on its own. Connecting products adds unified company-wide visibility, intelligence and coordinated operations; it is never a prerequisite for a product to function.

This document clarifies and expands the previously approved independence architecture. It does not revoke the approved physical database schema, tenant-safety rules, permissions, audit controls, legal holds, or restrictions on implementation and external access.

## 2. The nine independently sellable products

1. Founder OS — company operating system, management, strategy, governance, decisions, operating cadence and company-wide visibility.
2. Sales OS — leads, accounts, opportunities, pipeline, sales activity and conversion.
3. Marketing OS — campaigns, content, demand generation, consent and attribution.
4. Finance OS — invoicing, payments, expenses, accounting and financial control.
5. Supply Chain OS — delivery/operations and its approved product scope.
6. People OS — recruitment, employee lifecycle, workforce and performance.
7. IT OS — technology assets, access, security, incidents and IT operations.
8. Legal OS — contracts, obligations, legal workflows and compliance evidence.
9. Customer Success OS — onboarding, customer support, health, retention and renewals.

Each product may be purchased alone or as part of a selected combination. No customer must purchase the entire suite.

## 3. Founder OS standalone mode

Founder OS must be useful and commercially complete without any of the other eight products being installed, licensed, connected or available.

Its native capabilities include:

- Company workspace, organisation structure, departments and configuration.
- Company strategy, objectives, key results, priorities and initiatives.
- Tasks, ownership, due dates, dependencies and execution tracking.
- Decisions, decision rights, approval workflows and decision history.
- Risks, issues, exceptions and corrective actions.
- Daily, weekly, monthly and quarterly operating reviews.
- Company scorecards, KPI definitions, manually entered or imported snapshots, trends and management reports.
- Company-wide governance, policies, accountability and audit history.
- User, membership, role, permission and access-grant administration.
- Native notifications, exports and workspace administration, subject to approved product scope.

The Founder OS database is authoritative for Founder OS-native records. A customer can operate these workflows using native records, manual entry and supported imports. The product must not require another ScaleOS product's database, API, credentials, subscription, runtime or uptime.

The above defines the intended product capability boundary; it is not a claim that every capability has already been implemented or tested.

## 4. Founder OS integrated mode

A customer may connect any subset of the other eight products. Founder OS then adds:

- A unified company overview across connected products.
- Consolidated KPIs, performance trends and forecasts, with source and freshness labels.
- Cross-functional priorities, dependencies, risks and bottleneck visibility.
- Company-wide management reviews and decision context.
- Controlled workflow coordination across products.
- Executive reporting and company-level intelligence.
- Integration health, data freshness and exception monitoring.

Founder OS is not limited to a passive dashboard. It may coordinate permitted actions across connected products. However, the target product remains authoritative for its own workflow, permissions, approvals and execution. Founder OS cannot bypass a target product's controls.

## 5. Standalone operation of all products

Each of the eight non-Founder products must also remain independently usable without Founder OS and without any of the other products. Each owns its own application/runtime, database, schema and migrations, authentication and memberships, authorization, domain logic, deployment, secrets, release lifecycle, billing entitlement, audit trail and operational monitoring.

A connected integration may enrich a product's experience, but cannot become a mandatory runtime or availability dependency for that product's core workflows.

## 6. Data ownership and company-wide data

### 6.1 System-of-record rule

The product that creates and manages a domain record remains authoritative for that record. For example, Sales owns sales opportunities; Finance owns invoices and payments; People owns employee records; Legal owns contract records; Founder OS owns its native objectives, decisions, risks and review records.

### 6.2 Founder OS reporting layer

Founder OS may maintain its own integration metadata, external identifiers, authorized event history, metric snapshots, cached read models and reporting projections. These are Founder OS-owned copies for defined reporting/coordination purposes, not a transfer of source-record ownership.

Every imported or projected value must retain, as applicable:

- Source product and source record identifier.
- Tenant/organization mapping and authorization scope.
- Event/schema version and source timestamp.
- Ingestion timestamp and freshness/last-successful-sync status.
- Provenance and transformation/aggregation definition.
- Correction, deletion and replay handling reference.

Do not silently treat stale, missing or failed-to-sync information as zero or current data. Show source and freshness, and distinguish native Founder OS records from imported projections.

### 6.3 No shared database

There is no shared product database, cross-product foreign key or direct cross-product database access. Each product retains its own database and data lifecycle. Founder OS reporting projections reside in the Founder OS data boundary and are populated only through approved interfaces.

## 7. Integration and orchestration architecture

All connections are optional, customer-authorized and independently disableable. Each integration contract must specify:

1. Source and target products and their responsibilities.
2. Authoritative owner for each field/event.
3. Tenant mapping and stable external identifiers.
4. Data categories, purpose, scope and authorization.
5. API/event schema, versioning and compatibility policy.
6. Authentication, signing, replay protection and idempotency.
7. Retry/backoff, dead-letter handling, replay and reconciliation.
8. Rate limits, observability, delivery logs and alerting.
9. Data freshness, conflict, correction, deletion and retention handling.
10. Failure isolation and safe behaviour when either product is unavailable.

For coordinated write actions, Founder OS may request an action through the target product's contract. The target product must independently validate identity, tenant, permission, approval requirements, business invariants and current state. The target product returns an accepted/rejected result and an auditable outcome event. Founder OS must not write directly to the target database or bypass its controls.

## 8. Security, permissions and tenant boundaries

- Customer authorization is explicit, scoped, revocable and least-privilege.
- Integration credentials are product/service identities with narrowly defined scopes, not shared human passwords.
- Tenant mapping is validated on every request/event; product-local user and organization identifiers are not assumed to be globally interchangeable.
- Sensitive categories require their applicable classification, grant, approval, audit and jurisdiction controls.
- Imported data inherits the applicable access restrictions and cannot become more broadly visible merely because it is displayed in Founder OS.
- Revocation and integration disablement stop future access and delivery; retained copies follow documented retention, deletion and legal-hold rules.
- Every material integration read, write request, failure, approval and configuration change is attributable and auditable.

The previously approved Founder OS permissions, typed tenant-safe physical schema, approval controls, audit immutability and legal-hold requirements remain in force.

## 9. Commercial and deployment modes

| Customer purchase | Expected operation |
|---|---|
| Founder OS only | Complete standalone company operating system |
| Any one of the other eight | Complete standalone product within its own domain |
| Founder OS + selected products | Founder OS standalone capabilities plus authorized integrations for selected products |
| All nine products | Full ScaleOS suite with independent product operations and unified Founder OS intelligence/coordination |

Each product must have an independently supportable deployment and entitlement. A product subscription must not implicitly grant access to another product or its data. Cross-product integrations may require explicit customer enablement and a separately defined commercial entitlement; pricing and packaging remain subject to the commercial approval process.

## 10. Operating flow

```mermaid
flowchart TD
    A[Customer / Founder] --> B{Products purchased}
    B --> C[Founder OS only]
    B --> D[Any one or more of the other eight]
    B --> E[Founder OS + selected products]
    C --> F[Founder OS native company operations]
    D --> G[Independent product operations]
    E --> F
    E --> G
    F --> H[Founder OS native database and workflows]
    G --> I[Each product's own database and workflows]
    H --> J[Standalone value delivered]
    I --> K[Standalone value delivered]
    F --> L[Optional integration layer]
    G --> L
    L --> M[Authorized APIs / events / webhooks]
    M --> N[Founder OS reporting projections and company intelligence]
    N --> O[Founder decisions and coordinated action requests]
    O --> P[Target product validates permissions and executes]
    P --> Q[Outcome events return to Founder OS]
```

## 11. Architecture decision record and relationship to prior approvals

This V1.0 document resolves the product-boundary ambiguity identified after the 2026-11-29 Founder OS Branch Integrity and Architecture Clarification Package V1.0.

The earlier clarification correctly established independent deployments, independent databases, optional integrations and no direct cross-product database access. Its description of Founder OS as only the business governance/orchestration authority was too narrow for the product owner's clarified vision. This document expands Founder OS's product role to include complete native standalone company-operating capabilities and an optional suite-wide integration, intelligence and orchestration layer.

The earlier documentation is preserved as historical approval evidence. Where older descriptive wording conflicts with this V1.0 product-role clarification, this document is the controlling product-architecture interpretation. Existing approved physical-schema, permission, security, legal and branch-integrity decisions remain unchanged unless separately amended.

## 12. Non-goals and safeguards

- No shared runtime, shared database or mandatory central dependency.
- No direct cross-product database reads or writes.
- No automatic access to another product's customer data.
- No autonomous high-impact business decision or approval bypass.
- No assumption that all nine products are implemented, production-ready or already integrated.
- No migrations, SQL, ORM models, application code, deployment, production activation, branch reconciliation or external infrastructure access is authorized by this architecture document.

## 13. Follow-up design work

Before implementation, separately review and approve:

1. Founder OS standalone MVP capability and acceptance matrix.
2. Suite-wide integration catalog and API/event contracts.
3. Company-wide metric dictionary, aggregation and freshness rules.
4. Integration identity, tenant mapping and permission model.
5. Cross-product orchestration and approval boundaries.
6. Commercial packaging and entitlement rules.
7. Integration failure, recovery, deletion and data-retention tests.

**Conclusion:** ScaleOS is nine standalone products, not eight add-ons around a mandatory hub. Founder OS is a standalone product customers can buy on its own, and the optional centre that makes the wider suite operate as one coordinated company system.
