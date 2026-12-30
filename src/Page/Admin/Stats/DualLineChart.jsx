import { useId, useState } from "react";

/**
 * Interactive dual-series SVG line chart (Views + Unique Visitors) with
 * crosshair tooltip inspired by GA4 & Google Search Console.
 */
export default function DualLineChart({
  data = [],
  formatLabel,
  primaryColor = "#615FFF",
  secondaryColor = "#00D5BE",
  primaryLabel = "Views",
  secondaryLabel = "Unique",
  showSecondary = true,
  height = 220,
}) {
  const g1 = useId();
  const g2 = useId();
  const [hoverIdx, setHoverIdx] = useState(null);

  const width = 760;
  const padL = 36;
  const padR = 18;
  const padT = 18;
  const padB = 26;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const safeData = Array.isArray(data) ? data : [];
  const maxVal = Math.max(
    1,
    ...safeData.flatMap((d) => [
      Number(d?.value) || 0,
      showSecondary ? Number(d?.secondary) || 0 : 0,
    ]),
  );

  // Nice rounded ceiling for Y-axis grid
  const yMax =
    maxVal <= 4 ? 4 : maxVal <= 10 ? 10 : Math.ceil(maxVal / 5) * 5;

  const points = safeData.map((d, i) => {
    const x =
      safeData.length > 1
        ? padL + (i / (safeData.length - 1)) * plotW
        : padL + plotW / 2;
    const v1 = Number(d?.value) || 0;
    const v2 = Number(d?.secondary) || 0;
    return {
      x,
      y1: padT + plotH - (v1 / yMax) * plotH,
      y2: padT + plotH - (v2 / yMax) * plotH,
      v1,
      v2,
      label: d?.label || "",
    };
  });

  const makeLine = (key) =>
    points
      .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p[key].toFixed(1)}`)
      .join(" ");

  const makeArea = (key) =>
    points.length > 0
      ? `${makeLine(key)} L ${points[points.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`
      : "";

  const hovered = hoverIdx !== null && points[hoverIdx] ? points[hoverIdx] : null;
  const labelStep = Math.max(1, Math.ceil(points.length / 7));

  if (!points.length) {
    return (
      <p className="text-[11px] text-[#68768C] py-12 text-center">
        // no data for this range yet
      </p>
    );
  }

  const handlePointer = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width) return;
    const relX = ((e.clientX - rect.left) / rect.width) * width;
    let best = 0;
    let bestDist = Infinity;
    for (let i = 0; i < points.length; i++) {
      const dist = Math.abs(points[i].x - relX);
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    }
    setHoverIdx(best);
  };

  return (
    <div className="relative w-full select-none">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto block touch-pan-y"
        onMouseMove={handlePointer}
        onMouseLeave={() => setHoverIdx(null)}
        onTouchMove={(e) => {
          if (e.touches?.[0]) {
            handlePointer({ currentTarget: e.currentTarget, clientX: e.touches[0].clientX });
          }
        }}
        onTouchEnd={() => setHoverIdx(null)}
      >
        <defs>
          <linearGradient id={g1} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={primaryColor} stopOpacity="0.28" />
            <stop offset="100%" stopColor={primaryColor} stopOpacity="0" />
          </linearGradient>
          <linearGradient id={g2} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={secondaryColor} stopOpacity="0.18" />
            <stop offset="100%" stopColor={secondaryColor} stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Horizontal grid + Y ticks */}
        {[0, 0.25, 0.5, 0.75, 1].map((f) => {
          const y = padT + plotH - f * plotH;
          const val = Math.round(yMax * f);
          return (
            <g key={f}>
              <line
                x1={padL}
                x2={width - padR}
                y1={y}
                y2={y}
                stroke={f === 0 ? "#314158" : "#1E293B"}
                strokeWidth="1"
              />
              <text
                x={padL - 8}
                y={y + 3}
                textAnchor="end"
                fontSize="9"
                fill="#4B576D"
              >
                {val}
              </text>
            </g>
          );
        })}

        {/* Secondary (Unique) area & line */}
        {showSecondary && (
          <>
            <path d={makeArea("y2")} fill={`url(#${g2})`} />
            <path
              d={makeLine("y2")}
              fill="none"
              stroke={secondaryColor}
              strokeWidth="1.8"
              strokeDasharray="4 3"
              strokeLinejoin="round"
            />
          </>
        )}

        {/* Primary (Views) area & line */}
        <path d={makeArea("y1")} fill={`url(#${g1})`} />
        <path
          d={makeLine("y1")}
          fill="none"
          stroke={primaryColor}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />

        {/* Dots (sparse when many points) */}
        {points.length <= 31 &&
          points.map((p, i) => (
            <g key={i}>
              <circle
                cx={p.x}
                cy={p.y1}
                r={hoverIdx === i ? 4.5 : 2.5}
                fill={hoverIdx === i ? "#fff" : primaryColor}
                stroke={primaryColor}
                strokeWidth={hoverIdx === i ? 2 : 0}
              />
              {showSecondary && (
                <circle
                  cx={p.x}
                  cy={p.y2}
                  r={hoverIdx === i ? 4 : 2}
                  fill={hoverIdx === i ? "#fff" : secondaryColor}
                  stroke={secondaryColor}
                  strokeWidth={hoverIdx === i ? 1.8 : 0}
                />
              )}
            </g>
          ))}

        {/* Hover crosshair */}
        {hovered && (
          <line
            x1={hovered.x}
            x2={hovered.x}
            y1={padT}
            y2={padT + plotH}
            stroke="#90A1B9"
            strokeOpacity="0.4"
            strokeDasharray="3 3"
          />
        )}

        {/* X axis ticks */}
        {points
          .map((p, i) => ({ p, i }))
          .filter(({ i }) => i % labelStep === 0 || i === points.length - 1)
          .map(({ p, i }) => (
            <text
              key={i}
              x={p.x}
              y={height - 6}
              textAnchor={i === 0 ? "start" : i === points.length - 1 ? "end" : "middle"}
              fontSize="9"
              fill="#68768C"
            >
              {formatLabel ? formatLabel(p.label) : p.label}
            </text>
          ))}
      </svg>

      {/* Floating tooltip */}
      {hovered && (
        <div
          className="pointer-events-none absolute top-2 z-20 rounded-lg border border-[#314158] bg-[#081224]/95 backdrop-blur-md px-3 py-2 text-[11px] shadow-xl min-w-[140px]"
          style={{
            left: hovered.x / width > 0.68 ? undefined : `${Math.max(2, (hovered.x / width) * 100 + 2)}%`,
            right: hovered.x / width > 0.68 ? `${Math.max(2, 100 - (hovered.x / width) * 100 + 2)}%` : undefined,
          }}
        >
          <p className="text-[10px] text-[#90A1B9] font-medium mb-1">
            {formatLabel ? formatLabel(hovered.label) : hovered.label}
          </p>
          <div className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-[#90A1B9]">
              <span className="w-2 h-2 rounded-full" style={{ background: primaryColor }} />
              {primaryLabel}
            </span>
            <span className="text-white font-bold tabular-nums">{hovered.v1}</span>
          </div>
          {showSecondary && (
            <div className="flex items-center justify-between gap-4 mt-0.5">
              <span className="flex items-center gap-1.5 text-[#90A1B9]">
                <span className="w-2 h-2 rounded-full" style={{ background: secondaryColor }} />
                {secondaryLabel}
              </span>
              <span className="text-white font-bold tabular-nums">{hovered.v2}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
