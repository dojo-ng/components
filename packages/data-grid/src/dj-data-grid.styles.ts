import { css } from "lit";
export default css`
	/* isolation: isolate contains the sticky header strip's z-index inside this shadow tree, so a
	   consumer's own stacking (e.g. a sibling panel with no z-index of its own, which is auto
	   and loses to any explicit value regardless of DOM order) never has to compete with it. */
	:host { display: block; isolation: isolate; }
	:host([hidden]) { display: none; }
	.wrap { display: flex; flex-direction: column; }
	.chrome { display: flex; align-items: center; gap: var(--dj-spacing-small, .75rem); padding: var(--dj-spacing-x-small, .5rem) var(--dj-spacing-small, .75rem); }
	.grid { position: relative; border: 1px solid var(--dj-color-border, #d1d5db); border-radius: var(--dj-input-border-radius-medium, .25rem); overflow: auto; scrollbar-gutter: stable; font-size: var(--dj-font-size-medium, 1rem); background: var(--dj-color-background, #fff); color: var(--dj-color-text, #1f2937); }
	.row { display: grid; align-items: center; }
	/* .grid is the one scroll container and the focused element (CB35: a scroller axe and AT can
	   reach by keyboard). The header rows are a sticky strip inside it, so they scroll sideways
	   with the body for free and share its scrollbar gutter, and their pinned cells stick against
	   the same scrollport as the body's. z-index 3 keeps the strip above body cells, pinned ones
	   (z 1) included. dj-data-grid.ts adds the strip's height to \`height\` and starts rows below it. */
	.headwrap { position: sticky; top: 0; z-index: 3; }
	.head { background: var(--dj-color-neutral-50, #f9fafb); border-bottom: 1px solid var(--dj-color-border, #d1d5db); }
	.subhead { background: var(--dj-color-neutral-50, #f9fafb); border-bottom: 1px solid var(--dj-color-border, #d1d5db); }
	/* min-width:0 on grid-item cells so they shrink to their track (paired with the
	   minmax(0,1fr) template) instead of forcing the track wider and breaking alignment. */
	.subcell { min-width: 0; padding: var(--dj-spacing-3x-small, .25rem) var(--dj-spacing-small, .75rem); }
	.hcell { position: relative; min-width: 0; overflow: hidden; display: flex; align-items: center; gap: .25rem; padding: var(--dj-spacing-x-small, .5rem) var(--dj-spacing-small, .75rem); font-weight: var(--dj-font-weight-semibold, 600); color: var(--dj-color-text-muted, #6b7280); user-select: none; }
	/* A sortable header's button fills the cell, so the whole cell stays the click target. */
	.hcell.sortable { padding: 0; } .hcell.sortable:hover { color: var(--dj-color-text, #1f2937); }
	.sortbtn { all: unset; box-sizing: border-box; display: flex; align-items: center; gap: .25rem; width: 100%; min-width: 0; padding: var(--dj-spacing-x-small, .5rem) var(--dj-spacing-small, .75rem); cursor: pointer; }
	.sortbtn:focus-visible { outline: var(--dj-focus-ring, 2px solid currentColor); outline-offset: -2px; }
	.label { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	/* The keyboard position on the header row, shown while the grid is focused. */
	.grid:focus .hcell--active { color: var(--dj-color-text, #1f2937); box-shadow: inset 0 -3px 0 var(--dj-color-primary-600, #2563eb); }
	.sortind { display: inline-flex; opacity: .7; width: 1em; }
	/* Plugin controls at the inline end of a header (column menu, resize handle). */
	.hextras { display: inline-flex; align-items: center; margin-inline-start: auto; flex: none; }
	/* Pinned columns: sticky at their offset (set inline), opaque so cells scroll under them. */
	.pin { position: sticky; z-index: 1; background: inherit; }
	.hcell.pin { z-index: 2; }
	.pin--start.pin--edge { border-inline-end: 1px solid var(--dj-color-border, #d1d5db); }
	.pin--end.pin--edge { border-inline-start: 1px solid var(--dj-color-border, #d1d5db); }
	/* The ring goes on .grid: it is the element with tabindex, and the scroller. */
	.grid:focus { outline: none; }
	.grid:focus-visible { outline: var(--dj-focus-ring, 2px solid currentColor); outline-offset: -2px; }
	.vrow { position: absolute; left: 0; right: 0; display: grid; align-items: center; border-bottom: 1px solid var(--dj-color-neutral-100, #f3f4f6); background: var(--dj-color-background, #fff); }
	/* Measured wrapper for master-detail: carries the absolute positioning; the row inside is static. */
	.vwrap { position: absolute; left: 0; right: 0; }
	.vdetail { border-bottom: 1px solid var(--dj-color-neutral-100, #f3f4f6); background: var(--dj-color-neutral-50, #f9fafb); }
	.detail { padding: var(--dj-spacing-x-small, .5rem) var(--dj-spacing-small, .75rem); }
	.vrow:hover { background: var(--dj-color-neutral-50, #f9fafb); }
	.grid:focus [part~="cell--active"] {
		outline: 2px solid var(--dj-color-primary-600, #2563eb);
		outline-offset: -2px;
	}
	.vrow--active { background: var(--dj-color-neutral-100, #f3f4f6); }
	.vrow--selected { background: var(--dj-color-primary-100, #dbeafe); }
	/* .vrow:hover (class + pseudo-class) outranks a plain .vrow--selected, so without this a
	   ticked row lost its tint under the pointer and read as unticked. */
	.vrow--selected:hover { background: var(--dj-color-primary-100, #dbeafe); }
	/* The keyboard cursor matters most while the keyboard is live: mark it with an inset bar while
	   the grid is focused. A bar rather than a tint, so it still reads on a selected row. */
	:host(:not([navigation="cell"])) .grid:focus .vrow--active { box-shadow: inset 3px 0 0 var(--dj-color-primary-600, #2563eb); }
	/* A pinned first cell is opaque and would cover that bar, so it draws the bar itself. */
	:host(:not([navigation="cell"])) .grid:focus .vrow--active > .pin--start:first-child { box-shadow: inset 3px 0 0 var(--dj-color-primary-600, #2563eb); }
	/* A row that is not loaded yet (remote mode): one faint bar per cell. */
	.vrow--placeholder .ph { display: block; height: .6em; width: 60%; border-radius: .3em; background: var(--dj-data-grid-placeholder, var(--dj-color-neutral-100, #f3f4f6)); }
	.copy-status { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); }
	.cell { padding: var(--dj-spacing-x-small, .5rem) var(--dj-spacing-small, .75rem); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	/* Forced colors: row tints collapse; use the system selected pair for selected rows and
	   an outline for the active (keyboard) row so both remain visible. */
	@media (forced-colors: active) {
		.vrow--active { background: Canvas; outline: 2px solid Highlight; outline-offset: -2px; }
		.grid:focus .hcell--active { outline: 2px solid Highlight; outline-offset: -2px; }
		.vrow--selected, .vrow--selected:hover { background: Highlight; color: HighlightText; }
	}
	/* Printing (dj-data-grid.ts's #renderPrintTable, plain row path only): a genuine <table>/<thead>,
	   not the screen template's div grid. An earlier version tried to make the SCREEN markup repeat
	   its header via CSS alone (display:table-header-group on a div, relying on the "anonymous table"
	   fix-up rules) — that did not reliably repeat across pages in a real print preview (confirmed
	   2026-08-18), where a genuine HTML <thead> just does, in every major engine, unprompted. These
	   rules are not gated behind @media print because .print-table only ever exists in the DOM while
	   the printing state is true, which itself only happens between beforeprint/afterprint. render()
	   places the table as a SIBLING of .wrap, not nested inside it — .wrap is display:flex, and a
	   table that is a flex item does not get a browser's native repeating-thead behavior either
	   (the second bug this shipped with, alongside .wrap staying mounted-but-hidden rather than
	   unmounted while printing so the virtualizer's observers on .grid survive the round trip). */
	.print-table { width: 100%; border-collapse: collapse; font-size: var(--dj-font-size-medium, 1rem); color: var(--dj-color-text, #1f2937); }
	.print-table th, .print-table td { text-align: left; padding: var(--dj-spacing-x-small, .5rem) var(--dj-spacing-small, .75rem); border-bottom: 1px solid var(--dj-color-neutral-100, #f3f4f6); }
	.print-table thead th { background: var(--dj-color-neutral-50, #f9fafb); font-weight: var(--dj-font-weight-semibold, 600); color: var(--dj-color-text-muted, #6b7280); }
	.print-table tbody tr { break-inside: avoid; page-break-inside: avoid; }
`;
