# Security policy

## Reporting a vulnerability

Please report vulnerabilities privately, using GitHub's
[private vulnerability reporting](https://github.com/josefinaestevez/veyra/security/advisories/new)
(the "Report a vulnerability" button on the Security tab). Don't open a public issue for a security problem.

This is a personal portfolio project. I'll acknowledge a report within about a week and tell you what I plan to do.

## Scope

In scope: the code in this repository and the deployed app at https://veyra-one.vercel.app/ (authentication, the
saved-readings journal and its row-level security, the API routes, and handling of user input).

Out of scope: denial-of-service and volume testing (the AI quota is deliberately small, see
[`docs/ai-quota.md`](docs/ai-quota.md)), social engineering, and vulnerabilities in third-party services
(Supabase, Vercel, Google, Apple, Resend), which should be reported to them.

## Secrets

No secrets are committed. `.env.example` lists the variables the app needs, with empty values. If you find a credential
in the repository or its history, please report it the same way.
