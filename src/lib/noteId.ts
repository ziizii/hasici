export const validNoteId = (id: string) => /^[0-9a-f]{40}$/.test(id);

// Opaque, stable 160-bit address, independent of the title or the text.
export function newNoteId() {
	return Array.from(crypto.getRandomValues(new Uint8Array(20)), (n) =>
		n.toString(16).padStart(2, '0')
	).join('');
}
