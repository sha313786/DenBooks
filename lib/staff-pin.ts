import crypto from "node:crypto";

const SCRYPT_PREFIX = "scrypt$";
const KEY_LEN = 32;

export function hashPin(pin: string): string {
  const clean = String(pin).trim();
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(clean, salt, KEY_LEN).toString("hex");
  return `${SCRYPT_PREFIX}${salt}$${derived}`;
}

export function verifyPin(
  inputPin: string,
  storedPin: string | null | undefined
): { ok: boolean; needsRehash: boolean } {
  const cleanInput = String(inputPin || "").trim();
  const cleanStored = String(storedPin || "").trim();
  if (!cleanInput || !cleanStored) return { ok: false, needsRehash: false };

  if (cleanStored.startsWith(SCRYPT_PREFIX)) {
    const parts = cleanStored.split("$");
    if (parts.length !== 3) return { ok: false, needsRehash: false };
    const [, salt, hexHash] = parts;
    if (!salt || !hexHash) return { ok: false, needsRehash: false };
    const expected = Buffer.from(hexHash, "hex");
    const actual = crypto.scryptSync(cleanInput, salt, expected.length);
    const ok = expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
    return { ok, needsRehash: false };
  }

  // Constant-time legacy plaintext check — transparently upgrades to scrypt on success
  const a = Buffer.from(cleanInput, "utf8");
  const b = Buffer.from(cleanStored, "utf8");
  if (a.length !== b.length) return { ok: false, needsRehash: false };
  const ok = crypto.timingSafeEqual(a, b);
  return { ok, needsRehash: ok };
}
