# Handoff: Sales → Finance

**Purpose**  
Turn a commercial agreement into invoicing, collection, and delivery clearance — without treating a signature as cash or as permission to deliver.

## Canonical stages (Finance band)

```text
Agreement Signed → Invoice Issued → Deposit Paid → Delivery Authorized → … → Fully Paid
```

| Stage | Meaning | Who updates |
|-------|---------|-------------|
| **Agreement Signed** | Commercial terms accepted | Sales |
| **Invoice Issued** | Invoice created and sent | Finance |
| **Deposit Paid** | Deposit/full prepay cleared (or zero-deposit condition verified) | Finance |
| **Delivery Authorized** | Ops cleared to start | **Finance records** (see below) |
| **Fully Paid** | Full amount settled | Finance |

## Delivery Authorized — accountability split

| Path | Who decides | Who records in CRM/register |
|------|-------------|------------------------------|
| **Standard** — contractual payment conditions met | Finance verifies evidence | **Finance** marks Delivery Authorized (type: Standard) |
| **Exception** — start without standard deposit | **Founder only approves** | **Finance records** exception (approver, reason, outstanding amount, terms) then marks Delivery Authorized (type: Founder exception) and notifies Ops |

Finance never “invents” an exception. Founder never silently skips the record — Finance keeps the audit trail.

## Trigger

Deal reaches **Agreement Signed** with complete commercial payload.

## Required payload

| Field | Required |
|-------|----------|
| Customer legal / trading name | Yes |
| Billing contact + WhatsApp/email | Yes |
| Final amount + currency | Yes |
| Payment terms + deposit amount | Yes |
| Proposal/contract reference | Yes |
| Deal owner | Yes |
| Payment method preference | Preferred |
| Expected start date | Preferred |
| Special commercial notes | Preferred |

## Process

1. Sales → **Agreement Signed** + complete fields; notify Finance.
2. Finance → create/send invoice → **Invoice Issued** (≤ 1 business day target).
3. Finance tracks payment evidence.
4. On cleared deposit (or verified zero-deposit terms) → **Deposit Paid** → Finance marks **Delivery Authorized** (Standard).
5. If Founder approves exception → Finance **records** exception details → **Delivery Authorized** (Founder exception) → notify Ops.
6. Collect balance through **Fully Paid**.

## Definition of done (for delivery clearance)

- Agreement on file
- Invoice issued
- Deposit Paid **or** documented Founder exception
- Delivery Authorized visible to Ops with authorization type

## Rules

- Agreement Signed ≠ cash ≠ delivery clearance
- Sales does not mark invoices paid or authorize delivery
- Payment status visible to Sales and Delivery at all times
