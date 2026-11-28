# CRM Field Specification (Operational)

Minimum fields required for ScaleOS to run Marketing → Sales → Finance → Delivery → CS without missing handoff data.

## Opportunity / Deal object

| Field | Type | Required from stage | Owner system |
|-------|------|---------------------|--------------|
| Name | text | New Lead | Sales |
| WhatsApp | phone | New Lead | Sales |
| Company | text | Qualified | Sales |
| Source | picklist | New Lead | Marketing/Sales |
| Campaign | text | New Lead | Marketing |
| Temperature | Hot/Warm/Cold | Sales Ready | Marketing |
| Stage | picklist (canonical lifecycle) | always | Sales/Finance/Delivery |
| Next action | text | always when open | Sales/Delivery |
| Next action date | date | always when open | Sales/Delivery |
| Amount | currency | Proposal | Sales |
| Payment terms | text | Agreement Signed | Sales |
| Deposit amount | currency | Agreement Signed | Sales/Finance |
| Invoice status | Issued / Not issued | Agreement Signed+ | Finance |
| Payment status | Unpaid / Deposit paid / Fully paid | Agreement Signed+ | Finance |
| Delivery authorized | yes/no + date | after deposit rules | Finance |
| Authorization type | Standard / Founder exception | when authorized | Finance |
| Delivery owner | user | Delivery Authorized | Delivery |
| Scope summary | long text | Delivery Authorized | Sales |
| Acceptance criteria | long text | Delivery Authorized | Sales |
| Loss reason | picklist | Closed Lost | Sales |
| CS owner | user | Delivered | CS |

## Canonical stage picklist

`New Lead | Qualified | Discovery | Proposal | Negotiation | Agreement Signed | Invoice Issued | Deposit Paid | Delivery Authorized | Delivery In Progress | Delivered | Fully Paid | Closed Lost`

## Validation rules

1. Cannot set Delivery In Progress unless Delivery Authorized = yes.
2. Closed Lost requires loss reason.
3. Open stages require next action + date.
4. Hot leads should surface SLA timer / priority flag.
