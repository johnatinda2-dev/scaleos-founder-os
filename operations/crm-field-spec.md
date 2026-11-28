# CRM Field Specification (Operational)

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
Payment Condition Met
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
| Invoice ref / date | text/date | Invoice Issued+ | Finance |
| Payment condition type | Deposit paid / Full prepay / Zero-deposit contract / Other | Payment Condition Met | Finance |
| Payment evidence ref | text | Payment Condition Met | Finance |
| Amount received | currency | Payment Condition Met | Finance |
| Delivery authorized | yes/no + date | when authorized | Finance |
| Authorization type | Standard / Founder exception | when authorized | Finance |
| Founder approval record | approver, timestamp, reason | if exception | Finance (stores Founder decision) |
| Finance verification record | verifier, timestamp, evidence link | Delivery Authorized | Finance |
| Delivery owner | user | Delivery Authorized | Delivery |
| Scope summary | long text | Delivery Authorized | Sales |
| Acceptance criteria | long text | Delivery Authorized | Sales |
| Loss reason | picklist | Closed Lost | Sales |
| CS owner | user | Delivered / Accepted | CS |

## Validation rules

1. Cannot enter **Delivery In Progress** unless Delivery Authorized = yes.
2. **Closed Lost** requires loss reason.
3. Open stages require next action + date.
4. **Payment Condition Met** requires condition type + evidence ref (clause ID acceptable for zero-deposit).
5. Authorization type **Founder exception** requires Founder approval record **and** Finance verification record (two entries even if same person).
6. Standard path requires Finance verification record; Founder approval record not required.
7. Only Finance role sets Payment Condition Met, Delivery Authorized, Fully Paid.
