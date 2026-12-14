import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { getAdvisorConfig } from "@/lib/advisor/env";

export const ADVISOR_ADMIN_COOKIE = "psa_advisor_admin";

function sign(value: string, secret: string): string {
  return createHmac("sha256", secret).update(value).digest("hex");
}

function cookieSecret(): string {
  const { adminPassword, openaiApiKey } = getAdvisorConfig();
  return (
    process.env.ADVISOR_ADMIN_COOKIE_SECRET?.trim() ||
    adminPassword ||
    openaiApiKey ||
    "dev-advisor-admin"
  );
}

export function createAdminSessionToken(): string | null {
  const { adminPassword } = getAdvisorConfig();
  if (!adminPassword) return null;
  const issuedAt = String(Date.now());
  const sig = sign(`${issuedAt}:${adminPassword}`, cookieSecret());
  return `${issuedAt}.${sig}`;
}

export function verifyAdminSessionToken(token: string | undefined): boolean {
  const { adminPassword } = getAdvisorConfig();
  if (!adminPassword || !token) return false;
  const [issuedAt, sig] = token.split(".");
  if (!issuedAt || !sig) return false;
  // 7 天
  const ts = Number(issuedAt);
  if (!Number.isFinite(ts) || Date.now() - ts > 7 * 24 * 60 * 60 * 1000) {
    return false;
  }
  const expected = sign(`${issuedAt}:${adminPassword}`, cookieSecret());
  try {
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length) return false;
    return timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export function verifyAdminPassword(password: string): boolean {
  const { adminPassword } = getAdvisorConfig();
  if (!adminPassword) return false;
  try {
    const a = Buffer.from(password);
    const b = Buffer.from(adminPassword);
    if (a.length !== b.length) return false;
    return timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export async function isAdvisorAdminAuthenticated(): Promise<boolean> {
  const jar = await cookies();
  return verifyAdminSessionToken(jar.get(ADVISOR_ADMIN_COOKIE)?.value);
}
