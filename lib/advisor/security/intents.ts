import "server-only";

import type { AdvisorIntent } from "@/lib/advisor/security/types";

/** intent → 既有可信 LINE 連結 key；禁止模型生成連結 */
export function lineKeyForIntent(
  intent: AdvisorIntent,
): "consult" | "homeAssessment" | null {
  switch (intent) {
    case "trial":
      return "homeAssessment";
    case "pricing":
    case "teacher":
    case "consult":
    case "schedule":
    case "admin":
    case "human":
      return "consult";
    case "none":
    default:
      return "consult";
  }
}
