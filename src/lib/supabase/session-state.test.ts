import { describe, expect, it } from "vitest";
import { AuthApiError, AuthRetryableFetchError, AuthSessionMissingError } from "@supabase/supabase-js";
import { sessionState } from "./session-state";

describe("sessionState", () => {
  it("is signed in with a user", () => {
    expect(sessionState({ user: { id: "u" }, error: null })).toBe("signedIn");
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
