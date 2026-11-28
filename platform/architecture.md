# Platform Architecture

## Product shape

Single web app · multi-module · role-based access · one tenant per customer company (ScaleOS operator may run multiple orgs later).

```text
┌─────────────────────────────────────────────┐
│                 Founder OS shell              │
│  Nav · scorecard · tasks · decision log       │
└─────────────────────────────────────────────┘
        │
        ├── Marketing
        ├── Sales (CRM)
        ├── Finance
        ├── Delivery
        ├── Customer Success
        └── Admin (users, roles, org settings)
```

## Core data objects (V1)

| Object | Key fields |
|--------|------------|
| Organization | name, currency, safety cash threshold |
| User | role(s), MFA flag |
| Lead | contact, WhatsApp, source, campaign, temperature |
| Opportunity | canonical stage, amount, next action, links to lead |
| Invoice | opportunity_id, amount, due, status |
| PaymentEvidence | opportunity_id, amount, ref, channel, recorded_by |
| AuthorizationEvent | opportunity_id, type Standard/Exception, founder_approval?, finance_verification |
| DeliveryJob | opportunity_id, owner, status, acceptance |
| CustomerAccount | CS owner, health, renewal_date |

## Enforcement rules (must be code, not only docs)

1. Stage transitions validate required fields from CRM field spec.
2. `Delivery In Progress` blocked unless `delivery_authorized == true`.
3. `Payment Condition Met` requires condition_type + evidence_ref.
4. Exception authorization requires both founder_approval and finance_verification events.
5. Role gates: Sales cannot set Finance stages; Delivery cannot set authorized without Finance event.

## Channels (V1)

- Manual capture of WhatsApp/email into activity log on Lead/Opportunity
- Optional later: WhatsApp Cloud API, Gmail/Outlook sync

## Stack recommendation (default)

- TypeScript · Next.js (or similar) full-stack
- Postgres
- Auth with MFA support
- File storage for invoices/acceptance proofs

Reuse `scaleos` / `scaleosprofessional` only if they already match this module split; otherwise greenfield against this architecture.
