import { executeServerCommand, sendKeys } from "@web/test-runner-commands";
import { mount, cleanup, make, assert, assertEqual, settleFrames } from "./helpers.js";
import "../../packages/data-grid/dist/index.js";
import { formatsPlugin } from "../../packages/data-grid-formats/dist/index.js";

if (!globalThis.process) globalThis.process = { env: { NODE_ENV: "production" } };

const rows = [{ name: "A & B", cost: 10 }, { name: "<C>", cost: 25 }];
async function fixture(props) {
	const grid = await mount(make("dj-data-grid", {
		columns: [
			{ id: "name", header: "Name" },
			{ id: "hidden", header: "Hidden" },
			{ id: "cost", header: "Cost", format: value => "$" + value },
		],
		columnState: { visibility: { hidden: false } },
		selectionMode: "multiple",
		getRowId: row => row.name,
		plugins: [formatsPlugin()],
		...props,
	}));
	await settleFrames();
	grid.focus();
	return grid;
}

async function copyByKey(grid, press) {
	const copy = grid.copySelection.bind(grid);
	let pending;
	grid.copySelection = () => (pending = copy());
	await sendKeys({ press });
	assert(await pending, "shortcut wrote clipboard");
}

async function verify(text, values) {
	const [item] = await navigator.clipboard.read();
	const plain = await (await item.getType("text/plain")).text();
	assertEqual(plain.replaceAll("\r\n", "\n"), text);
	const html = await (await item.getType("text/html")).text();
	const doc = new DOMParser().parseFromString(html, "text/html");
	assertEqual([...doc.querySelectorAll("table td")].map(td => td.textContent).join("|"), values);
}

describe("data grid copy", () => {
	afterEach(cleanup);

	it("does not copy an empty selection or an unloaded cell", async () => {
		const grid = await fixture({ rowCount: 100 });
		assertEqual(await grid.copySelection(), false);
		grid.navigation = "cell";
		assertEqual(await grid.copySelection(), false);
	});

	describe("Chromium clipboard", () => {
		beforeEach(async function () {
			if (!await executeServerCommand("grid-clipboard")) this.skip();
		});

		it("copies selected rows as formatted TSV and HTML in visible order", async () => {
			const grid = await fixture({ data: rows });
			grid.selectAll();
			await copyByKey(grid, "Control+KeyC");
			await verify("A & B\t$10\n<C>\t$25", "A & B|$10|<C>|$25");
		});

		it("copies only the active formatted cell even with rows selected", async () => {
			const grid = await fixture({ data: rows, navigation: "cell" });
			grid.selectAll();
			await sendKeys({ press: "End" });
			await copyByKey(grid, "Meta+KeyC");
			await verify("$10", "$10");
		});

		it("copies cached selected rows only and announces the limitation", async () => {
			const grid = await fixture({ rowCount: 100 });
			grid.setRows(30, rows, grid.epoch);
			grid.selectAll();
			grid.toggleAt(30);
			assert(await grid.copySelection());
			await verify("<C>\t$25", "<C>|$25");
			assertEqual(grid.shadowRoot.querySelector('[role="status"]').textContent, "Copied loaded rows only.");
		});
	});
});
