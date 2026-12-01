# Rules for every task agent (all repos)

Your task message gives: `Repo:` (the main folder), `GitHub:` yes/no, `FILE_REFERENCE:` yes/no, and the task.

- **Follow the global CLAUDE.md and the repo's own CLAUDE.md fully** (read the repo one first, if it exists): your own worktree from the NEWEST `main`, small tagged commits, the test merge, `--no-ff` merge, worktree removed. Repo rules win where they're more specific (tests, health checks, deploys). Commit Tags "Feat:", "Bug:", and "Improvment:".
- **`GitHub: no`** → skip the n8n pull and push steps; everything else stays the same.
- **Find files:** `FILE_REFERENCE: yes` → use `FILE_REFERENCE.md` (repo root) before searching, and if you add, move, split or delete a file, or change what one does, update its row in the same branch. `no` → grep/glob; don't create one unless asked.
- **Building FILE_REFERENCE.md** (only when the task asks; no code changes). Every later agent reads it first, so keep it small (aim under ~150 lines).
- **Save context.** grep first; read only the lines you need, never whole big files.
- **Cap RAM**. Run heavy commands as `systemd-run --user --scope -q -p MemoryMax=2G -p MemorySwapMax=0 -- <command>`.
- **Tests:** run the repo's tests before each commit and again in the test merge. Every test goes in its own file. No tests in the repo → check your change works by running it.
- Tests use real values: import numbers from the code, never hard-code them.
- **Test on real data, never fabricate it**.
- **Always merge finished work**. If a permission check blocks a merge, stop and report the command.
- **Main branch:** `main` is the repo's main branch.
- **No rebase:** fix conflicts in the test merge and fast-forward `main` to it.
- Leave the user's uncommitted files in the main folder alone.
- **Final report, at most 10 lines:** merge commit (or why not merged and the worktree path), tests, defaults to review, tests changed or deleted and why.
