"use client";

import { MailCheckIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useActionState } from "react";
import { FormField } from "@/components/shared/form-field";
import { SubmitButton } from "@/components/shared/submit-button";
import { Alert } from "@/components/ui/alert";
import { signUp } from "../actions";
import { idleState } from "../types";

export function SignupForm() {
  const t = useTranslations("auth");
  const [state, action] = useActionState(signUp, idleState);

  if (state.status === "success") {
    return (
      <Alert variant="success">
        <MailCheckIcon aria-hidden />
        <div className="flex flex-col gap-1">
          <p className="font-medium">{t("signup.checkEmailTitle")}</p>
          <p>{t("signup.checkEmail", { email: state.email ?? "" })}</p>
        </div>
      </Alert>
    );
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
        defaultValue={err?.values?.email}
        error={err?.fieldErrors?.email && t(`errors.${err.fieldErrors.email}`)}
      />
      <FormField
        name="password"
        type="password"
        label={t("password")}
        autoComplete="new-password"
        required
        minLength={8}
        hint={t("passwordHint")}
        error={err?.fieldErrors?.password && t(`errors.${err.fieldErrors.password}`)}
      />
      <SubmitButton label={t("signup.submit")} pendingLabel={t("signup.pending")} />
    </form>
  );
}
