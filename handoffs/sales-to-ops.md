# Handoff: Sales → Delivery / Ops

**Purpose**  
Start fulfilment only after **Delivery Authorized**, with complete scope.

## Trigger

**Delivery Authorized** on the deal.

Normally follows: Agreement Signed → Invoice Issued → **Payment Condition Met** → Delivery Authorized.

- **Standard:** Finance verified payment condition (deposit, full prepay, or zero-deposit contract).
- **Exception:** Founder approval record + Finance verification record exist; authorization type = Founder exception.

## Mandatory payload

Customer contacts (WhatsApp), authorization status + type, condition type summary, package/scope, acceptance criteria, start window, delivery owner, contract link.

## Process

1. Finance records Delivery Authorized and notifies Ops.
2. Ops reviews within 24–48 hours; **may reject** incomplete handoffs.
3. On accept: delivery board record → kickoff → execute → acceptance → CS handoff.

## Rules

No Delivery Authorized = no delivery work. Sales sells; Ops delivers.
