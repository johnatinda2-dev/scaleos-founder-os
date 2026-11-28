# Handoff: Sales → Finance

**Purpose**  
Agreement → invoice → payment condition → delivery clearance, with an audit trail.

## Canonical stages (Finance band)

```text
Agreement Signed → Invoice Issued → Payment Condition Met → Delivery Authorized → … → Fully Paid
```

| Stage | Who updates |
|-------|-------------|
| Agreement Signed | Sales |
| Invoice Issued | Finance |
| Payment Condition Met | Finance (record condition type + evidence) |
| Delivery Authorized | Finance records |
| Fully Paid | Finance |

## Delivery Authorized — two decisions when exception

| Decision | Who | What is logged |
|----------|-----|----------------|
| **1. Exception approval** | Founder only | Approver, timestamp, reason, outstanding amount, agreed catch-up terms |
| **2. Verification & recording** | Finance | Verifier, timestamp, evidence checked, authorization type set, Ops notified |

On the **standard** path only decision 2 applies (Finance verifies contractual condition and records Delivery Authorized type: Standard).

**One-person company:** same human may perform both roles — still create **two log entries** (approval vs verification/recording). Do not collapse into a single vague “authorized” note.

## Trigger

**Agreement Signed** with complete commercial payload.

## Required payload

Customer legal name, billing contact + WhatsApp/email, amount + currency, payment terms, deposit amount (may be 0 if contract says so), proposal/contract ref, deal owner.

## Process

1. Sales → Agreement Signed; notify Finance.
2. Finance → Invoice Issued (≤ 1 business day target).
3. Finance tracks evidence → **Payment Condition Met** (deposit / full prepay / zero-deposit contract / other).
4. Standard: Finance → Delivery Authorized (Standard) → notify Ops.
5. Exception: Founder approval log → Finance verification log → Delivery Authorized (Founder exception) → notify Ops.
6. Collect through Fully Paid.

## Rules

- Agreement Signed ≠ cash ≠ delivery clearance
- Sales does not mark paid or authorize delivery
- Payment Condition Met is never implied without condition type + evidence
