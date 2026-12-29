# Supabase Auth setup

This is step 4 of "Running locally" in the [README](../README.md).

The Supabase clients, the session refresh in `src/proxy.ts`, the callback route and the redirect check come from [`@josefinaestevez/auth`](https://github.com/josefinaestevez/auth). This app keeps its own settings reader (`src/lib/supabase/config.ts`), failure pages (`authFailurePath()`) and sign-in provider (`src/contexts/AuthContext.tsx`). The proxy waits at most 2.5 seconds for Supabase; after that the page decides what to show. When a code exchange fails, the server log only says so: the reason is in the Auth logs in Supabase.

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

**Email confirmation (#224).** Under **Authentication → Sign In / Providers → Email**, keep **Confirm email** on. Until the link in the confirmation email is opened, Supabase gives an email and password account no session: sign-up says "Check your email", and signing in says the email isn't confirmed yet. In both cases the window offers "Send the email again" (`auth.resend()`), whose link returns to the same page. Only the newest link works, since each one keeps its own PKCE code verifier in the browser. Google sign-in confirms the address itself. With the setting on, a sign-up for an email that a confirmed account already has gets no error from Supabase, only a stand-in user with no identities; the window shows the same "There's already an account" message as before. As a backstop in case the setting is ever turned off, the server treats a session whose `email_confirmed_at` is empty as signed out: the proxy and the private pages send it to the sign-in page, and the API routes answer 401 (`sessionState()` in `@josefinaestevez/auth`, through `requireUser()` in `src/lib/supabase/require-user.ts`); the browser shows it as signed out too. When Supabase Auth can't answer at all (offline, 5xx, rate limited), the API routes answer 503 instead (#255), since the browser signs the reader out on a 401. This covers the app's own pages and routes only: the row-level security policies check `auth.uid()`, so such a session could still reach its own rows through the Supabase API directly. Keep the setting on. The local stack has it on as well (`supabase/config.toml`); the signed-in tests create their users already confirmed and read confirmation emails from Mailpit.

The built-in Supabase mailer sends only a few emails an hour and is not meant for production: set up custom SMTP under **Authentication → Emails → SMTP Settings** (for example Resend, which the feedback form already uses), and raise the email limit under **Authentication → Rate Limits**. If the provider changes, update the privacy page.

**Password reset.** On the sign-in tab, "Forgot password?" switches the window to a reset view that sends a link with `resetPasswordForEmail()`. The window always answers with the same message, whether or not the email has an account. The link goes through `/auth/callback?next=/auth/reset-password`, which the Redirect URLs above already allow, so no new entry is needed. The callback signs the reader in with a recovery session, and `/auth/reset-password` asks for a new password (at least 6 characters, Supabase's default minimum; keep `MIN_PASSWORD_LENGTH` in `src/lib/password-reset.ts` in step if you change it) and saves it with `updateUser()`. A link that failed, was already used or has expired lands on the same page with `?auth_error=1`, which explains that and offers a new link; so does the page when nobody is signed in.

Under **Authentication → Emails → Reset Password**, keep the default `{{ .ConfirmationURL }}` link. As with sign-up, the reader has to open it in the browser where they asked for it: the code verifier for PKCE is kept there. The link works once and lasts an hour (**Email OTP Expiration**, 3600 seconds by default); the window's message says "within an hour", so update the copy in `src/lib/translations.ts` if you change it. Supabase also limits how often reset emails go out (once a minute per address by default, plus the project's hourly email limit), and the window shows a friendly message when that limit is hit.

**Session cookies.** The session cookies are `Secure` (see `authCookieOptions()` in `@josefinaestevez/auth`): always in a production build, and outside it whenever the browser used https (the proxy, the server client and the auth callback read `X-Forwarded-Proto`, the browser client `window.location`). `npm run dev` on `http://localhost` or a LAN address signs in as before. A production build served over plain http (`next start`, as the signed-in end-to-end tests do) keeps its session only on `localhost`, where Chrome and Firefox accept `Secure` cookies over http (Safari may not); in Safari, on a LAN IP or on another host, serve it over https.

## Sign in with Apple (#246)

The sign-in window and page offer "Continue with Apple" next to Google. It runs the same way: `signInWithOAuth({ provider: "apple" })`, through Apple, then Supabase (Apple answers it with a form post), then `/auth/callback`, which exchanges the code. A reading kept for the round trip uses the same 10 minutes in the tab as Google (`src/lib/pending-reading.ts`), and the Redirect URLs above already cover it. The App Store asks for it (guideline 4.8) once Lucero Tarot ships as an Apple app, because the app offers Google sign-in. The button only shows when `NEXT_PUBLIC_APPLE_SIGN_IN` is `true` at build time, because until the provider is enabled it would lead to Supabase's "provider is not enabled" error.

### Setting it up

You need a paid Apple Developer Program membership. In the [Apple Developer account](https://developer.apple.com/account):

1. **Team ID.** Note the 10-character Team ID under **Membership details**.
2. **App ID.** Under **Certificates, Identifiers & Profiles → Identifiers**, add an **App ID** (type App), e.g. `com.lucerotarot.app` (Apple doesn't let you rename an identifier, so use the new name), and tick **Sign in with Apple** in its capabilities. The native app will use the same one later. Leave the server-to-server notification endpoint empty: Supabase doesn't support it.
3. **Services ID.** Add another identifier of type **Services IDs**, e.g. `com.lucerotarot.web` (this is the web sign-in's client ID). Open it, tick **Sign in with Apple**, press **Configure**, choose the App ID from step 2 as the primary App ID, and enter:
   - **Domains and Subdomains:** `<project-ref>.supabase.co` (no `https://`)
   - **Return URLs:** `https://<project-ref>.supabase.co/auth/v1/callback`

   The project ref is in the Supabase dashboard under **Project Settings → General**. If the project ever gets a custom auth domain, use that domain instead.
4. **Key.** Under **Keys**, add a key with **Sign in with Apple** enabled, configured for the App ID from step 2. Download the `AuthKey_<KEY_ID>.p8` file (Apple only lets you download it once) and note its Key ID. Keep the file somewhere safe and private, such as a password manager, never in the repository: every renewal needs it.
5. **Client secret.** Supabase needs a client secret: a JWT signed with the key, which Apple accepts for at most 6 months. Make it with the generator at the end of the web section of [Supabase's Sign in with Apple guide](https://supabase.com/docs/guides/auth/social-sign-in/auth-apple) (it runs in the browser; it doesn't work in Safari, so use Chrome or Firefox): give it the Team ID, the Services ID, the Key ID and the `.p8` file.
6. **Supabase.** In the dashboard, **Authentication → Sign In / Providers → Apple**: turn it on, put the Services ID in **Client IDs** (first in the list; the native app's App ID can follow it later), paste the secret into **Secret Key (for OAuth)**, and save.
7. **Email relay.** People can choose **Hide My Email**, and then the account's email is an `@privaterelay.appleid.com` address. Apple forwards mail to it only from senders you register: under **Certificates, Identifiers & Profiles → Services → Sign in with Apple for Email Communication**, add the domain or address that Supabase's auth emails come from (the custom SMTP sender above; for a domain, Apple asks for SPF, and DKIM is recommended). Without this, a password reset asked for a relay address never arrives.

8. **Vercel.** Add `NEXT_PUBLIC_APPLE_SIGN_IN` = `true` to the project's environment variables (Production, and Preview if previews should show it) and redeploy, since it is read at build time. The same flag shows the privacy page's paragraph on what Apple shares.

Then sign in with Apple on the production site and check that it comes back signed in, and that the user shows Apple under **Authentication → Users**.

### Renewing the secret every 6 months

Apple rejects the client secret 6 months after it was made, and Apple sign-in then fails with an `invalid_client` error (other sign-in methods keep working). Before that date, repeat step 5 with the same `.p8` file and paste the new secret into the Apple provider in Supabase (step 6). Set a calendar reminder for 5 months after each renewal. If the `.p8` file is lost or leaks, revoke the key under **Keys**, make a new one (step 4) and a new secret.

### What the app does with an Apple account

- **Name.** Apple sends the name only on the first sign-in, and only if the reader shares it; Supabase may keep it in the user's metadata. Lucero doesn't use or show names, so nothing depends on it.
- **Email and relay addresses.** Apple confirms the email, so the account counts as confirmed (`isConfirmed()`). A reader whose shared email matches an existing account's confirmed email gets that account (Supabase links identities by email); with Hide My Email they get a new, separate account. The journal's account section says which email the reader is signed in as, that they use Sign in with Apple, and, for a relay address, what it is (`src/lib/sign-in-method.ts`), as Apple's guidelines ask.
- **Password reset.** An account made with Apple has no password, but "Forgot password?" works for its email like any other and sets one. For a relay address it needs step 7.
- **Deleting an account.** Deleting the account removes the user in Supabase, Apple identity included. Apple also asks apps that offer Sign in with Apple to revoke the reader's Apple tokens when they delete their account (App Store guideline 5.1.1(v)); that is for the native app, which gets the tokens, and is tracked in #248.
- **The button.** Apple reviews custom Sign in with Apple buttons. Lucero's follows Apple's guidelines for a custom button: white on the dark background with a black logo and title, one of Apple's titles ("Continue with Apple", and Apple's own Spanish "Continuar con Apple"), and the same size and corners as the Google button (`src/components/auth/AuthForm.tsx`).
