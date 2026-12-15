# House of Ledgers

**[Open the playground →](index.html)**

A single-page game-theory playground: four playable simulations framed as a Game-of-Thrones-style political saga with a business twist (original Houses, not the show's own characters or places), plus a personal research archive this repo grew out of.

## The four trials

`index.html` is one self-contained file: a "Great Hall" cover screen with a persistent top nav lets you jump between all four chapters, each a classic game-theory simulation in disguise.

- **Chapter I — The Broken Pact**: repeated Prisoner's Dilemma vs. 6 rival Houses (Thorne, Vrask, Korrath, Drammon, the Freeblades, Veyne), fixed vs. unknown game length, the Folk Theorem
- **Chapter II — The Long Supply**: MIT Sloan Beer Game, supply-chain bullwhip effect, across four links of House Ashford's war-provisioning chain
- **Chapter III — The Shared Tides**: Fishbanks-style shared resource, tragedy of the commons, four Houses fishing one silverfin shoal in the Saltmere
- **Chapter IV — The Alliance Accord**: scored three-party negotiation, added value / integrative bargaining, a marriage-alliance merger between three Houses

## Same chapters, as separate pages

The four simulations also still exist as standalone single-file pages, same House of Ledgers theme and game logic, just unmerged and in their earlier (pre-merge) visual style — handy for linking to one trial on its own:

- [simulation/prisoners-dilemma/index.html](simulation/prisoners-dilemma/index.html) — Chapter I
- [simulation/beer-game/index.html](simulation/beer-game/index.html) — Chapter II
- [simulation/fishbanks/index.html](simulation/fishbanks/index.html) — Chapter III
- [simulation/negotiation/index.html](simulation/negotiation/index.html) — Chapter IV

Each is a single self-contained HTML file — no build step, no server, no dependencies.

## Research archive

- [research/youtube_videos.md](research/youtube_videos.md) — best courses/videos
- [research/simulations.md](research/simulations.md) — executive simulations, one-by-one, with build notes
- [research/papers_classic.md](research/papers_classic.md) — foundational + business-strategy papers
- [research/papers_recent.md](research/papers_recent.md) — 2026 top-journal research + current affairs

See `CLAUDE.md` for conventions, and `.claude/agents/game-theory-brain.md` for the curator subagent.
