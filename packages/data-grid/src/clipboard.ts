/** Spreadsheet-compatible fields. Double embedded quotes inside a quoted field. */
function field(value: string): string {
	return /["\t\r\n]/.test(value) ? '"' + value.replaceAll('"', '""') + '"' : value;
}

function escapeText(value: string): string {
	return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

export function clipboardFormats(rows: string[][]) {
	return {
		text: rows.map(row => row.map(field).join("\t")).join("\n"),
		html: "<table>" + rows.map(row =>
			"<tr>" + row.map(value => "<td>" + escapeText(value) + "</td>").join("") + "</tr>"
		).join("") + "</table>",
	};
}
