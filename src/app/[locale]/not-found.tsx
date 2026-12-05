import { CompassIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

export default function NotFound() {
  const t = useTranslations("notFound");
  return (
    <main className="mx-auto flex min-h-dvh max-w-lg items-center px-4">
      <div className="w-full">
        <EmptyState
          icon={CompassIcon}
          title={t("title")}
          description={t("description")}
          action={
            <Button asChild>
              <Link href="/dashboard">{t("home")}</Link>
            </Button>
          }
        />
      </div>
    </main>
  );
}
