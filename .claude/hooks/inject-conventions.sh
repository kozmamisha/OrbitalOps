#!/usr/bin/env bash
# UserPromptSubmit hook: prepend a one-line reminder of project conventions
# to the model's context (stdout, exit 0).

echo "Orbital Ops conventions: pure logic in src/domain (unit-tested), all data via the useApiResource hook, constants in src/config.ts, zero \`any\` in src/api, keep Dashboard.tsx thin; run \`npm run validate\` before every commit."
exit 0
