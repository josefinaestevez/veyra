# Supabase Auth setup

This is step 4 of "Running locally" in the [README](../README.md).

In the dashboard, open **Authentication → URL Configuration**:

- **Site URL:** the production origin, e.g. `https://veyra-one.vercel.app`.
- **Redirect URLs:** one entry per origin that needs sign-in:

  | Entry | For |
  | --- | --- |
  | `https://veyra-one.vercel.app/auth/callback**` | Production |
  | `https://veyra-*-<vercel-scope>.vercel.app/auth/callback**` | Vercel previews (optional) |
  | `http://localhost:3000/auth/callback**` | Local development |

The trailing `**` is required. Sign-in sends readers back to the page they were on with `/auth/callback?next=…` (see `authCallbackUrl()` in `src/lib/safe-redirect.ts`; `next` can be a Spanish `/es/...` page, the callback route itself has no prefix), and Supabase also compares the query string. If a URL is not allowed, Supabase falls back to the Site URL, and readers land on the home page.

Under **Authentication → Emails → Confirm signup**, keep the default `{{ .ConfirmationURL }}` link so the confirmation goes through `/auth/callback`. The reader has to open the link in the browser they signed up in. A reading the reader asked to save before signing up is kept in that browser for an hour (the link's default lifetime) and saved when the link signs them in; Google sign-in keeps it for 10 minutes in the tab (see `src/lib/pending-reading.ts`). For Google sign-in, enable the Google provider and use the Supabase callback URL it shows in Google Cloud.

**Email confirmation (#224).** Under **Authentication → Sign In / Providers → Email**, keep **Confirm email** on. Until the link in the confirmation email is opened, Supabase gives an email and password account no session: sign-up says "Check your email", and signing in says the email isn't confirmed yet. In both cases the window offers "Send the email again" (`auth.resend()`), whose link returns to the same page. Only the newest link works, since each one keeps its own PKCE code verifier in the browser. Google sign-in confirms the address itself. With the setting on, a sign-up for an email that a confirmed account already has gets no error from Supabase, only a stand-in user with no identities; the window shows the same "There's already an account" message as before. As a backstop in case the setting is ever turned off, the server treats a session whose `email_confirmed_at` is empty as signed out: the proxy and the private pages send it to the sign-in page, and the API routes answer 401 (`confirmedUser()` and `sessionState()` in `src/lib/supabase/session-state.ts`); the browser shows it as signed out too. This covers the app's own pages and routes only: the row-level security policies check `auth.uid()`, so such a session could still reach its own rows through the Supabase API directly. Keep the setting on. The local stack has it on as well (`supabase/config.toml`); the signed-in tests create their users already confirmed and read confirmation emails from Mailpit.

The built-in Supabase mailer sends only a few emails an hour and is not meant for production: set up custom SMTP under **Authentication → Emails → SMTP Settings** (for example Resend, which the feedback form already uses), and raise the email limit under **Authentication → Rate Limits**. If the provider changes, update the privacy page.

**Password reset.** On the sign-in tab, "Forgot password?" switches the window to a reset view that sends a link with `resetPasswordForEmail()`. The window always answers with the same message, whether or not the email has an account. The link goes through `/auth/callback?next=/auth/reset-password`, which the Redirect URLs above already allow, so no new entry is needed. The callback signs the reader in with a recovery session, and `/auth/reset-password` asks for a new password (at least 6 characters, Supabase's default minimum; keep `MIN_PASSWORD_LENGTH` in `src/lib/password-reset.ts` in step if you change it) and saves it with `updateUser()`. A link that failed, was already used or has expired lands on the same page with `?auth_error=1`, which explains that and offers a new link; so does the page when nobody is signed in.

Under **Authentication → Emails → Reset Password**, keep the default `{{ .ConfirmationURL }}` link. As with sign-up, the reader has to open it in the browser where they asked for it: the code verifier for PKCE is kept there. The link works once and lasts an hour (**Email OTP Expiration**, 3600 seconds by default); the window's message says "within an hour", so update the copy in `src/lib/translations.ts` if you change it. Supabase also limits how often reset emails go out (once a minute per address by default, plus the project's hourly email limit), and the window shows a friendly message when that limit is hit.

**Session cookies.** The session cookies are `Secure` (see `src/lib/supabase/cookie-options.ts`): always in a production build, and outside it whenever the browser used https (the proxy, the server client and the auth callback read `X-Forwarded-Proto`, the browser client `window.location`). `npm run dev` on `http://localhost` or a LAN address signs in as before. A production build served over plain http (`next start`, as the signed-in end-to-end tests do) keeps its session only on `localhost`, where Chrome and Firefox accept `Secure` cookies over http (Safari may not); in Safari, on a LAN IP or on another host, serve it over https.
