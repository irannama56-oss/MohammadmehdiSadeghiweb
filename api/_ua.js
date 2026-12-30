/* Pure-JS User-Agent, Referrer & Acquisition parser (underscore-prefixed so
   Vercel keeps total serverless function count at 1). */

const SEARCH_ENGINES = [
  [/google\./i, "Google"],
  [/bing\.com/i, "Bing"],
  [/duckduckgo\.com/i, "DuckDuckGo"],
  [/yahoo\./i, "Yahoo"],
  [/yandex\./i, "Yandex"],
  [/baidu\.com/i, "Baidu"],
  [/search\.brave\.com/i, "Brave Search"],
  [/ecosia\.org/i, "Ecosia"],
  [/startpage\.com/i, "Startpage"],
  [/qwant\.com/i, "Qwant"],
];

const AI_ENGINES = [
  [/chatgpt\.com|chat\.openai\.com/i, "ChatGPT"],
  [/perplexity\.ai/i, "Perplexity"],
  [/claude\.ai/i, "Claude"],
  [/gemini\.google\.com/i, "Gemini"],
  [/copilot\.microsoft\.com/i, "Copilot"],
  [/phind\.com/i, "Phind"],
  [/you\.com/i, "You.com"],
];

const SOCIAL_SITES = [
  [/linkedin\.com|lnkd\.in/i, "LinkedIn"],
  [/t\.me|telegram\./i, "Telegram"],
  [/instagram\.com/i, "Instagram"],
  [/(?:^|\.)(?:twitter\.com|x\.com|t\.co)$/i, "X / Twitter"],
  [/github\.com/i, "GitHub"],
  [/youtube\.com|youtu\.be/i, "YouTube"],
  [/reddit\.com/i, "Reddit"],
  [/facebook\.com|fb\.com/i, "Facebook"],
  [/threads\.net/i, "Threads"],
  [/virgool\.io/i, "Virgool"],
  [/medium\.com/i, "Medium"],
  [/dev\.to/i, "Dev.to"],
  [/discord\.com/i, "Discord"],
  [/whatsapp\.com|wa\.me/i, "WhatsApp"],
];

const EMAIL_HOSTS = [/mail\.google\.com|outlook\.live\.com|mail\.yahoo\.com|mail\./i];

export function normalizePath(raw) {
  let p = String(raw || "/").trim();
  if (!p) return "/";
  const qIdx = p.search(/[?#]/);
  if (qIdx !== -1) p = p.slice(0, qIdx);
  if (!p.startsWith("/")) p = `/${p}`;
  if (p.length > 1) p = p.replace(/\/+$/, "");
  return p.slice(0, 200) || "/";
}

export function classifyPageType(path) {
  const p = normalizePath(path);
  if (p === "/") return "Home";
  if (p === "/blog") return "Blog";
  if (p.startsWith("/blog/")) return "Article";
  if (p === "/project" || p === "/projects") return "Projects";
  if (p === "/about") return "About";
  if (p === "/contact") return "Contact";
  if (p.startsWith("/Projects/")) return "Demo";
  if (p === "/404" || p === "/not-found") return "404";
  return "Other";
}

export function parseUserAgent(uaRaw) {
  const ua = String(uaRaw || "");
  if (!ua) return { device: "Unknown", browser: "Unknown", os: "Unknown" };

  let device = "Desktop";
  if (/iPad|Tablet|PlayBook|Silk|(Android(?!.*Mobile))/i.test(ua)) {
    device = "Tablet";
  } else if (/Mobile|iPhone|iPod|Android|webOS|BlackBerry|IEMobile|Opera Mini/i.test(ua)) {
    device = "Mobile";
  }

  let os = "Other";
  if (/Windows Phone/i.test(ua)) os = "Windows Phone";
  else if (/Windows NT/i.test(ua)) os = "Windows";
  else if (/Android/i.test(ua)) os = "Android";
  else if (/iPhone|iPad|iPod/i.test(ua)) os = "iOS";
  else if (/CrOS/i.test(ua)) os = "ChromeOS";
  else if (/Mac OS X|Macintosh/i.test(ua)) os = "macOS";
  else if (/Linux|Ubuntu|Fedora/i.test(ua)) os = "Linux";

  let browser = "Other";
  if (/Telegram/i.test(ua)) browser = "Telegram";
  else if (/Instagram/i.test(ua)) browser = "Instagram";
  else if (/Edg(?:A|iOS)?\//i.test(ua)) browser = "Edge";
  else if (/OPR\/|Opera/i.test(ua)) browser = "Opera";
  else if (/SamsungBrowser/i.test(ua)) browser = "Samsung";
  else if (/YaBrowser/i.test(ua)) browser = "Yandex";
  else if (/Firefox|FxiOS/i.test(ua)) browser = "Firefox";
  else if (/Chrome|CriOS/i.test(ua)) browser = "Chrome";
  else if (/Safari/i.test(ua)) browser = "Safari";

  return { device, browser, os };
}

export function extractHost(rawUrl) {
  const s = String(rawUrl || "").trim();
  if (!s) return "";
  try {
    const u = new URL(s);
    if (!/^https?:$/i.test(u.protocol)) return "";
    return u.hostname.replace(/^www\./i, "").toLowerCase().slice(0, 120);
  } catch {
    return "";
  }
}

export function parseAcquisition({ referrer = "", utmSource = "", utmMedium = "", utmCampaign = "", utmTerm = "", selfHost = "" } = {}) {
  const cleanHost = String(selfHost || "").replace(/^www\./i, "").toLowerCase();
  const refHost = extractHost(referrer);
  const srcParam = String(utmSource || "").trim().slice(0, 60);
  const medParam = String(utmMedium || "").trim().toLowerCase().slice(0, 40);
  const campaign = String(utmCampaign || "").trim().slice(0, 80);
  const term = String(utmTerm || "").trim().slice(0, 80);

  const isInternal = Boolean(
    refHost &&
    (refHost === cleanHost ||
      refHost === "localhost" ||
      refHost === "127.0.0.1" ||
      (cleanHost && refHost.endsWith(`.${cleanHost}`))),
  );

  // Explicit UTM tagging wins first
  if (srcParam) {
    let channel = "Campaign";
    if (/organic|seo|search/i.test(medParam)) channel = "Organic Search";
    else if (/social|smm/i.test(medParam)) channel = "Social";
    else if (/email|newsletter/i.test(medParam)) channel = "Email";
    else if (/cpc|ppc|paid|ads/i.test(medParam)) channel = "Paid";
    else if (/referral/i.test(medParam)) channel = "Referral";
    else if (/ai|llm/i.test(medParam)) channel = "AI Search";
    return {
      source: srcParam,
      channel,
      refHost: isInternal ? "" : refHost,
      campaign,
      term,
      isInternal: false,
    };
  }

  if (!refHost || isInternal) {
    return {
      source: "Direct",
      channel: "Direct",
      refHost: "",
      campaign,
      term,
      isInternal,
    };
  }

  for (const [rx, name] of AI_ENGINES) {
    if (rx.test(refHost)) {
      return { source: name, channel: "AI Search", refHost, campaign, term, isInternal: false };
    }
  }
  for (const [rx, name] of SEARCH_ENGINES) {
    if (rx.test(refHost)) {
      return { source: name, channel: "Organic Search", refHost, campaign, term, isInternal: false };
    }
  }
  for (const [rx, name] of SOCIAL_SITES) {
    if (rx.test(refHost)) {
      return { source: name, channel: "Social", refHost, campaign, term, isInternal: false };
    }
  }
  for (const rx of EMAIL_HOSTS) {
    if (rx.test(refHost)) {
      return { source: "Email", channel: "Email", refHost, campaign, term, isInternal: false };
    }
  }

  return {
    source: refHost,
    channel: "Referral",
    refHost,
    campaign,
    term,
    isInternal: false,
  };
}
