import { isAdvisorAdminAuthenticated } from "@/lib/advisor/admin-auth";

export const runtime = "nodejs";

/** V3.1：停用知識庫上傳／File Search 管理，避免繞過白名單 */
function gone() {
  return Response.json(
    {
      error: "kb_disabled",
      message:
        "知識庫上傳與 File Search 已停用。顧問僅使用核准白名單固定答覆。",
    },
    { status: 410 },
  );
}

export async function GET() {
  if (!(await isAdvisorAdminAuthenticated())) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }
  return gone();
}

export async function POST() {
  if (!(await isAdvisorAdminAuthenticated())) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }
  return gone();
}

export async function DELETE() {
  if (!(await isAdvisorAdminAuthenticated())) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }
  return gone();
}
