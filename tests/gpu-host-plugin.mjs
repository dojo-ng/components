import { URL } from "node:url";
import { existsSync, readFileSync } from "node:fs";

// Run cross-repository integration checks when the sibling package is built.
const file = new URL("../../framework/packages/gpu-host/dist/index.js", import.meta.url);
export const gpuHostPlugin = {
	name: "gpu-host-fixture",
	serve(context) {
		if (context.path === "/gpu-host-fixture.js") {
			return {
				type: "js",
				body: existsSync(file) ? readFileSync(file, "utf8") : "export const installGpuHost = undefined;",
			};
		}
	},
};
