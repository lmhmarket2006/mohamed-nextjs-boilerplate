import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { dashboardNav } from "@/config/navigation";
import { getOrganizationsOverview } from "@/lib/actions/organizations.actions";
import { getUnreadNotificationCount } from "@/lib/actions/notifications.actions";
import { getUserLocale } from "@/lib/actions/locale.actions";
import { requireUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function DashboardGroupLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await requireUser();

  if (!user.onboardingCompleted) {
    redirect("/onboarding");
  }

  const overview = await getOrganizationsOverview();
  const [unreadNotifications, locale] = await Promise.all([
    getUnreadNotificationCount(),
    getUserLocale(),
  ]);
  const organizations = overview.memberships.map((membership) => ({
    id: membership.organizationId,
    name: membership.organization.name,
    plan: membership.organization.subscription?.plan ?? "FREE",
    active: membership.organizationId === overview.activeOrganizationId,
  }));

  return (
    <DashboardShell
      title="لوحة التحكم"
      navItems={dashboardNav}
      userName={user.name}
      locale={locale}
      unreadNotifications={unreadNotifications}
      organizations={organizations}
    >
      {children}
    </DashboardShell>
  );
}
