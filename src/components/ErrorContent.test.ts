import { createElement, isValidElement, type ReactElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ErrorContent, type ErrorContentProps } from "./ErrorContent";

function props(overrides: Partial<ErrorContentProps> = {}): ErrorContentProps {
  return {
    title: "Something went wrong",
    message: "This page couldn't load right now.",
    retryLabel: "Try again",
    onRetry: () => {},
    homeLabel: "Back to home",
    homeHref: "/",
    ...overrides,
  };
}

/** Finds the first element in a rendered tree whose props match. */
function findElement(
  node: ReactNode,
  match: (el: ReactElement<Record<string, unknown>>) => boolean,
): ReactElement<Record<string, unknown>> | null {
  if (Array.isArray(node)) {
    for (const child of node) {
      const found = findElement(child, match);
      if (found) return found;
    }
    return null;
  }
  if (!isValidElement<Record<string, unknown>>(node)) return null;
  if (match(node)) return node;
  return findElement(node.props.children as ReactNode, match);
}

describe("ErrorContent", () => {
  const html = renderToStaticMarkup(createElement(ErrorContent, props()));

  it("renders one h1 with the title and the message as an alert", () => {
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
    expect(html).toMatch(/<h1[^>]*>Something went wrong<\/h1>/);
    expect(html).toMatch(/role="alert"[^>]*>This page couldn&#x27;t load right now.</);
  });

  it("renders a retry button and a home link", () => {
    expect(html).toMatch(/<button[^>]*>[\s\S]*Try again[\s\S]*<\/button>/);
    expect(html).toMatch(/<a [^>]*href="\/"[^>]*>Back to home<\/a>/);
  });

  it("wires the retry button to onRetry", () => {
    const onRetry = vi.fn();
    const tree = ErrorContent(props({ onRetry }));
    const button = findElement(tree, (el) => el.props.children === "Try again");
    expect(button).not.toBeNull();
    (button!.props.onClick as () => void)();
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("leaves the main landmark to the caller", () => {
    expect(html).not.toContain("<main");
  });
});
