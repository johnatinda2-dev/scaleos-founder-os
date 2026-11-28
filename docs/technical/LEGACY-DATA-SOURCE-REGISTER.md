# Founder OS — Legacy Data Source Register V1.0

**Status:** Preliminary source register; external inventory not started  
**As of:** 2026-11-28  
**Branch:** `architecture/technical-spec-v1`  
**Scope:** Repository-visible references and source categories to investigate; no external data accessed.

## 1. Purpose and caution

This register identifies candidate sources and historical record classes that must be checked before any implementation or migration decision. It does not assert that a database, table, backup, spreadsheet or historical record exists. No source database, backup, deployed application, export or customer file was accessed.

**Legacy source inventory status: NOT STARTED.** Actual source systems, data existence, row counts, tenant distribution and record quality remain UNKNOWN.

## 2. Candidate source register

| ID | Candidate source / record class | Repository evidence | Existence / count | Required custodian / action |
|---|---|---|---|---|
| LDS-01 | Existing Founder OS / prior application database | Database architecture and migration specification describe target schema | Unknown | Identify all source DB owners and instances; separate authorization required |
| LDS-02 | Legacy `decision_approvals` records/table | `MIGRATION-SPECIFICATION.md` references `decision_approvals`; readiness plan explicitly requires inventory | Unknown | Locate schema and all backups/replicas; inspect read-only only after authorization |
| LDS-03 | Historical users, organizations and memberships | Foundation entities appear in database and physical-schema documents | Unknown | Identify source identity systems and map tenant-scoped actors without guessing |
| LDS-04 | Historical decisions, approvals and review entries | Technical spec and migration specification describe decision/approval/review concepts | Unknown | Inventory source tables, statuses, approvers, timestamps and relationships |
| LDS-05 | Audit, compliance and evidence records | Approved physical schema and compliance architecture define these record families | Unknown | Identify source stores, archives, object storage and retention/legal holds |
| LDS-06 | Spreadsheets, CSV exports and manual registers | Operations register template recommends spreadsheet/Notion/CRM-native registers | Unknown | Ask business owners which live records exist and where they are held |
| LDS-07 | CRM and external SaaS records | Installation and E2E docs discuss CRM, WhatsApp, invoice/AR and handoffs; tabletop run is not live proof | Unknown | Identify actual systems and custodians; no provider inferred |
| LDS-08 | Retired environments, snapshots and backups | Evidence plan requires retired environments and backup copies to be inventoried | Unknown | Ask system owners for historical inventory and backup catalogues |
| LDS-09 | File/object storage and exported documents | Technical architecture describes intended private object storage | Unknown | Identify actual object stores, file shares and evidence archives |

## 3. Specific `decision_approvals` handling

The repository's migration and readiness documents treat `decision_approvals` as a legacy subject requiring explicit source inventory and reconciliation. Repository code search did not return a match, but that is not evidence that the table or rows are absent from external databases, backups, deployed schemas or unindexed repository content.

Before any migration authorization:
- Inventory every candidate source database, replica, snapshot, backup and export.
- Record source identifier, schema/table, extraction timestamp, source owner and integrity evidence.
- Capture total row count, tenant distribution, status distribution and time range using read-only access.
- Map requester, approver and actor identities to tenant memberships only where supported by evidence.
- Detect duplicates, orphaned references, cross-tenant mismatches, missing actors, invalid states and ambiguous records.
- Produce a lossless row-level disposition manifest; every source row must be accounted for.
- Preserve unresolved/ambiguous rows in a restricted immutable archive; do not guess, silently drop, merge or rewrite history.
- Obtain independent Database Reviewer and relevant Security/Legal review before proposing any transformation.
- No SQL, backfill, transformation, migration or cutover is authorized by this register.

## 4. Inventory evidence fields

For every discovered source, record:
- Source ID, legal/operational owner and named custodian.
- System/provider, environment, region/location and source identifier.
- Database/schema/table or file/object path.
- Data categories, tenant scope and sensitivity/classification.
- Earliest/latest record timestamps and capture timestamp.
- Row/file/object counts, tenant distribution and integrity hashes where applicable.
- Backup/replica/snapshot relationships and retention/hold status.
- Access authorization, named account, role, read-only confirmation and activity log.
- Extraction/query or collection method, tool/version and evidence reference.
- Known gaps, ambiguous rows, duplicate/orphan counts and proposed disposition.
- Independent reviewer, findings and sign-off.

## 5. Current status

No external sources have been identified or inspected. All source locations, custodians, existence claims and record counts remain UNKNOWN. The Legacy Data Custodian role is vacant. Separate explicit authorization is required before any external source inspection, even if read-only.

## 6. Stop conditions

Stop and escalate if access is not explicitly authorized, source ownership is unclear, data is subject to a hold or restriction that has not been assessed, read-only access cannot be guaranteed, source integrity cannot be preserved, tenant/actor mapping is ambiguous, or a proposed process would alter/delete source records. Do not proceed to migration or cutover while any row remains unaccounted for.
