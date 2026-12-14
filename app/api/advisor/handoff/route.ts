import { z } from "zod";
import { createConsultId, getRequestIp, hashIp } from "@/lib/advisor/ids";
import {
  buildAdvisorLineHref,
  buildAdvisorLinePrefill,
} from "@/lib/advisor/handoff";
import { assertWithinRateLimit, RateLimitError } from "@/lib/advisor/limits";
import { isSupabaseConfigured } from "@/lib/advisor/env";
import { insertConsult } from "@/lib/advisor/supabase";
import { verifyTurnstileToken } from "@/lib/advisor/turnstile";

export const runtime = "nodejs";

const bodySchema = z.object({
  consent: z.literal(true),
  summary: z.string().min(20).max(2000),
  grade: z.string().max(80).optional(),
  subjects: z.string().max(120).optional(),
  goals: z.string().max(200).optional(),
  difficulties: z.string().max(400).optional(),
  pagePath: z.string().max(300).optional(),
  turnstileToken: z.string().max(2048).optional(),
});

export async function POST(req: Request) {
  try {
    if (!isSupabaseConfigured()) {
      return Response.json(
        {
          error: "supabase_not_configured",
          message: "諮詢摘要儲存尚未設定，請改由 LINE 直接諮詢",
        },
        { status: 503 },
      );
    }

    const json = await req.json();
    const parsed = bodySchema.safeParse(json);
    if (!parsed.success) {
      return Response.json(
        { error: "invalid_body", message: "請先同意並提供足夠的諮詢摘要" },
        { status: 400 },
      );
    }

    const ip = getRequestIp(req.headers);
    const turnstile = await verifyTurnstileToken(parsed.data.turnstileToken, ip);
    if (!turnstile.ok) {
      return Response.json(
        {
          error: "turnstile_failed",
          message: "人機驗證失敗，請重新整理後再試",
        },
        { status: 403 },
      );
    }

    await assertWithinRateLimit(hashIp(ip));

    const consultId = createConsultId();
    const {
      summary,
      grade,
      subjects,
      goals,
      difficulties,
      pagePath,
    } = parsed.data;

    await insertConsult({
      id: consultId,
      summary,
      grade,
      subjects,
      goals,
      difficulties,
      pagePath,
      metadata: { source: "advisor_widget" },
    });

    const prefill = buildAdvisorLinePrefill({
      consultId,
      summary,
      grade,
      subjects,
      goals,
      difficulties,
    });

    return Response.json({
      consultId,
      lineHref: buildAdvisorLineHref(prefill),
    });
  } catch (err) {
    if (err instanceof RateLimitError) {
      return Response.json(
        { error: err.name, message: err.message },
        { status: 429 },
      );
    }
    console.error("[advisor/handoff]", err);
    return Response.json(
      { error: "server_error", message: "無法產生諮詢摘要，請稍後再試" },
      { status: 500 },
    );
  }
}
