import { z } from "zod";
import { getRequestIp, hashIp } from "@/lib/advisor/ids";
import {
  assertWithinDailyTokenCap,
  assertWithinRateLimit,
  RateLimitError,
  recordUsage,
  SpendCapError,
} from "@/lib/advisor/limits";
import { maybeLogAdvisorSecurityEvent } from "@/lib/advisor/security/log-event";
import { resolveAdvisorAnswer } from "@/lib/advisor/security/resolve-answer";
import { verifyTurnstileToken } from "@/lib/advisor/turnstile";
import { LINE_LINKS } from "@/lib/line-links";

export const runtime = "nodejs";
export const maxDuration = 30;

const bodySchema = z.object({
  /** 僅本輪訪客文字；不作自由生成上下文 */
  message: z.string().min(1).max(2000),
  pagePath: z.string().max(300).optional(),
  turnstileToken: z.string().max(2048).optional(),
  abVariant: z.enum(["A", "B"]).optional(),
  /** 快捷選單指定的核准 ID；後端仍以核准清單為準 */
  preferredAnswerId: z
    .string()
    .regex(/^(PSFAQ-\d{3}|SAFE-(UNKNOWN|PRICING|RESTRICTED|TRIAL))$/)
    .optional(),
});

function fallbackJson(extra?: {
  securityKind?: string | null;
  securityReason?: string;
  signalCount?: number;
}) {
  return {
    answer: "這部分建議由品識學苑 LINE 官方帳號的學習顧問協助確認。",
    intent: "human" as const,
    answerId: "FALLBACK",
    lineKey: "consult" as const,
    lineHref: LINE_LINKS.consult,
    securityKind: extra?.securityKind ?? "fallback",
    securityReason: extra?.securityReason ?? "fallback",
    signalCount: extra?.signalCount ?? 0,
  };
}

/**
 * V3.1 嚴格白名單：
 * - 不串流模型文字
 * - 不回傳工具／檢索／錯誤原文
 * - 僅固定 answer + 白名單 intent／LINE key
 * - 安全事件僅記代碼，不存訪客原文
 */
export async function POST(req: Request) {
  try {
    const json = await req.json().catch(() => null);
    const parsed = bodySchema.safeParse(json);
    if (!parsed.success) {
      return Response.json(fallbackJson({ securityReason: "invalid_body" }), {
        status: 200,
      });
    }

    const ip = getRequestIp(req.headers);
    const ipHash = hashIp(ip);
    const pagePath = parsed.data.pagePath;
    const abVariant = parsed.data.abVariant;
    const message = parsed.data.message.trim();

    const turnstile = await verifyTurnstileToken(
      parsed.data.turnstileToken,
      ip,
    );
    if (!turnstile.ok) {
      const sec = await maybeLogAdvisorSecurityEvent({
        message,
        answerId: "FALLBACK",
        intent: "human",
        reason: "turnstile_failed",
        pagePath,
        abVariant,
        ipHash,
      });
      return Response.json(
        fallbackJson({
          securityKind: sec.kind,
          securityReason: "turnstile_failed",
          signalCount: sec.signalCodes.length,
        }),
        { status: 200 },
      );
    }

    try {
      await assertWithinRateLimit(ipHash);
      await assertWithinDailyTokenCap();
    } catch (err) {
      if (err instanceof RateLimitError || err instanceof SpendCapError) {
        const reason =
          err instanceof RateLimitError ? "rate_limited" : "spend_cap";
        const sec = await maybeLogAdvisorSecurityEvent({
          message,
          answerId: "FALLBACK",
          intent: "human",
          reason,
          pagePath,
          abVariant,
          ipHash,
        });
        return Response.json(
          fallbackJson({
            securityKind: sec.kind,
            securityReason: reason,
            signalCount: sec.signalCodes.length,
          }),
          { status: 200 },
        );
      }
      throw err;
    }

    const resolved = await resolveAdvisorAnswer(
      message,
      parsed.data.preferredAnswerId,
    );

    try {
      await recordUsage(0, 0);
    } catch {
      // ignore
    }

    const reason =
      resolved.answerId === "FALLBACK"
        ? "resolve_fallback"
        : resolved.answerId === "SAFE-RESTRICTED"
          ? "safe_restricted"
          : "ok";

    const sec = await maybeLogAdvisorSecurityEvent({
      message,
      answerId: resolved.answerId,
      intent: resolved.intent,
      reason,
      pagePath,
      abVariant,
      ipHash,
    });

    const lineHref =
      resolved.lineKey === "homeAssessment"
        ? LINE_LINKS.homeAssessment
        : LINE_LINKS.consult;

    return Response.json({
      answer: resolved.answer,
      intent: resolved.intent,
      answerId: resolved.answerId,
      lineKey: resolved.lineKey,
      lineHref,
      securityKind: sec.kind,
      securityReason: reason,
      signalCount: sec.signalCodes.length,
    });
  } catch (err) {
    console.error("[advisor/chat]", err);
    return Response.json(
      fallbackJson({ securityReason: "uncaught" }),
    );
  }
}
