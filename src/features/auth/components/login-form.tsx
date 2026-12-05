"use client";

import { useTranslations } from "next-intl";
import { useActionState } from "react";
import { FormField } from "@/components/shared/form-field";
import { SubmitButton } from "@/components/shared/submit-button";
import { Alert } from "@/components/ui/alert";
import { Link } from "@/i18n/navigation";
import { signIn } from "../actions";
import { idleState } from "../types";

export function LoginForm({ next, linkError }: { next?: string; linkError?: boolean }) {
  const t = useTranslations("auth");
  const [state, action] = useActionState(signIn, idleState);
  const err = state.status === "error" ? state : null;

  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      {linkError && !err ? <Alert variant="destructive">{t("errors.linkInvalid")}</Alert> : null}
      {err?.error ? <Alert variant="destructive">{t(`errors.${err.error}`)}</Alert> : null}
      <input type="hidden" name="next" value={next ?? ""} />
      <FormField
        name="email"
        type="email"
        label={t("email")}
        autoComplete="email"
        required
        defaultValue={err?.values?.email}
        error={err?.fieldErrors?.email && t(`errors.${err.fieldErrors.email}`)}
      />
      <div className="flex flex-col gap-1.5">
        <FormField
          name="password"
          type="password"
          label={t("password")}
          autoComplete="current-password"
          required
          error={err?.fieldErrors?.password && t(`errors.${err.fieldErrors.password}`)}
        />
        <Link
          href="/forgot-password"
          className="self-end text-xs font-medium text-primary hover:underline"
        >
          {t("login.forgot")}
        </Link>
      </div>
      <SubmitButton label={t("login.submit")} pendingLabel={t("login.pending")} />
    </form>
  );
}
