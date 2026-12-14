import "server-only";

import { APPROVED_ANSWERS } from "@/lib/advisor/security/approved";
import { createAnswerGate } from "@/lib/advisor/security/answer-gate";
import { classifyToAnswerId } from "@/lib/advisor/security/classifier";
import { ADVISOR_FALLBACK } from "@/lib/advisor/security/fallback";
import { lineKeyForIntent } from "@/lib/advisor/security/intents";
import { matchApprovedFaqId } from "@/lib/advisor/security/local-match";
import { CANDIDATE_RECORDS } from "@/lib/advisor/security/candidates";
import type { AdvisorChatResponse } from "@/lib/advisor/security/types";

const gate = createAnswerGate(CANDIDATE_RECORDS, APPROVED_ANSWERS);

function toResponse(
  fixed: { id: string; answer: string; intent: AdvisorChatResponse["intent"] },
): AdvisorChatResponse {
  return {
    answer: fixed.answer,
    intent: fixed.intent,
    answerId: fixed.id,
    lineKey: lineKeyForIntent(fixed.intent),
  };
}

/**
 * 嚴格白名單：可見文字僅來自核准固定答覆或 FALLBACK。
 * 優先：快捷選單 preferredId → 本機問法 → 分類器。
 */
export async function resolveAdvisorAnswer(
  visitorText: string,
  preferredAnswerId?: string,
): Promise<AdvisorChatResponse> {
  const approved = gate.getApprovedRecords();
  const offeredIds = approved.map((r) => r.id);

  if (offeredIds.length === 0) {
    return toResponse(ADVISOR_FALLBACK);
  }

  if (preferredAnswerId && offeredIds.includes(preferredAnswerId)) {
    const preferred = gate.getById(preferredAnswerId);
    if (preferred) return toResponse(preferred);
  }

  const localId = matchApprovedFaqId(visitorText, approved);
  if (localId) {
    const hit = gate.getById(localId);
    if (hit) return toResponse(hit);
  }

  const raw = await classifyToAnswerId(visitorText, approved);
  const fixed = gate.resolve(raw, offeredIds);
  return toResponse(fixed);
}

export function getApprovalStatus() {
  return {
    approvedCount: APPROVED_ANSWERS.length,
    candidateCount: CANDIDATE_RECORDS.length,
    pendingOwnerApproval: APPROVED_ANSWERS.length === 0,
  };
}
