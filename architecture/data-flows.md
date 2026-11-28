# Data Flows Between Systems

Matches handoff contracts and the canonical commercial lifecycle.

## End-to-End Flow

```text
Marketing
   ↓ Sales Ready (with temperature)
Sales CRM
   ↓ Agreement Signed
Finance → Invoice Issued
   ↓ Payment Condition Met
Finance records Delivery Authorized
   (Founder approval record only on exception path)
   ↓
Operations / Delivery
   ↓ Delivered / Accepted
Customer Success
   ↓ Feedback / Retention / Upsell
Sales + Marketing (attribution loop)
```

---

## 1. Marketing → Sales

**Trigger:** Sales Ready  
**SLA:** Hot 5–15 min · Warm 1 business day · Cold nurture  
**SoR after handoff:** Sales CRM  

Payload: contact, WhatsApp, source, campaign, temperature, notes, timestamp.

---

## 2. Sales → Finance

**Trigger:** Agreement Signed (not cash received)

Finance owns:
- Invoice Issued
- **Payment Condition Met** (deposit / full prepay / zero-deposit contract / other + evidence)
- Delivery Authorized recording (Standard, or after Founder exception approval)
- Fully Paid

---

## 3. Finance → Delivery (Ops)

**Trigger:** **Delivery Authorized** only  
Not Agreement Signed alone.

Payload: authorization type, condition summary, scope, acceptance criteria, delivery owner, contacts.

Ops may reject incomplete handoffs.

---

## 4. Delivery → Customer Success

**Trigger:** Delivered / Accepted  
**SoR:** Customer Success

---

## 5. Finance → All · 6. Sales → Marketing attribution · 7. IT supports all

Unchanged in intent: cash feedback, revenue attribution, access/security.

## Data ownership

| Data | Owner |
|------|--------|
| Leads & opportunities | Sales |
| Payment condition & authorization | Finance |
| Delivery status | Delivery |
| Customer health | CS |
| Campaign + revenue outcomes | Marketing (+ Sales) |
