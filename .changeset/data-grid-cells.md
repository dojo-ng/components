---
"@dojo-ng/data-grid": minor
"@dojo-ng/data-grid-edit": patch
"@dojo-ng/data-grid-cell-components": patch
---

Opt into cell navigation with `navigation="cell"`. Arrow keys follow visible columns in display order. Enter or F2 enters the active cell's widgets, Tab cycles within it, and Escape returns to the grid.

In cell mode the edit plugin edits only the active editable cell. Enter commits and Escape cancels, both restoring grid focus. Row mode still edits the first editable column. Action buttons in cell mode are reached through the grid cursor.

Ctrl+C, Command+C and `copySelection()` copy selected rows or the active cell as TSV and HTML with formatted values. Remote select-all copies only loaded rows and announces the limit.
