---
name: pr-tour-evidence-review
description: Review a PR Tour manifest's explanations against pinned base/head source, distinguishing verified locations from semantic claims. Use when authoring or reviewing a walkthrough in this project.
---

# PR Tour evidence review

This is a project-specific proposal, not a community skill or an automatic correctness certification. Use alongside `skills/pr-tour/SKILL.md`; the builder verifies source locations, not the meaning of explanations.

1. Record the manifest, repository URL, pinned base/head and computed merge base. Read Git objects at those commits, never infer snapshot behavior from working files or current upstream docs. Do not change pins just to make a claim fit.
2. Build a small claim ledger: step/note, before behavior, after behavior, exact source side/path/range, classification (direct source fact, inference with its missing link, or reading order), and verdict. Trace calls through imports, receiver types, queues and callbacks; naming similarity does not establish a runtime edge.
3. Compare every important behavioral diff with the ledger, including failure paths, deletion-only files and tests. File coverage is insufficient: call out uncovered behavior. Describe what tests assert and mock separately from observed test results.
4. Verify symbol links against the actual receiver/import at each occurrence. The right line containing a same-named symbol is insufficient. Leave ambiguous occurrences unlinked.
5. Correct overstated claims and add specific uncertainty where wiring is not verified. Keep pinned citations alongside claims. Never relabel inference as source merely because a cited range exists.
6. Read the guide as a newcomer: problem and terms first, then behavior and consequences. Use the vendored Impeccable clarify/distill references selectively to remove repetition and ambiguous actions. Preserve conditions, uncertainty and source detail. Do not run their downloaded executables, enable hooks, or change global configuration as part of this procedure.
7. Rebuild and inspect both source sides, definition previews and transitions. Report reviewed claims and omissions explicitly; do not claim that review guarantees execution-path completeness.

When stress-testing the reader, use the project-local `break-ui` skill with `npm run preview:stress`. Its stop-before-fix default yields to a task that already authorizes implementation. The synthetic fixture is for UI checks and must never be described as a real PR's source evidence.

See `docs/qa/reading-reliability.md` for provenance, scope, a completed claim ledger and verification evidence. The vendored critique playbook is a reference only: this procedure does not claim a full Impeccable critique run or independently delegated assessments.
