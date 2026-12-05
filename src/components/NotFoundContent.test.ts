import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { NotFoundContent } from "./NotFoundContent";

describe("NotFoundContent", () => {
  const html = renderToStaticMarkup(
    createElement(NotFoundContent, {
      title: "Page not found",
      message: "This page doesn't exist, or it has moved.",
      homeLabel: "Back to home",
      homeHref: "/",
    })
  );

  it("renders one h1 with the title", () => {
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
    expect(html).toMatch(/<h1[^>]*>Page not found<\/h1>/);
  });

  it("renders the message", () => {
    expect(html).toContain("This page doesn&#x27;t exist, or it has moved.");
  });

  it("links to the given href with the given label", () => {
    expect(html).toMatch(/<a [^>]*href="\/"[^>]*>Back to home<\/a>/);
  });

  it("leaves the main landmark to the caller", () => {
    expect(html).not.toContain("<main");
  });

  it("has no secondary link unless both label and href are given", () => {
    expect(html.match(/<a /g)).toHaveLength(1);
  });

  it("renders the optional secondary link", () => {
    const withSecondary = renderToStaticMarkup(
      createElement(NotFoundContent, {
        title: "Page not found",
        message: "Gone.",
        homeLabel: "Back to home",
        homeHref: "/",
        secondaryLabel: "Explore the cards",
        secondaryHref: "/the-tarot",
      })
    );
    expect(withSecondary).toMatch(/<a [^>]*href="\/the-tarot"[^>]*>Explore the cards<\/a>/);
  });
});
