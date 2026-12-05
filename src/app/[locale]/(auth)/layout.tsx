import { getTranslations } from "next-intl/server";
import { BrandMark } from "@/components/shared/brand-mark";
import { LocaleSwitcher } from "@/features/settings/components/locale-switcher";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const t = await getTranslations("brand");
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex h-14 items-center justify-between px-4 sm:px-6">
        <BrandMark label={t("name")} />
        <LocaleSwitcher />
      </header>
      <main className="flex flex-1 items-start justify-center px-4 pb-16 pt-6 sm:items-center sm:pt-0">
        <div className="flex w-full max-w-sm flex-col gap-6">
          <p className="text-center text-sm text-muted-foreground">{t("tagline")}</p>
          {children}
        </div>
      </main>
    </div>
  );
}
