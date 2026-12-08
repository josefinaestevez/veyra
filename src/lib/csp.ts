/**
 * The Content-Security-Policy for pages (#135). Session cookies from
 * `@supabase/ssr` are readable by JavaScript (the browser client needs them),
 * so blocking injected scripts is the main defence against a stolen session.
 *
 * Scripts need this request's nonce, which Next.js adds to its own scripts
 * (it reads it from the request's CSP header); `'strict-dynamic'` lets those
 * load the rest, such as Vercel Analytics. Inline `<style>` needs the nonce
 * too; `style` attributes are allowed, since React renders some and styles
 * can't run code.
 */
export function contentSecurityPolicy({
  nonce,
  dev,
  supabaseUrl,
  https,
}: {
  nonce: string;
  /** `next dev`: React needs eval for its error overlays, and the dev server injects styles. */
  dev: boolean;
  /** The browser client talks to Supabase (auth, the journal). */
  supabaseUrl: string | null;
  /** Served over https: upgrade any stray http subresource. */
  https: boolean;
}): string {
  const supabaseOrigin = supabaseOrigins(supabaseUrl);
  const directives = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ""}`,
    dev ? "style-src 'self' 'unsafe-inline'" : `style-src 'self' 'nonce-${nonce}'`,
    "style-src-attr 'unsafe-inline'",
    "img-src 'self' blob: data:",
    "font-src 'self'",
    `connect-src 'self'${supabaseOrigin ? ` ${supabaseOrigin}` : ""}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(https ? ["upgrade-insecure-requests"] : []),
  ];
  return directives.join("; ");
}

function supabaseOrigins(url: string | null): string | null {
  if (!url) return null;
  try {
    return new URL(url).origin;
  } catch {
    return null;
  }
}

/** A fresh, unguessable nonce for one request. */
export function createNonce(): string {
  return btoa(crypto.randomUUID());
}
