"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { LOCALE_COOKIE } from "@/i18n/routing";
import { createClient } from "@/lib/supabase/server";
import { localeSchema, themeSchema } from "@/lib/validations/preferences";

type Result = { ok: true } | { ok: false };

/** Save the language on the account and in the locale cookie. */
export async function saveLocale(input: unknown): Promise<Result> {
  const parsed = localeSchema.safeParse(input);
  if (!parsed.success) return { ok: false };

  (await cookies()).set(LOCALE_COOKIE.name, parsed.data, {
    maxAge: LOCALE_COOKIE.maxAge,
    path: "/",
    sameSite: "lax",
  });

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) return { ok: true }; // Signed out: the cookie alone is the preference.

  const { error } = await supabase
    .from("profiles")
    .update({ locale: parsed.data })
    .eq("id", userId);
  return error ? { ok: false } : { ok: true };
}

export async function saveTheme(input: unknown): Promise<Result> {
  const parsed = themeSchema.safeParse(input);
  if (!parsed.success) return { ok: false };

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) return { ok: false };

  const { error } = await supabase.from("profiles").update({ theme: parsed.data }).eq("id", userId);
  if (error) return { ok: false };
  revalidatePath("/", "layout");
  return { ok: true };
}
