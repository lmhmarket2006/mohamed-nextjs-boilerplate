"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import type { Locale } from "@/i18n/config";
import { setUserLocale } from "@/lib/actions/locale.actions";

export function LocaleSwitcher({ locale }: { locale: Locale }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function onChange(next: Locale) {
    startTransition(async () => {
      await setUserLocale(next);
      router.refresh();
    });
  }

  return (
    <select
      className="h-9 rounded-md border border-input bg-background px-2 text-sm"
      value={locale}
      disabled={pending}
      onChange={(event) => onChange(event.target.value as Locale)}
      aria-label="Language"
    >
      <option value="ar">العربية</option>
      <option value="en">English</option>
    </select>
  );
}
