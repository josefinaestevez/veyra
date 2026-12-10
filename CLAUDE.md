@AGENTS.md

## Workflow

- `/qa-feature <description>`: run before every deploy
- `/qa-app`: full QA pass before releases or sharing the project
- `/codebase-audit [path]`: periodic review of code quality, security and scalability
- `/readme [focus]`: check the README against the code and rewrite it
- `/seo-audit [pages]`: check crawlability, metadata, canonical URLs and structured data; run it again when pages or routes change
- `/code-review high <PR>`: run after opening a PR, and fix what it finds before calling the PR ready (built into Claude Code; its findings are fixed in the PR, not filed as issues)
- Reports are saved in `docs/codebase-audit.md`, `docs/seo-audit.md` and `docs/qa/`
- Findings we keep from the other commands become GitHub issues labelled `P0` (exploitable now or breaks the app), `P1` or `P2`; fixes close them (`Closes #N`)
