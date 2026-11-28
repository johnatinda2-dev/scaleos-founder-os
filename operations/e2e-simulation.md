# End-to-End Simulation — One Fictional Customer

**Purpose:** Prove the nine-repo OS can carry one customer from inquiry to retention without missing data or unauthorized delivery.

**Fictional customer:** Amina Otieno, Founder of **Nairobi B2B Logistics Co.**  
**Offer:** ScaleOS Sales System — Growth tier + implementation.

Run this as a tabletop exercise with real CRM/register fields. Check each box only when evidence exists.

---

## Act 1 — Marketing → Sales

| Step | Action | Pass criteria |
|------|--------|---------------|
| 1.1 | Amina comments on LinkedIn / fills interest form | Source + campaign captured |
| 1.2 | Marketing marks **Sales Ready**, temperature **Hot** | Payload complete (name, WhatsApp, company, interest, notes) |
| 1.3 | Sales notified | Notification logged |
| 1.4 | First contact within **5–15 min** (working hours) | Timestamp vs SLA |
| 1.5 | Stage → Qualified / Discovery | Next action + date set |

**Fail if:** No WhatsApp, no temperature, or first contact > SLA with no reason.

---

## Act 2 — Sales cycle

| Step | Action | Pass criteria |
|------|--------|---------------|
| 2.1 | Discovery completed | Questionnaire fields filled |
| 2.2 | Proposal sent | Amount, terms, scope clear |
| 2.3 | Negotiation notes logged | Next action updated |
| 2.4 | **Agreement Signed** | Commercial fields complete; stage set |

**Fail if:** Agreement Signed without amount, terms, or billing contact.

---

## Act 3 — Finance gate

| Step | Action | Pass criteria |
|------|--------|---------------|
| 3.1 | Finance creates invoice | Invoice Issued stage/status |
| 3.2 | Invoice sent to Amina (WhatsApp/email) | Evidence of send |
| 3.3 | Deposit received | Deposit Paid recorded |
| 3.4 | Finance marks **Delivery Authorized** (standard path) | Authorization type = Standard |

**Exception path test (optional):** Founder approves without full deposit → Finance records exception → Ops informed.  
**Fail if:** Ops starts work before Delivery Authorized.

---

## Act 4 — Delivery

| Step | Action | Pass criteria |
|------|--------|---------------|
| 4.1 | Ops receives handoff | Mandatory fields present |
| 4.2 | Ops accepts (or rejects incomplete) | Accept/reject logged |
| 4.3 | Kickoff with Amina | Delivery In Progress |
| 4.4 | Work completed; acceptance captured | Delivered / Accepted |

**Fail if:** Delivery starts from Agreement Signed only, or incomplete scope accepted silently.

---

## Act 5 — Customer Success

| Step | Action | Pass criteria |
|------|--------|---------------|
| 5.1 | Delivery → CS handoff payload complete | CS owner assigned |
| 5.2 | First CS check-in scheduled | Date on register |
| 5.3 | Health / feedback noted | CS list updated |

---

## Act 6 — Closed loop

| Step | Action | Pass criteria |
|------|--------|---------------|
| 6.1 | Finance: Fully Paid (if applicable) | AR updated |
| 6.2 | Sales → Marketing feedback | Won + revenue + source attributed |
| 6.3 | Scorecard updated | Pipeline, cash, delivery metrics reflect the deal |

---

## Simulation result

| Area | Pass / Fail | Notes |
|------|-------------|-------|
| Marketing → Sales SLA | | |
| Sales hygiene (next actions) | | |
| Finance gate before delivery | | |
| Ops rejection right usable | | |
| CS ownership after delivery | | |
| Attribution back to Marketing | | |

**Overall:** Pass only if no critical fails.

**Date run:** ________  **Facilitator:** ________  **Gaps filed as:** decision log / system issues
