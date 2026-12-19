export interface ChartSeries {
  label: string;
  color: string;
  data: number[];
}

interface LineChartProps {
  series: ChartSeries[];
  height?: number;
  minValOverride?: number;
  showLegend?: boolean;
}

/** Hand-drawn inline SVG line chart — no charting library, matches the House of Ledgers house style. */
export default function LineChart({ series, height = 200, minValOverride, showLegend = true }: LineChartProps) {
  const w = 640;
  const h = height;
  const padL = 36;
  const padR = 10;
  const padT = 10;
  const padB = 20;

  let maxVal = 1;
  series.forEach((s) => s.data.forEach((v) => { if (v > maxVal) maxVal = v; }));
  let minVal = minValOverride !== undefined ? minValOverride : 0;
  series.forEach((s) => s.data.forEach((v) => { if (v < minVal) minVal = v; }));
  const range = maxVal - minVal || 1;
  const n = Math.max(1, series[0]?.data.length ?? 1);
  const xStep = n > 1 ? (w - padL - padR) / (n - 1) : 0;

  const toY = (v: number) => h - padB - ((v - minVal) / range) * (h - padT - padB);
  const toX = (i: number) => padL + i * xStep;

  return (
    <div>
      <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className="w-full block" style={{ height }}>
        {[0.25, 0.5, 0.75, 1].map((f) => {
          const y = padT + f * (h - padT - padB);
          return <line key={f} x1={padL} y1={y} x2={w - padR} y2={y} stroke="rgba(255,255,255,0.06)" strokeWidth={1} />;
        })}
        {minVal < 0 && (
          <line x1={padL} y1={toY(0)} x2={w - padR} y2={toY(0)} stroke="rgba(255,255,255,0.18)" strokeWidth={1} strokeDasharray="4,3" />
        )}
        {series.map((s) =>
          s.data.length === 0 ? null : s.data.length === 1 ? (
            <circle key={s.label} cx={toX(0)} cy={toY(s.data[0])} r={3} fill={s.color} />
          ) : (
            <polyline
              key={s.label}
              points={s.data.map((v, i) => `${toX(i)},${toY(v)}`).join(" ")}
              fill="none"
              stroke={s.color}
              strokeWidth={2.2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ),
        )}
      </svg>
      {showLegend && (
        <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs" style={{ color: "var(--text-dim)" }}>
          {series.map((s) => (
            <div key={s.label} className="flex items-center gap-1.5">
              <span className="inline-block w-2.5 h-2.5 rounded-sm" style={{ background: s.color }} />
              {s.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
