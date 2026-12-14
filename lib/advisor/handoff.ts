import { buildLineOaMessageUrl } from "@/lib/line-links";

export function buildAdvisorLinePrefill(opts: {
  consultId: string;
  summary: string;
  grade?: string;
  subjects?: string;
  goals?: string;
  difficulties?: string;
}): string {
  const lines = [
    `您好，我想了解品識學苑的課程（諮詢編號 ${opts.consultId}）`,
    "",
    opts.grade ? `學生年級：${opts.grade}` : "學生年級：",
    opts.subjects ? `想加強的科目：${opts.subjects}` : "想加強的科目：",
    opts.difficulties
      ? `目前學習狀況：${opts.difficulties}`
      : "目前學習狀況：",
    opts.goals ? `希望達成的目標：${opts.goals}` : "希望達成的目標：",
    "",
    "初步諮詢內容：",
    opts.summary.trim().slice(0, 800),
  ];
  return lines.join("\n");
}

export function buildAdvisorLineHref(prefill: string): string {
  return buildLineOaMessageUrl(prefill);
}
