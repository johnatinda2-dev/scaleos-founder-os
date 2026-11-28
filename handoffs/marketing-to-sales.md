# Handoff: Marketing → Sales

**Purpose**  
Ensure every lead that Sales receives is properly qualified, contextualised, and contacted within a speed that matches its temperature — especially on WhatsApp.

## Trigger

A lead is marked **Sales Ready** in the Marketing system.

## Required Payload (Minimum)

| Field | Required | Notes |
|-------|----------|-------|
| Full name | Yes | |
| WhatsApp number | Yes | Primary contact method |
| Company / Business name | Yes | |
| Role / Title | Preferred | |
| Source | Yes | e.g. LinkedIn, WhatsApp status, referral, content |
| Campaign / Content piece | Preferred | What brought them in |
| Stated interest / Offer | Yes | Which offer or problem they responded to |
| Qualification notes | Yes | Any discovery already done |
| Lead temperature | Yes | Hot / Warm / Cold |

## Lead Temperature Definitions

| Temperature | Meaning | Examples |
|-------------|---------|----------|
| **Hot** | High intent, recent inbound action | Just applied, replied to offer, requested a call, filled high-intent form |
| **Warm** | Qualified and interested, not urgent | Content engagement + clear fit, referral that needs nurturing into a call |
| **Cold / Older** | Qualified but low urgency or aged | Older leads, long nurture sequence, re-engagement list |

## Contact SLA (Sales)

| Lead Type | First Contact SLA | Notes |
|-----------|-------------------|-------|
| **Hot inbound** | **5–15 minutes** during working hours | Highest priority. Same-day outside hours if possible. |
| **Normal qualified (Warm)** | Within **1 business day** | |
| **Older / Cold** | Scheduled nurture or batch follow-up | Do not treat with the same urgency as hot inbound |

Working hours should be defined per company (e.g. Mon–Fri 08:00–18:00 EAT).

## Process

1. Marketing marks the lead as Sales Ready, sets temperature, and completes required fields.
2. Opportunity is created/updated in the Sales CRM.
3. Sales owner is notified immediately (WhatsApp or CRM notification preferred for Hot leads).
4. Sales makes first contact within the SLA above and logs the attempt.
5. If Sales rejects the lead (not qualified), they must give a clear reason and return it to Marketing with notes.

## Definition of Done for this Handoff

- Lead exists in Sales CRM with all required fields and temperature.
- Sales owner has been notified.
- First contact attempt is logged within the correct SLA.

## Failure Modes to Avoid

- Treating every lead with the same slow SLA.
- Sending leads with only an email and no WhatsApp number.
- Sending leads with zero context.
- Marketing continuing to message a lead after it has been handed to Sales (unless part of an agreed nurture path).
