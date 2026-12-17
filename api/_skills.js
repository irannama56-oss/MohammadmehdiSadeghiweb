import { listData } from "./_data.js";
import { dbConfigured, pgListSkills, pgEnsureSkills } from "./_pg.js";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "method not allowed" });
  }
  const bundled = (await listData("skills.json")) || [];
  const defaults = Array.isArray(bundled) ? bundled : [];

  let skills = [];
  if (dbConfigured()) {
    // make sure default skills (Node.js, …) exist before reading the table
    await pgEnsureSkills(defaults).catch(() => {});
    const dbRows = await pgListSkills();
    if (dbRows) skills = dbRows;
  }
  if (!skills.length) {
    skills = defaults;
  }
  res.json({ skills: Array.isArray(skills) ? skills : [] });
}
