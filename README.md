# ScaleOS — Business Operating System

**The complete operating system for African B2B founders.**  
Founder OS is a complete, independently deployable company operating system. It can be purchased and operated alone, and it can optionally integrate the eight other independently deployable ScaleOS products to provide a unified company-wide view, intelligence and coordination.

> Don't build companies. Build systems — then get all of those systems organized and working together.

---

## Canonical Architecture

ScaleOS consists of nine independently deployable and independently sellable products. Founder OS is both a complete standalone product and the optional integration, intelligence and orchestration centre for customers who connect other ScaleOS products.

```text
                    FOUNDER / COMPANY LEADERSHIP
                               |
                    FOUNDER OS (STANDALONE)
                 Native company operating capabilities
                               |
               Optional integration / intelligence layer
                               |
       +-----------+-----------+-----------+-----------+
       |           |           |           |           |
     Sales      Marketing   Finance    Supply Chain  People
       |           |           |           |           |
       +-----------+-----------+-----------+-----------+
                               |
                    IT · Legal · Customer Success

All nine products can operate independently.
Founder OS does not require the other eight products.
The other eight products do not require Founder OS.
Connected operation is opt-in and contract-based.
```

### The nine products

| Product | Primary Job | Repository |
|--------|-------------|------------|
| **Founder OS** | Standalone company operating system; optional suite-wide intelligence and coordination | [scaleos-founder-os](https://github.com/johnatinda2-dev/scaleos-founder-os) |
| **Marketing** | Generate qualified demand | [scaleos-marketing-system](https://github.com/johnatinda2-dev/scaleos-marketing-system) |
| **Sales** | Turn opportunities into revenue | [scaleos-sales-system](https://github.com/johnatinda2-dev/scaleos-sales-system) |
| **Delivery & Operations** | Fulfil what was sold | [scaleos-supply-chain-system](https://github.com/johnatinda2-dev/scaleos-supply-chain-system) |
| **Customer Success** | Retain, expand, and gather feedback | [scaleos-customer-success-system](https://github.com/johnatinda2-dev/scaleos-customer-success-system) |
| **Finance** | Cash, invoicing, receivables, reporting | [scaleos-finance-system](https://github.com/johnatinda2-dev/scaleos-finance-system) |
| **People (HR)** | Hiring, onboarding, performance | [scaleos-people-system](https://github.com/johnatinda2-dev/scaleos-people-system) |
| **IT** | Tools, access, security, reliability | [scaleos-it-system](https://github.com/johnatinda2-dev/scaleos-it-system) |
| **Legal** | Contracts, compliance | [scaleos-legal-system](https://github.com/johnatinda2-dev/scaleos-legal-system) |

---

## Founder OS: two operating modes

### 1. Standalone mode

A customer can buy, deploy and use Founder OS without buying or connecting any other ScaleOS product. Founder OS must provide its own native capabilities for company workspace and structure, objectives and priorities, initiatives and tasks, decisions and approvals, risks and issues, operating reviews and cadence, company scorecards, reporting, permissions, audit history and configuration.

Data needed for these native workflows is owned and managed by Founder OS. Customers may enter information manually or import it through supported means. Standalone operation must not depend on the availability, credentials, database, API or subscription of another ScaleOS product.

### 2. Integrated mode

A customer may connect any subset of the other eight products. Founder OS can then provide consolidated company-wide visibility, cross-product metrics and intelligence, coordinated priorities, controlled workflows, management reporting and operational risk visibility.

Integration is optional, explicitly configured, permissioned, observable and independently disableable. Founder OS may maintain its own authorized reporting projections, snapshots and integration metadata, but this does not transfer ownership of source records or make it the source-of-truth database for another product.

## Architecture authority and independence

- Each of the nine products is independently deployable, independently operable and independently sellable.
- Each product owns its application runtime, database, migrations, deployment, secrets, release cadence, billing entitlement, users/memberships and operational monitoring.
- Founder OS is a complete product in its own right; it is not merely a governance policy layer or a dashboard for the other products.
- Founder OS may act as the suite-wide integration, intelligence and orchestration centre when a customer chooses integrated mode.
- No product may directly read or write another product's database. Cross-product data exchange is opt-in, explicit, documented and contract-based (such as APIs or signed webhooks), with least privilege, tenant mapping, provenance, versioning, idempotency, observability and failure isolation.
- Each product must continue core operation if Founder OS or another connected product is unavailable. Integration failure must not disable standalone product workflows.
- Founder OS must distinguish native records it owns from imported source references, event data and reporting projections. It must not silently become authoritative for records owned by another product.
- A customer can buy Founder OS alone, any other product alone, or a selected combination. No suite-wide bundle or integration is mandatory.
- Repository governance does not automatically grant Founder OS access to product systems, customer data or external infrastructure.

## Integration operating flow

1. A customer independently deploys and configures the products they purchased.
2. The customer explicitly enables a connection and authorizes the relevant data scopes.
3. The source product remains authoritative for its own records.
4. Versioned APIs/events/webhooks transfer only the approved data.
5. Founder OS validates tenant mapping, source identity, permission, schema version and event integrity.
6. Founder OS presents authorized company-wide snapshots and insights, with source and freshness visible.
7. Any coordinated action is checked against the target product's permissions and approval rules before execution.
8. Outcomes and status events return through the contract; failures are logged, retried safely and isolated.

## Canonical Lifecycle (Single Source of Truth)

All systems must use these exact stages:

1. **Agreement Signed**
2. **Invoice Issued**
3. **Payment Condition Met** *(payment received or verified zero-deposit / special-term agreement)*
4. **Delivery Authorized**

No delivery work may begin before **Delivery Authorized** is recorded by Finance (or a documented Founder exception).

---

## Critical Handoffs

1. Marketing → Sales (temperature SLA)
2. Sales → Finance (**Agreement Signed** → **Invoice Issued** → **Payment Condition Met** → **Delivery Authorized**)
3. Finance → Delivery (only after Delivery Authorized)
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
| scaleos-founder-os | Standalone company operating system and optional suite-wide integration/intelligence/orchestration centre |
| scaleos-marketing-system | Independent marketing system |
| scaleos-sales-system | Independent sales system |
| scaleos-supply-chain-system | Independent delivery and operations system |
| scaleos-customer-success-system | Independent customer success system |
| scaleos-finance-system | Independent finance system |
| scaleos-people-system | Independent people system |
| scaleos-it-system | Independent IT system |
| scaleos-legal-system | Independent legal system |

---

## Status

- [x] Nine-product independent-product architecture documented
- [x] Founder OS standalone and integrated modes defined
- [x] Product data ownership and optional integration boundaries defined
- [x] Company-wide commercial architecture (Basic/Growth/Premium)
- [x] Handoff contracts for full value chain + attribution loop
- [x] Control cadence, ownership, decision rights
- [x] Company scorecard
- [x] Installation playbook + rollout roadmap
- [x] CRM field spec, registers checklist, E2E simulation script
- [ ] Live E2E simulation executed with real CRM evidence
- [ ] Client pilot validation

---

**Owner:** African Scaling  
**Founder:** Glenn  
**Rule:** Every ScaleOS product must deliver standalone value. Connected operation adds unified intelligence and coordination without sacrificing product, runtime or data independence.
