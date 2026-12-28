// The site's pages, read once from the markdown files' frontmatter.
// This is the seam: a page with a missing or wrong field fails the build here, by name.
import type { Component } from 'vue'

export type Group = 'axon' | 'terraverse' | 'arclabs' | 'earlier' | 'small'

export type Link = { label: string, href: string }

// what a page shows at its top, in the viewer: a picture or a clip from media/, named without the extension
export type Media = { image: string, caption: string } | { video: string, caption: string }

export type Page = {
	slug: string
	path: string
	title: string
	summary: string
	years: string
	role: string
	group: Group
	order: number
	links: Link[]
	media: Media[]
}

// in the sidebar's order: the work first, then the lab it came from, then before it
const GROUPS: Record<Group, string> = {
	axon: 'Axon',
	terraverse: 'Terraverse',
	arclabs: 'ArcLabs',
	earlier: 'Earlier',
	small: 'Smaller things',
}

// the markdown plugin exports each frontmatter key by name, beside the page's component as default
type Module = Record<string, unknown> & { default: Component }
const modules = import.meta.glob<Module>('./projects/*.md', { eager: true })

// a page marked `draft: true` is unwritten: seen under bun dev, left out of the build
export const projects: Page[] = Object.entries(modules)
	.filter(([, data]) => import.meta.env.DEV || data.draft !== true)
	.map(([file, data]) => parse(file, data))
	.sort((a, b) => a.order - b.order)

export const groups = (Object.keys(GROUPS) as Group[]).map(group => ({
	group: group,
	label: GROUPS[group],
	pages: projects.filter(page => page.group === group),
}))

export const routes = projects.map(page => ({
	path: page.path,
	component: modules[`./projects/${page.slug}.md`].default,
}))

function parse(file: string, data: Record<string, unknown>): Page {
	const slug = file.replace('./projects/', '').replace('.md', '')
	const text = (key: string): string => {
		const value = data[key]
		if (typeof value !== 'string' || value === '') throw new Error(`${file}: frontmatter "${key}" must be a non-empty string`)
		return value
	}
	const group = text('group')
	if (!(group in GROUPS)) throw new Error(`${file}: group "${group}" must be one of ${Object.keys(GROUPS).join(', ')}`)
	if (typeof data.order !== 'number') throw new Error(`${file}: frontmatter "order" must be a number`)
	const links = data.links ?? []
	if (!Array.isArray(links)) throw new Error(`${file}: frontmatter "links" must be a list`)
	return {
		slug: slug,
		path: `/projects/${slug}`,
		title: text('title'),
		summary: text('summary'),
		years: text('years'),
		role: text('role'),
		group: group as Group,
		order: data.order,
		links: links.map(link => {
			if (typeof link?.label !== 'string' || typeof link?.href !== 'string') throw new Error(`${file}: every link needs a label and an href`)
			return { label: link.label, href: link.href }
		}),
		media: media(file, data.media),
	}
}

// the viewer's list, as a page's frontmatter gives it: each entry an image or a video, with a caption
export function media(file: string, value: unknown): Media[] {
	if (value === undefined) return []
	if (!Array.isArray(value)) throw new Error(`${file}: frontmatter "media" must be a list`)
	return value.map((entry, i) => {
		const caption = entry?.caption
		if (typeof caption !== 'string' || caption === '') throw new Error(`${file}: media ${i + 1} needs a caption`)
		if (typeof entry.image === 'string') return { image: entry.image, caption: caption }
		if (typeof entry.video === 'string') return { video: entry.video, caption: caption }
		throw new Error(`${file}: media ${i + 1} needs an image or a video`)
	})
}
