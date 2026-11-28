# Handoff: Sales → Finance

**Purpose**  
Turn a commercial agreement into clean invoicing, cash collection, and accurate revenue tracking — without assuming cash has already been received.

## Commercial Stage Sequence

Sales and Finance must use these stages precisely:

```text
Agreement Signed → Invoice Issued → Deposit Paid → Delivery Authorized → Fully Paid → Closed/Won Active
```

| Stage | Meaning | Who owns the update |
|-------|---------|---------------------|
| **Agreement Signed** | Customer has accepted the commercial terms (proposal/contract signed or clearly accepted) | Sales |
| **Invoice Issued** | Formal invoice has been created and sent | Finance |
| **Deposit Paid** | Agreed deposit (or full payment if 100% upfront) has cleared | Finance |
| **Delivery Authorized** | Delivery/Ops is cleared to start work | Finance (or Founder override) |
| **Fully Paid** | All outstanding amounts collected | Finance |
| **Won / Active** | Commercial relationship is live and paid per terms | Sales + Finance |

**Closed Lost** remains available at any point before full completion, with a mandatory loss reason.

## Trigger for Finance Involvement

Primary trigger: Deal reaches **Agreement Signed**.

Finance then drives Invoice Issued → payment tracking → Delivery Authorized.

## Required Payload (at Agreement Signed)

| Field | Required | Notes |
|-------|----------|-------|
| Customer legal / trading name | Yes | |
| Billing contact name | Yes | |
| Billing WhatsApp / Email | Yes | Prefer WhatsApp where possible |
| Final agreed amount | Yes | Currency + number |
| Payment terms | Yes | e.g. 100% upfront, 50/50, Net 15 |
| Deposit amount (if any) | Yes | |
| Payment method preference | Preferred | M-Pesa, bank transfer, card, etc. |
| Proposal / Contract reference | Yes | Link or file |
| Deal owner | Yes | |
| Expected start / delivery date | Preferred | |
| Special commercial notes | Preferred | Discounts, payment plans, etc. |

## Process

1. Sales moves deal to **Agreement Signed** and completes commercial fields.
2. Finance is notified (automation or manual).
3. Finance creates and sends the invoice (**Invoice Issued**) — target: same day or next business day.
4. Finance tracks payment.
5. When the agreed deposit (or full amount) clears → **Deposit Paid**.
6. Finance (or Founder) marks **Delivery Authorized** so Ops can start.
7. Remaining balance is collected until **Fully Paid**.

## Definition of Done (for the handoff into active delivery)

- Agreement is recorded
- Invoice has been issued and received by the customer
- Required deposit is paid (or explicit Founder override exists)
- Delivery is authorized and visible to Ops

## Important Rules

- Do not treat “Agreement Signed” as “cash in the bank”.
- High-ticket delivery should not start until **Deposit Paid** (or explicit override).
- Sales must not invent non-standard payment terms without Finance approval.
- Payment status must be visible to Sales and Delivery at all times.
