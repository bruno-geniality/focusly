import createIntlMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "@/i18n/routing";
import { refreshSession } from "@/lib/supabase/proxy";
import { HOME_PATH, LOGIN_PATH, isNeutralPath, isPublicAuthPath } from "@/lib/routes";

const intl = createIntlMiddleware(routing);

function splitLocale(pathname: string) {
  const [, first, ...rest] = pathname.split("/");
  const locale = routing.locales.find((l) => l === first);
  return locale
    ? { locale, path: `/${rest.join("/")}`.replace(/\/$/, "") || "/" }
    : { locale: null, path: pathname };
}

function redirectWithCookies(url: URL, from: NextResponse) {
  const response = NextResponse.redirect(url);
  from.cookies.getAll().forEach((cookie) => response.cookies.set(cookie));
  return response;
}

export async function proxy(request: NextRequest) {
  const response = intl(request);

  // The i18n proxy is adding a missing locale prefix; let that happen first.
  if (response.headers.has("location")) return response;

  const { userId } = await refreshSession(request, response);
  const { locale, path } = splitLocale(request.nextUrl.pathname);
  if (!locale || path === "/" || isNeutralPath(path)) return response;

  // Optimistic routing only. Every page and server action re-checks the user.
  if (!userId && !isPublicAuthPath(path)) {
    const url = new URL(`/${locale}${LOGIN_PATH}`, request.url);
    url.searchParams.set("next", `${path}${request.nextUrl.search}`);
    return redirectWithCookies(url, response);
  }

  if (userId && isPublicAuthPath(path)) {
    return redirectWithCookies(new URL(`/${locale}${HOME_PATH}`, request.url), response);
  }

  return response;
}

export const config = {
  // Skip Next internals, the auth callback route handler and static files.
  matcher: ["/((?!_next|_vercel|auth/|api/|.*\\..*).*)"],
};
