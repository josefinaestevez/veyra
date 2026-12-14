@AGENTS.md

## Workflow

- When the user reports bugs or change requests, don't start fixing them right away. File each one as a GitHub issue first. Once they're collected, decide together with the user how to tackle them
- `/qa-feature <description>`: run before every deploy
- `/qa-app`: full QA pass before releases or sharing the project
- `/codebase-audit [path]`: periodic review of code quality, security and scalability
- `/readme [focus]`: check the README against the code and rewrite it
- `/seo-audit [pages]`: check crawlability, metadata, canonical URLs and structured data; run it again when pages or routes change
- `/code-review high <PR>`: run after opening a PR, and fix what it finds before calling the PR ready (built into Claude Code; its findings are fixed in the PR, not filed as issues)
- Reports are saved in `docs/codebase-audit.md`, `docs/seo-audit.md` and `docs/qa/`
- Findings we keep from the other commands become GitHub issues labelled `P0` (exploitable now or breaks the app), `P1` or `P2`; fixes close them (`Closes #N`)
- When you start work on an issue, assign it to the person who asked, before the first commit (`gh api -X POST repos/{owner}/{repo}/issues/{n}/assignees -f 'assignees[]=<login>'`), and put `Closes #N` in the PR body. `.github/workflows/project-status.yml` then moves the issue to In progress on the project board, and the board moves it to Done when the PR merges. Don't try to set the board's Status yourself: Claude sessions can't reach GitHub Projects
