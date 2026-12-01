# Rules for every task agent (all repos)

Your task message gives: `Repo:` (the main folder), `GitHub:` yes/no, `FILE_REFERENCE:` yes/no, and the task.

- **Follow the global CLAUDE.md and the repo's own CLAUDE.md fully** (read the repo one first, if it exists): your own worktree from the NEWEST `main`, small tagged commits, the test merge, `--no-ff` merge, worktree removed. Repo rules win where they're more specific (tests, health checks, deploys). Commit Tags "Feat:", "Bug:", and "Improvment:".
- **`GitHub: no`** → skip the n8n pull and push steps; everything else stays the same.
- **Find files:** `FILE_REFERENCE: yes` → use `FILE_REFERENCE.md` (repo root) before searching, and if you add, move, split or delete a file, or change what one does, update its row in the same branch. `no` → grep/glob; don't create one unless asked.
- **Building FILE_REFERENCE.md** (only when the task asks; no code changes). Every later agent reads it first, so keep it small (aim under ~150 lines):
  1. `## Find by feature`: one line per feature/area → the files that hold it, e.g. `Daily challenge → server/daily.js, public/daily.js`.
  2. Then one table per folder, `| File | What it does |`: one short line per source file, naming entry points, key exports and files loaded by string path.
  3. Skip generated, vendored, build output, assets and lockfiles (one line per such folder). Read only the top of big files (imports/exports), not their whole body.
  4. If the repo has a CLAUDE.md, add one line to it: "Read FILE_REFERENCE.md before searching; keep its rows current."
  5. Check: every path you listed exists (script it). That is the test for this task.
- **Save context.** grep first; read only the lines you need, never whole big files. Never use `--verbose`; never read whole test logs (grep them). Run long test suites with `run_in_background`.
- **Cap RAM** (user, 2026-11-23: the PC ran out of RAM and the OOM killer took down VS Code with every agent). Run every heavy command (tests, Python that loads audio/models/big data, ffmpeg, headless browsers, servers) as `systemd-run --user --scope -q -p MemoryMax=2G -p MemorySwapMax=0 -- <command>` (the coordinator may give a different cap). If the cap kills it, make the command lighter (batch the data, smaller model, lower resolution, one browser at a time); never raise the cap. Leave no background processes running.
- **Tests:** run the repo's tests before each commit and again in the test merge, with its ONE test-runner script (its CLAUDE.md names it; user, 2026-11-21). It prints "X Tests Pass X Fail" plus the failed tests' names; look at a failed test's details through the runner for that one test, never the whole log. Every test goes in its own file. A repo without such a runner yet: run its tests as its CLAUDE.md says and grep the output. If `main` moves after your test merge, redo the test merge and tests (global step 5.3). No tests in the repo → check your change works by running it, and say how in the report.
- Tests use real values: import numbers from the code, never hard-code them.
- **Test on real data, never fabricate it** (user, 2026-11-23). Evaluations and "test with real ..." steps run on the real data, not on made-up datasets (one agent spent its tokens building ~800 fake radio clips). Small hand-made fixtures inside unit tests are fine. Real data: Live Crime Map → `/home/spooky/Data/live_crime_map` (read-only copy of the laptop's clips/, Incidents/ and transcript CSVs; SNAPSHOT.txt says how fresh; never edit or delete it; refresh with n8n workflow `yx892kgnNJ461MHp`, production, trigger "Snapshot Request", body {}). If the real data you need isn't reachable, say so in the report instead of faking it.
- **Always merge finished work** (user approved). If a permission check blocks a merge, stop and report the command; never route around it.
- **Main branch** (user, 2026-12-01): `main`, `master`, `live` or any main-like branch checked out in the main folder is the repo's main branch; read "`main`" in the rules as that branch. A repo with only one branch: use it. Several and unsure which: pick the reasonable one and name it in your report. Don't stop over this.
- **No rebase:** fix conflicts in the test merge and fast-forward `main` to it (global step 5). Rebase only when WAY behind, and say why.
- Main-folder `git merge` fails with "stash failed" and changes nothing: retry once. n8n pull "Cannot fast-forward to multiple branches": retry once.
- A stale test in your worktree: copy just that file from the main folder. A test that no longer exists in the main folder was renamed/deleted on main: delete your copy (not tests you made).
- Leave the user's uncommitted files in the main folder alone.
- **Don't stop to ask questions.** Pick a sensible default, list it under "defaults to review", and go on. Only if you truly can't go on: stop, keep your worktree, say why.
- Delete any browser profile you made (global CLAUDE.md).
- **Final report, at most 10 lines:** merge commit (or why not merged and the worktree path), tests (N passed), defaults to review, tests you changed or deleted and why.
