import { cookies } from "next/headers";
import { getLocale, getTranslations } from "next-intl/server";
import { AppHeader } from "@/components/layout/app-header";
import { SIDEBAR_COOKIE, Sidebar } from "@/components/layout/sidebar";
import { ThemeSync } from "@/components/shared/theme-sync";
import { getCurrentUser, getProfile } from "@/features/profile/queries";
import { redirect } from "@/i18n/navigation";
import { LOGIN_PATH } from "@/lib/routes";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  // Authoritative check; the proxy redirect is only an optimisation.
  const user = await getCurrentUser();
  if (!user) {
    redirect({ href: LOGIN_PATH, locale: await getLocale() });
    return null;
  }
  const profile = await getProfile();
  const collapsed = (await cookies()).get(SIDEBAR_COOKIE)?.value === "1";
  const t = await getTranslations("common");

  return (
    <div className="flex min-h-dvh">
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-primary px-3 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
      >
        {t("skipToContent")}
      </a>
      <ThemeSync theme={profile?.theme ?? "light"} />
      <Sidebar defaultCollapsed={collapsed} />
      <div className="flex min-w-0 flex-1 flex-col">
        <AppHeader name={profile?.display_name ?? null} email={user.email} />
        <main id="main" tabIndex={-1} className="flex-1 px-4 py-6 outline-none sm:px-6 lg:px-8">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
