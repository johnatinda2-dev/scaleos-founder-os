# Handoff: Delivery → Customer Success

**Purpose**  
Transfer a completed delivery into retention, health monitoring, and renewal ownership without losing context.

## Trigger

Delivery is marked **Delivered / Accepted** (customer acceptance or defined completion criteria met).

## Required Payload

| Field | Required | Notes |
|-------|----------|-------|
| Customer name & contacts | Yes | WhatsApp primary |
| Offer / package delivered | Yes | |
| Delivery start & end dates | Yes | |
| Acceptance status | Yes | Accepted / partial / disputed |
| Open issues or risks | Yes | None if clean |
| Success criteria outcome | Preferred | Met / partial |
| Feedback captured at completion | Preferred | |
| Commercial status | Yes | Fully Paid / balance outstanding |
| Named CS owner | Yes | Can be founder initially |
| Renewal / term end date | Preferred | If subscription or term-based |

## Process

1. Delivery completes acceptance checklist.
2. CS record is created or updated with the payload.
3. CS confirms ownership within 2 business days.
4. First post-delivery check-in is scheduled.
5. Sales is notified only if expansion opportunity is obvious; Marketing may receive anonymized feedback themes later.

## Definition of Done

- CS owns the customer relationship post-delivery
- Open issues have owners
- Next CS touchpoint is scheduled

## Rules

- Do not hand off disputed deliveries as “Accepted” without notes.
- Outstanding balances remain visible to Finance; CS does not own collections but must not promise work that Finance has not authorized.
