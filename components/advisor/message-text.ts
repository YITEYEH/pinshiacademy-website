export type AdvisorPlainMessage = {
  role: "user" | "assistant" | string;
  text?: string;
  parts?: Array<{ type?: string; text?: string }>;
};

export function getMessageText(message: AdvisorPlainMessage): string {
  if (typeof message.text === "string" && message.text.trim()) {
    return message.text.trim();
  }
  if (!Array.isArray(message.parts)) return "";
  return message.parts
    .filter((part) => part.type === "text")
    .map((part) => part.text ?? "")
    .join("")
    .trim();
}

export function buildConversationSummary(
  messages: AdvisorPlainMessage[],
): string {
  const lines: string[] = [];
  for (const message of messages) {
    const text = getMessageText(message);
    if (!text) continue;
    const role = message.role === "user" ? "訪客" : "顧問";
    lines.push(`${role}：${text}`);
  }
  const joined = lines.join("\n").trim();
  if (joined.length <= 1200) return joined;
  return `…\n${joined.slice(-1200)}`;
}

/** 從對話粗提欄位（非 NLP，僅啟發式）；不得回顯到公開答覆 */
export function inferFieldsFromMessages(messages: AdvisorPlainMessage[]): {
  grade?: string;
  subjects?: string;
  goals?: string;
  difficulties?: string;
} {
  const userText = messages
    .filter((m) => m.role === "user")
    .map(getMessageText)
    .join(" ");

  const gradeMatch = userText.match(
    /(國小|國中|高中|小[一二三四五六]|國[一二三]|高[一二三]|七年級|八年級|九年級|一年級|二年級|三年級|四年級|五年級|六年級)/,
  );

  const subjectMatch = userText.match(
    /(國文|英文|英語|數學|理化|物理|化學|生物|社會|歷史|地理|公民|自然|作文|文言文)/,
  );

  const difficulties = /瓶頸|卡住|成績|困難|跟不上|不會/.test(userText)
    ? userText.slice(0, 200)
    : userText.length > 12
      ? userText.slice(0, 200)
      : undefined;

  const goals = /試聽|升學|會考|學測|段考/.test(userText)
    ? userText.match(/試聽|升學|會考|學測|段考/)?.[0]
    : undefined;

  return {
    grade: gradeMatch?.[1],
    subjects: subjectMatch?.[1],
    goals,
    difficulties,
  };
}
