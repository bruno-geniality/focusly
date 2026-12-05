import { redirect } from "@/i18n/navigation";
import { pageLocale } from "@/i18n/params";
import { HOME_PATH } from "@/lib/routes";

export default async function LocaleIndex({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await pageLocale(params);
  // Signed-out visitors are sent on to /login by the proxy.
  redirect({ href: HOME_PATH, locale });
}
