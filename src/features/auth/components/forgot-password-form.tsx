"use client";

import { useTranslations } from "next-intl";
import { useActionState } from "react";
import { FormField } from "@/components/shared/form-field";
import { SubmitButton } from "@/components/shared/submit-button";
import { Alert } from "@/components/ui/alert";
import { requestPasswordReset } from "../actions";
import { idleState } from "../types";

export function ForgotPasswordForm() {
  const t = useTranslations("auth");
  const [state, action] = useActionState(requestPasswordReset, idleState);

  if (state.status === "success") {
    return <Alert variant="success">{t("forgot.sent", { email: state.email ?? "" })}</Alert>;
  }

  const err = state.status === "error" ? state : null;
  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      {err?.error ? <Alert variant="destructive">{t(`errors.${err.error}`)}</Alert> : null}
      <FormField
        name="email"
        type="email"
        label={t("email")}
        autoComplete="email"
        required
        error={err?.fieldErrors?.email && t(`errors.${err.fieldErrors.email}`)}
      />
      <SubmitButton label={t("forgot.submit")} pendingLabel={t("forgot.pending")} />
    </form>
  );
}
