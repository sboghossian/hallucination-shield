/**
 * IP-hashed rate limit. 10 pages/month per anonymous user.
 *
 * v0: in-memory Map (resets on each cold start — fine for an MVP).
 * v1: swap implementation for Cloudflare KV when bound.
 */
import crypto from "node:crypto";
import { logger } from "./logger";

const MAX_PAGES_PER_MONTH = 10;

interface Counter {
  pages: number;
  resetsAt: number;
}

const store = new Map<string, Counter>();

function bucketKey(ip: string): string {
  const salt = process.env.IP_HASH_SALT ?? "hallucination-shield-default-salt";
  return crypto
    .createHash("sha256")
    .update(salt + ip)
    .digest("hex")
    .slice(0, 32);
}

function monthStartUtc(): number {
  const d = new Date();
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1);
}

function nextMonthStartUtc(): number {
  const d = new Date();
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1);
}

export interface QuotaResult {
  allowed: boolean;
  used: number;
  limit: number;
  remaining: number;
  resetsAt: number;
}

export function checkAndConsume(ip: string, pages: number): QuotaResult {
  const key = bucketKey(ip);
  const now = Date.now();
  let c = store.get(key);
  if (!c || c.resetsAt <= now || c.resetsAt > nextMonthStartUtc() + 1) {
    c = { pages: 0, resetsAt: nextMonthStartUtc() };
    store.set(key, c);
  }
  if (c.pages + pages > MAX_PAGES_PER_MONTH) {
    logger.info("quota exceeded", { used: c.pages, requested: pages });
    return {
      allowed: false,
      used: c.pages,
      limit: MAX_PAGES_PER_MONTH,
      remaining: Math.max(0, MAX_PAGES_PER_MONTH - c.pages),
      resetsAt: c.resetsAt,
    };
  }
  c.pages += pages;
  return {
    allowed: true,
    used: c.pages,
    limit: MAX_PAGES_PER_MONTH,
    remaining: MAX_PAGES_PER_MONTH - c.pages,
    resetsAt: c.resetsAt,
  };
}

export function ipFromHeaders(h: Headers): string {
  return (
    h.get("cf-connecting-ip") ??
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    h.get("x-real-ip") ??
    "0.0.0.0"
  );
}

// Reference value for the UI.
export const MONTHLY_PAGE_LIMIT = MAX_PAGES_PER_MONTH;
// Suppress unused-import lint when monthStartUtc is unused elsewhere.
void monthStartUtc;
