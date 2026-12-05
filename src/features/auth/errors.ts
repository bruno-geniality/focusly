import type { AuthError } from "@supabase/supabase-js";
import type { AuthErrorKey } from "@/lib/validations/auth";

/** Map Supabase auth error codes to user-facing translation keys. */
export function authErrorKey(error: Pick<AuthError, "code" | "status">): AuthErrorKey {
  switch (error.code) {
    case "invalid_credentials":
      return "invalidCredentials";
    case "email_not_confirmed":
      return "emailNotConfirmed";
    case "user_already_exists":
    case "email_exists":
      return "userExists";
    case "weak_password":
      return "weakPassword";
    case "over_request_rate_limit":
    case "over_email_send_rate_limit":
      return "rateLimited";
    case "otp_expired":
    case "bad_code_verifier":
    case "flow_state_expired":
    case "flow_state_not_found":
      return "linkInvalid";
    default:
      return error.status === 429 ? "rateLimited" : "generic";
  }
}
