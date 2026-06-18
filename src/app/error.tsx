"use client";

import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="mx-auto flex w-full max-w-lg flex-col gap-4 px-4 py-20 text-center">
      <h1 className="text-2xl font-semibold">حدث خطأ غير متوقع</h1>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        حاول مرة أخرى. إذا استمرت المشكلة فتواصل مع الدعم.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mx-auto inline-flex h-11 items-center justify-center rounded-full bg-zinc-950 px-6 text-sm font-medium text-white"
      >
        إعادة المحاولة
      </button>
    </section>
  );
}
