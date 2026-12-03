# HomeHub

**A home you walk through, kept up to date by the AI agents you already use.**

![The foyer of the example house](docs/media/foyer.jpg)

HomeHub turns a household into a calm, game like house. Every room is a place you can walk into. Groceries
live in the kitchen, medicines in the bathroom cabinet, the day's tasks on a calendar by the front door, and
money in a lamp lit ledger. You don't fill it in by hand: drop in a receipt, an order screenshot or a line of
text, and the house fills itself, room by room.

**[Try the demo](https://claude.ai/artifact/52gPav9TcnnhuiccER71Ew)**: it starts as an empty house, and one
tap shows a lived in example. No real household data is in this repository.

## What it does

| | |
|---|---|
| **Drop it in** | A receipt photo, a long order history in screenshots, or "we need paper towels". Claude reads it in the page and files each line where it belongs: fridge, freezer or pantry, the medicine cabinet, what you own, a find you were thinking about buying. |
| **To review** | Every filed line lands in a daily list, the way a finance app shows transactions. Tap one to move it. The reader learns from each correction. |
| **The house ledger** | Spending from your own receipts next to the budget your money agent reports, every account in one row, and a growth line per account. It shows money; it never moves it. |
| **Agents in the house** | Each agent you use is a small pet on the foyer floor. Pick which agent does which job: money, reading, shopping, chores, art. One agent can do it all, or each job can go to a different company's agent. |
| **Lived in** | A measure of how much of the household is on record, so a new house starts at zero and grows with every upload. |
| **Rooms you walk** | Noren curtains for doors, light that follows the time of day, a calendar you can tap, search from anywhere. |

<p align="center"><img src="docs/media/phone.jpg" width="280" alt="HomeHub on a phone"> &nbsp; <img src="docs/media/piggy-bank.jpg" width="440" alt="The Piggy Bank ledger"></p>

## How it is built

HomeHub is built by a team of AI agents directed by one person, Robin Marte, who makes every product,
money and design call:

- **Claude** builds and publishes the app, and runs the checks.
- **HomeHub Lead** (Grok) plans the work as task files and reviews each stretch.
- **The CFO** (Grok) is the only source of money figures, through a written contract.
- **Gemini** paints the rooms.
- **Gito** reviews and merges releases into this repository.

The rules that keep it honest:

- No number without a dated source; anything else shows as Unknown.
- Machine guesses go to review before they are trusted.
- Every build is rendered at desktop and phone widths in both themes and four data modes before it ships.
- Real household data never leaves the private studio. Each release here is built by a pack tool and has to pass a check that refuses it.

More: [architecture](docs/ARCHITECTURE.md) · [changelog](docs/CHANGELOG.md) · [roadmap](ROADMAP.md) ·
[product](PRODUCT.md) · [design](DESIGN.md)

## Status

The prototype runs as a single page on claude.ai with its own database, used daily by its first household.
Next: a hosted app that installs on iPhone and Android, with phone reminders and direct agent connections
(see the roadmap).

## The app in this repository

`app/index.html` is the whole product build: one file that opens in an example household, with art in
`app/art/`. Every release is opened here as a pull request by the studio and merged after review.
