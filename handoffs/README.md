# Handoffs

Interface contracts between systems. These define what information, format, timing, and authorization is required when work moves across the OS.

## Core value-chain contracts

- [marketing-to-sales.md](./marketing-to-sales.md) — Sales Ready + temperature SLA
- [sales-to-finance.md](./sales-to-finance.md) — Agreement Signed → Invoice Issued → **Payment Condition Met** → Delivery Authorized
- [sales-to-ops.md](./sales-to-ops.md) — Delivery Authorized → fulfilment (Finance standard / Founder exception)
- [delivery-to-customer-success.md](./delivery-to-customer-success.md) — Delivered → retention ownership
- [sales-to-marketing-feedback.md](./sales-to-marketing-feedback.md) — Outcomes and revenue attribution

## Support loops

- [finance-to-all.md](./finance-to-all.md) — Cash, runway, unit economics feedback
- [it-support-model.md](./it-support-model.md) — How IT supports the other systems

## Rule

If two documents disagree on a trigger or stage name, the canonical lifecycle in `architecture/sales-lifecycle.md` and the commercial gates in `sales-to-finance.md` / `sales-to-ops.md` win.

**Canonical stage names** (do not substitute):
1. Agreement Signed
2. Invoice Issued
3. Payment Condition Met
4. Delivery Authorized
