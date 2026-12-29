# GPU components: standalone or shared host

For a single line or scatter chart, set `renderer="gpu"` on `dj-chart`. It tries WebGPU first, then WebGL 2. The axes, interaction targets and accessible table stay in the chart. SVG remains the default. Plugins, forced colors and incompatible series use SVG.

For dashboards, install the shared host before connecting charts. Each standalone WebGL chart consumes a context. Beyond a handful, sharing one protects against eviction. WebGPU clients already share a device in standalone mode. The shared host adds a cache for common pipelines and other resources.

```js
import { installGpuHost } from "@dojo-ng/gpu-host";

const { host, uninstall } = installGpuHost({ root: document.querySelector("main") });
console.log(host.supports("cache"));
// When leaving this view, call uninstall().
```

Omit root for the whole document. Use `backends: ["webgl2"]` to exercise the WebGL path. Installation and removal migrate existing clients. The controller can replace its canvas during a switch. Keep application data on the component.

## Measured WebGL 2 results

On 2026-12-28, headless Chromium 151.0.7922.34 on an arm64 Mac ran the solid-color fixture in `npm run bench:components`. Time to first frame ends when the first draw is observed. Frame time is the mean interval over the next 30 animation frames. Times are in milliseconds.

| Clients | Standalone active | First | Frame | Shared active | First | Frame |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 1 | 66.7 | 8.33 | 1 | 43.0 | 8.31 |
| 10 | 10 | 320.4 | 8.33 | 10 | 45.1 | 8.34 |
| 50 | 16 | 637.6 | 8.33 | 50 | 51.7 | 8.34 |

Only 16 standalone canvases kept drawing at 50 clients. Compare active counts alongside frame intervals. This simple clear operation measures scheduling and context pressure. Profile actual chart data separately.

## Writing a client

Use a Lit element with a sized shadow container. Declare a role, an accessible name and a fallback slot. Provide equivalent text or a table for the data. The controller supplies the canvas.

```ts
import { GpuController } from "@dojo-ng/gpu";
import type { GpuClient } from "@dojo-ng/gpu/protocol";

// Inside the component class
private client: Omit<GpuClient, "canvas"> = {
  backends: ["webgl2"],
  init: ({ backend }) => { console.log("Using", backend); },
  render: ({ resources }) => {
    if (resources.backend !== "webgl2") return;
    const { gl } = resources;
    gl.clearColor(0, 0.3, 0.6, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
  },
  release: () => {} // A clear needs no buffers or program.
};
private gpu = new GpuController(this, this.client);
```

Upload buffers in init. Keep CPU data so init can repeat after loss. Release private objects on detach or loss. Rebind state on each draw. Cache only reusable objects, use namespaced keys and check for a cache before accessing it. Call invalidate after a change. Set animating only during continuous updates. Hidden components pause. Reduced motion limits animation to one redraw unless the content requires live updates.

## Reproducing browser checks

Build components, then the sibling framework. Run `npm run test:browser -- --files tests/browser/gpu.test.js`. Repeat with `DJ_GPU_DPR=2`. Playwright 1.62.0 on macOS needed the full Chromium channel and `--enable-unsafe-webgpu` for canvas readback. Use that flag only in the isolated test browser. WebKit supplied an adapter here. Firefox logged a WebGPU skip and ran the WebGL tests.
