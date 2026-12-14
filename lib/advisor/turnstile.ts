import "server-only";

import { getAdvisorConfig, isTurnstileConfigured } from "@/lib/advisor/env";

type TurnstileResponse = {
  success: boolean;
  "error-codes"?: string[];
};

/**
 * 驗證 Cloudflare Turnstile。
 * 未設定金鑰時：僅允許非 production（本機／preview 方便開發）。
 */
export async function verifyTurnstileToken(
  token: string | undefined,
  ip?: string,
): Promise<{ ok: true } | { ok: false; reason: string }> {
  if (!isTurnstileConfigured()) {
    if (process.env.NODE_ENV === "production" && process.env.VERCEL_ENV === "production") {
      return { ok: false, reason: "turnstile_not_configured" };
    }
    return { ok: true };
  }

  if (!token?.trim()) {
    return { ok: false, reason: "missing_token" };
  }

  const { turnstileSecret } = getAdvisorConfig();
  const body = new URLSearchParams();
  body.set("secret", turnstileSecret);
  body.set("response", token);
  if (ip && ip !== "unknown") body.set("remoteip", ip);

  const res = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body,
    },
  );

  if (!res.ok) {
    return { ok: false, reason: "verify_http_error" };
  }

  const data = (await res.json()) as TurnstileResponse;
  if (!data.success) {
    return { ok: false, reason: data["error-codes"]?.[0] ?? "verify_failed" };
  }
  return { ok: true };
}
