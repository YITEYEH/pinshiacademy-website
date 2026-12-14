import "server-only";

import type { AdvisorCandidateRecord } from "@/lib/advisor/security/types";

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[？?！!。．，,、\s]/g, "")
    .trim();
}

function bigrams(s: string): Set<string> {
  const out = new Set<string>();
  if (s.length <= 1) {
    if (s) out.add(s);
    return out;
  }
  for (let i = 0; i < s.length - 1; i += 1) {
    out.add(s.slice(i, i + 2));
  }
  return out;
}

function dice(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let inter = 0;
  for (const x of a) {
    if (b.has(x)) inter += 1;
  }
  return (2 * inter) / (a.size + b.size);
}

/** 常見招生口語 → 優先核准 ID（仍必須在核准清單內） */
const PHRASE_HINTS: readonly { re: RegExp; ids: readonly string[] }[] = [
  {
    re: /課程.*(安排|怎麼上|如何上)|怎麼安排|如何安排課|上課怎麼安排/,
    ids: ["PSFAQ-048", "PSFAQ-012", "PSFAQ-068", "PSFAQ-007"],
  },
  {
    re: /收費|費用|多少錢|價目|報價|一堂.*錢|鐘點/,
    ids: ["SAFE-PRICING", "PSFAQ-051", "PSFAQ-107"],
  },
  {
    re: /試聽|體驗課|試上/,
    ids: ["SAFE-TRIAL", "PSFAQ-045", "PSFAQ-043"],
  },
  {
    re: /找老師|適合的老師|媒合|指定老師|師資/,
    ids: ["PSFAQ-036", "PSFAQ-037", "PSFAQ-042"],
  },
  {
    re: /學習問題|瓶頸|成績不好|跟不上|不會寫/,
    ids: ["PSFAQ-027", "PSFAQ-029", "PSFAQ-026"],
  },
  {
    re: /請假|調課|扣堂|退費/,
    ids: ["PSFAQ-070", "PSFAQ-071", "PSFAQ-075"],
  },
];

/**
 * 本機對核准問法做比對；高信心才回 ID，否則 null 交給分類器。
 * 不產生任何自由文字。
 */
export function matchApprovedFaqId(
  visitorText: string,
  approved: readonly AdvisorCandidateRecord[],
): string | null {
  if (approved.length === 0) return null;

  const byId = new Map(approved.map((r) => [r.id, r]));
  const q = normalize(visitorText);
  if (q.length < 2) return null;

  // 1) 口語提示：依序取第一個已核准 ID
  for (const hint of PHRASE_HINTS) {
    if (!hint.re.test(visitorText)) continue;
    for (const id of hint.ids) {
      if (byId.has(id)) return id;
    }
  }

  // 2) 問法相似度
  const qBi = bigrams(q);
  let bestId: string | null = null;
  let best = 0;

  for (const rec of approved) {
    for (const question of rec.questions) {
      const nq = normalize(question);
      if (!nq) continue;
      if (q === nq || q.includes(nq) || nq.includes(q)) {
        return rec.id;
      }
      const score = dice(qBi, bigrams(nq));
      if (score > best) {
        best = score;
        bestId = rec.id;
      }
    }
  }

  if (bestId && best >= 0.42) return bestId;
  return null;
}
