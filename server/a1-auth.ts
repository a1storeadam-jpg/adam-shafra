import crypto from "node:crypto";
import type { CookieOptions, Request, Response } from "express";
import { parse } from "cookie";

export const A1_SESSION_COOKIE = "a1_store_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7;
const failedAttempts = new Map<string, { count: number; firstAt: number }>();

function secret() {
  return process.env.A1_STORE_PASSWORD || "";
}

function isCloudPreview() {
  return Boolean(process.env.MANUS_PROJECT_ID);
}

export function getA1CookieOptions(): CookieOptions {
  const cloud = isCloudPreview();
  return {
    httpOnly: true,
    path: "/",
    sameSite: cloud ? "none" : "lax",
    secure: cloud,
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  };
}

function signature(payload: string) {
  return crypto.createHmac("sha256", secret()).update(payload).digest("hex");
}

function safeEqual(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}

export function verifyPassword(candidate: string) {
  const configured = secret();
  if (!configured || !candidate) return false;
  return safeEqual(candidate, configured);
}

export function createSessionToken() {
  const payload = `${Date.now()}.${crypto.randomBytes(18).toString("hex")}`;
  return `${payload}.${signature(payload)}`;
}

export function isValidSessionToken(token?: string) {
  if (!token || !secret()) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [createdAt, random, providedSignature] = parts;
  if (!createdAt || !random || !providedSignature) return false;
  const timestamp = Number(createdAt);
  if (!Number.isFinite(timestamp) || Date.now() - timestamp > SESSION_TTL_MS || timestamp > Date.now() + 10_000) {
    return false;
  }
  return safeEqual(signature(`${createdAt}.${random}`), providedSignature);
}

export function isA1AdminRequest(req: Request) {
  const token = parse(req.headers.cookie || "")[A1_SESSION_COOKIE];
  return isValidSessionToken(token);
}

export function setA1Session(res: Response, token: string) {
  res.cookie(A1_SESSION_COOKIE, token, getA1CookieOptions());
}

export function clearA1Session(res: Response) {
  res.clearCookie(A1_SESSION_COOKIE, getA1CookieOptions());
}

export function isRateLimited(ip: string) {
  const current = failedAttempts.get(ip);
  if (!current) return false;
  if (Date.now() - current.firstAt > 10 * 60 * 1000) {
    failedAttempts.delete(ip);
    return false;
  }
  return current.count >= 5;
}

export function recordFailedAttempt(ip: string) {
  const current = failedAttempts.get(ip);
  if (!current || Date.now() - current.firstAt > 10 * 60 * 1000) {
    failedAttempts.set(ip, { count: 1, firstAt: Date.now() });
    return;
  }
  current.count += 1;
}

export function clearFailedAttempts(ip: string) {
  failedAttempts.delete(ip);
}
