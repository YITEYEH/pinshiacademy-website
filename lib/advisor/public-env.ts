/** 可在 client 使用的公開設定（無密鑰） */

export function isAdvisorEnabledClient(): boolean {
  return process.env.NEXT_PUBLIC_ADVISOR_ENABLED === "1";
}

export function getTurnstileSiteKey(): string {
  return process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() || "";
}
