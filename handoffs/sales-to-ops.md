# Handoff: Sales → Delivery / Ops

**Purpose**  
Ensure what was sold is clearly understood and can be delivered only after commercial authorization — without the founder having to re-explain the deal.

## Trigger

Deal reaches **Delivery Authorized** in the commercial workflow.

This means one of:

1. **Standard path:** Agreement Signed → Invoice Issued → **Deposit Paid** (contractual conditions met) → Finance marks **Delivery Authorized**, or  
2. **Exception path:** Founder approves delivery **without** the standard deposit → Finance **records** the exception (reason, terms, amount outstanding) → Finance informs Ops → status **Delivery Authorized**

**Do not** start delivery on Agreement Signed alone.

### Role clarity

| Action | Who |
|--------|-----|
| Confirm standard deposit / payment condition met | Finance |
| Mark Delivery Authorized (standard path) | Finance |
| Approve exception (no / partial deposit) | **Founder only** |
| Record exception and notify Ops | Finance |
| Accept or reject handoff completeness | Delivery / Ops |

## Required Payload (Mandatory)

| Field | Required | Notes |
|-------|----------|-------|
| Customer name & key contacts | Yes | |
| WhatsApp number(s) | Yes | Primary communication channel |
| Payment authorization status | Yes | Must show Delivery Authorized |
| Authorization type | Yes | Standard (deposit met) or Founder exception |
| Package / Offer sold | Yes | Exact name |
| Scope of work / Deliverables | Yes | What is included and excluded |
| Acceptance criteria | Yes | How we know delivery is complete |
| Agreed start date or window | Yes | |
| Customer expectations / notes | Preferred | From discovery |
| Proposal / Contract link | Yes | |
| Delivery owner | Yes | Named person or role |

## Process

1. Finance marks **Delivery Authorized** when standard rules are met, **or** after recording a Founder exception.
2. Sales ensures all mandatory delivery fields are complete.
3. Ops is notified.
4. Ops reviews the handoff within 24–48 hours.
5. **Ops may reject** an incomplete or unclear handoff and return it to Sales with specific gaps.
6. Once accepted, Ops creates the delivery / project / onboarding record.
7. Customer is contacted for kickoff / onboarding.
8. Sales stays informed of major milestones but does not own delivery.

## Definition of Done

- Delivery Authorized status is confirmed (standard or documented exception)
- Ops has accepted the job (or formally rejected with reasons)
- Delivery record exists
- Customer has been contacted for onboarding / kickoff

## Critical Rules

1. **No Delivery Authorized = no delivery work starts.**
2. **Sales sells. Ops delivers.**
3. Incomplete handoffs must be rejected, not “worked around”.
4. If scope was over-promised, resolve between Sales and Ops (Founder if needed) before work begins.
