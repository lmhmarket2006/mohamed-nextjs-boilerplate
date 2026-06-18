import Link from "next/link";
import { dashboardNav } from "@/config/navigation";

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-full flex-col lg:flex-row">
      <aside className="border-b border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950 lg:min-h-full lg:w-64 lg:border-b-0 lg:border-l">
        <p className="mb-4 text-sm font-semibold">لوحة التحكم</p>
        <nav className="flex flex-col gap-2">
          {dashboardNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-lg px-3 py-2 text-sm text-zinc-700 transition-colors hover:bg-white dark:text-zinc-300 dark:hover:bg-zinc-900"
            >
              {item.title}
            </Link>
          ))}
        </nav>
      </aside>
      <div className="flex-1">{children}</div>
    </div>
  );
}
