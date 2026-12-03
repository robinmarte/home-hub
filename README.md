# HomeHub

**A home you walk through, kept up to date by the AI agents you already use.**

HomeHub is a home planning app for a household that already lives in screenshots, receipts, and chats with AI agents. Rooms are places you walk into. Groceries land in the kitchen, chores sit on a calendar by the door, and money sits in a lamp-lit ledger the app can show and cannot move. You do not retype the house. You drop in a receipt, a screenshot, or a sentence, or you let an agent you already use file it.

Two people opening this repository should be able to tell what it is in a minute:

- **A household** gets one calm picture of the home, kept current by the agents they already use.
- **A recruiter or founder** gets a small, working home OS: accounts, an installable phone app, and a connector any agent can paste in. One person directs it. It is in daily use, and it is not a company yet.

The screenshots are the invented example house (Alex and Sam). This repository does not contain a real household.

![The foyer of the example house](docs/media/foyer.jpg)

## What it does

| | |
|---|---|
| **Drop it in** | A receipt photo, a stack of order screenshots, or a line like "we need paper towels." The reader files each line: fridge, freezer, pantry, the medicine cabinet, something you own, or a find you were thinking about buying. |
| **To review** | Every filed line waits in a daily list. Move one, and the reader learns that place for next time. |
| **The house ledger** | Spending from your own receipts, next to the budget your money agent reports. Every account on one row, and a growth line once an account has two dated snapshots. It shows money. It never pays, orders, or transfers. |
| **Agents in the house** | Each agent is a small pet on the foyer floor. A household picks who does money, reading, shopping, chores, and art. One agent can do all of it, or each job can go to a different company. |
| **A connector** | Agent apps that take a custom connector paste one address (`/mcp` on the hosted app). You sign in, pick the house and the job, and tap Allow. Two jobs ship today: Household keeper and Money keeper. |
| **Several houses** | On the hosted app you start a house, invite someone, or switch houses. A new house starts empty. |
| **Phone** | Add it to the home screen on iPhone, or open the Android build. The guide can ring the phone once in the morning when a chore, a plant, or a bill is due. |

<p align="center"><img src="docs/media/phone.jpg" width="280" alt="HomeHub on a phone, showing the example house"> &nbsp; <img src="docs/media/piggy-bank.jpg" width="440" alt="The Piggy Bank ledger filled with example figures"></p>

Every name, item, and dollar amount in those pictures is example data, labeled as such in the app.

## Try it

**No account, on your machine.** From the repository root:

```bash
python3 -m http.server 8080
```

Open [http://localhost:8080/app/](http://localhost:8080/app/). The house starts empty. **See an example house** fills it with the invented household in the screenshots. **Start my own house** clears it again. Nothing is written to a server. Changes stay in that browser tab.

**The hosted app** is [homehub-app-ddm.pages.dev](https://homehub-app-ddm.pages.dev) (v0.12.0). Create an account and you get your own empty house. Sign in with a password or a passkey. That site is the installable app the phone builds load. It is a live project, used by its first household, not a mock.

An earlier no-account copy was also published as a [Claude artifact](https://claude.ai/artifact/52gPav9TcnnhuiccER71Ew). The copy in `app/` is the one you can open from this repository today.

## How it is built

Robin Marte makes the product, money, and design calls, and directs a small team of AI agents.

- **Claude** builds the page and runs the release checks.
- **HomeHub Lead** (Grok) plans the work and reviews each stretch.
- **A money agent** is the only source of money figures. A number without a date and a source shows as Unknown.
- **Gemini** paints the rooms.
- **The page** is a single HTML file, with no application framework. `app/index.html` is the offline demo. `web/` is the same page plus sign-in, built for Cloudflare Pages.
- **Data** for the hosted app is in Supabase, with row level security so a house is limited to its own people. The client carries Supabase's publishable key, which is meant to be public. Service credentials are not in this repository.
- **Cloudflare Workers** in `functions/` serve the agent connector, sign-in for that connector, picture reading on the free Workers AI allowance, and phone notifications.
- **Real household files stay in a private studio**, one per household. This repository receives a packed, household-free build. The pack check refuses household paths and unlabeled sample data. That studio is not part of this repository.

More detail: [architecture](docs/ARCHITECTURE.md) · [changelog](docs/CHANGELOG.md) · [roadmap](ROADMAP.md) · [product notes](PRODUCT.md) · [design](DESIGN.md) · [features, as first written](FEATURES.md)

## What is in this repository

| Path | What it is |
|---|---|
| `app/` | The offline demo. Serve it and open `app/index.html`. Art for the example foyer is in `app/art/`. |
| `web/` | The site Cloudflare Pages serves: the app, sign-in, privacy policy, terms, the agent guide, and icons. |
| `functions/` | The connector (`/mcp`), its sign-in endpoints, picture reading, and phone notifications. |
| `docs/` | Architecture, changelog, the image pipeline, and the screenshots above. |
| `PRODUCT.md`, `FEATURES.md`, `DESIGN.md`, `ROADMAP.md` | The earlier product record, from when this was a single-household prototype. The running app is ahead of those notes. The roadmap says what has shipped. |

There is no package install. The demo has no build step. The scripts that pack a release live in the private studio, not here.

## Status

**v0.12.0, December 3, 2026.**

- The hosted app is live and in daily use by its first household. Someone can be invited in. Anyone can start a new house on the hosted app.
- The demo in `app/` is household-free on purpose.
- Money stays read only. HomeHub does not connect to a bank and cannot move money.
- Phone notifications, several houses, passkeys, and the agent connector have shipped. The [changelog](docs/CHANGELOG.md) is the record.
- A first Android package has been built outside this repository. `web/.well-known/assetlinks.json` names that package so the installed app can open without a browser bar. There is no App Store or Play listing in this repository.
- **HomeHub Plus**, the paid plan in the roadmap, is a proposal. Nothing is for sale. Household data is not sold.
- The privacy policy still says contact details come before a public product launch. They are not in this repository yet.
- `PRODUCT.md` and the early roadmap phases describe the original direction. Some of it is not in the running app yet: live price checks, mockups composited into real room photos, and a direct bank link.

## Privacy

This repository is the product. It does not hold a real household's photos, receipts, street address, account numbers, or balances. Sample people are Alex and Sam. Sample money is labeled example data. If you fork it, keep a real household in a private studio and publish only a packed build.

## License

[MIT](LICENSE). Copyright 2026 Robin Marte.
