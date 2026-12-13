// The site's pages, read once from the markdown files' frontmatter.
// This is the seam: a page with a missing or wrong field fails the build here, by name.
import type { Component } from 'vue'

export type Group = 'primary' | 'earlier' | 'small'

export type Link = { label: string, href: string }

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
}

const GROUPS: Record<Group, string> = {
	primary: 'Projects',
	earlier: 'Earlier',
	small: 'Smaller things',
}

// the markdown plugin exports each frontmatter key by name, beside the page's component as default
type Module = Record<string, unknown> & { default: Component }
const modules = import.meta.glob<Module>('./projects/*.md', { eager: true })

export const projects: Page[] = Object.entries(modules)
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
	}
}
