/**
 * Maps Supabase auth errors to keys of friendly, translated messages, so the
 * sign-in window never shows raw provider text. Kept free of React and
 * Supabase so it can be unit tested.
 *
 * Matching uses the error `code` (supabase-js `AuthError.code`), which is
 * stable, rather than the message text, which Supabase may reword.
 */
export type AuthErrorKey =
  | "invalidCredentials"
  | "emailNotConfirmed"
  | "userExists"
  | "weakPassword"
  | "invalidEmail"
  | "emailRateLimit"
  | "rateLimit"
  | "signupDisabled"
  | "network"
  | "generic";

const BY_CODE: Record<string, AuthErrorKey> = {
  invalid_credentials: "invalidCredentials",
  email_not_confirmed: "emailNotConfirmed",
  user_already_exists: "userExists",
  email_exists: "userExists",
  weak_password: "weakPassword",
  email_address_invalid: "invalidEmail",
  // Supabase uses it for a malformed email address (the password fields are
  // checked by the browser before the form is sent).
  validation_failed: "invalidEmail",
  over_email_send_rate_limit: "emailRateLimit",
  over_request_rate_limit: "rateLimit",
  signup_disabled: "signupDisabled",
  email_provider_disabled: "signupDisabled",
};

export function authErrorKey(error: unknown): AuthErrorKey {
  if (typeof error !== "object" || error === null) return "generic";
  const { code, name } = error as { code?: unknown; name?: unknown };

  if (typeof code === "string" && Object.hasOwn(BY_CODE, code)) return BY_CODE[code];
  // supabase-js wraps failed requests (offline, server unreachable or down) in
  // this error, which has no code.
  if (name === "AuthRetryableFetchError") return "network";
  return "generic";
}
