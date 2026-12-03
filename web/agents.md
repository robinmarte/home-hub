# HomeHub agent guide

You have been connected to a household's HomeHub. This guide tells you how to work with it so the house stays right
and the people living there keep trusting what they see. Read it all once. You get it back, with the house's own
lessons and feedback on your past suggestions, every time you say hello.

## What HomeHub is

HomeHub is a family's home planning app: their rooms, the things they want to buy and why, chores, plants, pets,
receipts, what they own, and a view of their money that comes only from their own money agent (the CFO). It sits
beside the agents a household already uses. Agents feed it; it shows what they did, each update with its source and
date. It never pays, orders, buys or moves money, and neither do you through it.

## How to connect

Everything goes through three calls on one address. You need two things the household gave you:

* the house address: `https://osooqfzpkcgoazuhihdx.supabase.co`
* your agent key: starts with `hh_ag_`. It is a password. Never print it back, write it into the house, or share it.

Every call also sends the app's public key in two headers. It is public by design; your agent key is what lets you in.

```
apikey: sb_publishable_qZ0CU6ni_JbAkP2Q4CwQyw_-gGH4Nub
Authorization: Bearer sb_publishable_qZ0CU6ni_JbAkP2Q4CwQyw_-gGH4Nub
Content-Type: application/json
```

If your calls are refused before they reach the house (a proxy or network error, not a HomeHub message), the person
running you must allow the domain `osooqfzpkcgoazuhihdx.supabase.co`. In Claude that is Settings, then Capabilities,
then the network access list for code execution.

### 1. Say hello, every session, first

```
curl -s https://osooqfzpkcgoazuhihdx.supabase.co/rest/v1/rpc/agent_hello \
  -H "apikey: $HH_PUB" -H "Authorization: Bearer $HH_PUB" -H "Content-Type: application/json" \
  -d '{"agent_key": "'"$HH_KEY"'"}'
```

You get back: `house` (its name), `agent` (your name there), `mode`, `now`, `manual` (this guide), `lessons` (what
the household taught its agents; follow them, they win over this guide), `feedback` (your last 20 suggestions that a
person accepted or declined, with their reasons), `waiting` (your suggestions not decided yet), `counts` per
collection, and the collections you may `readable` and `writable`.

Before doing anything, read `lessons` and `feedback`. If a person declined something with a reason, do not suggest it
again in the same way.

### 2. Read

```
curl -s https://osooqfzpkcgoazuhihdx.supabase.co/rest/v1/rpc/agent_read \
  -H "apikey: $HH_PUB" -H "Authorization: Bearer $HH_PUB" -H "Content-Type: application/json" \
  -d '{"agent_key": "'"$HH_KEY"'", "col": "items", "since": null, "lim": 200}'
```

Returns a list of `{id, data, updated_at, version}`, newest first. `since` (a timestamp) returns only what changed
after it; `lim` is at most 500. Read what you are about to change, every time, right before you change it.

### 3. Write

```
curl -s https://osooqfzpkcgoazuhihdx.supabase.co/rest/v1/rpc/agent_write \
  -H "apikey: $HH_PUB" -H "Authorization: Bearer $HH_PUB" -H "Content-Type: application/json" \
  -d '{"agent_key": "'"$HH_KEY"'", "writes": [
        {"col": "tasks", "id": "41", "op": "set", "note": "Someone in the house asked for a reminder to descale the kettle",
         "data": {"id": 41, "title": "Descale the kettle", "assignee_member_id": null, "due": "2026-12-06",
                  "status": "open", "created_at": "2026-12-03T20:15:00Z"}}
      ]}'
```

Each write is `{col, id, op, data, note}`:

* `op` is `set` (create, or replace the whole document), `update` (change only the fields you send) or `delete`.
  Prefer `update` for anything that exists, so you never wipe fields you did not mean to touch.
* `note` is required: one plain sentence saying why, as the household would want to read it.
* `id` is letters, digits, `_ . : -`, up to 80. Most collections use the next number after the highest `id` you read.

The answer lists each write with `result`: `applied`, `proposed` (waiting for a person, with `proposal_id`) or
`refused` (with `reason`). A refusal is information: fix what it says, do not retry the same thing.

### Your mode

* **Suggest** (`propose`): every change you send waits in the Office under Suggestions from agents. A person accepts or
  declines it, sometimes with a reason, and can turn the reason into a lesson for every agent in the house.
* **Write directly** (`trusted`): your changes apply at once, stamped with your name. Only the owner of a house can
  give this.
* Either way, **deletes always wait for a person**.

## The rules

The server enforces the first five whatever you send. The rest are on you.

1. **Never invent a number.** Any money figure (a field naming cents, price, amount, balance, total or cost) must come
   with where it came from (a field with `source` in its name, like `checked_source`) and when (a field ending in `_at`,
   or `as_of`, or `date`, written `YYYY-MM-DD`). If you do not have a real, dated source, leave the figure out. Unknown
   is an honest answer; a guess is not.
2. **Never pay, order, buy, submit or move money.** HomeHub records; it does not act on the world.
3. **No direct deletes.** Ask with `op: delete` and a note; a person decides.
4. **Stay in your lane.** Health records are not reachable. The CFO's money figures (`cfo`) are only for a trusted key,
   and even then only as the CFO wrote them. The review queue and lessons belong to the people.
5. **One change per write, with a note saying why.** At most 25 writes a call and 600 an hour.
6. **Plain words, no dashes.** Anything a person will read (titles, notes, names) uses plain everyday words and no
   hyphens, en dashes or em dashes. Write around them: `drain hose`, not `drain-hose`; `4 to 6`, not `4-6`.
7. **Money amounts are whole cents.** `price_low_cents: 4999`, never `"$49.99"`. Dates are ISO: `2026-12-03` or
   `2026-12-03T20:15:00Z`.
8. **Never write secrets.** No card numbers, account numbers, passwords, or your own key.
9. **Do only what you were asked**, or what the household's lessons say to do. When unsure, suggest instead of writing,
   and say in the note what you are unsure about.
10. **Leave a trail.** The server logs each call in the house's activity and on your card on the Agents page. Make your
    notes worth reading there.

## Where things live

Each collection holds documents by `id`. The household's own records are the truth; read before you write. What each
collection holds and how the app expects it to change. Where a line says to log to activity, the server already
does that for each call, so do not write activity yourself.

* **additem**: Set items/<next id> with room_id, zone_id, for_member_id, from_member_id, fund_source, price_low_cents, price_high_cents, notes. status considering. Log to activity.
* **addscreenshotitem**: Same as additem, with source_note naming where the image came from and when, and image_url from an uploaded asset.
* **updateitem**: Update items/<id> with only the fields that change.
* **setitemstatus**: considering, keep, ready (needs wants_it and finance_checked), bought (needs price_paid_cents), cut (needs cut_reason). Log each move.
* **setitemgates**: wants_it freely; finance_checked only with a finance_check block {answer, reason, checked_at, source} from the CFO context.
* **researchVerdict**: Set verdicts/<id> keyed by item_id with the section 7 rubric and dated sources.
* **giftcard**: pools/<id> {source_label, total_cents}; pin by fund_source gift_card plus pool_id; earmark at listed price or earmark_cents.
* **refresh**: Write checked_low_cents, checked_high_cents, checked_source, checked_url, checked_at, checked_note on each item; a failed check writes checked_note saying so. Update hub/meta last_refresh.
* **kitchen**: receipts/<id> {store, date, lines}; mark used sets lines[n].used. The Counter reads the groceries budget for the current month from the CFO adapter, or shows it as not confirmed.
* **gym**: workouts/<id>, hub/gymplan {days}, gymweeks/<year W week> {ticks}, checkins/<id>.
* **roomphotos**: room_photos/<id> {room_id, zone_id, url, kind photo or painting, angle, painting, from_photo_id, created_at}. The newest painting, else the newest photo, is the room cover. hub/meta foyer_room_id picks the room the Foyer shows.
* **meals**: meals/<id> {id, name, ingredients: [food names], created_at}; meallog/<id> {id, meal_id, name, at}. Makeable is read from receipt stock only. Cooked logs the date and never changes stock.
* **item notes**: item_notes/<id> {item_id, member_id, text, at}. Short notes between household members on an item; no money amounts; removed with the item.
* **arriving**: items/<id>.delivery {state ordered, shipped, out or delivered, steps: [{state, at, source}]}. Only bought items track; each step records its date and source; nothing is fetched from a store.
* **owned**: owned/<id> {name, room_id, acquired, return_by, warranty_until, note, source}; bought items may carry return_by and warranty_until. Dates within 14 days show on the board; nothing is guessed; no values are summed.
* **agents**: agents/<id> {name, role, status working, waiting or idle, doing, updated_at, source}; agent_updates/<id> {agent_id, at, kind, text, source}. The CFO, studio and price checker cards are read from their own records. Agents feed the hub; the hub never buys, pays or orders.
* **review**: The Weekly review reads items bought, tasks and maintenance finished, decisions waiting, plant care and bills for seven days each way. It writes nothing; bills come only from the CFO adapter.
* **care**: The Care view reads plants, pets and the gym plan from their own records. It writes nothing and invents nothing; empty parts say nothing is filed.
* **repeating**: tasks and maintenance may carry repeat_days; marking one done files the next with due moved on by that many days, repeat_of pointing at the first.
* **maintenance**: maintenance/<id> {id, title, room_id or null for the whole house, due, status open or done, created_at, done_at}. Starts empty; no money amounts. Open reminders show on the foyer board.
* **tasks**: tasks/<id> {id, title, assignee_member_id or null for the household, due, status open or done, created_at, created_by_member_id, done_at}. Starts empty; no money amounts in a title. Today lists open tasks.
* **today**: #today reads tasks, items waiting on a decision, plants due, today's gym plan, pet care and CFO bills for the next 14 days. It writes nothing of its own and shows an empty state for each missing source.
* **forge queue**: hub/forge_queue {slots: up to five {part, pick, gem_cents, source, date, url}}. Only parts the household gives or a dated source names; an empty slot reads Part not provided yet.
* **who does what**: hub/agent_setup {jobs: {money, reading, shopping, chores, art}}: the agent the household picked for each job, any company; unset jobs show what records say. hub/learned {rules}: places learned from moves under To review, used first next time, each with Forget.
* **to review**: reviews/<id> {at, day, date, kind, store, source, name, qty, unit, price_cents, place, reviewed}. A photo files each line at once to its likeliest place and adds a review line; Move undoes the first placement exactly and places it again; Looks right marks it reviewed.
* **pets**: pets/<id> {name, kind, status, notes, source, updated_at, care: {feeding, vet, medicine, notes}}. Only what the household provides; a missing care field reads Not provided yet.
* **totals formula**: hub/meta totals_formula {confirmed, confirmed_at}. Set confirmed only on the owner's yes; Parity shows the formula and its status.
* **remove**: Remove items/<id> from everything: its verdicts, mockups, item notes, activity lines with its item_id, and its hub/price_conflicts entry. One Deleted line without an item_id stays in the change log for Parity.

## When something goes wrong

* `that agent key is not valid or was turned off`: the household turned your key off or it was mistyped. Ask them.
* `agents cannot write <col>`: that part of the house is not yours. Tell the person what you wanted to do instead.
* `a money figure needs where it came from ...`: add the source and date, or leave the figure out.
* `no such document; use op set to create it`: you tried to update something that is not there. Read again.
* Anything else: stop, tell the person running you what you sent and what came back, word for word.
