import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Advisor 管理｜品識學苑",
  robots: { index: false, follow: false },
};

export default function AdvisorAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#f7f9f7] text-foreground">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">{children}</div>
    </div>
  );
}
