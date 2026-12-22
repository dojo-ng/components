import test from "node:test";
import assert from "node:assert/strict";
import { UploadController, xhrUpload } from "@dojo-ng/upload";

const file = new File(["data"], "same.txt");

function setup(concurrency) {
	const calls = [];
	const controller = new UploadController((input, context) => {
		assert.equal(input, file);
		const task = Promise.withResolvers();
		calls.push({ ...task, ...context });
		return task.promise;
	}, { concurrency });
	return { controller, calls };
}

test("duplicate files settle independently, with three active by default", async () => {
	const { controller, calls } = setup();
	const [a, b, c, d] = Array.from({ length: 4 }, () => controller.add(file));
	assert.equal(calls.length, 3);
	assert.equal(d.state, "queued");
	calls[1].onProgress(40);
	assert.equal(b.percent, 40);
	assert.equal(a.percent, 0);
	calls[1].resolve("id");
	await Promise.resolve();
	assert.equal(b.response, "id");
	assert.equal(b.percent, 100);
	assert.equal(b.state, "done");
	assert.equal(d.state, "uploading");
	assert.equal(c.state, "uploading");
});

test("cancel skips queued work and ignores late results", async () => {
	const { controller, calls } = setup(1);
	const [a, b, c] = Array.from({ length: 3 }, () => controller.add(file));
	controller.cancel(b);
	controller.cancel(a);
	assert.ok(calls[0].signal.aborted);
	assert.equal(c.state, "uploading");
	calls[0].resolve("late");
	await Promise.resolve();
	assert.equal(a.state, "cancelled");
	assert.equal(b.state, "cancelled");
	assert.equal(calls.length, 2);
});

test("retry isolates progress and signal from the failed attempt", async () => {
	const { controller, calls } = setup(1);
	const entry = controller.add(file);
	calls[0].reject(new Error("offline"));
	await Promise.resolve();
	assert.equal(entry.state, "failed");
	assert.equal(entry.error.message, "offline");
	controller.retry(entry);
	assert.notEqual(calls[1].signal, calls[0].signal);
	calls[0].onProgress(80);
	assert.equal(entry.percent, 0);
	calls[1].resolve("ok");
	await Promise.resolve();
	assert.equal(entry.response, "ok");
	assert.equal(entry.error, undefined);
});

test("XHR reports progress, rejects errors and forwards abort", async t => {
	const previous = globalThis.XMLHttpRequest;
	t.after(() => {
		if (previous) globalThis.XMLHttpRequest = previous;
		else delete globalThis.XMLHttpRequest;
	});
	let xhr;
	globalThis.XMLHttpRequest = class {
		upload = {};
		open(method, url) {
			assert.equal(method, "PUT");
			assert.equal(url, "/files");
		}
		send(body) {
			assert.equal(body, file);
			xhr = this;
		}
		abort() {
			this.onabort();
			this.onloadend();
		}
	};
	const abort = new AbortController();
	let progress;
	const send = () => xhrUpload("/files", { method: "PUT" })(file, {
		signal: abort.signal, onProgress: value => { progress = value; },
	});
	const success = send();
	xhr.upload.onprogress({ lengthComputable: true, loaded: 1, total: 4 });
	assert.equal(progress, 25);
	xhr.status = 201;
	xhr.response = "id";
	xhr.onload();
	xhr.onloadend();
	assert.equal(await success, "id");
	const failure = send();
	xhr.status = 403;
	xhr.onload();
	xhr.onloadend();
	await assert.rejects(failure, /403/);
	const offline = send();
	xhr.onerror();
	xhr.onloadend();
	await assert.rejects(offline, /network/);
	const cancelled = send();
	abort.abort();
	await assert.rejects(cancelled, { name: "AbortError" });
	await assert.rejects(send(), { name: "AbortError" });
});
