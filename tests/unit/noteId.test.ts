import { expect, it } from 'vitest';
import { shortNoteIds, validNotePrefix } from '../../src/lib/noteId';

it('accepts 1–40 hex digits only', () => {
	for (const prefix of ['0', 'Ab3F', 'f'.repeat(40)]) expect(validNotePrefix(prefix)).toBe(true);
	for (const prefix of ['', 'a/b', 'ab ', 'g', 'f'.repeat(41)]) expect(validNotePrefix(prefix)).toBe(false);
});

it('extends shared prefixes independently, up to the last character', () => {
	const ids = ['abcdef1', 'abcdef20', 'abcdef21', 'f'.repeat(40), 'f'.repeat(39) + '0', '000000']
		.map((part) => part.padEnd(40, '0'));
	const links = shortNoteIds(ids);
	expect(ids.map((id) => links.get(id))).toEqual(['abcdef1', 'abcdef20', 'abcdef21', ids[3], ids[4], '000000']);
});

it('keeps six digits for a thousand distinct prefixes in any list order', () => {
	const ids = Array.from({ length: 1000 }, (_, i) => i.toString(16).padStart(6, '0').padEnd(40, 'f')).reverse();
	const links = shortNoteIds(ids);
	expect([...links.values()]).toHaveLength(1000);
	expect(ids.every((id) => links.get(id) === id.slice(0, 6))).toBe(true);
	expect(ids[0]).toBe('0003e7'.padEnd(40, 'f'));
});
