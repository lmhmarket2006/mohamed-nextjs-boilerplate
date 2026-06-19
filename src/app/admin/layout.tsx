export const dynamic = "force-dynamic";

import { DashboardShell } from "@/components/layout/dashboard-shell";
import { adminNav } from "@/config/navigation";
import { requireUser } from "@/lib/auth/session";
import { hasAnyAdminAccess } from "@/lib/permissions";
import { redirect } from "next/navigation";

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await requireUser();
  const allowed = await hasAnyAdminAccess(user.id);

  if (!allowed) {
    redirect("/403");
  }

  return (
    <DashboardShell title="الإدارة" navItems={adminNav} userName={user.name}>
      {children}
    </DashboardShell>
  );
}
