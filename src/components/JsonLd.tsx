/**
 * Structured data for search engines. An `application/ld+json` block is data, not
 * script, so the Content-Security-Policy (nonce + strict-dynamic) doesn't apply to it.
 * `<` is escaped so the content can't close the tag.
 */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

/** A BreadcrumbList from a trail of `[name, absolute url]` pairs. */
export function breadcrumbs(trail: [name: string, url: string][]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map(([name, item], index) => ({
      "@type": "ListItem",
      position: index + 1,
      name,
      item,
    })),
  };
}
