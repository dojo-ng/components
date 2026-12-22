// dj-file-input, in a real browser: the choose button is focusable, dropping a file adds
// it (and submits it in a form), removing clears it, and an axe pass. A real OS picker
// can't be scripted, so the drop path stands in for file selection — it runs the same
// #add pipeline the picker does.
import { mount, cleanup, make, assert, assertEqual, nextFrame } from "./helpers.js";
import { assertNoViolations } from "./a11y.js";
import "../../packages/file-input/dist/index.js";

import "../../packages/form/dist/index.js";
import { UploadController, xhrUpload } from "../../packages/upload/dist/index.js";

function drop(dropzone, files) {
	const ev = new Event("drop", { bubbles: true });
	Object.defineProperty(ev, "dataTransfer", { value: { files } });
	dropzone.dispatchEvent(ev);
}

function paste(el, files) {
	const ev = new Event("paste", { bubbles: true, composed: true, cancelable: true });
	Object.defineProperty(ev, "clipboardData", { value: { files } });
	el.dispatchEvent(ev);
}

describe("dj-file-input", () => {
	afterEach(cleanup);

	it("focuses the drop zone and exposes a focusable choose button", async () => {
		const el = await mount(make("dj-file-input", { label: "Attachment" }));
		await el.updateComplete;
		const zone = el.shadowRoot.querySelector("[part=dropzone]");
		assertEqual(zone.getAttribute("tabindex"), "0", "the drop zone is tabbable");
		el.focus();
		assert(el.shadowRoot.activeElement === zone, "focus lands on the drop zone (the paste surface)");
		// the choose button is still reachable and opens the picker
		const button = el.shadowRoot.querySelector("[part=button]");
		button.focus();
		assert(el.shadowRoot.activeElement === button, "the choose button is focusable");
	});

	it("pastes a file onto the focused drop zone", async () => {
		const el = await mount(make("dj-file-input", { name: "doc", label: "Attachment", multiple: true }));
		await el.updateComplete;
		el.focus(); // the drop zone
		let events = 0;
		el.addEventListener("dj-change", () => events++);
		paste(el, [new File(["img"], "shot.png", { type: "image/png" })]);
		await el.updateComplete;
		assertEqual(el.files.length, 1, "the pasted file is added");
		assertEqual(el.files[0].name, "shot.png", "the pasted file is the one on the clipboard");
		assertEqual(events, 1, "paste emits one dj-change");
	});

	it("dropping a file selects it, emits dj-change, and submits it", async () => {
		const form = make("form");
		const el = make("dj-file-input", { name: "doc", label: "Attachment" });
		form.append(el);
		await mount(form);
		await el.updateComplete;

		let events = 0;
		el.addEventListener("dj-change", () => events++);
		const file = new File(["hi"], "note.txt", { type: "text/plain" });
		drop(el.shadowRoot.querySelector("[part=dropzone]"), [file]);
		await el.updateComplete;

		assertEqual(el.files.length, 1, "the dropped file is selected");
		assertEqual(el.files[0].name, "note.txt", "the selected file is the one dropped");
		assertEqual(events, 1, "selection emits one dj-change");
		const submitted = new FormData(form).get("doc");
		assert(submitted instanceof File && submitted.name === "note.txt", "the file is submitted under its name");
	});

	it("removing a file clears the selection", async () => {
		const el = await mount(make("dj-file-input", { name: "doc", label: "Attachment" }));
		await el.updateComplete;
		drop(el.shadowRoot.querySelector("[part=dropzone]"), [new File(["hi"], "a.txt")]);
		await el.updateComplete;
		el.shadowRoot.querySelector("[part=remove]").click();
		await el.updateComplete;
		assertEqual(el.files.length, 0, "removing empties the selection");
	});

	it("has no serious or critical accessibility violations", async () => {
		const el = await mount(make("dj-file-input", { label: "Attachment", name: "doc" }));
		await el.updateComplete;
		await assertNoViolations(el);
	});
});

describe("dj-file-input uploads", () => {
	afterEach(cleanup);
	const file = () => new File(["data"], "a.txt");
	async function setup(tag = "form", options = {}) {
		const calls = [];
		const uploadController = new UploadController((file, context) => new Promise((resolve, reject) => {
			calls.push({ file, ...context, resolve, reject });
		}), { concurrency: 2 });
		const form = make(tag);
		const el = make("dj-file-input", { name: "doc", multiple: true, uploadController, ...options });
		form.append(el);
		await mount(form);
		await el.updateComplete;
		const find = selector => el.shadowRoot.querySelector(selector);
		return { form, el, calls, find };
	}

	for (const tag of ["form", "dj-form"]) {
		for (const multiple of [false, true]) {
			it(`${tag} validates and submits ${multiple ? "ordered IDs" : "one ID"} and resets`, async () => {
				const { form, el, calls } = await setup(tag, { multiple, valueFrom: "response", required: true });
				let result;
				form.addEventListener("dj-submit", e => { result = e.detail.data.doc; });
				form.addEventListener("submit", e => {
					e.preventDefault();
					const data = new FormData(form);
					result = multiple ? data.getAll("doc") : data.get("doc");
				});
				const submit = () => tag === "form" ? form.requestSubmit() : form.submit();
				el.addFiles([file(), file()]);
				assertEqual(el.validationMessage, "Uploads still in progress");
				submit();
				assertEqual(result, undefined);
				if (multiple) calls[1].resolve("second");
				await Promise.resolve();
				assert(el.validity.customError);
				calls[0].resolve({ id: 0 });
				await Promise.resolve();
				assert(el.checkValidity());
				submit();
				assertEqual(JSON.stringify(result), JSON.stringify(multiple ? ["0", "second"] : "0"));
				form.reset();
				assert(el.validity.valueMissing);
				assertEqual(el.submissionValues.length, 0);
				if (tag === "form") assert(!new FormData(form).has("doc"));
			});
		}
	}

	it("keeps file values by default and cancels waiting work before reset", async () => {
		const { el, calls, form } = await setup();
		el.addFiles([file(), file(), file(), file()]);
		await el.updateComplete;
		assertEqual(calls.length, 2);
		assertEqual(el.shadowRoot.querySelectorAll("[part~=queued]").length, 2);
		form.reset();
		assertEqual(calls.length, 2);
		assert(calls.every(call => call.signal.aborted));
		el.addFiles([file()]);
		calls[2].resolve("unused");
		await Promise.resolve();
		assert(new FormData(form).get("doc") instanceof File);
	});

	it("announces milestones and completion, keeps duplicate rows independent and restores focus", async () => {
		const { el, calls, find } = await setup("form", { valueFrom: "response" });
		drop(find("[part=dropzone]"), [file()]);
		el.focus();
		paste(el, [file()]);
		await el.updateComplete;
		const live = find("[aria-live=polite]");
		for (const value of [25, 38, 50, 75, 100]) {
			calls[0].onProgress(value);
			await el.updateComplete;
			assertEqual(find("dj-progress").value, value);
			assertEqual(live.textContent, "a.txt, " + Math.min(75, Math.floor(value / 25) * 25) + "%");
		}
		await assertNoViolations(el);
		calls[0].reject(new Error("failed"));
		await Promise.resolve();
		await el.updateComplete;
		assertEqual(live.textContent, "a.txt, Upload failed");
		find("[part=retry]").click();
		await el.updateComplete;
		assertEqual(calls.length, 3);
		calls[2].resolve("ok");
		await Promise.resolve();
		await el.updateComplete;
		assertEqual(live.textContent, "a.txt, Uploaded");
		const cancel = find("[part=cancel]");
		cancel.focus();
		cancel.click();
		await el.updateComplete;
		assert(calls[1].signal.aborted);
		assert(el.validity.customError);
		assertEqual(el.shadowRoot.activeElement, find("li:last-child [part=remove]"));
		find("li:last-child [part=remove]").click();
		await el.updateComplete;
		assert(el.checkValidity());
		assertEqual(el.shadowRoot.activeElement, find("[part=remove]"));
	});

	it("picker replacement aborts the previous request and retains size errors through settlement", async () => {
		const { el, calls, find } = await setup("form", { multiple: false, maxSize: 4, valueFrom: "response" });
		const picker = find("input");
		Object.defineProperty(picker, "files", { value: [file()] });
		picker.dispatchEvent(new Event("change"));
		el.addFiles([file()]);
		assert(calls[0].signal.aborted);
		el.addFiles([new File(["12345"], "large")]);
		calls[1].resolve({});
		await Promise.resolve();
		assert(el.validationMessage.includes("large"));
		el.addFiles([]);
		assert(el.validity.customError);
		el.clear();
		assert(el.checkValidity());
	});

	it("switches controllers, disables actions and keeps focus when an upload finishes", async () => {
		const { el, calls, find } = await setup();
		el.addFiles([file()]);
		let finish;
		el.uploadController = new UploadController(() => new Promise(resolve => { finish = resolve; }));
		el.disabled = true;
		await el.updateComplete;
		assert(calls[0].signal.aborted);
		assert(find("[part=cancel]").disabled);
		find("[part=cancel]").click();
		assert(find("dj-progress"));
		el.disabled = false;
		// Reflecting disabled also triggers the native formDisabledCallback and a second render.
		await nextFrame();
		assert(!find("[part=cancel]").disabled, "cancel re-enabled");
		find("[part=cancel]").focus();
		assert(el.shadowRoot.activeElement === find("[part=cancel]"), "cancel receives focus after re-enabling");
		finish("done");
		await Promise.resolve();
		await el.updateComplete;
		assert(el.shadowRoot.activeElement === find("[part=remove]"), "completion moves focus to remove");
		el.uploadController = undefined;
		await el.updateComplete;
		assert(!find("[part~=status]"));
		assertEqual(el.files.length, 1);
	});

	it("collects repeated file values in dj-form with no controller", async () => {
		const { form, el } = await setup("dj-form", { uploadController: undefined });
		const files = [file(), file()];
		el.addFiles(files);
		let data;
		form.addEventListener("dj-submit", event => { data = event.detail.data; });
		assert(form.submit());
		assertEqual(data.doc.length, 2);
		assertEqual(data.doc[1], files[1]);
	});

	it("retries a real HTTP error and cancels a delayed XHR", async () => {
		let attempt = 0;
		const controller = new UploadController((file, context) =>
			xhrUpload(attempt++ ? "/__test/upload" : "/__test/upload?fail=1", { responseType: "json" })(file, context));
		const { el, find } = await setup("form", { uploadController: controller, valueFrom: "response" });
		const settled = () => new Promise(resolve => {
			function check() {
				if (el.validationMessage === "Uploads still in progress") return;
				controller.removeEventListener("change", check);
				resolve();
			}
			controller.addEventListener("change", check);
		});
		el.addFiles([file()]);
		await settled();
		await el.updateComplete;
		assert(el.validity.customError);
		find("[part=retry]").click();
		await settled();
		await el.updateComplete;
		assertEqual(el.submissionValues[0], "4");
		el.addFiles([file()]);
		await el.updateComplete;
		find("[part=cancel]").click();
		await el.updateComplete;
		assert(find("[part~=cancelled]"));
	});
});
