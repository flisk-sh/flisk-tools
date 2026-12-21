// Rebuilds text from a fixed alphabet: every character of the result is one of the alphabet's own literals, never the
// input's. A character outside the alphabet is dropped, so what comes out is made of the program's text alone.
export const URL_CHARS =
	"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~!*'()%+=&/:?@,;";
export const HOST_CHARS =
	"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789.-:[]";
export const PATH_CHARS =
	"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~/ ";

export function only(text: string, alphabet: string): string {
	const table = [...alphabet];
	return [...text].map((ch) => table.find((a) => a === ch) ?? "").join("");
}
