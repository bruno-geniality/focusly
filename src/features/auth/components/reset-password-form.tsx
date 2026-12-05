"use client";

import { useTranslations } from "next-intl";
import { useActionState } from "react";
import { FormField } from "@/components/shared/form-field";
import { SubmitButton } from "@/components/shared/submit-button";
import { Alert } from "@/components/ui/alert";
import { updatePassword } from "../actions";
import { idleState } from "../types";

export function ResetPasswordForm() {
  const t = useTranslations("auth");
  const [state, action] = useActionState(updatePassword, idleState);
  const err = state.status === "error" ? state : null;

  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      {err?.error ? <Alert variant="destructive">{t(`errors.${err.error}`)}</Alert> : null}
      <FormField
        name="password"
        type="password"
        label={t("newPassword")}
        autoComplete="new-password"
        required
        minLength={8}
        hint={t("passwordHint")}
        error={err?.fieldErrors?.password && t(`errors.${err.fieldErrors.password}`)}
      />
      <FormField
        name="confirmPassword"
        type="password"
        label={t("confirmPassword")}
        autoComplete="new-password"
        required
        error={
          err?.fieldErrors?.confirmPassword && t(`errors.${err.fieldErrors.confirmPassword}`)
        }
      />
      <SubmitButton label={t("reset.submit")} pendingLabel={t("reset.pending")} />
    </form>
  );
}
