# Handoff: Sales → Finance

**Purpose**  
Turn a closed deal into clean invoicing, cash collection, and accurate revenue tracking.

## Trigger

Deal is marked **Closed Won** in the Sales CRM.

## Required Payload

| Field                         | Required | Notes |
|-------------------------------|----------|-------|
| Customer legal / trading name | Yes      | |
| Billing contact name          | Yes      | |
| Billing WhatsApp / Email      | Yes      | Prefer WhatsApp where possible |
| Final agreed amount           | Yes      | Currency + number |
| Payment terms                 | Yes      | e.g. 100% upfront, 50/50, Net 15 |
| Payment method preference     | Preferred| M-Pesa, bank transfer, card, etc. |
| Proposal / Contract reference | Yes      | Link or file |
| Deal owner                    | Yes      | For commission or accountability |
| Expected start / delivery date| Preferred| |
| Any special commercial notes  | Preferred| Discounts, payment plans, etc. |

## Process

1. Sales marks deal Closed Won and completes the commercial fields.
2. Finance is notified (CRM automation or manual).
3. Finance creates the invoice within the agreed SLA (ideally same day or next business day).
4. Invoice is sent to the customer via the preferred channel (WhatsApp + email is ideal).
5. Finance tracks payment status and follows up according to the receivables process.
6. Once paid (or partially paid), Finance updates the status so Sales and Ops can see it.

## Definition of Done

- Invoice exists in the Finance system.
- Customer has received the invoice.
- Payment status is visible to Sales and Ops.

## Important Rules

- Sales should not promise non-standard payment terms without Finance approval.
- No delivery should start on high-ticket offers until the agreed deposit is received (unless explicitly overridden by Founder).
