# ScaleOS — Business Operating System

**The complete operating system for African B2B founders.** This is the master orchestration layer. Every system repository follows the architecture and standards defined here.

> Don't build companies. Build systems — then get all of those systems organized and working together.

## Canonical architecture

```
CORE: Marketing → Sales → Delivery → Customer Success
SUPPORT: Finance · Operations · People · IT · Legal
INTELLIGENCE: Data · KPIs · Dashboards · Forecasts
CONTROL: Daily · Weekly · Monthly · Quarterly reviews
```

## System repositories

| System | Repository | Primary job |
|---|---|---|
| Marketing | [scaleos-marketing-system](https://github.com/johnatinda2-dev/scaleos-marketing-system) | Generate qualified demand |
| Sales | [scaleos-sales-system](https://github.com/johnatinda2-dev/scaleos-sales-system) | Convert opportunities into revenue |
| Delivery & Operations | [scaleos-supply-chain-system](https://github.com/johnatinda2-dev/scaleos-supply-chain-system) | Fulfil orders and manage capacity/suppliers |
| Customer Success | [scaleos-customer-success-system](https://github.com/johnatinda2-dev/scaleos-customer-success-system) | Adoption, outcomes, retention and feedback |
| Finance | [scaleos-finance-system](https://github.com/johnatinda2-dev/scaleos-finance-system) | Cash, invoicing, controls and reporting |
| People | [scaleos-people-system](https://github.com/johnatinda2-dev/scaleos-people-system) | Workforce, hiring and performance |
| IT | [scaleos-it-system](https://github.com/johnatinda2-dev/scaleos-it-system) | Technology, access, security and reliability |
| Legal | [scaleos-legal-system](https://github.com/johnatinda2-dev/scaleos-legal-system) | Contracts, legal obligations and compliance |

## Canonical commercial and delivery gates

Marketing hands qualified leads to Sales. Sales owns the opportunity through Agreement Signed (Won - Awaiting Finance). Finance issues invoices, verifies the contractual payment milestone and records Delivery Authorized (or a documented approved exception). Operations starts only after Delivery Authorized and a complete handoff. On acceptance, Operations transitions the customer to Customer Success. Finance keeps cash collection separate from revenue recognition.

Detailed interface contracts live in handoffs/. The Sales repository mirrors the complete lifecycle in processes/pipeline-stages.md.

## Repository standard

Each system should progressively contain architecture, workflows/SOPs, templates, metrics, integrations, handoffs, installation and troubleshooting. Every process defines purpose, scope, trigger, inputs, owner, steps, decision rules, outputs, KPIs, failure handling and handoffs.

## Operating principles
1. Systems over heroics.
2. One source of truth for each data element.
3. One accountable owner per process.
4. WhatsApp-native where it matters.
5. Africa-first: real payment, connectivity, infrastructure and market conditions.
6. Installable: documentation must be usable inside a real company.

## Status
- [x] Master architecture, repository map and system interfaces
- [x] Repository structure and process-document standard
- [x] Governance, ownership, decision rights and control cadence
- [x] Company scorecard and installation playbook
- [x] Foundational operating manuals published for Finance, Delivery, Customer Success, People, IT and Legal
- [x] Sales opportunity and commercial lifecycle mirrored in the Sales repository
- [ ] Detailed system-specific SOPs, templates, dashboards, integrations and client pilots validated
- [ ] Cross-system end-to-end acceptance tests completed

**Important:** The six operating manuals establish a usable baseline. They do not replace country-specific professional advice, client configuration, detailed implementation or operational testing.

**Owner:** African Scaling  
**Founder:** Glenn  
