# ScaleOS — Business Operating System

**The complete operating system for African B2B founders.**  
This is the master orchestration layer. Every other ScaleOS repository must follow the architecture and standards defined here.

> Don't build companies. Build systems — then get all of those systems organized and working together.

---

## Canonical Architecture

```text
SCALEOS — BUSINESS OPERATING SYSTEM

CORE SYSTEMS
Marketing → Sales → Delivery → Customer Success

SUPPORT SYSTEMS
Finance · Operations · People · IT · Legal

INTELLIGENCE
Data · KPIs · Dashboards · Forecasts

CONTROL
Daily · Weekly · Monthly · Quarterly reviews
```

### Core Systems (value chain)

| System | Primary Job | Repository |
|--------|-------------|------------|
| **Marketing** | Generate qualified demand | [scaleos-marketing-system](https://github.com/johnatinda2-dev/scaleos-marketing-system) |
| **Sales** | Turn opportunities into revenue | [scaleos-sales-system](https://github.com/johnatinda2-dev/scaleos-sales-system) |
| **Delivery** (Operations & Delivery) | Fulfil what was sold | [scaleos-supply-chain-system](https://github.com/johnatinda2-dev/scaleos-supply-chain-system) *(to be evolved into Ops & Delivery)* |
| **Customer Success** | Retain, expand, and gather feedback | *(planned)* |

### Support Systems

| System | Primary Job | Repository |
|--------|-------------|------------|
| **Finance** | Cash, invoicing, receivables, reporting | [scaleos-finance-system](https://github.com/johnatinda2-dev/scaleos-finance-system) |
| **Operations** | Internal ops beyond pure delivery | Part of Ops & Delivery evolution |
| **People (HR)** | Hiring, onboarding, performance | *(planned)* |
| **IT** | Tools, access, security, reliability | [scaleos-it-system](https://github.com/johnatinda2-dev/scaleos-it-system) |
| **Legal** | Contracts, compliance | *(planned)* |

### Intelligence & Control

- **Intelligence**: Shared KPIs, dashboards, forecasts (owned in this repo + Finance)
- **Control**: Daily hygiene, weekly reviews, monthly reviews, quarterly planning (defined in `cadence/`)

---

## How the Systems Connect

```text
Marketing ──► Sales ──► Delivery ──► Customer Success
                │            │
                ▼            ▼
             Finance ◄───────┘
                │
                ▼
         Intelligence & Control
                │
                ▼
               IT (supports all)
```

### Critical Handoffs

1. **Marketing → Sales**: Qualified leads with temperature-based SLA (Hot: 5–15 min)
2. **Sales → Finance**: Agreement Signed → Invoice → Deposit Paid → Delivery Authorized
3. **Sales → Delivery**: Delivery Authorized → onboarding and fulfilment
4. **Delivery → Customer Success**: Completed delivery → retention and feedback
5. **Finance → All**: Cash position, runway, and unit economics that constrain decisions
6. **IT → All**: Access, security, and tool reliability

Detailed contracts live in `handoffs/`.

---

## Standard Repository Structure

Every ScaleOS system repository should follow this structure:

```text
system-name/
├── README.md
├── architecture/
├── workflows/
├── sops/
├── templates/
├── dashboards/
├── metrics/
├── integrations/
├── handoffs/
├── installation/
├── troubleshooting/
└── changelog.md
```

Existing repos may map current folders into this standard over time. New work should follow it.

---

## Standard Process Document Template

Every process / SOP document should include:

- **Purpose** · **Scope** · **Trigger** · **Inputs** · **Step-by-step workflow** · **Decision rules** · **Responsible owner** · **Tools** · **Outputs** · **KPIs** · **Failure handling** · **Handoffs** · **Improvement process**

See `standards/process-document-template.md`.

---

## Pricing Standard (Single Systems)

| Tier | Role |
|------|------|
| **Basic** | Ready-made system, templates, async support — starts at **$97/mo** |
| **Growth** | Guided installation, customisation, monthly review |
| **Premium** | Full implementation, advanced automation, ongoing optimisation |

Implementation fees are charged separately on Growth and Premium. Full Business OS pricing is defined separately.

---

## Core Principles

1. **Systems over heroics** — Critical processes must run without the founder.
2. **Single source of truth** — Each piece of data lives in one primary system.
3. **Clear ownership** — Every process has a named owner.
4. **WhatsApp-native where it matters** — Especially Sales and customer communication.
5. **Africa-first** — Designed for real infrastructure, payments, and market conditions.
6. **Installable** — Documentation must be usable to install the system into a real company.

---

## This Repository Structure

```text
scaleos-founder-os/
├── README.md                 # Canonical architecture
├── architecture/             # System maps, data flows
├── standards/                # Process template + repo standards
├── cadence/                  # Daily / Weekly / Monthly / Quarterly
├── governance/               # Ownership matrix, decision log
├── handoffs/                 # Interface contracts
├── metrics/                  # Company scorecard
├── onboarding/               # Installation playbook
└── assets/
```

---

## Status

- [x] Master repository created
- [x] Canonical architecture defined
- [x] System map aligned with canonical architecture
- [x] Standard repo structure defined
- [x] Process document template published
- [x] Control cadence (Daily / Weekly / Monthly / Quarterly) documented
- [x] Ownership matrix complete
- [x] Decision log template
- [x] Company scorecard (measurable KPIs)
- [x] Marketing → Sales SLA by temperature
- [x] Sales → Finance commercial stage sequence
- [x] Installation playbook (Diagnostic → 30-Day Review)
- [ ] Remaining handoff contracts fully verified
- [ ] Multi-system rollout phases detailed

---

**Owner:** African Scaling  
**Founder:** Glenn  
**Rule:** All other ScaleOS repositories must reference and follow this architecture.
