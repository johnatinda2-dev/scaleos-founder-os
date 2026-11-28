# Founder OS — Database and Backup Inventory V1.0

**Status:** Preliminary repository-only inventory  
**As of:** 2026-11-28  
**Branch:** `architecture/technical-spec-v1`  
**Scope:** Database and recovery design references visible in repository; no database or backup systems accessed.

## 1. Executive finding

The approved design documents specify PostgreSQL as the intended relational database family and require product-local database ownership, tenant isolation, immutable audit evidence, backup/restore testing and disaster-recovery planning. The inspected repository does not identify an actual database instance, PostgreSQL version, hosting provider, connection endpoint, backup job, backup location, encryption-key owner, restore test or recovery objective.

**Actual databases and backups: UNKNOWN.** No connection was attempted.

## 2. Database inventory

| Item | Repository evidence | Actual value / state | Finding |
|---|---|---|---|
| Intended engine | `docs/technical/DATABASE-ARCHITECTURE.md` | PostgreSQL | DESIGN SPECIFIED; instance unverified |
| PostgreSQL major/minor version | No confirmed value in inspected technical docs | Unknown | OPEN |
| Database provider / hosting | No provider named as selected | Unknown | OPEN |
| Database instances / endpoints | None identified in inspected docs | Unknown | NOT INVENTORIED |
| Production / staging / dev DB separation | Required as architecture intent; actual mapping absent | Unknown | NOT VERIFIED |
| Extensions | Database docs mention CITEXT as a possible extension subject to availability | Installed extensions unknown | NOT VERIFIED |
| Database roles / runtime identity | Readiness/security docs define required separation and RLS protections | Actual roles/grants unknown | NOT VERIFIED |
| RLS enabled and policies | Required as defense-in-depth in design | Actual state unknown | NOT VERIFIED |
| Schema actually deployed | Physical schema V1.1 approved as documentation baseline | No database queried | NOT VERIFIED |
| Legacy `decision_approvals` table | Migration spec and readiness plan require inventory | Existence and row count unknown | NOT VERIFIED |

The approved Physical Database Schema Reconciliation V1.1 is a frozen design, not evidence that it has been created in a database.

## 3. Backup and recovery inventory

| Control / asset | Required by approved design | Actual evidence found | Status |
|---|---|---|---|
| Database backup schedule | Must be documented and verified | None | UNKNOWN |
| Backup provider / destination | Must be identified | None | UNKNOWN |
| Backup frequency / retention | Must be evidenced against policy | None | UNKNOWN |
| Encryption at rest / in transit | Required security evidence | None | UNKNOWN |
| Key management and key-recovery owner | Must be documented and tested | None | UNKNOWN |
| Point-in-time recovery / WAL | To be evaluated as provider capability | No evidence | UNKNOWN |
| Object/evidence-store backup | Must be included in recovery scope | No actual store identified | UNKNOWN |
| Audit archive / integrity copy | Design requires protected archive and daily integrity verification | No archive identified | UNKNOWN |
| Restore history | Isolated restore tests required | No restore evidence | NOT TESTED |
| Disaster-recovery exercise | Required evidence; cadence proposed in readiness review | No exercise evidence | NOT TESTED |
| RPO / RTO | Must be costed and approved by owner | No numeric targets selected | OPEN |

The evidence plan and readiness review specify that a backup is not proven recoverable merely because a job is configured. A restore into an isolated environment, key recovery, integrity checks and post-restore validation are required. RPO/RTO remain open owner decisions.

## 4. Relevant approved design requirements

- Each ScaleOS product owns its own database and migration history; no shared cross-product database.
- Tenant-owned relationships use tenant-safe composite keys and foreign keys.
- Runtime database roles must not own tables, be superusers or bypass row-level security.
- Audit events are append-only and protected from ordinary application roles; critical evidence is copied to a separately protected archive.
- Legal holds and retention controls must survive backup, restore and disposal workflows.
- No broad cascade deletion for audit, approval, legal, compliance, evidence or financial history.
- Provider, PostgreSQL version, extensions, workload capacity and RPO/RTO remain open pending evidence and approval.

## 5. Repository inspection limitations

Common root paths for `package.json`, lockfiles, `.env.example`, `Dockerfile` and `docker-compose.yml` were attempted and were not found at those exact paths through the GitHub file API. Targeted code searches for database URLs, PostgreSQL, Prisma, Drizzle, Docker, hosting providers, backups, WAL and legacy-table names returned no matches. Search covers the indexed default branch and is not a complete repository, branch, account or infrastructure inventory.

No secrets, connection strings, account settings, database catalogs, backup metadata or records were inspected.

## 6. Required next evidence

After separate explicit authorization, obtain read-only evidence from the responsible owners for:
1. All production, staging, development, demo and retired database instances.
2. Database provider, region, version, extensions, role/grant inventory and deployed schema version.
3. Backup schedules, retention, encryption, storage location, key ownership and immutable copies.
4. Restore/PITR capability and dated restore-test reports.
5. Object storage, evidence archives, audit archive and legal-hold coverage.
6. Owner-approved, costed RPO/RTO options and DR exercise results.

Do not collect or disclose credentials in chat. Use named least-privilege identities and record evidence provenance.

## 7. Conclusion

The repository establishes a database and recovery design, not a live operational inventory. Database instances, deployed schema, backup coverage, restore capability and recovery objectives remain unknown or open. No test has been executed and no recovery capability is certified by this document.
