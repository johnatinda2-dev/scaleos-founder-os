# ScaleOS System Map

This is the high-level view of how the five systems form one operating system.

## The Big Picture

```
                    ┌───────────────────────────────┐
                    │     SCALEOS FOUNDER OS          │
                    │   (Orchestration + Cadence)     │
                    └───────────────────────────────┘
                                      │
          ┌───────────────────────────────────────┐
          │                                                     │
    ┌───────────┐     ┌───────────┐     ┌───────────┐
    │  MARKETING  │─────│    SALES   │─────│  FINANCE  │
    │             │     │            │     │           │
    └───────────┘     └───────────┘     └───────────┘
          │                     │                     │
          │                     │                     │
          │               ┌───────────┐               │
          │               │ SUPPLY CHAIN│               │
          │               │ / OPS       │               │
          │               └───────────┘               │
          │                     │                     │
          └───────────────────────────────────────┘
                                      │
                              ┌───────────┐
                              │     IT     │
                              │ (Platform) │
                              └───────────┘
```

## System Responsibilities (One-liner)

| System | Core Job |
|--------|----------|
| **Marketing** | Create demand and feed Sales with qualified opportunities |
| **Sales** | Convert opportunities into closed revenue with predictable process |
| **Finance** | Turn revenue into cash, visibility, and control |
| **Supply Chain / Ops** | Deliver what was sold, on time and to standard |
| **IT** | Keep the tools, data, access, and security working for everyone |

## Design Rules

1. **Every system has a clear owner** (even if that owner is the founder at the beginning).
2. **Data has one primary home**. Other systems may read it, but only one system is allowed to write the source of truth.
3. **Handoffs are explicit**. Nothing moves between systems without a defined trigger, payload, and owner.
4. **WhatsApp is a first-class channel**, especially for Sales and customer communication.
5. **The founder should progressively remove himself** from the critical path of each system.

## Evolution Path

- **Phase 1**: Sales system is the priority (revenue engine).
- **Phase 2**: Connect Marketing → Sales and Sales → Finance.
- **Phase 3**: Formalise Ops delivery and IT governance.
- **Phase 4**: Full cadence + metrics + continuous improvement loop.
