# Pricing Architecture (ScaleOS) — Company Standard

**This is the single source of truth for commercial structure.**  
Every system repository must use **Basic · Growth · Premium** and reference this document.

Do not use “Premium Pro” or other tier names.

---

## 1. Tier definitions (company-wide)

| Tier | Meaning |
|------|--------|
| **Basic** | Ready-made system, templates/SOPs, limited users, async support. Self-implement. |
| **Growth** | Guided installation, customisation, monthly review, prioritised support. |
| **Premium** | Full implementation, advanced automation, ongoing optimisation, high-touch support. |

**Basic floor for every single system: $97 / month.**

**Annual billing = 10 × monthly** (~16.7% off vs 12 months, or “2 months free”).  
Do not market this as 20% off unless the formula changes.

---

## 2. Standalone module list prices (USD / month)

| System | Basic | Growth | Premium |
|--------|-------|--------|--------|
| **Sales** | $97 | $247 | $497 |
| **Marketing** | $97 | $197 | $397 |
| **Finance** | $97 | $197 | $397 |
| **Delivery / Operations** | $97 | $247 | $497 |
| **Customer Success** | $97 | $197 | $397 |
| **People (HR)** | $97 | $197 | $397 |
| **IT** | $97 | $247 | $497 |
| **Legal** | $97 | $197 | $397 |

Higher Growth/Premium on Sales, Delivery, and IT reflects implementation complexity.

### Annual examples

- Sales Basic annual = $970  
- Sales Growth annual = $2,470  
- Marketing Growth annual = $1,970  

### Implementation fees (one-time, separate)

| Tier | Typical fee band (USD) |
|------|------------------------|
| Basic | $0 – $297 (optional light onboarding) |
| Growth | $497 – $997 |
| Premium | $1,497 – $3,997+ |

Growth and Premium should normally include an implementation fee. Basic may be pure subscription.

---

## 3. Multi-system packaging

### Sales + Marketing

Until a fixed package is published:
- Start from sum of standalone list prices
- Apply a documented bundle discount (e.g. 10–15%) only with Founder approval
- Prefer one combined implementation fee over two full fees

### Full Business OS

**Not finalised.** When published, document package prices, included systems, user limits, support, and implementation bands here first — then cascade to sales materials.

---

## 4. Rules every repo must follow

1. Tier names are only **Basic / Growth / Premium**.
2. Basic starts at **$97** for every system.
3. System-specific prices live in that system’s `onboarding/subscription-tiers.md` but must not contradict this table.
4. Implementation fees are separate from subscription.
5. Full OS pricing is not invented on sales calls without Founder approval.
6. Canonical link from every system README: this file in Founder OS.

---

## 5. Delivery authorization (commercial control)

Related operating rule (also in decision-rights):

- **Finance** authorizes delivery when **standard contractual payment conditions** are met (e.g. deposit paid).
- **Founder only** authorizes delivery **without** the standard deposit (exception).
- Finance **records** the exception and informs Operations.

See `governance/decision-rights.md` and `handoffs/sales-to-ops.md`.
