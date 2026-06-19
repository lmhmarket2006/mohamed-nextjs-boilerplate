"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { defaultLocale, isLocale, type Locale } from "@/i18n/config";
import prisma from "@/lib/database/prisma";
import { getCurrentUser } from "@/lib/auth/session";

const LOCALE_COOKIE = "locale";

export async function getUserLocale(): Promise<Locale> {
  const user = await getCurrentUser();
  if (user?.locale && isLocale(user.locale)) {
    return user.locale;
  }

  const cookieStore = await cookies();
  const cookieLocale = cookieStore.get(LOCALE_COOKIE)?.value;
  if (cookieLocale && isLocale(cookieLocale)) {
    return cookieLocale;
  }

  return defaultLocale;
}

export async function setUserLocale(locale: Locale) {
  const cookieStore = await cookies();
  cookieStore.set(LOCALE_COOKIE, locale, { path: "/", sameSite: "lax" });

  try {
    const user = await getCurrentUser();
    if (user) {
      await prisma.user.update({
        where: { id: user.id },
        data: { locale },
      });
    }
  } catch {
    // Guest browsing marketing pages
  }

  revalidatePath("/", "layout");
}
