export const ADVISOR_INTENTS = [
  "none",
  "consult",
  "pricing",
  "trial",
  "teacher",
  "schedule",
  "admin",
  "human",
] as const;

export type AdvisorIntent = (typeof ADVISOR_INTENTS)[number];

export type AdvisorCandidateRecord = {
  id: string;
  questions: string[];
  answer: string;
  intent: AdvisorIntent;
};

export type AdvisorFixedAnswer = {
  id: string;
  answer: string;
  intent: AdvisorIntent;
};

export type AdvisorChatResponse = {
  answer: string;
  intent: AdvisorIntent;
  answerId: string;
  /** 僅後端白名單 intent 對應的可信 LINE 入口 key，前端不得改寫 */
  lineKey: "consult" | "homeAssessment" | null;
};
