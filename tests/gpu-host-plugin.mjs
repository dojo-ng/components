import process from "node:process";
import { URL } from "node:url";
import { existsSync, readFileSync } from "node:fs";

const required = process.env.DJ_BROWSER_GROUP === "gpu";
const file = new URL(
	required ? "../node_modules/.gpu-host-fixture.mjs" : "../../framework/packages/gpu-host/dist/index.js",
	import.meta.url
);
if (required && !existsSync(file)) throw Error("Run node tests/prepare-gpu-host.mjs before the GPU job");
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
