# Home Hub — product notes

The working blueprint for a home-planning app that began life as a personal
Muse space ("Home") and is being designed from day one to become a standalone
product for other households.

- `PRODUCT.md` — the concept, the user, and the daily loop
- `FEATURES.md` — what the tool does today, feature by feature
- `DESIGN.md` — the visual language
- `ROADMAP.md` — from personal space to standalone app

## Try the demo

The example household runs as a claude.ai page: https://claude.ai/artifact/52gPav9TcnnhuiccER71Ew
(open to people it is shared with; drop ins are read with the visitor's own Claude account).

## The app

`app/index.html` is the product build of HomeHub: one page that opens in an example household, with
drawn placeholders in `app/art/` instead of any real home's pictures. Every release here is built by
`tools/make_pack.py` in the private studio repo and must pass its pack check, which refuses household
data. The release history is in `docs/CHANGELOG.md` and the design of the system in
`docs/ARCHITECTURE.md`.

Rule for this repo: product notes and household free product builds only. No personal finances, no account
details, no private household data — the concept, the model, and the design.
