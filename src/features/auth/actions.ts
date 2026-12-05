"use server";

import { getLocale } from "next-intl/server";
import type { z } from "zod";
import { redirect } from "@/i18n/navigation";
import { env } from "@/lib/env";
import { HOME_PATH, LOGIN_PATH, safeNextPath } from "@/lib/routes";
import { createClient } from "@/lib/supabase/server";
import {
  type AuthErrorKey,
  forgotPasswordSchema,
  resetPasswordSchema,
  signInSchema,
  signUpSchema,
} from "@/lib/validations/auth";
import { authErrorKey } from "./errors";
import type { FormState } from "./types";

function fieldErrors(error: z.ZodError): Extract<FormState, { status: "error" }> {
  const out: Partial<Record<string, AuthErrorKey>> = {};
  for (const issue of error.issues) {
    const field = String(issue.path[0] ?? "form");
    out[field] ??= issue.message as AuthErrorKey;
  }
  return { status: "error", fieldErrors: out };
}

function callbackUrl(next: string) {
  const url = new URL("/auth/confirm", env.siteUrl);
  url.searchParams.set("next", next);
  return url.toString();
}

export async function signIn(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = signInSchema.safeParse(Object.fromEntries(formData));
  const email = String(formData.get("email") ?? "");
  if (!parsed.success) return { ...fieldErrors(parsed.error), values: { email } };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { status: "error", error: authErrorKey(error), values: { email } };

  // Honour the language saved on the account rather than the URL's.
  const { data: profile } = await supabase
    .from("profiles")
    .select("locale")
    .eq("id", data.user.id)
    .maybeSingle();
  const locale = profile?.locale === "en" || profile?.locale === "pt-BR"
    ? profile.locale
    : await getLocale();

  const next = safeNextPath(String(formData.get("next") ?? "")) ?? HOME_PATH;
  redirect({ href: next, locale });
  return { status: "idle" }; // unreachable: redirect throws
}

export async function signUp(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = signUpSchema.safeParse(Object.fromEntries(formData));
  const email = String(formData.get("email") ?? "");
  if (!parsed.success) return { ...fieldErrors(parsed.error), values: { email } };

  const locale = await getLocale();
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    ...parsed.data,
    options: {
      emailRedirectTo: callbackUrl(`/${locale}${HOME_PATH}`),
      data: { locale },
    },
  });
  if (error) return { status: "error", error: authErrorKey(error), values: { email } };

  // With email confirmation disabled Supabase returns a session right away.
  if (data.session) redirect({ href: HOME_PATH, locale });

  return { status: "success", email: parsed.data.email };
}

export async function requestPasswordReset(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = forgotPasswordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fieldErrors(parsed.error);

  const locale = await getLocale();
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: callbackUrl(`/${locale}/reset-password`),
  });

  // Rate limits are worth reporting; anything else gets the same neutral
  // message so the form does not reveal which emails have accounts.
  if (error && authErrorKey(error) === "rateLimited") {
    return { status: "error", error: "rateLimited" };
  }
  return { status: "success", email: parsed.data.email };
}

export async function updatePassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = resetPasswordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fieldErrors(parsed.error);

  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims) return { status: "error", error: "linkInvalid" };

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { status: "error", error: authErrorKey(error) };

  const locale = await getLocale();
  redirect({ href: HOME_PATH, locale });
  return { status: "idle" }; // unreachable: redirect throws
}

export async function signOut() {
  const locale = await getLocale();
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect({ href: LOGIN_PATH, locale });
}
