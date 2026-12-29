// CI checks out components alone. Compile the exact reviewed host source until
// gpu-host is published. Never substitute a stub when the pinned source fails.
import { createHash } from "node:crypto";
import { writeFile } from "node:fs/promises";
import { URL } from "node:url";
import ts from "typescript";

const revision = "83edde6b28475743f243910dfa64c6236fc3725d";
const digest = "7686b99dc51ca3ac1330e0b866ff148c07eda84197c419b6b76a176b13e46072";
const url =
	"https://foss.heptapod.net/api/v4/projects/dojo-ng%2Fframework/" +
	"repository/files/packages%2Fgpu-host%2Fsrc%2Findex.ts/raw?ref=" +
	revision;
const response = await globalThis.fetch(url, { signal: globalThis.AbortSignal.timeout(30000) });
if (!response.ok) throw Error("Cannot load GPU host: " + response.status);
const source = await response.text();
if (createHash("sha256").update(source).digest("hex") !== digest) throw Error("GPU host checksum mismatch");
const { outputText } = ts.transpileModule(source, {
	compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.ESNext },
});
await writeFile(new URL("../node_modules/.gpu-host-fixture.mjs", import.meta.url), outputText);
