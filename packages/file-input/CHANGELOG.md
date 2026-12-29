# @dojo-ng/file-input

## 0.2.0

### Minor Changes

- Add optional uploads to `dj-file-input` with progress, cancellation, retry and validation while requests are pending. Set `value-from="response"` to submit uploaded IDs. File submission remains the default.

  - New `@dojo-ng/upload` 0.1.0 provides a concurrency-limited controller and an XMLHttpRequest helper.
  - `dj-form` now collects files or response IDs from `dj-file-input` in selection order, including repeated values.

## 0.1.1

### Patch Changes

- Rewrite the README for npm readers: a short lead, a working example, and the details in short sections and lists instead of long paragraphs. The foundation packages (store, context, i18n, dojo-element) get full READMEs with examples in place of pointers to internal documents. Several class docs are restructured the same way, so the type declarations and the custom elements manifest change too. No behavior changes.
- Updated dependencies
  - @dojo-ng/button@0.1.2
  - @dojo-ng/dojo-element@0.1.2
  - @dojo-ng/i18n@0.1.1
  - @dojo-ng/icon@0.1.1
