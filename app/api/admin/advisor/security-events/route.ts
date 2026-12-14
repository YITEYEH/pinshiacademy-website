import { isAdvisorAdminAuthenticated } from "@/lib/advisor/admin-auth";
import { listSecurityEvents } from "@/lib/advisor/supabase";

export const runtime = "nodejs";

export async function GET() {
  if (!(await isAdvisorAdminAuthenticated())) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }
  try {
    const events = await listSecurityEvents(150);
    return Response.json({ events });
  } catch (err) {
    console.error("[admin/security-events]", err);
    return Response.json(
      {
        error: "list_failed",
        message: err instanceof Error ? err.message : "error",
      },
      { status: 500 },
    );
  }
}
