import { ConstructionIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { EmptyState } from "./empty-state";

export async function UnderConstruction() {
  const t = await getTranslations("pages.underConstruction");
  return <EmptyState icon={ConstructionIcon} title={t("title")} description={t("description")} />;
}
