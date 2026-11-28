# ScaleOS Founder Operating System

**The complete operating system for African B2B founders.**  
This is the master orchestration layer that makes Sales, Marketing, Finance, IT, and Supply Chain systems work together as one machine.

> Don't build companies. Build systems — then get all of those systems organized and working together.

---

## Vision

ScaleOS turns a founder-dependent business into a systems-driven company that can scale both top line and bottom line.

This repository is the **single source of truth** for how the five core systems connect, hand off work, share data, and are governed.

## The Five Core Systems

| System | Repository | Primary Job |
|--------|------------|-------------|
| **Sales** | [scaleos-sales-system](https://github.com/johnatinda2-dev/scaleos-sales-system) | Turn opportunities into predictable revenue |
| **Marketing** | [scaleos-marketing-system](https://github.com/johnatinda2-dev/scaleos-marketing-system) | Generate qualified demand and build brand |
| **Finance** | [scaleos-finance-system](https://github.com/johnatinda2-dev/scaleos-finance-system) | Create cash visibility, control, and forecasting |
| **IT** | [scaleos-it-system](https://github.com/johnatinda2-dev/scaleos-it-system) | Keep the tool stack secure, documented, and reliable |
| **Supply Chain / Ops** | [scaleos-supply-chain-system](https://github.com/johnatinda2-dev/scaleos-supply-chain-system) | Deliver the product or service reliably |

## How the Systems Work Together

```
Marketing ──────► Sales ──────► Finance
   │                 │              │
   │                 ▼              │
   │          Supply Chain / Ops    │
   │                 │              │
   └─────────────────┴──────────────┘
                     │
                     ▼
                    IT
           (supports everything)
```

### Key Handoffs

1. **Marketing → Sales**: Qualified leads / opportunities with source and context
2. **Sales → Finance**: Closed deals → invoicing, revenue recognition, cash collection
3. **Sales → Supply Chain / Ops**: Won deals → delivery / onboarding / fulfillment
4. **Finance → All**: Budget, runway, and unit economics that constrain growth decisions
5. **IT → All**: Tooling, access, security, and data integrity that keep the machine running

## Repository Structure

```
scaleos-founder-os/
├── README.md
├── architecture/          # System maps, data flows, ownership
├── cadence/               # Weekly / monthly operating rhythms
├── governance/            # Roles, decision rights, escalation
├── handoffs/              # Detailed interface contracts between systems
├── metrics/               # Company-level dashboards & north-star metrics
├── onboarding/            # How to install ScaleOS in a real business
└── assets/                # Diagrams and visual frameworks
```

## Core Principles

1. **Systems over heroics** — Every critical process must run without the founder.
2. **Single source of truth** — Each piece of data lives in one primary system.
3. **Clear ownership** — Every process has a named owner.
4. **WhatsApp-native where it matters** — Especially Sales and customer communication.
5. **Africa-first** — Designed for infrastructure realities, payment methods, and sales culture on the continent.

## Status

- [x] Master repository created
- [x] Links to all five system repositories
- [ ] Architecture diagrams and data flow maps
- [ ] Operating cadence defined
- [ ] Handoff contracts documented
- [ ] Company-level metrics dashboard
- [ ] Installation / onboarding playbook

---

**Owner:** African Scaling  
**Founder:** Glenn  
**Related:** All ScaleOS system repositories
