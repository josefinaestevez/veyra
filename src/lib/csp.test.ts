import { describe, expect, it } from "vitest";
import { contentSecurityPolicy, createNonce } from "./csp";

const base = { nonce: "abc", dev: false, supabaseUrl: "https://proj.supabase.co/", https: true };
const directives = (policy: string) => Object.fromEntries(policy.split("; ").map((d) => [d.split(" ")[0], d]));

describe("contentSecurityPolicy", () => {
  it("allows only this request's scripts and styles in production", () => {
    const d = directives(contentSecurityPolicy(base));

    expect(d["script-src"]).toBe("script-src 'self' 'nonce-abc' 'strict-dynamic'");
    expect(d["style-src"]).toBe("style-src 'self' 'nonce-abc'");
    expect(d["object-src"]).toBe("object-src 'none'");
    expect(d["frame-ancestors"]).toBe("frame-ancestors 'none'");
    expect(d["upgrade-insecure-requests"]).toBeDefined();
  });

  it("never allows inline scripts or eval in production", () => {
    const policy = contentSecurityPolicy(base);
    expect(policy).not.toContain("'unsafe-eval'");
    expect(directives(policy)["script-src"]).not.toContain("'unsafe-inline'");
  });

  it("lets the browser reach the Supabase origin only", () => {
    expect(directives(contentSecurityPolicy(base))["connect-src"]).toBe("connect-src 'self' https://proj.supabase.co");
    expect(directives(contentSecurityPolicy({ ...base, supabaseUrl: null }))["connect-src"]).toBe("connect-src 'self'");
    expect(directives(contentSecurityPolicy({ ...base, supabaseUrl: "not a url" }))["connect-src"]).toBe(
      "connect-src 'self'"
    );
  });

  it("allows eval and inline styles for next dev", () => {
    const d = directives(contentSecurityPolicy({ ...base, dev: true }));
    expect(d["script-src"]).toContain("'unsafe-eval'");
    expect(d["style-src"]).toBe("style-src 'self' 'unsafe-inline'");
  });

  it("only upgrades requests over https, so http://localhost keeps working", () => {
    expect(directives(contentSecurityPolicy({ ...base, https: false }))["upgrade-insecure-requests"]).toBeUndefined();
  });
});

describe("createNonce", () => {
  it("is fresh each time and safe in a header", () => {
    const a = createNonce();
    expect(a).not.toBe(createNonce());
    expect(a).toMatch(/^[A-Za-z0-9+/]+=*$/);
  });
});
