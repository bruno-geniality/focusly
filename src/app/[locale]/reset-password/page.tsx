import { pageLocale } from "@/i18n/params";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { BrandMark } from "@/components/shared/brand-mark";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { AuthCard } from "@/features/auth/components/auth-card";
import { ResetPasswordForm } from "@/features/auth/components/reset-password-form";
import { getCurrentUser } from "@/features/profile/queries";
import { Link } from "@/i18n/navigation";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("auth.reset");
  return { title: t("title") };
}

/** Reached from the recovery email; the confirm route has already signed the user in. */
export default async function ResetPasswordPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  await pageLocale(params);
  const t = await getTranslations("auth.reset");
  const user = await getCurrentUser();

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-6 px-4">
      <BrandMark label="Focusly" />
      <div className="w-full max-w-sm">
        <AuthCard title={t("title")} description={t("description")}>
          {user ? (
            <ResetPasswordForm />
          ) : (
            <div className="flex flex-col gap-4">
              <Alert variant="destructive">{t("expired")}</Alert>
              <Button asChild variant="outline">
                <Link href="/forgot-password">{t("requestNew")}</Link>
              </Button>
            </div>
          )}
        </AuthCard>
      </div>
    </div>
  );
}
