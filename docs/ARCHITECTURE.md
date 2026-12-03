# How HomeHub is built

- **One page, one database.** The app is a single HTML file (`app/index.html`) published as a claude.ai
  artifact with its own document database. Every view is a function of the records; nothing is cached
  or invented.
- **Agents write, the hub shows.** Outside agents send dated updates through `inbox/agents/`; Claude files
  them on sync. Money comes only from the CFO snapshot, after `tools/ledger.py check` passes, through
  one adapter that returns Unknown when a figure lacks cents or a date.
- **Claude in the page.** Reading receipts, orders, screenshots and typed lines uses Claude from inside
  the published page. Pictures are never stored.
- **Review before trust.** Machine guesses land in To review; moves are undone exactly and learned.
- **Household data stays private.** This repo holds one household's data. A sellable build must pass
  `tools/pack_check.py`, which refuses household paths and unlabeled sample data.
- **Checks on every build:** `tools/render_check.py` renders every view at desktop and phone widths in
  both themes, in live, sample, empty house and no CFO modes, and fails on overflow, view errors or a
  dash in rendered prose. The in app Parity page re-checks totals, sources and the publish preflight.
