# Sales & Customer Lifecycle (Single Source of Truth)

**Canonical stage names — use these exact strings in CRM, SOPs, and handoffs.**  
Do not invent synonyms as stage labels (e.g. do not use “Won - Awaiting Finance” as a CRM stage name).

## Opportunity lifecycle

```text
New Lead
  → Qualified
  → Discovery
  → Proposal
  → Negotiation
  → Agreement Signed
  → Invoice Issued
  → Deposit Paid
  → Delivery Authorized
  → Delivery In Progress
  → Delivered / Accepted
  → Fully Paid
```

**Closed Lost** — available any time before **Delivery Authorized**, with mandatory loss reason.

### Stage definitions (short)

| Stage | Meaning |
|-------|--------|
| **New Lead** | Interest captured; not yet qualified |
| **Qualified** | ICP fit enough for discovery |
| **Discovery** | Needs and decision process understood |
| **Proposal** | Written proposal sent |
| **Negotiation** | Terms being resolved |
| **Agreement Signed** | Binding commercial acceptance; **not** payment and **not** delivery clearance |
| **Invoice Issued** | Invoice created and sent |
| **Deposit Paid** | Contractual deposit (or full prepay) cleared — or contractual zero-deposit condition verified |
| **Delivery Authorized** | Ops may start; recorded by **Finance** after standard conditions or after **Founder-approved** exception |
| **Delivery In Progress** | Fulfilment underway |
| **Delivered / Accepted** | Completion + customer acceptance (or documented dispute) |
| **Fully Paid** | Full contractual amount settled |

### Ownership

| Stages | Primary owner of stage updates |
|--------|--------------------------------|
| New Lead → Negotiation | Sales |
| Agreement Signed | Sales (then Finance notified) |
| Invoice Issued → Deposit Paid → Delivery Authorized | **Finance** |
| Delivery In Progress → Delivered / Accepted | Delivery |
| Fully Paid | Finance |

## Recurring customer lifecycle

```text
Active → Renewal Due → Renewed | Churned
```

## Rules

1. One lifecycle — no parallel conflicting pipelines.
2. Delivery starts only at **Delivery Authorized**.
3. Founder **approves** deposit exceptions; Finance **records** Delivery Authorized and notifies Ops.
4. All repos and CRM field lists must match these names.
