import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import { SignJWT, jwtVerify } from "jose";

const SESSION_COOKIE = "malora_session";
const isProd =
  process.argv.includes("--prod") ||
  process.env.NODE_ENV === "production" ||
  process.env.CONTEXT === "production" ||
  Boolean(process.env.NETLIFY && !process.env.NETLIFY_DEV);
const INSECURE_JWT_SECRETS = new Set([
  "malora-dev-fallback-secret-change-me-in-production-2026",
  "ganti-dengan-secret-minimal-32-karakter-acak",
]);
const devEphemeralSecret = crypto.randomBytes(32).toString("hex");

function getJwtSecret(): Uint8Array {
  const raw = process.env.JWT_SECRET?.trim();
  if (isProd) {
    if (!raw || raw.length < 32 || INSECURE_JWT_SECRETS.has(raw)) {
      throw new Error(
        "JWT_SECRET wajib diatur dengan string acak minimal 32 karakter pada mode production."
      );
    }
    return new TextEncoder().encode(raw);
  }
  const effective =
    raw && raw.length >= 32 && !INSECURE_JWT_SECRETS.has(raw)
      ? raw
      : devEphemeralSecret;
  return new TextEncoder().encode(effective);
}

if (isProd) {
  getJwtSecret();
}

export interface SessionPayload {
  userId: string;
  email: string;
  fullName: string;
  role: string;
}

export interface AuthenticatedRequest extends Request {
  auth?: SessionPayload;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function signSessionToken(
  payload: SessionPayload,
  rememberMe = true
): Promise<string> {
  return new SignJWT({
    email: payload.email,
    fullName: payload.fullName,
    role: payload.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.userId)
    .setIssuedAt()
    .setExpirationTime(rememberMe ? "30d" : "1d")
    .sign(getJwtSecret());
}

export async function verifySessionToken(
  token: string
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (!payload.sub || typeof payload.email !== "string") {
      return null;
    }
    return {
      userId: payload.sub,
      email: payload.email,
      fullName:
        typeof payload.fullName === "string" ? payload.fullName : "Traveler",
      role: typeof payload.role === "string" ? payload.role : "traveler",
    };
  } catch {
    return null;
  }
}

export function setSessionCookie(
  res: Response,
  token: string,
  rememberMe = true
): void {
  const maxAgeMs = rememberMe
    ? 30 * 24 * 60 * 60 * 1000
    : 24 * 60 * 60 * 1000;
  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isProd,
    path: "/",
    maxAge: maxAgeMs,
  });
}

export function clearSessionCookie(res: Response): void {
  res.clearCookie(SESSION_COOKIE, {
    httpOnly: true,
    sameSite: "lax",
    secure: isProd,
    path: "/",
  });
}

export async function optionalAuth(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): Promise<void> {
  const token = req.cookies?.[SESSION_COOKIE];
  if (typeof token === "string" && token.length > 0) {
    const session = await verifySessionToken(token);
    if (session) {
      req.auth = session;
    }
  }
  next();
}

export async function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const token = req.cookies?.[SESSION_COOKIE];
  if (typeof token !== "string" || token.length === 0) {
    res.status(401).json({ error: "Silakan masuk terlebih dahulu." });
    return;
  }
  const session = await verifySessionToken(token);
  if (!session) {
    res
      .status(401)
      .json({ error: "Sesi berakhir atau tidak valid. Silakan masuk ulang." });
    return;
  }
  req.auth = session;
  next();
}
