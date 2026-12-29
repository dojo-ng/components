/** Shared context identity across independently bundled providers and clients. */
export const gpuHostKey = Symbol.for("dj.gpu-host");

export type GpuBackend = "webgpu" | "webgl2";

export type GpuResources = (
	| { backend: "webgpu"; device: GPUDevice; context: GPUCanvasContext; format: GPUTextureFormat }
	| { backend: "webgl2"; gl: WebGL2RenderingContext; viewport: readonly [number, number, number, number] }
) & { cache?: Map<string, unknown> };

export interface GpuFrame {
	readonly time: number;
	readonly delta: number;
	/** Canvas dimensions in device pixels. */
	readonly width: number;
	readonly height: number;
	readonly resources: GpuResources;
}
export interface GpuHost {
	readonly protocol: 1;
	readonly kind: "standalone" | "shared";
	attach(client: GpuClient): GpuAttachment;
	supports(capability: string): boolean;
}

export interface GpuClient {
	readonly canvas: HTMLCanvasElement;
	readonly backends: readonly GpuBackend[]; // in order of preference
	init(gpu: GpuResources): void | Promise<void>; // upload buffers, textures, pipelines
	render(frame: GpuFrame): void;
	release(): void; // free what init made; called on detach and on loss
}

export interface GpuAttachment {
	readonly ready: Promise<GpuBackend>; // rejects if no listed backend is available
	invalidate(): void; // mark dirty; drawn on the next frame
	setAnimating(on: boolean): void; // draw every frame while on
	setVisible(on: boolean): void;
	detach(): void;
}
