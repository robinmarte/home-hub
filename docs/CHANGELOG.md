# HomeHub changelog

HomeHub is a home and life hub that sits beside the AI agents a household already uses. Agents feed it;
it shows what they did, each figure with its source and date; it never pays, orders or moves money.
Built by a small team of agents under one human owner: Robin Marte (owner, every product, money and
design call), HomeHub Lead (project manager), the Grokbot CFO (money only), Claude (builder),
Gemini (image studio) and a Forge worker (background jobs).

Versions follow what a person can do in the app. Each published version is tagged in git.

## v0.5.1, Dec 3, 2026 (published)

- **A first visit starts at zero:** the demo opens as a new household, empty and 0 percent lived in, with a button
  to see the example house and one to come back. "People in the house" now counts only once someone is named.
- **Growth lines:** each imported CFO snapshot leaves a dated copy of its balances, and every account with two or
  more draws a small line. Nothing is filled in between snapshots.
- **Demo art:** the demo's foyer is an invented home painted by Gemini from text alone.

## v0.5.0, Dec 3, 2026 (published)

- **Piggy Bank as the house ledger:** spending over the last 30 days from receipts and drop ins, split
  into groceries, care, home and finds bought; this month's budget from the CFO with its date; every
  account in one row of cards, each opening its own bank or broker's site; the biggest lines.
- **CFO contract:** an optional `accounts` list (label, institution, kind, balance, date) so a CFO can
  send every account; the app checks each one and shows Unknown when it fails.
- **Studio:** the first room was painted as an evening scene by the image studio.
- **Public demo:** a household free copy is published on its own as "HomeHub demo", opening in the
  example household.

## v0.4.2, Dec 3, 2026 (published)

- **First real receipt:** a long multi screenshot grocery order was read on a phone and filed end to end.
- **Shelves:** the reader now puts each grocery on the right shelf (Fridge, Freezer or Pantry);
  before, every line landed in the Fridge.
- **Scene art pipeline:** a new studio job type paints each room as a calm, game like evening scene
  from its photo. The first two are queued for the image studio.
- **Product pack:** `tools/make_pack.py` builds a copy with no household data that opens in the example
  household, for the product and portfolio repo.

## v0.4.1, Dec 3, 2026 (published)

- **Filling the house:** sending pictures opens a full screen card that shows each step (reading
  pictures 1 to 3 of 9, lines so far, putting things away), then what went where (Kitchen +12, What
  we own +4) and how much more lived in the house is. Typed notes stay quiet.
- **Lived in:** a measure on the foyer scene of how many things that make it home are on record, with
  a page listing each one. It counts records only.
- **Nothing fails silently:** every failure says what happened and offers Try again. The last attempt
  is kept (counts, step and error only, never the pictures) so a failure can be traced.
- Pictures are read three at a time, and files from a phone with no type label are accepted.

## v0.4.0, Dec 3, 2026 (published)

The first step toward a house you walk through.

- **Cozy dark by default:** a dark wood and warm lamp palette with a faint floorboard texture.
- **The foyer is a scene:** the house painting fills the screen, tinted by the time of day. The day's
  calendar hangs by the door (tap it for Today), a basket by the wall opens Drop it in, the agents sit
  on the floor, and every room is a noren curtain to walk through.
- **Walking:** each page fades in like stepping through a doorway, and every room ends with Walk to,
  curtains to the other rooms.

## v0.3.1, Dec 3, 2026 (published)

- **Several screenshots, one order:** the drop in box takes up to 24 screenshots of one long receipt or order
  history. They are read in groups of five, in order, and overlapping lines are counted once.
- A past order or order history files as a receipt; only an order not yet arrived starts the arriving tracker.

## v0.3.0, Dec 3, 2026 (published)

The house fills itself, and it works with whatever agents you use.

- **Drop it in:** one box on the foyer takes a receipt photo, an order page, a product screenshot or a
  typed line. Claude reads it in the page and files each line where it most likely goes.
- **To review:** every filed line lands in a daily list, the way a finance app shows transactions. Tap
  one to move it; the first placement is undone exactly.
- **Learns from corrections:** a moved line teaches the reader where that thing goes in this house.
  Learned places are listed with Forget.
- **Who does what:** a household picks an agent for each job (money, reading, shopping, chores, art).
  One agent can do it all, or each job can go to a different company's agent.
- **Agents in the house:** each agent is a small original pet on the foyer; tap it for what it is doing.
  An Agents page holds the roster, the feed and a note to teach any agent the update format.
- **Kitchen:** receipt photos stock the fridge with grocery lines only; restock suggestions; meals
  that check stock; a next run list.
- **Medicine cabinet:** medicines and care products on hand, filled by hand, from receipts and notes.
- **After you buy:** what we own per room, return and warranty dates on the board, an arriving tracker
  with dated, sourced steps, and Remove from everything.
- **Getting around:** search from the top bar or the slash key, and a way back to the foyer everywhere.
- **Two people:** a mine view per person, notes between members on any find, and who is using this tab.
- **Foyer board:** a fridge door calendar, Sunday first, with pinned notes; tap a day to see it.
- **Household tasks and maintenance**, both repeatable; a weekly review; a care view; gym progress.
- **New household first run:** an empty house, a five step setup and a short tour; a labeled sample
  household for demos.
- **Publish preflight** on the Parity page lists every collection the live store must allow.

## v0.2.0, Dec 3, 2026 (milestone, not published)

Batches b002 to b008: sample household mode, household tasks, the Today board, the new household
tour, the medicine cabinet, maintenance, care and weekly review, price freshness, the publish
preflight, the totals formula recorded as the working rule, and a UTF 8 fix that cleared false hits in
the dash scan.

## v0.1.0, Dec 2, 2026 (published)

Batch b001: parity with the earlier prototype (rooms, finds, verdicts, prices, gift card pools,
mockups), money read only through one CFO adapter with dated figures or Unknown, screenshot intake
for finds, and the Forge price check queue.
