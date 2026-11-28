# Platform Build Backlog (ordered)

## Epic A — Workspace foundation
1. App shell, auth, org, roles
2. Scorecard placeholders + navigation
3. Activity log primitive

## Epic B — Sales CRM
1. Lead CRUD + Sales Ready
2. Opportunity CRUD + canonical stages
3. Next action required on open stages
4. Stage transition validation
5. Manual WhatsApp/email activity entries

## Epic C — Finance & authorization
1. Invoice object + issue from Agreement Signed
2. Payment evidence + Payment Condition Met
3. Delivery Authorized (Standard)
4. Founder exception approval + Finance verification (two events)
5. Hard block Delivery In Progress without authorization

## Epic D — Delivery & CS
1. Delivery job from authorized opportunity
2. Acceptance record/upload
3. CS account + first check-in date

## Epic E — Founder dashboard
1. Live counts from real tables (not hardcoded)
2. Exception list, overdue AR, stale deals

## Epic F — Pilot
1. Seed one org
2. Run Amina-style deal with real clicks
3. Export evidence pack (timestamps, IDs)
4. Gap list → backlog

## Definition of “software OS” (minimum)

Epics A–D complete with enforcement rules in code + one pilot evidence pack stored in `platform/pilot-evidence/`.
