/** Client-only FAB A/B assignment. Persist once per browser. */

export const ADVISOR_FAB_AB_KEY = "psa_advisor_fab_ab_v1";
export const ADVISOR_FAB_AB_EXPERIMENT = "advisor_fab_v1";

export type AdvisorFabVariant = "A" | "B";

export type AdvisorFabCopy = {
  variant: AdvisorFabVariant;
  experiment: string;
  title: string;
  subtitle: string;
  ariaLabel: string;
  /** B：較 saturat 的膠囊強調「免費」 */
  emphasisFree: boolean;
};

const COPY: Record<AdvisorFabVariant, Omit<AdvisorFabCopy, "variant" | "experiment">> =
  {
    A: {
      title: "學習諮詢",
      subtitle: "課程・師資・學習規劃",
      ariaLabel: "學習諮詢：課程、師資、學習規劃",
      emphasisFree: false,
    },
    B: {
      title: "免費諮詢",
      subtitle: "試聽・報價・找老師",
      ariaLabel: "免費諮詢：試聽、報價、找老師",
      emphasisFree: true,
    },
  };

export function assignAdvisorFabVariant(): AdvisorFabVariant {
  if (typeof window === "undefined") return "A";
  try {
    const existing = window.localStorage.getItem(ADVISOR_FAB_AB_KEY);
    if (existing === "A" || existing === "B") return existing;
    const next: AdvisorFabVariant = Math.random() < 0.5 ? "A" : "B";
    window.localStorage.setItem(ADVISOR_FAB_AB_KEY, next);
    return next;
  } catch {
    return "A";
  }
}

export function getAdvisorFabCopy(variant: AdvisorFabVariant): AdvisorFabCopy {
  return {
    variant,
    experiment: ADVISOR_FAB_AB_EXPERIMENT,
    ...COPY[variant],
  };
}
