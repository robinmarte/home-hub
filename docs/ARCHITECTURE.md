# How HomeHub is built

As of v0.12.0 (December 3, 2026) there are two copies of the same page.

- **The demo in this repository** (`app/index.html`) is one HTML file. It opens as an empty house or an invented example household, and it never opens a database. Changes stay in the browser tab.
- **The hosted app** (`web/`) is that page plus sign-in, served by Cloudflare Pages. Household records live in Supabase. Row level security limits a house to its own people. Picture reading, phone notifications, and the agent connector run as Cloudflare functions in `functions/`. The publishable Supabase key is in the client on purpose. Service credentials are not in this repository.
- **Agents write, the hub shows.** A connected agent files dated updates. On the hosted app that is the connector at `/mcp`, or a key the household makes in the Office. Deletes wait for a person. A money figure without a source and a date is refused. Health records stay out of an agent's reach. The page reads money through one adapter and shows Unknown when a figure lacks cents or a date.
- **Reading pictures.** The hosted app sends a receipt or screenshot to Cloudflare Workers AI and does not keep the picture. The earlier claude.ai copy reads with the person's own Claude, inside the page.
- **Review before trust.** Machine guesses land in To review. A move is undone exactly, and the reader learns the place.
- **A real household stays out of this repository.** Photos, receipts, and money stay in a private studio, one per household. A release is packed there and has to pass a check that refuses household paths and unlabeled sample data before it is copied here. This repository does not hold that studio, and it does not hold one household's records.
- **Checks before a release.** In the studio, `tools/render_check.py` renders every view at desktop and phone widths, in both themes, in live, sample, empty house, and no-CFO modes, and fails on overflow, a view error, or a dash in rendered prose. The in-app Parity page re-checks totals, sources, and the publish preflight. Those scripts are not in this repository. The pack is what lands here.
