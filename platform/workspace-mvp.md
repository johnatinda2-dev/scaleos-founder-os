# Central Workspace MVP

First shippable shell before deep automation.

## Screens

1. **Home / Founder OS** — scorecard widgets (pipeline value, open deals without next action, cash snapshot placeholder, delivery authorized waiting, overdue AR count).
2. **Leads** — list + create; temperature; mark Sales Ready.
3. **Pipeline** — opportunities by canonical stage; filters; next action column.
4. **Opportunity detail** — fields per CRM spec; activity log; stage change with validation errors shown.
5. **Finance queue** — Agreement Signed awaiting invoice; invoices; Payment Condition Met form; authorize delivery actions.
6. **Delivery board** — Authorized / In progress / Delivered.
7. **Customers (CS)** — post-delivery accounts; next check-in.
8. **Admin** — users, roles (Founder, Sales, Finance, Delivery, CS, Marketing).

## Roles (V1)

| Role | Can |
|------|-----|
| Founder | All + exception approval |
| Sales | Leads, opportunities through Agreement Signed |
| Finance | Invoice, payment condition, authorize delivery, AR |
| Delivery | Board, acceptance; cannot self-authorize |
| CS | Customer accounts post delivery |
| Marketing | Leads, campaigns, Sales Ready |

## Success criteria for workspace MVP

- [ ] Create lead → opportunity through Agreement Signed
- [ ] Finance issues invoice and sets Payment Condition Met with evidence
- [ ] Delivery Authorized blocked without Finance verification
- [ ] Exception path stores two decision records
- [ ] Delivery job only creatable when authorized
- [ ] CS account creatable from Delivered / Accepted
