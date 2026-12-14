import { z } from "zod";
import { isAdvisorAdminAuthenticated } from "@/lib/advisor/admin-auth";
import { getAdvisorConfig } from "@/lib/advisor/env";
import { getTodayUsage } from "@/lib/advisor/supabase";
import { getApprovalStatus } from "@/lib/advisor/security/resolve-answer";

export const runtime = "nodejs";

/** V3.1：不再允許透過後台覆寫自由 system prompt */
export async function GET() {
  if (!(await isAdvisorAdminAuthenticated())) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }

  const usage = await getTodayUsage();
  const config = getAdvisorConfig();
  const approval = getApprovalStatus();

  return Response.json({
    mode: "whitelist_v3",
    systemPromptEditable: false,
    approval,
    usage,
    caps: {
      dailyTokenCap: config.dailyTokenCap,
      ipRpm: config.ipRpm,
      maxOutputTokens: config.maxOutputTokens,
      model: config.model,
      vectorStoreConfigured: false,
      fileSearchDisabled: true,
    },
  });
}

const putSchema = z.object({
  systemPrompt: z.string().optional(),
});

export async function PUT(req: Request) {
  if (!(await isAdvisorAdminAuthenticated())) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }
  await req.json().catch(() => null);
  putSchema.safeParse({});
  return Response.json(
    {
      error: "prompt_locked",
      message: "V3 白名單模式不允許編輯自由 system prompt",
    },
    { status: 410 },
  );
}
