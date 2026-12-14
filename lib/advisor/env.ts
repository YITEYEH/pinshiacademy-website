import "server-only";

function num(raw: string | undefined, fallback: number) {
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

/** 公開功能開關：未設為 1 時不掛載 widget */
export function isAdvisorEnabled(): boolean {
  return process.env.NEXT_PUBLIC_ADVISOR_ENABLED === "1";
}

export function getAdvisorConfig() {
  return {
    openaiApiKey: process.env.OPENAI_API_KEY?.trim() || "",
    model: process.env.OPENAI_ADVISOR_MODEL?.trim() || "gpt-4.1-mini",
    vectorStoreId: process.env.OPENAI_VECTOR_STORE_ID?.trim() || "",
    supabaseUrl: process.env.SUPABASE_URL?.trim() || "",
    supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || "",
    adminPassword: process.env.ADVISOR_ADMIN_PASSWORD?.trim() || "",
    dailyTokenCap: num(process.env.ADVISOR_DAILY_TOKEN_CAP, 500_000),
    ipRpm: num(process.env.ADVISOR_IP_RPM, 12),
    maxOutputTokens: num(process.env.ADVISOR_MAX_OUTPUT_TOKENS, 800),
    maxMessages: num(process.env.ADVISOR_MAX_MESSAGES, 24),
    maxInputChars: num(process.env.ADVISOR_MAX_INPUT_CHARS, 2000),
    turnstileSecret: process.env.TURNSTILE_SECRET_KEY?.trim() || "",
    turnstileSiteKey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() || "",
  };
}

export function isAdvisorChatConfigured() {
  const c = getAdvisorConfig();
  return Boolean(c.openaiApiKey);
}

export function isSupabaseConfigured() {
  const c = getAdvisorConfig();
  return Boolean(c.supabaseUrl && c.supabaseServiceRoleKey);
}

export function isTurnstileConfigured() {
  const c = getAdvisorConfig();
  return Boolean(c.turnstileSecret && c.turnstileSiteKey);
}
