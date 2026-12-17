import { requireAuth } from "../_lib.js";
import { BUNDLED, listData, saveData } from "../_data.js";
import {
  dbConfigured,
  pgListProjects,
  pgReplaceProjects,
} from "../_pg.js";

/* Union bundled stack tags into DB rows by title (same rule as the public
   endpoint) so a stack correction shipped in the repo also shows up here. */
function mergeBundledStacks(rows, bundled) {
  if (!Array.isArray(rows) || !Array.isArray(bundled)) return rows;
  const byTitle = new Map(
    bundled.map((p) => [String(p?.title || "").trim().toLowerCase(), p])
  );
  return rows.map((row) => {
    const b = byTitle.get(String(row?.title || "").trim().toLowerCase());
    if (!b || !Array.isArray(b.category)) return row;
    const current = Array.isArray(row.category) ? row.category : [];
    const merged = [...current];
    for (const tag of b.category) if (!merged.includes(tag)) merged.push(tag);
    return merged.length === current.length ? row : { ...row, category: merged };
  });
}

/* Projects live in the `projects` table (project_type = 'web' | 'mini')
   when Postgres is configured — a real row per project, ordered by
   display_order, so reordering sticks across cold starts. */

export default async function handler(req, res) {
  if (requireAuth(req, res) === null) return;
  const body = req.body || {};
  const type = req.query.type || body.type || "web";
  const name = type === "mini" ? "mini-projects.json" : "projects.json";

  const load = async () => {
    const fileProjects = (await listData(name)) || [];
    const bundledProjects = Array.isArray(fileProjects) ? fileProjects : [];
    if (dbConfigured()) {
      const rows = await pgListProjects(type);
      if (rows && rows.length > 0) {
        return mergeBundledStacks(rows, BUNDLED[name]);
      } else if (bundledProjects.length > 0) {
        await pgReplaceProjects(type, bundledProjects).catch(() => {});
        return bundledProjects;
      }
    }
    return bundledProjects;
  };

  const persist = async (list) => {
    await saveData(name, list);
    if (dbConfigured()) await pgReplaceProjects(type, list);
  };

  if (req.method === "GET") {
    return res.json({ projects: await load() });
  }

  const projects = await load();
  const nextId = () => projects.reduce((m, p) => Math.max(m, p.id || 0), 0) + 1;

  if (req.method === "POST") {
    const title = String(body.title || "").trim();
    if (!title) return res.status(400).json({ error: "title is required" });
    const entry = {
      id: nextId(),
      url: String(body.url || "").trim(),
      title,
      description: String(body.description || "").trim(),
      category: Array.isArray(body.category) ? body.category : [],
      image: String(body.image || "").trim(),
      githubUrl: String(body.githubUrl || "").trim() || null,
      clone: Boolean(body.clone),
    };
    projects.push(entry);
    await persist(projects);
    return res.json({ ok: true, project: entry });
  }
  if (req.method === "PUT") {
    if (Array.isArray(body.projects)) {
      await persist(body.projects);
      return res.json({ ok: true, projects: await load() });
    }
    const id = body.id;
    if (id == null) return res.status(400).json({ error: "id is required" });
    const p = projects.find((x) => String(x.id) === String(id));
    if (!p) return res.status(404).json({ error: "project not found" });
    if (body.title != null) p.title = String(body.title).trim();
    if (body.url != null) p.url = String(body.url).trim();
    if (body.description != null) p.description = String(body.description).trim();
    if (body.image != null) p.image = String(body.image).trim();
    if (body.githubUrl != null) p.githubUrl = String(body.githubUrl).trim() || null;
    if (body.clone != null) p.clone = Boolean(body.clone);
    if (Array.isArray(body.category)) p.category = body.category;
    await persist(projects);
    return res.json({ ok: true });
  }
  if (req.method === "DELETE") {
    const id = body.id ?? req.query.id;
    if (id == null) return res.status(400).json({ error: "id is required" });
    const before = projects.length;
    const filtered = projects.filter((x) => String(x.id) !== String(id));
    if (filtered.length === before) {
      return res.status(404).json({ error: "project not found" });
    }
    await persist(filtered);
    return res.json({ ok: true });
  }
  res.status(405).json({ error: "method not allowed" });
}
