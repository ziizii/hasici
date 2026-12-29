import { describe, expect, it } from 'vitest';
import { newNoteId, validNoteId } from '../../src/lib/noteId';
import { renderMarkdown } from '../../src/lib/markdown';

describe('unit notes', () => {
	it('generates stable-format independent note IDs', () => {
		const id = newNoteId();
		expect(validNoteId(id)).toBe(true);
		expect(newNoteId()).not.toBe(id);
		expect(validNoteId('bad/path')).toBe(false);
	});
	it('renders Czech headings, lists, emphasis, links and quotes', () => {
		const html = renderMarkdown('## Schůze\n\n- **čas**\n\n> [místo](https://example.org)');
		expect(html).toContain('<h2>Schůze</h2>');
		expect(html).toContain('<strong>čas</strong>');
		expect(html).toContain('<blockquote>');
		expect(html).toContain('rel="noreferrer noopener nofollow"');
	});
	it('escapes raw HTML, rejects active links and loads no images', () => {
		const html = renderMarkdown('<script>alert(1)</script>\n\n[bad](javascript:alert(1))\n\n![image](https://example.org/i)');
		expect(html).not.toMatch(/<script|<img|href="javascript:/i);
		expect(html).toContain('&lt;script&gt;');
	});
});
