import type { GpuHost, GpuClient, GpuAttachment, GpuResources, GpuBackend } from "./protocol.js";

interface Entry {
	client: GpuClient;
	resources?: GpuResources;
	active: boolean;
	visible: boolean;
	dirty: boolean;
	animating: boolean;
	last?: number;
	generation: number;
	events: AbortController;
}

/** One clock per host, one WebGL context per canvas and one lazy WebGPU device. */
export class StandaloneHost implements GpuHost {
	readonly protocol = 1;
	readonly kind = "standalone";
	private entries = new Set<Entry>();
	private frame?: number;
	private device?: Promise<GPUDevice>;
	private warned = false;
	private webglAvailable?: boolean;

	supports(name: string) {
		return name === "shared-device";
	}

	attach(client: GpuClient): GpuAttachment {
		const entry: Entry = {
			client,
			active: false,
			visible: true,
			dirty: true,
			animating: false,
			generation: 0,
			events: new AbortController(),
		};
		this.entries.add(entry);
		const detach = () => {
			if (!this.entries.delete(entry)) return;
			entry.events.abort();
			this.release(entry);
			if (!this.entries.size && this.frame !== undefined) {
				cancelAnimationFrame(this.frame);
				this.frame = undefined;
			}
		};
		return {
			ready: this.connect(entry).catch((error) => {
				detach();
				throw error;
			}),
			invalidate: () => {
				entry.dirty = true;
				this.schedule();
			},
			setAnimating: (on) => {
				entry.animating = on;
				this.schedule();
			},
			setVisible: (on) => {
				entry.visible = on;
				if (!on) entry.last = undefined;
				this.schedule();
			},
			detach,
		};
	}

	private requestDevice() {
		if (!this.device) {
			const request = (async () => {
				const adapter = await navigator.gpu?.requestAdapter();
				if (!adapter) throw new Error("No WebGPU adapter");
				const device = await adapter.requestDevice();
				void device.lost.then(() => {
					if (this.device !== request) return;
					this.device = undefined;
					const affected = [...this.entries].filter((e) => e.resources?.backend === "webgpu");
					for (const e of affected) this.release(e);
					for (const e of affected) this.restore(e);
				});
				return device;
			})();
			this.device = request;
			void request.catch(() => {
				if (this.device === request) this.device = undefined;
			});
		}
		return this.device;
	}

	private async connect(e: Entry): Promise<GpuBackend> {
		const { client } = e;
		const { canvas } = client;
		for (const backend of client.backends) {
			if (!this.entries.has(e)) break;
			if (backend === "webgpu") {
				const device = await this.requestDevice().catch(() => undefined);
				if (!device || !this.entries.has(e)) continue;
				const context = canvas.getContext("webgpu") as GPUCanvasContext | null;
				if (!context) continue;
				const format = navigator.gpu.getPreferredCanvasFormat();
				context.configure({ device, format, alphaMode: "premultiplied" });
				e.resources = { backend, device, context, format };
			} else {
				if (this.webglAvailable === undefined) {
					const probe = canvas.ownerDocument.createElement("canvas").getContext("webgl2");
					this.webglAvailable = !!probe;
					probe?.getExtension("WEBGL_lose_context")?.loseContext();
				}
				if (!this.webglAvailable) continue;
				const gl = canvas.getContext("webgl2");
				if (!gl) continue;
				const options = { signal: e.events.signal };
				canvas.addEventListener(
					"webglcontextlost",
					(event) => {
						event.preventDefault();
						this.release(e);
					},
					options
				);
				canvas.addEventListener("webglcontextrestored", () => this.restore(e), options);
				e.resources = { backend, gl, viewport: [0, 0, canvas.width, canvas.height] };
				if (!this.warned && [...this.entries].filter((x) => x.resources?.backend === "webgl2").length > 8) {
					this.warned = true;
					console.warn("More than 8 WebGL contexts. Call installGpuHost() to share one context.");
				}
			}
			await this.initialize(e);
			return backend;
		}
		throw new Error("No requested GPU backend available");
	}

	private async initialize(e: Entry) {
		const generation = ++e.generation;
		await e.client.init(e.resources!);
		if (generation !== e.generation) return;
		e.active = e.dirty = true;
		this.schedule();
	}

	private release(e: Entry) {
		e.generation++;
		e.active = false;
		e.last = undefined;
		if (!e.resources) return;
		e.client.release();
		if (e.resources.backend === "webgpu") e.resources.context.unconfigure();
		e.resources = undefined;
	}

	private restore(e: Entry) {
		if (!this.entries.has(e)) return;
		e.events.abort();
		e.events = new AbortController();
		void this.connect(e).catch((error) => {
			this.release(e);
			e.client.canvas.dispatchEvent(new CustomEvent("dj-gpu-error", { detail: { reason: String(error) } }));
		});
	}

	private drawable(e: Entry) {
		return e.active && e.visible && (e.dirty || e.animating);
	}

	private schedule() {
		if (this.frame !== undefined || ![...this.entries].some((e) => this.drawable(e))) return;
		this.frame = requestAnimationFrame((time) => {
			this.frame = undefined;
			for (const e of this.entries) {
				if (!this.drawable(e)) continue;
				const { width, height } = e.client.canvas;
				const resources = e.resources!;
				if (resources.backend === "webgl2") {
					resources.viewport = [0, 0, width, height];
					resources.gl.viewport(...resources.viewport);
				}
				e.dirty = false;
				e.client.render({ time, delta: time - (e.last ?? time), width, height, resources });
				e.last = time;
			}
			this.schedule();
		});
	}
}
export const standaloneHost = new StandaloneHost();
