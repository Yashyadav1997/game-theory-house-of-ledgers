# Game Theory Research Repository

This folder is a personal knowledge base for learning game theory and eventually building a custom HTML game-theory simulation. Any Claude Code session opened here should treat this file as standing context.

## What's in here
- `research/youtube_videos.md` — curated, verified (not just linked) B-school-grade game theory video courses and clips.
- `research/simulations.md` — one-by-one breakdown of real executive game-theory simulations (Capsim, HBS sims, MIT Sloan Beer Game, Fishbanks, Harvard PON negotiation exercises, MobLab, Veconlab), each with exact mechanics and a "build note" on how to port the idea into our own HTML simulation.
- `research/papers_classic.md` — foundational game theory papers (Nash, Akerlof, Spence, Harsanyi, Selten, Aumann) and business-strategy applications (Brandenburger & Nalebuff, Brandenburger & Stuart), read in depth, not just abstracts.
- `research/papers_recent.md` — newest 2026 top-journal/NBER research plus current-affairs pieces applying game theory to real events (the US-China AI race as a Stag Hunt vs. Prisoner's Dilemma, tariffs, trade wars).
- `simulation/prisoners-dilemma/index.html` — **built.** Self-contained, zero-dependency HTML simulation: repeated Prisoner's Dilemma vs. 6 selectable AI strategies (Always Cooperate, Always Defect, Tit-for-Tat, Grim Trigger, Random, Tit-for-Two-Tats), fixed-10-round vs. unknown-length game modes (to demonstrate backward induction vs. the folk theorem live), a highlighted payoff matrix, a live cumulative-score chart (inline SVG, no chart library), round-by-round history, and a collapsible theory explainer tying back to `papers_classic.md`. Dark glassmorphism visual style (gradient accents, frosted cards, Space Grotesk/Inter/JetBrains Mono).
- `.claude/agents/game-theory-brain.md` — a subagent specialized in this knowledge base: use it to look things up, add new findings in the right file/format, or get a recommendation for what to build next in `simulation/`.

## Conventions for adding new material
- Don't just drop a link. For a video: open it, note real timestamps/chapters. For a paper: read beyond the abstract and extract the actual mechanism/model, not just the conclusion. For a simulation: write exact mechanics and a "build note" on what's portable to our own HTML build.
- Keep the four `research/*.md` files flat and append-only within their sections — add new entries under the right heading rather than restructuring unless asked.
- When we actually start building `simulation/`, consult `research/simulations.md`'s "Synthesis — what to build first" section before choosing scope.

## Standing recommendation on file
Build order for the HTML simulation, ranked by teaching value vs. build effort: (1) ~~repeated Prisoner's Dilemma/Stag Hunt vs. selectable AI strategies~~ — **done**, (2) MIT Sloan Beer Game (bullwhip effect) — **next**, (3) Fishbanks-style common-pool-resource game, (4) a scored multi-party negotiation exercise. See `research/simulations.md` for the reasoning.

## Design system established (reuse for future simulations)
Dark glassmorphism: near-black background (`#0a0b10`) with blurred ambient gradient blobs (cyan `#22d3ee` → violet `#a78bfa`), frosted glass cards (`backdrop-filter: blur(22px)`, low-opacity white fill, subtle border), gradient-clipped headline text, Space Grotesk for headings, Inter for body, JetBrains Mono for numbers/data. Cooperate/green (`#34d399`) vs. Defect/red (`#fb7185`) as the universal color coding for "trusting" vs. "aggressive" moves across simulations. No external JS dependencies — charts are hand-drawn inline SVG. Keep reusing this system for consistency across the simulation suite.
