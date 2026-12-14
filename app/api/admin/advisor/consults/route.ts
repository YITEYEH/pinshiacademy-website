import { isAdvisorAdminAuthenticated } from "@/lib/advisor/admin-auth";
import { listConsults } from "@/lib/advisor/supabase";

export const runtime = "nodejs";

export async function GET() {
  if (!(await isAdvisorAdminAuthenticated())) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }
  try {
    const consults = await listConsults(100);
    return Response.json({ consults });
  } catch (err) {
    console.error("[admin/consults]", err);
    return Response.json(
      { error: "list_failed", message: err instanceof Error ? err.message : "error" },
      { status: 500 },
    );
  }
}
