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
import { LINE_LINKS } from "@/lib/line-links";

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
    const json = await req.json();
    const parsed = bodySchema.safeParse(json);
    if (!parsed.success) {
      return Response.json(
        {
          error: "invalid_body",
          message: "請先同意並提供足夠的諮詢摘要",
          lineHref: LINE_LINKS.consult,
        },
        { status: 400 },
      );
    }

    const ip = getRequestIp(req.headers);
    const turnstile = await verifyTurnstileToken(
      parsed.data.turnstileToken,
      ip,
    );
    if (!turnstile.ok) {
      return Response.json(
        {
          error: "turnstile_failed",
          message: "人機驗證失敗，仍可直接加入 LINE",
          lineHref: LINE_LINKS.consult,
        },
        { status: 403 },
      );
    }

    try {
      await assertWithinRateLimit(hashIp(ip));
    } catch (err) {
      if (err instanceof RateLimitError) {
        return Response.json(
          {
            error: err.name,
            message: err.message,
            lineHref: LINE_LINKS.consult,
          },
          { status: 429 },
        );
      }
      throw err;
    }

    const consultId = createConsultId();
    const {
      summary,
      grade,
      subjects,
      goals,
      difficulties,
      pagePath,
    } = parsed.data;

    if (isSupabaseConfigured()) {
      try {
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
      } catch (err) {
        console.error("[advisor/handoff] insertConsult", err);
        // 不阻擋 LINE 導流
      }
    }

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
    console.error("[advisor/handoff]", err);
    return Response.json(
      {
        error: "server_error",
        message: "無法產生諮詢摘要，請直接加入 LINE",
        lineHref: LINE_LINKS.consult,
      },
      { status: 500 },
    );
  }
}
