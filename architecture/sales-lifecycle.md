# Sales & Customer Lifecycle (Single Source of Truth)

**Canonical stage names — use these exact strings in CRM, SOPs, and handoffs.**

## Opportunity lifecycle

```text
New Lead
  → Qualified
  → Discovery
  → Proposal
  → Negotiation
  → Agreement Signed
  → Invoice Issued
  → Payment Condition Met
  → Delivery Authorized
  → Delivery In Progress
  → Delivered / Accepted
  → Fully Paid
```

**Closed Lost** — available any time before **Delivery Authorized**, with mandatory loss reason.

### Stage definitions

| Stage | Meaning |
|-------|--------|
| **New Lead** | Interest captured; not yet qualified |
| **Qualified** | ICP fit enough for discovery |
| **Discovery** | Needs and decision process understood |
| **Proposal** | Written proposal sent |
| **Negotiation** | Terms being resolved |
| **Agreement Signed** | Binding commercial acceptance; not payment; not delivery clearance |
| **Invoice Issued** | Invoice created and sent |
| **Payment Condition Met** | Contractual payment condition satisfied — via deposit cleared, full prepay, **or** verified contractual zero-deposit terms. Always record *how* the condition was met. |
| **Delivery Authorized** | Ops may start; **Finance records** after standard path or after **Founder-approved** exception |
| **Delivery In Progress** | Fulfilment underway |
| **Delivered / Accepted** | Completion + acceptance (or documented dispute) |
| **Fully Paid** | Full contractual amount settled |

### Payment Condition Met — required sub-fields

| Field | Values / notes |
|-------|----------------|
| Condition type | Deposit paid / Full prepay / Zero-deposit contract / Other (specify) |
| Evidence ref | Bank/M-Pesa ref, or contract clause ID for zero-deposit |
| Amount received (if any) | Currency + number; may be 0 only if type = Zero-deposit contract |

### Ownership

| Stages | Primary owner |
|--------|---------------|
| New Lead → Negotiation | Sales |
| Agreement Signed | Sales (notify Finance) |
| Invoice Issued → Payment Condition Met → Delivery Authorized | **Finance** |
| Delivery In Progress → Delivered / Accepted | Delivery |
| Fully Paid | Finance |

## Recurring customer lifecycle

```text
Active → Renewal Due → Renewed | Churned
```

## Rules

1. One lifecycle — no parallel pipelines.
2. Delivery starts only at **Delivery Authorized**.
3. Founder **approves** exceptions; Finance **records** Delivery Authorized and notifies Ops. In a one-person company the same human may do both — still log **two decision records** (approval vs verification/recording).
4. Never use “Deposit Paid” as a stage label when no deposit was due; use **Payment Condition Met** + condition type.
