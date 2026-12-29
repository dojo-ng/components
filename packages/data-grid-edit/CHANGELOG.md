# @dojo-ng/data-grid-edit

## 0.1.7

### Patch Changes

- Opt into cell navigation with `navigation="cell"`. Arrow keys follow visible columns in display order. Enter or F2 enters the active cell's widgets, Tab cycles within it, and Escape returns to the grid.

  In cell mode the edit plugin edits only the active editable cell. Enter commits and Escape cancels, both restoring grid focus. Row mode still edits the first editable column. Action buttons in cell mode are reached through the grid cursor.

  Ctrl+C, Command+C and `copySelection()` copy selected rows or the active cell as TSV and HTML with formatted values. Remote select-all copies only loaded rows and announces the limit.

- Updated dependencies
  - @dojo-ng/data-grid@0.7.0

## 0.1.6

### Patch Changes

- Updated dependencies
  - @dojo-ng/data-grid@0.6.0

## 0.1.5

### Patch Changes

- Updated dependencies
  - @dojo-ng/data-grid@0.5.0

## 0.1.4

### Patch Changes

- Updated dependencies
  - @dojo-ng/data-grid@0.4.0

## 0.1.3

### Patch Changes

- Updated dependencies
- Updated dependencies
- Updated dependencies
- Updated dependencies
  - @dojo-ng/data-grid@0.3.0

## 0.1.2

### Patch Changes

- Updated dependencies
- Updated dependencies
  - @dojo-ng/data-grid@0.2.0

## 0.1.1

### Patch Changes

- Rewrite the README for npm readers: a short lead, a working example, and the details in short sections and lists instead of long paragraphs. The foundation packages (store, context, i18n, dojo-element) get full READMEs with examples in place of pointers to internal documents. Several class docs are restructured the same way, so the type declarations and the custom elements manifest change too. No behavior changes.
- Updated dependencies
  - @dojo-ng/data-grid@0.1.2
  - @dojo-ng/native-select@0.1.1
  - @dojo-ng/number-input@0.1.1
  - @dojo-ng/text-input@0.1.1
