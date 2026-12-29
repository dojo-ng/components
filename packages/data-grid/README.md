# @dojo-ng/data-grid

`<dj-data-grid>` — A virtualized, sortable, selectable data grid built on TanStack Table and TanStack Virtual.

Part of [Dojo NG](../../README.md), a framework-agnostic web component library built on Lit. BSD-3-Clause.

Give it `columns`, `data`, and a `height`. The core covers columns, in-memory data, sorting, virtual rows, row selection, keyboard row navigation, and calculated columns (`GridColumn.compute`). Everything else is a plugin. The grid has ARIA role `grid`.

## Install

```bash
npm install @dojo-ng/data-grid
```

## Usage

Import the package to register the custom element, then use the tag.

Move with the arrow keys and press Ctrl+C or Command+C. The button copies the same value.

```html
<dj-data-grid id="prices" navigation="cell"></dj-data-grid>
<button id="copy-price">Copy active cell</button>
<script type="module">
  import "@dojo-ng/data-grid";
  import { formatsPlugin } from "@dojo-ng/data-grid-formats";
  const grid = document.getElementById("prices");
  grid.plugins = [formatsPlugin()];
  grid.columns = [
    { id: "item", header: "Item" },
    { id: "price", header: "Price", format: { kind: "currency", currency: "USD" } }
  ];
  grid.data = [{ item: "Notebook", price: 4.5 }, { item: "Pen", price: 1.25 }];
  document.getElementById("copy-price").onclick = () => grid.copySelection();
</script>
```

## Size

- `height` is the height of the rows' viewport only. The header strip (one row, plus one per plugin that adds a sub-header) and the 1px border are added on top, so the element is taller than `height`: `height="200px"` gives about 238px.
- The grid always fills that height. With fewer rows than fit, the space under the last row stays blank inside the border. Size `height` to the data (for example `rowHeight` times the row count) if you do not want that.
- The chrome regions (`chrome-top`, `chrome-bottom`) are drawn only by plugins that supply them, and sit outside the bordered grid, so with no such plugin nothing is drawn above or below it.

## Plugins

- Filtering, pagination, inline editing, tree rows, grouping, CSV export, and master-detail are plugins. Pass an array of plugin objects to the `plugins` property, from JavaScript only.
- A recommended order: one structural plugin first (`treePlugin` or `groupsPlugin`, never both), then `editPlugin`, `cellComponentsPlugin`, and `formatsPlugin`, then the plugins that only add controls (`filterPlugin`, `paginationPlugin`, `exportPlugin`, `detailPlugin`).
- Changing `plugins` rebuilds the table, so set it once, early.

## Opening rows: `activation`

`activation` decides what a plain click or Enter means on a row.

- `"none"` (the default): click, Space, and Enter all toggle selection.
- `"click"` (the mail and preview-pane idiom) or `"double"` (the file-manager idiom): a plain click, or a double click, opens the row and emits `dj-activate` with `{ row, index }`, where `row` is the original row data. Selection does not change.
- With activation on, Enter opens the row and Space selects it.
- Modifier clicks always select and never open: Ctrl or Cmd-click toggles a row, and Shift-click selects a range when the checkbox column from `@dojo-ng/data-grid-select` is installed (without it, Shift-click only moves the active row).
- `"double"` uses the browser's own `dblclick`, so the two clicks inside a double click never open the row on their own.
- Activation works with any `selection-mode`, including `"none"`, so a read-only list can have clickable rows.
- To open rows by clicking while the user also builds a set for bulk actions, combine `activation="click"`, `selection-mode="multiple"`, and the checkbox column from `@dojo-ng/data-grid-select`.

## Rendered rows: `dj-range-change`

- `dj-range-change` fires when the window of rendered rows moves, so you can load data in and out, or load more at the end of the list.
- The detail is `{ start, end, count, rendered }`: the first and last rendered row index (inclusive), the total number of rows, and the list of rendered indexes.
- The range includes the 8 extra rows the grid renders beyond each edge of the viewport. It is what the grid has rendered, not what the user can see, so fetching this range never leaves a gap.
- To load more at the end: `if (e.detail.end >= e.detail.count - 1) loadMore()`.
- When nothing is rendered, `start` and `end` are -1 and `count` is the real count.
- The event fires after rendering and only when `(start, end, count)` changes, so setting `data` in the handler is safe.

## Focus and the active row

- `focus()` on the host moves focus into the grid, so a consumer can return the keyboard to it (after closing a dialog, say) without reaching into the shadow root.
- The grid shows a focus ring when it has keyboard focus, and the active row gets a stronger marker while the grid is focused.
- The active row (the keyboard cursor) and each selected row carry extra parts, `row--active` and `row--selected`, alongside `row`, so a consumer can restyle them: `dj-data-grid::part(row--selected) { color: inherit }`. Plugin-contributed row parts (from `@dojo-ng/data-grid-rowstate`) are kept alongside them. Match rows with `[part~="row"]`, not `[part="row"]`, since a row can carry several parts.
- `dj-active-change` fires when the user moves the active row with the keyboard or a click, with detail `{ index, row }`, where `row` is the original row data. Setting `activeIndex` from code does not fire it, the same way setting a native input's `value` fires no `change`.

## Keyboard

- The grid is one tab stop. ArrowUp and ArrowDown move a row. PageUp and PageDown move a screen. In the default row mode, Home and End go to the first and last row, Space selects, and Enter activates (see `activation`).
- With `navigation="cell"`, Left and Right follow visible columns (mirrored in RTL). Home and End move within the row, Ctrl+Home and Ctrl+End reach the grid corners. The active cell exposes `part="cell--active"`. Moving the cursor adds `columnId` to `dj-active-change`, including on unloaded rows.
- In cell mode Enter or F2 enters an editor or focuses the first widget. Tab and Shift+Tab cycle between widgets in that cell. Escape returns to cell navigation.
- Ctrl+C or Command+C copies selected rows in row mode, or the current cell in cell mode. A toolbar button can call `copySelection()` from its click handler.
- Sorting from the keyboard: ArrowUp on the first row moves to the header row. Left and Right move between headers (mirrored in right-to-left layouts), Home and End go to the first and last header, Enter or Space sorts the column, and ArrowDown returns to the first row.
- A sortable header holds a `<button part="sort-button">`, which is not a tab stop of its own. `aria-sort` is `ascending` or `descending` on the sorted column and absent elsewhere. A column with `sortable: false` gets no button, so a plugin control in its header (the select-all checkbox) is never inside one.
- Keys typed into a control inside the grid (a filter input, an edit field) go to that control, not the grid.

## Copying to a spreadsheet

- Use row mode to copy a selection across visible data columns in display order. In cell mode the active cell takes precedence over selected rows. The clipboard gets tab-separated text and an HTML table. Both use the displayed value from `formatsPlugin` when available.
- `await grid.copySelection()` returns true after writing to the clipboard. It returns false when nothing can be copied or the browser denies access. Use HTTPS or localhost and call the method directly from a user gesture. Text inputs keep their native copy shortcut.
- With remote select-all, only loaded rows are copied. The grid excludes deselected rows and announces the limitation. Copying never fetches missing rows.
- Cell range selection and spreadsheet paste are planned for the enterprise layer.

## Columns: `columnState`

- `columnState` is the user's column layout: `{ sizing, order, pinning, visibility }`. `sizing` holds pixel widths by column id, `order` every column id in display order, `pinning` the ids pinned to the inline `start` and `end`, and `visibility` `false` for each hidden column.
- Set it from saved settings to restore a layout. Ids the grid no longer has are dropped, and columns added since come back at their declared place. Setting it emits nothing.
- `dj-column-state-change` fires with the whole state when the user changes the layout through a plugin, so storing it is one listener: store `e.detail`, set `columnState` on load.
- Pinned columns stay put while the body scrolls sideways (`position: sticky`, so right-to-left layouts mirror them). A pinned column needs a fixed width; one with a flexible track is measured once and kept at that width. `GridColumn.pinned` sets the starting value.
- `minWidth` and `maxWidth` on a column limit its width, and `minWidth` is also the floor of a flexible track. When the columns are wider than the grid, the body scrolls sideways and the header follows. In row mode, Left and Right scroll horizontally.
- The UI to resize, reorder, pin, and hide columns is the `columnsPlugin` from `@dojo-ng/data-grid-columns`. A plugin column placed before every app column (the checkbox column) stays first, and joins the pinned start group when there is one.

## Printing

- When the page is printed, every row becomes part of a real `<table>` with a `<thead>`, and browsers repeat the header on each printed page. This does not apply to rows drawn by the detail plugin (`@dojo-ng/data-grid-detail`).
- Safari does not repeat the table header on each printed page. This is a WebKit limitation with no reliable CSS fix.

## Rows from a server: `rowCount`

Set `rowCount` to the total number of rows on the server to turn on remote mode. `data` is then ignored, the scrollbar is sized from `rowCount`, and the grid asks for the rows it needs.

The recipe:

- Give the grid `columns`, `rowCount`, and a `getRowId`, so selection survives rows being dropped from the cache.
- Listen for `dj-rows-request`, detail `{ start, end, epoch, reason }`: an inclusive, block-aligned range of absolute indices. Fetch those rows, in the order `grid.sorting` names, and answer with `grid.setRows(start, rows, epoch)`, passing back the request's `epoch`.
- `reason` is `"range"` for rows coming on screen and `"selection"` for a Shift range waiting on rows. Answer both the same way.
- Rows not loaded yet render as placeholder rows (part `row--placeholder`, `aria-busy="true"`). Plugin cell and row hooks are not called for them.

The epoch rule:

- The grid starts a new epoch whenever the list changes under it: `insertRows`, `removeRows`, `resetRows`, and a sort. `setRows` with an older epoch keeps nothing and returns `false`, and the grid asks again for any rows still needed. So a host never has to cancel requests or reconcile late answers; it only passes the epoch back.

Loading and the cache:

- Rows load in blocks of `blockSize` (default 100), so a block is never fetched twice in an epoch.
- The grid keeps at most `cacheSize` rows (default 2,000) and drops the blocks farthest from the screen first. Blocks on screen are never dropped.
- After a jump of more than one screen (a scrollbar drag, End), the grid waits until the rows on screen have held still for `settleMs` (default 100) before asking.

Indices, keyboard, and changes:

- Every index is absolute: `activeIndex`, event indices, and `aria-rowindex` count from the top of the full list, loaded or not. End goes to `rowCount - 1`. When the active row is not loaded yet, `dj-active-change` fires with `row: undefined`, then again with the row once it arrives. `dj-activate` does nothing on a placeholder.
- Sorting is the host's job. A header click updates `sorting`, emits `dj-sort`, drops the cached rows, scrolls to the top (the active row goes to 0), and requests the top rows in a new epoch. The grid never reorders rows it is given.
- When rows are added or removed on the server, call `insertRows(index, rowsOrCount)` or `removeRows(index, count)`. Cached rows, `activeIndex`, and the Shift anchor move with their rows, and a change above the screen scrolls by the same amount so nothing on screen jumps. For anything else, `resetRows()`. `getVisibleRange()` and `scrollToIndex()` let a host keep the user's place across a refresh.

Selection:

- Select all means every row on the server, loaded or not: `selectAll()` turns on `allSelected`, and `rowSelection` then holds the rows the user deselected. `clearSelection()` turns it off.
- `dj-selection-change` carries `{ rows, ids, all, except, count }`. `rows` is only the loaded selected rows, so act on `ids` (or `all` and `except`) and `count`. `grid.selection` returns the same without `rows`. Inserts, removals, resets, and sorts keep select all on.
- A Shift range (`@dojo-ng/data-grid-select`) over rows that are not loaded asks for them and selects once they have all arrived. If the list changes first, the range is dropped.

Plugins:

- Supported: `selectColumnPlugin`, `rowDragPlugin` (its events carry the same `selection`), `rowStatePlugin`, `cellComponentsPlugin`, `formatsPlugin`, and `columnsPlugin`.
- Not supported, because they need every row on the client: `treePlugin`, `groupsPlugin`, `filterPlugin`, `paginationPlugin`, `editPlugin`, `detailPlugin`, and `exportPlugin`. The grid leaves them out and logs one console warning naming them. Filter, group, and thread on the server instead.

Limits:

- Rows have a fixed height (`rowHeight`).
- Printing prints the cached rows only, not the whole list.
- Browsers stop growing an element at about 17.8 million px (Firefox; Chromium and WebKit allow about 33 million). At the default 36 px row that is about 490,000 rows; past that the scrollbar cannot reach the end. Lower `rowHeight` raises the limit.

## Properties

`↻` marks an attribute reflected to the DOM; a dash means the property is set in JavaScript only.

| Property | Attribute | Type | Default |
|---|---|---|---|
| `columns` | columns | `GridColumn[]` | `[]` |
| `data` | data | `Row[]` | `[]` |
| `selectionMode` | selection-mode ↻ | `SelectionMode` | `"none"` |
| `activation` | activation ↻ | `ActivationMode` | `"none"` |
| `rowHeight` | row-height | `number` | `36` |
| `height` | height | `string` | `"20rem"` |
| `plugins` | — | `DataGridPlugin[]` | `[]` |
| `rowCount` | row-count | `number` | — |
| `blockSize` | block-size | `number` | `100` |
| `settleMs` | settle-ms | `number` | `100` |
| `cacheSize` | cache-size | `number` | `2000` |
| `navigation` | navigation ↻ | `"row" \| "cell"` | `"row"` |

## CSS parts

- `grid`
- `head`
- `row`
- `row--active`
- `row--selected`
- `row--placeholder`
- `cell`
- `cell--active`
- `chrome-top`
- `chrome-bottom`
- `subhead`
- `sort-button`
- `detail`

## Events

- `dj-selection-change`: Detail `{ rows, ids, all, except, count }`.
- `dj-rows-request`: Detail `{ start, end, epoch, reason }`,
remote mode only.
- `dj-column-state-change`: Detail: the `columnState`.
- `dj-sort`
- `dj-range-change`: Detail `{ start, end, count, rendered }` — inclusive
first and last rendered row-model indices, the total row count, and the full index list; `start`
and `end` are -1 when nothing is rendered.
- `dj-active-change`: Detail `{ index, row }` plus `columnId` in cell mode.
- `dj-activate`: Detail `{ row, index }`, where `row` is
the original row data.

## Methods

- `focus(options: FocusOptions)`: Forward focus to the element that owns the keyboard (the `role="grid"` div). The print table also carries `part="grid"`, so this selects by class, not by part.
- `blur()`
- `setRows(start: number, rows: Row[], epoch: number): boolean`: Remote mode: answer a `dj-rows-request`. `start` is the absolute index of `rows[0]`; pass back the request's `epoch`. Returns `false`, and keeps nothing, when the epoch is stale (the list changed since the request) or the grid is not in remote mode.
- `selectAll()`: Select every row. In remote mode this is every row on the server, loaded or not (`allSelected`); elsewhere it selects every row in the row model. Needs `selectionMode="multiple"`. Emits `dj-selection-change`.
- `clearSelection()`: Deselect every row and turn `allSelected` off. Emits `dj-selection-change` if anything was selected.
- `resetRows({ keepScroll = true }: { keepScroll?: boolean } = {})`: Remote mode: drop every cached row and ask again for the rows on screen. Call it when the list changed in a way inserts and removals cannot describe. Starts a new epoch, so answers to earlier requests are ignored. `keepScroll: false` also scrolls to the top.
- `insertRows(index: number, rowsOrCount: Row[] | number)`: Remote mode: `rowsOrCount` rows were added on the server at absolute index `index`. Pass the new rows to cache them, or a count to show placeholders the grid will request. Cached rows, `rowCount`, `activeIndex`, and the select plugin's Shift anchor move down with their rows; selection is by id and does not move. When the insert is above the first visible row, the view scrolls by the same amount so the rows on screen stay put. Starts a new epoch, so answers to earlier requests are ignored. Does nothing outside remote mode.
- `removeRows(index: number, count: number)`: Remote mode: rows `index..index + count - 1` were removed on the server. Cached rows after them, `rowCount`, `activeIndex`, and the select plugin's Shift anchor move up. When the active row is removed, the row that slides into the first removed slot becomes active (clamped to the last row); this is silent, like any programmatic `activeIndex` change. Rows removed above the first visible row scroll the view by the same amount, so the rows on screen stay put. Starts a new epoch. Does nothing outside remote mode.
- `scrollToIndex(index: number, { align = "auto" }: { align?: "start" | "center" | "end" | "auto" } = {})`: Scroll so row `index` is in view. `align` is `"start"`, `"center"`, `"end"`, or `"auto"` (the default: scroll only as far as needed). In remote mode the index is absolute. Works in both modes.
- `getVisibleRange(): VisibleRange`: The first and last row (inclusive) inside the viewport, without the overscan rows the grid also renders. A row partly in view counts. In remote mode the indices are absolute. Both are -1 when there are no rows. A host can read it before a refresh to keep what the user was looking at in place.
- `copySelection(): Promise<boolean>`: Copy selected rows or the active cell. Call from a user gesture, e.g. a toolbar button. Returns false for an empty selection, an unloaded cell or an unavailable clipboard.
- `toggleAt(index: number)`
- `activateAt(index: number)`: Emit `dj-activate` for a row-model index. Fires regardless of `selectionMode` (a read-only list with clickable rows is a real case) but never under `activation="none"`.

## CSS custom properties

- `--dj-data-grid-placeholder`: The bar drawn in each cell of a row that is not loaded yet.

## Examples

### Virtualized, sortable grid

TanStack-backed; provide `columns` and `data`, set a `height`.

```html
<dj-data-grid id="dg" height="320px" selection-mode="multiple"></dj-data-grid>
<script type="module">
  import "@dojo-ng/data-grid";
  const el = document.getElementById("dg");
  el.columns = [{ id: "name", header: "Name" }, { id: "age", header: "Age" }];
  el.data = Array.from({ length: 1000 }, (_, i) => ({ name: "Row " + i, age: i }));
</script>
```

### Master/detail: click opens, checkboxes select

The reason `activation` exists. A plain click opens a row in the detail pane and never disturbs the selection; the checkbox column builds the set that bulk actions act on. Enter opens the active row, Space selects it.

```html
<dj-data-grid id="mail" height="320px" activation="click" selection-mode="multiple"></dj-data-grid>
<button id="archive">Archive selected</button>
<pre id="open">(nothing open)</pre>
<script type="module">
  import "@dojo-ng/data-grid";
  import { selectColumnPlugin } from "@dojo-ng/data-grid-select";
  const grid = document.getElementById("mail");
  grid.columns = [{ id: "from", header: "From" }, { id: "subject", header: "Subject" }];
  grid.data = [
    { from: "Ada", subject: "Analytical engine" },
    { from: "Grace", subject: "Compiler notes" },
    { from: "Alan", subject: "Re: decidability" },
  ];
  grid.plugins = [selectColumnPlugin({ label: (m) => `Select ${m.subject}` })];

  // Opening a row: one gesture, one event. Never inferred from the selection.
  let selected = [];
  grid.addEventListener("dj-activate", (e) => {
    document.getElementById("open").textContent = "open: " + e.detail.row.subject;
  });
  grid.addEventListener("dj-selection-change", (e) => { selected = e.detail.rows; });
  document.getElementById("archive").addEventListener("click", () => archive(selected));
</script>
```

### Load more when the user reaches the end

`dj-range-change` reports the rendered row window, so a consumer can load the next page or window its data. End-reached is a one-line derivation from it; there is no separate event. Mind the `rendered` caveat in the note above: the window is WIDER than what the user can see, because it includes the virtualizer's overscan rows.

```html
<dj-data-grid id="feed" height="320px"></dj-data-grid>
<script type="module">
  import "@dojo-ng/data-grid";

  const PAGE = 100;
  // Stands in for your API call.
  const fetchPage = async (offset) =>
    Array.from({ length: PAGE }, (_, i) => ({ title: "Item " + (offset + i) }));

  const grid = document.getElementById("feed");
  grid.columns = [{ id: "title", header: "Title" }];
  grid.data = await fetchPage(0);

  let loading = false;
  grid.addEventListener("dj-range-change", async (e) => {
    const { start, end, count, rendered } = e.detail;
    // End reached: the last rendered row is the last row there is. No separate event needed.
    if (end >= count - 1 && !loading) {
      loading = true;
      grid.data = [...grid.data, ...(await fetchPage(grid.data.length))];
      loading = false;
    }
    // For windowing, fetch around start/end and evict far from it. `rendered` is the exact
    // index list, which is what precise eviction wants.
    console.log(`rendered rows ${start}-${end} of ${count}`, rendered.length);
  });
</script>
```

### Rows from a server: 100,000 rows, loaded as you scroll

Set `rowCount` and the grid asks for the rows it needs with `dj-rows-request`; answer with `setRows`, passing back the request's `epoch`. Sorting goes to the server: read `grid.sorting` when answering. The fake source below answers after 150 ms, the way a real API would.

```html
<dj-data-grid id="inbox" height="320px" selection-mode="multiple"></dj-data-grid>
<pre id="sel">selected: 0</pre>
<script type="module">
  import "@dojo-ng/data-grid";
  import { selectColumnPlugin } from "@dojo-ng/data-grid-select";

  const TOTAL = 100_000;
  // Stands in for your API: rows start..end in the order `sorting` names, after 150 ms.
  const fetchRows = (start, end, sorting) => new Promise((resolve) => setTimeout(() => {
    const desc = sorting[0]?.desc;
    resolve(Array.from({ length: end - start + 1 }, (_, k) => {
      const n = desc ? TOTAL - 1 - (start + k) : start + k;
      return { id: "m" + n, from: "Sender " + (n % 97), subject: "Message " + n };
    }));
  }, 150));

  const grid = document.getElementById("inbox");
  grid.columns = [{ id: "from", header: "From" }, { id: "subject", header: "Subject" }];
  grid.getRowId = (row) => row.id;
  grid.plugins = [selectColumnPlugin({ label: (m) => `Select ${m.subject}` })];
  grid.rowCount = TOTAL;

  grid.addEventListener("dj-rows-request", async (e) => {
    const { start, end, epoch } = e.detail;
    const rows = await fetchRows(start, end, grid.sorting);
    grid.setRows(start, rows, epoch); // ignored, and asked again, if the list changed meanwhile
  });
  // Select all covers rows that were never loaded: act on ids (or all/except) and count.
  grid.addEventListener("dj-selection-change", (e) => {
    const { all, except, count } = e.detail;
    document.getElementById("sel").textContent =
      `selected: ${count.toLocaleString()}` + (all ? ` (all but ${except.length})` : "");
  });
  // New mail at the top: the rows on screen stay where they are.
  // grid.insertRows(0, [newMessage]);
</script>
```

## Theming

Styled with Dojo NG `--dj-*` design tokens and exposes `::part()` hooks for targeted overrides.

## Accessibility and i18n

Follows the project's WCAG 2.2 AA and localization conventions.

## More

Live, interactive examples are at [play.dojo-ng.com](https://play.dojo-ng.com). For the full API reference, theming, accessibility, and localization guides, see the [Dojo NG documentation](../../README.md).
