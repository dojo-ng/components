# @dojo-ng/upload

Manage file uploads independently or attach a controller to a `dj-file-input`. Your app supplies the request and determines what a successful response means.

Part of [Dojo NG](../../README.md), a framework-agnostic web component library. BSD-3-Clause.

## Install

```bash
npm install @dojo-ng/upload
```

## Usage

Install both packages. This endpoint accepts raw files and returns JSON such as `{ "id": "doc-42" }`. Submit the form after all uploads finish.

```html
<form method="post" action="/save">
  <dj-file-input name="doc" multiple value-from="response"></dj-file-input>
  <button>Save</button>
</form>
<script type="module">
  import "@dojo-ng/file-input";
  import { UploadController, xhrUpload } from "@dojo-ng/upload";

  const upload = xhrUpload("/files", { responseType: "json" });
  document.querySelector("dj-file-input").uploadController = new UploadController(upload);
</script>
```

## Queue and progress

- `new UploadController(upload, { concurrency: 3 })` runs up to three requests by default. Choose a positive integer.
- `controller.add(file)` returns a distinct entry for each selection. Listen for `change` on the controller and read `event.detail.entry` for the current `file`, `state`, `percent`, `response` and `error`.
- Entries start `queued`, become `uploading`, then finish as `done`, `failed` or `cancelled`. Use `controller.cancel(entry)` for queued or active work and `controller.retry(entry)` after failure. A retry has a new abort signal.
- Implement `upload(file, { signal, onProgress })` as a promise. Pass the signal to the request, call `onProgress(percent)` with values from 0 to 100, and reject on failure. A completed request sets progress to 100.
- Browser fetch has no standard upload progress event. Use `xhrUpload(url, options)` for byte progress when the total is known. It sends the raw file with POST by default, accepts `method`, `headers` and `responseType`, and rejects non-2xx responses.

## Examples

### Use a presigned S3 URL

Use the same form with this replacement script. The signing endpoint returns a fresh PUT URL and object ID for each attempt. Configure storage CORS for the app origin, PUT and the signed content type.

```html
<script type="module">
  import "@dojo-ng/file-input";
  import { UploadController, xhrUpload } from "@dojo-ng/upload";

  async function upload(file, context) {
    const type = file.type || "application/octet-stream";
    const ticket = await fetch("/sign", {
      method: "POST", signal: context.signal,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: file.name, type })
    });
    if (!ticket.ok) throw new Error("Could not sign upload");
    const { url, id } = await ticket.json();
    await xhrUpload(url, { method: "PUT", headers: { "Content-Type": type } })(file, context);
    return id;
  }
  document.querySelector("dj-file-input").uploadController = new UploadController(upload);
</script>
```
