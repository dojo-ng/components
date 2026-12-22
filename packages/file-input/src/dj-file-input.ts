import { html, nothing } from "lit";
import type { CSSResultGroup } from "lit";
import { property, state, query } from "lit/decorators.js";
import DojoElement, { DojoFormControl, FormControl, reducedMotion } from "@dojo-ng/dojo-element";
import { LocaleController, messages, registerDefaults } from "@dojo-ng/i18n";
import "@dojo-ng/button";
import "@dojo-ng/icon";
import "@dojo-ng/progress";
import type { UploadController, UploadEntry } from "@dojo-ng/upload";
import styles from "./dj-file-input.styles.js";
import { matchesAccept } from "./accept.js";

const EN: Record<string, string> = {
	chooseFile: "Choose file",
	uploadQueued: "Queued",
	uploadActive: "Uploading",
	uploadDone: "Uploaded",
	uploadFailed: "Upload failed",
	uploadCancelled: "Cancelled",
	uploadCancel: "Cancel",
	uploadRetry: "Retry",
	uploadAnnouncement: "{name}, {status}",
	uploadPending: "Uploads still in progress",
	uploadMissing: "Each file needs an upload ID. Retry or remove incomplete uploads.",
	chooseFiles: "Choose files",
	dropHint: "or drop files here",
	dropzone: "Drop or paste files here",
	removeFile: "Remove {name}",
	fileTooLarge: "{name} exceeds the maximum size",
};
registerDefaults("dj", EN);

const CLOSE_ICON = html`<svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`;

/**
 * `<dj-file-input>` — a form-associated file selector with a button that opens the system file
 * picker and a focusable drop zone.
 *
 * By default the control selects files and lists their sizes. Set the JavaScript property
 * `uploadController` to an `UploadController` from `@dojo-ng/upload` to upload accepted files.
 * Each row shows progress and offers cancel or retry. Replacing the controller cancels its
 * outstanding requests and starts the selection again with the new controller.
 *
 * #### Adding files
 * Files can arrive in four ways, and all of them go through the same checks:
 * - The file picker.
 * - A drop on the drop zone.
 * - A paste, such as a screenshot, while the drop zone has focus.
 * - The `addFiles(files)` method, for files your app captured somewhere else, such as a paste in
 *   a message body or a drop on a whole pane.
 *
 * #### Checks
 * - `accept` filters the picker and drops, by extension, exact MIME type, or `type/*`.
 * - Without `multiple`, a new file replaces the current one.
 * - `max-size` (bytes, per file) rejects a larger file and sets a `fileTooLarge` validity error,
 *   cleared on the next change.
 * - `required` with no files reports `valueMissing`.
 *
 * #### Value
 * - The form value is one `File`, or, with `multiple`, a `FormData` with one entry per file under
 *   `name`.
 * - `files` (read-only) is the current selection, and `clear()` empties it.
 * - `dj-change` fires with `{ files }` when files are added or removed.
 *
 * - Queued and active uploads block validation. With `value-from="response"` each file must
 *   have a successful response with a nonempty string or finite numeric ID, directly or under
 *   `id`. Failed or cancelled files must be retried or removed. Without this attribute, files
 *   remain the form values even after failure or cancellation.
 *
 * Parts: `button`, `dropzone`, `list`, `item`, `remove`, `progress`, `status`, `cancel`, `retry`,
 * `queued`, `uploading`, `done`, `failed`, `cancelled`.
 * Event: `dj-change` (`{ files }`) on add and remove.
 */
export class DjFileInput extends FormControl(DojoElement) implements Partial<DojoFormControl> {
	static override styles: CSSResultGroup = [styles, reducedMotion];
	static override version = "0.1.1";
	static override focusable = true;
	static formAssociated = true;

	#internals: ElementInternals;
	#i18n = new LocaleController(this);
	@query(".native") private native!: HTMLInputElement;
	@state() private items: File[] = [];
	@state() private dragging = false;

	@property() accept?: string;
	@property({ type: Boolean }) multiple = false;
	@property({ type: Boolean, reflect: true }) required = false;
	@property({ attribute: "max-size", type: Number }) maxSize?: number;
	@property() label?: string;
	@property({ reflect: true }) name?: string;
	@property({ type: Boolean, reflect: true }) disabled = false;

	@property({ attribute: "value-from" }) valueFrom: "file" | "response" = "file";

	#controller?: UploadController;
	#entries: UploadEntry[] = [];
	#sizeError?: string;

	@property({ attribute: false }) uploadController?: UploadController;

	protected override willUpdate(changed: Map<PropertyKey, unknown>) {
		super.willUpdate(changed);
		this.#attachController();
	}

	#attachController() {
		const controller = this.uploadController;
		if (controller === this.#controller) return;
		this.#controller?.removeEventListener("change", this.#uploadChanged);
		this.#cancelAll();
		this.#controller = controller;
		if (controller) {
			this.#entries = this.items.map(file => controller.add(file));
			if (this.isConnected) controller.addEventListener("change", this.#uploadChanged);
		}
		this.#sync();
	}

	override connectedCallback() {
		super.connectedCallback();
		this.#controller?.addEventListener("change", this.#uploadChanged);
		this.#uploadChanged();
	}

	override disconnectedCallback() {
		this.#controller?.removeEventListener("change", this.#uploadChanged);
		super.disconnectedCallback();
	}

	#uploadChanged = (event?: Event) => {
		if (event instanceof CustomEvent) {
			const { entry, progress } = event.detail;
			const index = this.#entries.indexOf(entry);
			if (index < 0) return;
			// Keep keyboard focus in the row when completion removes the cancel button.
			if (entry.state === "done" || entry.state === "cancelled") {
				const row = this.shadowRoot?.querySelectorAll("li")[index];
				if (row && this.shadowRoot?.activeElement && row.querySelector("[part=cancel]") === this.shadowRoot?.activeElement) {
					row.querySelector<HTMLElement>("[part=remove]")?.focus();
				}
			}
			if (!progress) this.#sync();
		} else {
			this.#sync();
		}
		this.requestUpdate();
	};

	#cancelAll() {
		// Cancel waiting entries first so aborting a request cannot start another selected file.
		const entries = this.#entries.splice(0);
		for (const entry of entries.filter(e => e.state === "queued")) this.#controller?.cancel(entry);
		for (const entry of entries) if (entry.state === "uploading") this.#controller?.cancel(entry);
	}

	/** Ordered values shared by dj-form and native form submission. */
	get submissionValues(): (File | string)[] {
		if (this.valueFrom !== "response") return this.items.slice();
		const ids: string[] = [];
		for (const { state, response } of this.#entries) {
			if (state !== "done") continue;
			const id = response && typeof response === "object" && "id" in response ? response.id : response;
			if ((typeof id === "string" && id.trim()) || Number.isFinite(id)) ids.push(String(id));
		}
		return ids;
	}

	constructor() {
		super();
		this.#internals = this.attachInternals();
		this.addEventListener("paste", this.#onPaste);
	}

	/** The currently selected files (read-only). */
	get files(): File[] { return this.items; }

	get validity(): ValidityState { return this.#internals.validity; }
	get validationMessage(): string { return this.#internals.validationMessage; }
	checkValidity(): boolean { return this.#internals.checkValidity(); }
	reportValidity(): boolean { return this.#internals.reportValidity(); }

	override focus(options?: FocusOptions) {
		// Focus the dropzone: it is the drop/paste surface, so a keyboard user landing here can paste.
		this.shadowRoot?.querySelector<HTMLElement>("[part=dropzone]")?.focus(options);
	}

	/** Remove all selected files (no `dj-change`). */
	clear() {
		this.#cancelAll();
		this.#sizeError = undefined;
		this.items = [];
		this.#sync();
	}

	formResetCallback() { this.clear(); }

	protected override updated(changed: Map<PropertyKey, unknown>) {
		if (["valueFrom", "name", "multiple", "required"].some(key => changed.has(key))) this.#sync();
	}

	#msg(key: string, params?: Record<string, string | number>): string {
		return messages.resolve("dj", this.#i18n.locale, key, params) ?? format(EN[key] ?? key, params);
	}

	#sync() {
		const values = this.submissionValues;
		const sizeErrorFor = this.#sizeError;
		if (this.name) {
			if (this.multiple) {
				const fd = new FormData();
				for (const value of values) fd.append(this.name, value);
				this.#internals.setFormValue(fd);
			} else {
				this.#internals.setFormValue(values[0] ?? null);
			}
		} else {
			this.#internals.setFormValue(null);
		}
		// Validity: oversize (customError) takes priority, then required-but-empty.
		const anchor = this.native ?? undefined;
		if (sizeErrorFor != null) {
			this.#internals.setValidity({ customError: true }, this.#msg("fileTooLarge", { name: sizeErrorFor }), anchor);
		} else if (this.#entries.some(e => e.state === "queued" || e.state === "uploading")) {
			this.#internals.setValidity({ customError: true }, this.#msg("uploadPending"), anchor);
		} else if (values.length !== this.items.length) {
			this.#internals.setValidity({ customError: true }, this.#msg("uploadMissing"), anchor);
		} else if (this.required && this.items.length === 0) {
			this.#internals.setValidity({ valueMissing: true }, this.#msg("chooseFile"), anchor);
		} else {
			this.#internals.setValidity({});
		}
	}

	/**
	 * Add files from any source, applying `accept` + `multiple` + `max-size`; appends, or replaces when
	 * not `multiple`. Emits `dj-change`. This is the single intake path — the picker, drop, and paste all
	 * route through it, and the app can call it to forward files captured elsewhere (e.g. a paste into the
	 * compose body or a drop on the whole pane).
	 */
	addFiles(incoming: File[] | FileList) {
		const accepted = Array.from(incoming).filter((f) => matchesAccept(f, this.accept));
		const candidates = this.multiple ? accepted : accepted.slice(0, 1);
		let sizeError: string | undefined;
		const withinSize = candidates.filter((f) => {
			if (this.maxSize != null && f.size > this.maxSize) {
				sizeError = f.name; // last offender wins the message
				return false;
			}
			return true;
		});
		if (withinSize.length) {
			if (!this.multiple) {
				this.#cancelAll();
				this.items = [];
			}
			// Property assignment and addFiles() can happen in the same turn.
			this.#attachController();
			this.items = [...this.items, ...withinSize];
			if (this.#controller) {
				for (const file of withinSize) this.#entries.push(this.#controller.add(file));
			}
		}
		this.#sizeError = sizeError;
		this.#sync();
		this.emit("dj-change", { detail: { files: this.items } });
	}

	#remove(index: number) {
		if (this.isDisabled) return;
		const focused = this.#hasFocus();
		const [entry] = this.#entries.splice(index, 1);
		if (entry) this.#controller?.cancel(entry);
		this.#sizeError = undefined;
		this.items = this.items.filter((_, i) => i !== index);
		this.#sync();
		this.emit("dj-change", { detail: { files: this.items } });
		if (focused) void this.updateComplete.then(() => {
			const buttons = this.shadowRoot!.querySelectorAll<HTMLElement>("[part=remove]");
			(buttons[Math.min(index, buttons.length - 1)] ?? this).focus();
		});
	}

	#openPicker = () => { if (!this.isDisabled) this.native.click(); };
	#onNativeChange = (e: Event) => {
		const input = e.target as HTMLInputElement;
		this.addFiles(input.files ?? []);
		input.value = ""; // allow re-selecting the same file
	};
	#onDragOver = (e: DragEvent) => { if (this.isDisabled) return; e.preventDefault(); this.dragging = true; };
	#onDragLeave = () => { this.dragging = false; };
	#onDrop = (e: DragEvent) => {
		if (this.isDisabled) return;
		e.preventDefault();
		this.dragging = false;
		this.addFiles(e.dataTransfer?.files ?? []);
	};
	// Paste of a file (e.g. a screenshot) while the control has focus routes through the same intake.
	#onPaste = (e: ClipboardEvent) => {
		if (this.isDisabled || !this.#hasFocus()) return;
		const files = e.clipboardData?.files;
		if (files && files.length) {
			e.preventDefault();
			this.addFiles(files);
		}
	};

	/** Whether focus is inside the control (the delegated button, or the host itself). */
	#hasFocus(): boolean {
		return this.shadowRoot?.activeElement != null || (this.getRootNode() as Document | ShadowRoot).activeElement === this;
	}

	#formatSize(bytes: number): string {
		const locale = this.#i18n.locale;
		try {
			if (bytes >= 1_000_000) {
				return new Intl.NumberFormat(locale, { style: "unit", unit: "megabyte", maximumFractionDigits: 1 }).format(bytes / 1_000_000);
			}
			return new Intl.NumberFormat(locale, { style: "unit", unit: "kilobyte", maximumFractionDigits: 1 }).format(bytes / 1000);
		} catch {
			return bytes >= 1_000_000 ? `${(bytes / 1_000_000).toFixed(1)} MB` : `${(bytes / 1000).toFixed(1)} kB`;
		}
	}

	#uploadRow(entry: UploadEntry) {
		const labels = {
			queued: "uploadQueued", uploading: "uploadActive", done: "uploadDone",
			failed: "uploadFailed", cancelled: "uploadCancelled",
		};
		const name = entry.file.name;
		const status = this.#msg(labels[entry.state]);
		const active = entry.state === "uploading";
		const retry = entry.state === "failed";
		const action = this.#msg(retry ? "uploadRetry" : "uploadCancel");
		const milestone = Math.min(75, Math.floor(entry.percent / 25) * 25);
		const announcement = active ? (milestone ? milestone + "%" : "") : status;
		return html`
			<span class="status" part=${"status " + entry.state}>${status}</span>
			${active ? html`<dj-progress part="progress" .value=${entry.percent} .label=${name} show-output></dj-progress>` : nothing}
			<span class="announce" aria-live="polite" aria-atomic="true">${announcement
				? this.#msg("uploadAnnouncement", { name, status: announcement }) : ""}</span>
			${active || retry || entry.state === "queued" ? html`
				<dj-button kind="text" part=${retry ? "retry" : "cancel"} ?disabled=${this.isDisabled}
					@click=${() => {
						if (this.isDisabled) return;
						if (retry) this.#controller?.retry(entry);
						else this.#controller?.cancel(entry);
					}}>
					${action}<span class="announce"> ${name}</span>
				</dj-button>` : nothing}
		`;
	}

	override render() {
		const disabled = this.isDisabled;
		const chooseLabel = this.multiple ? this.#msg("chooseFiles") : this.#msg("chooseFile");
		// A stable root wrapper is required: a leading `${cond ? … : nothing}` as the first template
		// node desyncs Lit's parts under happy-dom (event bindings silently land on the wrong node).
		return html`
			<div class="field">
			${this.label ? html`<span class="label" part="label">${this.label}</span>` : nothing}
			<div
				class="dropzone ${this.dragging ? "is-drag" : ""}"
				part="dropzone"
				role="group"
				aria-label=${this.#msg("dropzone")}
				tabindex=${disabled ? -1 : 0}
				@dragover=${this.#onDragOver}
				@dragleave=${this.#onDragLeave}
				@drop=${this.#onDrop}
			>
				<dj-button part="button" ?disabled=${disabled} @click=${this.#openPicker}>${chooseLabel}</dj-button>
				<span class="hint">${this.#msg("dropHint")}</span>
				<input
					class="native"
					type="file"
					accept=${this.accept ?? nothing}
					?multiple=${this.multiple}
					?disabled=${disabled}
					@change=${this.#onNativeChange}
					aria-hidden="true"
					tabindex="-1"
				/>
			</div>
			${this.items.length
				? html`<ul class="list" part="list">
						${this.items.map((f, i) => {
							const removeLabel = this.#msg("removeFile", { name: f.name });
							return html`<li class="item" part="item">
								<span class="name">${f.name}</span>
								<span class="size">${this.#formatSize(f.size)}</span>
								${this.#entries[i] ? this.#uploadRow(this.#entries[i]) : nothing}
								<dj-button
									part="remove"
									class="remove"
									kind="text"
									title=${removeLabel}
									?disabled=${disabled}
									@click=${() => this.#remove(i)}
								>
									<dj-icon slot="icon" alt-text=${removeLabel}>${CLOSE_ICON}</dj-icon>
								</dj-button>
							</li>`;
						})}
					</ul>`
				: nothing}
			</div>
		`;
	}
}

/** Minimal `{placeholder}` interpolation for the EN fallback path (mirrors i18n's format). */
function format(template: string, params?: Record<string, string | number>): string {
	if (!params) return template;
	return template.replace(/\{(\w+)\}/g, (_, k) => (k in params ? String(params[k]) : `{${k}}`));
}

declare global {
	interface GlobalEventHandlersEventMap {
		"dj-change": CustomEvent<{ files: File[] }>;
	}
}

export default DjFileInput;
