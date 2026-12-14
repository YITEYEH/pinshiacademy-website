import { isAdvisorAdminAuthenticated } from "@/lib/advisor/admin-auth";
import { AdvisorAdminApp } from "@/components/advisor/admin/AdvisorAdminApp";

export const dynamic = "force-dynamic";

export default async function AdvisorAdminPage() {
  const authed = await isAdvisorAdminAuthenticated();
  return <AdvisorAdminApp initiallyAuthed={authed} />;
}
