#!/usr/bin/env node
/**
 * 經營者核准輔助：列出候選 ID 與 contentHash。
 * 僅供本機／管理者；勿上傳 File Search。
 *
 * Usage:
 *   node scripts/advisor-approval-hashes.mjs
 *   node scripts/advisor-approval-hashes.mjs SAFE-UNKNOWN SAFE-PRICING
 */
import { createHash } from "node:crypto";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const data = require("../lib/advisor/security/candidates.json");
const filter = new Set(process.argv.slice(2));

for (const r of data.records) {
  if (filter.size > 0 && !filter.has(r.id)) continue;
  const contentHash = createHash("sha256")
    .update(r.answer, "utf8")
    .digest("hex");
  console.log(
    JSON.stringify({ id: r.id, contentHash, intent: r.intent }, null, 0),
  );
}
