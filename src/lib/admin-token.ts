// HMAC-signed, expiring admin token. Web Crypto only, no Next imports,
// so proxy.ts can use it as well as server code.

export const ADMIN_COOKIE = "tt_admin";
export const MAX_AGE = 60 * 60 * 24 * 14; // 14 days

const encoder = new TextEncoder();

function secret() {
  const value = process.env.ADMIN_SECRET;
  if (!value || value.length < 32)
    throw new Error("ADMIN_SECRET must be set to at least 32 characters (see .env.example).");
  return value;
}

async function hmacKey() {
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(secret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

const toHex = (buf: ArrayBuffer) =>
  Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
const fromHex = (hex: string) => Uint8Array.from(hex.match(/../g) ?? [], (b) => parseInt(b, 16));

async function sign(value: string) {
  return toHex(await crypto.subtle.sign("HMAC", await hmacKey(), encoder.encode(value)));
}

// crypto.subtle.verify compares in constant time
async function matches(value: string, signatureHex: string) {
  if (!/^[0-9a-f]{64}$/.test(signatureHex)) return false;
  return crypto.subtle.verify(
    "HMAC",
    await hmacKey(),
    fromHex(signatureHex),
    encoder.encode(value),
  );
}

export async function createToken(now = Date.now()) {
  const expires = String(Math.floor(now / 1000) + MAX_AGE);
  return `${expires}.${await sign(`admin:${expires}`)}`;
}

export async function verifyToken(token: string | undefined, now = Date.now()) {
  if (!token) return false;
  const [expires, signature] = token.split(".");
  if (!expires || !signature || Number(expires) * 1000 < now) return false;
  return matches(`admin:${expires}`, signature);
}

// Compares HMACs of both passwords so the check doesn't leak timing
export async function passwordMatches(input: string) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) throw new Error("ADMIN_PASSWORD is not set (see .env.example).");
  return matches(`pw:${input}`, await sign(`pw:${expected}`));
}
