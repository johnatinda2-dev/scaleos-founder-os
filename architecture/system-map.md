# ScaleOS System Map

This map must match the canonical architecture defined in the main README.

## Canonical View

```text
SCALEOS — BUSINESS OPERATING SYSTEM

CORE SYSTEMS (value chain)
Marketing → Sales → Delivery → Customer Success

SUPPORT SYSTEMS
Finance · Operations · People · IT · Legal

INTELLIGENCE
Data · KPIs · Dashboards · Forecasts

CONTROL
Daily · Weekly · Monthly · Quarterly reviews
```

## Visual Map

```text
                    ┌─────────────────────────────────────┐
                    │     SCALEOS FOUNDER OS                │
                    │  Orchestration · Cadence · Governance │
                    └─────────────────────────────────────┘
                                      │
     ┌────────────────────────────────┼────────────────────────────────┐
     │                                │                                │
┌────────────┐   ┌────────────┐   ┌────────────┐   ┌──────────────────┐
│ MARKETING  │──►│   SALES    │──►│  DELIVERY  │──►│ CUSTOMER SUCCESS │
└────────────┘   └────────────┘   └────────────┘   └──────────────────┘
                        │                │
                        ▼                ▼
                   ┌────────────┐
                   │  FINANCE   │
                   └────────────┘
                        │
     ┌──────────────────┼──────────────────┐
     │                  │                  │
┌────────────┐   ┌────────────┐   ┌────────────┐
│   PEOPLE   │   │     IT     │   │   LEGAL    │
└────────────┘   └────────────┘   └────────────┘

         INTELLIGENCE (KPIs, Dashboards, Forecasts)
         CONTROL (Daily · Weekly · Monthly · Quarterly)
```

## System Responsibilities

### Core Systems

| System | Core Job |
|--------|----------|
| **Marketing** | Create demand and feed Sales with qualified opportunities |
| **Sales** | Convert opportunities into agreements and revenue |
| **Delivery** | Fulfil what was sold, on time and to standard |
| **Customer Success** | Retain, expand, and capture feedback |

### Support Systems

| System | Core Job |
|--------|----------|
| **Finance** | Cash, invoicing, receivables, reporting, forecasting |
| **Operations** | Internal operating processes beyond pure client delivery |
| **People** | Hiring, onboarding, performance, culture |
| **IT** | Tools, access, security, reliability |
| **Legal** | Contracts, compliance, risk |

## Design Rules

1. **Every system has one clear owner.**
2. **Data has one primary home.** Other systems may read it; only one writes the source of truth.
3. **Handoffs are explicit.** Defined trigger, payload, SLA, and owner.
4. **WhatsApp is a first-class channel** for Sales and customer communication.
5. **The founder progressively removes himself** from the critical path of each system.

## Repository Mapping (Current)

| Logical System | Current Repository |
|----------------|--------------------|
| Marketing | scaleos-marketing-system |
| Sales | scaleos-sales-system |
| Delivery / Operations | scaleos-supply-chain-system *(to evolve)* |
| Finance | scaleos-finance-system |
| IT | scaleos-it-system |
| Customer Success, People, Legal | Planned |

## Evolution Path

1. Sales system fully installable
2. Marketing tightly connected to Sales (qualified lead SLA)
3. Sales → Finance and Sales → Delivery handoffs operational
4. Finance visibility (cash, receivables, runway)
5. Full control cadence + company scorecard
6. Remaining support systems and Customer Success
