import { Editor } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import { Markdown } from '@tiptap/markdown';

export function createEditor(element: HTMLElement, html: string, change: (body: string) => void, refresh: () => void) {
	return new Editor({
		element,
		extensions: [
			StarterKit.configure({
				underline: false,
				link: {
					openOnClick: false,
					autolink: false,
					isAllowedUri: (uri) => /^(https?:\/\/|mailto:|tel:)/i.test(uri)
				}
			}),
			Markdown
		],
		content: html,
		editorProps: {
			attributes: {
				class: 'markdown',
				role: 'textbox',
				'aria-multiline': 'true',
				'aria-label': 'Text poznámky'
			},
			handleDrop: (_, event) => Boolean(event.dataTransfer?.files.length),
			handlePaste: (_, event) => Boolean(event.clipboardData?.files.length)
		},
		onUpdate: ({ editor }) => change(editor.isEmpty ? '' : editor.getMarkdown()),
		onTransaction: refresh
	});
}
