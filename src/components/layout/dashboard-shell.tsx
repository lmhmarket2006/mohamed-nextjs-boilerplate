"use client";

import Link from "next/link";
import { Menu, UserCircle2 } from "lucide-react";
import { useState } from "react";
import { OrgSwitcher } from "@/components/layout/org-switcher";
import { ThemeSwitcher } from "@/components/layout/theme-switcher";
import { LocaleSwitcher } from "@/components/layout/locale-switcher";
import { CommandPalette } from "@/components/layout/command-palette";
import { NotificationBell } from "@/components/layout/notification-bell";
import { Button } from "@/components/ui/button";
import { SidebarNav } from "@/components/layout/sidebar-nav";
import { siteConfig } from "@/config/site";
import type { NavItem } from "@/config/navigation";
import { signOut } from "@/lib/auth/client";

type OrganizationOption = {
  id: string;
  name: string;
  plan: string;
  active: boolean;
};

type DashboardShellProps = {
  title: string;
  navItems: NavItem[];
  userName: string;
  locale?: "ar" | "en";
  unreadNotifications?: number;
  organizations?: OrganizationOption[];
  children: React.ReactNode;
};

export function DashboardShell({
  title,
  navItems,
  userName,
  locale = "ar",
  unreadNotifications = 0,
  organizations = [],
  children,
}: DashboardShellProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <CommandPalette />
      <div className="flex min-h-screen">
        <aside className="hidden w-72 border-l border-border bg-card p-4 lg:block">
          <div className="mb-6">
            <Link href="/dashboard" className="text-lg font-semibold">
              {siteConfig.name}
            </Link>
            <p className="mt-1 text-sm text-muted-foreground">{title}</p>
          </div>
          <SidebarNav items={navItems} />
        </aside>

        <div className="flex min-h-screen flex-1 flex-col">
          <header className="sticky top-0 z-20 flex min-h-16 items-center justify-between border-b border-border bg-background/95 px-4 backdrop-blur">
            <div className="flex items-center gap-3">
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="lg:hidden"
                onClick={() => setOpen((value) => !value)}
              >
                <Menu className="h-4 w-4" />
              </Button>
              <div>
                <p className="text-sm font-semibold">{title}</p>
                <p className="text-xs text-muted-foreground">مرحبًا، {userName}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <OrgSwitcher organizations={organizations} />
              <NotificationBell count={unreadNotifications} />
              <LocaleSwitcher locale={locale} />
              <ThemeSwitcher />
              <Button type="button" variant="outline" onClick={() => signOut()}>
                <UserCircle2 className="h-4 w-4" />
                خروج
              </Button>
            </div>
          </header>

          {open ? (
            <div className="border-b border-border bg-card p-4 lg:hidden">
              <SidebarNav items={navItems} />
            </div>
          ) : null}

          <main className="flex-1 p-4 md:p-6">{children}</main>
        </div>
      </div>
    </div>
  );
}
