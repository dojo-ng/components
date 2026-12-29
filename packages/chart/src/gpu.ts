import type { GpuFrame, GpuResources } from "@dojo-ng/gpu/protocol";
import type { CanvasMark } from "./core.js";

// Computed styles can preserve OKLCH, Display P3 or other color spaces.
// Convert through the browser's sRGB canvas instead of parsing channel units.
const samplers = new WeakMap<Document, CanvasRenderingContext2D>();
function rgba(host: HTMLElement, color: string) {
	const doc = host.ownerDocument;
	let ctx = samplers.get(doc);
	if (!ctx) {
		const pixel = doc.createElement("canvas");
		pixel.width = pixel.height = 1;
		ctx = pixel.getContext("2d", { willReadFrequently: true })!;
		samplers.set(doc, ctx);
	}
	ctx.clearRect(0, 0, 1, 1);
	ctx.fillStyle = color;
	ctx.fillRect(0, 0, 1, 1);
	return ctx.getImageData(0, 0, 1, 1).data;
}

// Both backends consume the same triangles. Local coordinates mask the corners
// of scatter squares. Line vertices use the origin so their entire quad draws.
function geometry(host: HTMLElement, marks: CanvasMark[], width: number, height: number) {
	const data = new Float32Array(marks.reduce((n, m) => n + m.points.length * 48, 0));
	let offset = 0;
	const swatch = document.createElement("span");
	host.shadowRoot!.append(swatch);
	try {
		for (const mark of marks) {
			swatch.style.color = "";
			swatch.style.color = mark.color;
			const [r, g, b, alpha] = rgba(host, getComputedStyle(swatch).color);
			const a = alpha / 255;
			const vertex = (x: number, y: number, u = 0, v = 0) => {
				data[offset++] = (2 * x) / width - 1;
				data[offset++] = 1 - (2 * y) / height;
				data[offset++] = u;
				data[offset++] = v;
				data[offset++] = (r * a) / 255;
				data[offset++] = (g * a) / 255;
				data[offset++] = (b * a) / 255;
				data[offset++] = a;
			};
			for (let i = 0; i < mark.points.length; i++) {
				const { x, y, r: radius = 4 } = mark.points[i];
				if (mark.type === "scatter") {
					vertex(x - radius, y - radius, -1, -1);
					vertex(x + radius, y - radius, 1, -1);
					vertex(x - radius, y + radius, -1, 1);
					vertex(x - radius, y + radius, -1, 1);
					vertex(x + radius, y - radius, 1, -1);
					vertex(x + radius, y + radius, 1, 1);
				} else if (i) {
					const p = mark.points[i - 1];
					const length = Math.hypot(x - p.x, y - p.y);
					if (!length) continue;
					const dx = (y - p.y) / length,
						dy = (p.x - x) / length;
					vertex(p.x - dx, p.y - dy);
					vertex(p.x + dx, p.y + dy);
					vertex(x - dx, y - dy);
					vertex(x - dx, y - dy);
					vertex(p.x + dx, p.y + dy);
					vertex(x + dx, y + dy);
				}
			}
		}
		return data.subarray(0, offset);
	} finally {
		swatch.remove();
	}
}

function program(gl: WebGL2RenderingContext) {
	const result = gl.createProgram()!;
	const compile = (type: number, code: string) => {
		const shader = gl.createShader(type)!;
		gl.shaderSource(shader, code);
		gl.compileShader(shader);
		gl.attachShader(result, shader);
		gl.deleteShader(shader);
	};
	compile(
		gl.VERTEX_SHADER,
		`#version 300 es
    layout(location=0) in vec4 position;
    layout(location=1) in vec4 color;
    out vec2 local; out vec4 tint;
    void main(){ gl_Position=vec4(position.xy,0.,1.); local=position.zw; tint=color; }`
	);
	compile(
		gl.FRAGMENT_SHADER,
		`#version 300 es
    precision highp float;
    in vec2 local; in vec4 tint; out vec4 pixel;
    void main(){ if(dot(local,local)>1.) discard; pixel=tint; }`
	);
	gl.linkProgram(result);
	if (!gl.getProgramParameter(result, gl.LINK_STATUS))
		throw Error(gl.getProgramInfoLog(result) ?? "Chart shader failed");
	return result;
}

function pipeline(device: GPUDevice, format: GPUTextureFormat) {
	const module = device.createShaderModule({
		code: `
    struct Vertex { @builtin(position) pos: vec4f, @location(0) uv: vec2f, @location(1) color: vec4f }
    @vertex fn vs(@location(0) p:vec4f,@location(1) c:vec4f) -> Vertex {
      return Vertex(vec4f(p.xy,0,1),p.zw,c);
    }
    @fragment fn fs(v:Vertex) -> @location(0) vec4f {
      if(dot(v.uv,v.uv)>1.0){discard;} return v.color;
    }`,
	});
	return device.createRenderPipeline({
		layout: "auto",
		vertex: {
			module,
			entryPoint: "vs",
			buffers: [
				{
					arrayStride: 32,
					attributes: [
						{ shaderLocation: 0, format: "float32x4", offset: 0 },
						{ shaderLocation: 1, format: "float32x4", offset: 16 },
					],
				},
			],
		},
		fragment: { module, entryPoint: "fs", targets: [{ format }] },
	});
}

export class ChartGpu {
	private draw?: (vertices: Float32Array) => void;
	private free?: () => void;
	init(resources: GpuResources) {
		if (resources.backend === "webgl2") {
			const { gl, cache } = resources;
			const key = "dj-chart:webgl2:v1";
			const shader = (cache?.get(key) as WebGLProgram | undefined) ?? program(gl);
			cache?.set(key, shader);
			const buffer = gl.createBuffer();
			const vao = gl.createVertexArray();
			gl.bindVertexArray(vao);
			gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
			for (const index of [0, 1]) {
				gl.enableVertexAttribArray(index);
				gl.vertexAttribPointer(index, 4, gl.FLOAT, false, 32, index * 16);
			}
			gl.bindVertexArray(null);
			this.draw = (data) => {
				gl.disable(gl.SCISSOR_TEST);
				gl.disable(gl.DEPTH_TEST);
				gl.disable(gl.CULL_FACE);
				gl.disable(gl.BLEND);
				gl.clearColor(0, 0, 0, 0);
				gl.clear(gl.COLOR_BUFFER_BIT);
				gl.useProgram(shader);
				gl.bindVertexArray(vao);
				gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
				gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
				gl.drawArrays(gl.TRIANGLES, 0, data.length / 8);
				gl.bindVertexArray(null);
			};
			this.free = () => {
				gl.deleteVertexArray(vao);
				gl.deleteBuffer(buffer);
				if (!cache) gl.deleteProgram(shader);
			};
		} else {
			const { device, context, format, cache } = resources;
			const key = "dj-chart:webgpu:v1:" + format;
			const renderer = (cache?.get(key) as GPURenderPipeline | undefined) ?? pipeline(device, format);
			cache?.set(key, renderer);
			let buffer: GPUBuffer | undefined;
			this.draw = (data) => {
				if (!buffer || buffer.size < data.byteLength) {
					buffer?.destroy();
					// GPUBufferUsage.VERTEX | COPY_DST
					buffer = device.createBuffer({ size: Math.max(32, data.byteLength), usage: 0x20 | 0x08 });
				}
				if (data.length) device.queue.writeBuffer(buffer, 0, data.buffer as ArrayBuffer, 0, data.byteLength);
				const encoder = device.createCommandEncoder();
				const pass = encoder.beginRenderPass({
					colorAttachments: [
						{
							view: context.getCurrentTexture().createView(),
							clearValue: [0, 0, 0, 0],
							loadOp: "clear",
							storeOp: "store",
						},
					],
				});
				pass.setPipeline(renderer);
				pass.setVertexBuffer(0, buffer);
				pass.draw(data.length / 8);
				pass.end();
				device.queue.submit([encoder.finish()]);
			};
			this.free = () => buffer?.destroy();
		}
	}
	render(host: HTMLElement, marks: CanvasMark[], width: number, height: number, frame: GpuFrame) {
		if (frame.width && frame.height && width && height) this.draw?.(geometry(host, marks, width, height));
	}
	release() {
		this.free?.();
		this.free = this.draw = undefined;
	}
}
