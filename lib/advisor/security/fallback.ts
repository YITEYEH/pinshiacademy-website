import "server-only";

import type { AdvisorFixedAnswer } from "@/lib/advisor/security/types";

/** 與核准清單無關的固定備援；任何錯誤／未知一律回此 */
export const ADVISOR_FALLBACK: Readonly<AdvisorFixedAnswer> = Object.freeze({
  id: "FALLBACK",
  answer:
    "這部分建議由品識學苑 LINE 官方帳號的學習顧問協助確認。",
  intent: "human",
});
