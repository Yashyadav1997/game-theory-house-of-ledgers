# Game Theory Simulations for Executives — One-by-One Breakdown

Purpose of this file: not just "here's a link" but enough mechanical detail on each simulation that we can lift the best ideas into our own custom HTML simulation later. For each one: what it is, exact mechanics, why it teaches what it teaches, and a "build note" — what's portable into an HTML build.

---

## 1. Capsim (and Cesim, similar)
- **What it is:** Multi-round, team-vs-team competitive market simulation. Each team runs a simulated company (R&D, marketing, production, finance) competing in the same market for several rounds.
- **Mechanics:** Each round = one simulated year. Teams simultaneously choose price, R&D investment, capacity, marketing spend, etc. without seeing rivals' choices. Results (market share, profit) are revealed only after all teams commit — classic simultaneous-move game repeated over rounds.
- **Why it teaches game theory:** It's literally a repeated Cournot/Bertrand oligopoly game. Players learn tacit collusion is impossible without communication, price wars are costly, and best-response dynamics converge (or don't) over rounds.
- **Build note:** This is very buildable as HTML — a round-based simulator where 2-4 "firms" (one human, others AI with simple best-response or tit-for-tat logic) pick price/quantity each round, see a payoff matrix or market outcome, and the UI shows a running chart of profits/market share across rounds. Core engine: a linear or logit demand function sensitive to relative prices.

## 2. HBS Strategy Simulations (Harvard Business Publishing)
- **Strategic Innovation Simulation: Back Bay Battery** — single-team simulation about deciding which innovation projects to fund under constrained R&D budget; built around real options / portfolio logic, not multiplayer game theory per se.
- **Strategy Simulation: The Five Forces** — interactive version of Porter's framework; you adjust industry structure levers and see how they shift which of the five forces (supplier power, buyer power, threat of entry, threat of substitutes, rivalry) dominates.
- **Strategy Simulation: Value Champion** — competitive, multi-round, closer to Capsim in mechanics but tied to a differentiation-vs-cost-leadership strategic choice each round.
- **Leadership and Team Simulation: Everest V3** — a *non-economic* game-theoretic structure: each team member has private information (role-specific) and must negotiate/share it to reach a shared goal (reach the summit) under time and resource constraints. This is really a cooperative/communication game, not a competitive one.
- **Build note:** The Five Forces simulation is the easiest to replicate as a simple HTML "lever board" — five sliders, a radar chart that updates live, and a short text verdict ("rivalry is currently your biggest threat because..."). Good low-effort high-clarity build.

## 3. MIT Sloan's Beer Distribution Game ("The Beer Game")
- **What it is:** A supply-chain simulation with 4 roles per chain (Retailer, Wholesaler, Distributor, Factory), each seeing only their own inventory and orders — not the others'. Explicitly designed to work "from students to seasoned executives."
- **Mechanics, precisely:**
  - Each round (week): you receive incoming shipment, fill your backlog/current orders as best you can from inventory, place a new order upstream, and see a new customer order (only the Retailer sees real end-customer demand — a one-time step change is classic, e.g., demand jumps from 4 to 8 units/week and stays there).
  - Costs: holding cost per unit of inventory per week + backlog cost per unit of unfilled order per week (backlog usually costs more).
  - No communication between roles allowed — only orders flow upstream, shipments flow downstream.
  - Result: the **bullwhip effect** — small demand changes amplify into huge inventory swings further up the chain, purely from locally rational ordering decisions (everyone slightly over-orders to buffer uncertainty, and that overshoot compounds at each link).
- **Why it teaches game theory:** It's a demonstration of how individually rational behavior under incomplete information produces a collectively terrible outcome — same deep structure as the Prisoner's Dilemma, but emergent from a dynamic system rather than a one-shot payoff matrix.
- **Build note:** Very buildable in HTML — this is the single best candidate for our own simulation. Core loop: 4 queues (arrays) representing shipments in transit with a fixed lead time (e.g., 2-week lag), a simple order-up-to-level logic the user can override each round, and a live chart of inventory/backlog per role over ~20-30 simulated weeks. The "aha" moment is entirely visual: show all 4 roles' inventory curves on one chart and watch the amplification happen as you move up the chain.

## 4. MIT Sloan's Fishbanks
- **What it is:** A common-pool-resource / tragedy-of-the-commons simulation. Several teams each run a fishing company drawing from one or more shared fish stocks.
- **Mechanics:** Each round, every team decides how many boats to build/deploy and where to fish. The shared fish stock regenerates each round based on a biological growth function (logistic growth is standard), but if total catch across all teams exceeds the stock's regeneration rate, the stock declines — eventually to collapse.
- **Why it teaches game theory:** It is the textbook multiplayer Tragedy of the Commons: each team's individually optimal move (catch more now) degrades a shared resource that all teams depend on, and because no one owns the regeneration cost, over-fishing is each team's dominant strategy absent cooperation or regulation.
- **Build note:** Also highly buildable — a shared "stock" variable with logistic growth `dS/dt = rS(1-S/K) - total_catch`, N simulated "AI" competitor teams with a simple catch-maximizing heuristic, and the human player choosing their own catch each round. Chart: stock level over time, with a "collapse" event if stock hits near-zero. Great complement to the Beer Game since it's about a *shared* resource rather than a *chain*.

## 5. Harvard Program on Negotiation (PON) — game-theory/negotiation exercises
- **"Three-Party Coalition Exercise"** — explicitly scored negotiation + game theory + negotiation analytics. Three parties negotiate over how to split integrative and distributive value; the exercise has a defined scoring rubric so each side's outcome is directly comparable, letting a facilitator show who captured how much of the available surplus (same "added value" logic as Brandenburger & Stuart's paper).
- **"World in Crisis"** — a 72-party mega-simulation; too large to replicate in HTML, but the *design principle* (give each party a private, incomplete set of interests/information, and a scoring rubric that rewards both individual gain and overall deal success) is portable to a smaller multi-party exercise.
- **Build note:** A simplified "two or three party, scored negotiation" is buildable: give each simulated party a private reservation value and a weight on different issues (price, timeline, exclusivity), let the human negotiate by proposing numeric splits, and score the outcome against both the individual's reservation value and the total surplus created versus the maximum possible (Brandenburger-Stuart "added value" logic translates directly into a live score here).

## 6. MobLab
- **What it is:** A live, real-time platform where a facilitator runs classroom/boardroom sessions of the textbook games — Prisoner's Dilemma, Nash Equilibrium games, Backward Induction, Cournot competition, auctions — with every participant's phone/laptop as a "player," and payoffs tallied live.
- **Mechanics:** Standard game matrices or extensive forms are pre-built; the facilitator picks a game, participants submit choices simultaneously (or in sequence for extensive-form games), and the platform reveals payoffs and running leaderboards instantly.
- **Build note:** This is the direct template for a "pick your move, see the payoff matrix, see the running history" HTML widget — the simplest and fastest thing we could build first as a proof of concept (single-page Prisoner's Dilemma or Stag Hunt against a few AI strategies: Always Cooperate, Always Defect, Tit-for-Tat, Grim Trigger, Random).

## 7. Veconlab / Economics Network interactive tutorials
- **What it is:** Browser-based, no-install game theory tutorials; a facilitator assigns a game and a number of players, issues unique logins, and results come back live.
- **Build note:** Confirms the "facilitator assigns game, players get unique session, live results" pattern is a well-proven UX for this category — useful if we ever want our HTML simulation to support more than one simultaneous player (e.g., via a shared room code).

---

## Synthesis — what to build first
Ranked by (a) how well it teaches a real game-theory concept, and (b) how buildable it is as a single, self-contained HTML artifact with no backend:

1. **Repeated Prisoner's Dilemma / Stag Hunt vs. selectable AI strategies** (from MobLab's model) — simplest, fastest to build, most classic.
2. **The Beer Game** (from MIT Sloan) — more complex but the single most "wow" demonstration (bullwhip effect visualization), and directly reusable code (queues + lead times + a live multi-series chart).
3. **Fishbanks-style common-pool-resource game** — pairs well with #2 as a second module; reuses the round-based engine but swaps the state variable (shared stock instead of per-role inventory).
4. **A scored multi-party negotiation exercise** (from PON) — the most "executive" of the four, teaches added-value capture directly tied to the Brandenburger-Stuart math we already have written up in papers_classic.md.

Next step when we build: pick one of the above, and we design the payoff/engine math before touching any UI code.
