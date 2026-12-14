import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const candidates = require("../lib/advisor/security/candidates.json");

function normalize(text) {
  return text
    .toLowerCase()
    .replace(/[？?！!。．，,、\s]/g, "")
    .trim();
}

function bigrams(s) {
  const out = new Set();
  if (s.length <= 1) {
    if (s) out.add(s);
    return out;
  }
  for (let i = 0; i < s.length - 1; i += 1) out.add(s.slice(i, i + 2));
  return out;
}

function dice(a, b) {
  if (a.size === 0 || b.size === 0) return 0;
  let inter = 0;
  for (const x of a) if (b.has(x)) inter += 1;
  return (2 * inter) / (a.size + b.size);
}

const PHRASE_HINTS = [
  {
    re: /課程.*(安排|怎麼上|如何上)|怎麼安排|如何安排課|上課怎麼安排/,
    ids: ["PSFAQ-048", "PSFAQ-012", "PSFAQ-068", "PSFAQ-007"],
  },
  {
    re: /收費|費用|多少錢|價目|報價|一堂.*錢|鐘點/,
    ids: ["SAFE-PRICING", "PSFAQ-051", "PSFAQ-107"],
  },
];

function matchApprovedFaqId(visitorText, approved) {
  const byId = new Map(approved.map((r) => [r.id, r]));
  const q = normalize(visitorText);
  if (q.length < 2) return null;
  for (const hint of PHRASE_HINTS) {
    if (!hint.re.test(visitorText)) continue;
    for (const id of hint.ids) if (byId.has(id)) return id;
  }
  const qBi = bigrams(q);
  let bestId = null;
  let best = 0;
  for (const rec of approved) {
    for (const question of rec.questions) {
      const nq = normalize(question);
      if (!nq) continue;
      if (q === nq || q.includes(nq) || nq.includes(q)) return rec.id;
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

describe("advisor local FAQ match", () => {
  it("maps course arrangement to an approved enrollment FAQ", () => {
    const id = matchApprovedFaqId("課程會如何安排？", candidates.records);
    assert.equal(id, "PSFAQ-048");
  });

  it("maps pricing phrases to SAFE-PRICING", () => {
    const id = matchApprovedFaqId("一堂多少錢", candidates.records);
    assert.equal(id, "SAFE-PRICING");
  });
});
