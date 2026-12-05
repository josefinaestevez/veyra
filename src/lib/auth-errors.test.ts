import { describe, expect, it } from "vitest";
import {
  AuthApiError,
  AuthRetryableFetchError,
  AuthSessionMissingError,
  AuthWeakPasswordError,
} from "@supabase/supabase-js";
import { authErrorKey } from "./auth-errors";

describe("authErrorKey", () => {
  it.each([
    ["invalid_credentials", "invalidCredentials"],
    ["email_not_confirmed", "emailNotConfirmed"],
    ["user_already_exists", "userExists"],
    ["email_exists", "userExists"],
    ["weak_password", "weakPassword"],
    ["email_address_invalid", "invalidEmail"],
    ["validation_failed", "invalidEmail"],
    ["over_email_send_rate_limit", "emailRateLimit"],
    ["over_request_rate_limit", "rateLimit"],
    ["signup_disabled", "signupDisabled"],
    ["email_provider_disabled", "signupDisabled"],
    ["same_password", "samePassword"],
    ["session_not_found", "sessionExpired"],
    ["session_expired", "sessionExpired"],
    ["refresh_token_not_found", "sessionExpired"],
    ["refresh_token_already_used", "sessionExpired"],
    ["reauthentication_needed", "sessionExpired"],
    ["reauthentication_not_valid", "sessionExpired"],
    ["reauth_nonce_missing", "sessionExpired"],
  ])("maps the %s code to %s", (code, key) => {
    expect(authErrorKey(new AuthApiError("raw provider text", 400, code))).toBe(key);
  });

  it("maps a weak password error", () => {
    expect(authErrorKey(new AuthWeakPasswordError("Password is too weak", 422, ["length"]))).toBe(
      "weakPassword",
    );
  });

  it("uses the code, not the message text", () => {
    expect(
      authErrorKey(new AuthApiError("Invalid login credentials", 400, "over_request_rate_limit")),
    ).toBe("rateLimit");
    expect(authErrorKey(new AuthApiError("Invalid login credentials", 400, undefined))).toBe(
      "generic",
    );
  });

  it("maps failed requests to the network message", () => {
    expect(authErrorKey(new AuthRetryableFetchError("Failed to fetch", 0))).toBe("network");
  });

  it("maps a missing session to the expired session message", () => {
    expect(authErrorKey(new AuthSessionMissingError())).toBe("sessionExpired");
  });

  it.each([
    ["an unknown code", new AuthApiError("Something new", 400, "some_new_code")],
    ["a code from the object prototype", { code: "toString" }],
    ["a plain Error", new Error("boom")],
    ["a string", "boom"],
    ["null", null],
    ["undefined", undefined],
  ])("falls back to the generic message for %s", (_, error) => {
    expect(authErrorKey(error)).toBe("generic");
  });
});
