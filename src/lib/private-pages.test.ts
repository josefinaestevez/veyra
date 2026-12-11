import { describe, expect, it } from "vitest";
import { isPrivatePage, isSignInPath, PRIVATE_PAGES, signInHref, withQuery } from "./private-pages";

describe("private pages", () => {
  // The list itself: adding a private page is one line there, and one here.
  it("lists the journal", () => {
    expect(PRIVATE_PAGES).toEqual(["/journal"]);
  });

  it.each(["/journal", "/journal/", "/journal/00000000-0000-4000-8000-000000000000"])("%s is private", (path) => {
    expect(isPrivatePage(path)).toBe(true);
  });

  it.each(["/", "/journalist", "/reading", "/cards/the-fool", "/sign-in", "/api/readings"])("%s is public", (path) => {
    expect(isPrivatePage(path)).toBe(false);
  });

  // Course lessons: phase 1 is open, the rest is for signed-in readers.
  it.each([
    "/learn/the-major-arcana-journey",
    "/learn/the-suit-of-cups",
    "/learn/the-court-cards/",
    "/learn/the%2Dsuit-of-cups",
  ])("the lesson %s is private", (path) => {
    expect(isPrivatePage(path)).toBe(true);
  });

  it.each([
    "/learn",
    "/learn/",
    "/learn/what-tarot-is",
    "/learn/reading-three-cards",
    "/learn/no-such-lesson",
    "/learn/%E0%A4%A",
    "/learn/the-suit-of-cups/extra",
    "/learn/constructor",
    "/learn/__proto__",
  ])("%s is public", (path) => {
    expect(isPrivatePage(path)).toBe(false);
  });
});

describe("signInHref", () => {
  it("points to the sign-in page in the language asked for, with the return path encoded", () => {
    expect(signInHref("/journal?page=2", "en")).toBe("/sign-in?next=%2Fjournal%3Fpage%3D2");
    expect(signInHref("/es/journal", "es")).toBe("/es/sign-in?next=%2Fes%2Fjournal");
  });

  it("round-trips the return path through the query", () => {
    const href = signInHref("/journal/abc?x=1&y=2", "en");
    expect(new URL(href, "http://localhost").searchParams.get("next")).toBe("/journal/abc?x=1&y=2");
  });
});

describe("isSignInPath", () => {
  it.each(["/sign-in", "/sign-in?next=/journal", "/es/sign-in"])("%s is the sign-in page", (path) => {
    expect(isSignInPath(path)).toBe(true);
  });

  it.each(["/", "/sign-in/x", "/journal"])("%s is not", (path) => {
    expect(isSignInPath(path)).toBe(false);
  });
});

describe("withQuery", () => {
  it("rebuilds the query from a page's search params", () => {
    expect(withQuery("/journal", {})).toBe("/journal");
    expect(withQuery("/journal", { from: "email", tag: ["a", "b"], skip: undefined })).toBe(
      "/journal?from=email&tag=a&tag=b"
    );
  });
});
