# ScaleOS — Business Operating System

**The complete operating system for African B2B founders.**  
This is the master orchestration layer. Every other ScaleOS repository must follow the architecture and standards defined here.

> Don't build companies. Build systems — then get all of those systems organized and working together.

---

## Canonical Architecture

```text
SCALEOS — BUSINESS OPERATING SYSTEM

CORE SYSTEMS
Marketing → Sales → Delivery → Customer Success

SUPPORT SYSTEMS
Finance · Operations · People · IT · Legal

INTELLIGENCE
Data · KPIs · Dashboards · Forecasts

CONTROL
Daily · Weekly · Monthly · Quarterly reviews
```

### Core Systems (value chain)

| System | Primary Job | Repository |
|--------|-------------|------------|
| **Marketing** | Generate qualified demand | [scaleos-marketing-system](https://github.com/johnatinda2-dev/scaleos-marketing-system) |
| **Sales** | Turn opportunities into revenue | [scaleos-sales-system](https://github.com/johnatinda2-dev/scaleos-sales-system) |
| **Delivery** (Operations & Delivery) | Fulfil what was sold | [scaleos-supply-chain-system](https://github.com/johnatinda2-dev/scaleos-supply-chain-system) |
| **Customer Success** | Retain, expand, and gather feedback | [scaleos-customer-success-system](https://github.com/johnatinda2-dev/scaleos-customer-success-system) |

### Support Systems

| System | Primary Job | Repository |
|--------|-------------|------------|
| **Finance** | Cash, invoicing, receivables, reporting | [scaleos-finance-system](https://github.com/johnatinda2-dev/scaleos-finance-system) |
| **Operations** | Internal ops beyond pure client delivery | Part of Delivery evolution |
| **People (HR)** | Hiring, onboarding, performance | [scaleos-people-system](https://github.com/johnatinda2-dev/scaleos-people-system) |
| **IT** | Tools, access, security, reliability | [scaleos-it-system](https://github.com/johnatinda2-dev/scaleos-it-system) |
| **Legal** | Contracts, compliance | [scaleos-legal-system](https://github.com/johnatinda2-dev/scaleos-legal-system) |

---

## Critical Handoffs

1. Marketing → Sales (temperature SLA)
2. Sales → Finance (Agreement → Invoice → Deposit → Delivery Authorized)
3. Finance/Sales → Delivery (Delivery Authorized only)
4. Delivery → Customer Success
5. Sales → Marketing (attribution feedback)
6. Finance → All · IT → All

Contracts: `handoffs/`

---

## Commercial standard

**Basic · Growth · Premium** only. Basic from **$97/mo**. Annual = 10× monthly.  
Canonical: `onboarding/pricing-architecture.md`

---

## Operational layer

| Asset | Location |
|-------|----------|
| CRM field spec + validation | `operations/crm-field-spec.md` |
| Registers & templates checklist | `operations/registers-and-templates.md` |
| E2E simulation script | `operations/e2e-simulation.md` |
| Installation playbook | `onboarding/installation-playbook.md` |
| Company scorecard | `metrics/company-scorecard.md` |

---

## Full repository map

| Repo | Role |
|------|------|
| scaleos-founder-os | Master OS |
| scaleos-marketing-system | Core |
| scaleos-sales-system | Core |
| scaleos-supply-chain-system | Core (Delivery) |
| scaleos-customer-success-system | Core |
| scaleos-finance-system | Support |
| scaleos-people-system | Support |
| scaleos-it-system | Support |
| scaleos-legal-system | Support |

---

## Status

- [x] Canonical architecture + all system repos
- [x] Company-wide commercial architecture (Basic/Growth/Premium)
- [x] Handoff contracts for full value chain + attribution loop
- [x] Control cadence, ownership, decision rights
- [x] Company scorecard
- [x] Installation playbook + rollout roadmap
- [x] CRM field spec, registers checklist, E2E simulation script
- [x] README status honesty pass on major system repos
- [ ] System-specific SOPs/templates depth (Finance, Delivery, CS, People, IT, Legal)
- [ ] Live E2E simulation executed with real CRM evidence
- [ ] Client pilot validation

---

**Owner:** African Scaling  
**Founder:** Glenn  
**Rule:** All other ScaleOS repositories must reference and follow this architecture.
