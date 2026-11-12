# Roadmap — from personal space to standalone app

## Phase 0 — the space (now)

A single-household prototype running as a Muse space: rooms, the pipeline,
live prices and totals, grouped mockups (rendered by the assistant and paired
in), plants, and a savings vault fed by assistant Plaid reads. Purpose: prove
the loop on a real home with real money before building anything.

## Phase 1 — productize the model

- Freeze the generic data model (rooms, items, stages, prices, totals,
  mockups, plants, savings) as the app schema.
- In-app mockup generation from room base photos (today: assistant-rendered).
- Direct bank connection for the savings vault (Plaid-style) replacing
  assistant-fed and manual balances.
- Screenshot intake from the phone share sheet — no in-app upload step.

## Phase 2 — standalone app

- Accounts and multi-household support (the space deliberately has none).
- Push rhythm for the daily hub: plant care due, price drops on serious
  items, savings milestones.
- Researched-pick engine: sourced recommendations with cited reasoning, the
  way the prototype's lab queue is hand-researched today.

## Phase 3 — the living rooms: fitness & health

**Status: green-lit Nov 12, 2026 — building now as a module in the space**
(Robin's call; Muse leading). Rooms that hold a recurring practice, not
purchases — the pattern plants prove, extended to the body.

- A **Gym room** with buildable workouts and a **weekly plan view**: clear
  boxes to tick per session; boxes reset on the plan's own schedule, so the
  plan itself holds the user accountable.
- **The journal writes itself:** every tick, reset, and session is logged
  with near-zero effort, kept forever as the training record.
- **Progress check-ins:** periodic prompts for progress photos, measurements,
  and short answers, stored against the journal.
- **Progress & Insights tab** (never a "diagnosis"): research-backed progress
  updates and predictions computed from adherence (boxes ticked vs. plan),
  training history, measurements, and photo timelines — observations cited to
  the literature and labeled as estimates. Photo-based body assessment stays
  observational; anything diagnostic is out of scope for safety and
  regulatory reasons.
- Why it matters strategically: purchases are episodic and plants are weekly,
  but workouts are near-daily — fitness is the strongest daily-open driver the
  hub has. Its moat is not out-tracking dedicated fitness apps; it is that the
  training life lives in the same house OS as everything else.

## Open questions

- Monetization: subscription vs. affiliate on shop links vs. both.
- How much finance is in-scope: read-only balances and affordability signals,
  never money movement.
- Plant identification/care depth: partner API vs. in-house model.
