import { useNavigate } from "react-router-dom";
import TorchField from "../components/TorchField";

interface Chapter {
  to: string;
  num: string;
  numeral: string;
  emoji: string;
  title: string;
  desc: string;
  tags: string[];
  accent: string;
  glow: string;
}

const CHAPTERS: Chapter[] = [
  {
    to: "/broken-pact",
    num: "Chapter I",
    numeral: "I",
    emoji: "⚔️",
    title: "The Broken Pact",
    desc: "A repeated Prisoner's Dilemma over a shared distribution corridor. Hold the price, or undercut it — against six rival temperaments, in a market where the game might end on a known quarter, or never tell you when the last one falls.",
    tags: ["Repeated games", "Folk Theorem"],
    accent: "var(--gold)",
    glow: "rgba(224,169,64,0.28)",
  },
  {
    to: "/long-supply",
    num: "Chapter II",
    numeral: "II",
    emoji: "🌾",
    title: "The Long Supply",
    desc: "Run Ashford & Co.'s supply chain through a demand surge across four links of command: Retailer, Wholesaler, Distributor, Factory. Each link sees only its own orders and inventory — watch a small, honest change in demand become a wild, expensive swing by the time it reaches the Factory.",
    tags: ["Supply chains", "The Bullwhip Effect"],
    accent: "var(--copper)",
    glow: "rgba(181,106,60,0.28)",
  },
  {
    to: "/shared-tides",
    num: "Chapter III",
    numeral: "III",
    emoji: "🌊",
    title: "The Shared Tides",
    desc: "Four firms, one shared fish stock in the North Strait. No firm owns the water, none pays for depleting it, and none can stop another from fishing. Decide how many boats to send out — and watch what everyone acting rationally does to a commons that belongs to no one.",
    tags: ["Tragedy of the commons", "Common-pool resources"],
    accent: "var(--ocean)",
    glow: "rgba(63,127,176,0.28)",
  },
  {
    to: "/alliance-accord",
    num: "Chapter IV",
    numeral: "IV",
    emoji: "💍",
    title: "The Alliance Accord",
    desc: "Broker a three-firm joint venture with Korrath Group and Veyne Industries. No firm can see the others' true priorities — but every counter-offer reveals what they actually value. Grow the pie before you argue about how to split it.",
    tags: ["Integrative bargaining", "Added value"],
    accent: "var(--purple)",
    glow: "rgba(122,79,160,0.3)",
  },
];

const CONCEPTS = [
  { icon: "♟️", name: "Nash Equilibrium", desc: "No one can do better by switching, given what everyone else is doing." },
  { icon: "🔁", name: "The Folk Theorem", desc: "Repetition — and the shadow of the future — can sustain cooperation an isolated game cannot." },
  { icon: "🐏", name: "The Bullwhip Effect", desc: "Small demand changes amplify wildly as they travel up a supply chain with no shared visibility." },
  { icon: "🏞️", name: "Tragedy of the Commons", desc: "Individually rational extraction destroys a shared resource no one owns." },
];

export default function GreatHall() {
  const navigate = useNavigate();

  return (
    <div>
      <section className="relative text-center pt-11 pb-5 fade-up">
        <TorchField cols={18} rows={4} className="opacity-70" />
        <div className="relative">
          <div className="text-[46px] mb-2.5" style={{ filter: "drop-shadow(0 0 18px rgba(224,169,64,0.35))" }}>
            &#128081;
          </div>
          <div
            className="inline-block mb-4.5 rounded-full px-4 py-1.5 border text-[11px] uppercase"
            style={{
              fontFamily: "var(--font-mono)",
              letterSpacing: "0.16em",
              color: "var(--text-dim)",
              background: "linear-gradient(135deg, rgba(224,169,64,0.14), rgba(156,59,84,0.14))",
              borderColor: "rgba(255,255,255,0.14)",
              boxShadow: "0 0 24px rgba(224,169,64,0.1)",
            }}
          >
            A Game Theory Saga, in the Mold of Game of Thrones
          </div>
          <h1
            className="gradient-text font-black m-0 mb-4.5"
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 400,
              fontSize: "clamp(44px, 8vw, 84px)",
              lineHeight: 1,
              letterSpacing: "-0.01em",
              filter: "drop-shadow(0 0 32px rgba(156,59,84,0.3))",
            }}
          >
            House of Ledgers
          </h1>
          <p className="max-w-[700px] mx-auto text-[17px] leading-[1.55]" style={{ color: "var(--text-dim)" }}>
            Four trials. Four firms. One market to win. Lead Ashford &amp; Co. through a broken pricing pact, a bullwhip-prone
            supply chain, a shared resource under strain, and a joint-venture negotiation — each a classic game-theory
            problem drawn straight from the b-school playbook.
          </p>
          <div className="mt-4 text-xs" style={{ fontFamily: "var(--font-mono)", color: "var(--text-faint)", letterSpacing: "0.05em" }}>
            HOUSE ASHFORD &middot; &ldquo;We Endure, We Profit&rdquo;
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-5.5 my-11">
        {CHAPTERS.map((c) => (
          <div
            key={c.to}
            role="button"
            tabIndex={0}
            onClick={() => navigate(c.to)}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && navigate(c.to)}
            className="group relative overflow-hidden text-left p-7 cursor-pointer border rounded-[var(--radius)] transition-all duration-200 hover:-translate-y-1"
            style={{
              background: "var(--surface)",
              borderColor: "var(--border)",
              borderTopColor: c.accent,
              borderTopWidth: 3,
              backdropFilter: "blur(22px)",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow = `0 16px 40px ${c.glow}`;
              e.currentTarget.style.borderColor = c.accent;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = "";
              e.currentTarget.style.borderColor = "var(--border)";
              e.currentTarget.style.borderTopColor = c.accent;
            }}
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              e.currentTarget.style.setProperty("--mx", `${((e.clientX - rect.left) / rect.width) * 100}%`);
              e.currentTarget.style.setProperty("--my", `${((e.clientY - rect.top) / rect.height) * 100}%`);
            }}
          >
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              style={{
                WebkitMaskImage: "radial-gradient(140px at var(--mx, 50%) var(--my, 50%), black 0%, transparent 100%)",
                maskImage: "radial-gradient(140px at var(--mx, 50%) var(--my, 50%), black 0%, transparent 100%)",
                background: `radial-gradient(140px at var(--mx, 50%) var(--my, 50%), ${c.glow}, transparent 70%)`,
              }}
            >
              <span
                className="select-none font-black"
                style={{ fontFamily: "var(--font-display)", fontSize: 150, color: c.accent, opacity: 0.28, lineHeight: 1 }}
              >
                {c.numeral}
              </span>
            </div>
            <div className="text-[11px] uppercase mb-2.5" style={{ fontFamily: "var(--font-mono)", letterSpacing: "0.12em", color: c.accent }}>
              {c.num}
            </div>
            <div className="text-[30px] mb-2.5">{c.emoji}</div>
            <h2 className="m-0 mb-2.5 text-[22px]" style={{ fontFamily: "var(--font-head)", color: "var(--text)" }}>
              {c.title}
            </h2>
            <p className="m-0 mb-4 text-[13.5px] leading-[1.55]" style={{ color: "var(--text-dim)" }}>
              {c.desc}
            </p>
            <div className="flex gap-2 flex-wrap mb-4.5">
              {c.tags.map((t) => (
                <span
                  key={t}
                  className="rounded-full px-2.5 py-1 text-[10.5px] border"
                  style={{ fontFamily: "var(--font-mono)", background: "rgba(255,255,255,0.04)", borderColor: "var(--border)", color: "var(--text-faint)" }}
                >
                  {t}
                </span>
              ))}
            </div>
            <div className="font-bold text-[13.5px]" style={{ fontFamily: "var(--font-head)", color: c.accent }}>
              Enter the trial &rarr;
            </div>
          </div>
        ))}
      </section>

      <section className="my-12 text-center">
        <h3 className="mb-6.5 text-xl" style={{ fontFamily: "var(--font-head)" }}>
          Core ideas across the saga
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4.5 text-left">
          {CONCEPTS.map((c) => (
            <div key={c.name} className="p-4.5 rounded-[var(--radius-sm)] border" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
              <div className="text-xl mb-2">{c.icon}</div>
              <b className="block text-[13.5px] mb-1.5">{c.name}</b>
              <p className="m-0 text-xs leading-[1.5]" style={{ color: "var(--text-dim)" }}>
                {c.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      <footer className="text-center mt-12 text-[11.5px]" style={{ color: "var(--text-faint)", fontFamily: "var(--font-mono)" }}>
        house of ledgers &mdash; a game theory saga
      </footer>
    </div>
  );
}
