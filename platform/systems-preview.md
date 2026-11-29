# ScaleOS — Systems preview (finished map)

Single integrated product. Documentation repos + software app (`johnatinda2-dev/scaleos`).

## Module map

| System | Docs repo | App route | Software status |
|--------|-----------|-----------|-----------------|
| Founder OS | scaleos-founder-os | `/app/founder` | Scorecard API + UI |
| Marketing | scaleos-marketing-system | `/app/marketing` | Leads API + UI |
| Sales | scaleos-sales-system | `/app/pipeline` | CRM MVP + domain |
| Finance | scaleos-finance-system | `/app/finance` | Invoice, PCM, auth API + UI |
| Delivery | scaleos-supply-chain-system | `/app/delivery` | Jobs API + UI |
| Customer Success | scaleos-customer-success-system | `/app/cs` | Accounts API + UI |
| People | scaleos-people-system | `/app/people` | Roles/candidates API + UI |
| IT | scaleos-it-system | `/app/it` | Incidents/grants API + UI |
| Legal | scaleos-legal-system | `/app/legal` | Contracts API + UI |

## Canonical commercial path

Marketing → Sales → Finance (Payment Condition Met → Delivery Authorized) → Delivery → CS  
Support: People · IT · Legal  
Control: Founder scorecard + cadence

## Install guides (docs)

Sales, Marketing, Finance, Delivery, CS each have onboarding installation guides.  
People / IT / Legal use operating manuals + SOPs; pilot as support modules.

## Run software

```bash
npm run db:migrate
npm run test:domain
npm run dev
```
