# Reading reliability evidence

The subsequent [desktop/mobile task review](usability-followup.md) adds independent critique assessments, normal EN/KO reading tasks, desktop and mobile before/after captures, and implemented navigation/keyboard/readability improvements. The single-context limitations below describe the initial pass; the follow-up records its own procedure and limits separately.

## Scope and original state

Started from `95a634f42fc655bcb89f652d2a734c32a61952ae` on an isolated Orca branch. Remote: https://github.com/YunSinLee/pr-tour.git. The original checkout at `/Users/iyunsin/Documents/ChatGPT/pr-files-changed-guide` was clean on main; no open PRs existed. No original files, user changes, global skills or settings were modified. No deployment or merge is part of this work.

Audience and completion criteria come from README: a reader new to the repository follows real pinned source without losing position. Prioritize source identity, selection, definitions and readable explanation over decoration.

## Reproductions and changes

| Finding | Same-condition reproduction | Before | After |
| --- | --- | --- | --- |
| Broken: reading position | English demo, 390×844, Code → full file, manually scroll to 900px (L34), Expand | jumps to 3144px / L112, the authored focus | remains at 900px / L34; Collapse and Wrap also preserve the source anchor |
| Broken: explanation overflow | Synthetic worst fixture, 390×844, long Python identifier in heading and notes | guide client width 390px, content width 951px; text clipped | content width 390px; identifiers wrap within the pane |
| Broken: long overview crowds navigation | Desktop fixture with long overview and 120 steps | shared CSS lacked the cap present in generated demos | shared overview capped at 40% with its own scroll; step navigation retains more than 300px |

The shared anchor records source side/line and offset before display reflow, then restores it. Deleted files use base lines. Unified/Split retains its existing fully visible anchor below the heading. Explicit Jump to focus still navigates to the authored note. No controls were removed; no source text or comment persistence format changed.

Run `npm run preview:stress`, then open `.cache/reading-stress/demo.html`. The dev-only Demo / Worst / Deleted links select standalone generated guides; URL selection survives reload. Data enters through the same embedded JSON boundary as the production renderer. The fixture uses plausible long package paths, identifiers, URL literals and Korean text, 2,000 source rows, 120 steps and 40 notes per step. No text size limit was found in the manifest schema. Do not treat its synthetic source as PR evidence. It is ignored output and does not ship in the public examples.

Long code already scrolls horizontally; deleted files already point to merge-base source. Existing suites protect source reconstruction, definition offsets, comment save/import/conflict preservation and view transitions. Large diffs still render all visible rows; this change does not claim a virtualization or performance guarantee. Dark/RTL are not supported product modes. Browser checks are not physical-device tests.

## Official skill provenance

| Source | Pinned commit | Applied scope / installation |
| --- | --- | --- |
| https://github.com/emilkowalski/skills/tree/cdc447ac47ade70daa931b5134a56f9ba0b26e95/skills/break-ui | `cdc447ac47ade70daa931b5134a56f9ba0b26e95` | Verified exact skill exists; verbatim SKILL, catalog and MIT license installed only at `.agents/skills/break-ui`. Realistic worst data, dev toggle and before/after verification; implementation already authorized. |
| https://github.com/pbakaus/impeccable/tree/b5394650b94dbf5e6d03baa8765070bff6aa8d86/skill/reference | `b5394650b94dbf5e6d03baa8765070bff6aa8d86` | clarify/distill/critique now live as playbooks in the unified Impeccable skill (4.13.0), not three standalone skills. Verbatim references and Apache license retained under the custom project skill. Applied clarify/distill principles to readable identifiers and separating display changes from explicit navigation; critique used as reference, not a completed command. |

⚠️ DEGRADED: single-context (delegated worker, no helper agents authorized). No full Impeccable critique, detector run, binary installation, account connection, hooks or scores are claimed. Questions skipped: delegated run; README already resolves the product goal. The mattpocock skills were unnecessary for these reproduced UI defects and were not installed. The separate `pr-tour-evidence-review` skill is a small original project procedure, not attributed to the community repositories.

## Completed semantic review sample

Manifest: `examples/starlette-2041.en.json` and its Korean equivalent. Head `094f0809f03efd218c6d10ae92d076332c2c0926`; base and computed merge-base `043c800210e4d694263d3fece6ff1f1d2e65a80a`. Read the pinned objects in `.cache/starlette`.

| Claim | Evidence / verdict |
| --- | --- |
| A server extension is required; unsupported denial raises RuntimeError | `starlette/websockets.py`, head L207–213, `send_denial_response`: checks `websocket.http.response` in scope extensions before invoking the response. Direct source fact; no claim that every server supports it. |
| Response creates start/body messages | `starlette/responses.py`, head L150–159, `Response.__call__`: prefix is derived from scope type, followed by response.start and response.body sends. Direct source fact. |
| Response body becomes a test-client rejection | `starlette/testclient.py`, head L145–147, L166–188 and L211–215, queue and receive handling plus the finish-body transition citations. Queue relationship is supported; omitted framework wiring remains explicitly inferred. Preserve that uncertainty. |
| Implementation → tests is runtime order | It is not; those transitions are marked reading order. Existing wording is appropriately limited. |

No demonstrated semantic error in this sample warranted changing authored example claims. This is a bounded review, not proof that all important behaviors or execution paths are covered. Citation validation alone must not be reported as semantic correctness.

## Verification and captures

Screenshots are real Orca embedded-browser captures at 390×844, visually inspected. Source screenshots are versioned under `docs/qa/images/` so PR evidence requires no browser-session credential extraction; the publisher's user-attachment uploader can read browser cookies/Keychain and was not used. Local scratch originals are in `tmp/screenshots/`. Generated stress pages and scratch logs are not versioned.

| Before | After |
| --- | --- |
| ![Expand jumps to L112](images/expand-before.png) | ![Expand retains L34](images/expand-after.png) |
| ![Long explanation clipped](images/long-text-before.png) | ![Long explanation wraps](images/long-text-after.png) |

Validation: `python3 -m unittest discover -s tests -v` (18 passed); `node --test tests/test_syntax.cjs tests/test_scroll.cjs` (11 passed); `npm run test:browser` (77 passed at first full run); `PR_TOUR_BROWSER=webkit npm run test:browser` (75 passed, 2 existing skips). The final additional 100-comment test passed in both engines via `node --test tests/test_reading.cjs` and `PR_TOUR_BROWSER=webkit node --test tests/test_reading.cjs` (3 each). `python3 scripts/rebuild_examples.py` rebuilt both pinned demos with all source lines verified and no warnings. CI runs the final combined suite on the PR.

`npm run test:reading` covers ordinary and deletion-only 2,000-line files: manual position, Expand/Collapse, Wrap, split switching and comment selection. It also loads 100 persisted comments, verifies their layout at 320px, returns from the last comment to exact L100, and checks long prose and the 120th navigation step on desktop. Orca additionally confirmed 320px guide width/content width 320/320 and desktop 370/370. No 200% browser-zoom, physical-device or exhaustive performance audit is claimed.

CI initially failed before tests: ubuntu-latest resolved to Ubuntu 26.04, unsupported by the pinned Playwright 1.58.2 and Python 3.9 setup. The workflow now pins ubuntu-24.04 so the documented browser/Python matrix remains installable. This is a repository-local workflow fix; no account or global runner setting changed.

PR: https://github.com/YunSinLee/pr-tour/pull/12. The automated review identified the shared-CSS/demo mismatch above; it is fixed and covered by the long-overview browser case. A new builder regression re-renders both committed demos from their embedded data and checks they exactly match the current bundled assets, preventing a fix from shipping only in generated examples. Final local Python count is 19 passed; the previous head's complete GitHub CI passed Python 3.9/3.13 (18 each), Node (11), Chromium (78) and WebKit (76 passed / 2 existing skips). The final revision runs the same CI with the additional builder regression.
