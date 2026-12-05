import type { AuthErrorKey } from "@/lib/validations/auth";

export type FormState =
  | { status: "idle" }
  | {
      status: "error";
      error?: AuthErrorKey;
      fieldErrors?: Partial<Record<string, AuthErrorKey>>;
      values?: { email?: string };
    }
  | { status: "success"; email?: string };

export const idleState: FormState = { status: "idle" };
