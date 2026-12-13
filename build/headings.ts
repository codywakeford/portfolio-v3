import type { MarkdownExit } from 'markdown-exit'

// Gives every h2 and h3 an id from its text, so the page's contents can link to it and light it up.
// Repeated headings on one page get -2, -3, so no two ids collide.
export function headings(md: MarkdownExit) {
	md.core.ruler.push('heading_ids', state => {
		const seen = new Map<string, number>()
		state.tokens.forEach((token, i) => {
			if (token.type !== 'heading_open' || !['h2', 'h3'].includes(token.tag)) return
			const base = slug(state.tokens[i + 1]?.content ?? '')
			const count = (seen.get(base) ?? 0) + 1
			seen.set(base, count)
			token.attrSet('id', count === 1 ? base : `${base}-${count}`)
		})
	})
}

function slug(text: string) {
	return text.toLowerCase().trim().replace(/['’]/g, '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'section'
}
