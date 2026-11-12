# Features — as built in the original space

The model is deliberately generic: **rooms, items, stages, live prices,
totals, mockups, plants, savings**. Nothing is hard-coded to one household,
one room, or one vendor, so the same shape serves any home.

## Rooms

- Every room is its own page: cover photo, its items by stage, its plants, its
  mockups, and its own saving-for total.
- Rooms list shows the whole home at a glance with the grand total.

## Zones — sections inside a room

- A room can be split into named **zones** (a desk station, a gaming corner,
  a reading nook). Items, plants, base photos, and mockups belong to a zone or
  to the room as a whole.
- Each zone carries its own list, its own sub-total, and its own mockup set;
  zone totals roll up into the room, room totals into the home.
- First real use: the **Home Lab / Gaming Room** — one physical room presented
  whole, with two zones: the **lab zone** (*The Forge* — the desk and working
  area where the PC is; the PC is the Forge; upgrade queue lives here) and the
  **gaming zone** (the lounge side: recliner, small TV, retro consoles,
  figurines, and the Zelda poster wall).

## The pipeline

1. **Thinking about buying** — the intake. Screenshots and photos dropped in
   from anywhere (the TikTok case: screenshot it, upload it to the room).
2. **Thinking about it** — the item lives in its room, price-checked.
3. **Actually serious about it** — passes the two gates (*wants it* +
   *finances checked*), joins the room's mockup set, and flags a mockup.
4. **Bought** — with the real price paid recorded; leaves the saving-for total.

- **Clean delete everywhere:** a clear delete button removes an item from
  every list and from the mockup set, and the mockup regenerates without it —
  the app forgets it was ever there.

## Live prices and totals

- Every item still to be bought carries a live market price, re-checked on a
  daily schedule and by a **Refresh everything** button that re-checks all
  rooms and recomputes all totals in one pass.
- Totals roll up per room and to one whole-home number on the homepage.
- Shop panels show real in-stock listings (store, price, stock, buy link).
- Researched picks: for considered purchases the app names the single
  research-backed best pick, with the reasoning and how it fits — not a wall
  of similar products.

## Mockups

- Each room keeps a set of **base photos from specific angles** (wide/doorway
  view, main wall, corner). Mockups render the room's *serious* items into
  those real photos.
- Related renders group into **series** (e.g. the same room evolving over
  time) instead of scattered separate entries.
- A mockup request stays visibly pending until a render is paired to it.

## Plants

- Every room can hold plants: photo, name, description, date added.
- **Progress tracking:** growth photos over time as a timeline.
- **Care tracking:** watering cadence and next-watering due, light notes, a
  care log (watered, fertilized, repotted), and a simple health status.
- Designed for AI-assisted care: guidance per plant from its photo and log.

## Savings vault

- The app encourages one **dedicated savings account just for the home** —
  separate, safe, and only for this plan.
- Homepage shows that balance against the whole-home total: amount saved,
  amount still needed, **percent funded**, and which rooms it covers in
  priority order.
- Balance can be user-entered, fed by an assistant that reads the account
  (the original wiring: Plaid reads by Muse in the finance chat), or — in the
  standalone app — connected directly.

## Kitchen — The Fridge (grocery tracker)

- A Kitchen room whose receipt surface is **The Fridge**: adding a receipt
  stocks the fridge. Shelves group what's on hand (Fridge / Freezer / Pantry).
- **Receipts are the data source:** line items recorded with store, date,
  quantity, price, and a **unit price normalized per food** (per lb, per oz,
  per count). History accumulates forever.
- **Inventory** = receipts in minus items marked used up. Each item carries an
  estimated calorie figure from standard nutrition data, labeled as an
  estimate.
- **Meals from your fridge:** meals makeable from current stock, each with a
  rendered picture; cooking one deducts its ingredients.
- **Best Buys:** per food, a comparison built *only from the user's own
  receipts* — every store they've bought it at, by unit price, naming the best
  place ("chicken: best at $X/lb at Store A"). Top Foods lists the staples
  with drill-down per food. No invented prices, ever.
- **Prompt loop:** the kitchen learns the user's grocery day, tracks the last
  receipt, and surfaces "receipt due" so the assistant (or later, push
  reminders) asks for the week's receipt on rhythm.

## Worked example already running

A home lab room: a PC build tracked as a prioritized upgrade queue with
researched picks, gem-price lines, live listings, and a next-upgrade step —
proof the same model handles technical projects, not just furniture.
