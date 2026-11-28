# Sales & Customer Lifecycle (Single Source of Truth)

All Sales, Finance, and Delivery documents must use this lifecycle.

## Opportunity Lifecycle (one-time or first sale)

```text
NEW LEAD
  ↓
QUALIFIED
  ↓
DISCOVERY
  ↓
PROPOSAL
  ↓
NEGOTIATION
  ↓
AGREEMENT SIGNED
  ↓
INVOICE ISSUED
  ↓
DEPOSIT PAID
  ↓
DELIVERY AUTHORIZED
  ↓
DELIVERY IN PROGRESS
  ↓
DELIVERED
  ↓
FULLY PAID / CLOSED
```

**Closed Lost** is available at any point before the deal becomes active delivery, with a **mandatory loss reason**.

### Stage ownership (summary)

| Stage band | Primary owner |
|------------|---------------|
| New Lead → Negotiation | Sales |
| Agreement Signed → Deposit Paid → Delivery Authorized | Sales + Finance |
| Delivery In Progress → Delivered | Delivery / Ops |
| Fully Paid / Closed | Finance + Sales |

## Recurring / Subscription Customer Lifecycle

After the first sale is active:

```text
ACTIVE
  ↓
RENEWAL DUE
  ↓
RENEWED  or  CHURNED
```

- **Active**: Customer is live and within term
- **Renewal Due**: Approach end of term; success + sales motion
- **Renewed**: New term agreed and commercial process repeated as needed
- **Churned**: Not renewed; capture reason

## Rules

1. Do not invent parallel pipelines that conflict with this lifecycle.
2. “Won” in casual language means the commercial path has reached a clear paid/authorized state — prefer the explicit stage names in systems.
3. Delivery work starts only at **Delivery Authorized**.
4. Marketing attribution must be able to connect back to outcomes through these stages.
