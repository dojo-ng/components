export interface UploadContext {
	signal: AbortSignal;
	/** Percentage from 0 to 100. */
	onProgress(percent: number): void;
}

export type Upload<T = unknown> = (file: File, context: UploadContext) => Promise<T>;

interface Entry<T> {
	file: File;
	state: "queued" | "uploading" | "done" | "failed" | "cancelled";
	percent: number;
	response?: T;
	error?: unknown;
}

export type UploadEntry<T = unknown> = Readonly<Entry<T>>;

/** One entry per selection. Listen for change to read the latest state. */
export class UploadController<T = unknown> extends EventTarget {
	#queue: Entry<T>[] = [];
	#active = new Map<Entry<T>, AbortController>();
	#failed = new WeakSet<Entry<T>>();
	#upload: Upload<T>;
	#limit: number;

	constructor(upload: Upload<T>, { concurrency = 3 } = {}) {
		super();
		if (!Number.isInteger(concurrency) || concurrency < 1) {
			throw new RangeError("concurrency must be a positive integer");
		}
		this.#limit = concurrency;
		this.#upload = upload;
	}

	add(file: File): UploadEntry<T> {
		const entry: Entry<T> = { file, state: "queued", percent: 0 };
		this.#queue.push(entry);
		this.#update(entry);
		return entry;
	}

	cancel(entry: UploadEntry<T>): void;
	cancel(entry: Entry<T>): void {
		const attempt = this.#active.get(entry);
		if (attempt) {
			this.#active.delete(entry);
		} else {
			const index = this.#queue.indexOf(entry);
			if (index < 0) return;
			this.#queue.splice(index, 1);
		}
		entry.state = "cancelled";
		attempt?.abort();
		this.#update(entry);
	}

	retry(entry: UploadEntry<T>): void;
	retry(entry: Entry<T>): void {
		if (!this.#failed.delete(entry)) return;
		entry.state = "queued";
		entry.percent = 0;
		delete entry.error;
		this.#queue.push(entry);
		this.#update(entry);
	}

	#update(entry: Entry<T>): void {
		this.dispatchEvent(new CustomEvent("change", { detail: { entry } }));
		while (this.#active.size < this.#limit && this.#queue.length) {
			void this.#run(this.#queue.shift()!);
		}
	}

	async #run(entry: Entry<T>): Promise<void> {
		const attempt = new AbortController();
		this.#active.set(entry, attempt);
		entry.state = "uploading";
		this.dispatchEvent(new CustomEvent("change", { detail: { entry } }));
		if (attempt.signal.aborted) return;
		try {
			const response = await this.#upload(entry.file, {
				signal: attempt.signal,
				onProgress: percent => {
					if (this.#active.get(entry) !== attempt || !Number.isFinite(percent)) return;
					entry.percent = Math.max(0, Math.min(100, percent));
					this.dispatchEvent(new CustomEvent("change", { detail: { entry, progress: true } }));
				},
			});
			if (attempt.signal.aborted) return;
			entry.response = response;
			entry.percent = 100;
			entry.state = "done";
		} catch (error) {
			if (attempt.signal.aborted) return;
			entry.error = error;
			entry.state = "failed";
			this.#failed.add(entry);
		}
		this.#active.delete(entry);
		this.#update(entry);
	}
}

export interface XhrOptions {
	method?: string;
	headers?: Record<string, string>;
	responseType?: XMLHttpRequestResponseType;
}

/** Send the file as the raw request body. Defaults to POST and a text response. */
export function xhrUpload(url: string, options: XhrOptions = {}): Upload {
	return (file, { signal, onProgress }) => new Promise((resolve, reject) => {
		if (signal.aborted) throw signal.reason ?? new DOMException("Aborted", "AbortError");
		const xhr = new XMLHttpRequest();
		xhr.open(options.method ?? "POST", url);
		xhr.responseType = options.responseType ?? "";
		for (const [name, value] of Object.entries(options.headers ?? {})) {
			xhr.setRequestHeader(name, value);
		}
		xhr.upload.onprogress = event => {
			if (event.lengthComputable && event.total) onProgress(100 * event.loaded / event.total);
		};
		const abort = () => xhr.abort();
		xhr.onloadend = () => signal.removeEventListener("abort", abort);
		xhr.onabort = () => reject(signal.reason ?? new DOMException("Aborted", "AbortError"));
		xhr.onerror = () => reject(new Error("Upload network error"));
		xhr.onload = () => {
			if (xhr.status >= 200 && xhr.status < 300) resolve(xhr.response);
			else reject(new Error(`Upload failed (HTTP ${xhr.status})`));
		};
		xhr.send(file);
		signal.addEventListener("abort", abort, { once: true });
	});
}
