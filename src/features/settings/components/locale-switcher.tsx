"use client";

import { LanguagesIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useParams } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { usePathname, useRouter } from "@/i18n/navigation";
import { type Locale, locales } from "@/i18n/routing";
import { saveLocale } from "../actions";

/** Switches language, keeps the current page and saves the choice. */
export function LocaleSwitcher({ variant = "icon" }: { variant?: "icon" | "full" }) {
  const t = useTranslations();
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();
  const [pending, startTransition] = useTransition();

  function change(next: string) {
    if (next === locale) return;
    startTransition(async () => {
      const result = await saveLocale(next);
      if (!result.ok) toast.error(t("common.unexpectedError"));
      const query = typeof window === "undefined" ? "" : window.location.search;
      router.replace(
        // @ts-expect-error -- params always match the current pathname
        { pathname: `${pathname}${query}`, params },
        { locale: next as Locale },
      );
    });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        {variant === "icon" ? (
          <Button variant="ghost" size="icon" disabled={pending} aria-label={t("locale.label")}>
            <LanguagesIcon aria-hidden />
          </Button>
        ) : (
          <Button variant="outline" disabled={pending} className="justify-between sm:w-56">
            {t(`locale.${locale as Locale}`)}
            <LanguagesIcon aria-hidden className="text-muted-foreground" />
          </Button>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>{t("locale.label")}</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={locale} onValueChange={change}>
          {locales.map((l) => (
            <DropdownMenuRadioItem key={l} value={l} lang={l}>
              {t(`locale.${l}`)}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
