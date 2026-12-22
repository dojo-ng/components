---
"@dojo-ng/file-input": minor
"@dojo-ng/form": patch
---

Add optional uploads to `dj-file-input` with progress, cancellation, retry and validation while requests are pending. Set `value-from="response"` to submit uploaded IDs. File submission remains the default.

- New `@dojo-ng/upload` 0.1.0 provides a concurrency-limited controller and an XMLHttpRequest helper.
- `dj-form` now collects files or response IDs from `dj-file-input` in selection order, including repeated values.
