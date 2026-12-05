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
  | "samePassword"
  | "sessionExpired"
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
  // Choosing a new password (lib/password-reset): the same one as before, or
  // a session that is gone or too old to change it (the reset link's session
  // ended, or "Secure password change" wants a recent sign-in).
  same_password: "samePassword",
  session_not_found: "sessionExpired",
  session_expired: "sessionExpired",
  refresh_token_not_found: "sessionExpired",
  refresh_token_already_used: "sessionExpired",
  reauthentication_needed: "sessionExpired",
  reauthentication_not_valid: "sessionExpired",
  reauth_nonce_missing: "sessionExpired",
};

export function authErrorKey(error: unknown): AuthErrorKey {
  if (typeof error !== "object" || error === null) return "generic";
  const { code, name } = error as { code?: unknown; name?: unknown };

  if (typeof code === "string" && Object.hasOwn(BY_CODE, code)) return BY_CODE[code];
  // supabase-js wraps failed requests (offline, server unreachable or down) in
  // this error, which has no code.
  if (name === "AuthRetryableFetchError") return "network";
  // Thrown by supabase-js, without a code, when there is no session at all.
  if (name === "AuthSessionMissingError") return "sessionExpired";
  return "generic";
}
