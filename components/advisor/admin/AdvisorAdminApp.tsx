"use client";

import { useCallback, useEffect, useState } from "react";

type Usage = {
  day: string;
  tokens_in: number;
  tokens_out: number;
  requests: number;
  estimated_cost_cents: number;
};

type Caps = {
  dailyTokenCap: number;
  ipRpm: number;
  maxOutputTokens: number;
  model: string;
  vectorStoreConfigured: boolean;
  fileSearchDisabled?: boolean;
};

type Approval = {
  approvedCount: number;
  candidateCount: number;
  pendingOwnerApproval: boolean;
};

type Consult = {
  id: string;
  summary: string;
  grade: string | null;
  subjects: string | null;
  page_path: string | null;
  created_at: string;
};

type SecurityEvent = {
  id: string;
  created_at: string;
  event_kind: string;
  reason: string;
  answer_id: string | null;
  intent: string | null;
  page_path: string | null;
  ab_variant: string | null;
  signal_codes: string[];
  message_len: number | null;
};

type AdvisorAdminAppProps = {
  initiallyAuthed: boolean;
};

export function AdvisorAdminApp({ initiallyAuthed }: AdvisorAdminAppProps) {
  const [authed, setAuthed] = useState(initiallyAuthed);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [tab, setTab] = useState<
    "overview" | "prompt" | "consults" | "security" | "kb"
  >("overview");
  const [usage, setUsage] = useState<Usage | null>(null);
  const [caps, setCaps] = useState<Caps | null>(null);
  const [approval, setApproval] = useState<Approval | null>(null);
  const [mode, setMode] = useState("whitelist_v3");
  const [consults, setConsults] = useState<Consult[]>([]);
  const [securityEvents, setSecurityEvents] = useState<SecurityEvent[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const loadSettings = useCallback(async () => {
    const res = await fetch("/api/admin/advisor/settings");
    if (res.status === 401) {
      setAuthed(false);
      return;
    }
    const data = await res.json();
    setUsage(data.usage ?? null);
    setCaps(data.caps ?? null);
    setApproval(data.approval ?? null);
    setMode(data.mode ?? "whitelist_v3");
  }, []);

  const loadConsults = useCallback(async () => {
    const res = await fetch("/api/admin/advisor/consults");
    if (!res.ok) return;
    const data = await res.json();
    setConsults(data.consults ?? []);
  }, []);

  const loadSecurityEvents = useCallback(async () => {
    const res = await fetch("/api/admin/advisor/security-events");
    if (!res.ok) return;
    const data = await res.json();
    setSecurityEvents(data.events ?? []);
  }, []);

  useEffect(() => {
    if (!authed) return;
    void loadSettings();
    void loadConsults();
    void loadSecurityEvents();
  }, [authed, loadSettings, loadConsults, loadSecurityEvents]);

  const login = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setBusy(true);
    try {
      const res = await fetch("/api/admin/advisor/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        setLoginError("密碼錯誤或尚未設定後台密碼");
        return;
      }
      setPassword("");
      setAuthed(true);
    } finally {
      setBusy(false);
    }
  };

  const logout = async () => {
    await fetch("/api/admin/advisor/logout", { method: "POST" });
    setAuthed(false);
  };

  if (!authed) {
    return (
      <div className="mx-auto mt-16 max-w-md rounded-2xl border border-border bg-white p-6 shadow-sm">
        <h1 className="text-xl font-semibold">Advisor 管理登入</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          僅供內部檢視用量與諮詢摘要（V3 白名單模式）
        </p>
        <form onSubmit={login} className="mt-6 space-y-3">
          <label className="block text-sm">
            密碼
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-lg border border-border px-3 py-2"
              autoComplete="current-password"
            />
          </label>
          {loginError ? (
            <p className="text-sm text-red-700">{loginError}</p>
          ) : null}
          <button
            type="submit"
            disabled={busy || !password}
            className="w-full rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
          >
            登入
          </button>
        </form>
      </div>
    );
  }

  const tokenUsed =
    (usage?.tokens_in ?? 0) + (usage?.tokens_out ?? 0);
  const tokenCap = caps?.dailyTokenCap ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">品識智能學習顧問</h1>
          <p className="text-sm text-muted-foreground">
            管理後台（noindex）｜模式 {mode}
          </p>
        </div>
        <button
          type="button"
          onClick={() => void logout()}
          className="rounded-lg border border-border bg-white px-3 py-1.5 text-sm"
        >
          登出
        </button>
      </div>

      <nav className="flex flex-wrap gap-2">
        {(
          [
            ["overview", "用量總覽"],
            ["prompt", "安全狀態"],
            ["security", "安全事件"],
            ["consults", "諮詢紀錄"],
            ["kb", "知識庫"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`rounded-full px-3 py-1.5 text-sm ${
              tab === id
                ? "bg-primary text-primary-foreground"
                : "border border-border bg-white"
            }`}
          >
            {label}
          </button>
        ))}
      </nav>

      {message ? (
        <p className="rounded-lg bg-[#e8f5ee] px-3 py-2 text-sm text-foreground">
          {message}
        </p>
      ) : null}

      {tab === "overview" ? (
        <section className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-border bg-white p-4">
            <p className="text-xs text-muted-foreground">今日請求</p>
            <p className="mt-1 text-2xl font-semibold">{usage?.requests ?? 0}</p>
          </div>
          <div className="rounded-xl border border-border bg-white p-4">
            <p className="text-xs text-muted-foreground">今日 Token</p>
            <p className="mt-1 text-2xl font-semibold">
              {tokenUsed.toLocaleString()}
              <span className="ml-1 text-sm font-normal text-muted-foreground">
                / {tokenCap.toLocaleString()}
              </span>
            </p>
          </div>
          <div className="rounded-xl border border-border bg-white p-4">
            <p className="text-xs text-muted-foreground">估計費用（美分）</p>
            <p className="mt-1 text-2xl font-semibold">
              {usage?.estimated_cost_cents ?? 0}
            </p>
          </div>
          <div className="rounded-xl border border-border bg-white p-4 text-sm">
            <p>模型：{caps?.model ?? "—"}（僅分類器）</p>
            <p className="mt-1">IP 每分鐘上限：{caps?.ipRpm ?? "—"}</p>
            <p className="mt-1">
              File Search：
              {caps?.fileSearchDisabled === false ? "啟用" : "已停用"}
            </p>
            <p className="mt-1">
              核准答覆：{approval?.approvedCount ?? 0}／候選{" "}
              {approval?.candidateCount ?? 0}
              {approval?.pendingOwnerApproval ? "（待經營者核准）" : ""}
            </p>
          </div>
        </section>
      ) : null}

      {tab === "prompt" ? (
        <section className="rounded-xl border border-border bg-white p-4 text-sm leading-relaxed">
          <p className="font-medium">V3.1 白名單安全狀態</p>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-muted-foreground">
            <li>自由 system prompt 已鎖定，不可編輯</li>
            <li>可見回覆僅來自核准固定答覆或 FALLBACK</li>
            <li>FAB A/B：A「學習諮詢」／B「免費諮詢」，GA 帶 ab_variant</li>
            <li>安全事件僅存代碼與長度，不存訪客原文</li>
          </ul>
        </section>
      ) : null}

      {tab === "security" ? (
        <section className="space-y-3">
          <p className="text-xs text-muted-foreground">
            去識別化紀錄（無原文）。需先在 Supabase 執行
            migrations/002_advisor_security_events.sql
          </p>
          {securityEvents.length === 0 ? (
            <p className="text-sm text-muted-foreground">尚無安全事件</p>
          ) : (
            securityEvents.map((e) => (
              <article
                key={e.id}
                className="rounded-xl border border-border bg-white p-4 text-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-medium text-primary">{e.event_kind}</span>
                  <span className="text-xs text-muted-foreground">
                    {new Date(e.created_at).toLocaleString("zh-TW")}
                  </span>
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  reason={e.reason}
                  {e.answer_id ? `｜${e.answer_id}` : ""}
                  {e.ab_variant ? `｜FAB ${e.ab_variant}` : ""}
                  {e.page_path ? `｜${e.page_path}` : ""}
                  {typeof e.message_len === "number"
                    ? `｜len ${e.message_len}`
                    : ""}
                </p>
                {e.signal_codes?.length ? (
                  <p className="mt-1 text-xs text-foreground">
                    signals: {e.signal_codes.join(", ")}
                  </p>
                ) : null}
              </article>
            ))
          )}
        </section>
      ) : null}

      {tab === "consults" ? (
        <section className="space-y-3">
          {consults.length === 0 ? (
            <p className="text-sm text-muted-foreground">尚無諮詢紀錄</p>
          ) : (
            consults.map((c) => (
              <article
                key={c.id}
                className="rounded-xl border border-border bg-white p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span className="font-medium text-primary">{c.id}</span>
                  <span className="text-xs text-muted-foreground">
                    {new Date(c.created_at).toLocaleString("zh-TW")}
                  </span>
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  {c.page_path || "—"}
                  {c.grade ? `｜${c.grade}` : ""}
                  {c.subjects ? `｜${c.subjects}` : ""}
                </p>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed">
                  {c.summary}
                </p>
              </article>
            ))
          )}
        </section>
      ) : null}

      {tab === "kb" ? (
        <section className="rounded-xl border border-border bg-white p-4 text-sm leading-relaxed">
          <p className="font-medium">知識庫／File Search 已停用</p>
          <p className="mt-2 text-muted-foreground">
            V3.1 顧問僅使用伺服器端核准白名單固定答覆，不再上傳或檢索向量庫。
            舊向量庫請於 OpenAI 平台另行清除；本後台不提供上傳入口。
          </p>
        </section>
      ) : null}
    </div>
  );
}
