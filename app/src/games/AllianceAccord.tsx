import { useState } from "react";
import { recordScore } from "../lib/ledger";

const MAX_ROUNDS = 8;

type IssueKey = "equity" | "control" | "timeline" | "rnd";
interface Issue { key: IssueKey; label: string; levels: string[] }
const ISSUES: Issue[] = [
  { key: "equity", label: "Equity Retained (Ashford & Co.'s share)", levels: ["Ashford & Co. 50% / Korrath Group 25% / Veyne Industries 25%", "Ashford & Co. 42.5% / Korrath Group 28.75% / Veyne Industries 28.75%", "Ashford & Co. 35% / Korrath Group 32.5% / Veyne Industries 32.5%", "Ashford & Co. 27.5% / Korrath Group 36.25% / Veyne Industries 36.25%", "Ashford & Co. 20% / Korrath Group 40% / Veyne Industries 40%"] },
  { key: "control", label: "Board Control", levels: ["Ashford & Co. controls the board solely", "Ashford & Co. leads, Korrath Group holds a seat", "Joint / rotating board control", "Korrath Group leads, Veyne Industries holds a seat", "Veyne Industries controls the board solely"] },
  { key: "timeline", label: "Lock-Up Period Before Next Funding Round", levels: ["3 months (a rushed lock-up)", "6 months", "9 months", "12 months", "18 months (a generous lock-up)"] },
  { key: "rnd", label: "R&D vs. Growth Spend (engineering vs. go-to-market allocation)", levels: ["40% R&D / 60% Growth", "30% R&D / 70% Growth", "20% R&D / 80% Growth", "10% R&D / 90% Growth", "5% R&D / 95% Growth"] },
];
const ISSUE_KEYS = ISSUES.map((i) => i.key);

type PartyKey = "nova" | "atlas" | "zenith";
interface Party { label: string; hex: string; bestAt1: boolean; weights: Record<IssueKey, number>; reservation: number; impasseValue: number }
const PARTIES: Record<PartyKey, Party> = {
  nova: { label: "Ashford & Co. (You)", hex: "var(--gold)", bestAt1: true, weights: { equity: 20, control: 35, timeline: 20, rnd: 25 }, reservation: 30, impasseValue: 15 },
  atlas: { label: "Korrath Group", hex: "var(--copper)", bestAt1: false, weights: { equity: 30, control: 20, timeline: 30, rnd: 20 }, reservation: 65, impasseValue: 33 },
  zenith: { label: "Veyne Industries", hex: "var(--purple)", bestAt1: false, weights: { equity: 35, control: 10, timeline: 15, rnd: 40 }, reservation: 65, impasseValue: 33 },
};
const AI_PARTIES: Exclude<PartyKey, "nova">[] = ["atlas", "zenith"];

const AI_PAIN_LINES: Record<Exclude<PartyKey, "nova">, Record<IssueKey, string>> = {
  atlas: {
    equity: "This share still doesn't reflect the capital we're committing. We need more equity.",
    control: "We're leading this venture — we need real board representation, not just capital.",
    timeline: "This lock-up is too short. A longer lock-up is how you avoid a messy next round.",
    rnd: "Too much is still going to R&D instead of proving out go-to-market for next quarter.",
  },
  zenith: {
    equity: "Our network is carrying real risk on this venture. The share needs to reflect that.",
    control: "We're comfortable with a lighter hand on the board, honestly — governance isn't our focus.",
    timeline: "We'd like to see a longer lock-up before the next round, but we're not rigid on it.",
    rnd: "There's too much still earmarked for R&D. We'd rather see it spent widening distribution.",
  },
};

type Package = Record<IssueKey, number>;

function fraction(party: Party, level: number): number {
  return party.bestAt1 ? (5 - level) / 4 : (level - 1) / 4;
}

function score(partyKey: PartyKey, pkg: Package): number {
  const party = PARTIES[partyKey];
  let total = 0;
  ISSUE_KEYS.forEach((k) => { total += party.weights[k] * fraction(party, pkg[k]); });
  return total;
}

function maxPossibleTotal(): number {
  let total = 0;
  ISSUES.forEach((issue) => {
    const novaW = PARTIES.nova.weights[issue.key];
    const othersW = PARTIES.atlas.weights[issue.key] + PARTIES.zenith.weights[issue.key];
    const level = novaW > othersW ? 1 : 5;
    (["nova", "atlas", "zenith"] as PartyKey[]).forEach((p) => { total += PARTIES[p].weights[issue.key] * fraction(PARTIES[p], level); });
  });
  return total;
}

function aiCounter(partyKey: Exclude<PartyKey, "nova">, pkg: Package) {
  const party = PARTIES[partyKey];
  let worstIssue: IssueKey = ISSUE_KEYS[0];
  let worstShortfall = -1;
  ISSUE_KEYS.forEach((k) => {
    const shortfall = party.weights[k] * (1 - fraction(party, pkg[k]));
    if (shortfall > worstShortfall) { worstShortfall = shortfall; worstIssue = k; }
  });
  const newPkg: Package = { ...pkg };
  newPkg[worstIssue] = party.bestAt1 ? Math.max(1, pkg[worstIssue] - 1) : Math.min(5, pkg[worstIssue] + 1);

  let concessionIssue: IssueKey | null = null;
  let concessionWeight = Infinity;
  ISSUE_KEYS.forEach((k) => {
    if (k === worstIssue) return;
    if (fraction(party, pkg[k]) >= 0.75 && party.weights[k] < concessionWeight) { concessionWeight = party.weights[k]; concessionIssue = k; }
  });
  if (concessionIssue) {
    const ci = concessionIssue as IssueKey;
    newPkg[ci] = party.bestAt1 ? Math.min(5, pkg[ci] + 1) : Math.max(1, pkg[ci] - 1);
  }
  return { painIssue: worstIssue, concessionIssue, counterPkg: newPkg };
}

function issueShortLabel(key: IssueKey): string {
  return ISSUES.find((i) => i.key === key)!.label.split("(")[0].trim();
}

interface HistoryEntry { round: number; text: string }

export default function AllianceAccord() {
  const [started, setStarted] = useState(false);
  const [round, setRound] = useState(1);
  const [over, setOver] = useState(false);
  const [dealReached, setDealReached] = useState(false);
  const [pkg, setPkg] = useState<Package>({ equity: 3, control: 3, timeline: 3, rnd: 3 });
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [reactions, setReactions] = useState<Partial<Record<string, string | boolean>>>({});
  const [afterSubmit, setAfterSubmit] = useState(false);

  function startGame() {
    setStarted(true);
    setRound(1);
    setOver(false);
    setDealReached(false);
    setPkg({ equity: 3, control: 3, timeline: 3, rnd: 3 });
    setHistory([]);
    setReactions({});
    setAfterSubmit(false);
  }

  function propose() {
    if (over) return;
    const pkgSnapshot = { ...pkg };
    const newReactions: Record<string, string | boolean> = {};
    let allAccept = true;

    AI_PARTIES.forEach((key) => {
      const s = score(key, pkgSnapshot);
      const party = PARTIES[key];
      if (s >= party.reservation) {
        newReactions[key] = `${party.label} accepts this package.`;
        newReactions[key + "Accept"] = true;
      } else {
        allAccept = false;
        const result = aiCounter(key, pkgSnapshot);
        let line = AI_PAIN_LINES[key][result.painIssue];
        if (result.concessionIssue) line += ` In return, we would ease up on ${issueShortLabel(result.concessionIssue)}.`;
        newReactions[key] = line;
      }
    });

    const summaryParts = [`Round ${round}: You proposed ${ISSUES.map((i) => `${i.label.split("(")[0].trim()}=L${pkgSnapshot[i.key]}`).join(", ")}.`];
    AI_PARTIES.forEach((key) => summaryParts.push(`${PARTIES[key].label} — ${newReactions[key]}`));
    setHistory((h) => [{ round, text: summaryParts.join(" ") }, ...h]);
    setReactions(newReactions);
    setAfterSubmit(true);

    if (allAccept) {
      setDealReached(true);
      setOver(true);
      recordScore("The Alliance Accord", Math.round(score("nova", pkgSnapshot)));
    } else {
      const nextRound = round + 1;
      if (nextRound > MAX_ROUNDS) {
        setOver(true);
        recordScore("The Alliance Accord", Math.round(PARTIES.nova.impasseValue));
      } else {
        setRound(nextRound);
      }
    }
  }

  const novaScore = score("nova", pkg);
  const atlasScore = score("atlas", pkg);
  const zenithScore = score("zenith", pkg);
  const totalValue = dealReached ? novaScore + atlasScore + zenithScore : PARTIES.nova.impasseValue + PARTIES.atlas.impasseValue + PARTIES.zenith.impasseValue;
  const maxTotal = maxPossibleTotal();
  const pctOfMax = ((totalValue / maxTotal) * 100).toFixed(0);
  const maxWeight = Math.max(...Object.values(PARTIES.nova.weights));

  return (
    <div className="fade-up">
      <header className="text-center mb-10">
        <div className="inline-block mb-4 rounded-full px-4 py-1.5 border text-[11px] uppercase" style={{ fontFamily: "var(--font-mono)", letterSpacing: "0.16em", color: "var(--text-dim)", background: "linear-gradient(135deg, rgba(224,169,64,0.14), rgba(122,79,160,0.14))", borderColor: "rgba(255,255,255,0.14)" }}>
          Chapter IV &middot; Integrative Bargaining
        </div>
        <h1 className="font-bold m-0 mb-4" style={{ fontFamily: "var(--font-head)", fontSize: "clamp(34px, 6vw, 64px)", lineHeight: 1.02, letterSpacing: "-0.02em", background: "linear-gradient(135deg, var(--gold), var(--purple))", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>
          The Alliance Accord
        </h1>
        <p className="max-w-[620px] mx-auto text-base leading-[1.55]" style={{ color: "var(--text-dim)" }}>
          Broker a three-firm joint venture with Korrath Group and Veyne Industries. No firm can see the others' true
          priorities &mdash; but every counter-offer reveals what they actually value.
        </p>
      </header>

      {!started && (
        <section className="glass p-6 mb-7">
          <h3 className="mb-4" style={{ fontFamily: "var(--font-head)" }}>Your priorities (Ashford &amp; Co.)</h3>
          <div className="space-y-3 mb-6">
            {ISSUES.map((issue) => {
              const val = PARTIES.nova.weights[issue.key];
              return (
                <div key={issue.key} className="flex items-center gap-3 text-sm">
                  <div className="w-48 shrink-0" style={{ color: "var(--text-dim)" }}>{issue.label.split("(")[0].trim()}</div>
                  <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.08)" }}>
                    <div className="h-full" style={{ width: `${(val / maxWeight) * 100}%`, background: "var(--gradient)" }} />
                  </div>
                  <div className="w-8 text-right font-mono">{val}</div>
                </div>
              );
            })}
          </div>
          <button type="button" onClick={startGame} className="w-full py-3.5 rounded-[var(--radius-sm)] border-0 font-bold text-[15px] cursor-pointer" style={{ background: "linear-gradient(135deg, var(--gold), var(--purple))", color: "#1a1410", fontFamily: "var(--font-head)" }}>
            Open the negotiating table &rarr;
          </button>
        </section>
      )}

      {started && (
        <section>
          <div className="text-center text-[13px] mb-5" style={{ fontFamily: "var(--font-mono)", color: "var(--text-dim)" }}>
            {over ? (dealReached ? "Deal reached" : "Negotiation ended in impasse") : <>Round <b style={{ color: "var(--text)" }}>{round}</b> of <b style={{ color: "var(--text)" }}>{MAX_ROUNDS}</b></>}
          </div>

          {over && (
            <div className="text-center p-5 mb-5 rounded-[var(--radius-sm)] border" style={dealReached ? { background: "linear-gradient(135deg, rgba(224,169,64,0.1), rgba(122,79,160,0.1))", borderColor: "var(--border-strong)" } : { background: "rgba(194,59,70,0.1)", borderColor: "rgba(194,59,70,0.4)" }}>
              <h3 style={{ fontFamily: "var(--font-head)" }}>{dealReached ? `Deal reached in round ${round}` : `Impasse — no deal after ${MAX_ROUNDS} rounds`}</h3>
              <p className="text-sm" style={{ color: "var(--text-dim)" }}>{dealReached ? "All three parties accepted the same package." : "Every party walks away with half their BATNA value instead."}</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3 text-left">
                <div><div className="text-xs" style={{ color: "var(--text-dim)" }}>Your score</div><div className="font-mono text-lg">{(dealReached ? novaScore : PARTIES.nova.impasseValue).toFixed(0)} / 100</div></div>
                <div><div className="text-xs" style={{ color: "var(--text-dim)" }}>Total value created</div><div className="font-mono text-lg">{totalValue.toFixed(0)}</div></div>
                <div><div className="text-xs" style={{ color: "var(--text-dim)" }}>Theoretical max total</div><div className="font-mono text-lg">{maxTotal.toFixed(0)}</div></div>
                <div><div className="text-xs" style={{ color: "var(--text-dim)" }}>% of max possible value</div><div className="font-mono text-lg">{pctOfMax}%</div></div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">
                {(["nova", "atlas", "zenith"] as PartyKey[]).map((key) => {
                  const party = PARTIES[key];
                  const s = dealReached ? score(key, pkg) : party.impasseValue;
                  return (
                    <div key={key} className="glass-sm p-3 text-left">
                      <div className="text-sm font-semibold" style={{ color: party.hex }}>{party.label}</div>
                      <div className="text-xs mb-2" style={{ color: "var(--text-dim)" }}>Actual priority weights: {ISSUES.map((i) => `${i.label.split("(")[0].trim()} ${party.weights[i.key]}`).join(", ")}</div>
                      <div className="font-mono text-lg font-semibold" style={{ color: party.hex }}>{s.toFixed(0)} pts</div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            {(["nova", "atlas", "zenith"] as PartyKey[]).map((key) => {
              const party = PARTIES[key];
              const s = score(key, pkg);
              const didAccept = afterSubmit && reactions[key + "Accept"];
              return (
                <div key={key} className="glass p-4" style={{ borderTopColor: party.hex, borderTopWidth: 3, ...(didAccept ? { boxShadow: "0 0 0 1px rgba(95,168,118,0.4)" } : {}) }}>
                  <div className="font-semibold">{party.label}</div>
                  <div className="font-mono text-2xl my-1">{s.toFixed(0)} / 100</div>
                  <div className="text-xs mb-2" style={{ color: "var(--text-faint)" }}>{key === "nova" ? "your BATNA: 30" : `needs ${party.reservation}+ to accept`}</div>
                  <div className="text-xs leading-[1.4]" style={{ color: "var(--text-dim)" }}>
                    {key === "nova" ? "This is your own live score for the package as currently set." : afterSubmit && reactions[key] ? (reactions[key] as string) : `Adjust the package, then propose it to see how ${party.label} reacts.`}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="space-y-4 mb-6">
            {ISSUES.map((issue) => (
              <div key={issue.key} className="glass-sm p-4">
                <div className="flex justify-between mb-2.5">
                  <div className="text-sm font-semibold">{issue.label}</div>
                  <div className="text-xs" style={{ color: "var(--text-faint)" }}>Level {pkg[issue.key]} of 5</div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {issue.levels.map((lv, i) => {
                    const lvl = i + 1;
                    const active = pkg[issue.key] === lvl;
                    return (
                      <div
                        key={lvl}
                        role="button"
                        tabIndex={0}
                        onClick={() => { setPkg({ ...pkg, [issue.key]: lvl }); setAfterSubmit(false); }}
                        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setPkg({ ...pkg, [issue.key]: lvl })}
                        className={"px-3 py-2 rounded-lg border text-xs cursor-pointer flex-1 min-w-[140px]" + (active ? " card-select-pulse" : "")}
                        style={active ? { borderColor: "var(--gold)", background: "rgba(224,169,64,0.12)" } : { borderColor: "var(--border)", background: "rgba(255,255,255,0.02)", color: "var(--text-dim)" }}
                      >
                        {lv}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <button type="button" disabled={over} onClick={propose} className="w-full py-3.5 mb-6 rounded-[var(--radius-sm)] border-0 font-bold text-[15px] cursor-pointer disabled:opacity-40" style={{ background: "linear-gradient(135deg, var(--gold), var(--purple))", color: "#1a1410", fontFamily: "var(--font-head)" }}>
            Propose this package
          </button>

          {history.length > 0 && (
            <div className="glass p-4 mb-8 space-y-2 text-xs" style={{ color: "var(--text-dim)" }}>
              {history.map((h, i) => <div key={i} className="pb-2" style={{ borderBottom: i < history.length - 1 ? "1px solid var(--border)" : undefined }}>{h.text}</div>)}
            </div>
          )}

          <div className="flex gap-3 justify-center mb-8">
            <button type="button" onClick={() => setStarted(false)} className="px-4.5 py-2.5 rounded-[var(--radius-sm)] border text-[13px] cursor-pointer" style={{ borderColor: "var(--border)", color: "var(--text-dim)" }}>Restart negotiation</button>
          </div>
        </section>
      )}
    </div>
  );
}
