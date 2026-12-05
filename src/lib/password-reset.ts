/**
 * Checks for the "Choose a new password" form on /auth/reset-password, kept
 * free of React and Supabase so they can be unit tested. Supabase checks the
 * password again (length, strength, not the same as before); these only save
 * a round trip and explain the problem in the reader's language.
 */
import { withCount, type Translations } from "./translations";

/**
 * Supabase's minimum password length (`minimum_password_length` in
 * supabase/config.toml; 6 is also the hosted default). Keep the two in step.
 */
export const MIN_PASSWORD_LENGTH = 6;

export type NewPasswordProblem = "tooShort" | "mismatch";

/** What's wrong with the new password and its confirmation, or null if they can be sent. */
export function newPasswordProblem(password: string, confirmation: string): NewPasswordProblem | null {
  // Counted like the input's minLength (UTF-16 units). Supabase counts bytes,
  // never fewer, so it accepts any length that passes here.
  if (password.length < MIN_PASSWORD_LENGTH) return "tooShort";
  if (password !== confirmation) return "mismatch";
  return null;
}

/** The message for a problem found by newPasswordProblem, in the reader's language. */
export function newPasswordProblemText(t: Translations, problem: NewPasswordProblem): string {
  return problem === "tooShort"
    ? withCount(t.resetPassword.tooShort, MIN_PASSWORD_LENGTH)
    : t.resetPassword.mismatch;
}
