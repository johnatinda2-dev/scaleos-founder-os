# Critical issues status (28 Nov 2026 audit)

| Issue | Status | Evidence |
|-------|--------|----------|
| 1. Stage named Deposit Paid when zero deposit possible | **Fixed** | Canonical stage is **Payment Condition Met** with condition types; data-flows, Sales README, E2E sim updated |
| 2. Founder/Finance overlap loses audit trail | **Fixed in rules + code** | Two decision records required on exception path; domain engine enforces separate Founder + Finance entries |
| 3. Docs without operational software | **Started** | Executable engine in `johnatinda2-dev/scaleos` → `src/lib/scaleos-domain/` + automated tests |
| 4. No live WhatsApp/email/CRM integrations | **Open** | Domain rules exist; channel sync and UI CRM still to build |

## Run domain tests

```bash
cd scaleos
npm run test:domain
```

## Next engineering

1. Wire `lifecycle.ts` into API/mutations  
2. Opportunity UI with canonical stages  
3. Manual activity log for WhatsApp/email (API later)  
4. Live pilot with timestamps  
