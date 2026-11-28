# ScaleOS Installation Playbook

This is the standard way to install ScaleOS into a real company.  
It turns documentation into a repeatable product delivery mechanism.

**High-level flow**

```text
Diagnostic → Process Mapping → Configuration → Installation → Team Training → Go-Live → 30-Day Review
```

**Diagnostic is mandatory at every tier.**  
Basic clients may complete a **self-guided diagnostic** using a checklist. Growth and Premium use a live/facilitated diagnostic.

---

## Baseline Measurement (before or during Diagnostic)

Record current state so improvement can be proven:

- Leads per month
- First response time
- Conversion rates (lead → qualified → proposal → win)
- Deals lost (count + common reasons if known)
- Follow-up consistency (subjective or measured)
- Revenue (last 30/90 days)
- Cash collection pattern / receivables if known

Store the baseline with the diagnostic summary.

---

## Phase Gate Table

| Phase | Entry criteria | Exit criteria | Client sign-off |
|-------|----------------|---------------|-----------------|
| **1. Diagnostic** | Commercial agreement to install | Problem, scope, baseline, success measures documented | Yes |
| **2. Process Mapping** | Diagnostic signed off | Target workflows approved | Yes |
| **3. Configuration** | Maps approved | Tools and templates configured and tested | Yes |
| **4. Installation** | Configuration accepted | Critical processes operational | Yes |
| **5. Team Training** | Processes live in environment | Users pass practical execution check | Yes |
| **6. Go-Live** | Training complete | Acceptance checklist completed | Yes |
| **7. 30-Day Review** | Live for ~30 days | Performance measured; improvement plan approved | Yes |

No phase is “done” without the exit criteria and sign-off.

---

## 1. Diagnostic

**Purpose**: Understand current reality before changing anything.

**Activities**
- Interview founder / key operators (or self-guided questionnaire on Basic)
- Review current sales, marketing, delivery, and cash processes
- Capture baseline metrics
- Identify what works and what is broken
- Confirm which systems install first (usually Sales, then Marketing + Finance handoffs)
- Agree success criteria

**Outputs**
- Diagnostic summary + baseline
- Priority order of systems
- Agreed scope and timeline
- Client sign-off

---

## 2. Process Mapping

**Purpose**: Make current and target processes visible.

**Activities**
- Map current lead → cash → delivery flow
- Gap analysis against ScaleOS standards
- Define target lifecycle stages (including Agreement Signed → Invoice Issued → **Payment Condition Met** → Delivery Authorized)
- Agree qualified lead definition (Marketing + Sales)
- Tool decisions (keep / replace / add)

**Outputs**
- Current-state and target-state maps
- Tool plan
- Client sign-off on target workflows

---

## 3. Configuration

**Purpose**: Prepare systems and assets before training people.

**Activities**
- Configure CRM / lifecycle stages and required fields
- Load sequences, templates, playbooks
- Set up scorecard / tracking
- Configure handoff notifications where possible
- Prepare access and training materials

**Outputs**
- Configured, tested environment
- Client sign-off that configuration matches agreed maps

---

## 4. Installation

**Purpose**: Put processes into live operation.

**Activities**
- Install chosen system(s) phase by phase
- Migrate or clean existing data as needed
- Activate Marketing → Sales and Sales → Finance / Delivery handoffs
- Schedule weekly control cadence

**Outputs**
- Live processes and handoffs
- Cadence on the calendar
- Client sign-off that critical paths work

---

## 5. Team Training

**Purpose**: Ensure operators can run the system.

**Activities**
- Pipeline hygiene and next-action discipline
- Role-relevant sequences, discovery, handoffs
- Practice one weekly review
- Confirm named owners in the ownership matrix

**Exit check**  
Users demonstrate the core workflows (practical test), not just attend a call.

**Outputs**
- Training complete + practical pass
- Ownership matrix updated
- Client sign-off

---

## 6. Go-Live

**Purpose**: Officially switch from setup to operating.

**Acceptance checklist (minimum)**
- [ ] Lead → contact path works with correct SLA by temperature
- [ ] Agreement Signed → Invoice Issued → **Payment Condition Met** → Delivery Authorized path works
- [ ] Scorecard is updating
- [ ] Weekly review is scheduled and owned
- [ ] Known workarounds documented

**Outputs**
- Go-live declaration
- Support expectations for next 30 days
- Client sign-off

---

## 7. 30-Day Review

**Purpose**: Prove impact and tighten the system.

**Activities**
- Compare scorecard to baseline
- Inspect compliance (next actions, follow-ups, loss reasons)
- List remaining founder bottlenecks
- Agree improvements and next system(s)
- Confirm ongoing support level if any

**Outputs**
- Review notes + improvement plan
- Client sign-off

---

## Implementation Notes by Tier

| Client Tier | Diagnostic | Depth |
|-------------|------------|-------|
| **Basic** | **Mandatory self-guided** diagnostic checklist | Mostly self-serve docs; async support |
| **Growth** | Facilitated diagnostic | Guided Diagnostic → Go-Live |
| **Premium** | Facilitated diagnostic | Full playbook through 30-Day Review + optimisation |

---

## Rules

1. **Do not skip Diagnostic** (self-guided still counts as Diagnostic).
2. Install fewer systems well rather than many poorly.
3. Sales is usually first to go live.
4. Handoffs are part of installation.
5. Weekly cadence not running = installation incomplete.
6. Every major phase requires client sign-off before advancing.

**Canonical terminology note**  
Always use **Payment Condition Met** (not “Deposit”). This means the contractual payment requirement has been satisfied — whether by actual payment received, or by a verified zero-deposit / special-term agreement that has been properly recorded.
