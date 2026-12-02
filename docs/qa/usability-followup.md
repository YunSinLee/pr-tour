# Desktop and mobile task review — PR #12 follow-up

Baseline: `5ab31e0a1f8fddd91cc60e1d267b96141163b5b5`. Original main and this branch were clean before this pass. Work stays in the same isolated workspace and PR; the original checkout remains untouched. This extends the earlier breakage-focused [reading reliability report](reading-reliability.md) with normal reading tasks.

## Method and product intent

README defines the reader as a developer new to the repository/domain, following real pinned code without losing their place. The primary task is understanding a change; code inspection and local review support it. This supplied the audience and success criteria without a product interview or redesign.

Official skill sources remain pinned: break-ui `cdc447ac47ade70daa931b5134a56f9ba0b26e95`; Impeccable critique/clarify/distill and rubric `b5394650b94dbf5e6d03baa8765070bff6aa8d86`. The released detector engine is `0.1.34`, obtained through its checksum-verifying launcher. Cache/config are project-local under `.cache/impeccable`; no login, global configuration, hook or deployment was used. Parent commands additionally use `DO_NOT_TRACK=1`.

The user authorized only the helper scope required by critique. Two isolated read-only Orca assessments reviewed the unchanged baseline: A assessed design/tasks using the official rubric; B ran the detector and separate new browser tabs. A completed before B output entered synthesis. Neither read the other's output. Both settled successfully; A removed its own temporary saved comment and verified the count returned to zero. Product implementation and final verification remained with the parent worker.

The original three-pane reading structure, source colors, definition dialog and explicit commentary/evidence model are worth retaining. They feel specific to PR comprehension. The main gap is resuming an argument, rather than merely advancing through it. Novices encounter clipped code and unexplained terminology; expert readers lose their place after Back; keyboard readers encounter a line-number gauntlet.

## Baseline rubric

All ten Nielsen heuristics apply. These are Assessment A's **baseline** scores, not an automatically improved post-change score.

| Heuristic | Score / 4 | Evidence / next-point findings |
| --- | ---: | --- |
| Visibility of status | 3 | Active step/note clear; visible progress unit missing (F6) |
| Match with reader's world | 3 | Behavioral explanations work; ASGI assumed (F8) |
| Control and freedom | 3 | Escape/undo work; Back loses note (F5) |
| Consistency | 3 | Wrap availability differs by surface (F2/F4) |
| Error prevention | 4 | Side/range preview and import validation protect comments |
| Recognition over recall | 2 | Mobile remedies hidden and return context lost (F3–F6) |
| Efficiency | 3 | Pane controls useful; excessive Tab stops (F1) |
| Minimalist design | 3 | Useful restraint; guide width underweights prose (F7) |
| Error recovery | 4 | Storage status, undo, backup and conflict handling are explicit |
| Help/documentation | 2 | Standalone reading aids/domain introduction need work (F3/F4/F8) |
| **Total** | **30/40** | Good foundation; task-specific weaknesses |

Cognitive checklist: focus, chunking, grouping, hierarchy, one decision at a time, and progressive disclosure passed; minimum choices and mobile working memory failed (2/8 failures = moderate load). The blue source-linked note is the strongest moment. Horizontal clipping and forgotten return positions are the main valleys; explicit local comment storage and recovery restore confidence.

## Findings, choices and verification

| ID / priority | User task and baseline evidence | Chosen improvement / reason |
| --- | --- | --- |
| F1 / P1 | Tab from code toward the next step: 101 default line stops in step 2 (A); 146 in normal test step 7 (parent), more when expanded | Exactly one Tab entry for line numbers. Up/Down follow a source side, Left/Right switch paired sides, Home/End reach first/last rendered source row, Enter/Space selects a range. Symbols remain independently accessible. Tested saving and revisiting head and deletion-only base comments. |
| F2 / P2 | 1280×800 Unified reading: 720px pane, 762px source; no desktop Wrap control | Put Wrap lines beside the filename on desktop and mobile, independent of Unified/Split. After: 676px pane/content with wrapping enabled, 370px explanation. Source text is unchanged. |
| F3 / P2 | First mobile note opens code that overflows; Expand adds height but the Wrap remedy is hidden under ⋯ | Keep indentation-preserving unwrapped default, but make the remedy immediately visible beside the filename with a 44px mobile target. This avoids an imposed formatting preference or onboarding. The tools menu loses one row rather than gaining another choice. |
| F4 / P2 | Open WebSocket.send at 320px; cannot wrap while the definition is open | Add the same Wrap control inside the definition; both controls share one session preference. Preserve its visible source row, and return focus to the invoking name on close in Chromium and WebKit. |
| F5 / P2 | Step 4, second note L68–86 → next step → browser Back returns to L13–16 | Session memory restores selected note, source-side focus and guide/code positions via Back/Forward, sidebar and picker. Explicit mobile next/previous code still follows authored order. An unvisited/never-opened code pane still positions its first note correctly. |
| F6 / P2 | Guide shows 4/8; Code changes to 5/14 without naming units | Localized visible Step/Code labels (단계/코드), preserving accessible descriptions and footer size. |
| F7 / P2 | Explanation stays 326px even at 1440px; motivation/checkpoint need extra scrolling | Default guide 370px at 1280 and 400px at 1440, with 13px note prose. Existing user-resized widths still take precedence. Manual resize, reorder and minimum code width remain protected. |
| F8 / P2 | First-time reader reaches “ASGI messages” without the domain bridge | One EN/KO sentence at its first authored use: ASGI connects a Python web app and server using messages. Checked against the [official ASGI specification](https://asgi.readthedocs.io/en/latest/specs/main.html#overview); source pins and execution claims stay unchanged. |
| B typography/contrast | Source detector flags tiny definition controls/footer and snapshot metadata contrast | Increase functional definition text and sidebar intro prose; use the existing muted color for snapshot metadata. Do not redesign source highlighting or delete useful metadata just to clear detector output. |

No P0, mandatory onboarding, new navigation system or broad redesign was warranted. Search for very large step lists was deferred: the 120th step remains reachable and identified; this pass fixes resuming a selected step rather than adding another global tool. Long definitions still require scrolling. Wrap is a shared display preference, not a transformation of source text. Reading memory lasts only for the current page session and is not a durable bookmark or comment backup.

## Actual task matrix

| Task | Desktop 1440×900 / 1280×800 | Mobile 390×844 / 320×844 |
| --- | --- | --- |
| First entry and next concept | EN/KO initial note, active nav, explanation → code, checkpoint and source evidence read; broader default prose column | Picker, Guide/Code and note-to-code used; visible progress unit verified |
| Leave and return | Second note → next step → Back; selection and both scroll positions retained; current nav stays identified | Same task retains L68–86 and Code tab; 5/14 is visibly labeled code |
| Inspect long source | Unified/Split, expanded context, resize and layout order; direct Wrap makes a complete statement readable | Direct Wrap; Expand/Collapse remain available; narrow landscape file/tools share a row to preserve reading height |
| Comment and revisit | Source side/range → editor → save → stored list → pinned source; keyboard-only head/base paths tested | Range controls, storage status and exact source return covered by existing and added suites; 100-comment stress case retained |
| Definition lookup | Open, related definition, Back, Escape and invoking-name focus return | 320px WebSocket.send before/after local Wrap; visible source line retained without exiting dialog |
| Large/deleted case | 2,000 rows, 120 steps, 40 notes per step; deletion-only base navigation and comments | Same fixtures exercised by browser regressions; source side and display changes retained |

All product screenshots use actual generated guides in Orca's embedded browser, not a re-created component. EN/KO baseline inspection covered all four requested sizes; representative changes are compared below. The baseline screenshots are from the saved baseline renderer, not the template. Captures were inspected for visible UI and source; no authentication is included.

| Same task and size | Before | After |
| --- | --- | --- |
| EN desktop, 1440×900: second note → next → Back | ![](images/history-desktop-1440-before.png) | ![](images/history-desktop-1440-after.png) |
| EN desktop, 1280×800: read a long Unified test statement | ![](images/wrap-desktop-1280-before.png) | ![](images/wrap-desktop-1280-after.png) |
| KO mobile, 390×844: second note → next → Back | ![](images/history-mobile-390-before.png) | ![](images/history-mobile-390-after.png) |
| KO mobile, 320×844: open and read WebSocket.send | ![](images/definition-mobile-320-before.png) | ![](images/definition-mobile-320-after.png) |

## Detector provenance and limits

B's static markup scan completed with **17 warnings + 2 advisories** across EN/KO. The reported dark-page glow is a false positive for white modal elevation; striped absent diff cells are semantic comparison placeholders, not decorative background stripes. Several tiny-text entries duplicate the same dialog and translations. The numeric snapshot contrast finding was real; media-query overrides were checked before treating scanner font reports as rendered truth.

B's first localhost URL scan failed with ERR_CONNECTION_REFUSED because an oh-my-zsh startup update prompt consumed the server command. The failed terminal was closed and no server remained. This was recorded as a failed scan, not a clean result. The parent then used the detector's supported **file URL rendering** on saved baseline and final generated EN/KO guides at 1440×900, 1280×800, 390×844 and 320×844. All 16 rendered scans completed with actual findings, no failed/empty scan substituted. No overlay is claimed: the delegated read-only assessment used source/runtime scans plus native browser tasks, without injecting a human-visible detector overlay.

| Locale / phase | 1440 | 1280 | 390 | 320 |
| --- | ---: | ---: | ---: | ---: |
| EN baseline entries | 39 | 39 | 12 | 11 |
| EN after entries | 38 | 37 | 12 | 11 |
| KO baseline entries | 36 | 36 | 10 | 10 |
| KO after entries | 34 | 34 | 10 | 10 |

These are detector entries, including overlapping secondary-text rules, not independent defects or a design score. Remaining low-contrast/undersized secondary-label warnings are recorded; this pass is not a complete contrast/accessibility certification. No post-change 40-point score was invented. A baseline critique snapshot and its first-run trend are retained separately; the prior pass had no comparable scored snapshot.

## Validation and remaining boundaries

Meaningful additions in `tests/test_usability.cjs`: 8 EN/KO × width state-return cases, a never-opened code pane, desktop wrapping/source integrity and definition focus in both languages, keyboard source-side range saving/revisiting including deletion-only base, and in-dialog wrap retention. Existing test expectations changed only where the intended contract changed (progress text, Back restoring a note, Wrap moving out of the menu, default widths). Simulated manual scrolls now emit wheel input to stop note animation, matching actual user input instead of racing it.

The full required Python, Node, Chromium and WebKit results and final head/check/review state are recorded in the PR. The final local suite is 91 Chromium passes and 89 WebKit passes with 2 existing environment skips, plus Python 19 and Node syntax/scroll 11. Both pinned examples rebuild with verified source and no warnings. The project-local CI remains pinned to Ubuntu 24.04 from the prior fix.

The tool does not expose browser chrome zoom. A 720×450 CSS viewport at scale 2 exercises the responsive layout equivalent of a 1440×900 desktop at 200%; controls remain reachable, but this is **not** claimed as an actual browser zoom gesture. No physical device, screen reader or comprehensive performance test was available. Large diffs still render their rows. No global settings, credential extraction, deployment or merge occurred.

Questions skipped: delegated run; audience and reading priorities came from README, and implementation was already authorized.
