#!/usr/bin/env bash
# PostToolUse hook: after an Edit/Write under src/**, run the test suite and
# report failures loudly (stderr + non-zero exit) so the agent sees breakage now.

input=$(cat)

file=$(printf '%s' "$input" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{let fp="";try{const j=JSON.parse(s);fp=(j.tool_input&&j.tool_input.file_path)||"";}catch(e){const m=s.match(/"file_path"\s*:\s*"((?:\\.|[^"\\])*)"/);if(m){try{fp=JSON.parse("\""+m[1]+"\"");}catch(_){fp=m[1];}}}process.stdout.write(String(fp||""));})')

norm=${file//\\//}

# Only react to source edits; skip everything else.
case "$norm" in
  */src/*|src/*) ;;
  *) exit 0 ;;
esac

echo "PostToolUse: source changed ($norm) — running tests…" >&2
npx vitest run tests/ src/ 1>&2
code=$?
if [ "$code" -ne 0 ]; then
  echo "PostToolUse: tests FAILED (exit $code). Fix before continuing." >&2
  exit 2
fi
echo "PostToolUse: tests passed." >&2
exit 0
