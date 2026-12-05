import { pageLocale } from "@/i18n/params";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/layout/page-header";
import { UnderConstruction } from "@/components/shared/under-construction";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("pages.focus");
  return { title: t("title") };
}

export default async function FocusPage({ params }: { params: Promise<{ locale: string }> }) {
  await pageLocale(params);
  const t = await getTranslations("pages.focus");
  return (
    <>
      <PageHeader title={t("title")} description={t("description")} />
      <UnderConstruction />
    </>
  );
}
