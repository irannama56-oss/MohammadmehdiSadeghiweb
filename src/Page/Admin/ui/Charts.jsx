import { useId } from "react";

// data: [{ label: string, value: number }]
export function LineChart({
  data,
  color = "#615FFF",
  height = 200,
  formatLabel,
  showValues = false,
}) {
  const gradientId = useId();
  const width = 680;
  const padL = 36;
  const padR = 18;
  const padT = 24;
  const padB = 26;
  const max = Math.max(1, ...data.map((d) => d.value));

  const points = data.map((d, i) => {
    const x =
      data.length > 1
        ? padL + (i / (data.length - 1)) * (width - padL - padR)
        : padL + (width - padL - padR) / 2;
    const y = height - padB - (d.value / max) * (height - padT - padB);
    return { x, y, ...d };
  });

  const linePath = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`)
    .join(" ");

  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x.toFixed(2)} ${height - padB} L ${points[0].x.toFixed(2)} ${height - padB} Z`
      : "";

  const step = Math.max(1, Math.ceil(data.length / 7));

  return (
    <div className="w-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto block">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.35" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>

        {[0, 0.25, 0.5, 0.75, 1].map((f) => (
          <line
            key={f}
            x1={padL}
            x2={width - padR}
            y1={padT + f * (height - padT - padB)}
            y2={padT + f * (height - padT - padB)}
            stroke="#1E293B"
            strokeWidth="1"
          />
        ))}

        {areaPath && <path d={areaPath} fill={`url(#${gradientId})`} />}
        {linePath && <path d={linePath} fill="none" stroke={color} strokeWidth="2.4" />}

        {points.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="3.2" fill={color} />
        ))}

        {showValues &&
          points.map((p, i) => (
            <text
              key={`v-${i}`}
              x={p.x}
              y={Math.max(14, p.y - 9)}
              textAnchor="middle"
              fontSize="12"
              fontWeight="700"
              fill="#F8FAFC"
              stroke="#0F172B"
              strokeWidth="4"
              paintOrder="stroke fill"
            >
              {p.value}
            </text>
          ))}
      </svg>
      <div className="flex justify-between mt-1.5 text-[11px] text-[#90A1B9]">
        {points
          .filter((_, i) => i % step === 0 || i === points.length - 1)
          .map((p, i) => (
            <span key={i}>{formatLabel ? formatLabel(p.label) : p.label}</span>
          ))}
      </div>
    </div>
  );
}

// data: [{ label: string, value: number }]
export function BarChart({
  data,
  color = "#FFB86A",
  height = 220,
  formatLabel,
}) {
  const max = Math.max(1, ...data.map((d) => d.value));
  const alwaysShowNumbers = data.length <= 14;

  return (
    <div className="w-full">
      <div
        className="w-full flex items-end gap-2"
        style={{ height: `${height}px` }}
      >
        {data.map((d, i) => (
          <div
            key={i}
            className="flex-1 min-w-[6px] group relative flex flex-col items-center justify-end h-full"
          >
            <span
              className={`mb-1.5 text-[11px] font-semibold tabular-nums whitespace-nowrap transition-opacity duration-150 ${
                alwaysShowNumbers
                  ? d.value > 0
                    ? "text-white opacity-100"
                    : "text-[#4B576D] opacity-80"
                  : "text-white opacity-0 group-hover:opacity-100"
              }`}
            >
              {d.value}
            </span>
            <div
              className="w-full rounded-t-md rounded-b-sm duration-150 group-hover:brightness-125"
              style={{
                height: `${Math.max(3, (d.value / max) * (height - 30))}px`,
                background: color,
                opacity: d.value > 0 ? 1 : 0.25,
              }}
            />
          </div>
        ))}
      </div>
      <div className="flex justify-between mt-2 text-[11px] text-[#90A1B9]">
        {data
          .filter(
            (_, i) =>
              i % Math.max(1, Math.ceil(data.length / 7)) === 0 ||
              i === data.length - 1,
          )
          .map((d, i) => (
            <span key={i}>{formatLabel ? formatLabel(d.label) : d.label}</span>
          ))}
      </div>
    </div>
  );
}
