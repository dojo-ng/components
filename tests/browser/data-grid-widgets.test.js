import { sendKeys } from "@web/test-runner-commands";
import { html } from "lit";
import { mount, cleanup, make, assert, assertEqual, settleFrames } from "./helpers.js";
import { assertNoViolations } from "./a11y.js";
import "../../packages/data-grid/dist/index.js";
import { editPlugin } from "../../packages/data-grid-edit/dist/index.js";
import { actionButton, cellComponentsPlugin } from "../../packages/data-grid-cell-components/dist/index.js";

if (!globalThis.process) globalThis.process = { env: { NODE_ENV: "production" } };

const key = async press => { await sendKeys({ press }); await settleFrames(); };

describe("cell widgets", () => {
	afterEach(cleanup);
	async function fixture() {
		const action = actionButton("View", "view");
		const grid = await mount(make("dj-data-grid", {
			navigation: "cell",
			columns: [
				{ id: "actions", header: "Actions", render: (...args) => html`${action(...args)}<button>Save</button>` },
				{ id: "first", header: "First", editable: true },
				{ id: "last", header: "Last", editable: true },
			],
			plugins: [editPlugin(), cellComponentsPlugin()],
			data: [{ first: "Ada", last: "Lovelace" }],
		}));
		await settleFrames();
		grid.focus();
		return grid;
	}

	it("cycles widgets, lets buttons activate and returns to the cursor", async () => {
		const grid = await fixture();
		const root = grid.shadowRoot;
		let action;
		grid.addEventListener("dj-cell-action", e => { action = e.detail.action; });
		await key("Enter");
		assertEqual(root.activeElement?.localName, "dj-button");
		await key("Enter");
		assertEqual(action, "view");
		await key("Tab");
		assertEqual(root.activeElement.textContent, "Save");
		await key("Tab");
		assertEqual(root.activeElement.localName, "dj-button");
		await key("Shift+Tab");
		assertEqual(root.activeElement.textContent, "Save");
		await key("Escape");
		assert(root.activeElement === root.querySelector(".grid"));
		await key("F2");
		assertEqual(root.activeElement.localName, "dj-button");
		await assertNoViolations(grid);
	});

	it("edits the current column, traps Tab, cancels or commits and restores focus", async () => {
		const grid = await fixture();
		const root = grid.shadowRoot;
		const commits = [];
		grid.addEventListener("dj-cell-commit", e => commits.push(e.detail));
		await key("ArrowRight");
		await key("ArrowRight");
		await key("F2");
		const input = root.querySelector("dj-text-input");
		assert(input && root.activeElement === input);
		assertEqual(input.value, "Lovelace");
		await key("Tab");
		assert(root.activeElement === input);
		await key("Escape");
		assertEqual(commits.length, 0);
		assert(root.activeElement === root.querySelector(".grid"));
		await key("Enter");
		await assertNoViolations(grid);
		await key("Enter");
		assertEqual(commits.length, 1);
		assertEqual(commits[0].columnId, "last");
		assert(root.activeElement === root.querySelector(".grid"));
	});
});
