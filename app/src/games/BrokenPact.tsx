import { useMemo, useRef, useState } from "react";
import LineChart from "../components/ui/LineChart";
import { playerLine, recordScore } from "../lib/ledger";

type Move = "C" | "D";
interface Round { you: Move; opp: Move; youPay: number; oppPay: number }

const STRATEGIES: Record<string, { name: string; desc: string; fn: (history: Round[]) => Move }> = {
  allCoop: {
    name: "Thorne & Co. — The Honor-Bound",
    desc: "Never undercuts, quarter after quarter, no matter the provocation. The firm that never joins a price war.",
    fn: () => "C",
  },
  allDefect: {
    name: "Vrask Capital — The Oathbreakers",
    desc: "Undercuts price every quarter without fail. Exploits any trust relentlessly.",
    fn: () => "D",
  },
  titForTat: {
    name: "Korrath Group — The Mirror",
    desc: "Holds price first, then mirrors your last move exactly. Famously hard to outplay.",
    fn: (h) => (h.length === 0 ? "C" : h[h.length - 1].you),
  },
  grim: {
    name: "Drammon Partners — The Unforgiving",
    desc: "Holds price until you undercut once, then undercuts forever after. No second chances.",
    fn: (h) => (h.some((r) => r.you === "D") ? "D" : "C"),
  },
  random: {
    name: "The Freelancers — Independent Operators",
    desc: "No parent company and no pattern. Some quarters they undercut, some they don't — nobody knows why.",
    fn: () => (Math.random() < 0.5 ? "C" : "D"),
  },
  titFor2Tats: {
    name: "Veyne Industries — The Patient",
    desc: "Only retaliates after you undercut twice running. More forgiving than Korrath Group's mirror.",
    fn: (h) => {
      if (h.length < 2) return "C";
      const last = h[h.length - 1];
      const prev = h[h.length - 2];
      return last.you === "D" && prev.you === "D" ? "D" : "C";
    },
  },
};

const PAYOFFS: Record<string, [number, number]> = { CC: [3, 3], CD: [0, 5], DC: [5, 0], DD: [1, 1] };

const FLAVOR: Record<string, string[]> = {
  CC: [
    "Both firms held price. The market stays calm, and both P&Ls stay healthy.",
    "Trust held, for now — both finance teams can breathe easy.",
    "Neither firm reached for the easy margin grab. Both quarters thank them for it.",
  ],
  CD: [
    "You held price. They undercut you without warning.",
    "An old pricing trick: you played it steady, they didn't.",
    "That's the risk of discipline: it only works if both sides keep their word.",
  ],
  DC: [
    "You undercut while they held firm: the market share is yours this quarter, at their expense.",
    "A short-term windfall. Not exactly collegial, but the P&L looks great.",
    "They held price. You didn't return the favor.",
  ],
  DD: [
    "Mutual undercutting, the one-shot Nash equilibrium. Nobody actually wins — just two margins on fire.",
    "Fear of being undercut bred more undercutting. This is what a broken pricing agreement produces.",
    "Both of you protected your share, and both of you lost the margin.",
  ],
};

type Mode = "fixed" | "unknown";
interface GameState {
  history: Round[];
  youScore: number;
  oppScore: number;
  round: number;
  strategy: string;
  mode: Mode;
  maxRounds: number | null;
  over: boolean;
}

export default function BrokenPact() {
  const [selectedStrategy, setSelectedStrategy] = useState("titForTat");
  const [selectedMode, setSelectedMode] = useState<Mode>("fixed");
  const [state, setState] = useState<GameState | null>(null);
  const [flavorText, setFlavorText] = useState("Decide this quarter's move: will you hold price, or undercut it?");
  const [hitCell, setHitCell] = useState<string | null>(null);
  const historyStripRef = useRef<HTMLDivElement>(null);

  function startGame() {
    setState({
      history: [],
      youScore: 0,
      oppScore: 0,
      round: 1,
      strategy: selectedStrategy,
      mode: selectedMode,
      maxRounds: selectedMode === "fixed" ? 10 : null,
      over: false,
    });
    setFlavorText("Decide this quarter's move: will you hold price, or undercut it?");
    setHitCell(null);
  }

  function playRound(youMove: Move) {
    if (!state || state.over) return;
    const oppMove = STRATEGIES[state.strategy].fn(state.history);
    const key = youMove + oppMove;
    const [youPay, oppPay] = PAYOFFS[key];
    const newHistory = [...state.history, { you: youMove, opp: oppMove, youPay, oppPay }];
    const youScore = state.youScore + youPay;
    const oppScore = state.oppScore + oppPay;

    setHitCell(key);
    setTimeout(() => setHitCell(null), 260);
    const lines = FLAVOR[key];
    setFlavorText(lines[Math.floor(Math.random() * lines.length)]);
    setTimeout(() => historyStripRef.current && (historyStripRef.current.scrollLeft = historyStripRef.current.scrollWidth), 0);

    let continues: boolean;
    if (state.mode === "fixed") {
      continues = state.round < (state.maxRounds as number);
    } else {
      // Guarantee a minimum run before any chance of ending: a 12%-per-round
      // chance of stopping from round 1 means the "shadow of the future" the
      // theory section promises could vanish after a single round, which
      // defeats the point of this mode. Players are never told the floor
      // exists, same as a real indefinitely-repeated game.
      const MIN_ROUNDS_UNKNOWN = 8;
      const p = 0.88;
      continues = state.round < 40 && (state.round < MIN_ROUNDS_UNKNOWN || Math.random() < p);
    }

    if (continues) {
      setState({ ...state, history: newHistory, youScore, oppScore, round: state.round + 1 });
    } else {
      const over = { ...state, history: newHistory, youScore, oppScore, over: true };
      setState(over);
      const myScore = Math.max(0, Math.min(200, Math.round((youScore / (newHistory.length * 3)) * 100)));
      recordScore("The Broken Pact", myScore);
    }
  }

  const chartSeries = useMemo(() => {
    if (!state || state.history.length === 0) return [];
    let youCum = 0;
    let oppCum = 0;
    const youData: number[] = [];
    const oppData: number[] = [];
    state.history.forEach((r) => {
      youCum += r.youPay;
      oppCum += r.oppPay;
      youData.push(youCum);
      oppData.push(oppCum);
    });
    return [
      { label: "Ashford & Co.", color: "var(--cooperate)", data: youData },
      { label: "Rival Firm", color: "var(--defect)", data: oppData },
    ];
  }, [state]);

  let verdict = "";
  let myScore = 0;
  if (state?.over) {
    if (state.youScore > state.oppScore) verdict = "Ashford & Co. came out ahead.";
    else if (state.youScore < state.oppScore) verdict = "The rival firm came out ahead.";
    else verdict = "A dead heat — holding and undercutting alike, in the end.";
    myScore = Math.max(0, Math.min(200, Math.round((state.youScore / (state.history.length * 3)) * 100)));
  }

  return (
    <div className="fade-up">
      <header className="text-center mb-10">
        <div
          className="inline-block mb-4 rounded-full px-4 py-1.5 border text-[11px] uppercase"
          style={{ fontFamily: "var(--font-mono)", letterSpacing: "0.16em", color: "var(--text-dim)", background: "linear-gradient(135deg, rgba(224,169,64,0.14), rgba(156,59,84,0.14))", borderColor: "rgba(255,255,255,0.14)" }}
        >
          Chapter I &middot; Repeated Games
        </div>
        <h1 className="gradient-text font-bold m-0 mb-4" style={{ fontFamily: "var(--font-head)", fontSize: "clamp(34px, 6vw, 64px)", lineHeight: 1.02, letterSpacing: "-0.02em" }}>
          The Broken Pact
        </h1>
        <p className="max-w-[560px] mx-auto text-base leading-[1.55]" style={{ color: "var(--text-dim)" }}>
          You run Ashford &amp; Co., sharing a pricing agreement with a rival firm in the same market. Play quarter after
          quarter against a chosen rival's temperament. Watch what holding price is actually worth — and what happens to
          it when both firms know exactly when the agreement ends.
        </p>
      </header>

      {!state && (
        <section className="glass p-5.5 mb-7">
          <div className="flex flex-wrap gap-7">
            <div className="flex-1 min-w-[260px]">
              <span className="block mb-3 text-[11px] uppercase" style={{ fontFamily: "var(--font-mono)", letterSpacing: "0.12em", color: "var(--text-faint)" }}>
                Choose your rival firm
              </span>
              <div className="grid gap-2.5" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(150px,1fr))" }}>
                {Object.entries(STRATEGIES).map(([key, s]) => (
                  <div
                    key={key}
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedStrategy(key)}
                    onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setSelectedStrategy(key)}
                    className={"glass-sm p-3 text-left cursor-pointer transition-all hover:-translate-y-0.5" + (selectedStrategy === key ? " card-select-pulse" : "")}
                    style={selectedStrategy === key ? { borderColor: "var(--gold)", background: "linear-gradient(135deg, rgba(224,169,64,0.12), rgba(156,59,84,0.1))", boxShadow: "0 0 0 1px rgba(224,169,64,0.25)" } : undefined}
                  >
                    <div className="font-semibold text-sm mb-1">{s.name}</div>
                    <div className="text-xs leading-[1.4]" style={{ color: "var(--text-dim)" }}>{s.desc}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex-1 min-w-[260px] max-w-[320px]">
              <span className="block mb-3 text-[11px] uppercase" style={{ fontFamily: "var(--font-mono)", letterSpacing: "0.12em", color: "var(--text-faint)" }}>
                Length of the agreement
              </span>
              <div className="flex gap-2.5">
                {(["fixed", "unknown"] as Mode[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setSelectedMode(m)}
                    className={"flex-1 glass-sm p-3.5 text-left text-[13px] font-semibold cursor-pointer" + (selectedMode === m ? " card-select-pulse" : "")}
                    style={{ color: "var(--text)", fontFamily: "var(--font-body)", ...(selectedMode === m ? { borderColor: "var(--burgundy)", background: "linear-gradient(135deg, rgba(156,59,84,0.14), rgba(224,169,64,0.08))", boxShadow: "0 0 0 1px rgba(156,59,84,0.3)" } : {}) }}
                  >
                    {m === "fixed" ? "Fixed — 10 quarters" : "Unknown length"}
                    <div className="font-normal text-[11.5px] mt-1" style={{ color: "var(--text-dim)" }}>
                      {m === "fixed" ? "Both firms know exactly when the agreement ends." : "Ends without warning. Neither firm knows when."}
                    </div>
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={startGame}
                className="mt-4.5 w-full py-3.5 rounded-[var(--radius-sm)] border-0 font-bold text-[15px] cursor-pointer"
                style={{ background: "var(--gradient)", color: "#0a0b10", fontFamily: "var(--font-head)" }}
              >
                Open quarter one &rarr;
              </button>
            </div>
          </div>
        </section>
      )}

      {state && (
        <section className="fade-up">
          {state.over && (
            <div className="text-center p-4 mb-4.5 rounded-[var(--radius-sm)] border text-sm" style={{ background: "linear-gradient(135deg, rgba(224,169,64,0.1), rgba(156,59,84,0.1))", borderColor: "var(--border-strong)" }}>
              <b>The agreement is settled</b> after {state.history.length} quarters. Final tally: Ashford &amp; Co. banked
              ${state.youScore}M, the rival firm banked ${state.oppScore}M. {verdict}
              <div className="mt-2.5 text-[13px]" style={{ fontFamily: "var(--font-mono)", color: "var(--text-dim)" }}>
                {playerLine()}Your score (vs. mutual-cooperation benchmark): <b style={{ color: "var(--text)" }}>{myScore}</b>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4 mb-5">
            <div className="glass px-5.5 py-5">
              <div className="text-[11px] uppercase mb-2" style={{ fontFamily: "var(--font-mono)", letterSpacing: "0.12em", color: "var(--cooperate)" }}>Ashford &amp; Co.</div>
              <div className="font-semibold text-[40px] leading-none" style={{ fontFamily: "var(--font-mono)" }}>{state.youScore}</div>
              <div className="mt-1.5 text-xs" style={{ color: "var(--text-dim)" }}>&ldquo;We Endure, We Profit&rdquo;</div>
            </div>
            <div className="glass px-5.5 py-5">
              <div className="text-[11px] uppercase mb-2" style={{ fontFamily: "var(--font-mono)", letterSpacing: "0.12em", color: "var(--defect)" }}>Rival Firm</div>
              <div className="font-semibold text-[40px] leading-none" style={{ fontFamily: "var(--font-mono)" }}>{state.oppScore}</div>
              <div className="mt-1.5 text-xs" style={{ color: "var(--text-dim)" }}>{STRATEGIES[state.strategy].name}</div>
            </div>
          </div>

          <div className="text-center text-[13px] mb-5" style={{ fontFamily: "var(--font-mono)", color: "var(--text-dim)" }}>
            {state.mode === "fixed" ? (
              <>Quarter <b style={{ color: "var(--text)" }}>{state.round}</b> of <b style={{ color: "var(--text)" }}>{state.maxRounds}</b></>
            ) : (
              <>Quarter <b style={{ color: "var(--text)" }}>{state.round}</b> <span className="opacity-60">(the agreement's end is unknown)</span></>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-5 mb-5">
            <div className="glass p-5">
              <div className="text-[13px] text-center mb-3.5" style={{ color: "var(--text-dim)" }}>Quarterly payoff matrix (you, rival), $M</div>
              <div className="grid gap-1 text-xs" style={{ gridTemplateColumns: "auto 1fr 1fr", gridTemplateRows: "auto 1fr 1fr" }}>
                <div />
                <div className="flex items-center justify-center p-1 text-[11px]" style={{ fontFamily: "var(--font-mono)", color: "var(--text-faint)" }}>Rival: Hold</div>
                <div className="flex items-center justify-center p-1 text-[11px]" style={{ fontFamily: "var(--font-mono)", color: "var(--text-faint)" }}>Rival: Undercut</div>
                <div className="flex items-center justify-center p-1 text-[11px]" style={{ fontFamily: "var(--font-mono)", color: "var(--text-faint)" }}>You: Hold</div>
                {(["CC", "CD"] as const).map((k) => (
                  <div key={k} className="rounded-lg text-center p-2.5 border" style={{ background: "rgba(255,255,255,0.03)", borderColor: "var(--border)", ...(hitCell === k ? { borderColor: "var(--gold)", background: "linear-gradient(135deg, rgba(224,169,64,0.15), rgba(156,59,84,0.12))", boxShadow: "0 0 0 1px rgba(224,169,64,0.3)" } : {}) }}>
                    <span style={{ color: "var(--cooperate)", fontFamily: "var(--font-mono)", fontWeight: 600 }}>{PAYOFFS[k][0]}</span> , <span style={{ color: "var(--defect)", fontFamily: "var(--font-mono)", fontWeight: 600 }}>{PAYOFFS[k][1]}</span>
                  </div>
                ))}
                <div className="flex items-center justify-center p-1 text-[11px]" style={{ fontFamily: "var(--font-mono)", color: "var(--text-faint)" }}>You: Undercut</div>
                {(["DC", "DD"] as const).map((k) => (
                  <div key={k} className="rounded-lg text-center p-2.5 border" style={{ background: "rgba(255,255,255,0.03)", borderColor: "var(--border)", ...(hitCell === k ? { borderColor: "var(--gold)", background: "linear-gradient(135deg, rgba(224,169,64,0.15), rgba(156,59,84,0.12))", boxShadow: "0 0 0 1px rgba(224,169,64,0.3)" } : {}) }}>
                    <span style={{ color: "var(--cooperate)", fontFamily: "var(--font-mono)", fontWeight: 600 }}>{PAYOFFS[k][0]}</span> , <span style={{ color: "var(--defect)", fontFamily: "var(--font-mono)", fontWeight: 600 }}>{PAYOFFS[k][1]}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass p-6 flex flex-col">
              <div className="min-h-12 text-[15px] leading-[1.5] mb-5.5 p-3.5 rounded-[var(--radius-sm)] border" style={{ background: "rgba(255,255,255,0.03)", borderColor: "var(--border)" }}>
                {flavorText}
              </div>
              <div className="flex gap-3.5 mt-auto">
                <button
                  type="button"
                  disabled={state.over}
                  onClick={() => playRound("C")}
                  className="flex-1 p-5 rounded-[var(--radius-sm)] border font-semibold text-[17px] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed transition-all hover:-translate-y-0.5"
                  style={{ background: "var(--surface)", borderColor: "var(--border)", color: "var(--text)", fontFamily: "var(--font-head)" }}
                >
                  <span className="block text-[22px] mb-1.5">&#129309;</span> Hold Price
                </button>
                <button
                  type="button"
                  disabled={state.over}
                  onClick={() => playRound("D")}
                  className="flex-1 p-5 rounded-[var(--radius-sm)] border font-semibold text-[17px] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed transition-all hover:-translate-y-0.5"
                  style={{ background: "var(--surface)", borderColor: "var(--border)", color: "var(--text)", fontFamily: "var(--font-head)" }}
                >
                  <span className="block text-[22px] mb-1.5">&#9876;&#65039;</span> Undercut Price
                </button>
              </div>
            </div>
          </div>

          <div className="glass p-5 mb-5">
            <div className="text-[13px] mb-3" style={{ color: "var(--text-dim)" }}>Cumulative profit ($M), by quarter</div>
            <LineChart series={chartSeries} height={160} showLegend={false} />
          </div>

          <div className="glass px-5 py-4.5 mb-5">
            <div className="text-[13px] mb-3" style={{ color: "var(--text-dim)" }}>Quarter-by-quarter history</div>
            <div ref={historyStripRef} className="flex gap-1.5 overflow-x-auto pb-1.5">
              {state.history.map((r, i) => (
                <div key={i} className="pop flex-none w-10 text-center" style={{ fontFamily: "var(--font-mono)" }}>
                  <div className="w-[34px] h-[34px] rounded-[9px] flex items-center justify-center text-[15px] mb-0.5 border" style={r.you === "C" ? { background: "var(--cooperate-dim)", color: "var(--cooperate)", borderColor: "rgba(95,168,118,0.4)" } : { background: "var(--defect-dim)", color: "var(--defect)", borderColor: "rgba(194,59,70,0.4)" }}>
                    {r.you === "C" ? "\u{1F91D}" : "⚔️"}
                  </div>
                  <div className="w-[34px] h-[34px] rounded-[9px] flex items-center justify-center text-[15px] mb-0.5 border" style={r.opp === "C" ? { background: "var(--cooperate-dim)", color: "var(--cooperate)", borderColor: "rgba(95,168,118,0.4)" } : { background: "var(--defect-dim)", color: "var(--defect)", borderColor: "rgba(194,59,70,0.4)" }}>
                    {r.opp === "C" ? "\u{1F91D}" : "⚔️"}
                  </div>
                  <div className="text-[9px]" style={{ color: "var(--text-faint)" }}>{i + 1}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-3 justify-center mb-8">
            <button type="button" onClick={startGame} className="px-4.5 py-2.5 rounded-[var(--radius-sm)] border text-[13px] cursor-pointer" style={{ borderColor: "var(--border)", color: "var(--text-dim)", background: "transparent" }}>New agreement</button>
            <button type="button" onClick={() => setState(null)} className="px-4.5 py-2.5 rounded-[var(--radius-sm)] border text-[13px] cursor-pointer" style={{ borderColor: "var(--border)", color: "var(--text-dim)", background: "transparent" }}>Change rival firm / term</button>
          </div>

          <details className="glass p-5">
            <summary className="cursor-pointer font-semibold text-sm" style={{ fontFamily: "var(--font-head)" }}>Why this matters &mdash; the theory behind the agreement</summary>
            <div className="mt-3.5 text-[13.5px] leading-[1.65] space-y-2.5" style={{ color: "var(--text-dim)" }}>
              <p><b style={{ color: "var(--text)" }}>Holding price is the best joint outcome for both firms (3,3), but undercutting is each firm's dominant move in any single quarter</b> &mdash; whatever the rival firm does, undercutting price grabs more profit this quarter. Played once, two rational firms both undercut and get (1,1), worse off than if they'd both held price. That's the classic pricing dilemma every duopoly faces.</p>
              <p><b style={{ color: "var(--text)" }}>Fixed, known length:</b> if both firms know the agreement ends in 10 quarters, backward induction unravels trust completely. In the last quarter &mdash; with no future quarter to protect &mdash; the dominant move is to undercut for everything the market carries. Knowing that, the second-to-last quarter is effectively the last one that matters, so undercut there too. The logic chains all the way back to quarter 1. (Dixit, Skeath &amp; Reiley, <i>Games of Strategy</i>; Yale's Open Courses, ECON 159, lectures 21-24.)</p>
              <p><b style={{ color: "var(--text)" }}>Unknown length:</b> when neither firm knows which quarter is its last, every quarter might not be the last one. There's always a shadow of the future. That's enough to sustain mutual trust as an equilibrium, if the chance of the agreement continuing is high enough. This is the core idea behind the Folk Theorem (Fudenberg &amp; Maskin, 1986; MIT 14.12, lecture 14, &ldquo;Implicit Collusion&rdquo;) &mdash; and it's a big part of why long-standing price discipline between rival firms holds even without a written contract to enforce it. See also Robert Axelrod's <i>The Evolution of Cooperation</i> (1984) and Dixit &amp; Nalebuff's <i>The Art of Strategy</i>.</p>
              <p>Try beating <b style={{ color: "var(--text)" }}>Korrath Group's Mirror</b> in both modes &mdash; it's famously hard to beat, and which mode you're in changes what &ldquo;beating it&rdquo; even means.</p>
            </div>
          </details>
        </section>
      )}
    </div>
  );
}
