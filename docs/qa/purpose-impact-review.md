# Purpose groups and impact review — item 32

Baseline: `2d29ab2` (merged PR #12). Remote main was fetched before work, no open PRs existed, and both this workspace and `/Users/iyunsin/Documents/ChatGPT/pr-files-changed-guide` had no user changes. Orca's agent inventory showed no other active worker for this repository. Work continues in the existing isolated workspace on `feat/purpose-impact-review`; the original checkout is untouched. GitHub Pages metadata confirms only main:/docs is published. No deployment, merge, global skill/configuration change or credential extraction is part of this work.

## Reviewer tasks and observable changes

| Task | Before | Implemented behavior |
| --- | --- | --- |
| Identify one purpose across files | Eight sequential learning steps; reviewer reconstructs the review unit | Optional authored purpose connects three ranges across Response serialization, WebSocket denial entry and its test, independent of step/file order |
| Compare implementation and related code | Definition previews explore one symbol; transition evidence explains the next reading step | Purpose-specific relation selector shows two pinned excerpts together on desktop, stacked on mobile, plus claim/basis/uncertainty and scope limits |
| Inspect a dependency outside diff | No purpose-specific entry to unchanged HTTP endpoint dispatch | Changed Response L150–159 can be compared directly with unchanged endpoints.py L16–47, including actual `await response(...)` at L47 and HTTP scope assertion at L18 |
| Find omissions | All changed files have reading steps, but that does not mean every changed line is explained | Remaining added/deleted ranges are enumerated with exact side/lines, split by sequential-note coverage; metadata/unavailable previews stay listed; every item can return to its original diff/file |
| Return to reading | Existing step/note/side/scroll state | Modal leaves that state intact; retains selected relation and its code scroll on reopening; mobile Code tools returns to a visible control with Split/manual scroll preserved |
| Re-review authored evidence | Fixed snapshot only | Explicit `--previous-manifest` validates both snapshots, identifies full previous/current base/merge-base/head and compares group claims, limits and extracted citations; added/removed/changed/identical states are displayed without reusing previous explanations |

This supports an inspection task. No user experiment measured review speed, defect detection or understanding, and no improvement to those outcomes is claimed. The supplied Microsoft/change-decomposition/refactoring research informed the task choice, not a product effectiveness guarantee. GitHub viewed flags, filters and PR summaries are not claimed as new capabilities here.

## Source and claim ledger

Real example: https://github.com/Kludex/starlette/pull/2041. Both EN/KO manifests retain head `094f0809f03efd218c6d10ae92d076332c2c0926`, base and computed merge-base `043c800210e4d694263d3fece6ff1f1d2e65a80a`. No pin/date was changed to fit a claim. Source was inspected using Git objects, not the working tree or current upstream documentation.

| Claim | Pinned head evidence | Classification / limitation |
| --- | --- | --- |
| Denial method supplies the WebSocket scope and callbacks to response | websockets.py L207–213, especially L209 | Direct call expression; it does not resolve every possible Response subclass |
| Base Response prefixes both event names only for websocket scope | responses.py L150–159, especially L151/154/159 | Direct branch and message construction; HTTP event strings remain unchanged in this branch, not an automatic behavior-preservation guarantee |
| Added test calls denial with Response(status_code=404, content=foo) and asserts returned status/body | test_websockets.py L308–322 | Source assertions; Starlette's upstream test suite was not executed here |
| Existing HTTP endpoint invokes a handler result with self.scope | endpoints.py L16–47; HTTP assertion L18, dynamic getattr L39–41, call L47 | Direct existing call site in an unchanged file. Concrete handler response type remains dynamic/unresolved; the relationship to base Response is explicitly conditional/inferred |
| Other affected components may exist | Group limits and unassigned diff list | State machine, TestClient changes, other callers, uncited dependencies and full test completeness are not analyzed by this purpose |

One authored purpose, three changed excerpts and three relationships are present in each real example. The current build reports 29 ungrouped intervals after splitting by sequential-note coverage; this is not a count of defects or unexplained behaviors. Binary/metadata changes remain supported by synthetic builder tests. Source extraction and literal anchor checks validate locations/text, not relationship meaning.

## Snapshot comparison boundary

The opt-in previous manifest must describe the same PR URL and build from available pinned Git objects. Stable group IDs identify the comparison units. Current explanations are always generated from the current manifest. Changes in cited dependency text, source location, author wording or limits mark a group changed; deleted groups are listed without importing their old relationships. Identical excerpts/text do not certify continued validity.

The regression creates a real second Git commit changing a previously unchanged dependency, builds both manifests, invokes the CLI with `--previous-manifest`, and checks the changed group and both snapshot identifiers. A separate browser fixture verifies the comparison display and removed-group handling. This is deliberately limited to authored groups/citations: no automatic commit history, unreferenced impact analysis, saved viewed state or general force-push/rebase mapping. Missing old objects or stale anchors stop generation. Extending to all dependencies would require trusted dependency extraction and identifier reconciliation absent from this manifest model; the small explicit comparison avoids silently treating stale explanations as current.

## Browser evidence

All images below are actual Orca embedded-browser viewport captures, inspected locally. Baseline is the pre-change generated EN guide at the same pins. Task: start at `#serialize`, inspect the event prefix, then find/compare the existing HTTP caller. Before captures show the available implementation diff; after captures show the new paired contract/caller inspection. The caller's source pane was scrolled to L47. Mobile captures show the continuation from implementation into the stacked caller excerpt; longer excerpts scroll independently. DOM reads and scroll positioning were used for measurement/capture, without changing product markup, styles or source.

| Viewport | Before | After |
| --- | --- | --- |
| 1440×900 | ![Implementation before](images/purpose-1440-before.png) | ![Implementation and unchanged caller](images/purpose-1440-after.png) |
| 1280×800 | ![Implementation before](images/purpose-1280-before.png) | ![Implementation and unchanged caller](images/purpose-1280-after.png) |
| 390×844 | ![Mobile implementation before](images/purpose-390-before.png) | ![Stacked caller with original call line](images/purpose-390-after.png) |
| 320×844 | ![Narrow implementation before](images/purpose-320-before.png) | ![Narrow caller with original call line](images/purpose-320-after.png) |

Orca keyboard activation opened purpose review, selected the unchanged-caller relationship, closed it and reopened it with the selected relationship preserved and hash/step retained. One mobile native click returned `unchanged`; that receipt is not used as success evidence. Keyboard activation succeeded on that same surface. Automated Chromium/WebKit click tests independently exercise the controls at all four widths; these do not establish physical-device touch performance. No login/session cookies were read. PR images use safe repository image URLs instead of a credential-extracting attachment uploader.

## Stress findings and fixes

The project-local break-ui fixture keeps Demo / Worst / Deleted switching in ignored `.cache/reading-stress` only. New purpose data enters through the same embedded data boundary: long realistic compatibility identifiers/paths, Korean/Japanese/emoji labels, 2,000 source lines, 120-line excerpt limit, many existing steps, deleted base source, empty legacy groups and blocked storage.

| Finding | Fix / verification |
| --- | --- |
| A second header action would overlap mobile comments/navigation | Keep the desktop header entry; mobile gets Guide and Code tools entries using the existing reading structure |
| Returning from a Code tools dialog could focus the now-hidden menu item | Restore a visible originating control or Code tools toggle; protect same Split view and manual source scroll |
| Existing synthetic fixture would retain the real example's new review group | Replace it at the fixture boundary with explicitly synthetic purpose/evidence, never mix real claims with stress source |
| Long names/source can exceed narrow containers | Wrapping labels and source, min-width:0 grid columns, stacked mobile pairs and bounded independently scrollable excerpts; 320px regression checks no dialog horizontal overflow |
| A valid line number could silently refer to moved text | Required literal anchors fail when missing/stale; unknown authored code/rows and duplicate endpoint pairs are rejected |
| Full-file coverage could look like complete explanation coverage | Explicit ungrouped added/deleted intervals, sequential-note coverage labels and authored analysis limits; no completion/safety score |

## Validation

- Builder: 22 Python tests; unchanged and deleted Git source, unassigned changes, note-side reconstruction, malformed/stale/duplicate/unrelated references, exact demo/renderer equality, legacy manifests and actual two-snapshot CLI comparison.
- Node syntax/scroll: 11 tests.
- Browser suite includes 10 purpose tests plus existing definition/source, comments/import/export/storage, step navigation, Unified/Split/Wrap, keyboard and source-position contracts. Final local Chromium: 101 passed; WebKit: 99 passed, 2 existing CDP touch-injection skips. GitHub CI repeats these checks.
- Initial concurrent full-suite execution had two Chromium 8-second timeouts in existing mobile/transition tests; WebKit completed. They were not suppressed or relabeled passing; Chromium was rerun independently to distinguish load contention from a reproducible regression.
- `python3 scripts/rebuild_examples.py` rebuilds both manifests from the same fixed Git objects; no deployment occurred. `git diff --check` passes.

## Skill provenance and scope

Project evidence review: `.agents/skills/pr-tour-evidence-review/SKILL.md`, applied to the ledger, source-side claims and dynamic-call uncertainty. Existing upstream sources remain pinned and unchanged: [break-ui](https://github.com/emilkowalski/skills/tree/cdc447ac47ade70daa931b5134a56f9ba0b26e95/skills/break-ui) at `cdc447ac47ade70daa931b5134a56f9ba0b26e95`, [Impeccable references](https://github.com/pbakaus/impeccable/tree/b5394650b94dbf5e6d03baa8765070bff6aa8d86/skill/reference) at `b5394650b94dbf5e6d03baa8765070bff6aa8d86`. Applied break-ui's realistic data boundary/dev toggle and authorized fixes; clarify/distill informed explicit actions, omission labels, progressive disclosure and retaining uncertainty. Critique was read as a reference only; no full critique/detector score or independent assessments are claimed. Questions skipped: delegated run. No helpers were created.

The local image-capture skill governed real viewport captures and visual inspection; github-pr-publisher governed validation, Conventional Commit PR naming and paired image tables. User authorization selects repository-hosted images and excludes credential-extracting uploaders. Orca orchestration/CLI skills govern this dispatched worker, local preview/browser and completion report. Existing modal typography/layout was extended; a new landing-page composition or broad frontend redesign was unnecessary. No global installation/settings were changed.
