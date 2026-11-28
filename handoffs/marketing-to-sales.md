# Handoff: Marketing → Sales

**Purpose**  
Ensure every lead that Sales receives is properly qualified, contextualised, and ready for outreach — especially on WhatsApp.

## Trigger

A lead is marked **Sales Ready** in the Marketing system.

## Required Payload (Minimum)

| Field                    | Required | Notes |
|--------------------------|----------|-------|
| Full name                | Yes      | |
| WhatsApp number          | Yes      | Primary contact method |
| Company / Business name  | Yes      | |
| Role / Title             | Preferred| |
| Source                   | Yes      | e.g. LinkedIn, WhatsApp status, referral, content |
| Campaign / Content piece | Preferred| What brought them in |
| Stated interest / Offer  | Yes      | Which offer or problem they responded to |
| Qualification notes      | Yes      | Any discovery already done |
| Lead score / temperature | Preferred| Hot / Warm / Cold |

## Process

1. Marketing marks the lead as Sales Ready and completes the required fields.
2. System (or manual process) creates / updates the opportunity in the Sales CRM.
3. Sales owner is notified (preferably via WhatsApp or CRM notification).
4. Sales has **24–48 hours** to make first contact and update the stage.
5. If Sales rejects the lead (not qualified), they must give a clear reason and return it to Marketing with notes.

## Definition of Done for this Handoff

- Lead exists in Sales CRM with all required fields.
- Sales owner has been notified.
- First contact attempt is logged within the agreed SLA.

## Failure Modes to Avoid

- Sending leads with only an email and no WhatsApp number.
- Sending leads with zero context ("they filled a form").
- Marketing continuing to message a lead after it has been handed to Sales.
