# Rules for every task agent (all repos)

- Follow the global CLAUDE.md and the repo's own CLAUDE.md fully.
- Work from the newest `main` and make small tagged commits: `Feat:`, `Bug:`, or `Improvment:`.
- Run tests before each commit and again in the test merge.
- Use `--no-ff` merges and fast-forward `main` to the tested merge commit.
- Remove temporary worktrees after merge.
- Do not rebase, and do not stop or ask the user about routine implementation decisions.
- Leave unrelated uncommitted files alone.
