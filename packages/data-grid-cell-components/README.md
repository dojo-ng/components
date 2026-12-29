# @dojo-ng/data-grid-cell-components

Custom cell content for `<dj-data-grid>`: a column can render any Lit content, such as a `dj-button`, a `dj-icon`, a `dj-chip`, or a sparkline.

Part of [Dojo NG](../../README.md), a framework-agnostic web component library. BSD-3-Clause.

## Install

```bash
npm install @dojo-ng/data-grid-cell-components
```

## Usage

Set `render` on a column for arbitrary Lit content, or use the prebuilt helpers. Action buttons emit `dj-cell-action` with the row.

```html
<dj-data-grid id="g"></dj-data-grid>
<script type="module">
  import "@dojo-ng/data-grid";
  import { cellComponentsPlugin, actionButton, checkmarkCell } from "@dojo-ng/data-grid-cell-components";
  const g = document.getElementById("g");
  g.columns = [
    { id: "name", header: "Name" },
    { id: "active", header: "Active", sortable: false, render: checkmarkCell() },
    { id: "act", header: "", sortable: false, render: actionButton("Open", "open") },
  ];
  g.data = [{ name: "Widget", active: true }];
  g.plugins = [cellComponentsPlugin()];
  g.addEventListener("dj-cell-action", (e) => console.log(e.detail.action, e.detail.row));
</script>
```

## Custom cells

- Set `render` on a `GridColumn`. Columns without `render` are left to other plugins and the grid's default.

## Ready-made cells

- `actionButton(label, action, opts?)` renders a small `dj-button`. A click emits `dj-cell-action` with `{ action, row }` from the grid, and does not also select the row.
- `checkmarkCell(opts?)` renders a checkmark with hidden Yes or No text, so screen reader users also get the value.

## Keyboard access

- Set `navigation="cell"` on the grid. Enter or F2 moves focus to the first widget in the active cell. Tab and Shift+Tab cycle within the cell. Escape returns to grid navigation.
