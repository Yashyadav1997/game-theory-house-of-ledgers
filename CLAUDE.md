# Game Theory Research Repository

This folder is a personal knowledge base for learning game theory and eventually building a custom HTML game-theory simulation. Any Claude Code session opened here should treat this file as standing context.

## What's in here
- `research/youtube_videos.md` — curated, verified (not just linked) B-school-grade game theory video courses and clips.
- `research/simulations.md` — one-by-one breakdown of real executive game-theory simulations (Capsim, HBS sims, MIT Sloan Beer Game, Fishbanks, Harvard PON negotiation exercises, MobLab, Veconlab), each with exact mechanics and a "build note" on how to port the idea into our own HTML simulation.
- `research/papers_classic.md` — foundational game theory papers (Nash, Akerlof, Spence, Harsanyi, Selten, Aumann) and business-strategy applications (Brandenburger & Nalebuff, Brandenburger & Stuart), read in depth, not just abstracts.
- `research/papers_recent.md` — newest 2026 top-journal/NBER research plus current-affairs pieces applying game theory to real events (the US-China AI race as a Stag Hunt vs. Prisoner's Dilemma, tariffs, trade wars).
- `simulation/` — where the actual HTML simulation build will live once we start (currently empty).
- `.claude/agents/game-theory-brain.md` — a subagent specialized in this knowledge base: use it to look things up, add new findings in the right file/format, or get a recommendation for what to build next in `simulation/`.

## Conventions for adding new material
- Don't just drop a link. For a video: open it, note real timestamps/chapters. For a paper: read beyond the abstract and extract the actual mechanism/model, not just the conclusion. For a simulation: write exact mechanics and a "build note" on what's portable to our own HTML build.
- Keep the four `research/*.md` files flat and append-only within their sections — add new entries under the right heading rather than restructuring unless asked.
- When we actually start building `simulation/`, consult `research/simulations.md`'s "Synthesis — what to build first" section before choosing scope.

## Standing recommendation on file
Build order for the HTML simulation, ranked by teaching value vs. build effort: (1) repeated Prisoner's Dilemma/Stag Hunt vs. selectable AI strategies, (2) MIT Sloan Beer Game (bullwhip effect), (3) Fishbanks-style common-pool-resource game, (4) a scored multi-party negotiation exercise. See `research/simulations.md` for the reasoning.
