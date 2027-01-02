export const validNoteId = (id: string) => /^[0-9a-f]{40}$/.test(id);

// Opaque, stable 160-bit address, independent of the title or the text.
export function newNoteId() {
	return Array.from(crypto.getRandomValues(new Uint8Array(20)), (n) =>
		n.toString(16).padStart(2, '0')
	).join('');
}

export const shortIdLength = 6;
export const validNotePrefix = (value: string) => /^[0-9a-f]{1,40}$/i.test(value);

// Only immediate neighbours in lexical order can share the longest prefix.
export function shortNoteIds(ids: string[]) {
	const sorted = [...ids].sort();
	const links = new Map<string, string>();
	for (const [i, id] of sorted.entries()) {
		let length = shortIdLength;
		for (const other of [sorted[i - 1], sorted[i + 1]]) {
			if (!other) continue;
			while (length < id.length && other.startsWith(id.slice(0, length))) length++;
		}
		links.set(id, id.slice(0, length));
	}
	return links;
}
