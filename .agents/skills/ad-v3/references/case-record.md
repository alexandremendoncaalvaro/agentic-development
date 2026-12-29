# Case record

`case.json` holds one case. Text files are named relative to it and stay beside it. Dates are `YYYY-MM-DD`. The versions keep the names their authors used, unless two share one or one is already called `v3`: then name it after its round (`v2b`). Finding ids are numbered across all versions. The third version is always `v3`, and its text is the same as the document at `candidate.path`.

```json
{
  "schema": "agentic-v3-case/1",
  "history": {
    "request": "Specify how a failed import is retried.",
    "versions": [
      {
        "name": "v1",
        "path": "doc/specs/0042-import-retry.md",
        "text": "v1.md",
        "verdict": "failed",
        "reviewedAt": "2026-03-01",
        "findings": [
          {
            "id": "F1",
            "text": "A retry path exists that the document does not list."
          }
        ]
      },
      {
        "name": "v2",
        "path": "doc/specs/0042-import-retry.md",
        "text": "v2.md",
        "verdict": "failed",
        "reviewedAt": "2026-03-04",
        "findings": [
          {
            "id": "F2",
            "text": "A retry path exists that the document does not list."
          }
        ]
      }
    ]
  },
  "causes": [
    {
      "version": "v1",
      "finding": "F1",
      "class": "set closed from memory",
      "step": "grounding",
      "cause": "The author listed the paths from memory, and the registry holds more of them."
    },
    {
      "version": "v2",
      "finding": "F2",
      "class": "set closed from memory",
      "step": "grounding",
      "cause": "The author listed the paths from memory, and the registry holds more of them."
    }
  ],
  "concepts": [
    {
      "id": "C1",
      "statement": "The document lists the retry paths.",
      "verdict": "wrong",
      "evidence": "src/retry/registry.js registers six operations; v2 lists four.",
      "replacement": "The document derives the paths from the retry registry."
    },
    {
      "id": "C2",
      "statement": "The caller receives the last error.",
      "verdict": "kept",
      "evidence": "src/import/run.js:88 rethrows it."
    }
  ],
  "measures": [
    {
      "missed": "A reviewer read the list of paths.",
      "check": "Compare the operations named in the document with the registry entries.",
      "runs": [
        {
          "on": "v1",
          "flagged": true,
          "finding": "F1",
          "output": "missing: resume, purge, index"
        },
        {
          "on": "v2",
          "flagged": true,
          "finding": "F2",
          "output": "missing: purge, index"
        },
        {
          "on": "v3",
          "flagged": false,
          "sha256": "<candidateSha256>",
          "output": "no operation named outside the registry"
        }
      ]
    }
  ],
  "evidence": {
    "facts": [
      {
        "claim": "The registry is the only place that enables a retry.",
        "source": "src/retry/registry.js:12",
        "reopenedAt": "2026-03-05"
      }
    ],
    "affected": {
      "derivedFrom": "src/retry/registry.js",
      "items": [
        "upload",
        "parse",
        "purge"
      ]
    },
    "unknowns": [
      {
        "unknown": "Can an entry omit its delay?",
        "test": "registry schema test"
      }
    ]
  },
  "size": {
    "decision": "whole",
    "reason": "No part depends on something not yet measured."
  },
  "candidate": {
    "name": "v3",
    "path": "doc/specs/0042-import-retry.md",
    "text": "v3.md"
  },
  "blindCheck": {
    "reader": "fresh context 1",
    "sawEarlierVersions": false,
    "sha256": "<candidateSha256>",
    "rounds": [
      {
        "claims": [
          {
            "claim": "The registry sets the delay.",
            "verdict": "confirmed",
            "source": "src/retry/registry.js:20"
          }
        ],
        "earlierFailures": [
          {
            "finding": "F1",
            "present": false
          },
          {
            "finding": "F2",
            "present": false
          }
        ],
        "problems": []
      }
    ]
  },
  "conceptCheck": {
    "reader": "fresh context 2",
    "sha256": "<candidateSha256>",
    "concept": "C1",
    "changed": true,
    "before": "The paths are the upload path, the parse path, the commit path and the resume path.",
    "after": "This document reads its list from the registry and names no path of its own."
  },
  "lastVersion": {
    "causes": "Both versions closed the set of paths from memory.",
    "difference": "The registry defines the set, and the document no longer lists it.",
    "evidence": "The comparison flags v1 and v2 and passes v3.",
    "remainingRisk": "An entry added without a review.",
    "confidence": {
      "level": "high",
      "grade": "High",
      "reason": "The set was measured."
    }
  }
}
```

## Values

- `causes[].step`: `request`, `grounding`, `concept`, `risk-analysis`, `writing` or `review`. One cause or more per failed version.
- `concepts[].verdict`: `kept`, `wrong` or `unproven`. A concept that is not kept needs a `replacement`, or a `resolution`: the test that settled it, or the claim removed. At least one concept needs a `replacement`.
- `measures[].runs[].on`: a version name. Each failed version needs a run that flags one of its findings, and the last run on `v3` is clean and carries the `sha256` of the text it read. Use more than one measure when the versions failed in different ways.
- `evidence.unknowns`: each with `test` or `removed`; an empty list when none is left.
- `size.decision`: `whole`, `split` or `measure-first`.
- `blindCheck.rounds[].claims[].verdict`: `confirmed` or `measured` with a `source`, or `cut`; `unconfirmed` keeps the round open. `problems[]` holds `id`, `kind` (`wording`, `evidence` or `approach`) and `problem`. A new problem gets a new id. Keep the id when the same problem returns, and the claim's words when it is still unconfirmed. `problems` is an empty list when the reader found none.
- `sha256`: the `candidateSha256` the script prints for the text that was read.
- `lastVersion.confidence`: `level` is `high`, `medium` or `low`; `grade` is the `WORKFLOW.md` §17 grade of the evidence under it. High confidence needs `High` or `Medium` evidence.

## Parts added only when they happen

- `ownerApproval`: `{ "words": "<the owner's words>", "at": "<date>" }`, for a split or a changed path.
- `finalReview`: `{ "verdict": "passed" }`, or `{ "verdict": "failed", "cause": "<cause>" }`. After a failed one the script answers `stop` for good.

## How the script compares texts

It compares only letters, in runs of 12, in both directions. `carriedOver.taken` is the share of v3 that comes from the failed versions, and `kept` is the share of a failed version still in v3. All of v3 taken is `trimmed`; half or more in either direction is `patched`. Numbers and marks do not count, so an edit of numbers alone is also refused. A text with fewer than 12 letters is `no-text`. Below half, the concept reader decides. Texts are UTF-8.

## What the script cannot see

A version left out of the history, an approval nobody gave, a verdict the reader did not give, or a claim that is false in the source. A new check that is the old one in other words. A list of words that promise more care exists in English only. The readers and the owner cover these.
