/**
 * Sign-in providers that leave the page (OAuth, #246) and what an account's
 * sign-in says about the reader. Kept free of React and Supabase so it can be
 * unit tested.
 */

/** The OAuth providers the sign-in form offers, in the order it shows them. */
export const OAUTH_PROVIDERS = ["google", "apple"] as const;
export type OAuthProvider = (typeof OAUTH_PROVIDERS)[number];

/**
 * Whether "Continue with Apple" is shown: only once the Apple provider is set
 * up in Supabase (docs/supabase-auth.md), since until then the button would
 * lead to Supabase's "provider is not enabled" error. Read from
 * NEXT_PUBLIC_APPLE_SIGN_IN at build time; "true" turns it on.
 */
export function appleSignInEnabled(value: string | undefined): boolean {
  return value?.trim().toLowerCase() === "true";
}

/** Whether Sign in with Apple is offered in this build (#246). */
export const APPLE_SIGN_IN = appleSignInEnabled(process.env.NEXT_PUBLIC_APPLE_SIGN_IN);

/**
 * The domain of the addresses Apple makes with "Hide My Email". Mail sent to
 * one reaches the reader's own inbox only if it comes from a domain or address
 * registered with Apple (see docs/supabase-auth.md).
 */
export const APPLE_RELAY_DOMAIN = "privaterelay.appleid.com";

/** Whether an address is a "Hide My Email" relay address made by Sign in with Apple. */
export function isAppleRelayEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return email.trim().toLowerCase().endsWith(`@${APPLE_RELAY_DOMAIN}`);
}

/**
 * Whether the account can sign in with Apple. Supabase lists every linked
 * identity in `app_metadata.providers` (an account that first signed up with
 * a password and later used Apple with the same, shared email has both), and
 * the first one in `app_metadata.provider`.
 */
export function usesSignInWithApple(user: unknown): boolean {
  if (typeof user !== "object" || user === null) return false;
  const meta = (user as { app_metadata?: { provider?: unknown; providers?: unknown } }).app_metadata;
  if (!meta) return false;
  if (Array.isArray(meta.providers)) return meta.providers.includes("apple");
  return meta.provider === "apple";
}
