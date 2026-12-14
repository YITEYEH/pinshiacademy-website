import "server-only";

import { getAdvisorConfig, isSupabaseConfigured } from "@/lib/advisor/env";
import { getAdvisorSupabase } from "@/lib/advisor/supabase";

/** 本機／無 DB 時的簡易記憶體限流（不跨 instance） */
const memoryBuckets = new Map<string, { windowStart: number; count: number }>();

const WINDOW_MS = 60_000;

/** 粗估：每 1k tokens ≈ 0.05 美分級（僅供後台警示，非帳單） */
function estimateCostCents(tokensIn: number, tokensOut: number): number {
  return Math.ceil((tokensIn * 0.15 + tokensOut * 0.6) / 1000);
}

export async function assertWithinRateLimit(ipHash: string): Promise<void> {
  const { ipRpm } = getAdvisorConfig();
  const now = Date.now();
  const windowStartIso = new Date(Math.floor(now / WINDOW_MS) * WINDOW_MS).toISOString();

  if (!isSupabaseConfigured()) {
    const key = `${ipHash}:${windowStartIso}`;
    const cur = memoryBuckets.get(key) ?? { windowStart: now, count: 0 };
    if (cur.count >= ipRpm) {
      throw new RateLimitError("請求過於頻繁，請稍後再試");
    }
    memoryBuckets.set(key, { ...cur, count: cur.count + 1 });
    return;
  }

  const sb = getAdvisorSupabase()!;
  const { data } = await sb
    .from("advisor_rate_buckets")
    .select("count")
    .eq("ip_hash", ipHash)
    .eq("window_start", windowStartIso)
    .maybeSingle();

  const count = data?.count ?? 0;
  if (count >= ipRpm) {
    throw new RateLimitError("請求過於頻繁，請稍後再試");
  }

  const { error } = await sb.from("advisor_rate_buckets").upsert({
    ip_hash: ipHash,
    window_start: windowStartIso,
    count: count + 1,
  });
  if (error) {
    // 限流寫入失敗不阻擋服務，但記 log
    console.error("[advisor] rate bucket upsert failed", error.message);
  }
}

export async function assertWithinDailyTokenCap(): Promise<void> {
  const { dailyTokenCap } = getAdvisorConfig();
  if (!isSupabaseConfigured()) return;

  const sb = getAdvisorSupabase()!;
  const day = new Date().toISOString().slice(0, 10);
  const { data } = await sb
    .from("advisor_usage_daily")
    .select("tokens_in, tokens_out")
    .eq("day", day)
    .maybeSingle();

  const used = (data?.tokens_in ?? 0) + (data?.tokens_out ?? 0);
  if (used >= dailyTokenCap) {
    throw new SpendCapError("今日諮詢額度已用完，請改由 LINE 真人顧問協助");
  }
}

export async function recordUsage(tokensIn: number, tokensOut: number): Promise<void> {
  if (!isSupabaseConfigured()) return;
  const sb = getAdvisorSupabase()!;
  const day = new Date().toISOString().slice(0, 10);
  const cost = estimateCostCents(tokensIn, tokensOut);

  const { data } = await sb
    .from("advisor_usage_daily")
    .select("*")
    .eq("day", day)
    .maybeSingle();

  if (!data) {
    await sb.from("advisor_usage_daily").insert({
      day,
      tokens_in: tokensIn,
      tokens_out: tokensOut,
      requests: 1,
      estimated_cost_cents: cost,
    });
    return;
  }

  await sb
    .from("advisor_usage_daily")
    .update({
      tokens_in: (data.tokens_in ?? 0) + tokensIn,
      tokens_out: (data.tokens_out ?? 0) + tokensOut,
      requests: (data.requests ?? 0) + 1,
      estimated_cost_cents: (data.estimated_cost_cents ?? 0) + cost,
    })
    .eq("day", day);
}

export class RateLimitError extends Error {
  status = 429 as const;
  constructor(message: string) {
    super(message);
    this.name = "RateLimitError";
  }
}

export class SpendCapError extends Error {
  status = 429 as const;
  constructor(message: string) {
    super(message);
    this.name = "SpendCapError";
  }
}
