import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto flex w-full max-w-lg flex-col gap-4 px-4 py-20 text-center">
      <h1 className="text-2xl font-semibold">الصفحة غير موجودة</h1>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        الرابط الذي طلبته غير متاح أو تم نقله.
      </p>
      <Link
        href="/"
        className="mx-auto inline-flex h-11 items-center justify-center rounded-full bg-zinc-950 px-6 text-sm font-medium text-white"
      >
        العودة للرئيسية
      </Link>
    </section>
  );
}
