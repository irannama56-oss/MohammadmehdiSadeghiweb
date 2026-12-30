/**
 * Hourly Traffic Heatmap — 7 rows (days) x 24 columns (hours) with crisp labels.
 */
export default function Heatmap({ data, maxVal }) {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const hours = Array.from({ length: 24 }, (_, i) => i);

  let grid = [];
  if (Array.isArray(data)) {
    grid = data;
  } else if (data && typeof data === "object") {
    grid = Object.entries(data).map(([date, hoursObj]) => ({
      date,
      hours: hoursObj,
    }));
  }

  const max = maxVal || Math.max(1, ...grid.flatMap((d) => Object.values(d.hours || {}).map(Number)));

  function getColor(value) {
    if (value === 0) return "#0B0F1A";
    const intensity = value / max;
    if (intensity < 0.25) return "#1e3a5f";
    if (intensity < 0.5) return "#1e5a8f";
    if (intensity < 0.75) return "#3b82f6";
    return "#60a5fa";
  }

  if (grid.length === 0) {
    return (
      <p className="text-[12px] text-[#68768C] text-center py-4">
        // no heatmap data available
      </p>
    );
  }

  return (
    <div className="w-full overflow-x-auto">
      <div className="min-w-[640px]">
        {/* Hour labels */}
        <div className="flex mb-2">
          <div className="w-12 shrink-0" />
          {hours.map((h) => (
            <div
              key={h}
              className="flex-1 text-center text-[10px] text-[#90A1B9] tabular-nums"
            >
              {h % 2 === 0 ? `${String(h).padStart(2, "0")}` : ""}
            </div>
          ))}
        </div>
        {/* Grid */}
        {grid.map((day, di) => {
          const dayLabel = day.date
            ? new Date(`${day.date}T00:00:00`).toLocaleDateString("en-US", { weekday: "short" })
            : days[di % 7];
          return (
            <div key={di} className="flex items-center gap-1 mb-1">
              <span className="w-12 text-[11px] text-[#90A1B9] shrink-0 pr-1.5 text-right">
                {dayLabel}
              </span>
              {hours.map((h) => {
                const val = Number(day.hours?.[h]) || 0;
                return (
                  <div
                    key={h}
                    className="flex-1 aspect-square rounded-[3px] cursor-default group relative"
                    style={{ background: getColor(val) }}
                    title={`${day.date || dayLabel} ${String(h).padStart(2, "0")}:00 — ${val} visits`}
                  >
                    {val > 0 && (
                      <div className="absolute -top-9 left-1/2 -translate-x-1/2 hidden group-hover:block z-50">
                        <div className="bg-[#081224] border border-[#314158] rounded px-2.5 py-1 text-[11px] text-white font-medium whitespace-nowrap shadow-xl">
                          {val} visits
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          );
        })}
        {/* Legend */}
        <div className="flex items-center gap-2 mt-3 justify-end">
          <span className="text-[10px] text-[#90A1B9]">less</span>
          {[0, 0.25, 0.5, 0.75, 1].map((pct, i) => (
            <div
              key={i}
              className="w-3.5 h-3.5 rounded-[3px]"
              style={{ background: getColor(max * pct) }}
            />
          ))}
          <span className="text-[10px] text-[#90A1B9]">more</span>
        </div>
      </div>
    </div>
  );
}
