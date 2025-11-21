import crypto from "crypto";

const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
const ADMIN_SECRET = process.env.ADMIN_SECRET ?? "change-me-admin-secret";

type SessionPayload = { email: string; exp: number };

export function verifyCredentials(email: string, password: string) {
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    return false;
  }
  return email === ADMIN_EMAIL && password === ADMIN_PASSWORD;
}

export function createSessionToken(email: string) {
  const payload: SessionPayload = {
    email,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 days
  };
  const payloadBase = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = sign(payloadBase);
  return `${payloadBase}.${sig}`;
}

export function parseSessionToken(token: string | undefined | null): SessionPayload | null {
  if (!token) return null;
  const [payloadBase, sig] = token.split(".");
  if (!payloadBase || !sig) return null;
  if (sign(payloadBase) !== sig) return null;
  try {
    const payload = JSON.parse(Buffer.from(payloadBase, "base64url").toString("utf8")) as SessionPayload;
    if (payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

function sign(payloadBase: string) {
  return crypto.createHmac("sha256", ADMIN_SECRET).update(payloadBase).digest("base64url");
}
