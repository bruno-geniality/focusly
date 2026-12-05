import { pageLocale } from "@/i18n/params";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { signOut } from "@/features/auth/actions";
import { getCurrentUser } from "@/features/profile/queries";
import { LocaleSwitcher } from "@/features/settings/components/locale-switcher";
import { ThemeSwitcher } from "@/features/settings/components/theme-switcher";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("pages.settings");
  return { title: t("title") };
}

export default async function SettingsPage({ params }: { params: Promise<{ locale: string }> }) {
  await pageLocale(params);
  const [t, tAll, user] = await Promise.all([
    getTranslations("pages.settings"),
    getTranslations(),
    getCurrentUser(),
  ]);

  return (
    <>
      <PageHeader title={t("title")} description={t("description")} />

      <Card>
        <CardHeader>
          <CardTitle>{t("preferences")}</CardTitle>
          <CardDescription>{t("preferencesDescription")}</CardDescription>
        </CardHeader>
        <div className="flex flex-col divide-y">
          <div className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
            <Label asChild>
              <span>{tAll("locale.label")}</span>
            </Label>
            <LocaleSwitcher variant="full" />
          </div>
          <div className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
            <Label asChild>
              <span>{tAll("theme.label")}</span>
            </Label>
            <ThemeSwitcher variant="full" />
          </div>
        </div>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("account")}</CardTitle>
          <CardDescription>{t("signedInAs", { email: user?.email ?? "" })}</CardDescription>
        </CardHeader>
        <form action={signOut}>
          <Button type="submit" variant="outline">
            {tAll("account.signOut")}
          </Button>
        </form>
      </Card>
    </>
  );
}
