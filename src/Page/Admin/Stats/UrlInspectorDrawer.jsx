import { useEffect } from "react";
import DualLineChart from "./DualLineChart";
import {
  TYPE_STYLES,
  channelBadgeClass,
  formatClock,
  formatDuration,
  formatRelativeTime,
  formatShortDate,
} from "./helpers";

function MiniBarList({ title, items = [], color = "#615FFF", emptyText = "no data yet", renderLabel }) {
  const max = items[0]?.total || 1;
  return (
    <div className="rounded-lg border border-[#1E293B] bg-[#081224] p-4">
      <p className="text-[11px] text-white font-medium mb-3">{title}</p>
      {items.length === 0 ? (
        <p className="text-[10px] text-[#68768C]">// {emptyText}</p>
      ) : (
        <div className="flex flex-col gap-2">
          {items.slice(0, 6).map((item, i) => {
            const pct = Math.max(4, ((item.total || 0) / max) * 100);
            return (
              <div key={item.code || item.name || item.label || i} className="flex items-center gap-2.5">
                <div className="w-28 truncate text-[11px] text-[#90A1B9] shrink-0">
                  {renderLabel ? renderLabel(item) : item.name || item.label}
                </div>
                <div className="flex-1 h-2 rounded-full bg-[#0F172B] overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${pct}%`, background: color }}
                  />
                </div>
                <span className="text-[10px] text-white font-medium tabular-nums shrink-0 w-9 text-right">
                  {item.total}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function UrlInspectorDrawer({ page, onClose, onDeleteVisit, onDeletePath, suspendEscape = false }) {
  useEffect(() => {
    if (!page) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => {
      if (e.key === "Escape" && !suspendEscape) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [page, onClose, suspendEscape]);

  if (!page) return null;

  const isPositive = page.deltaPct > 0;
  const isNegative = page.deltaPct < 0;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={`URL Inspector for ${page.path}`}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/65 backdrop-blur-[2px]"
        onClick={onClose}
      />

      {/* Drawer panel */}
      <aside className="relative z-10 w-full max-w-2xl h-full bg-[#0B0F1A] border-l border-[#1E293B] shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 bg-[#0F172B] border-b border-[#1E293B] flex items-start justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${
                  TYPE_STYLES[page.type] || TYPE_STYLES.Other
                }`}
              >
                {page.type}
              </span>
              {page.lastSeen && (
                <span className="text-[10px] text-[#68768C]">
                  last visit {formatRelativeTime(page.lastSeen)}
                </span>
              )}
            </div>
            {page.title && (
              <h2 className="text-white text-[15px] font-semibold leading-snug mb-0.5">
                {page.title}
              </h2>
            )}
            <a
              href={page.path}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[12px] text-[#615FFF] hover:text-[#00D5BE] break-all inline-flex items-center gap-1 transition-colors"
            >
              <span>{page.path}</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {onDeletePath && (
              <button
                type="button"
                onClick={() => onDeletePath(page)}
                title="Delete all recorded visits for this URL"
                className="text-[10px] px-2.5 h-8 rounded-lg border border-[#FF6B6B55] text-[#FF6B6B] hover:bg-[#FF6B6B18] flex items-center gap-1 cursor-pointer transition-colors"
              >
                <span>delete URL</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close inspector"
              className="w-8 h-8 rounded-lg border border-[#314158] text-[#90A1B9] hover:text-white hover:border-[#615FFF] flex items-center justify-center shrink-0 cursor-pointer transition-colors"
            >
              ×
            </button>
          </div>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-5">
          {/* KPI strip */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="rounded-lg border border-[#1E293B] bg-[#081224] p-3">
              <p className="text-[10px] text-[#68768C] uppercase">views</p>
              <div className="flex items-end gap-2 mt-1">
                <span className="text-[20px] font-bold text-white tabular-nums">{page.views}</span>
                {page.prevViews > 0 || page.deltaPct !== 0 ? (
                  <span
                    className={`text-[9px] px-1.5 py-0.5 rounded mb-0.5 ${
                      isPositive
                        ? "text-[#4ADE80] bg-[#4ADE8015]"
                        : isNegative
                          ? "text-[#FF6B6B] bg-[#FF6B6B15]"
                          : "text-[#68768C] bg-[#1E293B]"
                    }`}
                  >
                    {isPositive ? "↑" : isNegative ? "↓" : "—"} {Math.abs(page.deltaPct)}%
                  </span>
                ) : null}
              </div>
            </div>
            <div className="rounded-lg border border-[#1E293B] bg-[#081224] p-3">
              <p className="text-[10px] text-[#68768C] uppercase">unique</p>
              <p className="text-[20px] font-bold text-[#00D5BE] tabular-nums mt-1">{page.unique}</p>
            </div>
            <div className="rounded-lg border border-[#1E293B] bg-[#081224] p-3">
              <p className="text-[10px] text-[#68768C] uppercase">avg time</p>
              <p className="text-[20px] font-bold text-[#C27AFF] tabular-nums mt-1">
                {formatDuration(page.avgTimeSec)}
              </p>
            </div>
            <div className="rounded-lg border border-[#1E293B] bg-[#081224] p-3">
              <p className="text-[10px] text-[#68768C] uppercase">landing entries</p>
              <p className="text-[20px] font-bold text-[#FFB86A] tabular-nums mt-1">{page.entries}</p>
            </div>
            <div className="rounded-lg border border-[#1E293B] bg-[#081224] p-3">
              <p className="text-[10px] text-[#68768C] uppercase">clicks / ctr</p>
              <p className="text-[18px] font-bold text-[#38BDF8] tabular-nums mt-1">
                {page.clicks}{" "}
                <span className="text-[11px] text-[#68768C] font-normal">({page.ctr}%)</span>
              </p>
            </div>
            <div className="rounded-lg border border-[#1E293B] bg-[#081224] p-3">
              <p className="text-[10px] text-[#68768C] uppercase">search &amp; ai</p>
              <p className="text-[20px] font-bold text-[#4ADE80] tabular-nums mt-1">
                {(page.organicVisits || 0) + (page.aiVisits || 0)}
              </p>
            </div>
          </div>

          {/* Google Search Console metrics for this URL (when connected) */}
          {(page.gscPosition !== null && page.gscPosition !== undefined) || (page.gscQueries?.length > 0) ? (
            <div className="rounded-lg border border-[#00D5BE44] bg-[#00D5BE0a] p-4 flex flex-col gap-3">
              <p className="text-[12px] text-[#00D5BE] font-medium">google-search-console</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
                <div className="rounded bg-[#081224] p-2.5">
                  <p className="text-[18px] font-bold text-white tabular-nums">{page.gscClicks ?? 0}</p>
                  <p className="text-[10px] text-[#90A1B9]">GSC clicks</p>
                </div>
                <div className="rounded bg-[#081224] p-2.5">
                  <p className="text-[18px] font-bold text-[#38BDF8] tabular-nums">{page.gscImpressions ?? 0}</p>
                  <p className="text-[10px] text-[#90A1B9]">impressions</p>
                </div>
                <div className="rounded bg-[#081224] p-2.5">
                  <p className="text-[18px] font-bold text-[#4ADE80] tabular-nums">{page.gscCtr ?? 0}%</p>
                  <p className="text-[10px] text-[#90A1B9]">avg CTR</p>
                </div>
                <div className="rounded bg-[#081224] p-2.5">
                  <p className="text-[18px] font-bold text-[#FFB86A] tabular-nums">
                    {page.gscPosition ? `#${page.gscPosition}` : "—"}
                  </p>
                  <p className="text-[10px] text-[#90A1B9]">avg position</p>
                </div>
              </div>
              {page.gscQueries?.length > 0 && (
                <div className="flex flex-col gap-1.5">
                  {page.gscQueries.map((q, i) => (
                    <div key={i} className="flex items-center justify-between gap-3 px-3 py-1.5 rounded bg-[#081224] border border-[#1E293B] text-[11px]">
                      <span className="text-white truncate">{q.query}</span>
                      <span className="text-[#90A1B9] shrink-0 tabular-nums">
                        {q.clicks} clicks · {q.impressions} imp · {q.ctr}% · #{q.position}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : null}

          {/* Per-URL Trend */}
          <div className="rounded-lg border border-[#1E293B] bg-[#0F172B] p-4">
            <p className="text-[12px] text-white font-medium mb-3">url-trend</p>
            <DualLineChart
              data={(page.trend || []).map((d) => ({ label: d.date, value: d.total }))}
              formatLabel={formatShortDate}
              primaryLabel="Views"
              showSecondary={false}
              height={165}
            />
          </div>

          {/* Sources / Countries / Devices / Browsers */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <MiniBarList title="sources" items={page.sources} color="#00D5BE" />
            <MiniBarList
              title="countries"
              items={page.countries}
              color="#38BDF8"
              renderLabel={(c) => `${c.code} · ${c.name}`}
            />
            <MiniBarList title="devices" items={page.devices} color="#C27AFF" />
            <MiniBarList title="browsers" items={page.browsers} color="#FFB86A" />
          </div>

          {/* Top Clicks on this URL */}
          <div className="rounded-lg border border-[#1E293B] bg-[#081224] p-4">
            <p className="text-[12px] text-white font-medium mb-3">clicks-on-this-url</p>
            {!page.topClicks || page.topClicks.length === 0 ? (
              <p className="text-[11px] text-[#68768C]">// no interactions recorded on this URL yet</p>
            ) : (
              <div className="flex flex-col gap-2">
                {page.topClicks.map((c, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between gap-3 px-3 py-2 rounded-md bg-[#0F172B] border border-[#1E293B] text-[11px]"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-[9px] uppercase px-1.5 py-0.5 rounded bg-[#615FFF1A] text-[#A5B4FC] border border-[#615FFF33] shrink-0">
                        {c.type}
                      </span>
                      <span className="text-[#90A1B9] truncate">{c.label}</span>
                    </div>
                    <span className="text-white font-bold tabular-nums shrink-0">{c.total}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent visitors on this URL */}
          <div className="rounded-lg border border-[#1E293B] bg-[#081224] p-4">
            <div className="flex items-center justify-between mb-3">
              <p className="text-[12px] text-white font-medium">recent-visitors-on-url</p>
              <span className="text-[10px] text-[#68768C]">
                {page.recentVisits?.length || 0} shown
              </span>
            </div>
            {!page.recentVisits || page.recentVisits.length === 0 ? (
              <p className="text-[11px] text-[#68768C]">
                // detailed visitor log starts capturing from new visits
              </p>
            ) : (
              <div className="flex flex-col gap-2">
                {page.recentVisits.map((rv, i) => (
                  <div
                    key={`${rv.time}-${i}`}
                    className="rounded-md bg-[#0F172B] border border-[#1E293B] px-3 py-2.5 flex flex-col gap-1.5 text-[11px]"
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[10px] font-mono text-[#38BDF8] bg-[#38BDF815] border border-[#38BDF833] px-1.5 py-0.5 rounded">
                          {rv.country}
                        </span>
                        <span className={`text-[10px] px-1.5 py-0.5 rounded border ${channelBadgeClass(rv.channel)}`}>
                          {rv.source}
                        </span>
                        {rv.isEntry && (
                          <span className="text-[9px] text-[#FFB86A] bg-[#FFB86A15] border border-[#FFB86A33] px-1.5 py-0.5 rounded">
                            entry
                          </span>
                        )}
                        {rv.isReturning && (
                          <span className="text-[9px] text-[#4ADE80] bg-[#4ADE8015] border border-[#4ADE8033] px-1.5 py-0.5 rounded">
                            returning
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[10px] text-[#68768C] tabular-nums">
                          {formatClock(rv.time)}
                        </span>
                        {onDeleteVisit && (
                          <button
                            type="button"
                            onClick={() => onDeleteVisit(rv)}
                            title="Delete this visit entry"
                            aria-label="Delete visit entry"
                            className="w-6 h-6 rounded border border-[#314158] text-[#68768C] hover:text-[#FF6B6B] hover:border-[#FF6B6B66] hover:bg-[#FF6B6B14] flex items-center justify-center cursor-pointer transition-colors"
                          >
                            ×
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2 text-[10px] text-[#68768C] flex-wrap">
                      <span>
                        {rv.device} · {rv.browser} · {rv.os}
                        {rv.refHost ? ` · via ${rv.refHost}` : ""}
                      </span>
                      <span className="tabular-nums">
                        {rv.engagedSec > 0 ? `${formatDuration(rv.engagedSec)} · ` : ""}
                        #{rv.visitorId || rv.sessionId || "anon"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
