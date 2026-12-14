"use client";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export function trackEvent(
  eventName: string,
  params?: Record<string, string | number | boolean>,
) {
  if (typeof window === "undefined" || typeof window.gtag !== "function") {
    return;
  }
  window.gtag("event", eventName, params);
}

/** LINE 諮詢、外部 CTA 點擊 */
export function trackOutboundClick(label: string, href: string) {
  trackEvent("outbound_click", {
    link_label: label,
    link_url: href,
  });
}

/** 首頁等轉換漏斗：LINE 諮詢點擊（與 outbound_click 並存） */
export function trackLineConsultClick(ctaLocation: string) {
  trackEvent("line_consult_click", {
    cta_location: ctaLocation,
  });
}

/** Email 點擊（聯絡頁、Footer 等） */
export function trackContactEmail(source = "contact_page") {
  trackEvent("contact_email_click", { link_label: source });
}

/** Footer / 社群等外部連結 */
export function trackSocialClick(platform: string, href: string) {
  trackOutboundClick(`footer_social_${platform}`, href);
}

/** 文章分享（複製連結、Facebook、LINE） */
export function trackShareClick(action: "copy" | "facebook" | "line", url: string) {
  trackEvent("share_click", {
    share_method: action,
    content_url: url,
  });
}

/** 站內導流點擊（文章 CTA → 課程／師資等） */
export function trackInternalNavClick(label: string, href: string) {
  trackEvent("internal_nav_click", {
    link_label: label,
    link_url: href,
  });
}

type AdvisorAbParams = {
  pagePath: string;
  abVariant?: string;
  experiment?: string;
};

/** PinShi AI Advisor（不下送個資／摘要全文／攻擊原文） */
export function trackAdvisorOpen({
  pagePath,
  abVariant,
  experiment,
}: AdvisorAbParams) {
  trackEvent("advisor_open", {
    page_path: pagePath,
    ...(abVariant ? { ab_variant: abVariant } : {}),
    ...(experiment ? { experiment_id: experiment } : {}),
  });
}

export function trackAdvisorFabImpression({
  pagePath,
  abVariant,
  experiment,
}: AdvisorAbParams) {
  trackEvent("advisor_fab_impression", {
    page_path: pagePath,
    ...(abVariant ? { ab_variant: abVariant } : {}),
    ...(experiment ? { experiment_id: experiment } : {}),
  });
}

export function trackAdvisorMessageSend({
  pagePath,
  abVariant,
  experiment,
}: AdvisorAbParams) {
  trackEvent("advisor_message_send", {
    page_path: pagePath,
    ...(abVariant ? { ab_variant: abVariant } : {}),
    ...(experiment ? { experiment_id: experiment } : {}),
  });
}

export function trackAdvisorQuickReply(
  label: string,
  { pagePath, abVariant, experiment }: AdvisorAbParams,
) {
  trackEvent("advisor_quick_reply", {
    cta_location: label,
    page_path: pagePath,
    ...(abVariant ? { ab_variant: abVariant } : {}),
    ...(experiment ? { experiment_id: experiment } : {}),
  });
}

export function trackAdvisorHandoffConsent({
  pagePath,
  abVariant,
  experiment,
}: AdvisorAbParams) {
  trackEvent("advisor_handoff_consent", {
    page_path: pagePath,
    ...(abVariant ? { ab_variant: abVariant } : {}),
    ...(experiment ? { experiment_id: experiment } : {}),
  });
}

export function trackAdvisorLineRedirect({
  pagePath,
  abVariant,
  experiment,
}: AdvisorAbParams) {
  trackEvent("advisor_line_redirect", {
    page_path: pagePath,
    cta_location: "advisor_handoff",
    ...(abVariant ? { ab_variant: abVariant } : {}),
    ...(experiment ? { experiment_id: experiment } : {}),
  });
}

export function trackAdvisorError(
  code: string,
  { pagePath, abVariant, experiment }: AdvisorAbParams,
) {
  trackEvent("advisor_error", {
    error_code: code,
    page_path: pagePath,
    ...(abVariant ? { ab_variant: abVariant } : {}),
    ...(experiment ? { experiment_id: experiment } : {}),
  });
}

/** 僅代碼；禁止帶 visitor message */
export function trackAdvisorSecurity(params: {
  pagePath: string;
  kind: string;
  reason: string;
  answerId?: string;
  abVariant?: string;
  experiment?: string;
  signalCount?: number;
}) {
  trackEvent("advisor_security", {
    page_path: params.pagePath,
    security_kind: params.kind,
    security_reason: params.reason,
    ...(params.answerId ? { answer_id: params.answerId } : {}),
    ...(params.abVariant ? { ab_variant: params.abVariant } : {}),
    ...(params.experiment ? { experiment_id: params.experiment } : {}),
    ...(typeof params.signalCount === "number"
      ? { signal_count: params.signalCount }
      : {}),
  });
}
