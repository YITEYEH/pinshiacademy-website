import { createHash, randomBytes } from "node:crypto";

/** 諮詢編號：PS- + 8 字元大寫英數 */
export function createConsultId(): string {
  const raw = randomBytes(5).toString("hex").toUpperCase().slice(0, 8);
  return `PS-${raw}`;
}

/** 不儲存原始 IP；僅用短 hash 做限流 */
export function hashIp(ip: string): string {
  return createHash("sha256").update(`psa-advisor:${ip}`).digest("hex").slice(0, 32);
}

export function getRequestIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return headers.get("x-real-ip")?.trim() || "unknown";
}
