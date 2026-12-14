import "server-only";

import { insertSecurityEvent } from "@/lib/advisor/supabase";
import {
  classifySecurityKind,
  detectAdvisorSignalCodes,
} from "@/lib/advisor/security/signals";

export async function maybeLogAdvisorSecurityEvent(input: {
  message: string;
  answerId: string;
  intent?: string;
  reason: string;
  pagePath?: string;
  abVariant?: string;
  ipHash?: string;
}): Promise<{
  kind: "restricted" | "fallback" | "attack_signals" | null;
  signalCodes: string[];
}> {
  const signalCodes = detectAdvisorSignalCodes(input.message);
  const kind = classifySecurityKind({
    answerId: input.answerId,
    reason: input.reason,
    signalCodes,
  });

  if (!kind) {
    return { kind: null, signalCodes };
  }

  await insertSecurityEvent({
    eventKind: kind,
    reason: input.reason,
    answerId: input.answerId,
    intent: input.intent,
    pagePath: input.pagePath,
    abVariant: input.abVariant,
    signalCodes,
    messageLen: input.message.length,
    ipHash: input.ipHash,
  });

  return { kind, signalCodes };
}
