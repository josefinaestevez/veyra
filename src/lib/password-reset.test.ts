import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { MIN_PASSWORD_LENGTH, newPasswordProblem, newPasswordProblemText } from "./password-reset";
import { translations } from "./translations";

describe("newPasswordProblem", () => {
  it("accepts a long enough password that matches its confirmation", () => {
    expect(newPasswordProblem("a-new-password", "a-new-password")).toBeNull();
    const shortest = "x".repeat(MIN_PASSWORD_LENGTH);
    expect(newPasswordProblem(shortest, shortest)).toBeNull();
  });

  it("rejects a password shorter than Supabase's minimum", () => {
    const short = "x".repeat(MIN_PASSWORD_LENGTH - 1);
    expect(newPasswordProblem(short, short)).toBe("tooShort");
    expect(newPasswordProblem("", "")).toBe("tooShort");
  });

  it("rejects a confirmation that doesn't match", () => {
    expect(newPasswordProblem("a-new-password", "a-new-passwor")).toBe("mismatch");
    expect(newPasswordProblem("a-new-password", "A-new-password")).toBe("mismatch");
    expect(newPasswordProblem("a-new-password", "")).toBe("mismatch");
  });

  it("reports the length before the mismatch", () => {
    expect(newPasswordProblem("abc", "xyz")).toBe("tooShort");
  });

  it("explains each problem in the reader's language", () => {
    expect(newPasswordProblemText(translations.en, "tooShort")).toBe("Your password needs at least 6 characters.");
    expect(newPasswordProblemText(translations.es, "tooShort")).toBe(
      "Tu contraseña debe tener al menos 6 caracteres.",
    );
    expect(newPasswordProblemText(translations.en, "mismatch")).toBe(translations.en.resetPassword.mismatch);
    expect(newPasswordProblemText(translations.es, "mismatch")).toBe(translations.es.resetPassword.mismatch);
  });

  it("matches the minimum password length in supabase/config.toml", () => {
    const config = readFileSync(path.join(process.cwd(), "supabase", "config.toml"), "utf8");
    const match = config.match(/^minimum_password_length\s*=\s*(\d+)/m);
    expect(match, "minimum_password_length in config.toml").not.toBeNull();
    expect(MIN_PASSWORD_LENGTH).toBe(Number(match![1]));
  });
});
