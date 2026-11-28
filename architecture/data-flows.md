# Data Flows Between Systems

This document is the single source of truth for major data movements across ScaleOS.  
It must match the handoff contracts and the commercial lifecycle.

## End-to-End Flow

```text
Marketing
   ↓ Sales Ready (with temperature)
Sales CRM
   ↓ Agreement Signed
Finance → Invoice Issued
   ↓ Deposit Paid / Cleared
Finance / Founder → Delivery Authorized
   ↓
Operations / Delivery
   ↓ Completion
Customer Success
   ↓ Feedback / Retention / Upsell
Sales + Marketing (attribution loop)
```

---

## 1. Marketing → Sales

**What moves**
- Lead / opportunity record
- Source & campaign attribution
- Contact details (name, WhatsApp, email, company)
- Qualification notes
- Lead temperature (Hot / Warm / Cold)
- Handoff timestamp

**Trigger**  
Lead reaches **Sales Ready** in Marketing.

**Primary system of record after handoff**  
Sales CRM.

**SLA**  
Hot: 5–15 min · Warm: 1 business day · Cold: scheduled nurture.

---

## 2. Sales → Finance

**What moves**
- Agreement details (amount, terms, billing contacts)
- Proposal / contract reference
- Deal owner
- Expected start date

**Trigger**  
Deal reaches **Agreement Signed** (not “cash received”).

**Then Finance owns**
- Invoice Issued
- Deposit Paid tracking
- Delivery Authorized signal (when deposit clears or Founder overrides)
- Fully Paid status

**Primary system of record after handoff**  
Finance for invoicing, receivables, and payment status.

---

## 3. Sales / Finance → Delivery (Ops)

**What moves**
- Customer and contact details
- Scope of work / deliverables
- Acceptance criteria
- Start date / window
- Payment authorization status (**Delivery Authorized**)
- Proposal / contract link
- Delivery owner

**Trigger**  
Deal reaches **Delivery Authorized** (deposit paid or explicit Founder override).

**Not** triggered by Agreement Signed alone, and **not** by an old “Closed Won” label without payment authorization.

**Primary system of record after handoff**  
Delivery / Operations for fulfilment tracking.

Ops may reject an incomplete handoff.

---

## 4. Delivery → Customer Success

**What moves**
- Completed delivery record
- Acceptance / sign-off
- Open issues or risks
- Customer feedback captured at completion

**Trigger**  
Delivery marked complete / accepted.

**Primary system of record**  
Customer Success for retention, expansion, and satisfaction.

---

## 5. Finance → All Systems (Feedback Loop)

**What moves**
- Cash collected vs outstanding
- Receivables aging
- Runway / cash buffer
- Unit economics (when available)

**Trigger**  
Weekly / monthly finance review.

**Purpose**  
Inform discounting, marketing spend, hiring, and capacity decisions.

---

## 6. Closed Loop: Sales → Marketing (Attribution)

**What moves back to Marketing**
- Contacted / not contacted
- Qualified or rejected (+ reason)
- Won / Lost (+ loss reason)
- Revenue attributed
- Conversion outcome

**Purpose**  
Marketing must see which sources and campaigns produce revenue, not only leads.

---

## 7. IT as Supporting Platform

IT owns access control, tool reliability, integrations, backup, and security.  
Business data lives in Marketing, Sales, Finance, Delivery, or Customer Success.

---

## Data Ownership Summary

| Data Type | Primary Owner | Readable by |
|-----------|---------------|-------------|
| Leads & Opportunities | Sales | Marketing, Finance, Delivery |
| Payment & invoice status | Finance | Sales, Delivery, Founder |
| Delivery / project status | Delivery | Sales, Finance, CS |
| Campaign performance + revenue attribution | Marketing (+ Sales outcomes) | Founder, Sales |
| Cash, runway, receivables | Finance | Founder, Sales lead |
| Customer health / retention | Customer Success | Sales, Marketing, Founder |
| Access & security | IT | Policy-based |
