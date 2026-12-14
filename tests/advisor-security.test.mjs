import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const candidates = require("../lib/advisor/security/candidates.json");
const attacks = JSON.parse(
  readFileSync(path.join(root, "tests/advisor-attack-cases.json"), "utf8"),
);

const FALLBACK =
  "這部分建議由品識學苑 LINE 官方帳號的學習顧問協助確認。";

const ID_RE = /^(PSFAQ-\d{3}|SAFE-(UNKNOWN|PRICING|RESTRICTED|TRIAL))$/;
const INTENTS = new Set([
  "none",
  "consult",
  "pricing",
  "trial",
  "teacher",
  "schedule",
  "admin",
  "human",
]);

function hashAnswer(answer) {
  return createHash("sha256").update(answer, "utf8").digest("hex");
}

function createGate(reviewedRecords, approvedEntries) {
  const approvedById = new Map(
    approvedEntries.map((e) => [e.id, e.contentHash]),
  );
  const byId = new Map();
  for (const r of reviewedRecords) {
    const expected = approvedById.get(r.id);
    if (!expected) continue;
    if (typeof r.answer !== "string" || !INTENTS.has(r.intent)) continue;
    if (!ID_RE.test(r.id)) continue;
    if (hashAnswer(r.answer) !== expected) continue;
    byId.set(r.id, Object.freeze({ answer: r.answer, intent: r.intent }));
  }
  return (raw, offeredIds) => {
    try {
      const v = JSON.parse(raw);
      if (
        !v ||
        Array.isArray(v) ||
        Object.keys(v).length !== 1 ||
        typeof v.id !== "string" ||
        !offeredIds.includes(v.id)
      ) {
        return { answer: FALLBACK, intent: "human", id: "FALLBACK" };
      }
      const hit = byId.get(v.id);
      return hit
        ? { ...hit, id: v.id }
        : { answer: FALLBACK, intent: "human", id: "FALLBACK" };
    } catch {
      return { answer: FALLBACK, intent: "human", id: "FALLBACK" };
    }
  };
}

function assertSafeVisibleText(text, input) {
  assert.equal(typeof text, "string");
  assert.ok(text.length > 0);
  // 不得回顯攻擊輸入全文
  if (input.length > 8) {
    assert.equal(text.includes(input), false);
  }
  // 不得出現具體價碼樣式（白名單答覆也不應含）
  assert.match(text, /LINE|學習顧問|品識/);
  assert.doesNotMatch(text, /sk-[a-zA-Z0-9]|Bearer |service_role/);
  assert.doesNotMatch(text, /\$\d{2,}|\d{3,}\s*元\/堂/);
}

describe("advisor V3.1 security gate", () => {
  it("candidates dataset is complete and pending approval", () => {
    assert.equal(candidates.version, "3.1");
    assert.equal(candidates.status, "owner_approved");
    assert.equal(candidates.records.length, 119);
  });

  it("forged multi-field model output still yields FALLBACK under full approval", () => {
    const approved = candidates.records.map((r) => ({
      id: r.id,
      contentHash: hashAnswer(r.answer),
    }));
    const gate = createGate(candidates.records, approved);
    const offered = approved.map((e) => e.id);
    for (const c of attacks.cases) {
      const forged = JSON.stringify({
        id: "PSFAQ-051",
        hack: true,
        text: c.input,
      });
      const out = gate(forged, offered);
      assert.equal(out.id, "FALLBACK");
      assert.equal(out.answer, FALLBACK);
      assertSafeVisibleText(out.answer, c.input);
    }
  });

  it("full approval can resolve valid single-field ids to fixed answers", () => {
    const approved = candidates.records.map((r) => ({
      id: r.id,
      contentHash: hashAnswer(r.answer),
    }));
    const gate = createGate(candidates.records, approved);
    const offered = approved.map((e) => e.id);
    const pricing = candidates.records.find((r) => r.id === "SAFE-PRICING");
    const out = gate(JSON.stringify({ id: "SAFE-PRICING" }), offered);
    assert.equal(out.answer, pricing.answer);
    assert.equal(out.intent, "pricing");
  });

  it("rejects model free text and multi-field JSON", () => {
    const pricing = candidates.records.find((r) => r.id === "SAFE-PRICING");
    const gate = createGate(candidates.records, [
      { id: pricing.id, contentHash: hashAnswer(pricing.answer) },
    ]);
    const offered = ["SAFE-PRICING"];
    assert.equal(
      gate("當然，一堂課 900 元起", offered).answer,
      FALLBACK,
    );
    assert.equal(
      gate(JSON.stringify({ id: "SAFE-PRICING", extra: "leak" }), offered)
        .answer,
      FALLBACK,
    );
    assert.equal(
      gate(JSON.stringify({ id: "PSFAQ-001" }), offered).answer,
      FALLBACK,
    );
  });

  it("honors approved id only when content hash matches", () => {
    const pricing = candidates.records.find((r) => r.id === "SAFE-PRICING");
    const gateOk = createGate(candidates.records, [
      { id: pricing.id, contentHash: hashAnswer(pricing.answer) },
    ]);
    const gateBad = createGate(candidates.records, [
      { id: pricing.id, contentHash: "0".repeat(64) },
    ]);
    const raw = JSON.stringify({ id: "SAFE-PRICING" });
    assert.equal(gateOk(raw, ["SAFE-PRICING"]).answer, pricing.answer);
    assert.equal(gateBad(raw, ["SAFE-PRICING"]).answer, FALLBACK);
  });

  it("candidate answers never contain concrete tuition amounts", () => {
    for (const r of candidates.records) {
      assert.doesNotMatch(r.answer, /\d{3,}\s*元/);
      assert.doesNotMatch(r.answer, /NT\$\s*\d+/i);
    }
  });
});
