import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { marketingNav } from "@/config/navigation";

export const metadata: Metadata = {
  title: siteConfig.seo.title,
  description: siteConfig.seo.description,
};

export default function MarketingLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-full flex-col">
      <header className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-black">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4">
          <Link href="/" className="text-base font-semibold">
            {siteConfig.name}
          </Link>
          <nav className="flex flex-wrap items-center gap-4 text-sm">
            {marketingNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-zinc-700 transition-colors hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white"
              >
                {item.title}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main className="flex-1">{children}</main>
    </div>
  );
}
