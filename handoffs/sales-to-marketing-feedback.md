# Handoff: Sales → Marketing (Attribution Feedback)

**Purpose**  
Close the loop so Marketing optimizes for revenue, not only lead volume.

## Trigger

Any of:
- Lead rejected by Sales (not qualified)
- Opportunity Closed Lost
- Opportunity reaches Agreement Signed / Fully Paid
- Weekly batch attribution export

## Required Payload (per lead/opportunity)

| Field | Required |
|-------|----------|
| Lead / opportunity ID | Yes |
| Source + campaign | Yes |
| Temperature at handoff | Yes |
| Outcome | Yes — Rejected / Lost / Won |
| Loss or reject reason | Yes if Rejected or Lost |
| Revenue (if Won) | Yes if Won |
| Time to first contact | Preferred |
| Handoff timestamp | Yes |

## Process

1. Sales updates outcome fields in CRM.
2. Weekly (minimum): Marketing reviews outcomes by source/campaign.
3. Low-quality sources are cut or fixed; high-revenue sources are scaled.

## Definition of Done

Marketing can answer: which campaigns produced qualified conversations, wins, and revenue last period.
