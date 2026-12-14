"use client";

import {
  BookOpen,
  CalendarCheck,
  GraduationCap,
  Loader2,
  MessageCircleQuestion,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { usePathname } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  type ComponentType,
} from "react";
import { AdvisorTurnstile } from "@/components/advisor/AdvisorTurnstile";
import {
  buildConversationSummary,
  inferFieldsFromMessages,
} from "@/components/advisor/message-text";
import { LineIcon } from "@/components/icons/LineIcon";
import {
  trackAdvisorError,
  trackAdvisorFabImpression,
  trackAdvisorHandoffConsent,
  trackAdvisorLineRedirect,
  trackAdvisorMessageSend,
  trackAdvisorOpen,
  trackAdvisorQuickReply,
  trackAdvisorSecurity,
} from "@/lib/analytics";
import {
  assignAdvisorFabVariant,
  getAdvisorFabCopy,
  type AdvisorFabCopy,
} from "@/lib/advisor/ab-fab";
import {
  ADVISOR_HEADER,
  ADVISOR_INPUT_PLACEHOLDER,
  ADVISOR_LINE_BUTTON,
  ADVISOR_LINE_HINT,
  ADVISOR_MENU_ITEMS,
  ADVISOR_WELCOME,
  type AdvisorMenuIcon,
  isAdvisorExcludedPath,
} from "@/lib/advisor/context";
import {
  getTurnstileSiteKey,
  isAdvisorEnabledClient,
} from "@/lib/advisor/public-env";
import { LINE_LINKS, resolveLineHrefForDevice } from "@/lib/line-links";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
};

const MENU_ICONS: Record<
  AdvisorMenuIcon,
  ComponentType<{ className?: string }>
> = {
  pricing: BookOpen,
  trial: CalendarCheck,
  learning: MessageCircleQuestion,
  teacher: GraduationCap,
};

export function AdvisorWidget() {
  const pathname = usePathname() || "/";
  const enabled = isAdvisorEnabledClient();
  const excluded = isAdvisorExcludedPath(pathname);

  if (!enabled || excluded) return null;

  return <AdvisorWidgetInner pathname={pathname} />;
}

function AdvisorWidgetInner({ pathname }: { pathname: string }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [busy, setBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [showHandoff, setShowHandoff] = useState(false);
  const [handoffSummary, setHandoffSummary] = useState("");
  const [consent, setConsent] = useState(false);
  const [includeSummary, setIncludeSummary] = useState(true);
  const [handoffBusy, setHandoffBusy] = useState(false);
  const [handoffError, setHandoffError] = useState("");
  const [consultId, setConsultId] = useState<string | null>(null);
  const [fabCopy, setFabCopy] = useState<AdvisorFabCopy | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const impressedRef = useRef(false);
  const turnstileTokenRef = useRef("");
  const inChat = messages.length > 0;

  useEffect(() => {
    const copy = getAdvisorFabCopy(assignAdvisorFabVariant());
    setFabCopy(copy);
  }, []);

  useEffect(() => {
    if (!fabCopy || impressedRef.current || open) return;
    impressedRef.current = true;
    trackAdvisorFabImpression({
      pagePath: pathname,
      abVariant: fabCopy.variant,
      experiment: fabCopy.experiment,
    });
  }, [fabCopy, open, pathname]);

  useEffect(() => {
    if (!open || !inChat) return;
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open, busy, showHandoff, inChat]);

  const abParams = {
    pagePath: pathname,
    abVariant: fabCopy?.variant,
    experiment: fabCopy?.experiment,
  };

  const handleOpen = () => {
    setOpen(true);
    trackAdvisorOpen(abParams);
  };

  const handleClose = () => {
    setOpen(false);
    setShowHandoff(false);
  };

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      setShowHandoff(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const resetChat = () => {
    setMessages([]);
    setShowHandoff(false);
    setErrorMessage("");
  };

  const setTurnstile = (token: string) => {
    turnstileTokenRef.current = token;
    setTurnstileToken(token);
  };

  const waitForTurnstileToken = async (): Promise<string> => {
    if (turnstileTokenRef.current.trim()) return turnstileTokenRef.current.trim();
    if (!getTurnstileSiteKey()) return "";
    for (let i = 0; i < 25; i += 1) {
      await new Promise((r) => setTimeout(r, 200));
      if (turnstileTokenRef.current.trim()) {
        return turnstileTokenRef.current.trim();
      }
    }
    return turnstileTokenRef.current.trim();
  };

  const ask = async (text: string, preferredAnswerId?: string) => {
    const trimmed = text.trim();
    if (!trimmed || busy) return;

    trackAdvisorMessageSend(abParams);
    setInput("");
    setShowHandoff(false);
    setErrorMessage("");
    setBusy(true);

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);

    try {
      const token = await waitForTurnstileToken();
      if (getTurnstileSiteKey() && !token) {
        setErrorMessage("安全驗證尚未完成，請稍候再試一次");
        setBusy(false);
        return;
      }

      const res = await fetch("/api/advisor/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          pagePath: pathname,
          turnstileToken: token || undefined,
          abVariant: fabCopy?.variant,
          preferredAnswerId,
        }),
      });
      const data = (await res.json()) as {
        answer?: string;
        answerId?: string;
        securityKind?: string | null;
        securityReason?: string;
        signalCount?: number;
      };

      if (data.securityReason === "turnstile_failed") {
        trackAdvisorError("turnstile_failed", abParams);
        setErrorMessage("安全驗證失效，請稍候再試一次");
        setBusy(false);
        return;
      }

      const answer =
        typeof data.answer === "string" && data.answer.trim()
          ? data.answer.trim()
          : "這部分建議由品識學苑 LINE 官方帳號的學習顧問協助確認。";

      if (data.securityKind) {
        trackAdvisorSecurity({
          ...abParams,
          kind: data.securityKind,
          reason: data.securityReason || "unknown",
          answerId: data.answerId,
          signalCount: data.signalCount,
        });
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          text: answer,
        },
      ]);
    } catch {
      trackAdvisorError("chat_network", abParams);
      setErrorMessage("暫時無法連線，請稍後再試或加入 LINE");
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          text: "這部分建議由品識學苑 LINE 官方帳號的學習顧問協助確認。",
        },
      ]);
    } finally {
      setBusy(false);
    }
  };

  const onMenuSelect = (
    label: string,
    prompt: string,
    answerId?: string,
  ) => {
    trackAdvisorQuickReply(label, abParams);
    void ask(prompt, answerId);
  };

  const openHandoff = () => {
    const summary = buildConversationSummary(messages);
    setHandoffSummary(
      summary ||
        "家長於官網與智能學習顧問初步諮詢，希望專屬學習顧問接續協助",
    );
    setConsent(false);
    setIncludeSummary(true);
    setHandoffError("");
    setConsultId(null);
    setShowHandoff(true);
  };

  const submitHandoff = async () => {
    if (!consent || handoffBusy) return;
    setHandoffBusy(true);
    setHandoffError("");
    trackAdvisorHandoffConsent(abParams);
    try {
      const inferred = inferFieldsFromMessages(messages);
      const summaryPayload = includeSummary
        ? handoffSummary.trim()
        : "家長希望加入 LINE，由專屬學習顧問接續協助";

      const res = await fetch("/api/advisor/handoff", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          consent: true,
          summary: summaryPayload,
          grade: inferred.grade,
          subjects: inferred.subjects,
          goals: inferred.goals,
          difficulties: inferred.difficulties,
          pagePath: pathname,
          turnstileToken: turnstileTokenRef.current || undefined,
        }),
      });
      const data = (await res.json()) as {
        consultId?: string;
        lineHref?: string;
        message?: string;
        error?: string;
      };
      // 摘要儲存失敗也不擋 LINE：仍導向可信官方帳號
      const href =
        data.lineHref || resolveLineHrefForDevice(LINE_LINKS.consult);
      if (data.consultId) setConsultId(data.consultId);
      if (!res.ok) {
        trackAdvisorError(data.error || "handoff_failed", abParams);
      }
      trackAdvisorLineRedirect(abParams);
      window.open(href, "_blank", "noopener,noreferrer");
    } catch {
      trackAdvisorError("handoff_network", abParams);
      trackAdvisorLineRedirect(abParams);
      window.open(
        resolveLineHrefForDevice(LINE_LINKS.consult),
        "_blank",
        "noopener,noreferrer",
      );
    } finally {
      setHandoffBusy(false);
    }
  };

  return (
    <>
      {!open && fabCopy ? (
        <motion.button
          type="button"
          onClick={handleOpen}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          whileHover={{ y: -2 }}
          data-ab-variant={fabCopy.variant}
          data-experiment={fabCopy.experiment}
          className={
            fabCopy.emphasisFree
              ? "fixed bottom-[5.75rem] right-3 z-50 flex items-center gap-2 rounded-2xl border border-primary/30 bg-white py-2 pl-2 pr-3.5 text-foreground shadow-[0_8px_24px_rgba(45,122,79,0.18)] transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 md:bottom-6 md:right-6 md:gap-2.5 md:py-2.5 md:pl-2.5 md:pr-4"
              : "fixed bottom-[5.75rem] right-3 z-50 flex items-center gap-2 rounded-full border border-white/20 bg-primary py-2 pl-2 pr-3.5 text-primary-foreground shadow-[0_8px_24px_rgba(45,122,79,0.28)] transition-colors hover:bg-[#246b44] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 md:bottom-6 md:right-6 md:gap-2.5 md:rounded-2xl md:py-2.5 md:pl-2.5 md:pr-4"
          }
          aria-label={fabCopy.ariaLabel}
        >
          <span
            className={
              fabCopy.emphasisFree
                ? "flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground md:h-9 md:w-9"
                : "flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/15 md:h-9 md:w-9 md:rounded-xl"
            }
          >
            <Sparkles className="h-4 w-4" aria-hidden />
          </span>
          <span className="text-left leading-tight">
            <span className="block text-[12px] font-semibold tracking-wide md:text-[13px]">
              {fabCopy.title}
            </span>
            <span
              className={
                fabCopy.emphasisFree
                  ? "mt-0.5 hidden text-[11px] text-muted-foreground md:block"
                  : "mt-0.5 hidden text-[11px] text-primary-foreground/80 md:block"
              }
            >
              {fabCopy.subtitle}
            </span>
          </span>
        </motion.button>
      ) : null}

      <AnimatePresence>
        {open ? (
            <motion.button
              key="advisor-backdrop"
              type="button"
              aria-label="關閉諮詢視窗"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-50 bg-black/20"
              onClick={handleClose}
            />
        ) : null}
        {open ? (
            <motion.div
              key="advisor-panel"
              role="dialog"
              aria-modal="true"
              aria-label="品識智能學習顧問"
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="fixed bottom-24 right-3 z-[51] flex h-[min(640px,calc(100dvh-7rem))] w-[min(100vw-1.5rem,400px)] flex-col overflow-hidden rounded-xl border border-border bg-white shadow-lg md:bottom-6 md:right-6"
            >
            <header className="relative z-[1] flex h-12 shrink-0 items-center justify-between gap-3 border-b border-border bg-white px-3 pl-4">
              <div className="min-w-0">
                <p className="truncate text-[13px] font-medium text-foreground">
                  {ADVISOR_HEADER.title}
                </p>
                <p className="truncate text-[11px] text-muted-foreground">
                  {ADVISOR_HEADER.subtitle}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-0.5">
                {inChat ? (
                  <button
                    type="button"
                    onClick={resetChat}
                    className="rounded-md px-2 py-1.5 text-[11px] text-muted-foreground transition hover:bg-secondary hover:text-foreground"
                  >
                    新對話
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={handleClose}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-md text-foreground transition hover:bg-secondary"
                  aria-label="關閉"
                >
                  <X className="h-5 w-5" strokeWidth={2.25} />
                </button>
              </div>
            </header>

            <div className="relative flex min-h-0 flex-1 flex-col">
              <AnimatePresence mode="wait" initial={false}>
                {!inChat ? (
                  <motion.div
                    key="welcome"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22 }}
                    className="flex flex-1 flex-col justify-center px-5 py-6"
                  >
                    <p className="text-center text-[18px] font-medium leading-snug tracking-tight text-foreground sm:text-[20px]">
                      {ADVISOR_WELCOME.title}
                    </p>
                    <p className="mt-2 text-center text-[12px] text-muted-foreground">
                      {ADVISOR_WELCOME.description}
                    </p>
                    <div className="mt-6 grid grid-cols-2 gap-2.5">
                      {ADVISOR_MENU_ITEMS.map((item, index) => {
                        const Icon = MENU_ICONS[item.id];
                        return (
                          <motion.button
                            key={item.id}
                            type="button"
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                              delay: 0.04 * index,
                              duration: 0.25,
                            }}
                            disabled={busy}
                            onClick={() =>
                              onMenuSelect(
                                item.label,
                                item.prompt,
                                item.answerId,
                              )
                            }
                            className="group flex flex-col items-start gap-2 rounded-lg border border-border bg-white p-3 text-left transition hover:border-primary/35 hover:bg-secondary disabled:opacity-50"
                          >
                            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-secondary text-primary transition group-hover:bg-accent">
                              <Icon className="h-4 w-4" />
                            </span>
                            <span>
                              <span className="block text-[12px] font-medium text-foreground">
                                {item.label}
                              </span>
                              <span className="mt-0.5 block text-[11px] leading-snug text-muted-foreground">
                                {item.description}
                              </span>
                            </span>
                          </motion.button>
                        );
                      })}
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="chat"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="flex-1 space-y-4 overflow-y-auto px-4 py-4"
                  >
                    {messages.map((message) => {
                      const isUser = message.role === "user";
                      return (
                        <div
                          key={message.id}
                          className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                        >
                          <div
                            className={`max-w-[90%] whitespace-pre-wrap text-[13px] leading-relaxed ${
                              isUser
                                ? "rounded-lg bg-primary px-3 py-2 text-primary-foreground"
                                : "text-foreground"
                            }`}
                          >
                            {message.text}
                          </div>
                        </div>
                      );
                    })}

                    {busy ? (
                      <div className="flex items-center gap-2 text-[12px] text-muted-foreground">
                        <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
                        正在回覆…
                      </div>
                    ) : null}

                    {errorMessage ? (
                      <p className="text-[12px] text-destructive">
                        {errorMessage}
                      </p>
                    ) : null}

                    {showHandoff ? (
                      <div className="rounded-lg border border-border bg-secondary/60 p-3">
                        <p className="text-[13px] font-medium text-foreground">
                          加入 LINE 前，請確認諮詢內容
                        </p>
                        <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                          若同意提供，學習顧問可依您剛才的說明接續協助
                        </p>
                        <label className="mt-3 flex items-start gap-2 text-[11px] text-foreground">
                          <input
                            type="checkbox"
                            checked={includeSummary}
                            onChange={(e) =>
                              setIncludeSummary(e.target.checked)
                            }
                            className="mt-0.5"
                          />
                          <span>將諮詢內容提供給學習顧問</span>
                        </label>
                        {includeSummary ? (
                          <textarea
                            value={handoffSummary}
                            onChange={(e) => setHandoffSummary(e.target.value)}
                            rows={3}
                            className="mt-2 w-full resize-none rounded-md border border-border bg-white px-2.5 py-2 text-[11px] leading-relaxed outline-none focus:border-primary"
                          />
                        ) : null}
                        <label className="mt-2 flex items-start gap-2 text-[11px] text-foreground">
                          <input
                            type="checkbox"
                            checked={consent}
                            onChange={(e) => setConsent(e.target.checked)}
                            className="mt-0.5"
                          />
                          <span>我同意開啟 LINE 官方帳號</span>
                        </label>
                        {consultId ? (
                          <p className="mt-2 text-[11px] text-primary">
                            諮詢編號 {consultId}，請在 LINE 送出訊息
                          </p>
                        ) : null}
                        {handoffError ? (
                          <p className="mt-2 text-[11px] text-destructive">
                            {handoffError}
                          </p>
                        ) : null}
                        <div className="mt-3 flex gap-2">
                          <button
                            type="button"
                            disabled={
                              !consent ||
                              handoffBusy ||
                              (includeSummary &&
                                handoffSummary.trim().length < 20)
                            }
                            onClick={() => void submitHandoff()}
                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md bg-[#06C755] px-3 py-2 text-[12px] font-medium text-white disabled:opacity-50"
                          >
                            {handoffBusy ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <LineIcon className="h-3.5 w-3.5" />
                            )}
                            {ADVISOR_LINE_BUTTON}
                          </button>
                          <button
                            type="button"
                            onClick={() => setShowHandoff(false)}
                            className="rounded-md px-3 py-2 text-[12px] text-muted-foreground"
                          >
                            返回
                          </button>
                        </div>
                      </div>
                    ) : null}

                    <div ref={bottomRef} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="relative shrink-0 border-t border-border bg-white px-3 pb-3 pt-2.5">
              <AdvisorTurnstile onToken={setTurnstile} />
              <form
                className="flex items-center gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  void ask(input);
                }}
              >
                <input
                  id="advisor-input"
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={ADVISOR_INPUT_PLACEHOLDER}
                  autoComplete="off"
                  aria-label="輸入訊息"
                  className="h-10 min-w-0 flex-1 rounded-md border border-border bg-white px-3 text-[13px] outline-none transition placeholder:text-muted-foreground focus:border-primary"
                />
                <button
                  type="submit"
                  disabled={busy || !input.trim()}
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground transition disabled:opacity-35"
                  aria-label="送出"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>

              {!showHandoff ? (
                <div className="mt-2.5">
                  <a
                    href={LINE_LINKS.consult}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      trackAdvisorLineRedirect(abParams);
                    }}
                    className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-[#06C755] text-[13px] font-medium text-white transition hover:bg-[#05b34c]"
                  >
                    <LineIcon className="h-4 w-4" />
                    {ADVISOR_LINE_BUTTON}
                  </a>
                  <p className="mt-1.5 text-center text-[11px] text-muted-foreground">
                    {ADVISOR_LINE_HINT}
                  </p>
                  {messages.length > 0 ? (
                    <button
                      type="button"
                      onClick={openHandoff}
                      className="mt-1.5 w-full text-center text-[11px] text-muted-foreground underline-offset-2 hover:underline"
                    >
                      想一併提供諮詢摘要再加入
                    </button>
                  ) : null}
                </div>
              ) : null}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
