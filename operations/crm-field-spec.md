# CRM Field Specification (Operational)

Minimum fields for Marketing → Sales → Finance → Delivery → CS.

**Stage names must match** `architecture/sales-lifecycle.md` exactly.

## Canonical stage picklist

```text
New Lead
Qualified
Discovery
Proposal
Negotiation
Agreement Signed
Invoice Issued
Deposit Paid
Delivery Authorized
Delivery In Progress
Delivered / Accepted
Fully Paid
Closed Lost
```

## Opportunity / deal fields

| Field | Type | Required from | Owner |
|-------|------|---------------|-------|
| Name | text | New Lead | Sales |
| WhatsApp | phone | New Lead | Sales |
| Company | text | Qualified | Sales |
| Source | picklist | New Lead | Marketing/Sales |
| Campaign | text | New Lead | Marketing |
| Temperature | Hot/Warm/Cold | Sales Ready | Marketing |
| Stage | picklist (canonical only) | always | Sales/Finance/Delivery |
| Next action | text | open stages | Sales/Delivery |
| Next action date | date | open stages | Sales/Delivery |
| Amount | currency | Proposal | Sales |
| Payment terms | text | Agreement Signed | Sales |
| Deposit amount | currency | Agreement Signed | Sales/Finance |
| Invoice status | text/date | Invoice Issued+ | Finance |
| Payment status | Unpaid / Deposit paid / Fully paid | Agreement Signed+ | Finance |
| Delivery authorized | yes/no + date | when authorized | Finance |
| Authorization type | Standard / Founder exception | when authorized | Finance |
| Exception approver / reason | text | if Founder exception | Finance |
| Delivery owner | user | Delivery Authorized | Delivery |
| Scope summary | long text | Delivery Authorized | Sales |
| Acceptance criteria | long text | Delivery Authorized | Sales |
| Loss reason | picklist | Closed Lost | Sales |
| CS owner | user | Delivered / Accepted | CS |

## Validation rules

1. Cannot enter **Delivery In Progress** unless Delivery Authorized = yes.
2. **Closed Lost** requires loss reason.
3. Open stages require next action + date.
4. Authorization type **Founder exception** requires exception approver + reason + outstanding amount note.
5. Only Finance (or system acting for Finance) sets Deposit Paid, Delivery Authorized, Fully Paid.
