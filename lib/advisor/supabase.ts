import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getAdvisorConfig, isSupabaseConfigured } from "@/lib/advisor/env";
import { DEFAULT_ADVISOR_SYSTEM_PROMPT } from "@/lib/advisor/system-prompt";

let cached: SupabaseClient | null = null;

export function getAdvisorSupabase(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  if (cached) return cached;
  const { supabaseUrl, supabaseServiceRoleKey } = getAdvisorConfig();
  cached = createClient(supabaseUrl, supabaseServiceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return cached;
}

/** V3.1：自由 system prompt 已停用；聊天路徑不再讀取此設定 */
export async function getStoredSystemPrompt(): Promise<string> {
  return DEFAULT_ADVISOR_SYSTEM_PROMPT;
}

/** V3.1：禁止透過後台覆寫自由生成指令 */
export async function saveSystemPrompt(_prompt: string): Promise<void> {
  throw new Error(
    "prompt_locked: V3 whitelist mode does not allow editable system prompts",
  );
}

export type AdvisorConsultRow = {
  id: string;
  summary: string;
  grade: string | null;
  subjects: string | null;
  goals: string | null;
  difficulties: string | null;
  page_path: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
};

export async function insertConsult(row: {
  id: string;
  summary: string;
  grade?: string;
  subjects?: string;
  goals?: string;
  difficulties?: string;
  pagePath?: string;
  metadata?: Record<string, unknown>;
}): Promise<void> {
  const sb = getAdvisorSupabase();
  if (!sb) throw new Error("Supabase 未設定");
  const { error } = await sb.from("advisor_consults").insert({
    id: row.id,
    summary: row.summary,
    grade: row.grade ?? null,
    subjects: row.subjects ?? null,
    goals: row.goals ?? null,
    difficulties: row.difficulties ?? null,
    page_path: row.pagePath ?? null,
    metadata: row.metadata ?? {},
  });
  if (error) throw new Error(error.message);
}

export async function listConsults(limit = 50): Promise<AdvisorConsultRow[]> {
  const sb = getAdvisorSupabase();
  if (!sb) return [];
  const { data, error } = await sb
    .from("advisor_consults")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(error.message);
  return (data ?? []) as AdvisorConsultRow[];
}

export async function listKbDocs(limit = 100) {
  const sb = getAdvisorSupabase();
  if (!sb) return [];
  const { data, error } = await sb
    .from("advisor_kb_docs")
    .select("*")
    .order("uploaded_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function insertKbDoc(row: {
  filename: string;
  openaiFileId: string;
  status?: string;
}) {
  const sb = getAdvisorSupabase();
  if (!sb) throw new Error("Supabase 未設定");
  const { data, error } = await sb
    .from("advisor_kb_docs")
    .insert({
      filename: row.filename,
      openai_file_id: row.openaiFileId,
      status: row.status ?? "active",
    })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return data;
}

export async function softDeleteKbDoc(id: string) {
  const sb = getAdvisorSupabase();
  if (!sb) throw new Error("Supabase 未設定");
  const { error } = await sb
    .from("advisor_kb_docs")
    .update({ status: "deleted" })
    .eq("id", id);
  if (error) throw new Error(error.message);
}

export async function getTodayUsage() {
  const sb = getAdvisorSupabase();
  const day = new Date().toISOString().slice(0, 10);
  if (!sb) {
    return {
      day,
      tokens_in: 0,
      tokens_out: 0,
      requests: 0,
      estimated_cost_cents: 0,
    };
  }
  const { data } = await sb
    .from("advisor_usage_daily")
    .select("*")
    .eq("day", day)
    .maybeSingle();
  return (
    data ?? {
      day,
      tokens_in: 0,
      tokens_out: 0,
      requests: 0,
      estimated_cost_cents: 0,
    }
  );
}

export type AdvisorSecurityEventRow = {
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
  ip_hash: string | null;
};

/** 去識別化安全事件：禁止寫入訪客原文 */
export async function insertSecurityEvent(row: {
  eventKind: string;
  reason: string;
  answerId?: string;
  intent?: string;
  pagePath?: string;
  abVariant?: string;
  signalCodes?: string[];
  messageLen?: number;
  ipHash?: string;
}): Promise<void> {
  const sb = getAdvisorSupabase();
  if (!sb) {
    console.warn("[advisor/security_event]", {
      eventKind: row.eventKind,
      reason: row.reason,
      answerId: row.answerId,
      signalCodes: row.signalCodes ?? [],
    });
    return;
  }
  const { error } = await sb.from("advisor_security_events").insert({
    event_kind: row.eventKind,
    reason: row.reason,
    answer_id: row.answerId ?? null,
    intent: row.intent ?? null,
    page_path: row.pagePath?.slice(0, 300) ?? null,
    ab_variant: row.abVariant?.slice(0, 32) ?? null,
    signal_codes: row.signalCodes ?? [],
    message_len: row.messageLen ?? null,
    ip_hash: row.ipHash ?? null,
  });
  if (error) {
    console.error("[advisor/security_event]", error.message);
  }
}

export async function listSecurityEvents(limit = 100): Promise<AdvisorSecurityEventRow[]> {
  const sb = getAdvisorSupabase();
  if (!sb) return [];
  const { data, error } = await sb
    .from("advisor_security_events")
    .select(
      "id, created_at, event_kind, reason, answer_id, intent, page_path, ab_variant, signal_codes, message_len, ip_hash",
    )
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(error.message);
  return (data as AdvisorSecurityEventRow[]) ?? [];
}
