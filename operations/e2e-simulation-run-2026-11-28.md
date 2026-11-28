# E2E Simulation Run — 28 November 2026

**Type:** Tabletop / documentation-trace (not live CRM)  
**Customer:** Amina Otieno — Nairobi B2B Logistics Co.  
**Offer:** ScaleOS Sales System — Growth + implementation  
**Facilitator:** ScaleOS build session  
**SOPs tested against:** Finance (invoice/AR, cash), Delivery (after authorization, kickoff, acceptance template), CS (post-delivery, renewal path), Founder OS handoffs, Sales lifecycle

---

## Act 1 — Marketing → Sales

| Step | Expected | SOP / contract | Result |
|------|----------|----------------|--------|
| 1.1 Interest captured | Source + campaign | Marketing lead-gen + handoff | **PASS** — fields defined |
| 1.2 Sales Ready + Hot | Payload complete | `handoffs/marketing-to-sales.md` | **PASS** |
| 1.3 Notify Sales | Logged notification | Same | **PASS** (process defined; live tool not tested) |
| 1.4 Contact 5–15 min | SLA | Same | **PASS** (SLA clear) |
| 1.5 Next action set | Hygiene rule | Sales lifecycle / scorecard | **PASS** |

**Act 1:** PASS (documentation). Live timer evidence still required in real CRM.

---

## Act 2 — Sales cycle

| Step | Result |
|------|--------|
| Discovery questionnaire exists | **PASS** (Sales templates) |
| Proposal structure exists | **PASS** |
| Agreement Signed fields | **PASS** — finance handoff payload |

**Act 2:** PASS

---

## Act 3 — Finance gate

| Step | SOP | Result |
|------|-----|--------|
| Invoice from Agreement Signed | `finance/.../invoicing-and-receivables.md` + `templates/invoice-template.md` | **PASS** |
| Invoice Issued timing ≤ 1 day | SOP KPI | **PASS** (standard set) |
| **Payment Condition Met** → Delivery Authorized | SOP + decision-rights | **PASS** |
| Founder exception path documented | sales-to-ops + decision-rights | **PASS** |
| No delivery before authorization | Delivery SOP hard rule | **PASS** |

**Act 3:** PASS

---

## Act 4 — Delivery

| Step | SOP / template | Result |
|------|----------------|--------|
| Review handoff 24–48h | delivery-after-authorization | **PASS** |
| Reject incomplete handoff | Same | **PASS** |
| Kickoff checklist | delivery-kickoff-checklist | **PASS** |
| Acceptance form | `templates/acceptance-form.md` | **PASS** |
| Mark Delivered / Accepted | SOP | **PASS** |

**Act 4:** PASS

---

## Act 5 — Customer Success

| Step | SOP | Result |
|------|-----|--------|
| CS owns within 2 days | post-delivery-onboarding | **PASS** |
| First check-in scheduled | Same | **PASS** |
| Renewal/churn path exists | renewal-and-churn | **PASS** |

**Act 5:** PASS

---

## Act 6 — Closed loop

| Step | Result |
|------|--------|
| Fully Paid path | Finance AR SOP **PASS** |
| Sales → Marketing attribution | handoff **PASS** |
| Scorecard fields exist | company-scorecard **PASS** |
| Month-end can report the deal | month-end-close SOP **PASS** |

**Act 6:** PASS

---

## Gaps found (documentation vs live proof)

| Gap | Severity | Action |
|-----|----------|--------|
| No live CRM configured with canonical stage picklist in this run | High for production | Configure CRM per `operations/crm-field-spec.md` |
| No real WhatsApp timestamps for Hot SLA | Medium | Pilot with one real lead |
| Payables not on customer path (N/A this deal) | Low | SOP exists for ops spend |
| People scorecard not on customer path | N/A | Template ready for hiring |
| Automated notifications not proven | Medium | Manual notification acceptable for pilot |

---

## Overall verdict

| Area | Verdict |
|------|--------|
| Marketing → Sales SLA | **PASS** (defined) |
| Sales hygiene | **PASS** |
| Finance gate before delivery | **PASS** |
| Ops rejection + acceptance | **PASS** |
| CS ownership | **PASS** |
| Attribution loop | **PASS** |
| **Documentation E2E** | **PASS** |
| **Live system E2E** | **NOT YET** — requires CRM pilot |

**Conclusion:** The written OS can carry Amina from inquiry to CS without contradictory gates. Production readiness still depends on installing CRM fields, registers, and running one real deal with evidence artifacts (invoice PDF, acceptance message, CS note).

**Canonical terminology used in this simulation:** Payment Condition Met (not Deposit).

**Next pilot checklist**
1. Create CRM stages + required fields from field spec  
2. Create AR + delivery + CS registers  
3. Run one real or shadow deal through Acts 1–6 with screenshots/logs  
4. File gaps in decision log  
