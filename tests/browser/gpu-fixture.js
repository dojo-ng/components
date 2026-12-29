import { LitElement, html } from "lit";
import { GpuController } from "@dojo-ng/gpu";

export class GpuTest extends LitElement {
	static properties = { color: {}, maxPixelRatio: { type: Number, attribute: "max-pixel-ratio" } };
	constructor() {
		super();
		this.color = 1;
	}
	draws = 0;
	releases = 0;
	inits = 0;
	gpu = new GpuController(this, {
		backends: ["webgl2"],
		init: () => {
			this.inits++;
		},
		release: () => {
			this.releases++;
		},
		render: ({ resources: { gl } }) => {
			gl.clearColor(this.color, 0, 0, 1);
			gl.clear(gl.COLOR_BUFFER_BIT);
			if (this.benchmark) {
				this.draws++;
				return;
			}
			const pixel = new Uint8Array(4);
			gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
			this.pixel = pixel[0];
			this.draws++;
		},
	});
	connectedCallback() {
		this.setAttribute("role", "img");
		this.setAttribute("aria-label", "Red intensity");
		super.connectedCallback();
	}
	render() {
		return html`<style>
				:host {
					display: inline-block;
					width: 32px;
					height: 32px;
				}</style
			><slot name="fallback" hidden></slot>`;
	}
}
customElements.define("dj-gpu-test", GpuTest);
