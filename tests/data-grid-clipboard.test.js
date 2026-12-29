import test from "node:test";
import assert from "node:assert/strict";
import { clipboardFormats } from "../packages/data-grid/dist/clipboard.js";

test("TSV quotes tabs, newlines, carriage returns and double quotes", () => {
	const { text } = clipboardFormats([["a\tb", "one\ntwo", 'say "hi"'], ["", "x\ry", "end"]]);
	assert.equal(text, '"a\tb"\t"one\ntwo"\t"say ""hi"""\n\t"x\ry"\tend');
});

test("HTML copy treats formatted text as data", () => {
	const { html } = clipboardFormats([["<img src=x>&", ""]]);
	assert.equal(html, "<table><tr><td>&lt;img src=x&gt;&amp;</td><td></td></tr></table>");
});
