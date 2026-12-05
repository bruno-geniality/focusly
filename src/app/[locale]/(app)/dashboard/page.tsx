import { pageLocale } from "@/i18n/params";
import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/layout/page-header";
import { UnderConstruction } from "@/components/shared/under-construction";
import { getProfile } from "@/features/profile/queries";
import { greetingKey } from "@/lib/date/greeting";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("pages.dashboard");
  return { title: t("title") };
}

export default async function DashboardPage({ params }: { params: Promise<{ locale: string }> }) {
  await pageLocale(params);
  const [t, format, profile] = await Promise.all([
    getTranslations("pages.dashboard"),
    getFormatter(),
    getProfile(),
  ]);

  const now = new Date();
  const timeZone = profile?.timezone ?? "UTC";
  const greeting = t(`greeting.${greetingKey(now, timeZone)}`);
  const name = profile?.display_name;

  return (
    <>
      <PageHeader
        title={name ? `${greeting}, ${name}` : greeting}
        description={format.dateTime(now, { dateStyle: "full", timeZone })}
      />
      <UnderConstruction />
    </>
  );
}
