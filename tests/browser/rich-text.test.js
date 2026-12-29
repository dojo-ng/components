// dj-rich-text, in a real browser: real contenteditable typing through Lexical (which needs a
// live selection — unreliable under happy-dom), toolbar actions that change the active format
// and the serialized DOM, the paste sanitizer's allowlist round-trip, form participation, and a
// caret-anchored mentions menu. Plus an axe pass. The editor renders in LIGHT DOM.
import { sendKeys } from "@web/test-runner-commands";
import { mount, cleanup, make, assert, assertEqual, settleFrames, until } from "./helpers.js";
import { assertNoViolations } from "./a11y.js";
import { sanitizeHtml, defaultPlugins } from "../../packages/rich-text/dist/index.js";
import { createMentionsPlugin } from "../../packages/rich-text-mentions/dist/index.js";
import { criticMarkupPlugin } from "../../packages/rich-text-criticmarkup/dist/index.js";

describe("dj-rich-text", () => {
	afterEach(cleanup);

	it("real typing updates the value and emits dj-change", async () => {
		const el = await mount(make("dj-rich-text", { label: "Body" }));
		await el.updateComplete;
		await settleFrames();
		let changes = 0;
		el.addEventListener("dj-change", () => changes++);

		el.focus();
		await sendKeys({ type: "Hello" });
		await el.updateComplete;
		await settleFrames();

		assert(el.value.includes("Hello"), `typed text should reach the value (got ${JSON.stringify(el.value)})`);
		assert(changes >= 1, "typing should emit dj-change");
	});

	it("the Bold toolbar button toggles the active format", async () => {
		const el = await mount(make("dj-rich-text", { label: "Body" }));
		await el.updateComplete;
		await settleFrames();
		// Establish a live caret first — toggling a format needs a selection to act on.
		el.focus();
		await sendKeys({ type: "x" });
		await el.updateComplete;
		await settleFrames();

		const bold = el.querySelector('[aria-label="Bold"]');
		assert(bold, "the default toolbar has a Bold control");
		bold.click();
		await el.updateComplete;
		await settleFrames();
		assertEqual(el.querySelector('[aria-label="Bold"]').getAttribute("aria-pressed"), "true", "Bold reads active after enabling it");
		el.querySelector('[aria-label="Bold"]').click();
		await el.updateComplete;
		await settleFrames();
		assertEqual(el.querySelector('[aria-label="Bold"]').getAttribute("aria-pressed"), "false", "Bold reads inactive after toggling it off");
	});

	it("typing with Bold enabled produces bold markup in the value", async () => {
		const el = await mount(make("dj-rich-text", { label: "Body" }));
		await el.updateComplete;
		await settleFrames();
		el.focus();

		el.querySelector('[aria-label="Bold"]').click();
		await el.updateComplete;
		await sendKeys({ type: "loud" });
		await el.updateComplete;
		await settleFrames();
		assert(/<(strong|b)\b/i.test(el.value), `bold text should serialize to a bold element (got ${JSON.stringify(el.value)})`);
		assert(el.value.includes("loud"), "the typed text is present");
	});

	it("the paste sanitizer drops scripts and handlers but keeps allowed markup", () => {
		const dirty = '<p onclick="steal()">keep <b>me</b><script>evil()</script></p>';
		const clean = sanitizeHtml(dirty);
		assert(!/script/i.test(clean), "a <script> is removed");
		assert(!/onclick/i.test(clean), "an inline event handler is stripped");
		assert(clean.includes("keep") && /<b>me<\/b>/i.test(clean), "allowed text and tags are preserved");
	});

	it("participates in a form under its name", async () => {
		const form = make("form");
		const el = make("dj-rich-text", { name: "body", label: "Body" });
		form.append(el);
		await mount(form);
		await el.updateComplete;
		await settleFrames();

		el.focus();
		await sendKeys({ type: "Ship it" });
		await el.updateComplete;
		await settleFrames();
		assert(new FormData(form).get("body").includes("Ship it"), "FormData carries the editor's HTML value");
	});

	it("a mentions plugin opens a caret-anchored menu after the trigger", async () => {
		const source = (q) =>
			Promise.resolve([{ id: "u1", label: "Alice" }, { id: "u2", label: "Amir" }].filter((u) => u.label.toLowerCase().includes(q.toLowerCase())));
		const el = make("dj-rich-text", { label: "Body" });
		el.plugins = [createMentionsPlugin({ source })];
		await mount(el);
		await el.updateComplete;
		await settleFrames();

		el.focus();
		await sendKeys({ type: "@a" });
		const popup = () => [...document.body.querySelectorAll("dj-popup")].find((p) => p.open);
		// dj-list renders its items in shadow DOM; read the resolved options, not light-DOM text.
		const labels = () => (popup()?.querySelector("dj-list")?.options ?? []).map((o) => o.label ?? o.value);
		// The menu opens first and its options follow, after the debounce (150ms) and the async source.
		await until(() => labels().length > 0, "typing the @ trigger opens the caret-anchored menu with options");
		assert(labels().some((l) => /Alice/.test(l)), `the menu lists the matching mention (got ${JSON.stringify(labels())})`);
	});

	it("has no serious or critical accessibility violations", async () => {
		const el = await mount(make("dj-rich-text", { label: "Body", name: "body" }));
		await el.updateComplete;
		await settleFrames();
		await assertNoViolations(el);
	});

	it("an icon-only toolbar item with no custom render() has no serious or critical violations", async () => {
		// The exact shape #renderItem produces for a plugin toolbar item with an aria-hidden icon and
		// a label but no custom render() -- the shape criticmarkup's toolbar had to work around before
		// Track A of rich-text-value-button-name-spec.md forwarded aria-label to the native button.
		const iconOnlyPlugin = {
			name: "icon-only-test-plugin",
			toolbar: [
				{
					id: "test-action",
					label: "Test action",
					icon: '<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18">'
						+ '<path d="M5 12h14" stroke="currentColor" stroke-width="2" fill="none"/></svg>',
					run: () => {},
				},
			],
		};
		const el = await mount(make("dj-rich-text", { label: "Body", plugins: [iconOnlyPlugin] }));
		await el.updateComplete;
		await settleFrames();
		await assertNoViolations(el);
	});

	it("default toolbar items carry hover text on the native button, not the host (CB12)", async () => {
		// The tooltip itself is browser chrome and no test can see it; what can be checked is that
		// the title sits on the element the pointer hovers, and that the name is still the label.
		const el = await mount(make("dj-rich-text", { label: "Body" }));
		await el.updateComplete;
		await settleFrames();
		const buttons = [...el.querySelectorAll(".dj-rt-toolbar dj-button")];
		assert(buttons.length > 0, "the default toolbar rendered");
		for (const b of buttons) {
			const label = b.getAttribute("aria-label");
			const native = b.shadowRoot.querySelector("button");
			assertEqual(native.getAttribute("title"), label, `${label}: title on the native button`);
			assertEqual(native.getAttribute("aria-label"), label, `${label}: accessible name unchanged`);
			assert(!b.hasAttribute("title"), `${label}: no title on the host`);
		}
	});

	it("a value set after the editor is built replaces the document", async () => {
		const el = await mount(make("dj-rich-text", { label: "Body" }));
		await el.updateComplete;
		await settleFrames();

		el.value = "<p>Seeded after build</p>";
		await el.updateComplete;
		await settleFrames();

		const editable = el.querySelector(".dj-rt-editable");
		assert(
			editable.textContent.includes("Seeded after build"),
			`the assigned value should reach the editable region (got ${JSON.stringify(editable.textContent)})`,
		);
		assert(el.value.includes("Seeded after build"), "and should round-trip back out through the serializer");
	});

	it("a value set after build replaces the existing content rather than appending to it", async () => {
		const el = await mount(make("dj-rich-text", { label: "Body" }));
		await el.updateComplete;
		await settleFrames();
		el.focus();
		await sendKeys({ type: "typed" });
		await el.updateComplete;
		await settleFrames();

		el.value = "<p>replacement</p>";
		await el.updateComplete;
		await settleFrames();

		const text = el.querySelector(".dj-rt-editable").textContent;
		assert(text.includes("replacement"), "the new value is in the document");
		assert(!text.includes("typed"), "the old content is replaced, not appended to");
	});

	it("typing is not disturbed by the editor writing its own value back", async () => {
		const el = await mount(make("dj-rich-text", { label: "Body" }));
		await el.updateComplete;
		await settleFrames();
		el.focus();
		await sendKeys({ type: "Hello" });
		await el.updateComplete;
		await settleFrames();
		await sendKeys({ type: " world" });
		await el.updateComplete;
		await settleFrames();

		const text = el.querySelector(".dj-rt-editable").textContent;
		assertEqual(
			text.trim(),
			"Hello world",
			"each keystroke lands after the last; re-applying value on every change would reset the caret",
		);
	});

	// A real consumer (NovelMaker) hosts the editor in a column narrower than its own toolbar
	// needs once several plugins each contribute a few items — `--nm-measure`'s 38rem reading
	// column plus the criticmarkup plugin's six items ran the last two off-screen with no way to
	// reach them short of widening the whole browser window. The toolbar itself has no width of
	// its own to change; what it owns is whether it clips (the bug) or wraps (the fix).
	it("the toolbar wraps onto more than one line rather than overflowing a narrow host", async () => {
		const el = await mount(
			make("dj-rich-text", { label: "Body", plugins: [...defaultPlugins, criticMarkupPlugin] }),
		);
		el.style.display = "block";
		el.style.width = "300px";
		await el.updateComplete;
		await settleFrames();

		const toolbar = el.querySelector(".dj-rt-toolbar");
		const items = [...toolbar.children].filter((c) => c.getBoundingClientRect().width > 0);
		assert(items.length > 4, "expected several toolbar items to test wrapping with");
		const tops = new Set(items.map((c) => Math.round(c.getBoundingClientRect().top)));
		assert(tops.size > 1, "a toolbar this narrow should wrap onto more than one row, not clip");
		assert(
			toolbar.scrollWidth <= toolbar.clientWidth + 1,
			`the toolbar itself should not need horizontal scroll once it can wrap (scrollWidth ${toolbar.scrollWidth} vs clientWidth ${toolbar.clientWidth})`,
		);
	});
});
