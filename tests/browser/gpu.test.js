import { emulateMedia } from "@web/test-runner-commands";
import "./gpu-fixture.js";
import { assert, assertEqual } from "./helpers.js";
import { assertNoViolations } from "./a11y.js";
import { StandaloneHost, gpuHostKey } from "../../packages/gpu/dist/index.js";

describe("GPU controller", () => {
	let el;
	beforeEach(() => {
		el = document.createElement("dj-gpu-test");
	});
	afterEach(() => el.remove());
	it("reads WebGL pixels, resizes, preserves moves and detaches", async () => {
		document.body.append(el);
		await settleFrames(8);
		assertEqual(el.pixel, 255);
		el.color = 0;
		el.style.width = "56px";
		await settleFrames(6);
		assertEqual(el.pixel, 0);
		assertEqual(el.gpu.canvas.width, Math.round(56 * Math.min(devicePixelRatio, 2)));
		el.maxPixelRatio = 1;
		await settleFrames(3);
		assertEqual(el.gpu.canvas.width, 56);
		document.body.prepend(el);
		await settleFrames(3);
		assertEqual(el.inits, 1);
		await assertNoViolations(el);
		el.style.position = "absolute";
		el.style.top = "300vh";
		await settleFrames(5);
		const count = el.draws;
		el.gpu.setAnimating(true);
		await settleFrames(4);
		assertEqual(el.draws, count);
		el.remove();
		await Promise.resolve();
		assertEqual(el.releases, 1);
	});
	it("limits continuous motion to one redraw", async () => {
		await emulateMedia({ reducedMotion: "reduce" });
		try {
			document.body.append(el);
			await settleFrames(8);
			const before = el.draws;
			el.gpu.setAnimating(true);
			await settleFrames(6);
			assertEqual(el.draws, before + 1);
		} finally {
			await emulateMedia({ reducedMotion: "no-preference" });
		}
	});
	it("exposes fallback and reason", async () => {
		el.addEventListener("context-request", (event) => {
			if (event.context === gpuHostKey)
				event.callback({
					protocol: 1,
					attach() {
						throw Error("unavailable");
					},
				});
		});
		let reason;
		el.addEventListener("dj-gpu-error", (e) => (reason = e.detail.reason));
		document.body.append(el);
		await settleFrames(3);
		assert(reason.includes("unavailable"));
		assertEqual(el.getAttribute("gpu-state"), "unsupported");
		assert(!el.shadowRoot.querySelector('slot[name="fallback"]').hidden);
	});
	it("reads a WebGPU canvas copy", async function () {
		if (!(await navigator.gpu?.requestAdapter())) {
			console.warn("SKIP WebGPU readback: no adapter", navigator.userAgent);
			if (/Chrome/.test(navigator.userAgent)) throw Error("Chromium requires WebGPU");
			this.skip();
		}
		const canvas = document.createElement("canvas");
		const host = new StandaloneHost();
		let attachment;
		try {
			const pixel = await new Promise((resolve, reject) => {
				attachment = host.attach({
					canvas,
					backends: ["webgpu"],
					init({ context, device, format }) {
						context.configure({
							device,
							format,
							usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.COPY_SRC,
						});
					},
					release() {},
					render({ resources: { device, context } }) {
						const texture = context.getCurrentTexture();
						const buffer = device.createBuffer({
							size: 256,
							usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ,
						});
						const encoder = device.createCommandEncoder();
						const pass = encoder.beginRenderPass({
							colorAttachments: [
								{ view: texture.createView(), clearValue: [0, 1, 0, 1], loadOp: "clear", storeOp: "store" },
							],
						});
						pass.end();
						encoder.copyTextureToBuffer({ texture }, { buffer, bytesPerRow: 256 }, [1, 1]);
						device.queue.submit([encoder.finish()]);
						buffer.mapAsync(GPUMapMode.READ).then(() => {
							const data = new Uint8Array(buffer.getMappedRange());
							resolve(data[1]);
							buffer.destroy();
						}, reject);
					},
				});
				attachment.ready.catch(reject);
			});
			assertEqual(pixel, 255);
		} finally {
			attachment?.detach();
		}
	});
});
async function settleFrames(n) {
	while (n-- > 0) await new Promise((r) => requestAnimationFrame(r));
}

import { installGpuHost } from "/gpu-host-fixture.js";
describe("GPU host integration", () => {
	let installation, root;
	beforeEach(function () {
		if (!installGpuHost) {
			console.warn("SKIP shared checks: build sibling framework/gpu-host");
			this.skip();
		}
		root = document.createElement("div");
		document.body.append(root);
	});
	afterEach(() => {
		root?.remove();
		installation?.uninstall();
	});
	const populate = (count) =>
		Array.from({ length: count }, (_, i) => {
			const el = document.createElement("dj-gpu-test");
			el.color = (i + 1) / 255;
			root.append(el);
			return el;
		});
	it("migrates five clients in both directions only on announcement", async () => {
		let errors = 0;
		root.addEventListener("dj-gpu-error", () => errors++);
		const items = populate(5);
		await settleFrames(8);
		const block = (event) => event.stopPropagation();
		root.addEventListener("context-provider", block);
		installation = installGpuHost({ root });
		await settleFrames(2);
		for (const el of items) assertEqual(el.gpu.host.kind, "standalone");
		root.removeEventListener("context-provider", block);
		root.dispatchEvent(
			Object.assign(new Event("context-provider", { bubbles: true }), { context: gpuHostKey })
		);
		await settleFrames(6);
		for (const [i, el] of items.entries()) {
			assertEqual(el.gpu.host.kind, "shared");
			assertEqual(el.releases, 1);
			assertEqual(el.inits, 2);
			assertEqual(el.pixel, i + 1);
		}
		installation.uninstall();
		await settleFrames(6);
		for (const el of items) assertEqual(el.gpu.host.kind, "standalone");
		assertEqual(errors, 0);
	});
	it("keeps chart pixels after immediate install and uninstall", async () => {
		const chart = document.createElement("dj-chart");
		chart.style.cssText = "width:420px;height:300px";
		Object.assign(chart, {
			renderer: "gpu",
			type: "line",
			categoryKey: "x",
			data: [
				{ x: "a", v: 1 },
				{ x: "b", v: 5 },
				{ x: "c", v: 2 },
			],
			series: [{ key: "v", label: "Visits", color: "red" }],
		});
		// Sample in the render callback, before the browser discards the back
		// buffer. The nearer shared provider intercepts requests while installed.
		const standalone = new StandaloneHost();
		const painted = new Set();
		const observer = {
			protocol: 1,
			attach(client) {
				return standalone.attach({
					...client,
					render(frame) {
						client.render(frame);
						const copy = document.createElement("canvas");
						copy.width = frame.width;
						copy.height = frame.height;
						const ctx = copy.getContext("2d");
						ctx.drawImage(client.canvas, 0, 0);
						const data = ctx.getImageData(0, 0, copy.width, copy.height).data;
						if (data.some((v, i) => i % 4 === 0 && v > 200 && data[i + 3] > 128)) painted.add(client.canvas);
					},
				});
			},
		};
		const answer = (event) => {
			if (event.target === chart && event.context === gpuHostKey) event.callback(observer);
		};
		document.addEventListener("context-request", answer);
		const sample = async () => {
			for (let i = 0; i < 60; i++) {
				await settleFrames(1);
				const canvas = chart.shadowRoot.querySelector("canvas");
				if (painted.has(canvas)) return canvas;
			}
			throw Error("No red series pixels on the current chart canvas");
		};
		try {
			root.append(chart);
			const before = await sample();
			installation = installGpuHost({ root });
			installation.uninstall();
			assert((await sample()) !== before);
			assertEqual(chart.getAttribute("gpu-state"), "ready");
		} finally {
			document.removeEventListener("context-request", answer);
		}
	});
	it("copies forty distinct pixels from one shared context", async () => {
		installation = installGpuHost({ root });
		const items = populate(40);
		await settleFrames(12);
		const ctx = document.createElement("canvas").getContext("2d");
		for (const [i, el] of items.entries()) {
			ctx.drawImage(el.gpu.canvas, 0, 0);
			assertEqual(ctx.getImageData(0, 0, 1, 1).data[0], i + 1);
		}
	});
	it("hits the standalone context limit in Chromium", async function () {
		if (!/Chrome/.test(navigator.userAgent)) this.skip();
		const items = populate(40);
		await settleFrames(10);
		assert(items.some((el) => el.releases > 0 || el.getAttribute("gpu-state") === "unsupported"));
	});
});

import "../../packages/chart/dist/index.js";
describe("dj-chart GPU marks", () => {
	for (const backend of ["webgl2", "webgpu"])
		for (const [type, color] of [
			["line", "#ff0000"],
			["scatter", "rgb(255,0,0)"],
			["line", "oklch(62.8% 0.2577 29.23)"],
			["scatter", "color(display-p3 1 0 0)"],
			["line", "color-mix(in oklch, red 95%, black)"],
		]) {
			it(`reads ${color} ${type} pixels from ${backend}`, async function () {
				if (backend === "webgpu" && !(await navigator.gpu?.requestAdapter())) {
					console.warn("SKIP chart WebGPU: no adapter");
					this.skip();
				}
				const chart = document.createElement("dj-chart");
				chart.style.cssText = "width:420px;height:300px";
				Object.assign(chart, {
					renderer: "gpu",
					type,
					data: [
						{ x: 1, v: 1 },
						{ x: 2, v: 3 },
						{ x: 3, v: 2 },
					],
					label: "Visits",
					xKey: "x",
					categoryKey: "x",
					series: [{ key: "v", label: "Visits", color }],
				});
				let found = false;
				const host = new StandaloneHost();
				chart.addEventListener("context-request", (event) => {
					if (event.context !== gpuHostKey) return;
					event.callback({
						protocol: 1,
						attach(client) {
							return host.attach({
								...client,
								backends: [backend],
								render(frame) {
									client.render(frame);
									const { width, height } = frame;
									const copy = document.createElement("canvas");
									copy.width = width;
									copy.height = height;
									const ctx = copy.getContext("2d");
									ctx.drawImage(client.canvas, 0, 0);
									const data = ctx.getImageData(0, 0, width, height).data;
									found = data.some((v, i) => i % 4 === 0 && v > 200 && data[i + 3] > 128);
								},
							});
						},
					});
				});
				document.body.append(chart);
				try {
					for (let i = 0; i < 60 && !found; i++) await settleFrames(1);
					assertEqual(chart.getAttribute("gpu-state"), "ready");
					assert(found, "expected a red series mark");
					assert(chart.shadowRoot.querySelector("table"));
				} finally {
					chart.remove();
				}
			});
		}
});
