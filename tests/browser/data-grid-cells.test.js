import { sendKeys } from "@web/test-runner-commands";
import { mount, cleanup, make, assert, assertEqual, settleFrames } from "./helpers.js";
import { assertNoViolations } from "./a11y.js";
import "../../packages/data-grid/dist/index.js";

if (!globalThis.process) globalThis.process = { env: { NODE_ENV: "production" } };

const columns = Array.from({ length: 8 }, (_, i) => ({ id: "c" + i, header: "Column " + i, width: "120px" }));
const data = Array.from({ length: 80 }, (_, r) => Object.fromEntries(columns.map(c => [c.id, r + c.id])));
const layout = {
	order: ["c0", "c3", "c2", "c1", "c4", "c5", "c6", "c7"],
	visibility: { c2: false },
	pinning: { start: ["c0"], end: ["c7"] },
};

async function setup(dir, remote = false) {
	const grid = make("dj-data-grid", { columns, height: "240px", ...(remote ? { rowCount: data.length } : { data }) });
	grid.setAttribute("navigation", "cell");
	grid.setAttribute("dir", dir);
	grid.style.width = "520px";
	grid.columnState = layout;
	const events = [];
	grid.addEventListener("dj-active-change", e => events.push(e.detail));
	await mount(grid);
	await settleFrames();
	const root = grid.shadowRoot;
	const body = root.querySelector(".grid");
	body.focus();
	const active = () => root.getElementById(body.getAttribute("aria-activedescendant"));
	const key = async press => {
		await sendKeys({ press });
		await settleFrames();
	};
	return { grid, root, body, events, active, key };
}

describe("dj-data-grid cell navigation", () => {
	afterEach(cleanup);
	for (const dir of ["ltr", "rtl"]) {
		const next = dir === "ltr" ? "ArrowRight" : "ArrowLeft";
		const prev = dir === "ltr" ? "ArrowLeft" : "ArrowRight";
		for (const remote of [false, true]) {
			it(`${dir} ${remote ? "unloaded" : "local"}: visible column order, headers, paging and corners`, async () => {
				const { grid, root, body, events, active, key } = await setup(dir, remote);
				function check(row, column) {
					const cell = active();
					assert(cell && cell.part.contains("cell--active"), "active descendant is a cell");
					assertEqual(cell.parentElement.id, "r-" + row);
					assertEqual(cell.dataset.column, column);
					assertEqual(root.querySelectorAll('[part~="cell--active"]').length, 1);
				}
				check(0, "c0");
				await key(prev);
				assertEqual(events.length, 0);
				await key(next);
				check(0, "c3");
				assertEqual(active().getAttribute("aria-colindex"), "2");
				assertEqual(events.at(-1).columnId, "c3");
				assertEqual(events.at(-1).row?.c3, remote ? undefined : data[0].c3);
				await key("ArrowUp");
				assertEqual(active().id, "h-1");
				await key(next);
				await key("ArrowDown");
				check(0, "c1");
				await key("ArrowDown");
				await key("End");
				check(1, "c7");
				const before = body.scrollLeft;
				await key(prev);
				check(1, "c6");
				assert(Math.abs(body.scrollLeft - before) > 1, "reveals scrolling cell");
				const pin = root.querySelector("#h-6").getBoundingClientRect();
				const rect = active().getBoundingClientRect();
				assert(dir === "ltr" ? rect.right <= pin.left + 1 : rect.left >= pin.right - 1, "clear of pinned end");
				await key("Home");
				check(1, "c0");
				await key("PageDown");
				assert(grid.activeIndex > 1);
				await key("PageUp");
				check(1, "c0");
				await key("Control+End");
				check(79, "c7");
				await key("Control+Home");
				check(0, "c0");
				if (remote) {
					assert(grid.setRows(0, data, grid.epoch));
					await settleFrames();
					check(0, "c0");
					assertEqual(events.at(-1).row?.c0, data[0].c0);
					assertEqual(events.at(-1).columnId, "c0");
				}
			});
		}
	}
	it("tracks clicked columns by ID on reorder, falls back on hide, and restores row behavior", async () => {
		const { grid, root, events, active, key } = await setup("ltr");
		root.querySelector('#r-1 [data-column="c3"]').click();
		await settleFrames();
		assertEqual(events.at(-1).columnId, "c3");
		grid.columnState = { ...layout, order: columns.map(c => c.id) };
		await settleFrames();
		assertEqual(active().dataset.column, "c3");
		assertEqual(active().getAttribute("aria-colindex"), "3");
		grid.columnState = { ...layout, visibility: { c3: false } };
		await settleFrames();
		assertEqual(active().dataset.column, "c0");
		await assertNoViolations(grid);
		grid.navigation = "row";
		await settleFrames();
		await key("Home");
		assertEqual(active().id, "r-0");
		assert(!("columnId" in events.at(-1)));
	});
});
