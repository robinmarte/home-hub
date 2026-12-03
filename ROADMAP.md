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

## Phase 4 — the financial hub & the Lobby (direction set Nov 12, 2026)

Robin's direction: the app grows from a buying planner into a home OS whose
front door is a **Lobby** — one see-it-all landing page. The Lobby is an
overview, not a finance page: the house at a glance, rooms as doors, and one
slim money strip (the vault's funded %). The financial hub is **the Bank**,
a dedicated section one tap from the Lobby, where all money depth lives:
accounts/vault detail, every budget with spent/left/pace, per-room saving
totals against the vault, affordability order. Rooms keep their own scoped
money views (the kitchen counter shows the grocery slice of the same budget
record the Bank holds — one source of truth, two views). Lead call recorded
Nov 12, 2026, at Robin's request. Prototyped in the space first, as far as a
space can go, before any of it is built natively.

- **Room homepages carry their money.** A room type's landing view is its
  signature surface: for a kitchen, the **counter** — styled like the counter
  where the mail and bills sit — showing that month's grocery budget against
  the month's uploaded receipts: spent, pace for today's date (ahead / on
  pace / over), and what's left. Recomputed when a receipt lands and daily.
  Receipts are the spending source; an empty month says so honestly.
- **Budgets are values, not constants.** Every budget is a record (amount,
  source, last-updated). In the prototype the assistant feeds figures from
  the user's existing finance system whenever budget decisions change them;
  in the app, users create and edit their own budgets natively and the same
  records get tracked against real activity (receipts in the kitchen,
  purchases elsewhere).
- **The hub stays read-only.** Balances, budgets, affordability, and
  progress — never money movement. That line is what keeps a home app a
  planning tool instead of a bank.
- Kitchen grocery tracking (the Fridge: receipt intake, pantry stock,
  best-price-per-unit learned from the user's own receipts) is the first
  budget-vs-actual loop; other rooms follow the same pattern.

## Open questions

- Monetization: subscription vs. affiliate on shop links vs. both.
- Finance scope is settling (see Phase 4): read-only balances, budgets, and
  affordability signals, never money movement. Still open: which budget
  categories beyond groceries earn a room-level counter first.
- Plant identification/care depth: partner API vs. in-house model.


## Toward a phone app (Dec 2026)

1. **Hosted web app first.** The same page served from its own domain, installable to the home screen on
   iPhone and Android, with a real database and accounts for each household. iPhone first.
2. **Phone reminders.** Push notifications for the board: what is due today, a bill coming, a delivery
   arriving. This is what turns HomeHub into something opened every day.
3. **Direct agent connections.** An MCP server so any agent can file a receipt, add a task or report a
   balance, with every write landing in To review.
4. **Share sheet.** Send a receipt or screenshot to HomeHub straight from the camera roll or a store app.

## How it pays for itself

- **The cost that grows is reading:** every receipt read by a model costs money once HomeHub is hosted.
- **Free:** the house, the board, tasks and a monthly allowance of reads.
- **HomeHub Plus, a monthly plan:** unlimited reads, the full ledger with growth lines, art for every room,
  and more than one agent connected.
- **Bring your own agent:** households that connect their own agent for reading pay nothing for it.
- **Never:** selling household data, or ads inside the house.
