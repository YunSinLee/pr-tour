# Guide manifest

Write UTF-8 JSON. The builder extracts all code from Git; author explanations, ranges, and symbol mappings, not copied code. Paths are repository-relative, lines are one-based, and ranges include both ends.

## Required shape

```json
{
  "url": "https://github.com/owner/repository/pull/123",
  "title": "검색 결과 개수 제한",
  "language": "ko",
  "overview": "요청 조건이 검색 결과로 돌아오는 과정을 읽습니다.",
  "head": "<full PR head commit hash>",
  "base": "<full PR base commit hash>",
  "steps": [
    {
      "id": "result",
      "group": "실행",
      "title": "응답 목록 제한",
      "file": "app/search.py",
      "heading": "검색 결과를 전부 반환하던 방식에서 요청한 개수만 반환하도록 바뀝니다.",
      "why": "기존에는 검색된 목록을 모두 반환했습니다. 이제 limit만큼 잘라 반환하므로 클라이언트가 받을 항목 수를 정할 수 있습니다. 전체 검색 건수는 그대로 제공됩니다.",
      "notes": [
        {"title": "반환 항목 수 제한", "start": 27, "end": 29, "text": "목록을 반환하기 전에 limit만큼 자릅니다. 따라서 전체 건수보다 반환 항목 수가 작을 수 있습니다."}
      ],
      "check": "전체 건수와 반환 목록 수가 구분되나요?",
      "next": "실패했을 때의 응답 처리로 이어집니다."
    }
  ],
  "definitions": {
    "SearchResult": {
      "name": "SearchResult",
      "path": "app/dto.py",
      "start": 10,
      "end": 13,
      "description": "전체 건수와 현재 반환할 목록을 담습니다."
    }
  },
  "pythonSymbols": {
    "app/search.py": {"SearchResult": "SearchResult"}
  }
}
```

The example paths and ranges illustrate the schema; replace them with observed code. Both hashes must already exist locally. The builder computes `merge-base(base, head)` and shows its diff against head. `language` is `ko` (default) or `en` for controls. Author explanations in the requested language separately. `date` is optional; default is today's date. Use the original guide's snapshot/date when preserving an existing guide.

Every changed file must occur in at least one step. There is no fixed number of steps or groups. For a renamed file, use its new path as the step's `file`; the builder records its old path. `notes` can be empty for binary, metadata-only, pure rename, or empty-file changes.

## Writing explanations

Use the diff and both snapshots to decide what the reader needs from each step. Prefer the behavioral difference and its consequence over a description that could also have been written before the PR. Do not invent a previous limitation or author motivation; qualify uncertain intent and describe only the difference the code supports.

- `heading` states the main change or, for a context step, its connection to the change.
- `why` gives the relevant previous behavior, new behavior, and practical effect when that comparison helps. New APIs may be clearer through a concrete use case; mechanical changes need only a brief explanation. Introduce unfamiliar concepts where needed, without turning every step into a code tutorial.
- `notes[].text` explains how the selected lines produce that effect or preserve an important behavior. Name the subject explicitly and avoid repeating `why` or translating each statement into prose. For example, prefer “Previously both messages used HTTP event names. The new prefix lets the same Response send a WebSocket denial response; HTTP event names stay unchanged” over “Set prefix based on scope, then concatenate it with type.”
- For tests, lead with the behavior or regression the assertions protect, then explain the setup needed to interpret them. Distinguish newly added assertions from existing tests. Report execution results only if observed.
- For unchanged context, say what already exists and why it matters to the change. Use definition descriptions for a function/type's general role; readers should not need that popup to discover the PR's main change.

Read each step's heading, why, and notes together before delivery: can the reader tell what changed, why the cited lines matter, and which behavior remains the same? Remove repeated summaries and vague emphasis such as “this value is important” in favor of the actual effect. These are authoring choices, not additional manifest fields or a fixed prose template.

## Line notes and source references

Write authored text for a reader who has no repository or domain context by default. Use `overview` to introduce the problem, `why` to explain the previous and new behavior, and `notes[].text` to connect specific code to that behavior. Briefly explain unfamiliar terms on first use. Korean prose should read naturally, with clear subjects and concrete verbs; retain identifiers and technical conditions. Follow an explicit audience or language request. These are writing defaults, not extra manifest fields or mandatory headings.

Notes require `title,start,end,text`. `side` defaults to `right`, or `left` for a deleted file. Set `side: "left"` to explain removed lines within a modified file. Note ranges must be present in the initially visible diff, including context rows. A note cannot cross a hidden gap.

The order of `steps` and each step's `notes` is the mobile code-reading order; notes are not sorted by line number. Write them in the order a reader should follow. Mobile **Next code / Prev code** visits each note, then continues across steps. A step with no notes remains one file-change stop. Step hashes (`#step-id`) open the first note of that step; individual notes do not have separate hashes. No extra manifest fields are needed for mobile layout, wrapping, or expanded reading.

For helpful code outside the diff, add a definition or an optional step `reference`:

```json
{
  "path": "app/client.py",
  "start": 71,
  "end": 74,
  "label": "참고 · 기존 검색 메서드",
  "text": "이 메서드가 검색 API를 호출합니다.",
  "side": "right"
}
```

The builder supplies reference `code` automatically. `right` reads head; `left` reads merge base. For a renamed file's left reference/definition, supply the old path.

## Connections between steps

For a new guide, add `transition` to every step except the final one. Keep the reason for moving to the next step in the existing `next` text. A transition describes the connection between adjacent reading steps, not between each line note.

This fragment extends the public example's `serialize` step:

```json
{
  "next": "The response receives WebSocket.send as its callback. Follow that callback to state handling.",
  "transition": {
    "to": "response-state",
    "basis": "source",
    "evidence": [
      {
        "path": "starlette/websockets.py",
        "side": "right",
        "start": 207,
        "end": 209,
        "text": "The response receives the current WebSocket send method."
      },
      {
        "path": "starlette/responses.py",
        "side": "right",
        "start": 150,
        "end": 158,
        "text": "The base Response calls that argument with a start message."
      }
    ]
  }
}
```

Replace example ranges with code observed at your own pinned snapshot. The full Starlette manifests include the destination branch and a callback/queue connection with explicit uncertainty.

| `basis` | Meaning and requirements |
| --- | --- |
| `source` | You explain the connection using at least one source citation. Displayed as **Source cited**, not as a verified call graph. |
| `inferred` | Require a nonempty `uncertainty` explaining what remains unverified. Evidence is optional; include the parts you could trace. |
| `reading` | Explain in `next` why the reader moves between topics, such as documentation to implementation or implementation to tests. Evidence is optional. |

`to` must equal the immediately following step's ID. Reordering steps requires updating their connections. The final step cannot have a transition; its `next` remains the closing text. `uncertainty` is permitted only with `inferred`, so qualifications cannot be silently hidden under another label.

Each evidence item requires `path,side,start,end,text`. Explicit `side: "right"` reads head; `"left"` reads merge base, with the old path for renamed/deleted files. Citations may include unchanged files and hidden context outside the diff. The builder extracts text directly from Git and checks the range. Do not supply `code`, `rows`, URLs, or other fields; neither transition objects nor evidence items accept unknown fields. Directories, submodules, binary files, and non-UTF-8 evidence are rejected. Small, coherent excerpts make the relationship easier to inspect.

The generated **Up next** card shows the classification, any uncertainty, and expandable code excerpts with line numbers, syntax colors, and pinned source links. Excerpts work offline; opening external source links is optional. Syntax colors are presentation, not semantic analysis. The collapsed connection summary counts `source`, `inferred`, `reading`, and `missing` across `steps.length - 1` connections. It does not measure the completeness or correctness of the program's execution path. The CLI reports these counts under `transitions`; partially authored connections produce `warnings` identifying the missing source/target steps.

Older manifests without any transitions still build and keep their `next` explanations without badges. They are not treated as source-backed. When some transitions are present, missing connections are visible as **Connection evidence not authored** and counted in the summary. New authoring should resolve these gaps, using explicit inference when appropriate. Structure or source errors fail the build, while missing optional metadata remains a warning for compatibility.

## Review by purpose (optional)

`reviewGroups` adds a review route alongside the existing sequential steps. It does not reorder steps or infer categories. Give each small purpose a stable `id`, `title`, `intent`, nonempty `changes`, `relations` and nonempty `limits`. Relations may be empty; do not invent connections to fill them. The EN/KO Starlette manifests contain a complete real example: one purpose connects Response serialization, the denial entry and its test, with a conditional impact check of unchanged `HTTPEndpoint.dispatch`.

```json
{
  "reviewGroups": [{
    "id": "response-contract",
    "title": "Compare the response contract",
    "intent": "Inspect the new event names with an existing caller.",
    "changes": [{"path": "starlette/responses.py", "side": "right", "start": 150, "end": 159,
      "anchor": "prefix = \"websocket.\"", "text": "Changed serialization"}],
    "relations": [{
      "id": "http-caller", "title": "Existing caller and response",
      "basis": "inferred", "claim": "Compare this caller with the HTTP branch, conditional on the response type.",
      "uncertainty": "The dynamically selected handler may return a different callable.",
      "from": {"path": "starlette/responses.py", "side": "right", "start": 150, "end": 159,
        "anchor": "prefix = \"websocket.\"", "text": "Changed serialization"},
      "to": {"path": "starlette/endpoints.py", "side": "right", "start": 31, "end": 47,
        "anchor": "await response(self.scope, self.receive, self.send)", "text": "Unchanged caller"}
    }],
    "limits": ["Other callers, dynamic dispatch and test completeness were not analyzed."]
  }]
}
```

Use observed ranges at your pins, not these illustrative ranges for another PR. Every reference requires exactly `path,side,start,end,anchor,text`; source text, URLs and extracted rows are builder-owned. `anchor` must be a literal substring in the selected source, not a regex. It catches missing/moved text, not semantic errors. Excerpts are limited to 120 lines; cite the relevant part of a large file. The source must be a UTF-8 file blob. Left references read merge base, with the old path for renames/deletions; right references read head.

Each change must overlap added or deleted lines in this diff. Each relation must overlap at least one change of its purpose at either endpoint. `basis: "source"` labels an authored relationship with source citations; it does not certify a runtime edge. `basis: "inferred"` requires `uncertainty`. Dynamic dispatch and untraced callback wiring must remain explicitly unresolved. Unknown fields, duplicate group/relation IDs, repeated endpoint pairs within a group, missing/out-of-range source and stale anchors fail the build. Overlap across purposes is permitted; coverage counts a changed line once.

The reader compares two pinned excerpts side by side on desktop and stacked on mobile. It can open a member's original diff or close the dialog to retain the sequential reading position. The dialog preserves its selected relation and excerpt scroll while closed. It introduces no persistent viewed/completed state and works with blocked storage. Definition previews remain the symbol-oriented exploration tool.

**Changes outside groups** enumerates unassigned added/deleted line ranges, split by whether an existing sequential note covers those lines. This records authored ranges, not semantic explanation completeness. Metadata-only and unavailable previews remain listed. Selecting a range opens its exact original side and lines; a metadata item opens its file step. The rest of the diff remains available even if every authored purpose omits it. A guide with no groups keeps its existing UI.

### Limited snapshot re-review

Pass `--previous-manifest path/to/previous.json` to the builder when both pinned snapshots exist locally. Both manifests must describe the same PR URL and must build independently. Stable group IDs are compared using the complete extracted group objects: authored explanations, limits, reference locations/anchors and cited source text. The generated view names both full base, merge-base and head identifiers and lists added, removed, changed and identical groups. A changed citation in a previously unchanged file invalidates that group's comparison even if its implementation range stays the same. Same-head explanation edits are also reported.

Only the **current** manifest's explanations are displayed. Previous explanations are not silently reused. Identical text/ranges do not prove a relationship remains correct. This comparison is limited to authored groups and their citations; uncited dependencies, tests outside the excerpts, or semantic changes outside them are not tracked. It does not compare every commit or automatically map IDs across force pushes/rebases. If an old pin is unavailable or an anchor is stale, the build fails rather than showing a comparison with guessed locations. No history database, automatic refresh or claim of completed re-review is added.

## Definition links


`definitions` maps a unique ID to `name,path,start,end,description` and optional `side`. The source defaults to head. Include decorators when relevant. Use a complete function/type definition or clearly label an intentional excerpt in `description`.

There are two ways to attach clickable names to head code:

1. **Python:** `pythonSymbols` maps each source path to `{localIdentifier: definitionId}`. Python's tokenizer links names, skipping comments and string literals. Map aliases using the imported name in that file. Add maps for definition files too, so related types are clickable within the popup. Only use a file-wide mapping if that name resolves consistently throughout the file; shadowed or ambiguous names need explicit occurrences.
2. **Any language:** `links` lists explicit verified occurrences:

```json
[
  {"path": "src/search.ts", "line": 28, "text": "SearchResult", "definition": "SearchResult"},
  {"path": "src/search.ts", "line": 40, "text": "client.fetch", "column": 15, "definition": "SearchClient.fetch"}
]
```

`column` is a zero-based Unicode code-point offset, not a byte offset. Omit it only when `text` occurs exactly once on the line. The builder converts browser offsets, validates text, and rejects overlaps or unknown definition IDs. Do not duplicate an occurrence already supplied by `pythonSymbols`. These are authored source links, not general language-server resolution. Deleted lines are not linked automatically; use a left-side note or reference for them.

## Existing review evidence

Optional `recap` is an array of concise strings describing observed validation and limits. Optional `finding` has `title,body,fix,url` and an optional `label` such as `기존 리뷰 메모 · pending`. Include one only when grounded in actual review evidence; never insert a fabricated finding, publication state, or test result merely to fill a panel. Without a finding, the guide still includes each step's independent `check` question.

## Regeneration and checks

Pass an unused output path for a new artifact, or `--overwrite` for an intentional update. The script's final JSON reports the actual output path, pinned head, file/step/definition counts, HTML size, unavailable previews, and source verification. Resolve any error before delivering. Keep the JSON manifest as the editable source of the guide; no credentials or session cookies belong in it.

Updating the skill does not alter previously generated HTML. Rebuild from its manifest with the updated builder to get the new renderer; preserve the pinned commits and snapshot date unless the user requests a refreshed PR snapshot.

## Source attribution

When distributing code that requires a notice, add optional `attribution: {"title": "Source project and license", "text": "Complete required notice", "url": "https://..."}`. The notice stays inside the standalone HTML and can be opened below each step. See the repository’s public example manifests for a complete example.
