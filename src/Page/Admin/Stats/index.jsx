import { useEffect, useState, useCallback, useMemo, useRef } from "react";
import { useAdminAuth } from "../../../Hooks/useAdminAuth";
import { BarChart } from "../ui/Charts";
import DonutChart from "../ui/DonutChart";
import Heatmap from "../ui/Heatmap";
import AnimatedCounter from "../ui/AnimatedCounter";
import DualLineChart from "./DualLineChart";
import UrlInspectorDrawer from "./UrlInspectorDrawer";
import ConfirmDialog from "../ui/ConfirmDialog";

function TrashIcon({ className = "w-3.5 h-3.5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 6h18" />
      <path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6M14 11v6" />
    </svg>
  );
}
import {
  CHANNEL_COLORS,
  TYPE_STYLES,
  channelBadgeClass,
  downloadCsv,
  formatClock,
  formatDuration,
  formatHour,
  formatMonth,
  formatRelativeTime,
  formatShortDate,
} from "./helpers";

const RANGES = [
  { key: "24h", label: "24h" },
  { key: "7d", label: "7d" },
  { key: "30d", label: "30d" },
  { key: "90d", label: "90d" },
  { key: "180d", label: "6m" },
  { key: "12m", label: "1y" },
  { key: "all", label: "all" },
  { key: "custom", label: "custom" },
];

const TABS = [
  { key: "overview", label: "Overview" },
  { key: "pages", label: "Pages & URLs" },
  { key: "articles", label: "Articles" },
  { key: "projects", label: "Projects CTR" },
  { key: "acquisition", label: "Search & Queries" },
  { key: "visitors", label: "Visitors Log" },
  { key: "interactions", label: "Clicks & Events" },
];

const PAGE_TYPES = ["All", "Article", "Home", "Blog", "Projects", "About", "Contact", "Demo", "Other"];

function DeltaBadge({ value }) {
  if (value === undefined || value === null || value === 0) return null;
  const pos = value > 0;
  return (
    <span
      className={`text-[9px] font-semibold px-1.5 py-0.5 rounded tabular-nums shrink-0 ${
        pos ? "text-[#4ADE80] bg-[#4ADE8015]" : "text-[#FF6B6B] bg-[#FF6B6B15]"
      }`}
    >
      {pos ? "↑" : "↓"} {Math.abs(value)}%
    </span>
  );
}

function KpiCard({ label, value, display, sub, accent = "#fff", delta }) {
  return (
    <div className="rounded-lg border border-[#1E293B] bg-[#0F172B] p-4 flex flex-col gap-1.5 relative overflow-hidden group hover:border-[#314158] transition-colors">
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
        style={{
          background: `radial-gradient(ellipse at 50% 0%, ${accent}14 0%, transparent 70%)`,
        }}
      />
      <p className="text-[10px] text-[#68768C] uppercase tracking-wider relative z-10">
        // {label}
      </p>
      <div className="flex items-end gap-2 relative z-10">
        <p
          className="text-[22px] sm:text-[24px] font-bold tabular-nums leading-none"
          style={{ color: accent }}
        >
          {display !== undefined ? display : <AnimatedCounter value={Number(value) || 0} />}
        </p>
        <DeltaBadge value={delta} />
      </div>
      {sub && <p className="text-[10px] text-[#4B576D] relative z-10 truncate">{sub}</p>}
    </div>
  );
}

function MiniSparkline({ data = [], color = "#615FFF" }) {
  const w = 72;
  const h = 22;
  const vals = data.map((d) => Number(d?.total) || 0);
  const max = Math.max(1, ...vals);
  if (vals.length < 2) return <span className="text-[10px] text-[#4B576D]">—</span>;
  const pts = vals
    .map((v, i) => {
      const x = (i / (vals.length - 1)) * w;
      const y = h - 2 - (v / max) * (h - 4);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="block" aria-hidden="true">
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="1.6"
        strokeLinejoin="round"
        strokeLinecap="round"
        points={pts}
      />
    </svg>
  );
}

function HorizontalBars({ items = [], color = "#615FFF", empty = "no data recorded yet", renderName }) {
  if (!items || items.length === 0) {
    return <p className="text-[11px] text-[#68768C] py-4">// {empty}</p>;
  }
  const max = items[0]?.total || 1;
  return (
    <div className="flex flex-col gap-2.5">
      {items.map((item, i) => {
        const pct = Math.max(4, ((Number(item.total) || 0) / max) * 100);
        return (
          <div key={item.code || item.name || item.label || i} className="flex items-center gap-2.5 group">
            <span className="text-[10px] text-[#68768C] w-5 text-right tabular-nums shrink-0">
              {String(i + 1).padStart(2, "0")}
            </span>
            <div className="w-32 sm:w-40 truncate text-[12px] text-[#CBD5E1] group-hover:text-white transition-colors shrink-0">
              {renderName ? renderName(item) : item.name || item.label}
            </div>
            <div className="flex-1 h-2.5 rounded-full bg-[#020618] overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${pct}%`, background: color }}
              />
            </div>
            <div className="flex items-center gap-1.5 shrink-0 text-right min-w-[62px] justify-end">
              <span className="text-[12px] text-white font-semibold tabular-nums">{item.total}</span>
              {item.percentage !== undefined && (
                <span className="text-[10px] text-[#90A1B9] tabular-nums">{item.percentage}%</span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function StatsPage() {
  const { authFetch } = useAdminAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState("");
  const abortRef = useRef(null);
  const [range, setRange] = useState("7d");
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");
  const [tab, setTab] = useState("overview");
  const [lastUpdate, setLastUpdate] = useState(null);
  const [showUnique, setShowUnique] = useState(true);
  const [countryTab, setCountryTab] = useState("range");
  const [liveExpanded, setLiveExpanded] = useState(false);

  // Pages table filters & sort
  const [pageQuery, setPageQuery] = useState("");
  const [pageType, setPageType] = useState("All");
  const [pageSort, setPageSort] = useState("views");
  const [pageSortDir, setPageSortDir] = useState("desc");

  // Visitors log filters
  const [logQuery, setLogQuery] = useState("");
  const [logChannel, setLogChannel] = useState("All");
  const [logDevice, setLogDevice] = useState("All");
  const [logOnlyArticles, setLogOnlyArticles] = useState(false);

  // URL Inspector drawer
  const [selectedPath, setSelectedPath] = useState(null);

  // Project filter
  const [projFilter, setProjFilter] = useState("all"); // all | web | mini
  const [gscGuideOpen, setGscGuideOpen] = useState(false);

  // Safety delete confirmation modal
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [notice, setNotice] = useState("");

  const load = useCallback(
    async (showLoading = false, force = false) => {
      const params = new URLSearchParams();
      if (range === "custom" && customFrom && customTo && customFrom <= customTo) {
        params.set("from", customFrom);
        params.set("to", customTo);
      } else if (range !== "custom") {
        params.set("range", range);
      } else {
        params.set("range", "7d");
      }
      const cacheKey = `admin_stats_v2:${params.toString()}`;
      if (force) params.set("refresh", "1");

      // Show instant cached snapshot while revalidating in the background
      if (showLoading && !force) {
        try {
          const cached = sessionStorage.getItem(cacheKey);
          if (cached) {
            setData(JSON.parse(cached));
            setLoading(false);
          } else {
            setLoading(true);
          }
        } catch {
          setLoading(true);
        }
      }

      if (abortRef.current) abortRef.current.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setSyncing(true);
      setError("");

      try {
        const res = await authFetch(`/api/admin/stats?${params.toString()}`, {
          signal: controller.signal,
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Failed to load analytics");
        setData(json);
        setLastUpdate(new Date());
        try {
          sessionStorage.setItem(cacheKey, JSON.stringify(json));
        } catch {
          // ignore storage quota errors
        }
      } catch (err) {
        if (err?.name === "AbortError") return;
        setError(err.message || "Failed to load analytics");
      } finally {
        if (abortRef.current === controller) {
          setLoading(false);
          setSyncing(false);
        }
      }
    },
    [authFetch, range, customFrom, customTo],
  );

  useEffect(() => {
    load(true);
    const interval = setInterval(() => {
      if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
      load(false);
    }, 30000);
    return () => {
      clearInterval(interval);
      if (abortRef.current) abortRef.current.abort();
    };
  }, [load]);

  const selectedPage = useMemo(() => {
    if (!selectedPath || !data?.pages) return null;
    return data.pages.find((p) => p.path === selectedPath) || null;
  }, [selectedPath, data]);

  const filteredPages = useMemo(() => {
    const list = Array.isArray(data?.pages) ? data.pages : [];
    const q = pageQuery.trim().toLowerCase();
    return list
      .filter((p) => {
        if (pageType !== "All" && p.type !== pageType) return false;
        if (!q) return true;
        return (
          p.path.toLowerCase().includes(q) ||
          String(p.title || "").toLowerCase().includes(q) ||
          String(p.topSource || "").toLowerCase().includes(q) ||
          String(p.topCountryName || "").toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const av = Number(a[pageSort]) || 0;
        const bv = Number(b[pageSort]) || 0;
        return pageSortDir === "asc" ? av - bv : bv - av;
      });
  }, [data, pageQuery, pageType, pageSort, pageSortDir]);

  const filteredVisits = useMemo(() => {
    const list = Array.isArray(data?.recentVisits) ? data.recentVisits : [];
    const q = logQuery.trim().toLowerCase();
    return list.filter((rv) => {
      if (logOnlyArticles && rv.type !== "Article") return false;
      if (logDevice !== "All" && rv.device !== logDevice) return false;
      if (logChannel === "Search") {
        if (rv.channel !== "Organic Search" && rv.channel !== "AI Search") return false;
      } else if (logChannel !== "All" && rv.channel !== logChannel) {
        return false;
      }
      if (!q) return true;
      return (
        rv.path.toLowerCase().includes(q) ||
        String(rv.title || "").toLowerCase().includes(q) ||
        String(rv.source || "").toLowerCase().includes(q) ||
        String(rv.countryName || "").toLowerCase().includes(q) ||
        String(rv.country || "").toLowerCase().includes(q) ||
        String(rv.browser || "").toLowerCase().includes(q) ||
        String(rv.refHost || "").toLowerCase().includes(q)
      );
    });
  }, [data, logQuery, logChannel, logDevice, logOnlyArticles]);

  const toggleSort = (field) => {
    if (pageSort === field) {
      setPageSortDir((d) => (d === "desc" ? "asc" : "desc"));
    } else {
      setPageSort(field);
      setPageSortDir("desc");
    }
  };

  const requestDeleteAll = () => {
    setPendingDelete({
      title: "Clear ALL analytics data?",
      message:
        "This permanently deletes every recorded visit, live presence session, click event, and visitor log from storage.",
      confirmLabel: "wipe-all()",
      requireText: "DELETE",
      payload: { mode: "all" },
    });
  };

  const requestDeleteVisit = (rv) => {
    setPendingDelete({
      title: "Delete this visit entry?",
      message: `Remove visit to "${rv.path}" (${rv.country} · ${rv.source} · ${formatClock(rv.time)}) and subtract it from totals.`,
      confirmLabel: "delete()",
      payload: {
        mode: "visit",
        visit: {
          time: rv.time,
          path: rv.path,
          sessionId: rv.sessionId,
        },
      },
    });
  };

  const requestDeletePath = (pageRow) => {
    setPendingDelete({
      title: "Delete all stats for this URL?",
      message: `Remove all ${pageRow.views} recorded visit(s) and visitor log entries for "${pageRow.path}".`,
      confirmLabel: "delete-url()",
      payload: { mode: "path", path: pageRow.path },
    });
  };

  const requestDeleteClick = (ev) => {
    setPendingDelete({
      title: "Delete this interaction event?",
      message: `Remove click "${ev.targetLabel || ev.targetId}" on "${ev.path || "/"}" (${formatClock(ev.time)}).`,
      confirmLabel: "delete()",
      payload: {
        mode: "click",
        click: {
          time: ev.time,
          targetType: ev.targetType,
          targetId: ev.targetId,
        },
      },
    });
  };

  const requestDeleteClickSummary = (item) => {
    setPendingDelete({
      title: "Clear clicks for this item?",
      message: `Reset all recorded clicks for "${item.label || item.targetLabel || item.targetId}" (${item.type || item.targetType}).`,
      confirmLabel: "reset-clicks()",
      payload: {
        mode: "clickSummary",
        targetType: item.type || item.targetType,
        targetId: item.id || item.targetId,
      },
    });
  };

  const requestDeleteTerm = (term) => {
    setPendingDelete({
      title: "Delete this search term?",
      message: `Remove "${term}" from stored search term statistics.`,
      confirmLabel: "delete()",
      payload: { mode: "term", term },
    });
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleteBusy(true);
    setError("");
    setNotice("");
    try {
      const res = await authFetch("/api/admin/stats", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(pendingDelete.payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Failed to delete analytics data");
      const deletedMode = pendingDelete.payload.mode;
      const deletedPath = pendingDelete.payload.path;
      setPendingDelete(null);
      if (deletedMode === "all") {
        setSelectedPath(null);
        setNotice("All analytics entries cleared.");
      } else if (deletedMode === "path") {
        if (selectedPath === deletedPath) setSelectedPath(null);
        setNotice(`Removed stats for ${deletedPath}.`);
      } else if (deletedMode === "visit") {
        setNotice("Visit entry deleted and totals updated.");
      } else if (deletedMode === "click") {
        setNotice("Click event deleted.");
      } else if (deletedMode === "clickSummary") {
        setNotice("Item click counter cleared.");
      } else if (deletedMode === "term") {
        setNotice("Search term removed.");
      }
      try {
        for (const k of Object.keys(sessionStorage)) {
          if (k.startsWith("admin_stats_v2:")) sessionStorage.removeItem(k);
        }
      } catch {
        // ignore
      }
      await load(false, true);
    } catch (err) {
      setError(err.message || "Failed to delete analytics data");
    } finally {
      setDeleteBusy(false);
    }
  };

  const exportPagesCsv = () => {
    downloadCsv(
      `url-performance-${range}.csv`,
      ["URL", "Type", "Title", "Views", "Unique", "Share %", "Entries", "Avg Time (s)", "Clicks", "CTR %", "Organic", "AI Search", "Top Country", "Top Source"],
      filteredPages.map((p) => [
        p.path,
        p.type,
        p.title,
        p.views,
        p.unique,
        p.sharePct,
        p.entries,
        p.avgTimeSec,
        p.clicks,
        p.ctr,
        p.organicVisits,
        p.aiVisits,
        p.topCountry,
        p.topSource,
      ]),
    );
  };

  const exportVisitsCsv = () => {
    downloadCsv(
      `visitor-log-${range}.csv`,
      ["Time", "URL", "Type", "Article Title", "Country", "Source", "Channel", "Referrer Host", "Device", "Browser", "OS", "Entry", "Returning", "Engaged (s)", "Visitor ID"],
      filteredVisits.map((rv) => [
        rv.time,
        rv.path,
        rv.type,
        rv.title,
        rv.country,
        rv.source,
        rv.channel,
        rv.refHost,
        rv.device,
        rv.browser,
        rv.os,
        rv.isEntry ? "yes" : "no",
        rv.isReturning ? "yes" : "no",
        rv.engagedSec,
        rv.visitorId || rv.sessionId,
      ]),
    );
  };

  const exportProjectsCsv = () => {
    downloadCsv(
      `projects-ctr-${range}.csv`,
      ["Project", "Type", "Clicks (range)", "All-Time Clicks", "Share %", "CTR %", "GSC Clicks", "GSC Impressions", "GSC CTR %", "GSC Position"],
      (data?.projectsPerf || []).map((p) => [
        p.title,
        p.type,
        p.clicks,
        p.allTimeClicks,
        p.sharePct,
        p.ctr,
        p.gscClicks ?? "",
        p.gscImpressions ?? "",
        p.gscCtr ?? "",
        p.gscPosition ?? "",
      ]),
    );
  };

  const filteredProjects = useMemo(() => {
    const list = Array.isArray(data?.projectsPerf) ? data.projectsPerf : [];
    if (projFilter === "all") return list;
    return list.filter((p) => p.type === projFilter);
  }, [data, projFilter]);

  const chartSeries = useMemo(() => {
    if (!data) return { points: [], fmt: formatShortDate, isBar: false };
    switch (range) {
      case "24h":
        return {
          points: (data.hourly24 || []).map((d) => ({
            label: d.hour,
            value: d.total,
            secondary: d.unique,
          })),
          fmt: formatHour,
          isBar: false,
        };
      case "30d":
        return {
          points: (data.last30Days || []).map((d) => ({
            label: d.date,
            value: d.total,
            secondary: d.unique,
          })),
          fmt: formatShortDate,
          isBar: false,
        };
      case "90d":
        return {
          points: (data.last90Days || []).map((d) => ({
            label: d.date,
            value: d.total,
            secondary: d.unique,
          })),
          fmt: formatShortDate,
          isBar: false,
        };
      case "180d":
        return {
          points: (data.last180Days || []).map((d) => ({
            label: d.date,
            value: d.total,
            secondary: d.unique,
          })),
          fmt: formatShortDate,
          isBar: false,
        };
      case "12m":
        return {
          points: (data.monthly || []).map((d) => ({
            label: d.month,
            value: d.total,
            secondary: d.unique,
          })),
          fmt: formatMonth,
          isBar: true,
        };
      case "all":
        return {
          points: (data.yearly || []).map((d) => ({
            label: d.year,
            value: d.total,
            secondary: d.unique,
          })),
          fmt: (y) => y,
          isBar: true,
        };
      case "custom":
        return {
          points: (data.custom?.days || []).map((d) => ({
            label: d.date,
            value: d.total,
            secondary: d.unique,
          })),
          fmt: formatShortDate,
          isBar: false,
        };
      case "7d":
      default:
        return {
          points: (data.last7Days || []).map((d) => ({
            label: d.date,
            value: d.total,
            secondary: d.unique,
          })),
          fmt: formatShortDate,
          isBar: false,
        };
    }
  }, [data, range]);

  const articlesTotalViews = useMemo(
    () => (data?.articles || []).reduce((s, a) => s + (Number(a.views) || 0), 0),
    [data],
  );

  const channelDonutData = useMemo(() => {
    const list = Array.isArray(data?.channels) ? data.channels : [];
    return list.map((c) => ({
      label: c.name,
      value: c.total,
      color: CHANNEL_COLORS[c.name] || "#90A1B9",
    }));
  }, [data]);

  const deviceDonutData = useMemo(() => {
    const palette = { Mobile: "#00D5BE", Desktop: "#615FFF", Tablet: "#FFB86A", Unknown: "#4B576D" };
    return (data?.devices || []).map((d) => ({
      label: d.name,
      value: d.total,
      color: palette[d.name] || "#90A1B9",
    }));
  }, [data]);

  const countryList =
    countryTab === "today"
      ? data?.todayCountries || []
      : countryTab === "online"
        ? data?.onlineCountries || []
        : countryTab === "all"
          ? data?.topCountries || []
          : data?.rangeCountries || [];

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <p className="text-[#615FFF] text-[12px]">$ analytics --mode=ga4+search</p>
          <h1 className="text-white text-[20px] sm:text-[22px] font-semibold mt-0.5">
            Analytics &amp; Search Hub
          </h1>
          <p className="text-[#68768C] text-[11px] mt-1">
            Per-URL performance, article reads, acquisition channels, and real-time visitor log
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {data?.gscStatus && (
            <span
              className={`text-[10px] px-2.5 py-1 rounded-full border ${
                data.gscStatus.connected
                  ? "text-[#4ADE80] border-[#4ADE8040] bg-[#4ADE8012]"
                  : "text-[#FFB86A] border-[#FFB86A40] bg-[#FFB86A12]"
              }`}
            >
              {data.gscStatus.connected ? "GSC Connected" : "On-Site Data Mode"}
            </span>
          )}
          <button
            type="button"
            onClick={() => load(false, true)}
            disabled={syncing}
            className="text-[10px] px-2.5 py-1.5 rounded-md border border-[#314158] text-[#90A1B9] hover:text-white hover:border-[#615FFF] transition-colors cursor-pointer disabled:opacity-60"
          >
            {syncing ? "syncing..." : "↻ refresh"}
          </button>
          <button
            type="button"
            onClick={requestDeleteAll}
            className="text-[10px] px-2.5 py-1.5 rounded-md border border-[#FF6B6B55] text-[#FF6B6B] hover:bg-[#FF6B6B18] transition-colors inline-flex items-center gap-1 cursor-pointer"
            title="Clear all analytics entries (confirmation required)"
          >
            <TrashIcon className="w-3 h-3" />
            <span>clear-all()</span>
          </button>
          <div className="flex items-center gap-1.5 pl-1">
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#4ADE80] opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#4ADE80]" />
            </span>
            <span className="text-[10px] text-[#68768C] tabular-nums">
              {lastUpdate
                ? lastUpdate.toLocaleTimeString("en-US", {
                    hour: "2-digit",
                    minute: "2-digit",
                    second: "2-digit",
                    hour12: false,
                  })
                : "live"}
            </span>
          </div>
        </div>
      </div>

      {/* Global Range Bar */}
      <div className="flex items-center justify-between flex-wrap gap-3 rounded-lg border border-[#1E293B] bg-[#0F172B] p-2.5">
        <div className="flex items-center gap-1 flex-wrap">
          {RANGES.map((r) => (
            <button
              key={r.key}
              type="button"
              onClick={() => setRange(r.key)}
              className={`text-[11px] px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                range === r.key
                  ? "bg-[#615FFF] text-white font-medium"
                  : "text-[#90A1B9] hover:text-white hover:bg-[#1E293B]"
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>

        {range === "custom" ? (
          <div className="flex items-center gap-2 flex-wrap">
            <input
              type="date"
              value={customFrom}
              onChange={(e) => setCustomFrom(e.target.value)}
              className="bg-[#020618] py-1 px-2 border border-[#314158] rounded-md text-[11px] text-[#90A1B9] [color-scheme:dark]"
            />
            <span className="text-[11px] text-[#4B576D]">→</span>
            <input
              type="date"
              value={customTo}
              onChange={(e) => setCustomTo(e.target.value)}
              className="bg-[#020618] py-1 px-2 border border-[#314158] rounded-md text-[11px] text-[#90A1B9] [color-scheme:dark]"
            />
          </div>
        ) : (
          data?.range && (
            <span className="text-[10px] text-[#68768C] px-2 tabular-nums">
              {data.range.from} → {data.range.to}
            </span>
          )
        )}
      </div>

      {loading && !data && (
        <div className="flex flex-col gap-3">
          <div className="h-12 rounded-lg bg-[#1E293B] animate-pulse" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-24 rounded-lg bg-[#1E293B] animate-pulse" />
            ))}
          </div>
        </div>
      )}

      {notice && (
        <div className="flex items-center justify-between gap-3 text-[11px] text-[#4ADE80] bg-[#4ADE8014] border border-[#4ADE8033] rounded-md px-3 py-2 w-fit">
          <span>// {notice}</span>
          <button
            type="button"
            onClick={() => setNotice("")}
            className="text-[#4ADE80] hover:text-white cursor-pointer"
            aria-label="Dismiss notice"
          >
            ×
          </button>
        </div>
      )}

      {error && (
        <p className="text-[11px] text-[#FF6B6B] bg-[#FF6B6B14] border border-[#FF6B6B33] rounded-md px-3 py-2 w-fit">
          // {error}
        </p>
      )}

      {data && (
        <>
          {/* Live Online Banner (expandable to see exact URLs!) */}
          <div className="rounded-lg border border-[#4ADE8044] bg-[#4ADE800d] overflow-hidden">
            <button
              type="button"
              onClick={() => setLiveExpanded((v) => !v)}
              className="w-full px-4 py-3 flex items-center justify-between gap-3 cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="relative flex h-2.5 w-2.5 shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#4ADE80] opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#4ADE80]" />
                </span>
                <p className="text-[12px] text-[#90A1B9] truncate">
                  <span className="text-white text-[15px] font-bold tabular-nums">
                    <AnimatedCounter value={data.onlineNow} duration={500} />
                  </span>{" "}
                  {data.onlineNow === 1 ? "visitor" : "visitors"} active right now
                </p>
              </div>
              {data.onlineVisitors?.length > 0 && (
                <span className="text-[10px] text-[#4ADE80] shrink-0">
                  {liveExpanded ? "hide ▲" : "inspect ▼"}
                </span>
              )}
            </button>

            {liveExpanded && data.onlineVisitors?.length > 0 && (
              <div className="px-4 pb-3 border-t border-[#4ADE8022] pt-2.5 flex flex-col gap-1.5">
                {data.onlineVisitors.map((v) => (
                  <div
                    key={v.id}
                    className="flex items-center justify-between gap-2 flex-wrap text-[11px] px-3 py-2 rounded-md bg-[#081224]/80 border border-[#1E293B]"
                  >
                    <div className="flex items-center gap-2 min-w-0 flex-wrap">
                      <span className="text-[10px] font-mono text-[#38BDF8] bg-[#38BDF815] border border-[#38BDF833] px-1.5 py-0.5 rounded">
                        {v.country}
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedPath(v.path)}
                        className="text-white hover:text-[#00D5BE] truncate max-w-[220px] cursor-pointer"
                      >
                        {v.path}
                      </button>
                      <span className={`text-[9px] px-1.5 py-0.5 rounded border ${channelBadgeClass(v.channel)}`}>
                        {v.source}
                      </span>
                    </div>
                    <span className="text-[10px] text-[#68768C] tabular-nums">
                      {v.device} · {v.browser} · {formatDuration(v.engagedSec || v.activeSec)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Section Navigation Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-[#1E293B]">
            {TABS.map((t) => {
              const active = tab === t.key;
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setTab(t.key)}
                  className={`shrink-0 px-3.5 py-2 text-[12px] rounded-t-lg border-b-2 transition-colors cursor-pointer ${
                    active
                      ? "border-[#615FFF] text-white bg-[#615FFF14] font-medium"
                      : "border-transparent text-[#90A1B9] hover:text-white hover:bg-[#1E293B]/60"
                  }`}
                >
                  {t.label}
                  {t.key === "articles" && data.articles?.length > 0 && (
                    <span className="ml-1.5 text-[10px] px-1.5 py-0.5 rounded-full bg-[#00D5BE1A] text-[#00D5BE]">
                      {data.articles.length}
                    </span>
                  )}
                  {t.key === "projects" && data.projectsPerf?.length > 0 && (
                    <span className="ml-1.5 text-[10px] px-1.5 py-0.5 rounded-full bg-[#FFB86A1A] text-[#FFB86A]">
                      {data.projectsPerf.length}
                    </span>
                  )}
                  {t.key === "pages" && data.pages?.length > 0 && (
                    <span className="ml-1.5 text-[10px] text-[#68768C]">
                      {data.pages.length}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* ══════════════════ TAB 1: OVERVIEW ══════════════════ */}
          {tab === "overview" && (
            <div className="flex flex-col gap-5">
              {/* 8 KPI Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <KpiCard
                  label="views"
                  value={data.range?.views}
                  accent="#615FFF"
                  delta={data.range?.delta}
                  sub={`all-time: ${data.totalAllTime || 0}`}
                />
                <KpiCard
                  label="unique visitors"
                  value={data.range?.unique}
                  accent="#00D5BE"
                  delta={data.range?.uniqueDelta}
                  sub={`all-time: ${data.totalUnique || 0}`}
                />
                <KpiCard
                  label="avg engagement"
                  display={formatDuration(data.range?.avgEngagementSec)}
                  accent="#C27AFF"
                  sub="active visible time"
                />
                <KpiCard
                  label="search & ai share"
                  display={`${data.range?.organicSharePct || 0}%`}
                  accent="#4ADE80"
                  sub={`${data.range?.organicTotal || 0} search/AI arrivals`}
                />
                <KpiCard
                  label="new / returning"
                  display={`${data.range?.newVisitors || 0} / ${data.range?.returningVisitors || 0}`}
                  accent="#FFB86A"
                  sub="entry sessions"
                />
                <KpiCard
                  label="article views"
                  value={articlesTotalViews}
                  accent="#38BDF8"
                  sub={`${data.articles?.length || 0} published articles`}
                />
                <KpiCard
                  label="interactions"
                  value={data.range?.clicks}
                  accent="#FFD166"
                  sub={`total recorded: ${data.totalClicks || 0}`}
                />
                <KpiCard
                  label="countries"
                  value={data.rangeCountries?.length || data.totalCountriesCount || 0}
                  accent="#90A1B9"
                  sub={`all-time: ${data.totalCountriesCount || 0}`}
                />
              </div>

              {/* Google Search Console KPI Strip (real data when connected) */}
              {data.gsc?.connected && data.gsc?.summary && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <KpiCard
                    label="google clicks"
                    value={data.gsc.summary.clicks}
                    accent="#4ADE80"
                    sub="from Search Console"
                  />
                  <KpiCard
                    label="impressions"
                    value={data.gsc.summary.impressions}
                    accent="#38BDF8"
                    sub="shown in Google Search"
                  />
                  <KpiCard
                    label="google avg CTR"
                    display={`${data.gsc.summary.ctr}%`}
                    accent="#00D5BE"
                    sub="clicks ÷ impressions"
                  />
                  <KpiCard
                    label="avg google position"
                    display={data.gsc.summary.position ? `#${data.gsc.summary.position}` : "—"}
                    accent="#FFB86A"
                    sub="lower is better"
                  />
                </div>
              )}

              {/* Dual-series Main Chart */}
              <div className="rounded-lg border border-[#1E293B] bg-[#0F172B] p-4 sm:p-5">
                <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
                  <div>
                    <p className="text-white text-[13px] font-medium">traffic-trend</p>
                    <p className="text-[10px] text-[#68768C]">
                      Hover any point to inspect exact views &amp; unique visitors
                    </p>
                  </div>
                  <div className="flex items-center gap-3 text-[11px]">
                    <span className="flex items-center gap-1.5 text-[#90A1B9]">
                      <span className="w-2.5 h-0.5 bg-[#615FFF] inline-block" />
                      Views
                    </span>
                    {!chartSeries.isBar && (
                      <button
                        type="button"
                        onClick={() => setShowUnique((v) => !v)}
                        className={`flex items-center gap-1.5 px-2 py-0.5 rounded border transition-colors cursor-pointer ${
                          showUnique
                            ? "border-[#00D5BE55] text-[#00D5BE] bg-[#00D5BE12]"
                            : "border-[#314158] text-[#68768C]"
                        }`}
                      >
                        <span className="w-2.5 h-0.5 bg-[#00D5BE] inline-block" />
                        Unique
                      </button>
                    )}
                  </div>
                </div>

                {chartSeries.isBar ? (
                  <BarChart
                    data={chartSeries.points.map((d) => ({ label: d.label, value: d.value }))}
                    formatLabel={chartSeries.fmt}
                    color="#615FFF"
                    height={210}
                  />
                ) : (
                  <DualLineChart
                    data={chartSeries.points}
                    formatLabel={chartSeries.fmt}
                    showSecondary={showUnique && range !== "24h"}
                    height={220}
                  />
                )}
              </div>

              {/* Top Pages + Acquisition Channels */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="rounded-lg border border-[#1E293B] bg-[#0F172B] p-4 sm:p-5">
                  <div className="flex items-center justify-between mb-4">
                    <p className="text-white text-[13px] font-medium">top-pages</p>
                    <button
                      type="button"
                      onClick={() => setTab("pages")}
                      className="text-[10px] text-[#615FFF] hover:text-[#00D5BE] cursor-pointer"
                    >
                      view all →
                    </button>
                  </div>
                  {(data.pages || []).length === 0 ? (
                    <p className="text-[11px] text-[#68768C] py-4">// no page visits yet</p>
                  ) : (
                    <div className="flex flex-col gap-2">
                      {data.pages.slice(0, 8).map((p) => (
                        <button
                          key={p.path}
                          type="button"
                          onClick={() => setSelectedPath(p.path)}
                          className="w-full text-left px-3 py-2 rounded-md bg-[#081224] border border-[#1E293B] hover:border-[#615FFF] transition-colors flex items-center justify-between gap-3 cursor-pointer"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span
                                className={`text-[9px] px-1.5 py-0.5 rounded border shrink-0 ${
                                  TYPE_STYLES[p.type] || TYPE_STYLES.Other
                                }`}
                              >
                                {p.type}
                              </span>
                              <span className="text-[11px] text-white truncate">
                                {p.title || p.path}
                              </span>
                            </div>
                            {p.title && (
                              <p className="text-[10px] text-[#68768C] truncate mt-0.5">{p.path}</p>
                            )}
                          </div>
                          <div className="flex items-center gap-3 shrink-0 text-right tabular-nums">
                            <div>
                              <p className="text-[12px] text-white font-semibold">{p.views}</p>
                              <p className="text-[9px] text-[#00D5BE]">{p.unique} uniq</p>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="rounded-lg border border-[#1E293B] bg-[#0F172B] p-4 sm:p-5">
                  <div className="flex items-center justify-between mb-4">
                    <p className="text-white text-[13px] font-medium">acquisition-channels</p>
                    <button
                      type="button"
                      onClick={() => setTab("acquisition")}
                      className="text-[10px] text-[#615FFF] hover:text-[#00D5BE] cursor-pointer"
                    >
                      details →
                    </button>
                  </div>
                  {channelDonutData.length === 0 ? (
                    <p className="text-[11px] text-[#68768C] py-8 text-center">
                      // source tracking starts filling on new arrivals
                    </p>
                  ) : (
                    <DonutChart data={channelDonutData} size={156} thickness={22} />
                  )}
                </div>
              </div>

              {/* Countries + Devices & Browsers */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="rounded-lg border border-[#1E293B] bg-[#0F172B] p-4 sm:p-5">
                  <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
                    <p className="text-white text-[13px] font-medium">visitors-by-country</p>
                    <div className="flex gap-1 rounded-md border border-[#1E293B] p-0.5">
                      {[
                        { key: "range", label: "range" },
                        { key: "today", label: "today" },
                        { key: "online", label: "live" },
                        { key: "all", label: "all" },
                      ].map((t) => (
                        <button
                          key={t.key}
                          type="button"
                          onClick={() => setCountryTab(t.key)}
                          className={`text-[10px] px-2 py-0.5 rounded cursor-pointer ${
                            countryTab === t.key
                              ? "bg-[#38BDF822] text-[#38BDF8]"
                              : "text-[#68768C] hover:text-white"
                          }`}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <HorizontalBars
                    items={countryList.slice(0, 8)}
                    color="#38BDF8"
                    empty="no country data for this filter"
                    renderName={(c) => (
                      <span className="flex items-center gap-1.5">
                        <span className="text-[9px] font-mono text-[#38BDF8] bg-[#38BDF815] border border-[#38BDF833] px-1 rounded">
                          {c.code}
                        </span>
                        <span className="truncate">{c.name}</span>
                      </span>
                    )}
                  />
                </div>

                <div className="rounded-lg border border-[#1E293B] bg-[#0F172B] p-4 sm:p-5 flex flex-col gap-4">
                  <p className="text-white text-[13px] font-medium">devices-and-browsers</p>
                  {deviceDonutData.length === 0 ? (
                    <p className="text-[11px] text-[#68768C] py-6 text-center">
                      // device data starts filling on new visits
                    </p>
                  ) : (
                    <>
                      <DonutChart data={deviceDonutData} size={126} thickness={18} />
                      <div className="border-t border-[#1E293B] pt-3">
                        <p className="text-[10px] text-[#68768C] uppercase mb-2">// top browsers</p>
                        <HorizontalBars items={(data.browsers || []).slice(0, 4)} color="#FFB86A" />
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Traffic Heatmap */}
              <div className="rounded-lg border border-[#1E293B] bg-[#0F172B] p-4 sm:p-5">
                <p className="text-white text-[13px] font-medium mb-3">hourly-activity-heatmap (last 7 days)</p>
                <Heatmap data={data.heatmap || []} />
              </div>
            </div>
          )}

          {/* ══════════════════ TAB 2: PAGES & URLs (GSC STYLE) ══════════════════ */}
          {tab === "pages" && (
            <div className="rounded-lg border border-[#1E293B] bg-[#0F172B] overflow-hidden">
              <div className="p-4 border-b border-[#1E293B] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2 flex-wrap flex-1">
                  <input
                    type="text"
                    placeholder="Filter URLs, article titles, source, country..."
                    value={pageQuery}
                    onChange={(e) => setPageQuery(e.target.value)}
                    className="w-full sm:w-72 bg-[#020618] py-1.5 px-3 rounded-md border border-[#314158] text-[11px] text-white placeholder:text-[#68768C] outline-none focus:border-[#615FFF]"
                  />
                  <div className="flex items-center gap-1 flex-wrap">
                    {PAGE_TYPES.map((pt) => (
                      <button
                        key={pt}
                        type="button"
                        onClick={() => setPageType(pt)}
                        className={`text-[10px] px-2 py-1 rounded border cursor-pointer transition-colors ${
                          pageType === pt
                            ? "bg-[#615FFF22] border-[#615FFF] text-white"
                            : "bg-[#081224] border-[#1E293B] text-[#68768C] hover:text-white"
                        }`}
                      >
                        {pt}
                      </button>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={exportPagesCsv}
                  className="shrink-0 text-[10px] px-3 py-1.5 rounded-md border border-[#314158] text-[#90A1B9] hover:text-white hover:border-[#00D5BE] cursor-pointer"
                >
                  ↓ export CSV
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[780px]">
                  <thead>
                    <tr className="border-b border-[#1E293B] text-[10px] uppercase tracking-wider text-[#68768C] bg-[#081224]">
                      <th className="py-2.5 px-4 font-medium">Page / URL</th>
                      <th className="py-2.5 px-3 font-medium">Trend</th>
                      {[
                        ["views", "Views"],
                        ["unique", "Unique"],
                        ["entries", "Entries"],
                        ["avgTimeSec", "Avg Time"],
                        ["clicks", "Clicks"],
                        ["ctr", "CTR"],
                        ["deltaPct", "Delta"],
                      ].map(([key, label]) => (
                        <th key={key} className="py-2.5 px-3 font-medium text-right">
                          <button
                            type="button"
                            onClick={() => toggleSort(key)}
                            className="inline-flex items-center gap-1 hover:text-white cursor-pointer"
                          >
                            <span>{label}</span>
                            {pageSort === key && (
                              <span className="text-[#615FFF]">{pageSortDir === "desc" ? "↓" : "↑"}</span>
                            )}
                          </button>
                        </th>
                      ))}
                      <th className="py-2.5 px-3 font-medium">Top Source / Geo</th>
                      <th className="py-2.5 px-3 font-medium text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPages.length === 0 ? (
                      <tr>
                        <td colSpan={11} className="py-10 text-center text-[11px] text-[#68768C]">
                          // no URLs match this filter
                        </td>
                      </tr>
                    ) : (
                      filteredPages.map((p) => (
                        <tr
                          key={p.path}
                          onClick={() => setSelectedPath(p.path)}
                          className="border-b border-[#1E293B]/70 hover:bg-[#615FFF0f] cursor-pointer transition-colors"
                        >
                          <td className="py-3 px-4 max-w-[300px]">
                            <div className="flex items-center gap-2 mb-0.5">
                              <span
                                className={`text-[9px] px-1.5 py-0.5 rounded border shrink-0 ${
                                  TYPE_STYLES[p.type] || TYPE_STYLES.Other
                                }`}
                              >
                                {p.type}
                              </span>
                              <span className="text-[11px] text-white font-medium truncate">
                                {p.title || p.path}
                              </span>
                            </div>
                            {p.title && (
                              <p className="text-[10px] text-[#68768C] truncate">{p.path}</p>
                            )}
                          </td>
                          <td className="py-3 px-3">
                            <MiniSparkline data={p.trend} color={p.type === "Article" ? "#00D5BE" : "#615FFF"} />
                          </td>
                          <td className="py-3 px-3 text-right text-[12px] text-white font-semibold tabular-nums">
                            {p.views}
                            <span className="block text-[9px] text-[#4B576D] font-normal">
                              {p.sharePct}%
                            </span>
                          </td>
                          <td className="py-3 px-3 text-right text-[11px] text-[#00D5BE] tabular-nums">
                            {p.unique}
                          </td>
                          <td className="py-3 px-3 text-right text-[11px] text-[#90A1B9] tabular-nums">
                            {p.entries}
                          </td>
                          <td className="py-3 px-3 text-right text-[11px] text-[#C27AFF] tabular-nums">
                            {formatDuration(p.avgTimeSec)}
                          </td>
                          <td className="py-3 px-3 text-right text-[11px] text-[#FFB86A] tabular-nums">
                            {p.clicks}
                          </td>
                          <td className="py-3 px-3 text-right text-[11px] text-[#90A1B9] tabular-nums">
                            {p.ctr}%
                          </td>
                          <td className="py-3 px-3 text-right">
                            <DeltaBadge value={p.deltaPct} />
                            {!p.deltaPct && <span className="text-[10px] text-[#4B576D]">—</span>}
                          </td>
                          <td className="py-3 px-3 text-[10px] text-[#90A1B9] whitespace-nowrap">
                            {p.topSource || "—"}
                            {p.topCountry ? (
                              <span className="ml-1.5 text-[9px] font-mono text-[#38BDF8]">
                                {p.topCountry}
                              </span>
                            ) : null}
                          </td>
                          <td className="py-3 px-3 text-right">
                            {p.views > 0 ? (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  requestDeletePath(p);
                                }}
                                title={`Delete all stats for ${p.path}`}
                                aria-label={`Delete stats for ${p.path}`}
                                className="inline-flex items-center justify-center w-7 h-7 rounded-md border border-[#314158] text-[#68768C] hover:text-[#FF6B6B] hover:border-[#FF6B6B66] hover:bg-[#FF6B6B14] transition-colors cursor-pointer"
                              >
                                <TrashIcon className="w-3.5 h-3.5" />
                              </button>
                            ) : (
                              <span className="text-[10px] text-[#4B576D]">—</span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              <div className="px-4 py-2.5 bg-[#081224] text-[10px] text-[#68768C] flex items-center justify-between flex-wrap gap-2">
                <span>Click any row to open full URL Inspector (sources, countries, devices &amp; visitors)</span>
                <span className="tabular-nums">{filteredPages.length} URLs</span>
              </div>
            </div>
          )}

          {/* ══════════════════ TAB 3: ARTICLES ══════════════════ */}
          {tab === "articles" && (
            <div className="flex flex-col gap-4">
              {(!data.articles || data.articles.length === 0) ? (
                <div className="rounded-lg border border-[#1E293B] bg-[#0F172B] p-8 text-center text-[12px] text-[#68768C]">
                  // no published blog articles found
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {data.articles.map((art) => (
                    <button
                      key={art.path}
                      type="button"
                      onClick={() => setSelectedPath(art.path)}
                      className="text-left rounded-xl border border-[#1E293B] bg-[#0F172B] hover:border-[#00D5BE] transition-colors overflow-hidden flex flex-col cursor-pointer"
                    >
                      <div className="flex gap-3 p-4 border-b border-[#1E293B]">
                        {art.cover ? (
                          <img
                            src={art.cover}
                            alt=""
                            className="w-24 h-16 rounded-lg object-cover shrink-0 border border-[#314158]"
                          />
                        ) : (
                          <div className="w-24 h-16 rounded-lg bg-[#081224] border border-[#314158] shrink-0 flex items-center justify-center text-[#00D5BE] text-[10px]">
                            article
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="text-[10px] text-[#00D5BE]">
                              {art.publishedAt ? art.publishedAt.slice(0, 10) : "published"}
                            </span>
                            <DeltaBadge value={art.deltaPct} />
                          </div>
                          <h3 className="text-white text-[13px] font-semibold leading-snug line-clamp-2">
                            {art.title || art.path}
                          </h3>
                          <p className="text-[10px] text-[#68768C] truncate mt-0.5">{art.path}</p>
                        </div>
                      </div>

                      <div className="p-4 flex flex-col gap-3">
                        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 text-center">
                          <div className="rounded bg-[#081224] p-2">
                            <p className="text-[15px] font-bold text-white tabular-nums">{art.views}</p>
                            <p className="text-[9px] text-[#90A1B9]">views</p>
                          </div>
                          <div className="rounded bg-[#081224] p-2">
                            <p className="text-[15px] font-bold text-[#00D5BE] tabular-nums">{art.unique}</p>
                            <p className="text-[9px] text-[#90A1B9]">readers</p>
                          </div>
                          <div className="rounded bg-[#081224] p-2">
                            <p className="text-[14px] font-bold text-[#C27AFF] tabular-nums">
                              {formatDuration(art.avgTimeSec)}
                            </p>
                            <p className="text-[9px] text-[#90A1B9]">avg read</p>
                          </div>
                          <div className="rounded bg-[#081224] p-2">
                            <p className="text-[15px] font-bold text-[#FFB86A] tabular-nums">
                              {art.clicks}
                            </p>
                            <p className="text-[9px] text-[#90A1B9]">clicks</p>
                          </div>
                          <div className="rounded bg-[#081224] p-2">
                            <p className="text-[15px] font-bold text-[#4ADE80] tabular-nums">
                              {art.ctr}%
                            </p>
                            <p className="text-[9px] text-[#90A1B9]">CTR</p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between gap-2 text-[10px] text-[#90A1B9] flex-wrap">
                          <span>
                            search/ai: <strong className="text-white">{(art.organicVisits || 0) + (art.aiVisits || 0)}</strong>
                            {art.gscPosition ? ` · Google #${art.gscPosition} (${art.gscCtr}% CTR)` : ""}
                            {art.topCountry ? ` · ${art.topCountry}` : ""}
                          </span>
                          <div className="flex items-center gap-2">
                            {art.views > 0 && (
                              <span
                                role="button"
                                tabIndex={0}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  requestDeletePath(art);
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") {
                                    e.stopPropagation();
                                    requestDeletePath(art);
                                  }
                                }}
                                className="text-[#FF6B6B] hover:underline"
                              >
                                clear
                              </span>
                            )}
                            <span className="text-[#615FFF]">inspect →</span>
                          </div>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ══════════════════ TAB 3B: PROJECTS CTR ══════════════════ */}
          {tab === "projects" && (
            <div className="rounded-lg border border-[#1E293B] bg-[#0F172B] overflow-hidden">
              <div className="p-4 border-b border-[#1E293B] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2 flex-wrap">
                  {[
                    { k: "all", l: "All" },
                    { k: "web", l: "Web Projects" },
                    { k: "mini", l: "Mini Projects" },
                  ].map((f) => (
                    <button
                      key={f.k}
                      type="button"
                      onClick={() => setProjFilter(f.k)}
                      className={`text-[11px] px-3 py-1 rounded-md border cursor-pointer ${
                        projFilter === f.k
                          ? "bg-[#FFB86A22] border-[#FFB86A] text-white"
                          : "bg-[#081224] border-[#1E293B] text-[#90A1B9] hover:text-white"
                      }`}
                    >
                      {f.l}
                    </button>
                  ))}
                  <span className="text-[11px] text-[#68768C] ml-1 tabular-nums">
                    CTR = clicks ÷ {data.range?.projectPageViews || 0} /project views
                  </span>
                </div>
                <button
                  type="button"
                  onClick={exportProjectsCsv}
                  className="shrink-0 text-[10px] px-3 py-1.5 rounded-md border border-[#314158] text-[#90A1B9] hover:text-white hover:border-[#00D5BE] cursor-pointer"
                >
                  ↓ export CSV
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[720px]">
                  <thead>
                    <tr className="border-b border-[#1E293B] text-[10px] uppercase tracking-wider text-[#68768C] bg-[#081224]">
                      <th className="py-2.5 px-4 font-medium">Project</th>
                      <th className="py-2.5 px-3 font-medium">Type</th>
                      <th className="py-2.5 px-3 font-medium text-right">Clicks (range)</th>
                      <th className="py-2.5 px-3 font-medium text-right">CTR</th>
                      <th className="py-2.5 px-3 font-medium text-right">All-Time</th>
                      <th className="py-2.5 px-3 font-medium text-right">Share</th>
                      {data.gsc?.connected && (
                        <>
                          <th className="py-2.5 px-3 font-medium text-right">GSC CTR</th>
                          <th className="py-2.5 px-3 font-medium text-right">Avg Pos</th>
                        </>
                      )}
                      <th className="py-2.5 px-3 font-medium text-right">Del</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProjects.length === 0 ? (
                      <tr>
                        <td colSpan={data.gsc?.connected ? 9 : 7} className="py-10 text-center text-[11px] text-[#68768C]">
                          // no projects found
                        </td>
                      </tr>
                    ) : (
                      filteredProjects.map((proj) => (
                        <tr key={`${proj.type}-${proj.id}`} className="border-b border-[#1E293B]/70 hover:bg-[#FFB86A0b]">
                          <td className="py-3 px-4">
                            <p className="text-[12px] text-white font-medium">{proj.title}</p>
                            {proj.category?.length > 0 && (
                              <p className="text-[10px] text-[#68768C] mt-0.5 truncate max-w-[260px]">
                                {proj.category.join(" · ")}
                              </p>
                            )}
                          </td>
                          <td className="py-3 px-3">
                            <span
                              className={`text-[9px] uppercase px-1.5 py-0.5 rounded border ${
                                proj.type === "mini"
                                  ? "text-[#00D5BE] border-[#00D5BE40] bg-[#00D5BE18]"
                                  : "text-[#FFB86A] border-[#FFB86A40] bg-[#FFB86A18]"
                              }`}
                            >
                              {proj.type}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-right text-[12px] text-white font-semibold tabular-nums">
                            {proj.clicks}
                          </td>
                          <td className="py-3 px-3 text-right text-[12px] text-[#4ADE80] font-semibold tabular-nums">
                            {proj.ctr}%
                          </td>
                          <td className="py-3 px-3 text-right text-[11px] text-[#90A1B9] tabular-nums">
                            {proj.allTimeClicks}
                          </td>
                          <td className="py-3 px-3 text-right text-[11px] text-[#90A1B9] tabular-nums">
                            {proj.sharePct}%
                          </td>
                          {data.gsc?.connected && (
                            <>
                              <td className="py-3 px-3 text-right text-[11px] text-[#00D5BE] tabular-nums">
                                {proj.gscCtr !== null ? `${proj.gscCtr}%` : "—"}
                              </td>
                              <td className="py-3 px-3 text-right text-[11px] text-[#FFB86A] tabular-nums">
                                {proj.gscPosition ? `#${proj.gscPosition}` : "—"}
                              </td>
                            </>
                          )}
                          <td className="py-3 px-3 text-right">
                            {proj.allTimeClicks > 0 ? (
                              <button
                                type="button"
                                onClick={() =>
                                  requestDeleteClickSummary({
                                    type: "project",
                                    id: proj.id,
                                    label: proj.title,
                                  })
                                }
                                title={`Reset clicks for ${proj.title}`}
                                className="inline-flex items-center justify-center w-7 h-7 rounded-md border border-[#314158] text-[#68768C] hover:text-[#FF6B6B] hover:border-[#FF6B6B66] hover:bg-[#FF6B6B14] cursor-pointer"
                              >
                                <TrashIcon className="w-3.5 h-3.5" />
                              </button>
                            ) : (
                              <span className="text-[10px] text-[#4B576D]">—</span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ══════════════════ TAB 4: SEARCH & QUERIES ══════════════════ */}
          {tab === "acquisition" && (
            <div className="flex flex-col gap-4">
              {/* Google Search Console status & real queries */}
              {data.gsc?.connected && !data.gsc?.error ? (
                <div className="rounded-lg border border-[#4ADE8044] bg-[#0F172B] overflow-hidden">
                  <div className="p-4 border-b border-[#1E293B] flex items-center justify-between flex-wrap gap-2">
                    <div>
                      <p className="text-white text-[13px] font-medium">
                        google-search-queries (real Search Console API)
                      </p>
                      <p className="text-[10px] text-[#90A1B9] mt-0.5">
                        {data.gsc.siteUrl} · {data.range?.from} → {data.range?.to}
                      </p>
                    </div>
                    {data.gsc.summary && (
                      <div className="flex items-center gap-3 text-[11px] tabular-nums flex-wrap">
                        <span className="text-[#4ADE80] font-semibold">Clicks: {data.gsc.summary.clicks}</span>
                        <span className="text-[#38BDF8] font-semibold">Imp: {data.gsc.summary.impressions}</span>
                        <span className="text-[#00D5BE] font-semibold">Avg CTR: {data.gsc.summary.ctr}%</span>
                        <span className="text-[#FFB86A] font-semibold">Avg Pos: #{data.gsc.summary.position}</span>
                      </div>
                    )}
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[540px]">
                      <thead>
                        <tr className="border-b border-[#1E293B] text-[10px] uppercase text-[#68768C] bg-[#081224]">
                          <th className="py-2.5 px-4">Search Query</th>
                          <th className="py-2.5 px-3 text-right">Clicks</th>
                          <th className="py-2.5 px-3 text-right">Impressions</th>
                          <th className="py-2.5 px-3 text-right">CTR</th>
                          <th className="py-2.5 px-4 text-right">Avg Position</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(!data.gsc.queries || data.gsc.queries.length === 0) ? (
                          <tr>
                            <td colSpan={5} className="py-8 text-center text-[11px] text-[#68768C]">
                              // no search queries reported by Google in this date range yet
                            </td>
                          </tr>
                        ) : (
                          data.gsc.queries.map((q, i) => (
                            <tr key={i} className="border-b border-[#1E293B]/60 text-[12px] hover:bg-[#615FFF0c]">
                              <td className="py-2.5 px-4 text-white">{q.query}</td>
                              <td className="py-2.5 px-3 text-right text-[#4ADE80] font-semibold tabular-nums">{q.clicks}</td>
                              <td className="py-2.5 px-3 text-right text-[#38BDF8] tabular-nums">{q.impressions}</td>
                              <td className="py-2.5 px-3 text-right text-[#00D5BE] tabular-nums">{q.ctr}%</td>
                              <td className="py-2.5 px-4 text-right text-[#FFB86A] font-semibold tabular-nums">#{q.position}</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="rounded-lg border border-[#FFB86A44] bg-[#FFB86A0d] p-4 flex flex-col gap-2">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div className="min-w-0 flex-1">
                      <p className="text-[12px] text-[#FFB86A] font-medium">
                        {data.gsc?.error
                          ? `Search Console API error: ${data.gsc.error}`
                          : "Connect Google Search Console for real Keywords, Impressions, CTR & Avg Position"}
                      </p>
                      <p className="text-[11px] text-[#90A1B9] mt-1 leading-relaxed">
                        Google hides search keywords from browsers over HTTPS, so real keywords &amp; positions can only come from the official Search Console API (no fake numbers are shown here). The backend integration is <strong>already built and ready</strong>.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setGscGuideOpen((v) => !v)}
                      className="text-[10px] px-3 py-1.5 rounded-md border border-[#FFB86A66] text-[#FFB86A] hover:bg-[#FFB86A18] cursor-pointer shrink-0"
                    >
                      {gscGuideOpen ? "hide setup ▲" : "setup guide ▼"}
                    </button>
                  </div>
                  {gscGuideOpen && (
                    <div className="mt-2 pt-3 border-t border-[#FFB86A26] text-[11px] text-[#CBD5E1] flex flex-col gap-1.5 leading-relaxed">
                      <p>1. In Google Cloud Console, enable <strong>Google Search Console API</strong> and create a Service Account JSON key.</p>
                      <p>2. In Search Console → Settings → Users and permissions, add that service account email as <strong>Restricted</strong> user.</p>
                      <p>
                        3. In Vercel → Settings → Environment Variables, add{" "}
                        <code className="text-[#00D5BE]">GSC_CLIENT_EMAIL</code> and{" "}
                        <code className="text-[#00D5BE]">GSC_PRIVATE_KEY</code> (or{" "}
                        <code className="text-[#00D5BE]">GSC_SERVICE_ACCOUNT_JSON</code>), plus optional{" "}
                        <code className="text-[#00D5BE]">GSC_SITE_URL</code>, then redeploy.
                      </p>
                    </div>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="rounded-lg border border-[#1E293B] bg-[#0F172B] p-4 sm:p-5">
                  <p className="text-white text-[13px] font-medium mb-4">channels-breakdown</p>
                  {channelDonutData.length === 0 ? (
                    <p className="text-[11px] text-[#68768C] py-6 text-center">// no acquisition events yet</p>
                  ) : (
                    <DonutChart data={channelDonutData} size={160} thickness={22} />
                  )}
                </div>

                <div className="rounded-lg border border-[#1E293B] bg-[#0F172B] p-4 sm:p-5">
                  <p className="text-white text-[13px] font-medium mb-4">search-and-ai-referrals</p>
                  <HorizontalBars
                    items={data.searchSources || []}
                    color="#00D5BE"
                    empty="no organic search or AI referrals recorded in this range yet"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="rounded-lg border border-[#1E293B] bg-[#0F172B] p-4 sm:p-5">
                  <p className="text-white text-[13px] font-medium mb-4">all-traffic-sources</p>
                  <HorizontalBars items={data.sources || []} color="#615FFF" />
                </div>

                <div className="rounded-lg border border-[#1E293B] bg-[#0F172B] p-4 sm:p-5">
                  <p className="text-white text-[13px] font-medium mb-4">referring-domains</p>
                  <HorizontalBars items={data.referrers || []} color="#FFB86A" empty="no external referrer domains yet" />
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="rounded-lg border border-[#1E293B] bg-[#0F172B] p-4 sm:p-5">
                  <p className="text-white text-[13px] font-medium mb-4">top-landing-pages</p>
                  <HorizontalBars
                    items={[...(data.pages || [])]
                      .filter((p) => p.entries > 0)
                      .sort((a, b) => b.entries - a.entries)
                      .slice(0, 8)
                      .map((p) => ({ name: p.title || p.path, total: p.entries }))}
                    color="#38BDF8"
                    empty="no entry sessions recorded yet"
                  />
                </div>

                <div className="rounded-lg border border-[#1E293B] bg-[#0F172B] p-4 sm:p-5 flex flex-col gap-4">
                  <div>
                    <p className="text-white text-[13px] font-medium mb-3">utm-campaigns</p>
                    <HorizontalBars items={data.campaigns || []} color="#FFD166" empty="no UTM campaigns used yet" />
                  </div>
                  <div className="border-t border-[#1E293B] pt-3">
                    <p className="text-white text-[13px] font-medium mb-3">utm-search-terms</p>
                    {(!data.searchTerms || data.searchTerms.length === 0) ? (
                      <p className="text-[11px] text-[#68768C]">// no utm_term parameters recorded yet</p>
                    ) : (
                      <div className="flex flex-col gap-1.5">
                        {data.searchTerms.map((t) => (
                          <div key={t.name} className="flex items-center justify-between gap-2 px-3 py-1.5 rounded bg-[#081224] border border-[#1E293B] text-[11px]">
                            <span className="text-white truncate">{t.name}</span>
                            <div className="flex items-center gap-2 shrink-0">
                              <span className="text-[#C27AFF] font-semibold tabular-nums">{t.total}</span>
                              <button
                                type="button"
                                onClick={() => requestDeleteTerm(t.name)}
                                title={`Delete term ${t.name}`}
                                className="w-6 h-6 rounded border border-[#314158] text-[#68768C] hover:text-[#FF6B6B] hover:border-[#FF6B6B66] flex items-center justify-center cursor-pointer"
                              >
                                <TrashIcon className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ══════════════════ TAB 5: VISITORS LOG ══════════════════ */}
          {tab === "visitors" && (
            <div className="rounded-lg border border-[#1E293B] bg-[#0F172B] overflow-hidden">
              <div className="p-4 border-b border-[#1E293B] flex flex-col sm:flex-row sm:items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2 flex-wrap flex-1">
                  <input
                    type="text"
                    placeholder="Search URL, country, source, browser..."
                    value={logQuery}
                    onChange={(e) => setLogQuery(e.target.value)}
                    className="w-full sm:w-64 bg-[#020618] py-1.5 px-3 rounded-md border border-[#314158] text-[11px] text-white placeholder:text-[#68768C] outline-none focus:border-[#615FFF]"
                  />
                  <select
                    value={logChannel}
                    onChange={(e) => setLogChannel(e.target.value)}
                    className="bg-[#020618] py-1.5 px-2.5 rounded-md border border-[#314158] text-[11px] text-[#90A1B9] outline-none cursor-pointer"
                  >
                    <option value="All">All Channels</option>
                    <option value="Search">Organic &amp; AI Search</option>
                    <option value="Direct">Direct</option>
                    <option value="Social">Social</option>
                    <option value="Referral">Referral</option>
                    <option value="Internal">Internal Nav</option>
                  </select>
                  <select
                    value={logDevice}
                    onChange={(e) => setLogDevice(e.target.value)}
                    className="bg-[#020618] py-1.5 px-2.5 rounded-md border border-[#314158] text-[11px] text-[#90A1B9] outline-none cursor-pointer"
                  >
                    <option value="All">All Devices</option>
                    <option value="Mobile">Mobile</option>
                    <option value="Desktop">Desktop</option>
                    <option value="Tablet">Tablet</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => setLogOnlyArticles((v) => !v)}
                    className={`text-[10px] px-2.5 py-1.5 rounded-md border cursor-pointer ${
                      logOnlyArticles
                        ? "border-[#00D5BE] bg-[#00D5BE18] text-[#00D5BE]"
                        : "border-[#314158] bg-[#081224] text-[#90A1B9]"
                    }`}
                  >
                    Articles only
                  </button>
                </div>
                <button
                  type="button"
                  onClick={exportVisitsCsv}
                  className="shrink-0 text-[10px] px-3 py-1.5 rounded-md border border-[#314158] text-[#90A1B9] hover:text-white hover:border-[#00D5BE] cursor-pointer"
                >
                  ↓ export CSV
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[820px]">
                  <thead>
                    <tr className="border-b border-[#1E293B] text-[10px] uppercase tracking-wider text-[#68768C] bg-[#081224]">
                      <th className="py-2.5 px-4 font-medium">Time</th>
                      <th className="py-2.5 px-3 font-medium">URL / Article</th>
                      <th className="py-2.5 px-3 font-medium">Country</th>
                      <th className="py-2.5 px-3 font-medium">Source</th>
                      <th className="py-2.5 px-3 font-medium">Device / Browser</th>
                      <th className="py-2.5 px-3 font-medium">Flags</th>
                      <th className="py-2.5 px-3 font-medium text-right">Time / ID</th>
                      <th className="py-2.5 px-3 font-medium text-right">Del</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredVisits.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="py-10 text-center text-[11px] text-[#68768C]">
                          // individual visit log fills automatically as new visitors arrive
                        </td>
                      </tr>
                    ) : (
                      filteredVisits.slice(0, 120).map((rv, i) => (
                        <tr
                          key={`${rv.time}-${i}`}
                          className="border-b border-[#1E293B]/60 hover:bg-[#615FFF0c] text-[11px]"
                        >
                          <td className="py-2.5 px-4 text-[#90A1B9] whitespace-nowrap tabular-nums">
                            {formatClock(rv.time)}
                            <span className="block text-[9px] text-[#4B576D]">
                              {formatRelativeTime(rv.time)}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 max-w-[260px]">
                            <button
                              type="button"
                              onClick={() => setSelectedPath(rv.path)}
                              className="text-left hover:text-[#00D5BE] transition-colors cursor-pointer max-w-full"
                            >
                              <span className="block text-white truncate">{rv.title || rv.path}</span>
                              {rv.title && (
                                <span className="block text-[9px] text-[#68768C] truncate">{rv.path}</span>
                              )}
                            </button>
                          </td>
                          <td className="py-2.5 px-3 whitespace-nowrap">
                            <span className="text-[10px] font-mono text-[#38BDF8] bg-[#38BDF815] border border-[#38BDF833] px-1.5 py-0.5 rounded">
                              {rv.country}
                            </span>
                            <span className="ml-1.5 text-[10px] text-[#68768C]">{rv.countryName}</span>
                          </td>
                          <td className="py-2.5 px-3 whitespace-nowrap">
                            <span className={`text-[10px] px-1.5 py-0.5 rounded border ${channelBadgeClass(rv.channel)}`}>
                              {rv.source}
                            </span>
                            {rv.refHost && (
                              <span className="block text-[9px] text-[#4B576D] mt-0.5">{rv.refHost}</span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 text-[#90A1B9] whitespace-nowrap text-[10px]">
                            {rv.device} · {rv.browser}
                            <span className="block text-[#4B576D]">{rv.os}</span>
                          </td>
                          <td className="py-2.5 px-3 whitespace-nowrap">
                            <div className="flex items-center gap-1">
                              {rv.isEntry && (
                                <span className="text-[9px] text-[#FFB86A] bg-[#FFB86A15] border border-[#FFB86A33] px-1.5 py-0.5 rounded">
                                  entry
                                </span>
                              )}
                              {rv.isReturning && (
                                <span className="text-[9px] text-[#4ADE80] bg-[#4ADE8015] border border-[#4ADE8033] px-1.5 py-0.5 rounded">
                                  return
                                </span>
                              )}
                              {!rv.isEntry && !rv.isReturning && (
                                <span className="text-[9px] text-[#4B576D]">nav</span>
                              )}
                            </div>
                          </td>
                          <td className="py-2.5 px-3 text-right whitespace-nowrap tabular-nums text-[10px]">
                            <span className="text-[#C27AFF]">
                              {rv.engagedSec > 0 ? formatDuration(rv.engagedSec) : "—"}
                            </span>
                            <span className="block text-[#4B576D] font-mono">
                              #{rv.visitorId || rv.sessionId || "anon"}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-right">
                            <button
                              type="button"
                              onClick={() => requestDeleteVisit(rv)}
                              title="Delete this visit entry"
                              aria-label="Delete this visit entry"
                              className="inline-flex items-center justify-center w-7 h-7 rounded-md border border-[#314158] text-[#68768C] hover:text-[#FF6B6B] hover:border-[#FF6B6B66] hover:bg-[#FF6B6B14] transition-colors cursor-pointer"
                            >
                              <TrashIcon className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              <div className="px-4 py-2.5 bg-[#081224] text-[10px] text-[#68768C] flex items-center justify-between flex-wrap gap-2">
                <span>Anonymous hashed visitor IDs (privacy-safe, max 300 rolling entries)</span>
                <span className="tabular-nums">{filteredVisits.length} matched</span>
              </div>
            </div>
          )}

          {/* ══════════════════ TAB 6: CLICKS & EVENTS ══════════════════ */}
          {tab === "interactions" && (
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <KpiCard label="total clicks" value={data.totalClicks} accent="#FFB86A" />
                <KpiCard label="today clicks" value={data.todayClicks} accent="#4ADE80" />
                <KpiCard label="7d clicks" value={data.weekClicks} accent="#615FFF" />
                <KpiCard label="tracked types" value={data.clicksByType?.length || 0} accent="#00D5BE" />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="rounded-lg border border-[#1E293B] bg-[#0F172B] p-4 sm:p-5">
                  <p className="text-white text-[13px] font-medium mb-4">top-clicked-items</p>
                  {(!data.topClickItems || data.topClickItems.length === 0) ? (
                    <p className="text-[11px] text-[#68768C] py-4">// no clicks recorded yet</p>
                  ) : (
                    <div className="flex flex-col gap-2">
                      {data.topClickItems.map((c, i) => (
                        <div
                          key={`${c.targetType}-${c.targetId}-${i}`}
                          className="flex items-center justify-between gap-2 px-3 py-2 rounded-md bg-[#081224] border border-[#1E293B] text-[11px]"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-[9px] uppercase px-1.5 py-0.5 rounded bg-[#FFB86A1A] text-[#FFB86A] border border-[#FFB86A33] shrink-0">
                              {c.targetType}
                            </span>
                            <span className="text-white truncate">{c.targetLabel || c.targetId}</span>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="text-[#FFB86A] font-bold tabular-nums">{c.total || 0}</span>
                            <button
                              type="button"
                              onClick={() => requestDeleteClickSummary(c)}
                              title="Reset clicks for this item"
                              className="w-6 h-6 rounded border border-[#314158] text-[#68768C] hover:text-[#FF6B6B] hover:border-[#FF6B6B66] flex items-center justify-center cursor-pointer"
                            >
                              <TrashIcon className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div className="rounded-lg border border-[#1E293B] bg-[#0F172B] p-4 sm:p-5">
                  <p className="text-white text-[13px] font-medium mb-4">clicks-by-type</p>
                  <HorizontalBars
                    items={(data.clicksByType || []).map((c) => ({ name: c.type, total: c.total }))}
                    color="#00D5BE"
                    empty="no click types yet"
                  />
                </div>
              </div>

              <div className="rounded-lg border border-[#1E293B] bg-[#0F172B] p-4 sm:p-5">
                <p className="text-white text-[13px] font-medium mb-3">recent-interactions</p>
                {!data.recentClicks || data.recentClicks.length === 0 ? (
                  <p className="text-[11px] text-[#68768C] py-4">// no recent interactions yet</p>
                ) : (
                  <div className="flex flex-col gap-1.5 max-h-[360px] overflow-y-auto">
                    {data.recentClicks.map((ev, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between gap-3 px-3 py-2 rounded-md bg-[#081224] border border-[#1E293B] text-[11px]"
                      >
                        <div className="flex items-center gap-2 min-w-0 flex-wrap">
                          <span className="text-[9px] uppercase px-1.5 py-0.5 rounded bg-[#615FFF1A] text-[#A5B4FC] border border-[#615FFF33] shrink-0">
                            {ev.targetType || "click"}
                          </span>
                          <span className="text-white truncate">{ev.targetLabel || ev.targetId}</span>
                          <button
                            type="button"
                            onClick={() => setSelectedPath(ev.path || "/")}
                            className="text-[10px] text-[#68768C] hover:text-[#00D5BE] cursor-pointer"
                          >
                            {ev.path || "/"}
                          </button>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-[10px] text-[#4B576D] tabular-nums">
                            {formatRelativeTime(ev.time)}
                          </span>
                          <button
                            type="button"
                            onClick={() => requestDeleteClick(ev)}
                            title="Delete this click event"
                            aria-label="Delete this click event"
                            className="inline-flex items-center justify-center w-6 h-6 rounded border border-[#314158] text-[#68768C] hover:text-[#FF6B6B] hover:border-[#FF6B6B66] hover:bg-[#FF6B6B14] transition-colors cursor-pointer"
                          >
                            <TrashIcon className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}

      {/* Per-URL Inspector Slide-Over Drawer */}
      <UrlInspectorDrawer
        page={selectedPage}
        onClose={() => setSelectedPath(null)}
        onDeleteVisit={requestDeleteVisit}
        onDeletePath={requestDeletePath}
        suspendEscape={Boolean(pendingDelete)}
      />

      {/* Safety confirmation modal */}
      {pendingDelete && (
        <ConfirmDialog
          title={pendingDelete.title}
          message={pendingDelete.message}
          confirmLabel={pendingDelete.confirmLabel}
          requireText={pendingDelete.requireText || ""}
          busy={deleteBusy}
          onCancel={() => {
            if (!deleteBusy) setPendingDelete(null);
          }}
          onConfirm={confirmDelete}
        />
      )}
    </div>
  );
}
