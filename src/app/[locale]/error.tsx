"use client";

import { AlertTriangleIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";

export default function ErrorBoundary({ reset }: { error: Error; reset: () => void }) {
  const t = useTranslations();
  return (
    <main className="mx-auto flex min-h-[60dvh] max-w-lg items-center px-4">
      <div className="w-full">
        <EmptyState
          icon={AlertTriangleIcon}
          title={t("error.title")}
          description={t("error.description")}
          action={<Button onClick={reset}>{t("common.tryAgain")}</Button>}
        />
      </div>
    </main>
  );
}
