# Game Theory — Classic / Foundational Papers (full-text read, not just abstracts)

## Tier 1 — The foundational canon

### von Neumann & Morgenstern (1944), *Theory of Games and Economic Behavior*
The book that founded the field. Introduces expected-utility theory and cooperative game theory, including vertical-chain/oligopoly analysis that Brandenburger & Stuart (below) build on directly.

### John Nash (1950/1951), "Equilibrium Points in N-Person Games" — PNAS 36(1): 48-49
Read in full (it's 2 pages). Defines an **equilibrium point**: an n-tuple of strategies, one per player, where every player's choice is a best response to everyone else's. Proves existence via Kakutani's fixed-point theorem (Nash: inspired by watching von Neumann use a similar trick in the 1930s).
**Three interpretations worth remembering** (from the PNAS retrospective "The Nash Equilibrium: A Perspective," Holt & Roth):
1. A stable point nobody wants to unilaterally deviate from.
2. The only kind of advice a consultant could give every player simultaneously without someone wanting to ignore it.
3. A **self-enforcing agreement** — needs no outside referee, because following it is each party's own best interest. This is why a Nash equilibrium is the right lens for cartels/contracts: an agreement that ISN'T a Nash equilibrium unravels on its own.

### Reinhard Selten (1965) — subgame-perfect equilibrium
Fixes Nash equilibrium's "incredible threat" problem (a threat that wouldn't actually be carried out). Basis for backward induction — Yale lectures 14-17 and MIT 14.12's "Backward Induction" lecture are built on this.

### John Harsanyi (1967-68) — "Games with Incomplete Information Played by 'Bayesian' Players"
Turns game theory from "everyone knows the payoffs" into "players have private information" — underlies every auction, negotiation, and signaling model used in business.

### George Akerlof (1970), "The Market for 'Lemons': Quality Uncertainty and the Market Mechanism" — QJE 84(3)
Read the model in detail. Mechanism: buyers can't tell good cars from bad, so they'll only pay the *average* price across both qualities. At that price, owners of good cars won't sell (undervalues them) -> they exit -> average quality of what's left falls -> buyers pay even less -> next tier of good sellers exits. **A feedback loop, not a one-time effect** — in the limit the market for quality can disappear even though both sides would gain from trading.
Applies beyond cars: insurance for the elderly (only the sick seek it), credit access in developing countries (lenders can't verify borrower quality).
**Counteracting institutions** (the part people skip): warranties, brand names, franchising/chains, licensing all exist specifically to defeat this unraveling by giving the high-quality side a credible way to prove it.

### Michael Spence (1973), "Job Market Signaling" — QJE 87(3): 355-374
Read the exact model. Two productivity types (1 and 2), education costs `y` for the low type and `y/2` for the high type (cheaper for the genuinely able), employer pays wage 2 above threshold `y*`.
**The punchline most people miss:** education doesn't have to make anyone more productive for this to work — it only has to be *differentially cheaper* for high types to acquire. If the cost structure is right, you get full separation (good types over-invest in a credential purely to prove they're good) even when the credential teaches nothing. Generalizes to any costly, hard-to-fake signal: brand reputations, professional certifications, expensive packaging. Related concept: the "sheepskin effect" — wage jump at a credential threshold, above and beyond the extra year of schooling itself.

### Kreps & Wilson (1982), "Reputation and Imperfect Information" / Milgrom & Roberts (1982), "Predation, Reputation, and Entry Deterrence"
Formalize why incumbents fight entrants irrationally-looking hard, to build a reputation — the game-theoretic basis of competitive deterrence strategy.

### Robert Aumann (1987), "Correlated Equilibrium as an Expression of Bayesian Rationality"
Generalizes Nash equilibrium. Aumann shared the 2005 Nobel with Schelling for this line of work.

**Nobel history cheat sheet:** Nash/Selten/Harsanyi shared 1994 (non-cooperative game theory). Akerlof/Spence/Stiglitz shared 2001 (information economics). Aumann/Schelling shared 2005 (conflict/cooperation analysis). Tirole won 2014 largely for applying game theory to industrial organization.

---

## Tier 2 — Game theory applied directly to business strategy

### Brandenburger & Nalebuff (1995), "The Right Game: Use Game Theory to Shape Strategy" — HBR 73(4): 57-71
**Read in full.** The most practically dense paper of the set, built from real cases:
- **The Value Net:** every business sits among four player types — customers, suppliers, *substitutors* (rivals), and *complementors* (whoever increases your product's value, e.g. software to hardware). Key insight: people wrongly treat substitutors as pure enemies and complementors as pure friends. You can cooperate with a rival (GM's 1992 credit-card case: GM's rebate let Ford AND GM both raise prices — a real win-win) and compete with a complementor (3DO deliberately created competition among its own hardware licensees to drive hardware prices down so its software royalties would sell).
- **PARTS** — the five levers of any game: **P**layers, **A**dded value, **R**ules, **T**actics, **S**cope.
  - Players: Holland Sweetener Co. entering the aspartame market as a 2nd supplier for Coke/Pepsi.
  - Added value: Nintendo deliberately under-supplied the 1988 Christmas market (33M cartridges vs. 45M demand) to lower retailers' added value — "fewer black cards than red" in their card-game metaphor. Softsoap's founder locked up 100M units of pump-supplier capacity to buy an 12-18 month head start.
  - Rules: carbon-dioxide industry's "meet-the-competition clauses" let producers earn MORE than their added value by removing the incentive to undercut. Kiwi Airlines' "judo economics" — stay deliberately small (<=10% share) so incumbents accommodate rather than retaliate.
  - Tactics: Murdoch's NY Post/Daily News price war — "lifting the fog" by running a real price-cut test on Staten Island to prove credibility, versus "maintaining the fog" in an investment-bank fee negotiation (a %-fee + guaranteed floor works because both sides keep differing private valuations).
  - Scope: Sega letting Nintendo keep the 8-bit market uncontested while establishing the 16-bit market alone — linking games across time.
- Sharpest line: **"successful business strategy is about actively shaping the game you play, not just playing the game you find."**

### Brandenburger & Stuart (1996), "Value-Based Business Strategy" — J. Economics & Management Strategy 5(1): 5-24
**Read in full.** The rigorous backbone under the HBR piece, built on cooperative game theory's "core."
- **Value created** = buyer's willingness-to-pay minus supplier's opportunity cost (defined via a thought experiment, not actual prices, since prices are the OUTPUT of bargaining).
- **Added value of a player** = value created by everyone, minus value created by everyone except that player.
- **The theorem that matters:** under "unrestricted bargaining" (everyone actively seeks all profitable deals), no player can capture more value than their own added value — a hard ceiling. Corollary: if you have identical competitors on even ONE side of your market (just buyers, or just suppliers — not both), your added value is mathematically zero, no matter how good your product is.
- **Four value-based strategies** (the only four ways to escape zero added value): raise buyers' willingness-to-pay for you / lower it for rivals / lower suppliers' opportunity cost of serving you / raise it for rivals.
- Rigorous alternative/complement to Porter's Five Forces — same vertical-chain picture, but with an actual proof instead of a qualitative framework.

### Jean Tirole, *The Theory of Industrial Organization* (1988, MIT Press)
The book that turned game theory into the standard toolkit for competition, pricing, and entry-deterrence analysis. Tirole won the 2014 Nobel largely for this body of work.

### Myerson & Satterthwaite (1983), "Efficient Mechanisms for Bilateral Trading"
Foundational to negotiation/bargaining theory: explains why some deals that would create value still can't be reached under private information. Directly relevant to the PON negotiation simulations.

### Camerer (2003), *Behavioral Game Theory: Experiments in Strategic Interaction*
The bridge between "what rational-player theory predicts" and "what real executives/negotiators actually do" — the kind of lab experiments MobLab now runs live.

---

## If reading only three
Nash (1950) for the mathematical core, Akerlof (1970) for information economics, Brandenburger & Nalebuff (1995) for the direct business translation. That trio covers the conceptual spine of the Yale/MIT courses and the executive simulations in simulations.md.
