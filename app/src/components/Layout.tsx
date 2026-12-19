import { NavLink, Outlet, useNavigate } from "react-router-dom";
import NameGate from "./NameGate";

const NAV_ITEMS = [
  { to: "/", label: "Great Hall", short: "" },
  { to: "/broken-pact", label: "The Broken Pact", short: "I" },
  { to: "/long-supply", label: "The Long Supply", short: "II" },
  { to: "/shared-tides", label: "The Shared Tides", short: "III" },
  { to: "/alliance-accord", label: "The Alliance Accord", short: "IV" },
];

export default function Layout() {
  const navigate = useNavigate();

  return (
    <div className="relative min-h-screen">

      <div className="fixed rounded-full pointer-events-none z-0" style={{ width: 560, height: 560, top: -200, left: -160, background: "var(--gold)", filter: "blur(100px)", opacity: 0.28, animation: "drift1 26s ease-in-out infinite" }} />
      <div className="fixed rounded-full pointer-events-none z-0" style={{ width: 640, height: 640, bottom: -220, right: -180, background: "var(--burgundy)", filter: "blur(100px)", opacity: 0.28, animation: "drift2 32s ease-in-out infinite" }} />
      <div className="fixed rounded-full pointer-events-none z-0" style={{ width: 380, height: 380, top: "42%", left: "50%", background: "var(--cooperate)", filter: "blur(100px)", opacity: 0.07 }} />

      <nav
        className="sticky top-0 z-[100] flex items-center gap-4.5 px-7 py-3.5 border-b"
        style={{ background: "rgba(11,9,7,0.86)", backdropFilter: "blur(14px)", borderColor: "var(--border)" }}
      >
        <button
          type="button"
          onClick={() => navigate("/")}
          className="mr-auto flex items-center gap-2 bg-transparent border-0 cursor-pointer font-bold text-[15px]"
          style={{ fontFamily: "var(--font-head)", color: "var(--text)" }}
        >
          <span className="text-[19px]">&#128081;</span> House of Ledgers
        </button>
        <div className="flex gap-1.5 flex-wrap">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                "whitespace-nowrap rounded-full border px-3.5 py-2 text-[11px] transition-all " +
                (isActive ? "font-bold" : "")
              }
              style={({ isActive }) => ({
                fontFamily: "var(--font-mono)",
                letterSpacing: "0.03em",
                color: isActive ? "#1a1410" : "var(--text-dim)",
                background: isActive ? "var(--gradient)" : "transparent",
                borderColor: isActive ? "transparent" : "var(--border)",
              })}
            >
              {item.short && <span className="hidden sm:inline">{item.short} &middot; </span>}
              {item.label}
            </NavLink>
          ))}
          <NameGate />
        </div>
      </nav>

      <main className="relative z-[1] max-w-[1280px] mx-auto px-6 pt-8 pb-20">
        <Outlet />
      </main>
    </div>
  );
}
