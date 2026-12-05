import { defineRouting } from "next-intl/routing";

export const locales = ["pt-BR", "en"] as const;
export type Locale = (typeof locales)[number];

export const LOCALE_COOKIE = { name: "NEXT_LOCALE", maxAge: 60 * 60 * 24 * 365 } as const;

export const routing = defineRouting({
  locales,
  defaultLocale: "pt-BR",
  localePrefix: "always",
  // The NEXT_LOCALE cookie stores the explicit choice; Accept-Language is only
  // consulted when no cookie exists yet.
  localeCookie: LOCALE_COOKIE,
});
