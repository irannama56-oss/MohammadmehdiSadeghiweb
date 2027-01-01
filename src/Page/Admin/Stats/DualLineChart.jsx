import { useEffect, useId, useRef, useState } from "react";

function getNiceYAxis(maxVal) {
  const safeMax = Math.max(1, maxVal);
  if (safeMax <= 4) return { yMax: 4, ticks: [0, 1, 2, 3, 4] };
  if (safeMax <= 8) return { yMax: 8, ticks: [0, 2, 4, 6, 8] };
  if (safeMax <= 10) return { yMax: 10, ticks: [0, 2, 4, 6, 8, 10] };

  const roughStep = safeMax / 4;
  const magnitude = 10 ** Math.floor(Math.log10(roughStep));
  const normalized = roughStep / magnitude;
  const step =
    normalized <= 1
      ? magnitude
      : normalized <= 2
        ? 2 * magnitude
        : normalized <= 2.5
          ? 2.5 * magnitude
          : normalized <= 5
            ? 5 * magnitude
            : 10 * magnitude;
  const yMax = Math.ceil(safeMax / step) * step;
  const ticks = [];
  for (let v = 0; v <= yMax + 0.0001; v += step) {
    ticks.push(Math.round(v));
  }
  return { yMax, ticks };
}

/**
 * Interactive dual-series SVG line chart (Views + Unique Visitors) that tracks
 * its container width 1:1 so strokes, dots, and labels stay crisp at any size.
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
  const containerRef = useRef(null);
  const [width, setWidth] = useState(760);
  const [hoverIdx, setHoverIdx] = useState(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;

    const update = () => {
      const next = Math.round(el.getBoundingClientRect().width);
      if (next > 0) setWidth(Math.max(220, next));
    };

    update();
    if (typeof ResizeObserver === "undefined") return undefined;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const safeData = Array.isArray(data) ? data : [];
  const maxVal = Math.max(
    1,
    ...safeData.flatMap((d) => [
      Number(d?.value) || 0,
      showSecondary ? Number(d?.secondary) || 0 : 0,
    ]),
  );

  const { yMax, ticks: yTicks } = getNiceYAxis(maxVal);

  const padL = Math.max(32, String(yMax).length * 7 + 16);
  const padR = 14;
  const padT = 22;
  const padB = 26;
  const plotW = Math.max(10, width - padL - padR);
  const plotH = Math.max(10, height - padT - padB);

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
  const maxLabels = Math.max(3, Math.floor(plotW / 72));
  const labelStep = Math.max(1, Math.ceil(points.length / maxLabels));
  const showDirectValues = points.length <= 14;

  if (!points.length) {
    return (
      <p className="text-[12px] text-[#68768C] py-12 text-center">
        // no data for this range yet
      </p>
    );
  }

  const handlePointer = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width) return;
    const relX = e.clientX - rect.left;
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
    <div ref={containerRef} className="relative w-full select-none">
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className="w-full block touch-pan-y"
        style={{ height: `${height}px` }}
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
            <stop offset="0%" stopColor={primaryColor} stopOpacity="0.22" />
            <stop offset="100%" stopColor={primaryColor} stopOpacity="0" />
          </linearGradient>
          <linearGradient id={g2} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={secondaryColor} stopOpacity="0.12" />
            <stop offset="100%" stopColor={secondaryColor} stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Horizontal grid + evenly spaced integer Y ticks */}
        {yTicks.map((val) => {
          const y = padT + plotH - (val / yMax) * plotH;
          return (
            <g key={val}>
              <line
                x1={padL}
                x2={width - padR}
                y1={y}
                y2={y}
                stroke={val === 0 ? "#314158" : "#1E293B"}
                strokeWidth="1"
              />
              <text
                x={padL - 8}
                y={y + 3.5}
                textAnchor="end"
                fontSize="11"
                fontWeight="400"
                fill="#68768C"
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
              strokeWidth="1.5"
              strokeDasharray="4 3"
              strokeLinecap="round"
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
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Points & crisp value labels */}
        {points.length <= 31 &&
          points.map((p, i) => (
            <g key={i}>
              <circle
                cx={p.x}
                cy={p.y1}
                r={hoverIdx === i ? 4.2 : 2.5}
                fill={hoverIdx === i ? "#fff" : primaryColor}
                stroke={primaryColor}
                strokeWidth={hoverIdx === i ? 1.75 : 0}
              />
              {showSecondary && (
                <circle
                  cx={p.x}
                  cy={p.y2}
                  r={hoverIdx === i ? 3.5 : 2}
                  fill={hoverIdx === i ? "#fff" : secondaryColor}
                  stroke={secondaryColor}
                  strokeWidth={hoverIdx === i ? 1.5 : 0}
                />
              )}
              {showDirectValues && (p.v1 > 0 || points.length <= 7) && (
                <text
                  x={p.x}
                  y={Math.max(12, p.y1 - 8)}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight={p.v1 > 0 ? "600" : "400"}
                  fill={p.v1 > 0 ? "#E2E8F0" : "#64748B"}
                  stroke="#0F172B"
                  strokeWidth="3"
                  paintOrder="stroke fill"
                >
                  {p.v1}
                </text>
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
            strokeOpacity="0.45"
            strokeWidth="1"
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
              fontSize="11"
              fill="#68768C"
            >
              {formatLabel ? formatLabel(p.label) : p.label}
            </text>
          ))}
      </svg>

      {/* Floating tooltip */}
      {hovered && (
        <div
          className="pointer-events-none absolute top-1 z-20 rounded-lg border border-[#314158] bg-[#081224]/95 backdrop-blur-md px-3 py-2 text-[11px] shadow-2xl min-w-[144px]"
          style={{
            left: hovered.x / width > 0.65 ? undefined : `${Math.max(2, (hovered.x / width) * 100 + 1.5)}%`,
            right: hovered.x / width > 0.65 ? `${Math.max(2, 100 - (hovered.x / width) * 100 + 1.5)}%` : undefined,
          }}
        >
          <p className="text-[10px] text-[#90A1B9] font-medium mb-1">
            {formatLabel ? formatLabel(hovered.label) : hovered.label}
          </p>
          <div className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-[#CBD5E1]">
              <span className="w-2 h-2 rounded-full" style={{ background: primaryColor }} />
              {primaryLabel}
            </span>
            <span className="text-white font-semibold tabular-nums">{hovered.v1}</span>
          </div>
          {showSecondary && (
            <div className="flex items-center justify-between gap-4 mt-0.5">
              <span className="flex items-center gap-1.5 text-[#CBD5E1]">
                <span className="w-2 h-2 rounded-full" style={{ background: secondaryColor }} />
                {secondaryLabel}
              </span>
              <span className="text-white font-semibold tabular-nums">{hovered.v2}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
