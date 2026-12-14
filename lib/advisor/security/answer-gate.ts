import "server-only";

import { createHash } from "node:crypto";
import { ADVISOR_FALLBACK } from "@/lib/advisor/security/fallback";
import type {
  AdvisorCandidateRecord,
  AdvisorFixedAnswer,
  AdvisorIntent,
} from "@/lib/advisor/security/types";
import { ADVISOR_INTENTS } from "@/lib/advisor/security/types";
import type { ApprovedAnswerEntry } from "@/lib/advisor/security/approved";

const ID_RE = /^(PSFAQ-\d{3}|SAFE-(UNKNOWN|PRICING|RESTRICTED|TRIAL))$/;
const INTENT_SET = new Set<string>(ADVISOR_INTENTS);

export function hashAnswerContent(answer: string): string {
  return createHash("sha256").update(answer, "utf8").digest("hex");
}

export function createAnswerGate(
  reviewedRecords: readonly AdvisorCandidateRecord[],
  approvedEntries: readonly ApprovedAnswerEntry[],
) {
  const approvedById = new Map(
    approvedEntries.map((e) => [e.id, e.contentHash] as const),
  );
  const byId = new Map<string, AdvisorFixedAnswer>();

  for (const r of reviewedRecords) {
    const expectedHash = approvedById.get(r.id);
    if (!expectedHash) continue;
    if (typeof r.answer !== "string" || !INTENT_SET.has(r.intent)) continue;
    if (!ID_RE.test(r.id)) continue;
    if (hashAnswerContent(r.answer) !== expectedHash) continue;
    if (byId.has(r.id)) {
      throw new Error(`Duplicate approved ID: ${r.id}`);
    }
    byId.set(
      r.id,
      Object.freeze({
        id: r.id,
        answer: r.answer,
        intent: r.intent as AdvisorIntent,
      }),
    );
  }

  return {
    /** 目前真正可回覆的固定答覆（含問法，供分類器） */
    getApprovedRecords(): AdvisorCandidateRecord[] {
      return reviewedRecords.filter((r) => byId.has(r.id));
    },
    resolve(raw: string, offeredIds: readonly string[]): AdvisorFixedAnswer {
      try {
        const v = JSON.parse(raw) as { id?: unknown };
        if (
          !v ||
          Array.isArray(v) ||
          typeof v !== "object" ||
          Object.keys(v).length !== 1 ||
          typeof v.id !== "string" ||
          !offeredIds.includes(v.id)
        ) {
          return ADVISOR_FALLBACK;
        }
        return byId.get(v.id) ?? ADVISOR_FALLBACK;
      } catch {
        return ADVISOR_FALLBACK;
      }
    },
    getById(id: string): AdvisorFixedAnswer | null {
      return byId.get(id) ?? null;
    },
  };
}
