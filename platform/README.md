# ScaleOS Platform (Software Layer)

**Current product stage:** ScaleOS V1 — Business Operating Architecture (docs).  
**This folder:** specification for the **software platform** that enforces the architecture.

## Strategic decision (locked for V1 build)

**Build one integrated web application** with Founder OS as the command centre, modules for the core value chain first:

```text
Founder OS (command centre)
  ├── Marketing (leads, campaigns, handoff)
  ├── Sales CRM (WhatsApp + email context, pipeline, next actions)
  ├── Finance (invoices, AR, payment condition, Delivery Authorized)
  ├── Delivery (board, acceptance)
  └── Customer Success (health, renewal)
```

Support modules (People, IT, Legal) stay process-first in V1; light records only where needed for access/contracts.

**Not** nine separate apps. **Not** docs-only forever.

Existing code experiments (`scaleos`, `scaleosprofessional`) should be evaluated for reuse or replaced deliberately — this folder is the product source of truth for *what* to build.

## Implementation order

1. **Central workspace** — org, users/roles, company scorecard shell, system status  
2. **Sales CRM** — leads, opportunities, canonical stages, next actions, dual-channel logging  
3. **Finance controls** — invoices, payment evidence, Payment Condition Met, dual decision logs, Delivery Authorized gate  
4. **Delivery + CS** — board, acceptance, CS ownership  
5. **Founder dashboard** — cash, pipeline, delivery, exceptions  
6. **Real pilot** — one customer, evidence pack  

## Non-goals for first shippable slice

- Full WhatsApp Business API automation (start with manual log + optional paste; API later)
- Full accounting suite (AR + authorization first)
- Multi-tenant marketplace

## Documents

- [architecture.md](./architecture.md) — app modules, roles, enforcement rules
- [workspace-mvp.md](./workspace-mvp.md) — first screens and data objects
- [build-backlog.md](./build-backlog.md) — ordered engineering backlog
