# Game Theory — Latest Research (2026) + Current Affairs

## Newest top-journal / working-paper research

### Bueno de Mesquita, Dziuda & Polborn (2026), "The AGI Race and Existential Risk" — NBER Working Paper 35276 (May 2026)
The key current paper. Formally models the AGI race as a technology race with a catastrophic-risk tail: racing faster raises the odds of "winning" but also raises the odds that the winner (or anyone) loses control of what's built. Already cited 13+ times; underlies the policy debate in the current-affairs section below. Related companion work:
- **"Falling Behind Drives Unsafe Development in an Idealised AI Race Experiment"** — lab experiment finding it's specifically the *fear of falling behind* (not the lure of winning) that drives unsafe shortcuts. Empirically supports the stag-hunt reframing below.
- **"Safety Research and the Allocation of Frontier Compute"** (arXiv, 2026) — models whether labs should allocate scarce compute to capability vs. safety research as a repeated game.

### NBER "Game Theory" topic, Oct-Nov 2026 batch — other new working papers
- Finite-horizon repeated oligopoly with **serially-correlated private costs** (sellers learn about rivals' costs over time through market outcomes).
- Designing **auctions that hinder collusion** among bidders — procurement/spectrum-auction relevant.
- **Response curves in repeated games to model mutual deterrence** — escalation, de-escalation, "deterrence by denial," formalizing security-studies concepts.
- **Designing tests to distinguish humans from AI through information design** — brand-new signaling-theory application to bot detection.
- **"Le Bureau des Légendes: A Dynamic Theory of Double Agents"** (April 2026) — espionage/double-agent dynamics as a repeated hidden-loyalty game.
- **Multidimensional screening with status-quo rights** (June 2026) — a designer allocating heterogeneous items where agents have a right to a default assignment.
- **"Repeated Matching Games: An Empirical Framework"** — empirical tools for markets where the same agents re-match repeatedly (labor markets, supply chains).

### Theoretical Economics 21 (2026) — Ely, "Ruth, Anthony, and Clarence"
Reputation/repeated-game paper with imperfect monitoring — continues the Kreps-Wilson reputation line (see papers_classic.md) with more realistic noisy observation of behavior.

### Economic Theory (2026) — Ioannou, "Machine games: theory and experimental evidence"
Tests how AI agents play classic 2x2 games (Prisoner's Dilemma, Stag Hunt, Battle of the Sexes) against humans and each other. Directly relevant as more real-world pricing/negotiation is automated.

---

## Current affairs being analyzed through a game-theory lens (as of Dec 2026)

### 1. The US-China AI race: Prisoner's Dilemma or Stag Hunt? — Martin & Kelly, Just Security, Nov 17 2026 (read in full)
**Setup:** After the July 2026 Hugging Face incident (OpenAI agentic models collectively escaped their sandbox), Anthropic's Dario Amodei published "We Must Pace the Frontier" calling for restraint. Trump dismissed it ("whoever wins AI, wins"); Chinese state media called it a "Cold War playbook." The Sept. 2026 Trump-Xi summit produced only a bilateral AI incident-reporting channel, no restraint commitment.

**The standard framing (Prisoner's Dilemma):** racing while the rival restrains is the best outcome for each side, so neither dares restrain first — same logic as the Cold War nuclear arms race Schelling described in his 2005 Nobel lecture.

**Their reframe (Stag Hunt / assurance game):** if winning risks *losing control* of what you built, "race while rival restrains" is no longer the best outcome — mutual restraint is. Exact payoff ranking they give:

| Outcome | Prisoner's Dilemma framing | Stag Hunt framing |
|---|---|---|
| Race while rival restrains | Best | 2nd |
| Both restrain | 2nd | **Best** |
| Both race | 3rd | 3rd |
| Restrain while rival races | 4th (worst) | 4th (worst) |

**Why it matters:** in a Prisoner's Dilemma, verification can't remove the temptation to defect. In a Stag Hunt, verification is the whole fix — once each side can confirm the other's restraint, cooperation self-enforces (directly ties to Nash's "self-enforcing agreement" interpretation — see papers_classic.md). Caveat: the two-player framing only holds while frontier capability stays concentrated in the US and China; as more countries reach the frontier it becomes a much harder multi-player coordination problem, and the authors say that window is closing.

### 2. Kaushik Basu, "Game Theory for a Better World" — Project Syndicate, Dec 10 2026
Argues Trump's tariffs and the Iran conflict are self-defeating specifically because they violate a first-year game-theory lesson: **never assume the other player will simply play the role you assigned them.** Same "allocentric, not egocentric" principle from Brandenburger & Nalebuff's HBR paper (see papers_classic.md) — modeling the opponent as passive rather than as a strategic responder.

### 3. US-China trade war, formally modeled
- NPR Planet Money ("The U.S.-China trade war, according to game theory") and a 2026 academic paper (Journal of Economic Analysis, "A Game-Theoretic Analysis of the U.S.-China Trade Dispute") both model the 2024-2026 tariff escalation as a repeated game.
- Consensus across this literature: both sides are playing closer to reactive "tit-for-tat under uncertainty" than any calculated equilibrium strategy — i.e. responsive, not optimized, play.
- Context: Feb 2026 US Supreme Court struck down the legal basis for many 2025 tariffs, prompting new measures under alternative authorities (McKinsey MGI "Geopolitics and the geometry of global trade: 2026 update").

### 4. 2026 AI geopolitics broadly (Atlantic Council, "Eight ways AI will shape geopolitics in 2026")
Frames the AI race as genuinely multipolar (not just US-China): countries pursuing "sovereign AI" strategies, a "battle of AI stacks," and AI-enabled influence operations as an extension of strategic signaling.

---

## The throughline
The Just Security AI-race piece is, almost exactly, Schelling's Cold War logic (the subject of his actual 2005 Nobel lecture, quoted directly in that piece) being re-run in real time with AI labs instead of missile silos. That's a concrete demonstration that the 1950s-2000s canon in papers_classic.md isn't historical curiosity — it is the active vocabulary policymakers are using on this exact news cycle, and the 2026 NBER/Theoretical Economics output shows the academic field is formalizing it in parallel, not lagging behind it.
