import MarkdownIt from 'markdown-it';

// Only the parser produces HTML. Do not fetch embedded media on a reader's device.
const md = new MarkdownIt({ html: false, breaks: true, linkify: false }).disable('image');
md.validateLink = (href) => /^(https?:\/\/|mailto:|tel:)/i.test(href);
md.renderer.rules.link_open = (tokens, index, options, _env, renderer) => {
	tokens[index].attrSet('rel', 'noreferrer noopener nofollow');
	return renderer.renderToken(tokens, index, options);
};

export function renderMarkdown(text: string) {
	return md.render(text);
}
