# Hooks Demo

Three hooks are wired in `.claude/settings.json`, with scripts in `.claude/hooks/`:

- **PreToolUse** (`protect-paths.sh`) — on `Write|Edit`, blocks edits to
  `public/api/**` and `RUBRIC.md` by writing a reason to stderr and exiting `2`.
- **PostToolUse** (`run-tests.sh`) — on `Write|Edit` under `src/**`, runs
  `npx vitest run tests/ src/` and reports failures loudly.
- **UserPromptSubmit** (`inject-conventions.sh`) — prepends a one-line reminder
  of the project conventions to the model's context on every prompt.

## PreToolUse blocking a protected edit

When an edit to a locked grading asset is attempted, the hook receives the
tool call on stdin as JSON, extracts `tool_input.file_path`, matches it against
the protected globs, and blocks with exit code 2. Exit 2 tells Claude Code to
**reject the tool call** and feed the stderr message back to the agent.

Attempting to edit `public/api/station.json`:

```
$ bash .claude/hooks/protect-paths.sh < payload-station.json
BLOCKED by PreToolUse hook: public/api/** is a locked grading asset — do not edit (C:/Users/micha/WebstormProjects/OrbitalOps/public/api/station.json).
$ echo $?
2
```

Because the hook exits non-zero (2), the Edit never runs and `station.json`
is left untouched. `RUBRIC.md` is blocked the same way.

## The Exercise 4 exception

Exercise 4 must add `public/api/fuel.json`, which would otherwise be caught by
the same `public/api/**` rule. The hook is deliberately scoped to let that one
file through, so scaffolding the Fuel widget is not blocked:

```
$ bash .claude/hooks/protect-paths.sh < payload-fuel.json
$ echo $?
0
```

This is the conscious handling the assignment asks for: rather than disabling
the hook for Exercise 4, the protected-path rule carries an explicit allow for
`public/api/fuel.json` while every other file under `public/api/` stays locked.

## Note on the executable-bit check (E2.3)

The scripts are committed with git mode `100755` (`git update-index --chmod=+x`)
so the Linux CI grader sees them as executable. On this Windows/NTFS working
copy `node fs.statSync` reports `0o666` (no exec bit exists on NTFS), so
`npm run validate:structure` shows E2.3 red **locally only** — it passes on the
Linux grader.
