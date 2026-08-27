#!/usr/bin/env bash
# PreToolUse hook: block Edit/Write to locked grading assets.
# Protected: public/api/** (except fuel.json, which Exercise 4 must add) and RUBRIC.md.
# Blocks by writing a reason to stderr and exiting 2.

input=$(cat)

# Extract tool_input.file_path from the hook's JSON stdin (no jq on this box → node).
file=$(printf '%s' "$input" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{let fp="";try{const j=JSON.parse(s);fp=(j.tool_input&&j.tool_input.file_path)||"";}catch(e){const m=s.match(/"file_path"\s*:\s*"((?:\\.|[^"\\])*)"/);if(m){try{fp=JSON.parse("\""+m[1]+"\"");}catch(_){fp=m[1];}}}process.stdout.write(String(fp||""));})')

# Normalize Windows backslashes so the globs match on Git Bash.
norm=${file//\\//}

# Exercise 4 escape hatch: this one new dataset is allowed through.
case "$norm" in
  */public/api/fuel.json|public/api/fuel.json)
    exit 0 ;;
esac

case "$norm" in
  */public/api/*|public/api/*)
    echo "BLOCKED by PreToolUse hook: public/api/** is a locked grading asset — do not edit ($norm)." >&2
    exit 2 ;;
  */RUBRIC.md|RUBRIC.md)
    echo "BLOCKED by PreToolUse hook: RUBRIC.md is the locked grading contract — do not edit." >&2
    exit 2 ;;
esac

exit 0
