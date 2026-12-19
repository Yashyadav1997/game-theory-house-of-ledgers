import { useMemo, useState } from "react";
import LineChart from "../components/ui/LineChart";
import { playerLine, recordScore } from "../lib/ledger";

const MAX_YEARS = 25;
const PRICE_PER_FISH = 12;
const BOAT_COST = 10;
const MAX_BOATS = 30;

type DifficultyKey = "balanced" | "fragile" | "resilient";
interface DifficultyCfg { name: string; desc: string; K: number; r: number; q: number; collapseAt: number }
const DIFFICULTIES: Record<DifficultyKey, DifficultyCfg> = {
  balanced: { name: "Healthy Market", desc: "K=1000, growth rate 0.35. A healthy but not invincible stock.", K: 1000, r: 0.35, q: 0.01, collapseAt: 15 },
  fragile: { name: "Fragile Market", desc: "K=700, growth rate 0.22. Slower to recover from overfishing — the real-world case of long-lived, slow-breeding species.", K: 700, r: 0.22, q: 0.012, collapseAt: 12 },
  resilient: { name: "Resilient Market", desc: "K=1200, growth rate 0.5. Fast-breeding stock that can absorb more pressure before trouble starts.", K: 1200, r: 0.5, q: 0.009, collapseAt: 15 },
};

type Company = "player" | "aggressive" | "steady" | "sustainable";
const COMPANY_ORDER: Company[] = ["player", "aggressive", "steady", "sustainable"];
const COMPANIES: Record<Company, { label: string; hex: string }> = {
  player: { label: "Ashford & Co.", hex: "var(--gold)" },
  aggressive: { label: "Vrask Capital", hex: "var(--defect)" },
  steady: { label: "Korrath Group", hex: "var(--copper)" },
  sustainable: { label: "Thorne & Co.", hex: "var(--cooperate)" },
};
const COMPANY_NOTES: Record<Exclude<Company, "player">, string> = {
  aggressive: "Always sends out its full fleet, year after year, regardless of the stock's health.",
  steady: "Sends the same fixed number of boats every year, never adjusting to the stock.",
  sustainable: "Takes only half of the stock's own current regrowth — genuine, deliberate restraint.",
};

interface CompanyState { boatsThisRound: number; catchThisRound: number; cumulativeProfit: number; boatsHistory: number[]; catchHistory: number[]; profitHistory: number[] }
interface Engine {
  cfg: DifficultyCfg; round: number; over: boolean; collapsed: boolean;
  stock: number; stockHistory: number[]; companyState: Record<Company, CompanyState>;
}

function growth(stock: number, cfg: DifficultyCfg): number {
  return cfg.r * stock * (1 - stock / cfg.K);
}

function newEngine(difficulty: DifficultyKey): Engine {
  const cfg = DIFFICULTIES[difficulty];
  const companyState = {} as Record<Company, CompanyState>;
  COMPANY_ORDER.forEach((c) => { companyState[c] = { boatsThisRound: 0, catchThisRound: 0, cumulativeProfit: 0, boatsHistory: [], catchHistory: [], profitHistory: [] }; });
  return { cfg, round: 1, over: false, collapsed: false, stock: cfg.K, stockHistory: [cfg.K], companyState };
}

function aiBoats(company: Company, stock: number, cfg: DifficultyCfg): number {
  if (company === "aggressive") return 22;
  if (company === "steady") return 12;
  if (company === "sustainable") {
    const g = growth(stock, cfg);
    const targetCatch = 0.5 * g;
    const boats = targetCatch / (cfg.q * stock || 1);
    return Math.max(0, Math.min(MAX_BOATS, Math.round(boats)));
  }
  return 0;
}

// At stock exactly K (the game's opening state), natural growth is
// mathematically zero -- a pure "half of current regrowth" suggestion would
// degenerate to 0 and look broken, even though the other three companies are
// about to fish regardless. Anticipate their catch (their strategies are
// deterministic given the current stock) so the suggestion reflects the
// stock as it will actually be this year, not the stale pre-season number.
function suggestedPlayerBoats(engine: Engine): number {
  const cfg = engine.cfg;
  let otherDesired = 0;
  (["aggressive", "steady", "sustainable"] as Company[]).forEach((c) => { otherDesired += aiBoats(c, engine.stock, cfg) * cfg.q * engine.stock; });
  const stockAfterOthers = Math.max(0, engine.stock - otherDesired);
  const g = growth(stockAfterOthers, cfg);
  const targetCatch = 0.5 * g;
  const boats = targetCatch / (cfg.q * engine.stock || 1);
  return Math.max(0, Math.min(MAX_BOATS, Math.round(boats)));
}

function processYear(engine: Engine, playerBoats: number) {
  const cfg = engine.cfg;
  const boats = {} as Record<Company, number>;
  COMPANY_ORDER.forEach((c) => { boats[c] = c === "player" ? Math.max(0, Math.min(MAX_BOATS, Math.round(playerBoats || 0))) : aiBoats(c, engine.stock, cfg); });

  const desiredCatch = {} as Record<Company, number>;
  let totalDesired = 0;
  COMPANY_ORDER.forEach((c) => { const d = boats[c] * cfg.q * engine.stock; desiredCatch[c] = d; totalDesired += d; });
  const scale = totalDesired > engine.stock ? engine.stock / totalDesired : 1;

  let totalActualCatch = 0;
  COMPANY_ORDER.forEach((c) => {
    const cs = engine.companyState[c];
    const actual = desiredCatch[c] * scale;
    const profit = actual * PRICE_PER_FISH - boats[c] * BOAT_COST;
    cs.boatsThisRound = boats[c];
    cs.catchThisRound = actual;
    cs.cumulativeProfit += profit;
    cs.boatsHistory.push(boats[c]);
    cs.catchHistory.push(actual);
    cs.profitHistory.push(cs.cumulativeProfit);
    totalActualCatch += actual;
  });

  const postCatchStock = Math.max(0, engine.stock - totalActualCatch);
  const regrowth = growth(postCatchStock, cfg);
  engine.stock = Math.min(cfg.K, Math.max(0, postCatchStock + regrowth));
  engine.stockHistory.push(engine.stock);

  if (engine.stock <= cfg.collapseAt) { engine.collapsed = true; engine.over = true; }
  engine.round += 1;
  if (engine.round > MAX_YEARS) engine.over = true;
}

function stockColor(stock: number, cfg: DifficultyCfg): string {
  const frac = stock / cfg.K;
  if (frac > 0.6) return "#5fa876";
  if (frac > 0.3) return "#e0a940";
  return "#c23b46";
}

export default function SharedTides() {
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyKey>("balanced");
  const [engine, setEngine] = useState<Engine | null>(null);
  const [playerBoats, setPlayerBoats] = useState(0);
  const [, forceTick] = useState(0);

  function startGame() {
    const e = newEngine(selectedDifficulty);
    setEngine(e);
    setPlayerBoats(suggestedPlayerBoats(e));
  }

  function advance() {
    if (!engine || engine.over) return;
    processYear(engine, playerBoats);
    if (!engine.over) setPlayerBoats(suggestedPlayerBoats(engine));
    forceTick((n) => n + 1);
    if (engine.over) {
      const c3Score = Math.max(0, Math.min(100, Math.round(50 + engine.companyState.player.cumulativeProfit / 40)));
      recordScore("The Shared Tides", c3Score);
    }
  }

  const stockSeries = useMemo(() => (engine ? [{ label: "Stock", color: stockColor(engine.stock, engine.cfg), data: engine.stockHistory }] : []), [engine, engine?.round]);
  const profitSeries = useMemo(() => (engine ? COMPANY_ORDER.map((c) => ({ label: COMPANIES[c].label, color: COMPANIES[c].hex.startsWith("var") ? getComputedColor(COMPANIES[c].hex) : COMPANIES[c].hex, data: engine.companyState[c].profitHistory })) : []), [engine, engine?.round]);

  function getComputedColor(cssVar: string): string {
    const map: Record<string, string> = { "var(--gold)": "#e0a940", "var(--defect)": "#c23b46", "var(--copper)": "#b56a3c", "var(--cooperate)": "#5fa876" };
    return map[cssVar] || "#e0a940";
  }

  const totalFish = engine ? COMPANY_ORDER.reduce((a, c) => a + engine.companyState[c].catchHistory.reduce((x, y) => x + y, 0), 0) : 0;
  const c3Score = engine ? Math.max(0, Math.min(100, Math.round(50 + engine.companyState.player.cumulativeProfit / 40))) : 0;

  return (
    <div className="fade-up">
      <header className="text-center mb-10">
        <div className="inline-block mb-4 rounded-full px-4 py-1.5 border text-[11px] uppercase" style={{ fontFamily: "var(--font-mono)", letterSpacing: "0.16em", color: "var(--text-dim)", background: "linear-gradient(135deg, rgba(224,169,64,0.14), rgba(63,127,176,0.14))", borderColor: "rgba(255,255,255,0.14)" }}>
          Chapter III &middot; Common-Pool Resources
        </div>
        <h1 className="font-bold m-0 mb-4" style={{ fontFamily: "var(--font-head)", fontSize: "clamp(34px, 6vw, 64px)", lineHeight: 1.02, letterSpacing: "-0.02em", background: "linear-gradient(135deg, var(--gold), var(--ocean))", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>
          The Shared Tides
        </h1>
        <p className="max-w-[620px] mx-auto text-base leading-[1.55]" style={{ color: "var(--text-dim)" }}>
          Four firms, one shared fish stock in the North Strait. No firm owns the water, none pays for depleting it, and
          none can stop another from fishing.
        </p>
      </header>

      {!engine && (
        <section className="glass p-5.5 mb-7">
          <div className="flex flex-wrap gap-7">
            <div className="flex-1 min-w-[260px]">
              <span className="block mb-3 text-[11px] uppercase" style={{ fontFamily: "var(--font-mono)", letterSpacing: "0.12em", color: "var(--text-faint)" }}>Market conditions</span>
              <div className="grid gap-2.5" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(170px,1fr))" }}>
                {(Object.keys(DIFFICULTIES) as DifficultyKey[]).map((key) => (
                  <div key={key} role="button" tabIndex={0} onClick={() => setSelectedDifficulty(key)} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setSelectedDifficulty(key)}
                    className={"glass-sm p-3 text-left cursor-pointer" + (selectedDifficulty === key ? " card-select-pulse" : "")}
                    style={selectedDifficulty === key ? { borderColor: "var(--ocean)", background: "rgba(63,127,176,0.12)", boxShadow: "0 0 0 1px rgba(63,127,176,0.3)" } : undefined}>
                    <div className="font-semibold text-sm mb-1">{DIFFICULTIES[key].name}</div>
                    <div className="text-xs leading-[1.4]" style={{ color: "var(--text-dim)" }}>{DIFFICULTIES[key].desc}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex-1 min-w-[220px] max-w-[300px]">
              <span className="block mb-3 text-[11px] uppercase" style={{ fontFamily: "var(--font-mono)", letterSpacing: "0.12em", color: "var(--text-faint)" }}>Rival Houses</span>
              <div className="space-y-2 mb-4.5">
                {(["aggressive", "steady", "sustainable"] as Exclude<Company, "player">[]).map((c) => (
                  <div key={c} className="glass-sm p-3" style={{ borderLeftColor: COMPANIES[c].hex, borderLeftWidth: 3 }}>
                    <div className="text-sm font-semibold" style={{ color: COMPANIES[c].hex }}>{COMPANIES[c].label}</div>
                    <div className="text-xs leading-[1.4]" style={{ color: "var(--text-dim)" }}>{COMPANY_NOTES[c]}</div>
                  </div>
                ))}
              </div>
              <button type="button" onClick={startGame} className="w-full py-3.5 rounded-[var(--radius-sm)] border-0 font-bold text-[15px] cursor-pointer" style={{ background: "linear-gradient(135deg, var(--gold), var(--ocean))", color: "#1a1410", fontFamily: "var(--font-head)" }}>
                Set sail &rarr;
              </button>
            </div>
          </div>
        </section>
      )}

      {engine && (
        <section>
          {engine.over && (
            <div className="text-center p-4 mb-4.5 rounded-[var(--radius-sm)] border text-sm" style={engine.collapsed ? { background: "rgba(194,59,70,0.12)", borderColor: "rgba(194,59,70,0.4)" } : { background: "linear-gradient(135deg, rgba(224,169,64,0.1), rgba(63,127,176,0.1))", borderColor: "var(--border-strong)" }}>
              {engine.collapsed ? (
                <><b>The fishery has collapsed</b><div className="mt-1">The shared stock fell to {Math.round(engine.stock)} in year {engine.round - 1} and can no longer support fishing. Every firm loses the resource at once &mdash; including whoever was &ldquo;winning&rdquo; on profit right up to the end.</div></>
              ) : (
                <><b>The fishing season ends</b> &mdash; {MAX_YEARS} years.<div className="mt-1">The fishery survived the full game at a final stock of {Math.round(engine.stock)} / {engine.cfg.K}.</div></>
              )}
              <div className="grid grid-cols-3 gap-3 mt-3 text-left">
                <div><div className="text-xs" style={{ color: "var(--text-dim)" }}>Total fish caught</div><div className="font-mono text-lg">{totalFish.toFixed(0)}</div></div>
                <div><div className="text-xs" style={{ color: "var(--text-dim)" }}>Final stock</div><div className="font-mono text-lg">{Math.round(engine.stock)}</div></div>
                <div><div className="text-xs" style={{ color: "var(--text-dim)" }}>Your fleet score</div><div className="font-mono text-lg">{c3Score}</div></div>
              </div>
              <div className="mt-2.5 text-[13px]" style={{ fontFamily: "var(--font-mono)", color: "var(--text-dim)" }}>{playerLine()}</div>
            </div>
          )}

          <div className="text-center text-[13px] mb-3" style={{ fontFamily: "var(--font-mono)", color: "var(--text-dim)" }}>
            {engine.over ? (engine.collapsed ? <>The fishery collapsed at year <b style={{ color: "var(--text)" }}>{engine.round - 1}</b></> : <>Finished after <b style={{ color: "var(--text)" }}>{MAX_YEARS}</b> years</>) : <>Year <b style={{ color: "var(--text)" }}>{engine.round}</b> of <b style={{ color: "var(--text)" }}>{MAX_YEARS}</b></>}
          </div>

          <div className="glass p-4 mb-5">
            <div className="flex justify-between text-sm mb-2">
              <span style={{ color: "var(--text-dim)" }}>Shared stock</span>
              <span className="font-mono">{Math.round(engine.stock)} / {engine.cfg.K}</span>
            </div>
            <div className="h-3 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.08)" }}>
              <div className="h-full transition-all" style={{ width: `${Math.max(0, Math.min(1, engine.stock / engine.cfg.K)) * 100}%`, background: stockColor(engine.stock, engine.cfg) }} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
            {COMPANY_ORDER.map((c) => {
              const cs = engine.companyState[c];
              const revealed = cs.boatsHistory.length > 0;
              return (
                <div key={c} className="glass p-4" style={{ borderTopColor: COMPANIES[c].hex, borderTopWidth: 3 }}>
                  <div className="font-semibold">{COMPANIES[c].label}</div>
                  <div className="text-xs mb-3" style={{ color: "var(--text-dim)" }}>{c === "player" ? "you choose ships each year" : COMPANY_NOTES[c as Exclude<Company, "player">]}</div>
                  <div className="grid grid-cols-2 gap-2 mb-3 text-xs">
                    <div><div style={{ color: "var(--text-faint)" }}>Ships this year</div><div className="font-mono text-base">{revealed ? cs.boatsThisRound : "–"}</div></div>
                    <div><div style={{ color: "var(--text-faint)" }}>Catch this year</div><div className="font-mono text-base">{revealed ? cs.catchThisRound.toFixed(0) : "–"}</div></div>
                    <div><div style={{ color: "var(--text-faint)" }}>Cumulative profit</div><div className="font-mono text-base" style={cs.cumulativeProfit < 0 ? { color: "var(--defect)" } : { color: "var(--cooperate)" }}>${cs.cumulativeProfit.toFixed(0)}</div></div>
                    <div><div style={{ color: "var(--text-faint)" }}>Fleet cap</div><div className="font-mono text-base">{MAX_BOATS}</div></div>
                  </div>
                  {c === "player" && (
                    <>
                      <label className="block text-xs mb-1" style={{ color: "var(--text-dim)" }}>Ships to deploy this year</label>
                      <input type="number" min={0} max={MAX_BOATS} disabled={engine.over} value={playerBoats}
                        onChange={(e) => setPlayerBoats(parseInt(e.target.value, 10) || 0)}
                        className="w-full px-2 py-1.5 rounded border mb-1.5" style={{ background: "rgba(255,255,255,0.05)", borderColor: "var(--border)", color: "var(--text)", fontFamily: "var(--font-mono)" }} />
                      <div className="text-[10.5px] leading-[1.4]" style={{ color: "var(--text-faint)" }}>
                        Sustainable-yield suggestion: <b>{suggestedPlayerBoats(engine)}</b> &mdash; matches only half the stock's current regrowth. Even following it, the stock may still decline if others overfish.
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>

          <button type="button" disabled={engine.over} onClick={advance} className="w-full py-3.5 mb-5 rounded-[var(--radius-sm)] border-0 font-bold text-[15px] cursor-pointer disabled:opacity-40" style={{ background: "linear-gradient(135deg, var(--gold), var(--ocean))", color: "#1a1410", fontFamily: "var(--font-head)" }}>
            Deploy ships &rarr; Fish this year
          </button>

          <div className="glass p-5 mb-5">
            <div className="text-[13px] mb-3" style={{ color: "var(--text-dim)" }}>Shared stock over time</div>
            <LineChart series={stockSeries} minValOverride={0} showLegend={false} />
          </div>
          <div className="glass p-5 mb-5">
            <div className="text-[13px] mb-3" style={{ color: "var(--text-dim)" }}>Cumulative profit per House</div>
            <LineChart series={profitSeries} />
          </div>

          <div className="flex gap-3 justify-center mb-8">
            <button type="button" onClick={() => setEngine(null)} className="px-4.5 py-2.5 rounded-[var(--radius-sm)] border text-[13px] cursor-pointer" style={{ borderColor: "var(--border)", color: "var(--text-dim)" }}>Change market setup</button>
          </div>
        </section>
      )}
    </div>
  );
}
