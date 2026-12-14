export const ADVISOR_HEADER = {
  title: "品識智能學習顧問",
  subtitle: "AI 即時諮詢",
} as const;

export const ADVISOR_WELCOME = {
  title: "每一段學習，都從了解開始",
  description: "點選主題最快；細節與報價可由 LINE 顧問確認",
} as const;

export type AdvisorMenuIcon =
  | "pricing"
  | "trial"
  | "learning"
  | "teacher";

export const ADVISOR_MENU_ITEMS: readonly {
  id: AdvisorMenuIcon;
  label: string;
  description: string;
  prompt: string;
  /** 快捷選單直接對到核准答覆；後端仍會再驗證核准清單 */
  answerId: string;
}[] = [
  {
    id: "pricing",
    label: "課程與收費",
    description: "了解方案與參考費用",
    prompt: "一堂多少錢？有沒有價目表？",
    answerId: "SAFE-PRICING",
  },
  {
    id: "trial",
    label: "預約免費試聽",
    description: "先體驗適合的上課方式",
    prompt: "怎麼預約試聽？",
    answerId: "PSFAQ-045",
  },
  {
    id: "learning",
    label: "學習問題諮詢",
    description: "釐清瓶頸與下一步",
    prompt: "上課聽得懂自己不會寫，該怎麼辦？",
    answerId: "PSFAQ-027",
  },
  {
    id: "teacher",
    label: "尋找適合的老師",
    description: "依年級科目媒合師資",
    prompt: "如何選擇適合的老師？",
    answerId: "PSFAQ-036",
  },
] as const;

export const ADVISOR_INPUT_PLACEHOLDER = "請輸入您的問題...";

export const ADVISOR_LINE_BUTTON = "加入 LINE 官方帳號";
export const ADVISOR_LINE_HINT = "由真人學習顧問提供進一步諮詢";

export type AdvisorLineIntent =
  | "trial"
  | "teacher"
  | "pricing"
  | "bottleneck"
  | "default";

export function detectAdvisorLineIntent(
  texts: string[],
  pagePath = "/",
): AdvisorLineIntent {
  const hay = texts.join(" ");

  if (/試聽|預約試聽/.test(hay)) return "trial";
  if (/老師|師資|媒合|找.*老師/.test(hay)) return "teacher";
  if (/費用|收費|價格|方案|多少錢|課程與收費/.test(hay)) return "pricing";
  if (/瓶頸|卡住|成績|不會|困難|跟不上|學習問題/.test(hay)) return "bottleneck";

  if (pagePath.startsWith("/pricing")) return "pricing";
  if (pagePath.startsWith("/teachers")) return "teacher";

  return "default";
}

export const ADVISOR_EXCLUDE_PATHS = [
  "/privacy",
  "/terms",
  "/refund",
  "/admin",
] as const;

export function isAdvisorExcludedPath(pathname: string): boolean {
  return ADVISOR_EXCLUDE_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
}
