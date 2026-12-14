import { NextResponse } from "next/server";
import { z } from "zod";
import {
  ADVISOR_ADMIN_COOKIE,
  createAdminSessionToken,
  verifyAdminPassword,
} from "@/lib/advisor/admin-auth";

export const runtime = "nodejs";

const bodySchema = z.object({
  password: z.string().min(1).max(200),
});

export async function POST(req: Request) {
  const json = await req.json().catch(() => null);
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return Response.json({ error: "invalid_body" }, { status: 400 });
  }

  if (!verifyAdminPassword(parsed.data.password)) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }

  const token = createAdminSessionToken();
  if (!token) {
    return Response.json(
      { error: "admin_not_configured", message: "未設定 ADVISOR_ADMIN_PASSWORD" },
      { status: 503 },
    );
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADVISOR_ADMIN_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 7 * 24 * 60 * 60,
  });
  return res;
}
