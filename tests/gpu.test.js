import { test } from "node:test";
import assert from "node:assert/strict";
import { StandaloneHost } from "../packages/gpu/dist/index.js";

test("standalone backend preference, recovery and coalescing", async (t) => {
	let frames = [],
		lose,
		devices = 0;
	const gpu = {
		getPreferredCanvasFormat: () => "rgba8unorm",
		requestAdapter: async () => ({
			requestDevice: async () => {
				devices++;
				return {
					lost: new Promise((resolve) => {
						lose = resolve;
					}),
				};
			},
		}),
	};
	Object.defineProperty(navigator, "gpu", { configurable: true, value: gpu });
	t.after(() => {
		delete navigator.gpu;
		delete globalThis.requestAnimationFrame;
		delete globalThis.cancelAnimationFrame;
	});
	globalThis.requestAnimationFrame = (fn) => frames.push(fn);
	globalThis.cancelAnimationFrame = () => {
		frames = [];
	};
	const canvas = Object.assign(new EventTarget(), {
		ownerDocument: { createElement: () => canvas },
		getContext: (name) =>
			name === "webgpu" ? { configure() {}, unconfigure() {} } : { viewport() {}, getExtension() {} },
	});
	const calls = [];
	const host = new StandaloneHost();
	const client = {
		canvas,
		backends: ["webgl2", "webgpu"],
		init: (r) => calls.push(r.backend),
		release: () => calls.push("release"),
		render: () => calls.push("draw"),
	};
	const a = host.attach(client);
	assert.equal(await a.ready, "webgl2");
	assert.equal(devices, 0);
	a.setVisible(false);
	frames.shift()(0);
	assert.deepEqual(calls, ["webgl2"]);
	a.setVisible(true);
	a.invalidate();
	a.invalidate();
	assert.equal(frames.length, 1);
	frames.shift()(1);
	assert.equal(frames.length, 0);
	a.setAnimating(true);
	frames.shift()(2);
	a.setAnimating(false);
	frames.shift()(3);
	canvas.dispatchEvent(new Event("webglcontextlost"));
	canvas.dispatchEvent(new Event("webglcontextrestored"));
	await new Promise((resolve) => setTimeout(resolve, 0));
	assert.deepEqual(calls, ["webgl2", "draw", "draw", "release", "webgl2"]);
	a.detach();
	const web = { ...client, backends: ["webgpu", "webgl2"] };
	const b = host.attach(web),
		c = host.attach(web);
	assert.deepEqual(await Promise.all([b.ready, c.ready]), ["webgpu", "webgpu"]);
	assert.equal(devices, 1);
	lose();
	await new Promise((resolve) => setTimeout(resolve, 0));
	assert.deepEqual(calls.slice(-4), ["release", "release", "webgpu", "webgpu"]);
	assert.equal(devices, 2);
	b.detach();
	c.detach();
	gpu.requestAdapter = async () => null;
	await assert.rejects(new StandaloneHost().attach({ ...client, backends: ["webgpu"] }).ready);
	assert.equal(await new StandaloneHost().attach(web).ready, "webgl2");
});
