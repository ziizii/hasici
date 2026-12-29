import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterEach, beforeEach, expect, it } from 'vitest';

let root: string;
let header: string;
const stage = () => execFileSync('bash', [resolve('scripts/stage-note-theme.sh'), 'source'], {
	cwd: root, stdio: 'pipe'
});

beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), 'note-theme-'));
	header = join(root, 'source/static/note-theme');
	mkdirSync(header, { recursive: true });
});

afterEach(() => rmSync(root, { force: true, recursive: true }));

it('only stages the header and optional license', () => {
	writeFileSync(join(header, 'index.html'), 'test header');
	writeFileSync(join(header, 'private.txt'), 'not for hosting');
	writeFileSync(join(header, 'meshoptimizer-license.md'), 'test license');
	stage();
	const out = join(root, 'static/note-theme');
	expect(readdirSync(out).sort()).toEqual(['index.html', 'meshoptimizer-license.md']);
	expect(readFileSync(join(out, 'index.html'), 'utf8')).toBe('test header');
});

it('stops deployment on a missing, empty or symlinked header', () => {
	expect(stage).toThrow();
	const file = join(header, 'index.html');
	writeFileSync(file, '');
	expect(stage).toThrow();
	rmSync(file);
	writeFileSync(join(root, 'private'), 'private');
	symlinkSync(join(root, 'private'), file);
	expect(stage).toThrow();
});
