import { describe, expect, it } from "vitest";
import { AuthApiError, AuthRetryableFetchError, AuthSessionMissingError } from "@supabase/supabase-js";
import { confirmedUser, isConfirmed, sessionState } from "./session-state";

const confirmed = { id: "u", email_confirmed_at: "2026-01-01T00:00:00Z" };
const unconfirmed = { id: "u" };

describe("sessionState", () => {
  it("is signed in with a user", () => {
    expect(sessionState({ user: confirmed, error: null })).toBe("signedIn");
  });

  // Defence in depth for #224, should "Confirm email" ever be off.
  it("is signed out with a user whose email isn't confirmed", () => {
    expect(sessionState({ user: unconfirmed, error: null })).toBe("signedOut");
    expect(sessionState({ user: { ...unconfirmed, email_confirmed_at: null }, error: null })).toBe("signedOut");
  });

  it.each([
    ["no error", null],
    ["no session", new AuthSessionMissingError()],
    ["an invalid token", new AuthApiError("invalid JWT", 401, "bad_jwt")],
    ["a revoked session", new AuthApiError("Session not found", 403, "session_not_found")],
    ["a missing refresh token", new AuthApiError("Refresh token not found", 400, "refresh_token_not_found")],
  ])("is signed out with %s", (_, error) => {
    expect(sessionState({ user: null, error })).toBe("signedOut");
  });

  it.each([
    ["a network failure", new AuthRetryableFetchError("Failed to fetch", 0)],
    ["a server error", new AuthApiError("down", 503, undefined)],
    ["rate limiting", new AuthApiError("slow down", 429, "over_request_rate_limit")],
  ])("is unknown with %s", (_, error) => {
    expect(sessionState({ user: null, error })).toBe("unknown");
  });
});

describe("confirmedUser", () => {
  it("keeps a user whose email is confirmed", () => {
    expect(confirmedUser(confirmed)).toBe(confirmed);
    expect(isConfirmed(confirmed)).toBe(true);
  });

  it.each([
    ["no confirmation", unconfirmed],
    ["a null confirmation", { id: "u", email_confirmed_at: null }],
    ["an empty confirmation", { id: "u", email_confirmed_at: "" }],
    ["no user", null],
    ["undefined", undefined],
  ])("drops %s", (_, user) => {
    expect(confirmedUser(user)).toBeNull();
    expect(isConfirmed(user)).toBe(false);
  });
});
