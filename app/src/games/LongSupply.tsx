import { useMemo, useState } from "react";
import LineChart from "../components/ui/LineChart";
import { playerLine, recordScore } from "../lib/ledger";

const HOLDING_COST = 0.5;
const BACKLOG_COST = 1.0;
const TARGET_INVENTORY = 12;
const MAX_WEEKS = 20;
const MAX_ORDER = 50;

type Role = "retailer" | "wholesaler" | "distributor" | "factory";
const ROLE_ORDER: Role[] = ["retailer", "wholesaler", "distributor", "factory"];
const ROLE_META: Record<Role, { label: string; hex: string }> = {
  retailer: { label: "Retailer", hex: "var(--gold)" },
  wholesaler: { label: "Wholesaler", hex: "var(--copper)" },
  distributor: { label: "Distributor", hex: "var(--ocean)" },
  factory: { label: "Factory", hex: "var(--defect)" },
};
const DOWNSTREAM_OF: Partial<Record<Role, Role>> = { wholesaler: "retailer", distributor: "wholesaler", factory: "distributor" };

type PatternKey = "classicStep" | "spike" | "steady";
const PATTERNS: Record<PatternKey, { name: string; desc: string }> = {
  classicStep: { name: "The Step Change", desc: "Steady 4 units/week, then permanently jumps to 8/week at week 5 — a demand surge that never lets up. The original MIT scenario." },
  spike: { name: "The Seasonal Spike", desc: "Steady 4 units/week, a two-week holiday spike to 12, then straight back down to 4." },
  steady: { name: "Steady State (control)", desc: "A flat 4 units/week the whole game. Use this to see what “no bullwhip” looks like." },
};

function buildDemand(pattern: PatternKey): number[] {
  const d = new Array(MAX_WEEKS).fill(4);
  if (pattern === "classicStep") {
    for (let i = 4; i < MAX_WEEKS; i++) d[i] = 8;
  } else if (pattern === "spike") {
    d[4] = 12;
    d[5] = 12;
  }
  return d;
}

interface RoleState {
  onHand: number;
  backlog: number;
  shipPipeline: { arriveRound: number; qty: number }[];
  lastOrderPlaced: number;
  cumulativeCost: number;
  orderHistory: number[];
  inventoryHistory: number[];
  costHistory: number[];
  incomingOrderThisRound: number;
}

interface Engine {
  leadTime: number;
  demand: number[];
  round: number;
  over: boolean;
  roleState: Record<Role, RoleState>;
}

function newEngine(pattern: PatternKey, leadTime: number): Engine {
  const demand = buildDemand(pattern);
  const roleState = {} as Record<Role, RoleState>;
  ROLE_ORDER.forEach((r) => {
    const pipeline = [];
    for (let i = 1; i <= leadTime; i++) pipeline.push({ arriveRound: i, qty: 4 });
    roleState[r] = {
      onHand: 12, backlog: 0, shipPipeline: pipeline, lastOrderPlaced: 4,
      cumulativeCost: 0, orderHistory: [], inventoryHistory: [], costHistory: [], incomingOrderThisRound: 0,
    };
  });
  return { leadTime, demand, round: 1, over: false, roleState };
}

function suggestedOrder(engine: Engine, role: Role): number {
  // Naive order-up-to rule: replace what's going out, and close the gap to a
  // target on-hand buffer. Deliberately ignores what's already in transit
  // (the shipping pipeline) -- that omission is exactly what the real
  // literature (Sterman, 1989) identifies as a primary driver of the
  // bullwhip effect, not an implementation shortcut.
  const rs = engine.roleState[role];
  const position = rs.onHand - rs.backlog;
  const gap = TARGET_INVENTORY - position;
  return Math.max(0, Math.round(rs.incomingOrderThisRound + gap));
}

function resolveIncomingForRound(engine: Engine, t: number) {
  const incoming: Record<Role, number> = {
    retailer: engine.demand[t - 1],
    wholesaler: engine.roleState.retailer.lastOrderPlaced,
    distributor: engine.roleState.wholesaler.lastOrderPlaced,
    factory: engine.roleState.distributor.lastOrderPlaced,
  };
  ROLE_ORDER.forEach((r) => {
    const rs = engine.roleState[r];
    let received = 0;
    rs.shipPipeline = rs.shipPipeline.filter((p) => {
      if (p.arriveRound === t) { received += p.qty; return false; }
      return true;
    });
    rs.onHand += received;

    const demandThisRound = incoming[r];
    rs.incomingOrderThisRound = demandThisRound;
    const totalDemand = rs.backlog + demandThisRound;
    const shipped = Math.min(rs.onHand, totalDemand);
    rs.onHand -= shipped;
    rs.backlog = totalDemand - shipped;

    if (r === "retailer") {
      // fulfilled/backlog to end customer tracked implicitly via rs state
    } else {
      const downstream = DOWNSTREAM_OF[r] as Role;
      engine.roleState[downstream].shipPipeline.push({ arriveRound: t + engine.leadTime, qty: shipped });
    }

    const cost = rs.onHand * HOLDING_COST + rs.backlog * BACKLOG_COST;
    rs.cumulativeCost += cost;
    rs.inventoryHistory.push(rs.onHand - rs.backlog);
    rs.costHistory.push(cost);
  });
}

function applyOrdersAndAdvance(engine: Engine, orders: Record<Role, number>): Engine {
  const t = engine.round;
  ROLE_ORDER.forEach((r) => {
    const rs = engine.roleState[r];
    const newOrder = Math.max(0, Math.min(MAX_ORDER, Math.round(orders[r] || 0)));
    rs.orderHistory.push(newOrder);
    rs.lastOrderPlaced = newOrder;
    if (r === "factory") rs.shipPipeline.push({ arriveRound: t + engine.leadTime, qty: newOrder });
  });
  engine.round += 1;
  if (engine.round > MAX_WEEKS) {
    engine.over = true;
  } else {
    resolveIncomingForRound(engine, engine.round);
  }
  return engine;
}

function stdev(arr: number[]): number {
  if (arr.length === 0) return 0;
  const mean = arr.reduce((a, b) => a + b, 0) / arr.length;
  const variance = arr.reduce((a, b) => a + (b - mean) * (b - mean), 0) / arr.length;
  return Math.sqrt(variance);
}

export default function LongSupply() {
  const [selectedPattern, setSelectedPattern] = useState<PatternKey>("classicStep");
  const [selectedLeadTime, setSelectedLeadTime] = useState(2);
  const [engine, setEngine] = useState<Engine | null>(null);
  const [orderInputs, setOrderInputs] = useState<Record<Role, number>>({ retailer: 0, wholesaler: 0, distributor: 0, factory: 0 });
  const [, forceTick] = useState(0);

  function startGame() {
    const e = newEngine(selectedPattern, selectedLeadTime);
    resolveIncomingForRound(e, 1);
    setEngine(e);
    setOrderInputs({
      retailer: suggestedOrder(e, "retailer"),
      wholesaler: suggestedOrder(e, "wholesaler"),
      distributor: suggestedOrder(e, "distributor"),
      factory: suggestedOrder(e, "factory"),
    });
  }

  function advance() {
    if (!engine || engine.over) return;
    applyOrdersAndAdvance(engine, orderInputs);
    if (!engine.over) {
      setOrderInputs({
        retailer: suggestedOrder(engine, "retailer"),
        wholesaler: suggestedOrder(engine, "wholesaler"),
        distributor: suggestedOrder(engine, "distributor"),
        factory: suggestedOrder(engine, "factory"),
      });
    }
    forceTick((n) => n + 1);
    if (engine.over) {
      const totalCost = ROLE_ORDER.reduce((a, r) => a + engine.roleState[r].cumulativeCost, 0);
      const c2Score = Math.max(0, Math.min(100, Math.round(100 / (1 + totalCost / 300))));
      recordScore("The Long Supply", c2Score);
    }
  }

  const orderChart = useMemo(() => {
    if (!engine) return [];
    return ROLE_ORDER.map((r) => ({ label: ROLE_META[r].label, color: ROLE_META[r].hex, data: engine.roleState[r].orderHistory }));
  }, [engine, engine?.round]);
  const invChart = useMemo(() => {
    if (!engine) return [];
    return ROLE_ORDER.map((r) => ({ label: ROLE_META[r].label, color: ROLE_META[r].hex, data: engine.roleState[r].inventoryHistory }));
  }, [engine, engine?.round]);

  const totalCost = engine ? ROLE_ORDER.reduce((a, r) => a + engine.roleState[r].cumulativeCost, 0) : 0;
  const demandStdev = engine ? stdev(engine.demand) : 0;
  const factoryStdev = engine ? stdev(engine.roleState.factory.orderHistory) : 0;
  const amplification = demandStdev > 0 ? factoryStdev / demandStdev : 0;
  const c2Score = Math.max(0, Math.min(100, Math.round(100 / (1 + totalCost / 300))));

  return (
    <div className="fade-up">
      <header className="text-center mb-10">
        <div className="inline-block mb-4 rounded-full px-4 py-1.5 border text-[11px] uppercase" style={{ fontFamily: "var(--font-mono)", letterSpacing: "0.16em", color: "var(--text-dim)", background: "linear-gradient(135deg, rgba(224,169,64,0.14), rgba(181,106,60,0.14))", borderColor: "rgba(255,255,255,0.14)" }}>
          Chapter II &middot; Supply Chains
        </div>
        <h1 className="font-bold m-0 mb-4" style={{ fontFamily: "var(--font-head)", fontSize: "clamp(34px, 6vw, 64px)", lineHeight: 1.02, letterSpacing: "-0.02em", background: "linear-gradient(135deg, var(--gold), var(--copper))", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>
          The Long Supply
        </h1>
        <p className="max-w-[620px] mx-auto text-base leading-[1.55]" style={{ color: "var(--text-dim)" }}>
          Run Ashford &amp; Co.'s supply chain through a demand surge across four links of command: Retailer, Wholesaler,
          Distributor, Factory. Each link sees only its own orders and inventory.
        </p>
      </header>

      {!engine && (
        <section className="glass p-5.5 mb-7">
          <div className="flex flex-wrap gap-7">
            <div className="flex-1 min-w-[260px]">
              <span className="block mb-3 text-[11px] uppercase" style={{ fontFamily: "var(--font-mono)", letterSpacing: "0.12em", color: "var(--text-faint)" }}>Demand pattern</span>
              <div className="grid gap-2.5" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(170px,1fr))" }}>
                {(Object.keys(PATTERNS) as PatternKey[]).map((key) => (
                  <div key={key} role="button" tabIndex={0} onClick={() => setSelectedPattern(key)} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setSelectedPattern(key)}
                    className={"glass-sm p-3 text-left cursor-pointer" + (selectedPattern === key ? " card-select-pulse" : "")}
                    style={selectedPattern === key ? { borderColor: "var(--gold)", background: "linear-gradient(135deg, rgba(224,169,64,0.12), rgba(181,106,60,0.1))", boxShadow: "0 0 0 1px rgba(224,169,64,0.25)" } : undefined}>
                    <div className="font-semibold text-sm mb-1">{PATTERNS[key].name}</div>
                    <div className="text-xs leading-[1.4]" style={{ color: "var(--text-dim)" }}>{PATTERNS[key].desc}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex-1 min-w-[220px] max-w-[280px]">
              <span className="block mb-3 text-[11px] uppercase" style={{ fontFamily: "var(--font-mono)", letterSpacing: "0.12em", color: "var(--text-faint)" }}>Supply-wagon travel time</span>
              <div className="flex gap-2.5 mb-4.5">
                {[1, 2, 3].map((n) => (
                  <button key={n} type="button" onClick={() => setSelectedLeadTime(n)}
                    className={"flex-1 glass-sm py-3 text-sm cursor-pointer" + (selectedLeadTime === n ? " card-select-pulse" : "")}
                    style={selectedLeadTime === n ? { borderColor: "var(--copper)", background: "rgba(181,106,60,0.15)" } : undefined}>
                    {n} {n === 1 ? "week" : "weeks"}
                  </button>
                ))}
              </div>
              <button type="button" onClick={startGame} className="w-full py-3.5 rounded-[var(--radius-sm)] border-0 font-bold text-[15px] cursor-pointer" style={{ background: "linear-gradient(135deg, var(--gold), var(--copper))", color: "#1a1410", fontFamily: "var(--font-head)" }}>
                Begin the campaign &rarr;
              </button>
            </div>
          </div>
        </section>
      )}

      {engine && (
        <section>
          {engine.over && (
            <div className="text-center p-4 mb-4.5 rounded-[var(--radius-sm)] border text-sm" style={{ background: "linear-gradient(135deg, rgba(224,169,64,0.1), rgba(181,106,60,0.1))", borderColor: "var(--border-strong)" }}>
              <b>The supply chain run ends</b> &mdash; {MAX_WEEKS} weeks.
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-3 text-left">
                <div><div className="text-xs" style={{ color: "var(--text-dim)" }}>Total system cost</div><div className="font-mono text-lg">${totalCost.toFixed(0)}</div></div>
                <div><div className="text-xs" style={{ color: "var(--text-dim)" }}>Demand volatility</div><div className="font-mono text-lg">{demandStdev.toFixed(2)}</div></div>
                <div><div className="text-xs" style={{ color: "var(--text-dim)" }}>Factory volatility</div><div className="font-mono text-lg">{factoryStdev.toFixed(2)}</div></div>
                <div><div className="text-xs" style={{ color: "var(--text-dim)" }}>Amplification</div><div className="font-mono text-lg">{amplification.toFixed(1)}x</div></div>
                <div><div className="text-xs" style={{ color: "var(--text-dim)" }}>Efficiency score</div><div className="font-mono text-lg">{c2Score}</div></div>
              </div>
              <div className="mt-2.5 text-[13px]" style={{ fontFamily: "var(--font-mono)", color: "var(--text-dim)" }}>{playerLine()}</div>
            </div>
          )}

          <div className="text-center text-[13px] mb-5" style={{ fontFamily: "var(--font-mono)", color: "var(--text-dim)" }}>
            {engine.over ? <>Finished after <b style={{ color: "var(--text)" }}>{MAX_WEEKS}</b> weeks</> : <>Week <b style={{ color: "var(--text)" }}>{engine.round}</b> of <b style={{ color: "var(--text)" }}>{MAX_WEEKS}</b></>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
            {ROLE_ORDER.map((r) => {
              const rs = engine.roleState[r];
              const incomingLabel = r === "retailer" ? "End-customer demand" : "Incoming order";
              return (
                <div key={r} className="glass p-4" style={{ borderTopColor: ROLE_META[r].hex, borderTopWidth: 3 }}>
                  <div className="font-semibold">{ROLE_META[r].label}</div>
                  <div className="text-xs mb-3" style={{ color: "var(--text-dim)" }}>{r === "factory" ? "the plant, no supplier above" : "orders from the link above it in the chain"}</div>
                  <div className="grid grid-cols-2 gap-2 mb-3 text-xs">
                    <div><div style={{ color: "var(--text-faint)" }}>In store</div><div className="font-mono text-base">{rs.onHand}</div></div>
                    <div><div style={{ color: "var(--text-faint)" }}>Backlog</div><div className="font-mono text-base" style={rs.backlog > 0 ? { color: "var(--defect)" } : undefined}>{rs.backlog}</div></div>
                    <div><div style={{ color: "var(--text-faint)" }}>{incomingLabel}</div><div className="font-mono text-base">{rs.incomingOrderThisRound}</div></div>
                    <div><div style={{ color: "var(--text-faint)" }}>Cumulative cost</div><div className="font-mono text-base">${rs.cumulativeCost.toFixed(0)}</div></div>
                  </div>
                  <label className="block text-xs mb-1" style={{ color: "var(--text-dim)" }}>Your order this week (units)</label>
                  <input
                    type="number" min={0} max={MAX_ORDER} disabled={engine.over}
                    value={orderInputs[r]}
                    onChange={(e) => setOrderInputs({ ...orderInputs, [r]: parseInt(e.target.value, 10) || 0 })}
                    className="w-full px-2 py-1.5 rounded border mb-1.5"
                    style={{ background: "rgba(255,255,255,0.05)", borderColor: "var(--border)", color: "var(--text)", fontFamily: "var(--font-mono)" }}
                  />
                  <div className="text-[10.5px] leading-[1.4]" style={{ color: "var(--text-faint)" }}>
                    Naive order-up-to suggestion: <b>{suggestedOrder(engine, r)}</b> &mdash; following this exactly every week is what causes the bullwhip. (Capped at {MAX_ORDER}/week.)
                  </div>
                </div>
              );
            })}
          </div>

          <button type="button" disabled={engine.over} onClick={advance} className="w-full py-3.5 mb-5 rounded-[var(--radius-sm)] border-0 font-bold text-[15px] cursor-pointer disabled:opacity-40" style={{ background: "linear-gradient(135deg, var(--gold), var(--copper))", color: "#1a1410", fontFamily: "var(--font-head)" }}>
            Send the order &rarr; Advance the week
          </button>

          <div className="glass p-5 mb-5">
            <div className="text-[13px] mb-3" style={{ color: "var(--text-dim)" }}>Orders placed, by week</div>
            <LineChart series={orderChart} />
          </div>
          <div className="glass p-5 mb-5">
            <div className="text-[13px] mb-3" style={{ color: "var(--text-dim)" }}>Net stores position (on-hand minus backlog), by week</div>
            <LineChart series={invChart} minValOverride={0} />
          </div>

          <div className="flex gap-3 justify-center mb-8">
            <button type="button" onClick={() => setEngine(null)} className="px-4.5 py-2.5 rounded-[var(--radius-sm)] border text-[13px] cursor-pointer" style={{ borderColor: "var(--border)", color: "var(--text-dim)" }}>Change campaign setup</button>
          </div>
        </section>
      )}
    </div>
  );
}
