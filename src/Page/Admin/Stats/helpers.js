export function formatDuration(seconds) {
  const s = Math.max(0, Math.round(Number(seconds) || 0));
  if (s === 0) return "0s";
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const rem = s % 60;
  if (m < 60) return rem > 0 ? `${m}m ${rem}s` : `${m}m`;
  const h = Math.floor(m / 60);
  return `${h}h ${m % 60}m`;
}

export function formatRelativeTime(iso) {
  if (!iso) return "—";
  const ts = new Date(iso).getTime();
  if (Number.isNaN(ts)) return "—";
  const diff = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 86400 * 30) return `${Math.floor(diff / 86400)}d ago`;
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export function formatClock(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

export function formatShortDate(d) {
  if (!d) return "";
  const parts = String(d).split("-");
  return parts.length === 3 ? `${parts[1]}/${parts[2]}` : d;
}

export function formatMonth(m) {
  if (!m) return "";
  const [, mm] = String(m).split("-");
  const names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return names[parseInt(mm, 10) - 1] || m;
}

export function formatHour(h) {
  const m = /\s(\d{2}:\d{2})$/.exec(String(h || ""));
  return m ? m[1] : String(h || "");
}

export const CHANNEL_COLORS = {
  "Organic Search": "#00D5BE",
  "AI Search": "#C27AFF",
  Social: "#38BDF8",
  Direct: "#615FFF",
  Referral: "#FFB86A",
  Email: "#4ADE80",
  Campaign: "#FFD166",
  Paid: "#FF6B6B",
  Internal: "#4B576D",
};

export const TYPE_STYLES = {
  Article: "text-[#00D5BE] bg-[#00D5BE18] border-[#00D5BE40]",
  Home: "text-[#615FFF] bg-[#615FFF18] border-[#615FFF40]",
  Blog: "text-[#C27AFF] bg-[#C27AFF18] border-[#C27AFF40]",
  Projects: "text-[#FFB86A] bg-[#FFB86A18] border-[#FFB86A40]",
  About: "text-[#38BDF8] bg-[#38BDF818] border-[#38BDF840]",
  Contact: "text-[#4ADE80] bg-[#4ADE8018] border-[#4ADE8040]",
  Demo: "text-[#FFD166] bg-[#FFD16618] border-[#FFD16640]",
  404: "text-[#FF6B6B] bg-[#FF6B6B18] border-[#FF6B6B40]",
  Other: "text-[#90A1B9] bg-[#90A1B918] border-[#90A1B940]",
};

export function channelBadgeClass(channel) {
  switch (channel) {
    case "Organic Search":
      return "text-[#00D5BE] bg-[#00D5BE18] border-[#00D5BE40]";
    case "AI Search":
      return "text-[#C27AFF] bg-[#C27AFF18] border-[#C27AFF40]";
    case "Social":
      return "text-[#38BDF8] bg-[#38BDF818] border-[#38BDF840]";
    case "Referral":
      return "text-[#FFB86A] bg-[#FFB86A18] border-[#FFB86A40]";
    case "Direct":
      return "text-[#A5B4FC] bg-[#615FFF18] border-[#615FFF40]";
    case "Email":
      return "text-[#4ADE80] bg-[#4ADE8018] border-[#4ADE8040]";
    case "Campaign":
    case "Paid":
      return "text-[#FFD166] bg-[#FFD16618] border-[#FFD16640]";
    default:
      return "text-[#90A1B9] bg-[#1E293B] border-[#314158]";
  }
}

export function escapeCsvCell(val) {
  const s = String(val ?? "");
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function downloadCsv(filename, headers, rows) {
  if (typeof window === "undefined") return;
  const csv = [
    headers.map(escapeCsvCell).join(","),
    ...rows.map((row) => row.map(escapeCsvCell).join(",")),
  ].join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
