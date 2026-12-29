// Dev serves the TypeScript entries directly. Production emits the same two
// modules separately in vite.config.ts, outside the offline planning bundle.
const reader = import.meta.env.DEV ? '/src/lib/markdown.ts' : '/note-tools/reader.js';
const editor = import.meta.env.DEV ? '/src/lib/richText.ts' : '/note-tools/editor.js';

export const loadReader = (): Promise<typeof import('./markdown')> => import(/* @vite-ignore */ reader);
export const loadEditor = (): Promise<typeof import('./richText')> => import(/* @vite-ignore */ editor);
