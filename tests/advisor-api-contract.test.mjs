import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

describe("advisor V3.1 source contracts", () => {
  it("chat route does not stream or call File Search", () => {
    const src = readFileSync(
      path.join(root, "app/api/advisor/chat/route.ts"),
      "utf8",
    );
    assert.match(src, /resolveAdvisorAnswer/);
    assert.doesNotMatch(src, /streamText|toUIMessageStream|toDataStream|file_search|vectorStore/);
    assert.match(src, /Response\.json/);
  });

  it("openai knowledge helpers are disabled", () => {
    const src = readFileSync(path.join(root, "lib/advisor/openai.ts"), "utf8");
    assert.match(src, /kb_disabled/);
    assert.doesNotMatch(src, /vectorStores\.files\.create/);
  });

  it("approval list is owner-approved with content hashes", () => {
    const src = readFileSync(
      path.join(root, "lib/advisor/security/approved.ts"),
      "utf8",
    );
    assert.match(
      src,
      /APPROVED_ANSWERS: readonly ApprovedAnswerEntry\[\] = Object\.freeze\(\[/,
    );
    assert.doesNotMatch(
      src,
      /APPROVED_ANSWERS: readonly ApprovedAnswerEntry\[\] = Object\.freeze\(\s*\[\],?\s*\)/,
    );
    const ids = [...src.matchAll(/id:\s*"(PSFAQ-\d{3}|SAFE-[A-Z]+)"/g)].map(
      (m) => m[1],
    );
    assert.equal(ids.length, 119);
    assert.ok(ids.includes("SAFE-PRICING"));
    assert.ok(ids.includes("SAFE-RESTRICTED"));
  });

  it("admin kb and prompt mutation endpoints return 410", () => {
    const kb = readFileSync(
      path.join(root, "app/api/admin/advisor/kb/route.ts"),
      "utf8",
    );
    const settings = readFileSync(
      path.join(root, "app/api/admin/advisor/settings/route.ts"),
      "utf8",
    );
    assert.match(kb, /status:\s*410/);
    assert.match(settings, /prompt_locked/);
    assert.match(settings, /status:\s*410/);
  });

  it("widget uses non-streaming JSON chat", () => {
    const src = readFileSync(
      path.join(root, "components/advisor/AdvisorWidget.tsx"),
      "utf8",
    );
    assert.match(src, /fetch\("\/api\/advisor\/chat"/);
    assert.doesNotMatch(src, /useChat|DefaultChatTransport|toDataStream/);
  });
});
