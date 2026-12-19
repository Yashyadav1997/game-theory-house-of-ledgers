import { useEffect, useRef } from "react";

/**
 * A field of small torch-wicks arranged on a grid that flare up as the
 * cursor passes near them — our reinterpretation of Hairline's isometric
 * line-figures-that-answer-the-pointer effect (github.com/lucasmarkes/hairline),
 * reskinned as torches to match House of Ledgers' established torch-light theme.
 * Pure CSS transforms driven by refs, no re-renders per mousemove.
 */
export default function TorchField({ cols = 16, rows = 5, className = "" }: { cols?: number; rows?: number; className?: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const pinRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const positions: { x: number; y: number }[] = [];
    const total = cols * rows;
    for (let i = 0; i < total; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const xFrac = (col + 0.5) / cols;
      const yFrac = (row + 0.5) / rows;
      positions.push({ x: xFrac, y: yFrac });
    }

    let raf = 0;
    let pointer: { x: number; y: number } | null = null;

    function apply() {
      const rect = el!.getBoundingClientRect();
      pinRefs.current.forEach((pin, i) => {
        if (!pin) return;
        const px = positions[i].x * rect.width;
        const py = positions[i].y * rect.height;
        let flare = 0;
        if (pointer) {
          const dx = pointer.x - px;
          const dy = pointer.y - py;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const radius = Math.max(rect.width, rect.height) * 0.22;
          flare = Math.max(0, 1 - dist / radius);
        }
        const scaleY = 1 + flare * 1.6;
        const glow = 0.18 + flare * 0.82;
        pin.style.transform = `scaleY(${scaleY.toFixed(3)})`;
        pin.style.opacity = glow.toFixed(3);
      });
    }

    function onMove(e: PointerEvent) {
      const rect = el!.getBoundingClientRect();
      pointer = { x: e.clientX - rect.left, y: e.clientY - rect.top };
      if (!raf) raf = requestAnimationFrame(() => { apply(); raf = 0; });
    }
    function onLeave() {
      pointer = null;
      if (!raf) raf = requestAnimationFrame(() => { apply(); raf = 0; });
    }

    apply();
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [cols, rows]);

  const cells = [];
  for (let i = 0; i < cols * rows; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    cells.push(
      <div
        key={i}
        ref={(node) => { pinRefs.current[i] = node; }}
        className="absolute rounded-full"
        style={{
          left: `${((col + 0.5) / cols) * 100}%`,
          top: `${((row + 0.5) / rows) * 100}%`,
          width: 3,
          height: 20,
          marginLeft: -1.5,
          marginTop: -10,
          background: "linear-gradient(to top, var(--accent-b), var(--gold))",
          transformOrigin: "bottom center",
          willChange: "transform, opacity",
          transition: "transform 160ms ease-out, opacity 160ms ease-out",
          filter: "blur(0.3px)",
        }}
      />,
    );
  }

  return (
    <div ref={containerRef} className={`absolute inset-0 pointer-events-auto ${className}`} aria-hidden="true">
      {cells}
    </div>
  );
}
