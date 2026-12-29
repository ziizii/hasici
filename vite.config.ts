import { existsSync } from 'node:fs';
import { execSync } from 'node:child_process';
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import tailwindcss from '@tailwindcss/vite';
import { build, defineConfig } from 'vite';

/** The git commit is the app version; open tabs reload when it changes (see +layout.svelte). */
function gitVersion(): string {
	try {
		return execSync('git rev-parse HEAD').toString().trim();
	} catch {
		return 'dev';
	}
}

const outputDir = process.env.HASICI_BUILD_DIR ?? 'build';

const site = adapter({ fallback: '200.html', pages: outputDir, assets: outputDir });

// The planner keeps its single bundle and offline cache. Build the two optional
// browser modules after Kit has generated the shell and service-worker manifest.
const notesAdapter: typeof site = {
	...site,
	async adapt(builder) {
		await site.adapt(builder);
		await build({
			configFile: false,
			publicDir: false,
			build: {
				outDir: outputDir + '/note-tools',
				lib: {
					entry: { reader: 'src/lib/markdown.ts', editor: 'src/lib/richText.ts' },
					formats: ['es'],
					fileName: (_, name) => name + '.js'
				},
				rolldownOptions: { output: { minify: true } }
			}
		});
	}
};

export default defineConfig({
	define: { 'import.meta.env.VITE_NOTE_THEME': JSON.stringify(existsSync('static/note-theme/index.html') ? '1' : '0') },
	plugins: [
		tailwindcss(),
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			// Single page app: Firebase Hosting serves 200.html for every route.
			adapter: notesAdapter,
			version: { name: gitVersion(), pollInterval: 60_000 },
			// One JS file instead of chunks fetched in 3 rounds (layout -> page -> deps).
			output: { bundleStrategy: 'single' }
		})
	]
});
