import { useEffect, useRef, useState } from "react";
import { ACCESS_PASSWORD, getPlayerName, setPlayerName } from "../lib/ledger";

export default function NameGate() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);
  const [badgeName, setBadgeName] = useState("");
  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const existing = getPlayerName();
    setBadgeName(existing);
    if (!existing) openModal();
  }, []);

  function openModal() {
    setName(getPlayerName());
    setPassword("");
    setError(false);
    setOpen(true);
    setTimeout(() => nameInputRef.current?.focus(), 30);
  }

  function submit() {
    const trimmedName = name.trim().slice(0, 40);
    if (!trimmedName) {
      nameInputRef.current?.focus();
      return;
    }
    if (password.trim().toLowerCase() !== ACCESS_PASSWORD) {
      setError(true);
      return;
    }
    setError(false);
    setPlayerName(trimmedName);
    setBadgeName(trimmedName);
    setOpen(false);
  }

  return (
    <>
      <button
        type="button"
        onClick={openModal}
        className="shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-[10.5px] cursor-pointer"
        style={{ fontFamily: "var(--font-mono)", color: "var(--text-faint)", borderColor: "var(--border)", background: "var(--bg2)" }}
      >
        {badgeName ? `Playing as ${badgeName}` : "Set your name"}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[1000] flex items-center justify-center p-5"
          style={{ background: "rgba(5,4,3,0.82)", backdropFilter: "blur(6px)" }}
        >
          <div
            className="w-full max-w-[420px] text-center p-8 rounded-[var(--radius)] border"
            style={{ background: "var(--bg2)", borderColor: "var(--border-strong)", boxShadow: "0 20px 60px rgba(0,0,0,0.5)" }}
          >
            <h3 className="gradient-text text-[22px] mb-2.5" style={{ fontFamily: "var(--font-head)" }}>
              Welcome to House of Ledgers
            </h3>
            <p className="text-[13.5px] leading-[1.55] mb-4.5" style={{ color: "var(--text-dim)" }}>
              Enter your name so the Ledger-Keeper can track how you do across each trial. Only you and the Ledger-Keeper will ever see your scores.
            </p>
            <input
              ref={nameInputRef}
              type="text"
              value={name}
              maxLength={40}
              autoComplete="off"
              placeholder="Your name"
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && submit()}
              className="w-full box-border px-3.5 py-3 rounded-[var(--radius-sm)] border mb-3.5 outline-none"
              style={{ background: "rgba(255,255,255,0.05)", borderColor: "var(--border)", color: "var(--text)", fontFamily: "var(--font-body)", fontSize: 15 }}
            />
            <input
              type="password"
              value={password}
              autoComplete="off"
              placeholder="Password"
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && submit()}
              className="w-full box-border px-3.5 py-3 rounded-[var(--radius-sm)] border mb-3.5 outline-none"
              style={{ background: "rgba(255,255,255,0.05)", borderColor: "var(--border)", color: "var(--text)", fontFamily: "var(--font-body)", fontSize: 15 }}
            />
            {error && (
              <p className="text-left text-[12.5px] leading-[1.5] -mt-1.5 mb-3.5" style={{ color: "#ff8a8a" }}>
                That&rsquo;s not the password the Ledger-Keeper gave you.
              </p>
            )}
            <button
              type="button"
              onClick={submit}
              className="w-full py-3.5 rounded-[var(--radius-sm)] font-bold cursor-pointer border-0"
              style={{ background: "var(--gradient)", color: "#1a1410", fontFamily: "var(--font-head)", fontSize: 15 }}
            >
              Continue &rarr;
            </button>
          </div>
        </div>
      )}
    </>
  );
}
