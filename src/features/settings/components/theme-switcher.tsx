"use client";

import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { useSyncExternalStore, useTransition } from "react";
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
import { type Theme, themes } from "@/lib/validations/preferences";
import { saveTheme } from "../actions";

const noop = () => () => {};
const icons = { light: SunIcon, dark: MoonIcon, system: MonitorIcon } as const;

export function ThemeSwitcher({ variant = "icon" }: { variant?: "icon" | "full" }) {
  const t = useTranslations("theme");
  const tc = useTranslations("common");
  const { theme, setTheme } = useTheme();
  // true only on the client, where next-themes knows the real theme
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const [pending, startTransition] = useTransition();

  const current = (mounted && themes.includes(theme as Theme) ? theme : "light") as Theme;
  const Icon = icons[current];

  function change(next: string) {
    const previous = current;
    setTheme(next);
    startTransition(async () => {
      const result = await saveTheme(next);
      if (!result.ok) {
        setTheme(previous);
        toast.error(tc("unexpectedError"));
      }
    });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        {variant === "icon" ? (
          <Button variant="ghost" size="icon" disabled={pending} aria-label={t("label")}>
            <Icon aria-hidden />
          </Button>
        ) : (
          <Button variant="outline" disabled={pending} className="justify-between sm:w-56">
            {t(current)}
            <Icon aria-hidden className="text-muted-foreground" />
          </Button>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>{t("label")}</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={current} onValueChange={change}>
          {themes.map((value) => {
            const ItemIcon = icons[value];
            return (
              <DropdownMenuRadioItem key={value} value={value}>
                <ItemIcon aria-hidden />
                {t(value)}
              </DropdownMenuRadioItem>
            );
          })}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
