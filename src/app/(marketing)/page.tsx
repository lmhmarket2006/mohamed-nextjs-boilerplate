import Link from "next/link";
import { siteConfig } from "@/config/site";

export default function HomePage() {
  return (
    <section className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-4 py-20">
      <div className="flex flex-col gap-4">
        <p className="text-sm font-medium text-zinc-500">Boilerplate v0.1</p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          {siteConfig.name}
        </h1>
        <p className="max-w-2xl text-base leading-8 text-zinc-600 dark:text-zinc-400">
          {siteConfig.description}
        </p>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Link
          href="/register"
          className="inline-flex h-11 items-center justify-center rounded-full bg-zinc-950 px-6 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-zinc-200"
        >
          ابدأ الآن
        </Link>
        <Link
          href="/login"
          className="inline-flex h-11 items-center justify-center rounded-full border border-zinc-300 px-6 text-sm font-medium transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-900"
        >
          تسجيل الدخول
        </Link>
      </div>
    </section>
  );
}
