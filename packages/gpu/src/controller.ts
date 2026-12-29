import type { ReactiveController, ReactiveControllerHost } from "lit";
import { gpuHostKey, type GpuClient, type GpuHost, type GpuAttachment } from "./protocol.js";
import { standaloneHost } from "./standalone.js";

type ElementHost = HTMLElement &
	ReactiveControllerHost & {
		maxPixelRatio?: number;
		ignoreReducedMotion?: boolean;
	};

/** Mount inside a dedicated shadow container, or directly in the shadow root. */
export class GpuController implements ReactiveController {
	private attachment?: GpuAttachment;
	private events?: AbortController;
	private resize?: ResizeObserver;
	private intersection?: IntersectionObserver;
	private media?: MediaQueryList;
	private visible = false;
	private animating = false;
	private generation = 0;
	private size?: ResizeObserverEntry;
	private target?: Element | ShadowRoot;
	private fallback?: HTMLSlotElement;
	private current?: GpuHost;
	private unsubscribe?: () => void;
	private requestId = 0;
	private surface?: HTMLCanvasElement;
	get canvas() {
		return this.surface;
	}
	get host() {
		return this.current;
	}

	constructor(
		private element: ElementHost,
		private client: Omit<GpuClient, "canvas">,
		private mount: () => Element | ShadowRoot | null = () => element.shadowRoot
	) {
		element.addController(this);
	}

	hostConnected() {
		queueMicrotask(() => {
			if (this.element.isConnected) {
				if (this.current) this.lookup();
				else this.sync();
			}
		});
	}

	private listen() {
		if (!this.events) {
			this.events = new AbortController();
			const options = { signal: this.events.signal };
			const doc = this.element.ownerDocument;
			doc.addEventListener("context-provider", this.lookup, options);
			doc.addEventListener("visibilitychange", this.visibility, options);
			this.media = doc.defaultView?.matchMedia?.("(prefers-reduced-motion: reduce)");
			this.media?.addEventListener("change", this.motion, options);
		}
	}

	hostUpdated() {
		this.sync();
		this.measure();
		this.motion();
		this.invalidate();
	}

	hostDisconnected() {
		// A synchronous reparenting must preserve the context.
		queueMicrotask(() => {
			if (this.element.isConnected) return;
			this.stop();
		});
	}

	private stop() {
		++this.requestId;
		this.unsubscribe?.();
		this.unsubscribe = undefined;
		this.events?.abort();
		this.events = undefined;
		++this.generation;
		this.attachment?.detach();
		this.attachment = this.current = undefined;
		this.surface?.remove();
		if (this.fallback?.hasAttribute("data-gpu-created")) this.fallback.remove();
		this.surface = this.fallback = undefined;
		this.resize?.disconnect();
		this.intersection?.disconnect();
		this.visible = false;
		this.target = this.size = undefined;
		this.element.removeAttribute("gpu-state");
	}

	private sync() {
		if (!this.element.isConnected) return;
		const target = this.mount();
		if (target !== this.target) {
			this.stop();
			if (!target) return;
			this.listen();
			this.target = target;
			const box = target instanceof ShadowRoot ? this.element : target;
			this.resize = new ResizeObserver(([size]) => {
				this.size = size;
				this.measure();
			});
			try {
				this.resize.observe(box, { box: "device-pixel-content-box" });
			} catch {
				this.resize.observe(box);
			}
			this.intersection = new IntersectionObserver(([entry]) => {
				this.visible = entry.isIntersecting;
				this.visibility();
			});
			this.intersection.observe(box);
		}
		if (this.target && !this.current) this.lookup();
	}

	private lookup = () => {
		if (!this.target || !this.element.isConnected) return;
		const id = ++this.requestId;
		this.unsubscribe?.();
		this.unsubscribe = undefined;
		let answered = false;
		const request = Object.assign(new Event("context-request", { bubbles: true, composed: true }), {
			context: gpuHostKey,
			contextTarget: this.element,
			subscribe: true,
			callback: (value: GpuHost, unsubscribe?: () => void) => {
				if (id !== this.requestId || value.protocol !== 1) {
					unsubscribe?.();
					return;
				}
				answered = true;
				this.unsubscribe = unsubscribe;
				this.useHost(value);
			},
		});
		this.element.dispatchEvent(request);
		if (!answered) this.useHost(standaloneHost);
	};

	private useHost(host: GpuHost) {
		if (!this.target || host === this.current) return;
		const generation = ++this.generation;
		this.attachment?.detach();
		this.attachment = undefined;
		this.current = host;
		this.state("pending");
		// Canvas context modes are immutable. Migration needs a fresh canvas.
		const canvas = this.element.ownerDocument.createElement("canvas");
		canvas.part.add("canvas");
		canvas.style.cssText = "display:block;width:100%;height:100%";
		if (this.surface) this.surface.replaceWith(canvas);
		else this.target.prepend(canvas);
		this.surface = canvas;
		if (!this.fallback) {
			const slot = this.target.querySelector<HTMLSlotElement>('slot[name="fallback"]');
			this.fallback = slot ?? this.element.ownerDocument.createElement("slot");
			if (!slot) this.fallback.setAttribute("data-gpu-created", "");
			this.fallback.name = "fallback";
			this.fallback.part.add("fallback");
			if (!slot) this.target.append(this.fallback);
		}
		this.fallback.hidden = true;
		this.measure();
		const live = () => generation === this.generation;
		const fail = (error: unknown) => {
			if (!live()) return;
			this.state("unsupported");
			this.element.dispatchEvent(
				new CustomEvent("dj-gpu-error", {
					bubbles: true,
					composed: true,
					detail: { reason: String(error) },
				})
			);
		};
		canvas.addEventListener("dj-gpu-error", (event) => fail((event as CustomEvent).detail.reason));
		try {
			this.attachment = host.attach({
				canvas,
				backends: this.client.backends,
				init: async (gpu) => {
					await this.client.init(gpu);
					if (live() && this.element.getAttribute("gpu-state") === "lost") this.ready();
				},
				render: (frame) => this.client.render(frame),
				release: () => {
					if (live()) this.state("lost");
					this.client.release();
				},
			});
			this.visibility();
			this.motion();
			void this.attachment.ready.then(() => {
				if (live()) this.ready();
			}, fail);
		} catch (error) {
			fail(error);
		}
	}

	private state(value: string) {
		this.element.setAttribute("gpu-state", value);

		if (this.surface) this.surface.style.display = value === "unsupported" ? "none" : "block";
		if (this.fallback) this.fallback.hidden = value !== "unsupported";
	}

	private ready() {
		this.state("ready");
		this.element.dispatchEvent(new CustomEvent("dj-gpu-ready", { bubbles: true, composed: true }));
	}

	private visibility = () => this.attachment?.setVisible(this.visible && !this.element.ownerDocument.hidden);
	private motion = () => {
		const reduced =
			this.media?.matches &&
			!(this.element.ignoreReducedMotion || this.element.hasAttribute("ignore-reduced-motion"));
		this.attachment?.setAnimating(this.animating && !reduced);
		if (this.animating && reduced) this.invalidate();
	};

	private measure() {
		if (!this.size || !this.surface) return;
		const { contentRect: rect, devicePixelContentBoxSize } = this.size;
		const pixels = devicePixelContentBoxSize?.[0];
		const cap = this.element.maxPixelRatio ?? (Number(this.element.getAttribute("max-pixel-ratio")) || 2);
		const dimension = (css: number, physical?: number) => {
			// Emulated DPR can change independently of the physical display.
			const expected = css * devicePixelRatio;
			const pixels = physical !== undefined && Math.abs(physical - expected) <= 1 ? physical : expected;
			return Math.max(1, Math.round(Math.min(pixels, css * cap)));
		};
		const width = dimension(rect.width, pixels?.inlineSize);
		const height = dimension(rect.height, pixels?.blockSize);
		if (width === this.surface.width && height === this.surface.height) return;
		this.surface.width = width;
		this.surface.height = height;
		this.invalidate();
	}

	invalidate() {
		this.attachment?.invalidate();
	}
	setAnimating(on: boolean) {
		this.animating = on;
		this.motion();
	}
}
