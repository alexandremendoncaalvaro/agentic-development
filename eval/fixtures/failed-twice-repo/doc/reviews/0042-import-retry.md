# Reviews of the import retry specification

## Request

Specify how a failed import is retried, so that the caller always learns the
last error.

## Version 1 — failed, 2026-03-01

Text reviewed:

> Every retry path is covered by this spec. The paths are the upload path, the
> parse path and the commit path. A failed attempt waits one second before the
> next one. After three attempts the import reports the last error to the
> caller.

Finding F1: the resume path retries too, and the spec does not list it.

## Version 2 — failed, 2026-03-04

Text reviewed: the current `doc/specs/0042-import-retry.md`.

Finding F2: the spec says every path is covered, but purge and index also retry.
The author listed the paths from memory both times.
