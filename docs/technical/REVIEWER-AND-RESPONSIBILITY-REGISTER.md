# Founder OS — Reviewer and Responsibility Register V1.0

**Status:** Phase 1 approved; human appointments outstanding  
**As of:** 2026-11-28  
**Branch:** `architecture/technical-spec-v1`  
**Authority:** [Phase 1 Governance and Inventory Approval](PHASE-1-GOVERNANCE-AND-INVENTORY-APPROVAL.md)

## 1. Register

| Role | Recommended responsibility | Current assignee | Status | Independence / acceptance evidence |
|---|---|---|---|---|
| Product Owner | Scope, policy decisions, risk acceptance and final readiness/implementation decision | Existing Product Owner | Established | Owner approval recorded; not a substitute for specialist reviews |
| Evidence Coordinator | Maintain registers, provenance, document links, open questions and report drafts | Assistant (support only) | Support role; not an accountable reviewer | Cannot independently review or sign off its own work |
| Technical Lead | Technical architecture coordination, technical evidence completeness and issue ownership | None named | VACANT | Appointment and acceptance required |
| Security Reviewer | Independent threat-model, tenant-isolation, privilege and audit-control review | None named | VACANT | Must be independent of the work being reviewed; qualifications and acceptance to evidence |
| Database Reviewer | Independent PostgreSQL schema, integrity, backup and migration-risk review | None named | VACANT | Must not be sole author and approver of same database design |
| Legal/Privacy Reviewer | Jurisdiction-specific privacy, retention, transfer, legal-hold and regulatory assessment | None named | VACANT | Qualified counsel; Kenya first, then each applicable jurisdiction |
| Operations/Recovery Owner | Operational ownership of backup, restore, continuity, monitoring and DR evidence | None named | VACANT | Must have actual authority over relevant systems; no external access implied |
| Legacy Data Custodian | Identify historical data sources, preserve provenance and coordinate record inventory | None named | VACANT | Must be authorized by each source owner; read-only inventory by default |

## 2. Appointment requirements

Before a person is treated as appointed, record:
- Full name and organization/role (in the controlled project register, not public chat if sensitive).
- Relevant experience/qualification and evidence checked.
- Scope, decision rights, systems within remit and limitations.
- Independence assessment and conflicts of interest.
- Explicit acceptance and appointment date.
- Named backup where continuity requires it.
- Reviewer sign-off format and evidence location.

Do not infer acceptance from a proposed role, repository commit, job title or conversation. Do not invent names, credentials or qualifications. The Product Owner should first identify existing qualified people; only then assess gaps and possible recruitment. No hiring, procurement or spending is authorized.

## 3. Separation of duties

- Authors may explain their work but do not provide the independent sign-off for it.
- Security and database reviews must be independent of the person accountable for the design/implementation being assessed.
- Legal/privacy conclusions require qualified counsel for the relevant jurisdiction and processing activity.
- The Operations/Recovery Owner must evidence real system ownership; repository documentation alone is not proof of operational control.
- A reviewer with a conflict must disclose it and be replaced or recused.
- Assistant support is limited to organizing repository evidence and drafting registers; it is not a human appointment, professional opinion or independent assurance.

## 4. Appointment status and blocking effect

All specialist roles above remain VACANT unless separately evidenced. Evidence collection that depends on independent sign-off remains BLOCKED until the appropriate reviewer is appointed. Repository-only inventory preparation may continue within the approved boundary.

## 5. Approval and access boundary

The Phase 1 approval permits repository-level inspection only. It does not authorize access to external accounts, databases, cloud consoles, servers, backups, deployed environments or customer records. Any such access needs separate explicit authorization and named, least-privilege access. No implementation, code, migration, procurement, deployment or `main` change is authorized.
