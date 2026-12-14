import { describe, expect, it } from "vitest";
import { OAUTH_PROVIDERS, appleSignInEnabled, isAppleRelayEmail, usesSignInWithApple } from "./sign-in-method";

describe("appleSignInEnabled", () => {
  it("is on only for true", () => {
    expect(appleSignInEnabled("true")).toBe(true);
    expect(appleSignInEnabled(" TRUE ")).toBe(true);
  });

  it("is off when unset, blank or anything else", () => {
    expect(appleSignInEnabled(undefined)).toBe(false);
    expect(appleSignInEnabled("")).toBe(false);
    expect(appleSignInEnabled("1")).toBe(false);
    expect(appleSignInEnabled("false")).toBe(false);
  });
});

describe("OAUTH_PROVIDERS", () => {
  it("offers Google and Apple", () => {
    expect(OAUTH_PROVIDERS).toEqual(["google", "apple"]);
  });
});

describe("isAppleRelayEmail", () => {
  it("recognises a Hide My Email address", () => {
    expect(isAppleRelayEmail("x7k2abcd9q@privaterelay.appleid.com")).toBe(true);
  });

  it("ignores case and surrounding spaces", () => {
    expect(isAppleRelayEmail("  X7K2@PrivateRelay.AppleID.com ")).toBe(true);
  });

  it("is false for an ordinary address, a look-alike domain or nothing", () => {
    expect(isAppleRelayEmail("reader@icloud.com")).toBe(false);
    expect(isAppleRelayEmail("reader@example.com")).toBe(false);
    expect(isAppleRelayEmail("reader@notprivaterelay.appleid.com")).toBe(false);
    expect(isAppleRelayEmail("privaterelay.appleid.com")).toBe(false);
    expect(isAppleRelayEmail("")).toBe(false);
    expect(isAppleRelayEmail(null)).toBe(false);
    expect(isAppleRelayEmail(undefined)).toBe(false);
  });
});

describe("usesSignInWithApple", () => {
  it("is true when Apple is one of the account's identities", () => {
    expect(usesSignInWithApple({ app_metadata: { provider: "apple", providers: ["apple"] } })).toBe(true);
    expect(usesSignInWithApple({ app_metadata: { provider: "email", providers: ["email", "apple"] } })).toBe(true);
  });

  it("falls back to the first provider when the list is missing", () => {
    expect(usesSignInWithApple({ app_metadata: { provider: "apple" } })).toBe(true);
    expect(usesSignInWithApple({ app_metadata: { provider: "google" } })).toBe(false);
  });

  it("is false for email and Google accounts and for anything that isn't a user", () => {
    expect(usesSignInWithApple({ app_metadata: { provider: "email", providers: ["email"] } })).toBe(false);
    expect(usesSignInWithApple({ app_metadata: { provider: "google", providers: ["google"] } })).toBe(false);
    expect(usesSignInWithApple({ app_metadata: {} })).toBe(false);
    expect(usesSignInWithApple({})).toBe(false);
    expect(usesSignInWithApple(null)).toBe(false);
    expect(usesSignInWithApple("apple")).toBe(false);
  });
});
