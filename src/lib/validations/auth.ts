import { z } from "zod";

// Messages are translation keys under `auth.errors`.
const email = z.string().trim().toLowerCase().email("invalidEmail").max(254, "invalidEmail");
const password = z.string().min(8, "passwordTooShort").max(72, "passwordTooLong");

export const signInSchema = z.object({
  email,
  password: z.string().min(1, "invalidCredentials").max(72, "invalidCredentials"),
});

export const signUpSchema = z.object({ email, password });

export const forgotPasswordSchema = z.object({ email });

export const resetPasswordSchema = z
  .object({ password, confirmPassword: z.string() })
  .refine((v) => v.password === v.confirmPassword, {
    message: "passwordsDontMatch",
    path: ["confirmPassword"],
  });

export type AuthErrorKey =
  | "invalidEmail"
  | "passwordTooShort"
  | "passwordTooLong"
  | "passwordsDontMatch"
  | "invalidCredentials"
  | "emailNotConfirmed"
  | "userExists"
  | "weakPassword"
  | "rateLimited"
  | "linkInvalid"
  | "generic";
