/* POST /api/admin/password — change the admin password from the panel.
   Stores a salted scrypt hash in DB, bumps token_version so every previously
   issued token stops working, and sets a fresh HttpOnly session cookie. */

import {
  loadConfig,
  saveAdminPassword,
  hashPassword,
  verifyPassword,
  requireAuth,
  rateCheck,
  clientIP,
  rateFail,
  rateSuccess,
  issueToken,
  setSessionCookie,
  TOKEN_TTL,
} from "../_lib.js";

const MIN_PASSWORD_LEN = 12;

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "method not allowed" });
  }

  const cfg = await loadConfig();
  const payload = requireAuth(req, res);
  if (payload === null) return;

  const body = req.body || {};
  const currentPassword = String(body.currentPassword ?? "");
  const newPassword = String(body.newPassword ?? "");

  if (!currentPassword || !newPassword) {
    return res
      .status(400)
      .json({ error: "currentPassword and newPassword are required" });
  }
  if (newPassword.length < MIN_PASSWORD_LEN) {
    return res
      .status(400)
      .json({ error: `new password must be at least ${MIN_PASSWORD_LEN} characters` });
  }

  const key = `${clientIP(req)}::password`;
  const allowed = await rateCheck(req, "password", false);
  if (!allowed) {
    return res.status(429).json({ error: "too many attempts, try again later" });
  }

  const passCheck = verifyPassword(currentPassword, cfg.password_sha256);
  if (!passCheck.valid) {
    await rateFail(key);
    await new Promise((r) => setTimeout(r, 250));
    return res.status(401).json({ error: "current password is incorrect" });
  }

  await rateSuccess(key);
  const hashed = hashPassword(newPassword);
  const next = await saveAdminPassword(cfg.username, hashed, true);
  const newToken = issueToken(next.username);
  if (newToken) setSessionCookie(req, res, newToken);

  res.json({
    ok: true,
    username: next.username,
    env: {
      name: "VERCEL_ADMIN_PASSWORD_HASH",
      value: hashed,
    },
    expires_in: TOKEN_TTL,
  });
}
