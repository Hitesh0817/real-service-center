import crypto from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import { connectToDatabase } from "../db/mongoose.js";
import { AdminAccountModel } from "../models/AdminAccount.js";
import { AdminSessionModel } from "../models/AdminSession.js";
import { AuthRateLimitModel } from "../models/AuthRateLimit.js";

const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_FAILED_ATTEMPTS = 5;
const SCRYPT_KEY_LENGTH = 64;

export interface AuthenticatedAdmin {
  username: string;
  role: "admin";
  authSource: "env" | "database";
  expiresAt: string;
  tokenHash: string;
}

export interface AdminRequest extends Request {
  admin?: AuthenticatedAdmin;
}

interface RateLimitBucket {
  count: number;
  resetAt: number;
}

// Secondary in-memory fallback used only if MongoDB rate-limit storage is unreachable
const failedLoginBuckets = new Map<string, RateLimitBucket>();

function pruneExpiredBuckets(): void {
  const now = Date.now();
  for (const [key, bucket] of failedLoginBuckets.entries()) {
    if (bucket.resetAt <= now) {
      failedLoginBuckets.delete(key);
    }
  }
}

function getClientKey(req: Request): string {
  return (req.ip || req.socket?.remoteAddress || "unknown").slice(0, 64);
}

function checkRateLimitMemory(keys: string[]): { limited: boolean; retryAfterSec: number } {
  pruneExpiredBuckets();
  const now = Date.now();
  let maxRetryMs = 0;

  for (const key of keys) {
    const bucket = failedLoginBuckets.get(key);
    if (bucket && bucket.resetAt > now && bucket.count >= MAX_FAILED_ATTEMPTS) {
      maxRetryMs = Math.max(maxRetryMs, bucket.resetAt - now);
    }
  }

  return {
    limited: maxRetryMs > 0,
    retryAfterSec: Math.max(1, Math.ceil(maxRetryMs / 1000)),
  };
}

function recordFailedAttemptMemory(keys: string[]): void {
  const now = Date.now();
  for (const key of keys) {
    const existing = failedLoginBuckets.get(key);
    if (!existing || existing.resetAt <= now) {
      failedLoginBuckets.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    } else {
      existing.count += 1;
    }
  }
}

function clearRateLimitMemory(keys: string[]): void {
  for (const key of keys) {
    failedLoginBuckets.delete(key);
  }
}

async function checkRateLimit(keys: string[]): Promise<{ limited: boolean; retryAfterSec: number }> {
  try {
    await connectToDatabase();
    const now = Date.now();
    const docs = await AuthRateLimitModel.find({
      key: { $in: keys },
      resetAt: { $gt: new Date(now) },
    }).lean();

    let maxRetryMs = 0;
    for (const doc of docs) {
      const resetMs = doc.resetAt instanceof Date ? doc.resetAt.getTime() : new Date(doc.resetAt).getTime();
      if (doc.count >= MAX_FAILED_ATTEMPTS && resetMs > now) {
        maxRetryMs = Math.max(maxRetryMs, resetMs - now);
      }
    }

    return {
      limited: maxRetryMs > 0,
      retryAfterSec: Math.max(1, Math.ceil(maxRetryMs / 1000)),
    };
  } catch (err) {
    console.warn(
      "[AdminAuth] Falling back to in-memory rate limit check:",
      err instanceof Error ? err.message : "unknown error"
    );
    return checkRateLimitMemory(keys);
  }
}

async function recordFailedAttempt(keys: string[]): Promise<void> {
  recordFailedAttemptMemory(keys);
  try {
    await connectToDatabase();
    const now = new Date();
    const nextResetAt = new Date(now.getTime() + RATE_LIMIT_WINDOW_MS);

    await Promise.all(
      keys.map(async (key) => {
        const existing = await AuthRateLimitModel.findOne({ key }).lean();
        const isExpired =
          !existing ||
          (existing.resetAt instanceof Date
            ? existing.resetAt.getTime()
            : new Date(existing.resetAt).getTime()) <= now.getTime();

        if (isExpired) {
          try {
            await AuthRateLimitModel.findOneAndUpdate(
              { key },
              { $set: { count: 1, resetAt: nextResetAt } },
              { upsert: true }
            );
          } catch (upsertErr) {
            const code = (upsertErr as { code?: number } | null)?.code;
            if (code === 11000) {
              await AuthRateLimitModel.updateOne({ key }, { $inc: { count: 1 } });
            } else {
              throw upsertErr;
            }
          }
        } else {
          await AuthRateLimitModel.updateOne(
            { key },
            { $inc: { count: 1 } }
          );
        }
      })
    );
  } catch (err) {
    console.warn(
      "[AdminAuth] Failed to persist rate-limit counter in MongoDB:",
      err instanceof Error ? err.message : "unknown error"
    );
  }
}

async function clearRateLimit(keys: string[]): Promise<void> {
  clearRateLimitMemory(keys);
  try {
    await connectToDatabase();
    await AuthRateLimitModel.deleteMany({ key: { $in: keys } });
  } catch (err) {
    console.warn(
      "[AdminAuth] Failed to clear persisted rate-limit counter:",
      err instanceof Error ? err.message : "unknown error"
    );
  }
}

export function hashPassword(password: string, saltHex?: string): { hashHex: string; saltHex: string } {
  const salt = saltHex ? Buffer.from(saltHex, "hex") : crypto.randomBytes(16);
  const derived = crypto.scryptSync(password, salt, SCRYPT_KEY_LENGTH);
  return {
    hashHex: derived.toString("hex"),
    saltHex: salt.toString("hex"),
  };
}

function verifyPasswordHash(password: string, expectedHashHex: string, saltHex: string): boolean {
  const { hashHex } = hashPassword(password, saltHex);
  const a = Buffer.from(hashHex, "hex");
  const b = Buffer.from(expectedHashHex, "hex");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function safeStringEquals(a: string, b: string): boolean {
  const hashA = crypto.createHash("sha256").update(a, "utf8").digest();
  const hashB = crypto.createHash("sha256").update(b, "utf8").digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export function hashSessionToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken, "utf8").digest("hex");
}

function extractBearerToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || typeof authHeader !== "string") return null;
  const parts = authHeader.trim().split(/\s+/);
  if (parts.length !== 2 || parts[0].toLowerCase() !== "bearer") return null;
  const token = parts[1].trim();
  if (token.length < 20 || token.length > 256) return null;
  return token;
}

function getEnvAdminCredentials(): { username: string; password: string } | null {
  const password = process.env.ADMIN_PASSWORD;
  if (!password || !password.trim()) return null;
  const username = (process.env.ADMIN_USERNAME || "admin").trim().toLowerCase() || "admin";
  return { username, password: password.trim() };
}

function isPlainNonEmptyString(value: unknown, maxLen: number): value is string {
  return typeof value === "string" && value.trim().length > 0 && value.trim().length <= maxLen;
}

export async function createAdminSession(
  username: string,
  authSource: "env" | "database"
): Promise<{ token: string; expiresAt: Date }> {
  await connectToDatabase();
  const rawToken = crypto.randomBytes(32).toString("base64url");
  const tokenHash = hashSessionToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  await AdminSessionModel.create({
    tokenHash,
    username,
    role: "admin",
    authSource,
    expiresAt,
    lastUsedAt: new Date(),
  });

  return { token: rawToken, expiresAt };
}

async function resolveSession(req: Request): Promise<AuthenticatedAdmin | null> {
  const rawToken = extractBearerToken(req);
  if (!rawToken) return null;

  await connectToDatabase();
  const tokenHash = hashSessionToken(rawToken);
  const session = await AdminSessionModel.findOne({ tokenHash });
  if (!session) return null;

  if (session.expiresAt.getTime() <= Date.now()) {
    await AdminSessionModel.deleteOne({ tokenHash });
    return null;
  }

  // Opportunistically refresh lastUsedAt without blocking validation
  AdminSessionModel.updateOne({ tokenHash }, { $set: { lastUsedAt: new Date() } }).catch(() => {});

  return {
    username: session.username,
    role: "admin",
    authSource: session.authSource,
    expiresAt: session.expiresAt.toISOString(),
    tokenHash,
  };
}

/**
 * Express middleware protecting administrative endpoints.
 * Returns HTTP 401 when missing, invalid, revoked, or expired.
 */
export async function requireAdminAuth(
  req: AdminRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const admin = await resolveSession(req);
    if (!admin) {
      res.status(401).json({
        error: "Admin authentication required. Please sign in to continue.",
        code: "UNAUTHORIZED",
      });
      return;
    }
    req.admin = admin;
    next();
  } catch (err) {
    const errObj = err as { message?: string } | null;
    if (errObj?.message && /MONGODB_URI|MongoDB Atlas/i.test(errObj.message)) {
      res.status(503).json({ error: "Authentication service temporarily unavailable." });
      return;
    }
    console.error("[AdminAuth] Session verification failed:", errObj?.message || "unknown error");
    res.status(500).json({ error: "Failed to verify authentication session." });
  }
}

/**
 * Checks whether an admin account is configured (env overrides DB) and whether
 * the caller holds a valid active session. Never exposes credentials or hashes.
 */
export async function handleAdminAuthStatus(req: Request, res: Response): Promise<void> {
  try {
    await connectToDatabase();
    const envAdmin = getEnvAdminCredentials();
    const dbAdminExists = Boolean(await AdminAccountModel.exists({ singletonKey: "primary_admin" }));

    const authMode: "env" | "database" | "none" = envAdmin
      ? "env"
      : dbAdminExists
      ? "database"
      : "none";

    let sessionAdmin: AuthenticatedAdmin | null = null;
    try {
      sessionAdmin = await resolveSession(req);
    } catch {
      sessionAdmin = null;
    }

    res.json({
      configured: authMode !== "none",
      needsSetup: authMode === "none",
      authMode,
      authenticated: Boolean(sessionAdmin),
      admin: sessionAdmin
        ? {
            username: sessionAdmin.username,
            role: sessionAdmin.role,
            expiresAt: sessionAdmin.expiresAt,
          }
        : null,
    });
  } catch (err) {
    console.error("[AdminAuth] Status check failed:", err instanceof Error ? err.message : err);
    res.status(503).json({ error: "Unable to check admin authentication status." });
  }
}

/**
 * One-time first-run admin claim endpoint.
 * Locked whenever ADMIN_PASSWORD is configured in process.env OR an admin account
 * has already been claimed in MongoDB.
 */
export async function handleAdminSetup(req: Request, res: Response): Promise<void> {
  try {
    await connectToDatabase();

    if (getEnvAdminCredentials()) {
      res.status(403).json({
        error: "Admin credentials are already configured via environment secrets.",
      });
      return;
    }

    const existing = await AdminAccountModel.exists({ singletonKey: "primary_admin" });
    if (existing) {
      res.status(409).json({
        error: "Admin account has already been set up. Please sign in.",
      });
      return;
    }

    const body = req.body && typeof req.body === "object" ? req.body : {};
    const username = isPlainNonEmptyString(body.username, 80)
      ? body.username.trim().toLowerCase()
      : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!username || username.length < 3 || !/^[a-z0-9._@-]+$/i.test(username)) {
      res.status(400).json({
        error: "Username must be at least 3 characters (letters, numbers, ., _, @, -).",
      });
      return;
    }

    if (password.trim().length < 10 || password.length > 128) {
      res.status(400).json({
        error: "Password must be at least 10 non-whitespace characters (max 128).",
      });
      return;
    }

    const { hashHex, saltHex } = hashPassword(password);

    await AdminAccountModel.create({
      singletonKey: "primary_admin",
      username,
      passwordHash: hashHex,
      passwordSalt: saltHex,
      role: "admin",
    });

    const { token, expiresAt } = await createAdminSession(username, "database");

    res.status(201).json({
      success: true,
      token,
      expiresAt: expiresAt.toISOString(),
      admin: {
        username,
        role: "admin",
      },
    });
  } catch (err) {
    const errObj = err as { code?: number; message?: string } | null;
    if (errObj?.code === 11000) {
      res.status(409).json({
        error: "Admin account has already been set up. Please sign in.",
      });
      return;
    }
    console.error("[AdminAuth] Setup failed:", errObj?.message || "unknown error");
    res.status(500).json({ error: "Failed to initialize admin account." });
  }
}

/**
 * Authenticates admin credentials (env overrides MongoDB account) with
 * sliding-window brute-force rate limiting and returns an opaque bearer token.
 */
export async function handleAdminLogin(req: Request, res: Response): Promise<void> {
  try {
    const clientIp = getClientKey(req);
    const body = req.body && typeof req.body === "object" ? req.body : {};

    const username = isPlainNonEmptyString(body.username, 80)
      ? body.username.trim().toLowerCase()
      : "";
    const password = typeof body.password === "string" && body.password.length <= 128
      ? body.password
      : "";

    const rateKeys = [`ip:${clientIp}`];
    if (username) rateKeys.push(`user:${username}`);

    const limitState = await checkRateLimit(rateKeys);
    if (limitState.limited) {
      res.setHeader("Retry-After", String(limitState.retryAfterSec));
      res.status(429).json({
        error: `Too many failed login attempts. Please wait ${Math.ceil(limitState.retryAfterSec / 60)} minute(s) before trying again.`,
        code: "RATE_LIMITED",
        retryAfterSec: limitState.retryAfterSec,
      });
      return;
    }

    if (!username || !password) {
      await recordFailedAttempt(rateKeys);
      res.status(400).json({ error: "Username and password are required." });
      return;
    }

    await connectToDatabase();
    const envAdmin = getEnvAdminCredentials();
    let authenticated = false;
    let authSource: "env" | "database" = "database";
    let resolvedUsername = username;

    if (envAdmin) {
      // Configured environment passcode always overrides any claimed DB hash
      const userOk = safeStringEquals(username, envAdmin.username);
      const passOk = safeStringEquals(password, envAdmin.password);
      authenticated = userOk && passOk;
      authSource = "env";
      resolvedUsername = envAdmin.username;
    } else {
      const account = await AdminAccountModel.findOne({ username }).select(
        "+passwordHash +passwordSalt"
      );
      if (account && account.passwordHash && account.passwordSalt) {
        authenticated = verifyPasswordHash(password, account.passwordHash, account.passwordSalt);
        authSource = "database";
        resolvedUsername = account.username;
      } else {
        // Perform dummy scrypt derivation to equalize timing for nonexistent usernames
        hashPassword(password, "00112233445566778899aabbccddeeff");
      }
    }

    if (!authenticated) {
      await recordFailedAttempt(rateKeys);
      res.status(401).json({
        error: "Invalid admin username or password.",
        code: "INVALID_CREDENTIALS",
      });
      return;
    }

    await clearRateLimit(rateKeys);
    const { token, expiresAt } = await createAdminSession(resolvedUsername, authSource);

    res.json({
      success: true,
      token,
      expiresAt: expiresAt.toISOString(),
      admin: {
        username: resolvedUsername,
        role: "admin",
      },
    });
  } catch (err) {
    console.error("[AdminAuth] Login error:", err instanceof Error ? err.message : err);
    res.status(503).json({ error: "Authentication service temporarily unavailable." });
  }
}

/**
 * Immediately revokes the active admin session token in MongoDB.
 */
export async function handleAdminLogout(req: Request, res: Response): Promise<void> {
  try {
    const rawToken = extractBearerToken(req);
    if (rawToken) {
      await connectToDatabase();
      await AdminSessionModel.deleteOne({ tokenHash: hashSessionToken(rawToken) });
    }
    res.json({ success: true, message: "Signed out successfully." });
  } catch (err) {
    console.error("[AdminAuth] Logout error:", err instanceof Error ? err.message : err);
    res.status(500).json({ error: "Failed to complete logout." });
  }
}

export function handleAdminMe(req: AdminRequest, res: Response): void {
  if (!req.admin) {
    res.status(401).json({ error: "Not authenticated." });
    return;
  }
  res.json({
    authenticated: true,
    admin: {
      username: req.admin.username,
      role: req.admin.role,
      expiresAt: req.admin.expiresAt,
    },
  });
}

// Exported strictly for testing helpers
export const __testHelpers = {
  clearAllRateLimits: () => failedLoginBuckets.clear(),
  SESSION_TTL_MS,
  MAX_FAILED_ATTEMPTS,
};
