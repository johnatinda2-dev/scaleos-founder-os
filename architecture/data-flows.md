# Data Flows Between Systems

This document defines the major data movements across ScaleOS.  
Goal: every important piece of information has a clear origin, destination, and owner.

## 1. Marketing → Sales

**What moves**
- Lead / opportunity record
- Source & campaign attribution
- Contact details (name, phone, WhatsApp, email, company)
- Qualification notes or score
- Context (what content or offer brought them in)

**Trigger**
- Lead reaches "Sales Ready" status in Marketing system

**Primary system of record after handoff**
- Sales CRM becomes the source of truth for the opportunity

**Key fields that must travel**
- Full name
- WhatsApp number (critical)
- Company / role
- Source + campaign
- Initial interest / offer
- Any discovery notes already captured

---

## 2. Sales → Finance

**What moves**
- Closed-won deal details
- Final agreed price & payment terms
- Customer billing information
- Contract / proposal reference
- Expected start / delivery date

**Trigger**
- Deal marked "Closed Won" in Sales CRM

**Primary system of record after handoff**
- Finance system owns invoicing, receivables, and revenue recognition

**Key fields that must travel**
- Customer legal / trading name
- Amount + currency
- Payment terms (e.g. 50% upfront, M-Pesa, bank transfer)
- Invoice contact & WhatsApp/email
- Deal owner (for commission tracking if applicable)

---

## 3. Sales → Supply Chain / Ops

**What moves**
- Customer details needed for delivery
- Scope of work / package sold
- Agreed start date or delivery window
- Special requirements or notes from discovery
- Success criteria / acceptance criteria

**Trigger**
- Deal marked "Closed Won" (same trigger as Finance, or immediately after)

**Primary system of record after handoff**
- Ops / Supply Chain owns delivery tracking and customer success handoff

---

## 4. Finance → All Systems (Feedback Loop)

**What moves**
- Cash collected status
- Outstanding receivables aging
- Budget vs actual for key cost centres
- Unit economics insights (CAC, LTV, contribution margin)
- Runway and cash position summary

**Trigger**
- Weekly or monthly finance review

**Purpose**
- Inform Sales capacity and discounting decisions
- Inform Marketing spend decisions
- Inform hiring / tool decisions (IT + Ops)

---

## 5. IT as the Supporting Platform

IT does not own business data, but it owns:
- Access control (who can see/edit what)
- Tool reliability and integrations
- Backup and security of the systems that hold the data
- Documentation of the technical stack

**Critical principle**  
Business data lives in Sales, Marketing, Finance, or Ops systems.  
IT protects and connects those systems.

---

## Data Ownership Summary

| Data Type                    | Primary Owner System | Can be read by          |
|-----------------------------|----------------------|-------------------------|
| Leads & Opportunities       | Sales                | Marketing, Finance, Ops |
| Customer master (billing)   | Finance              | Sales, Ops              |
| Delivery / Project status   | Supply Chain / Ops   | Sales, Finance          |
| Campaign & content performance | Marketing         | Sales, Founder          |
| Cash, invoices, runway      | Finance              | Founder, Sales lead     |
| Tool access & security      | IT                   | All (read-only policies)|
